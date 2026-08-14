import type { FastifyInstance } from "fastify";
import { nanoid } from "nanoid";
import { assertTransition, type TradeState } from "../lib/state-machine.js";
import { assert, isNonEmptyString, isPositiveNumber } from "../lib/validation.js";
import { AppError, errorBody } from "../lib/errors.js";
import { rateLimit } from "../lib/rate-limit.js";
import * as auditLog from "../lib/audit-log.js";
import { buildReceipt } from "../lib/receipts.js";

const TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes to walk to the merchant and claim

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
  timeout_at: string;
}

export const trades = new Map<string, Trade>();

export async function tradesRoutes(app: FastifyInstance) {
  // POST /api/trades — create trade
  app.post("/trades", { preHandler: rateLimit(20, 60_000) }, async (req, reply) => {
    const { buyer, seller, amount_usdc, rate } = req.body as Record<string, string | number>;
    try {
      assert(isNonEmptyString(buyer), "buyer is required");
      assert(isNonEmptyString(seller), "seller is required");
      assert(isPositiveNumber(Number(amount_usdc)), "amount_usdc must be a positive number");
      assert(isPositiveNumber(Number(rate)), "rate must be a positive number");
    } catch (err) {
      if (err instanceof AppError) return reply.code(err.status).send(errorBody(err));
      throw err;
    }

    const id = `trade-${nanoid(10)}`;
    const now = new Date();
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
      created_at: now.toISOString(),
      updated_at: now.toISOString(),
      timeout_at: new Date(now.getTime() + TIMEOUT_MS).toISOString(),
    };
    trades.set(id, trade);
    auditLog.record("trade.created", id, trade.buyer, { seller: trade.seller, amount_usdc: trade.amount_usdc });
    return reply.code(201).send(trade);
  });

  // GET /api/trades/:id
  app.get("/trades/:id", async (req, reply) => {
    const { id } = req.params as { id: string };
    const trade = trades.get(id);
    if (!trade) return reply.code(404).send({ error: "not_found", message: "trade not found" });
    return trade;
  });

  // PATCH /api/trades/:id/state — update state
  app.patch("/trades/:id/state", async (req, reply) => {
    const { id } = req.params as { id: string };
    const { state } = req.body as { state: TradeState };
    const trade = trades.get(id);
    if (!trade) return reply.code(404).send({ error: "not_found", message: "trade not found" });
    try {
      assertTransition(trade.state, state);
    } catch (err) {
      if (err instanceof AppError) return reply.code(err.status).send(errorBody(err));
      throw err;
    }
    const from = trade.state;
    trade.state = state;
    trade.updated_at = new Date().toISOString();
    auditLog.record("trade.state_changed", id, undefined, { from, to: state });
    return trade;
  });

  // POST /api/trades/:id/cancel — buyer cancels before lock
  app.post("/trades/:id/cancel", async (req, reply) => {
    const { id } = req.params as { id: string };
    const trade = trades.get(id);
    if (!trade) return reply.code(404).send({ error: "not_found", message: "trade not found" });
    try {
      assertTransition(trade.state, "cancelled");
    } catch (err) {
      if (err instanceof AppError) return reply.code(err.status).send(errorBody(err));
      throw err;
    }
    trade.state = "cancelled";
    trade.updated_at = new Date().toISOString();
    auditLog.record("trade.cancelled", id);
    return trade;
  });

  // POST /api/trades/:id/complete — buyer confirms cash received, seller gets released funds
  app.post("/trades/:id/complete", async (req, reply) => {
    const { id } = req.params as { id: string };
    const trade = trades.get(id);
    if (!trade) return reply.code(404).send({ error: "not_found", message: "trade not found" });
    try {
      assertTransition(trade.state, "completed");
    } catch (err) {
      if (err instanceof AppError) return reply.code(err.status).send(errorBody(err));
      throw err;
    }
    trade.state = "completed";
    trade.updated_at = new Date().toISOString();
    auditLog.record("trade.completed", id);
    return trade;
  });

  // POST /api/trades/:id/refund — permissionless refund after timeout, mirrors on-chain refund()
  app.post("/trades/:id/refund", async (req, reply) => {
    const { id } = req.params as { id: string };
    const trade = trades.get(id);
    if (!trade) return reply.code(404).send({ error: "not_found", message: "trade not found" });

    const expired = new Date(trade.timeout_at).getTime() < Date.now();
    if (!expired) {
      const err = new AppError("conflict", "refund is only available after the trade times out");
      return reply.code(err.status).send(errorBody(err));
    }
    try {
      assertTransition(trade.state, "refunded");
    } catch (err) {
      if (err instanceof AppError) return reply.code(err.status).send(errorBody(err));
      throw err;
    }
    trade.state = "refunded";
    trade.updated_at = new Date().toISOString();
    auditLog.record("trade.refunded", id);
    return trade;
  });

  // GET /api/trades/:id/receipt — human-readable receipt for a trade
  app.get("/trades/:id/receipt", async (req, reply) => {
    const { id } = req.params as { id: string };
    const trade = trades.get(id);
    if (!trade) return reply.code(404).send({ error: "not_found", message: "trade not found" });
    return buildReceipt(trade);
  });

  // GET /api/trades/:id/audit — audit trail for a single trade
  app.get("/trades/:id/audit", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!trades.has(id)) return reply.code(404).send({ error: "not_found", message: "trade not found" });
    return { entries: auditLog.listBySubject(id) };
  });

  // GET /api/trades — history for a user, filterable by state, paginated
  app.get("/trades", async (req) => {
    const { address, state, limit, offset } = req.query as {
      address?: string;
      state?: TradeState;
      limit?: string;
      offset?: string;
    };
    let all = [...trades.values()];
    if (address) all = all.filter((t) => t.buyer === address || t.seller === address);
    if (state) all = all.filter((t) => t.state === state);
    all.sort((a, b) => b.created_at.localeCompare(a.created_at));

    const off = Math.max(0, Number(offset ?? 0) || 0);
    const lim = Math.max(1, Number(limit ?? all.length) || all.length);
    const page = all.slice(off, off + lim);
    return { trades: page, count: page.length, total: all.length };
  });
}
