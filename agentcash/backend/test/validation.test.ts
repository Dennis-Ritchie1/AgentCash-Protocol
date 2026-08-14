import { test } from "node:test";
import assert from "node:assert/strict";
import { assert as assertOk, isNonEmptyString, isPositiveNumber, isStellarAddress } from "../src/lib/validation.js";
import { AppError } from "../src/lib/errors.js";

test("isNonEmptyString rejects blank and non-string values", () => {
  assert.equal(isNonEmptyString("hi"), true);
  assert.equal(isNonEmptyString("   "), false);
  assert.equal(isNonEmptyString(42), false);
});

test("isPositiveNumber rejects zero, negatives, and NaN", () => {
  assert.equal(isPositiveNumber(5), true);
  assert.equal(isPositiveNumber(0), false);
  assert.equal(isPositiveNumber(-1), false);
  assert.equal(isPositiveNumber(NaN), false);
});

test("isStellarAddress requires G-prefixed 56-char base32", () => {
  assert.equal(isStellarAddress("G" + "A".repeat(55)), true);
  assert.equal(isStellarAddress("not-an-address"), false);
});

test("assert throws AppError with validation_error code", () => {
  assert.throws(() => assertOk(false, "nope"), (err: unknown) => err instanceof AppError && err.code === "validation_error");
});
