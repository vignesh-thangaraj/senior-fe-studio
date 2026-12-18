import test from "node:test";
import assert from "node:assert/strict";
import { GridService } from "../src/grid/grid.service.ts";

test("GridService filters, sorts, and paginates deterministically", () => {
  const svc = new GridService();
  const res = svc.queryGrid({ status: "blocked", sortBy: "amount", sortDir: "desc" });
  assert.ok(res.total > 0);
  assert.ok(res.items.every((r) => r.status === "blocked"));
  for (let i = 1; i < res.items.length; i += 1) {
    assert.ok(res.items[i - 1].amount >= res.items[i].amount);
  }
});

test("GridService enforces independent RBAC (403), validation (422), and optimistic locking (409)", () => {
  const svc = new GridService();
  assert.throws(
    () => svc.updateRow("ORD-1001", { name: "Updated", owner: "Vignesh", status: "active", amount: 500, version: 1 }, "viewer"),
    (err: { getStatus?: () => number }) => err.getStatus?.() === 403,
  );
  assert.throws(
    () => svc.updateRow("ORD-1001", { name: "X", owner: "Vignesh", status: "active", amount: -10, version: 1 }, "editor"),
    (err: { getStatus?: () => number }) => err.getStatus?.() === 422,
  );
  const ok = svc.updateRow("ORD-1001", { name: "Updated Batch", owner: "Vignesh", status: "completed", amount: 2500, version: 1 }, "editor");
  assert.equal(ok.version, 2);
  assert.throws(
    () => svc.updateRow("ORD-1001", { name: "Stale Edit", owner: "Vignesh", status: "active", amount: 100, version: 1 }, "editor"),
    (err: { getStatus?: () => number }) => err.getStatus?.() === 409,
  );
});
