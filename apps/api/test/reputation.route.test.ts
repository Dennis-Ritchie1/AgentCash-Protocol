import { test } from "node:test";
import assert from "node:assert/strict";
import Fastify from "fastify";
import { reputationRoutes } from "../src/routes/reputation.js";
import { MERCHANTS } from "../src/data/merchants.js";

async function buildApp() {
  const app = Fastify();
  await app.register(reputationRoutes, { prefix: "/api/v1" });
  return app;
}

test("GET /reputation/:address returns tier and trust signal for a known merchant", async () => {
  const app = await buildApp();
  const merchant = MERCHANTS[0];
  const res = await app.inject({ method: "GET", url: `/api/v1/reputation/${merchant.address}` });
  assert.equal(res.statusCode, 200);
  const body = res.json();
  assert.equal(body.tier, merchant.tier);
  assert.equal(body.nft_soulbound, true);
});

test("GET /reputation/:address 404s for an unknown address", async () => {
  const app = await buildApp();
  const res = await app.inject({ method: "GET", url: "/api/v1/reputation/GUNKNOWN" });
  assert.equal(res.statusCode, 404);
  assert.equal(res.json().error, "not_found");
});
