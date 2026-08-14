# AgentCash Mobile App

React/Vite mobile-first PWA — the "Uber for crypto cashout" client. Talks to
`agentcash/backend` for the P2P flow; DeFi screens (CETES, Blend) are UI
scaffolding pending live integrations (see the root `TECHNICAL.md`).

## Run it

```bash
npm install
npm run dev   # http://localhost:5181
```

## Pages

| Route | Component | Purpose |
|---|---|---|
| `/` | `Home.tsx` | Balance + quick actions. |
| `/map` | `ExploreMap.tsx` | Nearby merchants, loading skeleton + empty state. |
| `/chat/:tradeId` | `ChatRoom.tsx` | Buyer↔merchant coordination. |
| `/qr/:tradeId` | `QRReveal.tsx` | HTLC QR reveal + release confirmation. |
| `/claim/:id` | `ClaimQR.tsx` | Standalone claim page — the link any agent interface opens. |
| `/explore` | `Explore.tsx` | DeFi product discovery. |
| `/cetes` | `CETESScreen.tsx` | Tokenized bonds UI (Etherfuse). |
| `/blend` | `BlendScreen.tsx` | Borrow/yield UI (Blend Protocol). |

## Shared components

`src/components/EmptyState.tsx` and `src/components/Skeleton.tsx` are the
reusable zero-state and loading primitives — reach for these instead of
one-off empty-state markup when adding a new list or async view.

## Accessibility

Icon-only elements (QR placeholders, quick-action tiles) carry `aria-label`s
and, where they're click targets built from `<div role="button">`, an
`onKeyDown` handler so Enter/Space activates them like a native `<button>`.
