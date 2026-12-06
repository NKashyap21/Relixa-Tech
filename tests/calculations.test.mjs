import test from "node:test";
import assert from "node:assert/strict";
import { calculate, defaults, restoreInputs } from "../public/calculations.js";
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
    calc("warehouse-space", { quantity: 101, util: 50, lengthFt: 4, widthFt: 3, extraSqFt: 100 }),
    [3, 1, 12, 124],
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

test("restore metre-based enquiry dimensions as feet and square feet", () => {
  const inputs = restoreInputs("warehouse-space", {length: 1.2192, width: 0.9144, extra: 9.290304});
  assert.equal(inputs.lengthFt, 4);
  assert.equal(inputs.widthFt, 3);
  assert.ok(Math.abs(inputs.extraSqFt - 100) < 1e-10);
});
