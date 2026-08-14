import type { FastifyInstance } from "fastify";
import { nanoid } from "nanoid";
import { assert, isNonEmptyString, isPositiveNumber } from "../lib/validation.js";
import { AppError, errorBody } from "../lib/errors.js";
import { rateLimit } from "../lib/rate-limit.js";

interface Intent {
  id: string;
  agent: string;
  have_asset: string;
  have_chain: string;
  want_asset: string;
  want_chain: string;
  amount: number;
  created_at: string;
  status: "open" | "accepted" | "expired";
}

// In-memory intent feed
const intents = new Map<string, Intent>([
  ["intent-demo-1", {
    id: "intent-demo-1",
    agent: "GBQINHLR3M7NZAPQY7EJ3TWOE22R57LMFDVEMOK3C3X7ZIBFWHVQQP3A",
    have_asset: "ETH", have_chain: "Ethereum",
    want_asset: "USDC", want_chain: "Stellar",
    amount: 1.2,
    created_at: new Date().toISOString(),
    status: "open",
  }],
]);

const quotes = new Map<string, object>();

export async function bazaarRoutes(app: FastifyInstance) {
  // POST /api/v1/bazaar/intent — $0.005
  app.post(
    "/bazaar/intent",
    { config: { price: "0.005" }, preHandler: rateLimit(20, 60_000) },
    async (req, reply) => {
      const body = req.body as Partial<Intent>;
      try {
        assert(isNonEmptyString(body.agent), "agent is required");
        assert(isPositiveNumber(body.amount), "amount must be a positive number");
      } catch (err) {
        if (err instanceof AppError) return reply.code(err.status).send(errorBody(err));
        throw err;
      }
      const id = `intent-${nanoid(8)}`;
      const intent: Intent = {
        id,
        agent: body.agent ?? "unknown",
        have_asset: body.have_asset ?? "USDC",
        have_chain: body.have_chain ?? "Stellar",
        want_asset: body.want_asset ?? "MXN",
        want_chain: body.want_chain ?? "cash",
        amount: body.amount ?? 0,
        created_at: new Date().toISOString(),
        status: "open",
      };
      intents.set(id, intent);
      return reply.code(201).send({ intent_id: id, intent });
    }
  );

  // GET /api/v1/bazaar/feed — $0.001
  app.get(
    "/bazaar/feed",
    { config: { price: "0.001" } },
    async () => {
      const open = [...intents.values()].filter((i) => i.status === "open");
      return { intents: open, count: open.length };
    }
  );

  // POST /api/v1/bazaar/quote — $0.002
  app.post(
    "/bazaar/quote",
    { config: { price: "0.002" }, preHandler: rateLimit(30, 60_000) },
    async (req, reply) => {
      const { intent_id, rate, agent } = req.body as Record<string, string>;
      try {
        assert(isNonEmptyString(intent_id), "intent_id is required");
        assert(isPositiveNumber(rate), "rate must be a positive number");
      } catch (err) {
        if (err instanceof AppError) return reply.code(err.status).send(errorBody(err));
        throw err;
      }
      const quote_id = `quote-${nanoid(8)}`;
      const quote = { quote_id, intent_id, rate, agent, created_at: new Date().toISOString() };
      quotes.set(quote_id, quote);
      return reply.code(201).send(quote);
    }
  );

  // POST /api/v1/bazaar/accept — $0.005
  app.post(
    "/bazaar/accept",
    { config: { price: "0.005" }, preHandler: rateLimit(20, 60_000) },
    async (req, reply) => {
      const { intent_id } = req.body as { intent_id: string };
      const intent = intents.get(intent_id);
      if (!intent) return reply.code(404).send({ error: "not_found", message: "intent not found" });
      intent.status = "accepted";
      return reply.code(201).send({
        intent_id,
        status: "accepted",
        stellar_htlc_tx: `demo_htlc_${nanoid(16)}`,
        message: "Stellar side locked on Soroban. Awaiting counterpart chain.",
      });
    }
  );
}
