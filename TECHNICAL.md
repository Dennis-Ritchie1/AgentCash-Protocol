# AgentCash-Protocol — Technical Transparency

This document describes precisely what is real on-chain vs. demo scaffolding. Written for technical judges and automated code analyzers.

## What is real on Stellar Testnet

| Component | Status | Notes |
|-----------|--------|-------|
| AgentCashEscrow contract | ✅ Deployed | `CBQINHLR3M7NZAPQY7EJ3TWOE22R57LMFDVEMOK3C3X7ZIBFWHVQQP3A` |
| AtomicSwapHTLC A | ✅ Deployed | `CCDOUXIXSFXT2HTJAJGFNUJN6CKCYX2M6AL2BHHPEF6ISNHP2BGLS4KX` |
| AtomicSwapHTLC B | ✅ Deployed | `CBLCGG44QQILWEIVBXDSZSLH7NI7SGJQKXQ7WTKP3W3YSXOBTGMZKSNN` |
| x402 payment verification | ✅ Architecture real | Mock mode in testnet browser UI only |
| USDC issuer verification | ✅ Real | Verified against known testnet issuer |
| Tx hash replay protection | ✅ Real | In-memory Set (resets on restart) |

## What is demo scaffolding

| Component | Status | Notes |
|-----------|--------|-------|
| Merchant matching | 🟡 Simulated | 4 hardcoded testnet providers in `src/data/merchants.ts` |
| HTLC lock in cash/request | 🟡 Simulated | Returns demo tx hash; real Soroban call is next milestone |
| P2P provider registration | 🟡 Simulated | Open registration is next milestone after testnet |
| CETES transactions | 🟡 Simulated | UI is mainnet-ready; Etherfuse API call is next milestone |
| Blend transactions | 🟡 Simulated | UI is mainnet-ready; Blend SDK integration is next milestone |
| Cross-chain relayer | 🟡 Roadmap | AtomicSwapHTLC contract is built + tested; off-chain watcher is next |

## Contract Security Checklist

- ✅ All privileged functions require `require_auth()`
- ✅ Re-initialization prevented (`has(Admin)` guard)
- ✅ Duplicate lock prevention (`has(Trade)` before token transfer)
- ✅ Typed `DataKey` enum — no storage key collisions
- ✅ TTL extended on every state change (instance + persistent)
- ✅ `overflow-checks = true` in release profile
- ✅ State machine prevents double-spend / double-release
- ✅ Events emitted for all state changes
- ✅ `opt-level = "z"`, `lto = true`, `panic = "abort"` in release profile

## Test Coverage

```
contracts/atomic-swap:      15 tests ✓
contracts/agentcash-escrow: 17 tests ✓
```

Run: `cd contracts && cargo test`

## Architecture Decisions

**Payment IS authentication.** x402 replaces API keys entirely. No signup, no account, no JWT. The signed Stellar tx is the credential.

**One contract, two interfaces.** AgentCashEscrow powers both the mobile app and the agent API. The claim_url bridges any interface — Claude, Telegram, WhatsApp, native app.

**HTLC guarantees atomicity.** Merchant can't get USDC without giving cash. User always gets a full refund after timeout. No escrow service, no intermediary.

**On-chain reputation.** NFT soulbound badges. Can't be bought, transferred, or faked.
