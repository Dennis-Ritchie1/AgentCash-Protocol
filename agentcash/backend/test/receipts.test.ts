import { test } from "node:test";
import assert from "node:assert/strict";
import { buildReceipt } from "../src/lib/receipts.js";

test("buildReceipt copies trade fields and adds a summary + issued_at", () => {
  const receipt = buildReceipt({
    id: "trade-abc123",
    buyer: "alice",
    seller: "bob",
    amount_usdc: 25,
    amount_mxn: 425,
    rate: 17,
    state: "completed",
  });

  assert.equal(receipt.trade_id, "trade-abc123");
  assert.equal(receipt.amount_usdc, 25);
  assert.equal(receipt.amount_mxn, 425);
  assert.match(receipt.summary, /25 USDC/);
  assert.match(receipt.summary, /425 MXN/);
  assert.ok(receipt.issued_at);
});
