import { test } from "node:test";
import assert from "node:assert/strict";
import Fastify from "fastify";
import { rateLimit } from "../src/lib/rate-limit.js";

test("rateLimit rejects requests over the limit with 429", async () => {
  const app = Fastify();
  app.get("/pong", { preHandler: rateLimit(1, 60_000) }, async () => ({ ok: true }));

  const first = await app.inject({ method: "GET", url: "/pong" });
  const second = await app.inject({ method: "GET", url: "/pong" });
  assert.equal(first.statusCode, 200);
  assert.equal(second.statusCode, 429);
  assert.equal(second.json().error, "rate_limited");
});

test("rateLimit buckets are scoped per route, not just per IP", async () => {
  const app = Fastify();
  app.get("/route-a", { preHandler: rateLimit(1, 60_000) }, async () => ({ ok: true }));
  app.get("/route-b", { preHandler: rateLimit(1, 60_000) }, async () => ({ ok: true }));

  const a = await app.inject({ method: "GET", url: "/route-a" });
  const b = await app.inject({ method: "GET", url: "/route-b" });
  assert.equal(a.statusCode, 200);
  assert.equal(b.statusCode, 200, "route-b should not be limited by route-a's bucket");
});
