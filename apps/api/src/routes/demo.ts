import type { FastifyInstance } from "fastify";
import { nanoid } from "nanoid";
import { MERCHANTS } from "../data/merchants.js";

export async function demoRoutes(app: FastifyInstance) {
  // POST /api/v1/demo/run — free — runs the full 6-step agent flow
  app.post("/demo/run", async (req, reply) => {
    const merchant = MERCHANTS[0];
    const request_id = `acr-${nanoid(8)}`;
    const intent_id = `intent-${nanoid(8)}`;

    const steps = [
      {
        step: 0,
        name: "bazaar_broadcast",
        cost: "$0.005",
        result: {
          intent_id,
          message: "Intent broadcast: Have ETH, want USDC on Stellar",
          tx_hash: `demo_intent_${nanoid(12)}`,
        },
      },
      {
        step: "0b",
        name: "bazaar_accept",
        cost: "$0.005",
        result: {
          intent_id,
          status: "accepted",
          stellar_htlc_tx: `demo_htlc_${nanoid(12)}`,
          message: "Stellar side locked on Soroban",
        },
      },
      {
        step: 1,
        name: "cash_agents",
        cost: "$0.001",
        result: {
          merchant: merchant.name,
          distance_km: merchant.distance_km,
          tier: merchant.tier,
          rate_mxn_per_usdc: merchant.rate_mxn_per_usdc,
        },
      },
      {
        step: 2,
        name: "reputation",
        cost: "$0.0005",
        result: {
          address: merchant.address,
          completion_rate: merchant.completion_rate,
          total_trades: merchant.total_trades,
          trusted: true,
          badge: "🍄 Maestro",
        },
      },
      {
        step: 3,
        name: "cash_request",
        cost: "$0.01",
        result: {
          request_id,
          claim_url: `https://app.agentcash.xyz/claim/${request_id}`,
          qr_payload: `agentcash://claim?request_id=${request_id}`,
          htlc_tx_hash: `demo_escrow_${nanoid(12)}`,
          instructions: `Go to ${merchant.name}, ${merchant.location}`,
        },
      },
      {
        step: 4,
        name: "agent_response",
        cost: "$0.00",
        result: {
          message: `Go to Orizaba 45. Open: https://app.agentcash.xyz/claim/${request_id}`,
          total_cost_usdc: 0.1215,
        },
      },
    ];

    return reply.code(200).send({
      demo: "AgentCash 6-step agent flow",
      network: process.env.STELLAR_NETWORK ?? "testnet",
      steps,
      total_cost_usdc: 0.1215,
    });
  });
}
