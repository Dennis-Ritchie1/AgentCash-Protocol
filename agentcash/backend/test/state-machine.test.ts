import { test } from "node:test";
import assert from "node:assert/strict";
import { canTransition, assertTransition } from "../src/lib/state-machine.js";
import { AppError } from "../src/lib/errors.js";

test("pending can transition to locked or cancelled", () => {
  assert.equal(canTransition("pending", "locked"), true);
  assert.equal(canTransition("pending", "cancelled"), true);
});

test("pending cannot transition to completed or refunded", () => {
  assert.equal(canTransition("pending", "completed"), false);
  assert.equal(canTransition("pending", "refunded"), false);
});

test("locked can transition to completed or refunded", () => {
  assert.equal(canTransition("locked", "completed"), true);
  assert.equal(canTransition("locked", "refunded"), true);
});

test("terminal states have no outgoing transitions", () => {
  for (const state of ["completed", "cancelled", "refunded"] as const) {
    assert.equal(canTransition(state, "pending"), false);
    assert.equal(canTransition(state, "locked"), false);
  }
});

test("assertTransition throws AppError on invalid transition", () => {
  assert.throws(() => assertTransition("completed", "pending"), AppError);
});

test("assertTransition does not throw on valid transition", () => {
  assert.doesNotThrow(() => assertTransition("pending", "locked"));
});
