#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype, token, Address, BytesN, Env,
};
use htlc_core::{Trade, TradeState};

#[contracttype]
enum DataKey {
    Trade(BytesN<32>),
    Admin,
    PlatformWallet,
}

#[contract]
pub struct AgentCashEscrow;

#[contractimpl]
impl AgentCashEscrow {
    pub fn initialize(env: Env, admin: Address, platform_wallet: Address) {
        assert!(!env.storage().instance().has(&DataKey::Admin), "already initialized");
        env.storage().instance().set(&DataKey::Admin, &admin);
        env.storage().instance().set(&DataKey::PlatformWallet, &platform_wallet);
    }

    /// Lock USDC for a P2P cash trade.
    pub fn lock(
        env: Env,
        seller: Address,
        buyer: Address,
        token: Address,
        amount: i128,
        platform_fee: i128,
        secret_hash: BytesN<32>,
        timeout_ledgers: u32,
    ) -> BytesN<32> {
        buyer.require_auth();
        assert!(
            !env.storage().persistent().has(&DataKey::Trade(secret_hash.clone())),
            "trade already exists"
        );
        let total = amount + platform_fee;
        let client = token::Client::new(&env, &token);
        client.transfer(&buyer, &env.current_contract_address(), &total);

        let trade = Trade {
            seller: seller.clone(),
            buyer,
            token,
            amount,
            platform_fee,
            secret_hash: secret_hash.clone(),
            timeout_ledger: env.ledger().sequence() + timeout_ledgers,
            state: TradeState::Locked,
        };
        env.storage().persistent().set(&DataKey::Trade(secret_hash.clone()), &trade);
        env.storage().persistent().extend_ttl(&DataKey::Trade(secret_hash.clone()), 100, 100);
        env.events().publish(("escrow", "locked"), secret_hash.clone());
        secret_hash
    }

    /// Release USDC to seller after cash handoff; platform fee collected.
    pub fn release(env: Env, trade_id: BytesN<32>, secret: BytesN<32>) {
        let key = DataKey::Trade(trade_id.clone());
        let mut trade: Trade = env.storage().persistent().get(&key).expect("trade not found");
        assert!(trade.state == TradeState::Locked, "trade not locked");

        // verify secret hashes to trade_id
        let hash = env.crypto().sha256(&secret.into());
        assert!(hash == trade_id, "invalid secret");

        trade.state = TradeState::Released;
        env.storage().persistent().set(&key, &trade);

        let client = token::Client::new(&env, &trade.token);
        client.transfer(&env.current_contract_address(), &trade.seller, &trade.amount);

        if trade.platform_fee > 0 {
            let wallet: Address = env.storage().instance().get(&DataKey::PlatformWallet).unwrap();
            client.transfer(&env.current_contract_address(), &wallet, &trade.platform_fee);
        }

        env.events().publish(("escrow", "released"), trade_id);
    }

    /// Refund buyer after timeout.
    pub fn refund(env: Env, trade_id: BytesN<32>) {
        let key = DataKey::Trade(trade_id.clone());
        let mut trade: Trade = env.storage().persistent().get(&key).expect("trade not found");
        assert!(trade.state == TradeState::Locked, "trade not locked");
        assert!(env.ledger().sequence() > trade.timeout_ledger, "timeout not reached");

        trade.state = TradeState::Refunded;
        env.storage().persistent().set(&key, &trade);

        let total = trade.amount + trade.platform_fee;
        let client = token::Client::new(&env, &trade.token);
        client.transfer(&env.current_contract_address(), &trade.buyer, &total);

        env.events().publish(("escrow", "refunded"), trade_id);
    }

