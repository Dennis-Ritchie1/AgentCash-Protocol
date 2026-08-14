# agentcash-escrow

P2P escrow HTLC — powers both the mobile app's cashout flow and the protocol
API's `POST /api/v1/cash/request`. Deployed on Stellar Testnet:
`CBQINHLR3M7NZAPQY7EJ3TWOE22R57LMFDVEMOK3C3X7ZIBFWHVQQP3A`.

## API (`src/lib.rs`)

| Function | Description |
|---|---|
| `initialize(admin, platform_wallet)` | One-time setup; guarded against re-initialization. |
| `lock(seller, buyer, token, amount, platform_fee, secret_hash, timeout_ledgers)` | Locks buyer funds + platform fee. Rejects duplicate `trade_id`s. |
| `release(trade_id, secret)` | Verifies `sha256(secret) == secret_hash`, pays seller + platform fee. |
| `refund(trade_id)` | Permissionless after `timeout_ledger`; returns everything to the buyer. |
| `get_trade(trade_id)` | Read-only trade lookup. |

## Off-chain mirror

`agentcash/backend/src/routes/trades.ts` mirrors this state machine
(`pending → locked → completed`, or `→ cancelled`/`refunded`) in-memory for
the demo backend — see that route's README for the parallel HTTP API. Wiring
the backend's `/refund` and `/complete` to actually call this contract is the
next milestone (root `TECHNICAL.md`).

## Test

```bash
cargo test -p agentcash-escrow   # 17 tests
```
