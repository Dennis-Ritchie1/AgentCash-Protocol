# Local Setup

Four services, four terminals. All are workspaces under the root
`package.json` (`npm install` once at the repo root installs everything).

```bash
git clone https://github.com/your-org/agentcash-protocol
cd agentcash-protocol
npm install
```

## 1. Protocol API — agent-facing, x402 (port 3000)

```bash
cp apps/api/.env.example apps/api/.env   # already has a funded testnet demo agent
cd apps/api && npm run dev
```

## 2. Protocol Dashboard (port 5186)

```bash
cd apps/web && npm run dev
```

## 3. P2P Backend — mobile app's trade/merchant/chat API (port 3002)

```bash
cp agentcash/backend/.env.example agentcash/backend/.env
cd agentcash/backend && npm run dev
```

## 4. Mobile App (port 5181)

```bash
cd agentcash/frontend && npm run dev
```

## Run the tests

```bash
cd agentcash/backend && npm test   # trade/merchant/chat lifecycle, node:test
cd apps/api && npm test            # cash/bazaar routes + rate limiting, node:test
cd contracts && cargo test         # 32 Soroban contract tests
```

## Try it end to end

```bash
curl -X POST http://localhost:3000/api/v1/demo/run
```

See `docs/ENVIRONMENT.md` for what each `.env` variable does, and each
service's own README for its route table and internal structure.
