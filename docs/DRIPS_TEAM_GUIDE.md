# AgentCash — Drips Team Guide

## In-scope paths

- `agentcash/frontend/` — retail mobile app (React/Vite, port 5181)
- `agentcash/backend/` — retail backend (Node/Fastify, port 3002)
- `docs/` — shared product, UX, and team guides

## Out-of-scope (unless an issue explicitly opens it)

- `apps/api/` — agent x402 protocol API
- `apps/web/` — protocol dashboard
- `contracts/` — Soroban contracts

## Where to start

1. Read `docs/PRODUCT_SCOPE.md`
2. Read `docs/RETAIL_ROADMAP.md`
3. Read `docs/UX_MANIFESTO.md`
4. Pick an issue from the open milestones

## Labels

- `wave:retail`, `wave:frontend`, `wave:backend`, `wave:merchant`, `wave:docs`
- `complexity:low`, `complexity:medium`, `complexity:high`
- `wave:good-first`, `wave:blocked`, `wave:needs-product`

## What a good PR looks like

- Solves the issue as scoped (no side quests)
- Does not touch out-of-scope paths
- Matches UX_MANIFESTO for anything user-facing
- Includes local test notes when behavior changes
- Stays under the complexity tier declared on the issue

## Review SLA

First review within 24 hours during the Wave.
