import type { FastifyInstance } from "fastify";
import { nanoid } from "nanoid";
import { assert, isNonEmptyString } from "../lib/validation.js";
import { AppError, errorBody } from "../lib/errors.js";
import { rateLimit } from "../lib/rate-limit.js";

interface Message {
  id: string;
  trade_id: string;
  from: string;
  text: string;
  created_at: string;
}

const rooms = new Map<string, Message[]>();

export async function chatRoutes(app: FastifyInstance) {
  // POST /api/chat/:trade_id — send message
  app.post("/chat/:trade_id", { preHandler: rateLimit(30, 60_000) }, async (req, reply) => {
    const { trade_id } = req.params as { trade_id: string };
    const { from, text } = req.body as { from: string; text: string };
    try {
      assert(isNonEmptyString(from), "from is required");
      assert(isNonEmptyString(text), "text is required");
      assert(text.length <= 2000, "text must be 2000 characters or fewer");
    } catch (err) {
      if (err instanceof AppError) return reply.code(err.status).send(errorBody(err));
      throw err;
    }
    const msg: Message = { id: nanoid(8), trade_id, from, text, created_at: new Date().toISOString() };
    if (!rooms.has(trade_id)) rooms.set(trade_id, []);
    rooms.get(trade_id)!.push(msg);
    return reply.code(201).send(msg);
  });

  // GET /api/chat/:trade_id — get messages
  app.get("/chat/:trade_id", async (req) => {
    const { trade_id } = req.params as { trade_id: string };
    return { messages: rooms.get(trade_id) ?? [] };
  });
}
