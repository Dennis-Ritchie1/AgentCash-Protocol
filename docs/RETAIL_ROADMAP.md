# AgentCash — Retail Roadmap

## Phase 1 — Testnet (Now)
- Full 6-step agent flow on Stellar testnet
- 4 simulated P2P providers in CDMX
- CETES / Blend UI with mainnet-ready architecture
- x402 protocol API live

## Phase 2 — 1–3 months
- Telegram bot integration
- Production merchant onboarding CDMX
- Live CETES rate from Etherfuse API
- Real P2P matching engine + open provider registration

## Phase 3 — 3–6 months
- AtomicSwapHTLC live: ETH/BTC → MXN cash (no bridges)
- Etherfuse SPEI on-ramp
- Backend hardening: auth persistence, audit log, rate limiting

## Phase 4 — 6–12 months
- WhatsApp integration
- Mainnet launch
- 100+ merchants CDMX

## Phase 5 — 12+ months
- Multi-city expansion
- Agent reputation network
- DAO governance

## Milestones

| Milestone | Focus | Status |
|-----------|-------|--------|
| Core Retail Flow | Trade creation, state machine, cancel/timeout/refund, receipts | ✅ Backend done (in-memory) — on-chain wiring pending |
| Backend Hardening | Auth, audit log, error taxonomy, rate limiting | 🟡 Audit log, error taxonomy, rate limiting done — auth persistence pending |
| Merchant Operations | Onboarding, profile, availability, trade inbox | ✅ Backend done |
| Frontend Quality | Empty states, a11y, loading skeletons | 🟡 Started (ExploreMap, ChatRoom, Home, QRReveal, ClaimQR) |
| Store Readiness | Account deletion, privacy, support path | 🟡 Merchant deletion done — privacy/support path pending |
| Documentation | Per-folder READMEs, env docs, local setup | ✅ Done |
