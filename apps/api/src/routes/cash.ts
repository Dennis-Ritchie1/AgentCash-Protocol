import type { FastifyInstance } from "fastify";
import { nanoid } from "nanoid";
import { MERCHANTS } from "../data/merchants.js";
import { assert, isNonEmptyString, isPositiveNumber } from "../lib/validation.js";
import { AppError, errorBody } from "../lib/errors.js";
import { rateLimit } from "../lib/rate-limit.js";
import { haversineKm } from "../lib/geo.js";

// In-memory store for demo requests
const requests = new Map<string, object>();

export async function cashRoutes(app: FastifyInstance) {
  // GET /api/v1/cash/agents — $0.001
  app.get(
    "/cash/agents",
    { config: { price: "0.001" } },
    async (req) => {
      const { lat, lng, available } = req.query as Record<string, string>;
      let results = [...MERCHANTS];
      if (available === "true") results = results.filter((m) => m.available);

      const userLat = Number(lat);
      const userLng = Number(lng);
      if (Number.isFinite(userLat) && Number.isFinite(userLng)) {
        results = results
          .map((m) => ({ ...m, distance_km: Number(haversineKm(userLat, userLng, m.lat, m.lng).toFixed(2)) }))
          .sort((a, b) => a.distance_km - b.distance_km);
      }

      return { merchants: results, count: results.length };
    }
  );

  // POST /api/v1/cash/request — $0.01
  app.post(
    "/cash/request",
    { config: { price: "0.01" }, preHandler: rateLimit(30, 60_000) },
    async (req, reply) => {
      const { amount_usdc, lat, lng, buyer_address } = req.body as Record<string, string>;
      try {
        assert(isNonEmptyString(buyer_address), "buyer_address is required");
        assert(isPositiveNumber(amount_usdc), "amount_usdc must be a positive number");
      } catch (err) {
        if (err instanceof AppError) return reply.code(err.status).send(errorBody(err));
        throw err;
      }
      const merchant = MERCHANTS.find((m) => m.available) ?? MERCHANTS[0];
      const request_id = `acr-${nanoid(8)}`;
      const secret = nanoid(32);
      const secret_hash = Buffer.from(secret).toString("hex").slice(0, 64);

      const record = {
        request_id,
        buyer: buyer_address,
        merchant: merchant.address,
        merchant_name: merchant.name,
        amount_usdc: Number(amount_usdc),
        amount_mxn: Number(amount_usdc) * merchant.rate_mxn_per_usdc,
        secret_hash,
        status: "pending",
        created_at: new Date().toISOString(),
        claim_url: `https://app.agentcash.xyz/claim/${request_id}`,
        qr_payload: `agentcash://claim?request_id=${request_id}&secret=${secret}&contract=${process.env.ESCROW_CONTRACT_ID ?? "CBQINHLR"}`,
        instructions: `Go to ${merchant.name}, ${merchant.location}`,
        htlc_tx_hash: `demo_${nanoid(16)}`,
      };

      requests.set(request_id, record);
      return reply.code(201).send(record);
    }
  );

  // GET /api/v1/cash/request/:id — free
  app.get("/cash/request/:id", async (req, reply) => {
    const { id } = req.params as { id: string };
    const record = requests.get(id);
    if (!record) return reply.code(404).send({ error: "not_found", message: "cash request not found" });
    return record;
  });

  // GET /api/v1/cash/requests — free, buyer's cash request history
  app.get("/cash/requests", async (req) => {
    const { buyer_address } = req.query as { buyer_address?: string };
    let all = [...requests.values()] as Array<{ buyer: string; created_at: string }>;
    if (buyer_address) all = all.filter((r) => r.buyer === buyer_address);
    all.sort((a, b) => b.created_at.localeCompare(a.created_at));
    return { requests: all, count: all.length };
  });
}
