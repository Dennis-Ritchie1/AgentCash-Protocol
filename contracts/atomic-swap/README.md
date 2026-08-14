# atomic-swap

Cross-chain HTLC — anchors the Stellar side of a Bazaar swap (see the root
`README.md`'s "Agent Bazaar" section). Deployed twice on Stellar Testnet for
the two-party demo:

- `CCDOUXIXSFXT2HTJAJGFNUJN6CKCYX2M6AL2BHHPEF6ISNHP2BGLS4KX`
- `CBLCGG44QQILWEIVBXDSZSLH7NI7SGJQKXQ7WTKP3W3YSXOBTGMZKSNN`

## API (`src/lib.rs`)

| Function | Description |
|---|---|
| `lock(initiator, counterparty, token, amount, secret_hash, timeout_ledgers)` | Locks funds and emits an event for cross-chain watchers. |
| `release(swap_id, secret)` | Releases to the counterparty and **publishes the secret on-chain** — this is what a watcher on the other chain reads to claim its side. |
| `refund(swap_id)` | Permissionless after timeout. |
| `get_swap(swap_id)` | Read-only swap lookup. |

## What's missing for real cross-chain

This contract only ever resolves the Stellar side. True ETH/BTC/SOL
cross-chain settlement needs an off-chain watcher that reads the secret
`release()` publishes here and claims the counterpart chain — that relayer
is the next milestone (root `README.md` roadmap, "3–6 months").

## Test

```bash
cargo test -p atomic-swap   # 15 tests
```
