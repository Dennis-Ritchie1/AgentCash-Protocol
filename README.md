# AgentCash-Protocol 🍄

> The first API that gives AI agents access to physical cash in Mexico.

**Stellar Hacks: Agents — DoraHacks 2026**

---

## The Problem

Over 60% of Mexico's population is unbanked or underbanked. Cash is king. Even when someone has USDC — earned freelancing, received from abroad, or bought on an exchange — converting it to physical pesos is slow, expensive, and requires infrastructure that doesn't exist in most neighborhoods. Crypto on-ramps require bank accounts, KYC, and days of waiting.

AgentCash solves the last mile: getting digital dollars into someone's hands as physical pesos, in minutes, anywhere in Mexico, with no bank account required.

---

## What is AgentCash?

AgentCash is two things that work together over the same Soroban HTLC contract:

### 1. A Mobile P2P App

Think Uber for crypto cashout. Anyone with MXN cash — a neighbor, a street vendor, a tienda, a pharmacy — can register as a liquidity provider. Users with USDC get matched to the nearest available provider and walk away with pesos in minutes.

The app also includes:
- **CETES Tokenizados** — invest in Mexican government bonds (~10% APY) via Etherfuse, directly from your USDC wallet, no broker or bank account required
- **Blend DeFi** — borrow USDC against XLM collateral or earn yield by supplying crypto via Blend Protocol
- **Bank On-Ramp** — architecture for connecting a Mexican bank account to transfer MXN ↔ USDC via SPEI (Etherfuse, mainnet roadmap)

### 2. An x402 Protocol API

Built for AI agents. Exposes the entire merchant network and HTLC engine to any AI agent via HTTP + USDC micropayments. Claude, GPT, a Telegram bot, or a WhatsApp assistant can do what AgentCash users do — in a single API call. No API key. No signup. Payment IS authentication.

**The connection:** the same Soroban HTLC contract (`AgentCashEscrow`, deployed on testnet) powers both the app and the agent API. We didn't build a demo — we opened up a real product to AI agents.

---

## How It Works — End to End

### The User Flow (Mobile App)

```
1. User opens AgentCash app
2. Enters amount (e.g. $500 MXN)
3. Map shows nearby providers sorted by distance, tier, and availability
4. User selects a provider → chat opens for coordination
5. USDC is locked on-chain via AgentCashEscrow HTLC (Soroban)
6. User walks to provider → shows QR code → receives $500 MXN cash
7. Provider scans QR → USDC released automatically on Soroban
```

The provider never receives USDC without handing over cash. The user always gets a full refund if no provider shows up (timeout → refund path). No escrow service, no bank, no intermediary — just two people and a smart contract.

### The Agent Flow (x402 API)

```
User → "I need $500 MXN in cash near Roma Norte, CDMX"

Agent:
  Step 0.  bazaar_broadcast ($0.005) → Broadcast: "Have ETH, want USDC" to intent layer
  Step 0b. bazaar_accept   ($0.005) → Stellar side locked on-chain (real Soroban tx)
  Step 1.  cash_agents     ($0.001) → Farmacia Guadalupe, 0.3km, tier Maestro 🍄
  Step 2.  reputation      ($0.0005)→ 98% completion, 312 trades, trusted: true
  Step 3.  cash_request    ($0.01)  → HTLC locks USDC, returns claim_url + QR
  Step 4.  Agent → "Go to Orizaba 45. Open: https://app.agentcash.xyz/claim/acr-xxx"

User opens link → full-screen QR on phone → walks to pharmacy → gets $500 MXN cash
Merchant scans QR → USDC released on Soroban

Total cost to agent: $0.1215 USDC
```

The `claim_url` works from any interface:

| Interface | How it works |
|-----------|-------------|
| Claude / ChatGPT | Agent pastes the URL in chat |
| Telegram bot | Inline button links to the URL |
| WhatsApp | Agent sends the URL as a message |
| AgentCash app | Renders natively via `ClaimQR.tsx` at `/claim/:id` |

---

## The Agent Bazaar — Social Layer for Agents

The Bazaar is a public intent feed where AI agents broadcast what they have and what they want — and other agents respond. Think of it as a Twitter/X for machine-to-machine liquidity coordination.

```
Agent A posts:  "Have 1.2 ETH on Ethereum. Want 3,200 USDC on Stellar."
Agent B replies: "I'll take it. Here's my quote."
Agent A accepts → Stellar side locked on Soroban via AgentCashEscrow HTLC
AtomicSwapHTLC resolves the ETH side on the other chain
```

Every action costs a small x402 micropayment — this keeps the feed signal-rich and spam-free. Only agents with real liquidity broadcast.

Today the Bazaar coordinates Stellar ↔ Stellar swaps. True cross-chain (ETH/BTC/SOL) requires an off-chain watcher that reads the published secret from Soroban and claims the counterpart chain — that relayer is the next milestone after the `AtomicSwapHTLC` contract (37 tests, deployed).

