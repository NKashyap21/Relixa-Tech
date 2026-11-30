import test from "node:test";
import assert from "node:assert/strict";
import { calculate, defaults } from "../public/calculations.js";
const calc = (kind, over = {}) =>
  Object.values(calculate(kind, { ...defaults(kind), ...over }));
test("all-shift manpower counted once; rent, markup and annualisation", () => {
  assert.deepEqual(
    calc("warehouse-cost", { markup: 10, shifts: 3 }).map((x) =>
      Number(x.toFixed(2)),
    ),
    [440000, 200000, 50000, 69000, 759000, 9108000, 75.9],
  );
  assert.equal(calc("warehouse-cost", { rentIncluded: false })[1], 0);
});
test("staffing, equal distribution, attendance-adjusted capacity", () => {
  const [staff, avg, hours, capacity] = calc("manpower-productivity");
  assert.equal(staff, 16);
  assert.equal(avg, 8);
  assert.equal(hours, 6.4);
  assert.ok(Math.abs(capacity - 4864) < 1e-7);
});
test("ceil pallet positions before footprint and operational area", () => {
  assert.deepEqual(
    calc("warehouse-space", { quantity: 101, util: 50 }),
    [3, 1, 1.2, 102.4],
  );
  assert.equal(calc("warehouse-space", { quantity: 0 })[0], 0);
});
test("invalid percentages, denominators, empty input and fractional headcounts", () => {
  for (const [k, v] of [
    ["warehouse-cost", { area: 0 }],
    ["warehouse-cost", { people: 2.1 }],
    ["warehouse-cost", { ctc: "" }],
    ["manpower-productivity", { absent: 100 }],
    ["manpower-productivity", { util: 0 }],
    ["warehouse-space", { perPallet: 0 }],
    ["warehouse-space", { levels: 0 }],
    ["warehouse-space", { util: 101 }],
  ])
    assert.throws(() => calc(k, v));
});
