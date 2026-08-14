import type { FastifyInstance } from "fastify";
import { nanoid } from "nanoid";
import { rateLimit } from "../lib/rate-limit.js";

let totalFunded = 0;
let fundCount = 0;

export async function fundRoutes(app: FastifyInstance) {
  // POST /api/v1/fund — $0.10 — meta-demo: protocol funds itself
  app.post(
    "/fund",
    { config: { price: "0.10" }, preHandler: rateLimit(10, 60_000) },
    async (req, reply) => {
      totalFunded += 0.10;
      fundCount += 1;
      return reply.code(201).send({
        message: "AgentCash funded! The protocol funds itself via x402.",
        tx_hash: `demo_fund_${nanoid(16)}`,
        amount_usdc: 0.10,
        total_funded: totalFunded,
        fund_count: fundCount,
      });
    }
  );

  // GET /api/v1/fund/stats — free
  app.get("/fund/stats", async () => ({
    total_funded_usdc: totalFunded,
    fund_count: fundCount,
  }));
}