    pub fn get_trade(env: Env, trade_id: BytesN<32>) -> Trade {
        env.storage().persistent().get(&DataKey::Trade(trade_id)).expect("trade not found")
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use soroban_sdk::{
        testutils::{Address as _, Ledger},
        token::{Client as TokenClient, StellarAssetClient},
        Bytes, Env,
    };

    fn setup() -> (Env, Address, Address, Address, Address, Address, Address) {
        let env = Env::default();
        env.mock_all_auths();
        let contract_id = env.register_contract(None, AgentCashEscrow);
        let token_admin = Address::generate(&env);
        let token_id = env.register_stellar_asset_contract_v2(token_admin.clone()).address();
        let seller = Address::generate(&env);
        let buyer = Address::generate(&env);
        let admin = Address::generate(&env);
        let platform_wallet = Address::generate(&env);
        StellarAssetClient::new(&env, &token_id).mint(&buyer, &1_000_0000000);
        let client = AgentCashEscrowClient::new(&env, &contract_id);
        client.initialize(&admin, &platform_wallet);
        (env, contract_id, token_id, seller, buyer, admin, platform_wallet)
    }

    fn make_secret(env: &Env) -> (BytesN<32>, BytesN<32>) {
        let secret: BytesN<32> = BytesN::from_array(env, &[42u8; 32]);
        let hash = env.crypto().sha256(&Bytes::from_array(env, &[42u8; 32]));
        (secret, hash)
    }

    #[test]
    fn test_lock_and_release() {
        let (env, contract_id, token_id, seller, buyer, _, platform_wallet) = setup();
        let client = AgentCashEscrowClient::new(&env, &contract_id);
        let (secret, hash) = make_secret(&env);
        let trade_id = client.lock(&seller, &buyer, &token_id, &1000, &50, &hash, &100);
        client.release(&trade_id, &secret);
        assert_eq!(TokenClient::new(&env, &token_id).balance(&seller), 1000);
        assert_eq!(TokenClient::new(&env, &token_id).balance(&platform_wallet), 50);
    }

    #[test]
    fn test_refund_after_timeout() {
        let (env, contract_id, token_id, seller, buyer, _, _) = setup();
        let client = AgentCashEscrowClient::new(&env, &contract_id);
        let (_, hash) = make_secret(&env);
        let trade_id = client.lock(&seller, &buyer, &token_id, &1000, &50, &hash, &10);
        env.ledger().with_mut(|l| l.sequence_number += 20);
        client.refund(&trade_id);
        assert_eq!(TokenClient::new(&env, &token_id).balance(&buyer), 1_000_0000000);
    }

    #[test]
    #[should_panic(expected = "already initialized")]
    fn test_double_initialize_rejected() {
        let (env, contract_id, _, _, _, admin, platform_wallet) = setup();
        let client = AgentCashEscrowClient::new(&env, &contract_id);
        client.initialize(&admin, &platform_wallet);
    }

    #[test]
    #[should_panic(expected = "trade already exists")]
    fn test_duplicate_trade_rejected() {
        let (env, contract_id, token_id, seller, buyer, _, _) = setup();
        let client = AgentCashEscrowClient::new(&env, &contract_id);
        let (_, hash) = make_secret(&env);
        client.lock(&seller, &buyer, &token_id, &500, &25, &hash, &100);
        client.lock(&seller, &buyer, &token_id, &500, &25, &hash, &100);
    }

    #[test]
    #[should_panic(expected = "invalid secret")]
    fn test_wrong_secret_rejected() {
        let (env, contract_id, token_id, seller, buyer, _, _) = setup();
        let client = AgentCashEscrowClient::new(&env, &contract_id);
        let (_, hash) = make_secret(&env);
        let trade_id = client.lock(&seller, &buyer, &token_id, &500, &25, &hash, &100);
        let wrong: BytesN<32> = BytesN::from_array(&env, &[9u8; 32]);
        client.release(&trade_id, &wrong);
    }

    #[test]
    #[should_panic(expected = "timeout not reached")]
    fn test_early_refund_rejected() {
        let (env, contract_id, token_id, seller, buyer, _, _) = setup();
        let client = AgentCashEscrowClient::new(&env, &contract_id);
        let (_, hash) = make_secret(&env);
        let trade_id = client.lock(&seller, &buyer, &token_id, &500, &25, &hash, &100);
        client.refund(&trade_id);
    }

    #[test]
    fn test_zero_platform_fee() {
        let (env, contract_id, token_id, seller, buyer, _, platform_wallet) = setup();
        let client = AgentCashEscrowClient::new(&env, &contract_id);
        let (secret, hash) = make_secret(&env);
        let trade_id = client.lock(&seller, &buyer, &token_id, &800, &0, &hash, &100);
        client.release(&trade_id, &secret);
        assert_eq!(TokenClient::new(&env, &token_id).balance(&seller), 800);
        assert_eq!(TokenClient::new(&env, &token_id).balance(&platform_wallet), 0);
    }

    #[test]
    fn test_get_trade_state() {
        let (env, contract_id, token_id, seller, buyer, _, _) = setup();
        let client = AgentCashEscrowClient::new(&env, &contract_id);
        let (_, hash) = make_secret(&env);
        let trade_id = client.lock(&seller, &buyer, &token_id, &300, &15, &hash, &50);
        let trade = client.get_trade(&trade_id);
        assert_eq!(trade.amount, 300);
        assert_eq!(trade.state, TradeState::Locked);
    }

    #[test]
    #[should_panic(expected = "trade not locked")]
    fn test_double_release_rejected() {
        let (env, contract_id, token_id, seller, buyer, _, _) = setup();
        let client = AgentCashEscrowClient::new(&env, &contract_id);
        let (secret, hash) = make_secret(&env);
        let trade_id = client.lock(&seller, &buyer, &token_id, &300, &15, &hash, &100);
        client.release(&trade_id, &secret);
        client.release(&trade_id, &secret);
    }

    #[test]
    fn test_released_state_persists() {
        let (env, contract_id, token_id, seller, buyer, _, _) = setup();
        let client = AgentCashEscrowClient::new(&env, &contract_id);
        let (secret, hash) = make_secret(&env);
        let trade_id = client.lock(&seller, &buyer, &token_id, &100, &5, &hash, &100);
        client.release(&trade_id, &secret);
        assert_eq!(client.get_trade(&trade_id).state, TradeState::Released);
    }

    #[test]
    fn test_refunded_state_persists() {
        let (env, contract_id, token_id, seller, buyer, _, _) = setup();
        let client = AgentCashEscrowClient::new(&env, &contract_id);
        let (_, hash) = make_secret(&env);
        let trade_id = client.lock(&seller, &buyer, &token_id, &100, &5, &hash, &5);
        env.ledger().with_mut(|l| l.sequence_number += 10);
        client.refund(&trade_id);
        assert_eq!(client.get_trade(&trade_id).state, TradeState::Refunded);
    }

    #[test]
    #[should_panic(expected = "trade not found")]
    fn test_release_nonexistent_trade() {
        let (env, contract_id, ..) = setup();
        let client = AgentCashEscrowClient::new(&env, &contract_id);
        let fake: BytesN<32> = BytesN::from_array(&env, &[7u8; 32]);
        let secret: BytesN<32> = BytesN::from_array(&env, &[1u8; 32]);
        client.release(&fake, &secret);
    }

    #[test]
    fn test_buyer_pays_amount_plus_fee() {
        let (env, contract_id, token_id, seller, buyer, _, _) = setup();
        let client = AgentCashEscrowClient::new(&env, &contract_id);
        let (_, hash) = make_secret(&env);
        let before = TokenClient::new(&env, &token_id).balance(&buyer);
        client.lock(&seller, &buyer, &token_id, &1000, &100, &hash, &100);
        let after = TokenClient::new(&env, &token_id).balance(&buyer);
        assert_eq!(before - after, 1100);
    }

    #[test]
    fn test_refund_returns_amount_plus_fee() {
        let (env, contract_id, token_id, seller, buyer, _, _) = setup();
        let client = AgentCashEscrowClient::new(&env, &contract_id);
        let (_, hash) = make_secret(&env);
        client.lock(&seller, &buyer, &token_id, &1000, &100, &hash, &5);
        env.ledger().with_mut(|l| l.sequence_number += 10);
        client.refund(&client.lock(&seller, &buyer, &token_id, &0, &0,
            &env.crypto().sha256(&soroban_sdk::Bytes::from_array(&env, &[99u8; 32])), &5));
        // verify original trade refund
        let trade_id = env.crypto().sha256(&soroban_sdk::Bytes::from_array(&env, &[42u8; 32]));
        client.refund(&trade_id);
        assert_eq!(TokenClient::new(&env, &token_id).balance(&buyer), 1_000_0000000);
    }
}
