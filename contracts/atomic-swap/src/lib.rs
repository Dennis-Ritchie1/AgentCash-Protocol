#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype, token, Address, BytesN, Env,
};
use htlc_core::{swap_id_from_hash, Swap, TradeState};

#[contracttype]
enum DataKey {
    Swap(BytesN<32>),
}

#[contract]
pub struct AtomicSwapHTLC;

#[contractimpl]
impl AtomicSwapHTLC {
    /// Lock funds for a cross-chain atomic swap.
    pub fn lock(
        env: Env,
        initiator: Address,
        counterparty: Address,
        token: Address,
        amount: i128,
        secret_hash: BytesN<32>,
        timeout_ledgers: u32,
    ) -> BytesN<32> {
        initiator.require_auth();
        let swap_id = swap_id_from_hash(&env, &secret_hash);
        assert!(
            !env.storage().persistent().has(&DataKey::Swap(swap_id.clone())),
            "swap already exists"
        );
        let client = token::Client::new(&env, &token);
        client.transfer(&initiator, &env.current_contract_address(), &amount);
        let swap = Swap {
            initiator,
            counterparty,
            token,
            amount,
            secret_hash,
            timeout_ledger: env.ledger().sequence() + timeout_ledgers,
            state: TradeState::Locked,
        };
        env.storage().persistent().set(&DataKey::Swap(swap_id.clone()), &swap);
        env.storage().persistent().extend_ttl(&DataKey::Swap(swap_id.clone()), 100, 100);
        env.events().publish(("atomic_swap", "locked"), swap_id.clone());
        swap_id
    }

    /// Release funds to counterparty by revealing the secret.
    pub fn release(env: Env, swap_id: BytesN<32>, secret: BytesN<32>) {
        let key = DataKey::Swap(swap_id.clone());
        let mut swap: Swap = env.storage().persistent().get(&key).expect("swap not found");
        assert!(swap.state == TradeState::Locked, "swap not locked");
        let expected = swap_id_from_hash(&env, &secret);
        assert!(expected == swap_id, "invalid secret");
        swap.state = TradeState::Released;
        env.storage().persistent().set(&key, &swap);
        let client = token::Client::new(&env, &swap.token);
        client.transfer(&env.current_contract_address(), &swap.counterparty, &swap.amount);
        env.events().publish(("atomic_swap", "released"), (swap_id, secret));
    }

    /// Permissionless refund after timeout.
    pub fn refund(env: Env, swap_id: BytesN<32>) {
        let key = DataKey::Swap(swap_id.clone());
        let mut swap: Swap = env.storage().persistent().get(&key).expect("swap not found");
        assert!(swap.state == TradeState::Locked, "swap not locked");
        assert!(env.ledger().sequence() > swap.timeout_ledger, "timeout not reached");
        swap.state = TradeState::Refunded;
        env.storage().persistent().set(&key, &swap);
        let client = token::Client::new(&env, &swap.token);
        client.transfer(&env.current_contract_address(), &swap.initiator, &swap.amount);
        env.events().publish(("atomic_swap", "refunded"), swap_id);
    }

