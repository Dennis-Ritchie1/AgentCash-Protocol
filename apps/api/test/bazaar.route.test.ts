import { test } from "node:test";
import assert from "node:assert/strict";
import Fastify from "fastify";
import { bazaarRoutes } from "../src/routes/bazaar.js";

async function buildApp() {
  const app = Fastify();
  await app.register(bazaarRoutes, { prefix: "/api/v1" });
  return app;
}

test("POST /bazaar/intent rejects missing agent", async () => {
  const app = await buildApp();
  const res = await app.inject({
    method: "POST",
    url: "/api/v1/bazaar/intent",
    payload: { amount: 1.2 },
  });
  assert.equal(res.statusCode, 400);
});

test("POST /bazaar/intent then /bazaar/accept transitions status", async () => {
  const app = await buildApp();
  const create = await app.inject({
    method: "POST",
    url: "/api/v1/bazaar/intent",
    payload: { agent: "GAGENT", amount: 1.2 },
  });
  const { intent_id } = create.json();

  const accept = await app.inject({
    method: "POST",
    url: "/api/v1/bazaar/accept",
    payload: { intent_id },
  });
  assert.equal(accept.statusCode, 201);
  assert.equal(accept.json().status, "accepted");
});

test("POST /bazaar/accept 404s for unknown intent", async () => {
  const app = await buildApp();
  const res = await app.inject({
    method: "POST",
    url: "/api/v1/bazaar/accept",
    payload: { intent_id: "does-not-exist" },
  });
  assert.equal(res.statusCode, 404);
  assert.equal(res.json().error, "not_found");
});
