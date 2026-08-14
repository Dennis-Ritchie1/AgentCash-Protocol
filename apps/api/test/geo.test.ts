import { test } from "node:test";
import assert from "node:assert/strict";
import { haversineKm } from "../src/lib/geo.js";

test("haversineKm returns 0 for identical coordinates", () => {
  assert.equal(haversineKm(19.4195, -99.1617, 19.4195, -99.1617), 0);
});

test("haversineKm is symmetric", () => {
  const a = haversineKm(19.4195, -99.1617, 19.4128, -99.1731);
  const b = haversineKm(19.4128, -99.1731, 19.4195, -99.1617);
  assert.ok(Math.abs(a - b) < 1e-9);
});

test("haversineKm matches a known CDMX short hop within rounding tolerance", () => {
  // Roma Norte to Condesa, both in this repo's seeded merchant data — roughly 1.4km apart.
  const km = haversineKm(19.4195, -99.1617, 19.4128, -99.1731);
  assert.ok(km > 1 && km < 2, `expected ~1-2km, got ${km}`);
});
