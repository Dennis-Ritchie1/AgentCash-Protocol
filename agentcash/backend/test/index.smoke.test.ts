import { test } from "node:test";
import assert from "node:assert/strict";
import Fastify from "fastify";
import { tradesRoutes } from "../src/routes/trades.js";
import { merchantsRoutes } from "../src/routes/merchants.js";
import { chatRoutes } from "../src/routes/chat.js";
import * as auditLog from "../src/lib/audit-log.js";

async function buildApp() {
  const app = Fastify();
  app.register(tradesRoutes, { prefix: "/api" });
  app.register(merchantsRoutes, { prefix: "/api" });
  app.register(chatRoutes, { prefix: "/api" });
  app.get("/health", async () => ({ status: "ok", service: "agentcash-backend" }));
  app.get("/api/audit", async (req) => {
    const { limit } = req.query as { limit?: string };
    return { entries: auditLog.list(Number(limit ?? 50)) };
  });
  await app.ready();
  return app;
}

test("GET /health reports ok", async () => {
  const app = await buildApp();
  const res = await app.inject({ method: "GET", url: "/health" });
  assert.equal(res.statusCode, 200);
  assert.equal(res.json().status, "ok");
});

test("GET /api/audit reflects a trade creation event", async () => {
  const app = await buildApp();
  await app.inject({
    method: "POST",
    url: "/api/trades",
    payload: { buyer: "alice", seller: "bob", amount_usdc: 10, rate: 17 },
  });
  const res = await app.inject({ method: "GET", url: "/api/audit?limit=5" });
  assert.equal(res.statusCode, 200);
  const events = res.json().entries.map((e: { event: string }) => e.event);
  assert.ok(events.includes("trade.created"));
});
