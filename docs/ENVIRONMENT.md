# Environment Variables

Each service ships a `.env.example`; copy it to `.env` before running. None
of these are required to run the in-memory demo backend (`agentcash/backend`)
— it only reads `PORT`.

## `apps/api/.env.example` — Protocol API

| Variable | Default / example | Used for |
|---|---|---|
| `PORT` | `3000` | HTTP port. |
| `STELLAR_NETWORK` | `testnet` | Included in the x402 `402` challenge body. |
| `STELLAR_RPC_URL` | `https://soroban-testnet.stellar.org` | Soroban RPC, for future real contract calls. |
| `STELLAR_HORIZON_URL` | `https://horizon-testnet.stellar.org` | Horizon, for future payment verification. |
| `DEMO_AGENT_SECRET` | funded testnet secret | Lets the shipped demo agent sign real testnet transactions. |
| `PLATFORM_WALLET` | `G...` | `pay_to` address in the x402 challenge. |
| `ESCROW_CONTRACT_ID` | `CBQINHLR...` | Deployed `AgentCashEscrow` contract id. |
| `ATOMIC_SWAP_CONTRACT_ID` | `CCDOUXIX...` | Deployed `AtomicSwapHTLC` contract id. |
| `USDC_ISSUER` | `GBBD47IF...` | Verified against on incoming payments (see root `TECHNICAL.md`). |

## `agentcash/backend/.env.example` — P2P Backend

| Variable | Default | Used for |
|---|---|---|
| `PORT` | `3002` | HTTP port. |
| `STELLAR_NETWORK` | `testnet` | Reserved for the on-chain wiring milestone. |
| `ESCROW_CONTRACT_ID` | `CBQINHLR...` | Same deployed contract the protocol API points at. |

## Frontends

`agentcash/frontend` and `apps/web` don't read `.env` today — API base URLs
are hardcoded (`http://localhost:3000` / `:3002`) in the components that
call them. See each app's README for which components talk to which port.
