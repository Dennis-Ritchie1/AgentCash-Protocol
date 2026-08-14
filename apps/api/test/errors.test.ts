import { test } from "node:test";
import assert from "node:assert/strict";
import { AppError, errorBody } from "../src/lib/errors.js";

test("AppError maps validation_error to 400", () => {
  assert.equal(new AppError("validation_error", "bad").status, 400);
});

test("AppError maps not_found to 404", () => {
  assert.equal(new AppError("not_found", "missing").status, 404);
});

test("errorBody exposes code and message", () => {
  const err = new AppError("validation_error", "oops");
  assert.deepEqual(errorBody(err), { error: "validation_error", message: "oops" });
});
