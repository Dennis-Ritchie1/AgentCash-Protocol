import { test } from "node:test";
import assert from "node:assert/strict";
import Fastify from "fastify";
import { servicesRoutes } from "../src/routes/services.js";

test("GET /services lists the full catalog with prices", async () => {
  const app = Fastify();
  await app.register(servicesRoutes, { prefix: "/api/v1" });

  const res = await app.inject({ method: "GET", url: "/api/v1/services" });
  assert.equal(res.statusCode, 200);
  const body = res.json();
  assert.equal(body.x402, true);
  assert.ok(body.services.length > 0);
  assert.ok(body.services.some((s: { endpoint: string }) => s.endpoint.includes("cash/agents")));
});
