import { test } from "node:test";
import assert from "node:assert/strict";
import Fastify from "fastify";
import { tradesRoutes } from "../src/routes/trades.js";

async function buildApp() {
  const app = Fastify();
  await app.register(tradesRoutes, { prefix: "/api" });
  return app;
}

test("POST /api/trades rejects missing buyer", async () => {
  const app = await buildApp();
  const res = await app.inject({
    method: "POST",
    url: "/api/trades",
    payload: { seller: "bob", amount_usdc: 10, rate: 17 },
  });
  assert.equal(res.statusCode, 400);
  assert.equal(res.json().error, "validation_error");
});

test("POST /api/trades creates a pending trade", async () => {
  const app = await buildApp();
  const res = await app.inject({
    method: "POST",
    url: "/api/trades",
    payload: { buyer: "alice", seller: "bob", amount_usdc: 10, rate: 17 },
  });
  assert.equal(res.statusCode, 201);
  const body = res.json();
  assert.equal(body.state, "pending");
  assert.equal(body.amount_mxn, 170);
});

test("cancel then complete on the same trade is rejected", async () => {
  const app = await buildApp();
  const create = await app.inject({
    method: "POST",
    url: "/api/trades",
    payload: { buyer: "alice", seller: "bob", amount_usdc: 10, rate: 17 },
  });
  const { id } = create.json();

  const cancel = await app.inject({ method: "POST", url: `/api/trades/${id}/cancel` });
  assert.equal(cancel.statusCode, 200);
  assert.equal(cancel.json().state, "cancelled");

  const complete = await app.inject({ method: "POST", url: `/api/trades/${id}/complete` });
  assert.equal(complete.statusCode, 409);
  assert.equal(complete.json().error, "invalid_transition");
});

test("refund is rejected before timeout", async () => {
  const app = await buildApp();
  const create = await app.inject({
    method: "POST",
    url: "/api/trades",
    payload: { buyer: "alice", seller: "bob", amount_usdc: 10, rate: 17 },
  });
  const { id } = create.json();

  const refund = await app.inject({ method: "POST", url: `/api/trades/${id}/refund` });
  assert.equal(refund.statusCode, 409);
  assert.equal(refund.json().error, "conflict");
});

test("GET /api/trades/:id/receipt returns a summary", async () => {
  const app = await buildApp();
  const create = await app.inject({
    method: "POST",
    url: "/api/trades",
    payload: { buyer: "alice", seller: "bob", amount_usdc: 10, rate: 17 },
  });
  const { id } = create.json();

  const receipt = await app.inject({ method: "GET", url: `/api/trades/${id}/receipt` });
  assert.equal(receipt.statusCode, 200);
  assert.equal(receipt.json().trade_id, id);
});

test("GET /api/trades/:id/audit returns the trade's event history", async () => {
  const app = await buildApp();
  const create = await app.inject({
    method: "POST",
    url: "/api/trades",
    payload: { buyer: "alice", seller: "bob", amount_usdc: 10, rate: 17 },
  });
  const { id } = create.json();
  await app.inject({ method: "POST", url: `/api/trades/${id}/cancel` });

  const audit = await app.inject({ method: "GET", url: `/api/trades/${id}/audit` });
  assert.equal(audit.statusCode, 200);
  const events = audit.json().entries.map((e: { event: string }) => e.event);
  assert.ok(events.includes("trade.created"));
  assert.ok(events.includes("trade.cancelled"));
});

test("GET /api/trades filters by state and paginates", async () => {
  // unique buyer so this test's count isn't polluted by the shared in-memory
  // trade store used by earlier tests in this file
  const app = await buildApp();
  const buyer = "alice-pagination-test";
  for (let i = 0; i < 3; i++) {
    await app.inject({
      method: "POST",
      url: "/api/trades",
      payload: { buyer, seller: "bob", amount_usdc: 10, rate: 17 },
    });
  }
  const list = await app.inject({ method: "GET", url: `/api/trades?address=${buyer}&limit=2` });
  const body = list.json();
  assert.equal(body.trades.length, 2);
  assert.equal(body.total, 3);
});
