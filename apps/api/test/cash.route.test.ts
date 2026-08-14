import { test } from "node:test";
import assert from "node:assert/strict";
import Fastify from "fastify";
import { cashRoutes } from "../src/routes/cash.js";

async function buildApp() {
  const app = Fastify();
  await app.register(cashRoutes, { prefix: "/api/v1" });
  return app;
}

test("POST /cash/request rejects missing buyer_address", async () => {
  const app = await buildApp();
  const res = await app.inject({
    method: "POST",
    url: "/api/v1/cash/request",
    payload: { amount_usdc: "10" },
  });
  assert.equal(res.statusCode, 400);
  assert.equal(res.json().error, "validation_error");
});

test("POST /cash/request creates a request, then GET /cash/requests lists it", async () => {
  const app = await buildApp();
  const create = await app.inject({
    method: "POST",
    url: "/api/v1/cash/request",
    payload: { amount_usdc: "10", buyer_address: "GALICE" },
  });
  assert.equal(create.statusCode, 201);

  const history = await app.inject({ method: "GET", url: "/api/v1/cash/requests?buyer_address=GALICE" });
  const body = history.json();
  assert.equal(body.count, 1);
  assert.equal(body.requests[0].buyer, "GALICE");
});

test("GET /cash/request/:id 404s for unknown id", async () => {
  const app = await buildApp();
  const res = await app.inject({ method: "GET", url: "/api/v1/cash/request/unknown" });
  assert.equal(res.statusCode, 404);
  assert.equal(res.json().error, "not_found");
});