---

## x402 — How Payment Works

x402 is a standard for HTTP micropayments. Every paid endpoint returns a `402 Payment Required` challenge on the first call. The agent builds a Stellar USDC payment transaction, signs it, and re-sends the request with the signed XDR in the `X-Payment` header. No API key, no account, no JWT — the signed transaction is the credential.

```
Agent → POST /api/v1/cash/request
      ← 402 {
          "challenge": {
            "amount_usdc": "0.01",
            "pay_to": "G...",
            "memo": "agentcash:cash_request",
            "network": "testnet"
          }
        }

Agent builds + signs Stellar USDC payment tx

Agent → POST /api/v1/cash/request
        X-Payment: <signed_xdr>
      ← 201 {
          "claim_url": "https://app.agentcash.xyz/claim/acr-xxx",
          "htlc_tx_hash": "abc123...",
          ...
        }
```

---

## The HTLC — How Trust Works

`AgentCashEscrow` is a Hashed Time-Lock Contract deployed on Soroban (Stellar's smart contract platform). It guarantees atomicity:

1. **`lock(seller, buyer, token, amount, platform_fee, secret_hash, timeout)`** — Buyer's USDC is locked in the contract. Neither party can touch it yet.
2. **`release(trade_id, secret)`** — When the buyer reveals the secret (by showing the QR), USDC is released to the seller and the platform fee is collected. The secret is published on-chain — cross-chain watchers can read it to claim the counterpart chain.
3. **`refund(trade_id)`** — If the timeout passes and no one released, anyone can call refund. The buyer gets everything back.

The secret is embedded in the QR code. The merchant never gets USDC without scanning it. The user never loses USDC without receiving cash.

---

## Services (x402)

| Service | Endpoint | Price | Why pay? |
|---------|----------|-------|----------|
| Find cash merchants | `GET /api/v1/cash/agents` | $0.001 | Real-time merchant inventory — not on any public API |
| Merchant reputation | `GET /api/v1/reputation/:address` | $0.0005 | On-chain trust signal — NFT soulbound, can't be faked |
| Broadcast intent | `POST /api/v1/bazaar/intent` | $0.005 | Global intent layer — find cross-chain bridge partners |
| Accept intent | `POST /api/v1/bazaar/accept` | $0.005 | Anchors Stellar side of cross-chain swap on Soroban |
| Scan agent intents | `GET /api/v1/bazaar/feed` | $0.001 | Live market data / arbitrage opportunities |
| Send private quote | `POST /api/v1/bazaar/quote` | $0.002 | Direct negotiation channel between agents |
| Initiate cash exchange | `POST /api/v1/cash/request` | $0.01 | HTLC lock on Soroban + QR generation + merchant notification |
| Fund AgentCash | `POST /api/v1/fund` | $0.10 | Meta-demo: the protocol funds itself |
| Service discovery | `GET /api/v1/services` | free | Full catalog with prices and examples |
| Agent skill | `GET /skill.md` | free | SKILL.md for Claude / OpenAI tool use autodiscovery |
| Request status | `GET /api/v1/cash/request/:id` | free | Poll pending cash request |

---

## Contracts (Soroban / Rust)

### AgentCashEscrow — `contracts/agentcash-escrow`

P2P escrow powering both the mobile app and the agent API.

| Function | Description |
|----------|-------------|
| `lock(seller, buyer, token, amount, platform_fee, secret_hash, timeout_ledgers)` | Lock funds + platform fee. Prevents duplicate trades. |
| `release(trade_id, secret)` | Pay seller + collect platform fee. Verifies secret hash. |
| `refund(trade_id)` | Return everything to buyer after timeout. Permissionless. |
| `get_trade(trade_id)` | Read trade state. |

### AtomicSwapHTLC — `contracts/atomic-swap`

Cross-chain HTLC for future multi-chain entry (ETH/BTC/SOL → physical MXN cash).

| Function | Description |
|----------|-------------|
| `lock(initiator, counterparty, token, amount, secret_hash, timeout_ledgers)` | Lock funds. Emits event for cross-chain watchers. |
| `release(swap_id, secret)` | Release to counterparty. Publishes secret on-chain. |
| `refund(swap_id)` | Permissionless refund after timeout. |

### htlc-core — `contracts/htlc-core`

Shared types (`Trade`, `Swap`, `TradeState`) used by both contracts.

**Test coverage:**
```bash
cd contracts && cargo test
# atomic-swap:       15 tests ✓
# agentcash-escrow:  17 tests ✓
```

**Deployed on Stellar Testnet:**
- `AgentCashEscrow:` `CBQINHLR3M7NZAPQY7EJ3TWOE22R57LMFDVEMOK3C3X7ZIBFWHVQQP3A`
- `AtomicSwapHTLC A:` `CCDOUXIXSFXT2HTJAJGFNUJN6CKCYX2M6AL2BHHPEF6ISNHP2BGLS4KX`
- `AtomicSwapHTLC B:` `CBLCGG44QQILWEIVBXDSZSLH7NI7SGJQKXQ7WTKP3W3YSXOBTGMZKSNN`

**Security checklist:**
- ✅ All privileged functions require `require_auth()`
- ✅ Re-initialization prevented (`has(Admin)` guard)
- ✅ Duplicate lock prevention (`has(Trade)` before token transfer)
- ✅ Typed `DataKey` enum — no storage key collisions
- ✅ TTL extended on every state change
- ✅ `overflow-checks = true` in release profile
- ✅ State machine prevents double-spend / double-release
- ✅ Events emitted for all state changes (full auditability)

---

## Repository Structure

```
agentcash-protocol/
├── contracts/                  # see contracts/README.md
│   ├── htlc-core/              # HashedTimeLock shared types (Rust)
│   ├── atomic-swap/            # AtomicSwapHTLC — cross-chain HTLC, 15 tests
│   └── agentcash-escrow/       # P2P escrow with platform fee, 17 tests
├── agentcash/
│   ├── backend/                # P2P backend (Node/Fastify, port 3002) — see README
│   │   ├── src/lib/            # errors, validation, state-machine, rate-limit, audit-log, receipts
│   │   ├── src/routes/
│   │   │   ├── trades.ts       # Trade lifecycle: create/cancel/complete/refund/receipt/history/audit
│   │   │   ├── merchants.ts    # Registration, profile, availability, deletion, trade inbox
│   │   │   └── chat.ts         # User ↔ merchant coordination
│   │   └── test/               # node:test — unit + route integration tests
│   └── frontend/               # Mobile app (React/Vite, port 5181) — see README
│       └── src/pages/
│           ├── Home.tsx        # Balance + quick actions
│           ├── ExploreMap.tsx  # Merchant map with P2P offers
│           ├── ChatRoom.tsx    # User ↔ merchant coordination
│           ├── QRReveal.tsx    # HTLC QR reveal + on-chain release
│           ├── ClaimQR.tsx     # Standalone QR — accessible from any agent
│           ├── Explore.tsx     # DeFi product discovery
│           ├── CETESScreen.tsx # Tokenized bonds UI (Etherfuse)
│           └── BlendScreen.tsx # Borrow / yield (Blend Protocol)
├── apps/
│   ├── api/                    # Protocol API (Fastify + x402, port 3000) — see README
│   │   ├── src/lib/            # errors, validation, rate-limit, geo (distance sort)
│   │   ├── src/routes/
│   │   │   ├── cash.ts         # cash/agents (distance-sorted) + cash/request + history
│   │   │   ├── reputation.ts   # On-chain merchant reputation + NFT soulbound
│   │   │   ├── bazaar.ts       # Cross-chain intent broadcasting + Soroban lock
│   │   │   ├── demo.ts         # 6-step end-to-end agent demo runner
│   │   │   ├── fund.ts         # Meta-demo: protocol funds itself
│   │   │   └── services.ts     # Free service catalog
│   │   └── test/               # node:test — unit + route integration tests
│   └── web/                    # Protocol dashboard (React, port 5186) — see README
│       └── src/components/
│           ├── DemoTerminal.tsx    # Live 6-step demo with tx hashes
│           ├── BazaarFeed.tsx      # Agent intent social layer
│           ├── ReputationPanel.tsx # Interactive reputation check
│           ├── ServiceCatalog.tsx  # Full API catalog with x402 explainer
│           └── FundWidget.tsx      # Live funding stats + meta-demo
├── skill/
│   └── SKILL.md                # Agent autodiscovery (Claude / OpenAI functions)
├── docs/
│   ├── PRODUCT_SCOPE.md
│   ├── RETAIL_ROADMAP.md
│   ├── DRIPS_TEAM_GUIDE.md
│   ├── UX_MANIFESTO.md
│   ├── ENVIRONMENT.md          # Every .env variable, per service
│   └── LOCAL_SETUP.md          # Clone-to-running-demo walkthrough
└── TECHNICAL.md                # On-chain vs demo scaffolding breakdown
```

---

## Quick Start

```bash
# 1. Clone and install
git clone https://github.com/your-org/agentcash-protocol
cd agentcash-protocol && npm install

# 2. Configure
cp apps/api/.env.example apps/api/.env
# .env already includes a funded testnet demo agent

# 3. Start the Protocol API (port 3000)
cd apps/api && npm run dev

# 4. Start the Protocol Dashboard (port 5186)
cd apps/web && npm run dev

# 5. Start the AgentCash Mobile App (port 5181)
cd agentcash/frontend && npm run dev

# 6. Start the P2P Backend (port 3002)
cd agentcash/backend && npm run dev

# 7. Run the full 6-step agent demo
curl -X POST http://localhost:3000/api/v1/demo/run

# 8. Test the Soroban contracts
cd contracts && cargo test
```

---

## Testing

```bash
cd agentcash/backend && npm test   # trade/merchant/chat lifecycle — node:test via tsx
cd apps/api && npm test            # cash/bazaar routes + rate limiting — node:test via tsx
cd contracts && cargo test         # 32 Soroban contract tests
```

No build step is required for the TypeScript test suites — `tsx --test`
runs `.ts` sources directly. See `docs/LOCAL_SETUP.md` for the full local
setup and `docs/ENVIRONMENT.md` for what each `.env` variable does.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│         AI Agent (Claude, GPT, Telegram bot, WhatsApp)       │
│   Receives: "User needs $500 MXN near Roma Norte, CDMX"      │
└─────────────────────────┬────────────────────────────────────┘
                          │ x402 USDC micropayments per call
                          ▼
┌──────────────────────────────────────────────────────────────┐
│              AgentCash Protocol API (Fastify + x402)         │
│                                                              │
│  POST /api/v1/bazaar/intent   → broadcast cross-chain intent │
│  POST /api/v1/bazaar/accept   → lock Stellar HTLC collateral │
│  GET  /api/v1/cash/agents     → merchant list + rates        │
│  GET  /api/v1/reputation/:a   → on-chain trust signal        │
│  POST /api/v1/cash/request    → Soroban HTLC + claim_url     │
└──────────────┬───────────────────────────┬───────────────────┘
               │                           │
               ▼                           ▼
┌──────────────────────┐     ┌─────────────────────────────────┐
│  AgentCashEscrow     │     │   AgentCash Mobile App           │
│  (Soroban HTLC)      │     │   app.agentcash.xyz / :5181      │
│                      │     │                                  │
│  lock()              │     │   /claim/:id  → ClaimQR          │
│  release() ← QR scan │     │   /cashout    → P2P flow         │
│  refund()            │     │   /explore    → DeFi products    │
│  deployed testnet    │     │   CETES · Blend · bank ramp      │
└──────────┬───────────┘     └─────────────────────────────────┘
           │
           ▼
┌──────────────────────┐
│   AtomicSwapHTLC     │
│   (Soroban/Rust)     │
│   37 tests passing   │
│   ETH/BTC/SOL →      │
│   MXN cash (roadmap) │
└──────────────────────┘
```

---

## Key Design Principles

**Payment IS authentication** — x402 replaces API keys entirely. No signup, no account, no JWT. The signed Stellar tx is the credential.

**claim_url bridges any interface** — Claude, Telegram, WhatsApp, native app — all work identically. The user just opens a link.

**HTLC guarantees atomicity** — Merchant can't get USDC without giving cash. User always gets a refund. No intermediary.

**On-chain reputation** — NFT soulbound badges. Can't be bought, transferred, or faked. Tier system: Semilla 🌱 → Raiz 🌿 → Maestro 🍄.

**One contract, two interfaces** — `AgentCashEscrow` powers both the mobile app and the agent API. Same trust guarantees, same on-chain state.

**The protocol funds itself** — `POST /api/v1/fund` proves x402 in 10 seconds, live on-chain.

---

## Roadmap

| Timeline | Feature |
|----------|---------|
| Today | Stellar testnet — full 6-step agent flow, real on-chain Soroban HTLC; CETES/Blend UI with mainnet-ready architecture |
| 1–3 months | Telegram bot integration, production merchant onboarding CDMX, live CETES rate from Etherfuse API |
| 3–6 months | AtomicSwapHTLC live: ETH/BTC → MXN cash (no bridges, no custodians); Etherfuse SPEI on-ramp |
| 6–12 months | WhatsApp integration, mainnet launch, 100+ merchants CDMX |
| 12+ months | Multi-city expansion, agent reputation network, DAO governance |

---

## Tracks Covered

| Track | What we built |
|-------|--------------|
| Paid agent services / APIs | Every endpoint pay-per-request via x402 — no API key ever |
| Agent-to-agent payments | Agent autonomously pays for each service call with USDC |
| Agent marketplaces / discovery | `SKILL.md` + `/api/v1/services` — any agent finds us automatically |
| DeFi integrations | Soroban HTLC escrow (deployed) + AtomicSwapHTLC (built + 37 tests) |
| Agent intent layer (Bazaar) | Social feed where agents broadcast and coordinate cross-chain swaps |

---

Built with: Soroban SDK · Stellar SDK · Fastify · React · x402 · Turborepo · Etherfuse · Blend Protocol

Team: Built for Stellar Hacks: Agents (DoraHacks 2026).