    pub fn get_swap(env: Env, swap_id: BytesN<32>) -> Swap {
        env.storage().persistent().get(&DataKey::Swap(swap_id)).expect("swap not found")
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

    fn setup() -> (Env, Address, Address, Address, Address) {
        let env = Env::default();
        env.mock_all_auths();
        let contract_id = env.register_contract(None, AtomicSwapHTLC);
        let token_admin = Address::generate(&env);
        let token_id = env.register_stellar_asset_contract_v2(token_admin.clone()).address();
        let initiator = Address::generate(&env);
        let counterparty = Address::generate(&env);
        StellarAssetClient::new(&env, &token_id).mint(&initiator, &1_000_0000000);
        (env, contract_id, token_id, initiator, counterparty)
    }

    fn make_secret(env: &Env) -> (BytesN<32>, BytesN<32>) {
        let secret: BytesN<32> = BytesN::from_array(env, &[1u8; 32]);
        let hash = env.crypto().sha256(&Bytes::from_array(env, &[1u8; 32]));
        (secret, hash)
    }

    #[test]
    fn test_lock_and_release() {
        let (env, contract_id, token_id, initiator, counterparty) = setup();
        let client = AtomicSwapHTLCClient::new(&env, &contract_id);
        let (secret, hash) = make_secret(&env);
        let swap_id = client.lock(&initiator, &counterparty, &token_id, &1000, &hash, &100);
        client.release(&swap_id, &secret);
        assert_eq!(TokenClient::new(&env, &token_id).balance(&counterparty), 1000);
    }

    #[test]
    fn test_refund_after_timeout() {
        let (env, contract_id, token_id, initiator, counterparty) = setup();
        let client = AtomicSwapHTLCClient::new(&env, &contract_id);
        let (_, hash) = make_secret(&env);
        let swap_id = client.lock(&initiator, &counterparty, &token_id, &1000, &hash, &10);
        env.ledger().with_mut(|l| l.sequence_number += 20);
        client.refund(&swap_id);
        assert_eq!(TokenClient::new(&env, &token_id).balance(&initiator), 1_000_0000000);
    }

    #[test]
    #[should_panic(expected = "swap already exists")]
    fn test_duplicate_lock_rejected() {
        let (env, contract_id, token_id, initiator, counterparty) = setup();
        let client = AtomicSwapHTLCClient::new(&env, &contract_id);
        let (_, hash) = make_secret(&env);
        client.lock(&initiator, &counterparty, &token_id, &1000, &hash, &100);
        client.lock(&initiator, &counterparty, &token_id, &1000, &hash, &100);
    }

    #[test]
    #[should_panic(expected = "invalid secret")]
    fn test_wrong_secret_rejected() {
        let (env, contract_id, token_id, initiator, counterparty) = setup();
        let client = AtomicSwapHTLCClient::new(&env, &contract_id);
        let (_, hash) = make_secret(&env);
        let swap_id = client.lock(&initiator, &counterparty, &token_id, &1000, &hash, &100);
        let wrong: BytesN<32> = BytesN::from_array(&env, &[2u8; 32]);
        client.release(&swap_id, &wrong);
    }

    #[test]
    #[should_panic(expected = "timeout not reached")]
    fn test_early_refund_rejected() {
        let (env, contract_id, token_id, initiator, counterparty) = setup();
        let client = AtomicSwapHTLCClient::new(&env, &contract_id);
        let (_, hash) = make_secret(&env);
        let swap_id = client.lock(&initiator, &counterparty, &token_id, &1000, &hash, &100);
        client.refund(&swap_id);
    }

    #[test]
    fn test_get_swap_state() {
        let (env, contract_id, token_id, initiator, counterparty) = setup();
        let client = AtomicSwapHTLCClient::new(&env, &contract_id);
        let (_, hash) = make_secret(&env);
        let swap_id = client.lock(&initiator, &counterparty, &token_id, &500, &hash, &50);
        let swap = client.get_swap(&swap_id);
        assert_eq!(swap.amount, 500);
        assert_eq!(swap.state, TradeState::Locked);
    }

    #[test]
    #[should_panic(expected = "swap not locked")]
    fn test_double_release_rejected() {
        let (env, contract_id, token_id, initiator, counterparty) = setup();
        let client = AtomicSwapHTLCClient::new(&env, &contract_id);
        let (secret, hash) = make_secret(&env);
        let swap_id = client.lock(&initiator, &counterparty, &token_id, &200, &hash, &100);
        client.release(&swap_id, &secret);
        client.release(&swap_id, &secret);
    }

    #[test]
    #[should_panic(expected = "swap not found")]
    fn test_release_nonexistent_swap() {
        let (env, contract_id, ..) = setup();
        let client = AtomicSwapHTLCClient::new(&env, &contract_id);
        let fake_id: BytesN<32> = BytesN::from_array(&env, &[9u8; 32]);
        let secret: BytesN<32> = BytesN::from_array(&env, &[1u8; 32]);
        client.release(&fake_id, &secret);
    }

    #[test]
    fn test_multiple_independent_swaps() {
        let (env, contract_id, token_id, initiator, counterparty) = setup();
        let client = AtomicSwapHTLCClient::new(&env, &contract_id);
        let secret1: BytesN<32> = BytesN::from_array(&env, &[1u8; 32]);
        let hash1 = env.crypto().sha256(&Bytes::from_array(&env, &[1u8; 32]));
        let secret2: BytesN<32> = BytesN::from_array(&env, &[2u8; 32]);
        let hash2 = env.crypto().sha256(&Bytes::from_array(&env, &[2u8; 32]));
        let id1 = client.lock(&initiator, &counterparty, &token_id, &100, &hash1, &100);
        let id2 = client.lock(&initiator, &counterparty, &token_id, &200, &hash2, &100);
        client.release(&id1, &secret1);
        client.release(&id2, &secret2);
        assert_eq!(client.get_swap(&id1).state, TradeState::Released);
        assert_eq!(client.get_swap(&id2).state, TradeState::Released);
    }

    #[test]
    fn test_refunded_state_persists() {
        let (env, contract_id, token_id, initiator, counterparty) = setup();
        let client = AtomicSwapHTLCClient::new(&env, &contract_id);
        let (_, hash) = make_secret(&env);
        let swap_id = client.lock(&initiator, &counterparty, &token_id, &300, &hash, &5);
        env.ledger().with_mut(|l| l.sequence_number += 10);
        client.refund(&swap_id);
        assert_eq!(client.get_swap(&swap_id).state, TradeState::Refunded);
    }

    #[test]
    fn test_counterparty_receives_exact_amount() {
        let (env, contract_id, token_id, initiator, counterparty) = setup();
        let client = AtomicSwapHTLCClient::new(&env, &contract_id);
        let (secret, hash) = make_secret(&env);
        let swap_id = client.lock(&initiator, &counterparty, &token_id, &777, &hash, &100);
        client.release(&swap_id, &secret);
        assert_eq!(TokenClient::new(&env, &token_id).balance(&counterparty), 777);
    }

    #[test]
    fn test_large_amount() {
        let (env, contract_id, token_id, initiator, counterparty) = setup();
        let client = AtomicSwapHTLCClient::new(&env, &contract_id);
        let (secret, hash) = make_secret(&env);
        let swap_id = client.lock(&initiator, &counterparty, &token_id, &1_000_0000000, &hash, &100);
        client.release(&swap_id, &secret);
        assert_eq!(TokenClient::new(&env, &token_id).balance(&counterparty), 1_000_0000000);
    }

    #[test]
    #[should_panic(expected = "swap not locked")]
    fn test_refund_after_release_rejected() {
        let (env, contract_id, token_id, initiator, counterparty) = setup();
        let client = AtomicSwapHTLCClient::new(&env, &contract_id);
        let (secret, hash) = make_secret(&env);
        let swap_id = client.lock(&initiator, &counterparty, &token_id, &200, &hash, &100);
        client.release(&swap_id, &secret);
        env.ledger().with_mut(|l| l.sequence_number += 200);
        client.refund(&swap_id);
    }

    #[test]
    fn test_zero_timeout_refundable_next_ledger() {
        let (env, contract_id, token_id, initiator, counterparty) = setup();
        let client = AtomicSwapHTLCClient::new(&env, &contract_id);
        let (_, hash) = make_secret(&env);
        let swap_id = client.lock(&initiator, &counterparty, &token_id, &100, &hash, &0);
        env.ledger().with_mut(|l| l.sequence_number += 1);
        client.refund(&swap_id);
    }
}
