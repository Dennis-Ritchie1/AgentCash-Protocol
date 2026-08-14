import type { FastifyInstance } from "fastify";

const SERVICES = [
  { name: "Find cash merchants", endpoint: "GET /api/v1/cash/agents", price: "$0.001", why_pay: "Real-time merchant inventory — not on any public API" },
  { name: "Merchant reputation", endpoint: "GET /api/v1/reputation/:address", price: "$0.0005", why_pay: "On-chain trust signal — NFT soulbound, can't be faked" },
  { name: "Broadcast intent", endpoint: "POST /api/v1/bazaar/intent", price: "$0.005", why_pay: "Global intent layer — find cross-chain bridge partners" },
  { name: "Accept intent", endpoint: "POST /api/v1/bazaar/accept", price: "$0.005", why_pay: "Anchors Stellar side of cross-chain swap on Soroban" },
  { name: "Scan agent intents", endpoint: "GET /api/v1/bazaar/feed", price: "$0.001", why_pay: "Access to live market data / arbitrage opportunities" },
  { name: "Send private quote", endpoint: "POST /api/v1/bazaar/quote", price: "$0.002", why_pay: "Direct negotiation channel between agents" },
  { name: "Initiate cash exchange", endpoint: "POST /api/v1/cash/request", price: "$0.01", why_pay: "HTLC lock on Soroban + QR generation + merchant notification" },
  { name: "Fund AgentCash", endpoint: "POST /api/v1/fund", price: "$0.10", why_pay: "Meta-demo: the protocol funds itself" },
  { name: "Service discovery", endpoint: "GET /api/v1/services", price: "free", why_pay: "Full catalog with prices and examples" },
  { name: "Agent skill", endpoint: "GET /skill.md", price: "free", why_pay: "SKILL.md for Claude / OpenAI tool use autodiscovery" },
  { name: "Request status", endpoint: "GET /api/v1/cash/request/:id", price: "free", why_pay: "Poll pending cash request" },
  { name: "Request history", endpoint: "GET /api/v1/cash/requests", price: "free", why_pay: "Buyer's past cash requests, for receipts and support" },
];

export async function servicesRoutes(app: FastifyInstance) {
  app.get("/services", async () => ({
    protocol: "AgentCash-Protocol",
    version: "1.0.0",
    x402: true,
    services: SERVICES,
  }));
}
