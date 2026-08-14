import { test } from "node:test";
import assert from "node:assert/strict";
import Fastify from "fastify";
import { rateLimit } from "../src/lib/rate-limit.js";

test("rateLimit allows requests under the limit", async () => {
  const app = Fastify();
  app.get("/ping", { preHandler: rateLimit(2, 60_000) }, async () => ({ ok: true }));

  const first = await app.inject({ method: "GET", url: "/ping" });
  const second = await app.inject({ method: "GET", url: "/ping" });
  assert.equal(first.statusCode, 200);
  assert.equal(second.statusCode, 200);
});

test("rateLimit rejects requests over the limit with 429", async () => {
  const app = Fastify();
  app.get("/pong", { preHandler: rateLimit(1, 60_000) }, async () => ({ ok: true }));

  const first = await app.inject({ method: "GET", url: "/pong" });
  const second = await app.inject({ method: "GET", url: "/pong" });
  assert.equal(first.statusCode, 200);
  assert.equal(second.statusCode, 429);
  assert.equal(second.json().error, "rate_limited");
});
