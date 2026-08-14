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
  app.post("/chat/:trade_id", async (req, reply) => {
    const { trade_id } = req.params as { trade_id: string };
    const { from, text } = req.body as { from: string; text: string };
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
