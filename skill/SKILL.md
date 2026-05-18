# AgentCash Protocol — Agent Skill

**Version:** 1.0.0  
**Base URL:** https://api.agentcash.xyz (testnet: http://localhost:3000)  
**Auth:** x402 — pay per request with USDC on Stellar. No API key. No signup.

## What this skill does

Gives any AI agent access to physical MXN cash in Mexico via a P2P merchant network and Soroban HTLC escrow. The agent finds a nearby merchant, verifies reputation, locks USDC on-chain, and returns a claim URL the user opens to collect cash.

## Full 6-step flow

```
1. POST /api/v1/bazaar/intent   ($0.005) — broadcast cross-chain intent
2. POST /api/v1/bazaar/accept   ($0.005) — lock Stellar HTLC collateral
3. GET  /api/v1/cash/agents     ($0.001) — find nearby cash merchants
4. GET  /api/v1/reputation/:a   ($0.0005)— verify merchant trust score
5. POST /api/v1/cash/request    ($0.01)  — lock USDC, get claim_url + QR
6. Return claim_url to user              — user walks to merchant, gets cash
```

Total cost: ~$0.1215 USDC per full flow.

## Endpoints

### GET /api/v1/cash/agents — $0.001
Find available cash merchants near a location.

**Response:**
```json
{
  "merchants": [{
    "address": "GBQINHLR...",
    "name": "Farmacia Guadalupe",
    "location": "Orizaba 45, Roma Norte, CDMX",
    "distance_km": 0.3,
    "rate_mxn_per_usdc": 17.2,
    "tier": "Maestro",
    "available": true,
    "completion_rate": 0.98,
    "total_trades": 312
  }]
}
```

### GET /api/v1/reputation/:address — $0.0005
On-chain merchant reputation. NFT soulbound — can't be faked.

### POST /api/v1/bazaar/intent — $0.005
Broadcast a cross-chain swap intent to the agent layer.

**Body:** `{ "have_asset": "ETH", "have_chain": "Ethereum", "want_asset": "USDC", "want_chain": "Stellar", "amount": 1.2 }`

### POST /api/v1/bazaar/accept — $0.005
Accept an intent — locks Stellar side on Soroban.

**Body:** `{ "intent_id": "intent-xxx" }`

### GET /api/v1/bazaar/feed — $0.001
Read all open agent intents.

### POST /api/v1/cash/request — $0.01
Lock USDC in AgentCashEscrow (Soroban HTLC). Returns claim URL.

**Body:** `{ "amount_usdc": "28.50", "lat": "19.4195", "lng": "-99.1617", "buyer_address": "G..." }`

**Response:**
```json
{
  "request_id": "acr-xxxxxxxx",
  "claim_url": "https://app.agentcash.xyz/claim/acr-xxxxxxxx",
  "qr_payload": "agentcash://claim?request_id=...",
  "instructions": "Go to Farmacia Guadalupe, Orizaba 45...",
  "htlc_tx_hash": "abc123..."
}
```

### GET /api/v1/cash/request/:id — free
Poll status of a pending cash request.

### POST /api/v1/fund — $0.10
Meta-demo: fund the protocol itself via x402.

### GET /api/v1/services — free
Full service catalog with prices and why_pay explanations.

## x402 Payment Flow

```
Agent → POST /api/v1/cash/request
      ← 402 { challenge: { amount_usdc: "0.01", pay_to: "G...", memo: "agentcash:cash_request" } }
Agent builds Stellar USDC payment tx, signs it
Agent → POST /api/v1/cash/request  (X-Payment: <signed_xdr>)
      ← 201 { claim_url: "...", htlc_tx_hash: "..." }
```

## Contracts (Soroban Testnet)

- **AgentCashEscrow:** `CBQINHLR3M7NZAPQY7EJ3TWOE22R57LMFDVEMOK3C3X7ZIBFWHVQQP3A`
- **AtomicSwapHTLC A:** `CCDOUXIXSFXT2HTJAJGFNUJN6CKCYX2M6AL2BHHPEF6ISNHP2BGLS4KX`

## OpenAI Function Schema

```json
{
  "name": "agentcash_cash_request",
  "description": "Lock USDC and get a claim URL for physical MXN cash in Mexico",
  "parameters": {
    "type": "object",
    "properties": {
      "amount_usdc": { "type": "string" },
      "lat": { "type": "string" },
      "lng": { "type": "string" },
      "buyer_address": { "type": "string" }
    },
    "required": ["amount_usdc", "buyer_address"]
  }
}
```
