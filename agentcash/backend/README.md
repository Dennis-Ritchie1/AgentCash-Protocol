# AgentCash P2P Backend

Fastify service backing the mobile app's P2P cashout flow: trade lifecycle,
merchant profiles, and buyer↔merchant chat. In-memory stores only — this is
the testnet reference implementation described in the retail roadmap's
"Core Retail Flow" and "Backend Hardening" milestones.

## Run it

```bash
npm install
npm run dev     # tsx watch, http://localhost:3002
npm test        # node:test via tsx, no build step required
```

## Routes

| Method | Path | Notes |
|---|---|---|
| POST | `/api/trades` | Create a trade (`pending`). Validated, rate limited. |
| GET | `/api/trades/:id` | Fetch a trade. |
| PATCH | `/api/trades/:id/state` | Raw state transition, validated against the state machine. |
| POST | `/api/trades/:id/cancel` | `pending → cancelled`. |
| POST | `/api/trades/:id/complete` | `locked → completed`. |
| POST | `/api/trades/:id/refund` | `locked → refunded`, only after `timeout_at`. Mirrors the on-chain `refund()`. |
| GET | `/api/trades/:id/receipt` | Human-readable trade summary. |
| GET | `/api/trades/:id/audit` | Audit trail for one trade. |
| GET | `/api/trades` | History, filterable by `address`/`state`, paginated with `limit`/`offset`. |
| POST | `/api/merchants` | Register a merchant profile. |
| GET | `/api/merchants` | List merchants, optional `available=true` filter. |
| GET / PATCH / DELETE | `/api/merchants/:address` | Profile lookup, update, deletion (blocked while trades are open). |
| PATCH | `/api/merchants/:address/availability` | Toggle availability. |
| GET | `/api/merchants/:address/trades` | Merchant's trade inbox. |
| POST / GET | `/api/chat/:trade_id` | Buyer↔merchant coordination messages. |
| GET | `/api/audit` | Recent audit log entries, for ops visibility. |
| GET | `/health` | Service status, uptime, open trade count. |

## Trade state machine

```
pending → locked → completed
   ↓         ↓
cancelled  refunded (after timeout_at)
```

Enforced by `src/lib/state-machine.ts`; every transition also writes an
`src/lib/audit-log.ts` entry.

## Structure

```
src/
├── index.ts             # wiring, /health, /api/audit
├── lib/
│   ├── errors.ts         # AppError + status code taxonomy
│   ├── validation.ts     # input assertions
│   ├── state-machine.ts  # trade transition rules
│   ├── rate-limit.ts     # per-route fixed-window limiter
│   ├── audit-log.ts      # in-memory event log
│   └── receipts.ts       # receipt builder
└── routes/
    ├── trades.ts
    ├── merchants.ts
    └── chat.ts
test/                     # node:test — unit + Fastify `inject()` integration tests
```

## What's still simulated

Everything here is in-memory and resets on restart — no persistence layer
yet. The on-chain HTLC lock/release/refund that this mirrors is real and
deployed (see the root `TECHNICAL.md`); wiring this backend to actually call
it is the next milestone.
