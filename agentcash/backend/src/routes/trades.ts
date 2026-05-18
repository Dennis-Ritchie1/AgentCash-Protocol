import type { FastifyInstance } from "fastify";
import { nanoid } from "nanoid";

type TradeState = "pending" | "locked" | "completed" | "cancelled" | "refunded";

interface Trade {
  id: string;
  buyer: string;
  seller: string;
  amount_usdc: number;
  amount_mxn: number;
  rate: number;
  state: TradeState;
  secret_hash: string;
  claim_url: string;
  created_at: string;
  updated_at: string;
}

const trades = new Map<string, Trade>();

export async function tradesRoutes(app: FastifyInstance) {
  // POST /api/trades — create trade
  app.post("/trades", async (req, reply) => {
    const { buyer, seller, amount_usdc, rate } = req.body as Record<string, string | number>;
    const id = `trade-${nanoid(10)}`;
    const trade: Trade = {
      id,
      buyer: String(buyer),
      seller: String(seller),
      amount_usdc: Number(amount_usdc),
      amount_mxn: Number(amount_usdc) * Number(rate),
      rate: Number(rate),
      state: "pending",
      secret_hash: nanoid(64),
      claim_url: `https://app.agentcash.xyz/claim/${id}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    trades.set(id, trade);
    return reply.code(201).send(trade);
  });

  // GET /api/trades/:id
  app.get("/trades/:id", async (req, reply) => {
    const { id } = req.params as { id: string };
    const trade = trades.get(id);
    if (!trade) return reply.code(404).send({ error: "not found" });
    return trade;
  });

  // PATCH /api/trades/:id/state — update state
  app.patch("/trades/:id/state", async (req, reply) => {
    const { id } = req.params as { id: string };
    const { state } = req.body as { state: TradeState };
    const trade = trades.get(id);
    if (!trade) return reply.code(404).send({ error: "not found" });
    trade.state = state;
    trade.updated_at = new Date().toISOString();
    return trade;
  });

  // GET /api/trades — list all (for a user)
  app.get("/trades", async (req) => {
    const { address } = req.query as { address?: string };
    const all = [...trades.values()];
    const filtered = address
      ? all.filter((t) => t.buyer === address || t.seller === address)
      : all;
    return { trades: filtered, count: filtered.length };
  });
}
