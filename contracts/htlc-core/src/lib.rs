#![no_std]
use soroban_sdk::{contracttype, Bytes, BytesN};

/// Shared HTLC types used by atomic-swap and agentcash-escrow.

#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub enum TradeState {
    Locked,
    Released,
    Refunded,
}

#[contracttype]
#[derive(Clone, Debug)]
pub struct Trade {
    pub seller: soroban_sdk::Address,
    pub buyer: soroban_sdk::Address,
    pub token: soroban_sdk::Address,
    pub amount: i128,
    pub platform_fee: i128,
    pub secret_hash: BytesN<32>,
    pub timeout_ledger: u32,
    pub state: TradeState,
}

#[contracttype]
#[derive(Clone, Debug)]
pub struct Swap {
    pub initiator: soroban_sdk::Address,
    pub counterparty: soroban_sdk::Address,
    pub token: soroban_sdk::Address,
    pub amount: i128,
    pub secret_hash: BytesN<32>,
    pub timeout_ledger: u32,
    pub state: TradeState,
}

/// Derive swap_id from secret_hash (sha256 of secret_hash bytes).
pub fn swap_id_from_hash(env: &soroban_sdk::Env, secret_hash: &BytesN<32>) -> BytesN<32> {
    let bytes: Bytes = secret_hash.into();
    env.crypto().sha256(&bytes)
}
