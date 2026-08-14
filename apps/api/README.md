# AgentCash Protocol API

The x402 surface: every endpoint below is priced per call and exposed to any
AI agent over plain HTTP. See the root `README.md` for the end-to-end x402
handshake and the service catalog's rationale; this file covers the code.

## Run it

```bash
npm install
cp .env.example .env
npm run dev    # http://localhost:3000
npm test       # node:test via tsx
```

## Structure

```
src/
├── index.ts              # x402 preHandler hook (402 challenge), route registration, /skill.md
├── lib/
│   ├── errors.ts          # AppError + status code taxonomy
│   ├── validation.ts      # input assertions
│   └── rate-limit.ts      # per-route fixed-window limiter (independent of x402 pricing)
├── data/merchants.ts      # 4 seeded testnet merchants
└── routes/
    ├── cash.ts             # cash/agents, cash/request, cash/requests history
    ├── reputation.ts       # on-chain-style trust signal
    ├── bazaar.ts           # cross-chain intent broadcast/accept/quote
    ├── demo.ts             # free 6-step end-to-end demo runner
    ├── fund.ts             # meta-demo: protocol funds itself
    └── services.ts         # free service catalog
test/                      # node:test — unit + Fastify `inject()` integration tests
```

## x402 payment gate

The `preHandler` hook in `index.ts` looks for `config.price` on the matched
route. No price → free route. A price with no `X-Payment` header → `402` with
a challenge body. Signature verification against the challenge is not yet
wired in (see root `TECHNICAL.md`); today the gate only checks header
presence.

## Rate limiting

Independent of the x402 price, `lib/rate-limit.ts` caps requests per route
per caller IP inside a fixed window, so a single agent hammering a paid
endpoint can't degrade it for everyone else. Buckets are keyed by
`${route}:${ip}`, not `ip` alone — two routes never share a bucket.
