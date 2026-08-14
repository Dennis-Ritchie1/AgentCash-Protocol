# htlc-core

Shared types for the two deployable HTLC contracts. Not deployed on its own
— pulled in as a path dependency by `agentcash-escrow` and `atomic-swap`.

## Exports (`src/lib.rs`)

- `TradeState` — `Locked | Released | Refunded`, the state machine both
  contracts drive their storage through.
- `Trade` — seller/buyer/token/amount/platform_fee/secret_hash/timeout_ledger/state,
  used by `agentcash-escrow`.
- `Swap` — initiator/counterparty/token/amount/secret_hash/timeout_ledger/state,
  used by `atomic-swap`.
- `swap_id_from_hash(env, secret_hash)` — derives a swap id by sha256-hashing
  the secret hash, so ids are deterministic from the secret alone.

Keeping these in one crate is what lets `agentcash-escrow` and `atomic-swap`
agree on a `TradeState`/lifecycle shape without duplicating it — see
`contracts/README.md` for how the two contracts differ.
