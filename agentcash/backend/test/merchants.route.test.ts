import { test } from "node:test";
import assert from "node:assert/strict";
import Fastify from "fastify";
import { merchantsRoutes } from "../src/routes/merchants.js";
import { trades } from "../src/routes/trades.js";

async function buildApp() {
  const app = Fastify();
  await app.register(merchantsRoutes, { prefix: "/api" });
  return app;
}

test("POST /api/merchants rejects missing name", async () => {
  const app = await buildApp();
  const res = await app.inject({
    method: "POST",
    url: "/api/merchants",
    payload: { location: "Roma Norte" },
  });
  assert.equal(res.statusCode, 400);
});

test("POST /api/merchants registers a profile, then GET returns it", async () => {
  const app = await buildApp();
  const create = await app.inject({
    method: "POST",
    url: "/api/merchants",
    payload: { name: "Farmacia Test", location: "Roma Norte" },
  });
  assert.equal(create.statusCode, 201);
  const { address } = create.json();

  const get = await app.inject({ method: "GET", url: `/api/merchants/${address}` });
  assert.equal(get.statusCode, 200);
  assert.equal(get.json().name, "Farmacia Test");
});

test("PATCH /api/merchants/:address updates profile fields", async () => {
  const app = await buildApp();
  const create = await app.inject({
    method: "POST",
    url: "/api/merchants",
    payload: { name: "Old Name", location: "Roma Norte" },
  });
  const { address } = create.json();

  const patch = await app.inject({
    method: "PATCH",
    url: `/api/merchants/${address}`,
    payload: { name: "New Name" },
  });
  assert.equal(patch.statusCode, 200);
  assert.equal(patch.json().name, "New Name");
});

test("GET /api/merchants/:address/trades 404s for unknown merchant", async () => {
  const app = await buildApp();
  const res = await app.inject({ method: "GET", url: "/api/merchants/unknown/trades" });
  assert.equal(res.statusCode, 404);
});

test("DELETE /api/merchants/:address removes a merchant with no open trades", async () => {
  const app = await buildApp();
  const create = await app.inject({
    method: "POST",
    url: "/api/merchants",
    payload: { name: "To Delete", location: "Roma Norte" },
  });
  const { address } = create.json();

  const del = await app.inject({ method: "DELETE", url: `/api/merchants/${address}` });
  assert.equal(del.statusCode, 204);

  const get = await app.inject({ method: "GET", url: `/api/merchants/${address}` });
  assert.equal(get.statusCode, 404);
});

test("DELETE /api/merchants/:address is blocked while a trade is open", async () => {
  const app = await buildApp();
  const create = await app.inject({
    method: "POST",
    url: "/api/merchants",
    payload: { name: "Busy Merchant", location: "Roma Norte" },
  });
  const { address } = create.json();

  trades.set("trade-open-test", {
    id: "trade-open-test",
    buyer: "alice",
    seller: address,
    amount_usdc: 10,
    amount_mxn: 170,
    rate: 17,
    state: "pending",
    secret_hash: "x",
    claim_url: "x",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    timeout_at: new Date(Date.now() + 60_000).toISOString(),
  });

  const del = await app.inject({ method: "DELETE", url: `/api/merchants/${address}` });
  assert.equal(del.statusCode, 409);
  assert.equal(del.json().error, "conflict");
});
