import type { FastifyInstance } from "fastify";
import { MERCHANTS } from "../data/merchants.js";

const TIER_BADGES: Record<string, string> = {
  Maestro: "🍄 Maestro",
  Raiz: "🌿 Raiz",
  Semilla: "🌱 Semilla",
};

export async function reputationRoutes(app: FastifyInstance) {
  // GET /api/v1/reputation/:address — $0.0005
  app.get(
    "/reputation/:address",
    { config: { price: "0.0005" } },
    async (req, reply) => {
      const { address } = req.params as { address: string };
      const merchant = MERCHANTS.find((m) => m.address === address);
      if (!merchant) {
        return reply.code(404).send({ error: "not_found", message: "merchant not found" });
      }
      return {
        address,
        tier: merchant.tier,
        badge: TIER_BADGES[merchant.tier],
        completion_rate: merchant.completion_rate,
        total_trades: merchant.total_trades,
        trusted: merchant.completion_rate >= 0.95 && merchant.total_trades >= 50,
        nft_soulbound: true,
        on_chain: true,
      };
    }
  );
}
