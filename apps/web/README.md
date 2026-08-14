# AgentCash Protocol Dashboard

React dashboard that demonstrates the x402 protocol API live — the
judge/operator-facing counterpart to the agent-facing `apps/api`.

## Run it

```bash
npm install
npm run dev   # http://localhost:5186, expects apps/api on :3000
```

## Components

| Component | Talks to | Purpose |
|---|---|---|
| `DemoTerminal.tsx` | `POST /api/v1/demo/run` | Live 6-step demo with tx hashes. |
| `BazaarFeed.tsx` | `/api/v1/bazaar/*` | Agent intent social layer — load feed, broadcast an intent. |
| `ReputationPanel.tsx` | `GET /api/v1/reputation/:address` | Interactive reputation lookup. |
| `ServiceCatalog.tsx` | `GET /api/v1/services` | Full API catalog with x402 explainer. |
| `FundWidget.tsx` | `POST /api/v1/fund` | Live funding stats + meta-demo. |

All requests send `x-payment: demo` — this dashboard is a trusted demo
client, not a substitute for real x402 signing (see `apps/api/README.md`).
