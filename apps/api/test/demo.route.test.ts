import { test } from "node:test";
import assert from "node:assert/strict";
import Fastify from "fastify";
import { demoRoutes } from "../src/routes/demo.js";

test("POST /demo/run returns all 6 steps and a total cost", async () => {
  const app = Fastify();
  await app.register(demoRoutes, { prefix: "/api/v1" });

  const res = await app.inject({ method: "POST", url: "/api/v1/demo/run" });
  assert.equal(res.statusCode, 200);
  const body = res.json();
  assert.equal(body.steps.length, 6);
  assert.equal(body.total_cost_usdc, 0.1215);
});
