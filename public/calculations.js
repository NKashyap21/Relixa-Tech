// Field definitions are shared by the browser, the form renderer and server validation.
const number = (key, label, value, min, max, step = "any") => ({
  key,
  label,
  value,
  min,
  max,
  step,
  type: "number",
});
const integer = (k, l, v, min = 1) => number(k, l, v, min, 1000000000, 1);
const amount = (k, l, v, min = 0) => number(k, l, v, min, 1000000000);
const percent = (k, l, v, min = 0, max = 100) => number(k, l, v, min, max);
const select = (key, label, values) => ({
  key,
  label,
  values,
  value: values[0],
  type: "select",
});
export const fields = {
  "warehouse-cost": [
    {
      key: "location",
      label: "Warehouse location",
      value: "Illustrative site",
      type: "text",
    },
    amount("area", "Warehouse area (ft²)", 10000, 0.01),
    integer("people", "Total deployed employees across all shifts", 20, 0),
    amount("ctc", "Monthly CTC per employee (₹)", 22000),
    integer("shifts", "Shifts per day (reference only)", 2),
    {
      key: "rentIncluded",
      type: "checkbox",
      label: "Include rental cost",
      value: true,
    },
    amount("rent", "Monthly rent per ft² (₹)", 20),
    amount("equipment", "Monthly equipment cost (₹)", 25000),
    amount("utilities", "Monthly utilities (₹)", 15000),
    amount("other", "Other monthly expenses (₹)", 10000),
    percent("markup", "Illustrative service markup (%)", 0),
  ],
  "manpower-productivity": [
    amount("volume", "Daily throughput", 4800),
    select("unit", "Throughput unit", ["cartons", "units", "kg", "orders"]),
    number("hours", "Working hours per shift", 8, 0.01, 24),
    integer("shifts", "Shifts per day", 2),
    amount("rate", "Units per employee per hour", 50, 0.01),
    percent("util", "Productive time utilisation (%)", 80, 0.01),
    percent("absent", "Expected absenteeism (%)", 5, 0, 99.99),
  ],
  "warehouse-space": [
    integer("quantity", "Inventory quantity (units)", 10000, 0),
    integer("perPallet", "Units per pallet", 50),
    amount("lengthFt", "Pallet length (ft)", 3.94, 0.001),
    amount("widthFt", "Pallet width (ft)", 3.28, 0.001),
    select("storage", "Storage type", [
      "Selective racking",
      "Floor stacking",
      "Other",
    ]),
    integer("levels", "Effective stacking levels", 3),
    percent("util", "Storage area utilisation (%)", 55, 0.01),
    amount("extraSqFt", "Additional operational area (sq. ft.)", 1076.39),
  ],
};
export function defaults(kind) {
  return Object.fromEntries(fields[kind].map((f) => [f.key, f.value]));
}
// Older enquiry drafts stored these three measurements in metric units.
export function restoreInputs(kind, inputs) {
  if (kind !== "warehouse-space" || !inputs || "lengthFt" in inputs)
    return inputs;
  const metresPerFoot = 0.3048;
  const convert = (value, divisor) =>
    ["number", "string"].includes(typeof value) && String(value).trim()
      ? Number(value) / divisor
      : NaN;
  return {
    ...inputs,
    lengthFt: convert(inputs.length, metresPerFoot),
    widthFt: convert(inputs.width, metresPerFoot),
    extraSqFt: convert(inputs.extra, metresPerFoot ** 2),
  };
}
export function calculate(kind, input) {
  if (!Object.hasOwn(fields, kind)) throw Error("Unknown calculator.");
  const x = {};
  for (const f of fields[kind]) {
    const v = input[f.key];
    if (f.type === "number") {
      if (
        !["number", "string"].includes(typeof v) ||
        String(v).trim() === "" ||
        !Number.isFinite(Number(v)) ||
        +v < f.min ||
        +v > f.max ||
        (f.step === 1 && !Number.isInteger(+v))
      )
        throw Error("Check " + f.label + ".");
      x[f.key] = Number(v);
    } else if (f.type === "checkbox") {
      if (typeof v !== "boolean") throw Error("Check " + f.label + ".");
      x[f.key] = v;
    } else {
      if (
        typeof v !== "string" ||
        !v.trim() ||
        v.length > 120 ||
        (f.values && !f.values.includes(v))
      )
        throw Error("Check " + f.label + ".");
      x[f.key] = v.trim();
    }
  }
  if (kind === "warehouse-cost") {
    const labour = x.people * x.ctc,
      rental = x.rentIncluded ? x.area * x.rent : 0,
      other = x.equipment + x.utilities + x.other,
      direct = labour + rental + other,
      monthly = direct * (1 + x.markup / 100);
    return {
      "Monthly manpower (₹)": labour,
      "Monthly rental (₹)": rental,
      "Equipment and other costs (₹)": other,
      "Service markup (₹)": monthly - direct,
      "Monthly estimate (₹)": monthly,
      "Annual estimate (₹)": 12 * monthly,
      "Monthly cost per ft² (₹)": monthly / x.area,
    };
  }
  if (kind === "manpower-productivity") {
    const hours = (x.hours * x.util) / 100,
      attendance = 1 - x.absent / 100,
      scheduled = Math.ceil(x.volume / (x.rate * hours * attendance));
    return {
      "Scheduled daily manpower-shifts": scheduled,
      "Average manpower per shift": scheduled / x.shifts,
      "Effective productive hours per shift": hours,
      ["Expected daily capacity (" + x.unit + ")"]:
        scheduled * attendance * hours * x.rate,
    };
  }
  const pallets = Math.ceil(x.quantity / x.perPallet),
    ground = Math.ceil(pallets / x.levels),
    area = ground * x.lengthFt * x.widthFt;
  return {
    "Required pallet positions": pallets,
    "Ground pallet positions": ground,
    "Storage footprint (sq. ft.)": area,
    "Indicative warehouse area (sq. ft.)": area / (x.util / 100) + x.extraSqFt,
  };
}
