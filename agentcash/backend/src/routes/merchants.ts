import type { FastifyInstance } from "fastify";
import { nanoid } from "nanoid";

interface MerchantProfile {
  address: string;
  name: string;
  location: string;
  lat: number;
  lng: number;
  rate: number;
  available: boolean;
  max_usdc: number;
  registered_at: string;
}

const merchants = new Map<string, MerchantProfile>();

export async function merchantsRoutes(app: FastifyInstance) {
  // POST /api/merchants — register merchant
  app.post("/merchants", async (req, reply) => {
    const body = req.body as Partial<MerchantProfile>;
    const address = body.address ?? `G${nanoid(55)}`;
    const profile: MerchantProfile = {
      address,
      name: body.name ?? "Unknown",
      location: body.location ?? "",
      lat: body.lat ?? 0,
      lng: body.lng ?? 0,
      rate: body.rate ?? 17.0,
      available: body.available ?? true,
      max_usdc: body.max_usdc ?? 100,
      registered_at: new Date().toISOString(),
    };
    merchants.set(address, profile);
    return reply.code(201).send(profile);
  });

  // GET /api/merchants — list available
  app.get("/merchants", async (req) => {
    const { available } = req.query as { available?: string };
    let list = [...merchants.values()];
    if (available === "true") list = list.filter((m) => m.available);
    return { merchants: list, count: list.length };
  });

  // PATCH /api/merchants/:address/availability
  app.patch("/merchants/:address/availability", async (req, reply) => {
    const { address } = req.params as { address: string };
    const { available } = req.body as { available: boolean };
    const m = merchants.get(address);
    if (!m) return reply.code(404).send({ error: "not found" });
    m.available = available;
    return m;
  });
}
