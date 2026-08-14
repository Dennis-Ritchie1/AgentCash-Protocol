# AgentCash Contracts (Soroban / Rust)

Three crates, one Cargo workspace. `htlc-core` holds shared types; the other
two are independently deployable HTLC contracts built on top of it.

```
contracts/
├── htlc-core/              # shared Trade/Swap/TradeState types — not deployed on its own
├── agentcash-escrow/        # P2P escrow + platform fee — powers the mobile app and cash/request
└── atomic-swap/             # cross-chain HTLC — powers the Bazaar's Stellar-side lock
```

## Build and test

```bash
cd contracts
cargo test              # atomic-swap: 15 tests, agentcash-escrow: 17 tests
cargo build --release --target wasm32-unknown-unknown
```

## Deployed (Stellar Testnet)

| Contract | Address |
|---|---|
| AgentCashEscrow | `CBQINHLR3M7NZAPQY7EJ3TWOE22R57LMFDVEMOK3C3X7ZIBFWHVQQP3A` |
| AtomicSwapHTLC A | `CCDOUXIXSFXT2HTJAJGFNUJN6CKCYX2M6AL2BHHPEF6ISNHP2BGLS4KX` |
| AtomicSwapHTLC B | `CBLCGG44QQILWEIVBXDSZSLH7NI7SGJQKXQ7WTKP3W3YSXOBTGMZKSNN` |

## Security checklist

- All privileged functions require `require_auth()`
- Re-initialization prevented (`has(Admin)` guard)
- Duplicate lock prevention (`has(Trade)` before token transfer)
- Typed `DataKey` enum — no storage key collisions
- TTL extended on every state change
- `overflow-checks = true`, `opt-level = "z"`, `lto = true`, `panic = "abort"` in the release profile
- State machine prevents double-spend / double-release
- Events emitted for every state change

See each crate's own README for its specific `lock`/`release`/`refund` API,
and the root `TECHNICAL.md` for what's deployed vs. still demo scaffolding.
