import { test } from "node:test";
import assert from "node:assert/strict";
import { assert as assertOk, isNonEmptyString, isPositiveNumber } from "../src/lib/validation.js";
import { AppError } from "../src/lib/errors.js";

test("isNonEmptyString rejects blank strings", () => {
  assert.equal(isNonEmptyString("G123"), true);
  assert.equal(isNonEmptyString(""), false);
});

test("isPositiveNumber coerces numeric strings", () => {
  assert.equal(isPositiveNumber("10.5"), true);
  assert.equal(isPositiveNumber("0"), false);
  assert.equal(isPositiveNumber("abc"), false);
});

test("assert throws AppError with validation_error code", () => {
  assert.throws(() => assertOk(false, "nope"), (err: unknown) => err instanceof AppError && err.code === "validation_error");
});
