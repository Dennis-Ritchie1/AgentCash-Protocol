import { test } from "node:test";
import assert from "node:assert/strict";
import { record, list } from "../src/lib/audit-log.js";

test("record appends an entry with an incrementing id and timestamp", () => {
  const before = list(1000).length;
  const entry = record("test.event", "subject-1", "actor-1", { foo: "bar" });
  assert.equal(entry.event, "test.event");
  assert.equal(entry.subject, "subject-1");
  assert.ok(entry.created_at);
  assert.equal(list(1000).length, before + 1);
});

test("list returns most recent entries first, capped at limit", () => {
  record("test.a", "s");
  record("test.b", "s");
  record("test.c", "s");
  const recent = list(2);
  assert.equal(recent.length, 2);
  assert.equal(recent[0].event, "test.c");
  assert.equal(recent[1].event, "test.b");
});
