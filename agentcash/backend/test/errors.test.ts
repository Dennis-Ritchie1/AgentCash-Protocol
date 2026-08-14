import { test } from "node:test";
import assert from "node:assert/strict";
import { AppError, errorBody } from "../src/lib/errors.js";

test("AppError maps validation_error to 400", () => {
  const err = new AppError("validation_error", "bad input");
  assert.equal(err.status, 400);
});

test("AppError maps not_found to 404", () => {
  const err = new AppError("not_found", "missing");
  assert.equal(err.status, 404);
});

test("AppError maps invalid_transition to 409", () => {
  const err = new AppError("invalid_transition", "bad move");
  assert.equal(err.status, 409);
});

test("AppError maps rate_limited to 429", () => {
  const err = new AppError("rate_limited", "slow down");
  assert.equal(err.status, 429);
});

test("errorBody exposes code and message", () => {
  const err = new AppError("conflict", "already done");
  assert.deepEqual(errorBody(err), { error: "conflict", message: "already done" });
});
