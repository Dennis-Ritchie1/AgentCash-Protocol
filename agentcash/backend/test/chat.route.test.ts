import { test } from "node:test";
import assert from "node:assert/strict";
import Fastify from "fastify";
import { chatRoutes } from "../src/routes/chat.js";

async function buildApp() {
  const app = Fastify();
  await app.register(chatRoutes, { prefix: "/api" });
  return app;
}

test("POST /api/chat/:trade_id rejects an empty message", async () => {
  const app = await buildApp();
  const res = await app.inject({
    method: "POST",
    url: "/api/chat/trade-1",
    payload: { from: "alice", text: "" },
  });
  assert.equal(res.statusCode, 400);
  assert.equal(res.json().error, "validation_error");
});

test("POST then GET /api/chat/:trade_id round-trips a message", async () => {
  const app = await buildApp();
  const send = await app.inject({
    method: "POST",
    url: "/api/chat/trade-2",
    payload: { from: "alice", text: "on my way" },
  });
  assert.equal(send.statusCode, 201);

  const list = await app.inject({ method: "GET", url: "/api/chat/trade-2" });
  const body = list.json();
  assert.equal(body.messages.length, 1);
  assert.equal(body.messages[0].text, "on my way");
});

test("GET /api/chat/:trade_id returns an empty list for an unknown room", async () => {
  const app = await buildApp();
  const res = await app.inject({ method: "GET", url: "/api/chat/never-created" });
  assert.deepEqual(res.json(), { messages: [] });
});
