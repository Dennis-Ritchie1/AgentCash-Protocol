import type { FastifyReply, FastifyRequest } from "fastify";
import { AppError, errorBody } from "./errors.js";

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

export function rateLimit(max: number, windowMs: number) {
  return async function rateLimitHook(req: FastifyRequest, reply: FastifyReply) {
    const route = req.routeOptions?.url ?? req.url;
    const key = `${route}:${req.ip ?? "unknown"}`;
    const now = Date.now();
    const bucket = buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return;
    }

    bucket.count += 1;
    if (bucket.count > max) {
      const err = new AppError("rate_limited", "too many requests, slow down");
      return reply.code(err.status).send(errorBody(err));
    }
  };
}
