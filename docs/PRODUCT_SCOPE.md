# AgentCash — Product Scope

## What we are building

AgentCash is the agentic liquidation layer for physical MXN cash in Mexico.

**Two interfaces, one protocol:**

1. **Mobile P2P App** (`agentcash/frontend` + `agentcash/backend`) — Users with USDC get matched to nearby cash providers. Trustless via Soroban HTLC.
2. **x402 Protocol API** (`apps/api`) — Any AI agent accesses the same merchant network via HTTP + USDC micropayments. No API key. No signup.

## Core retail flow (Wave priority)

Trade creation → state machine → cancel / timeout / refund → receipt → history.

## What we are NOT building

- Our own DEX (Stellar DEX exists)
- A CEX or custodial bridge

## Target users

- Unbanked/underbanked Mexicans with USDC
- Tourists needing pesos without ATM access
- Freelancers paid in crypto needing rent money
- AI agents managing user finances
- Remittance recipients needing same-day cash
