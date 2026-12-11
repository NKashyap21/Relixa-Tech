import { calculate, fields } from "./calculations.js";
import { track } from "./site.js";
const form = document.querySelector("#calc"),
  kind = form.dataset.kind,
  results = document.querySelector("#results"),
  cta = document.querySelector(".transfer"),
  formatter = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
function inputs() {
  return Object.fromEntries(
    fields[kind].map((f) => [
      f.key,
      f.type === "checkbox"
        ? form.elements.namedItem(f.key).checked
        : form.elements.namedItem(f.key).value,
    ]),
  );
}
function update() {
  results.replaceChildren();
  try {
    const values = calculate(kind, inputs());
    for (const [label, value] of Object.entries(values)) {
      const row = document.createElement("div"),
        num = document.createElement("strong");
      row.className = "result";
      num.textContent = formatter.format(value);
      row.append(label, num);
      results.append(row);
    }
    if (kind === "warehouse-cost" && values["Monthly estimate (₹)"] > 0) {
      const heading = document.createElement("h3");
      heading.textContent = "Monthly cost breakdown";
      results.append(heading);
      for (const [label, value] of Object.entries(values).slice(0, 4)) {
        const bar = document.createElement("meter"),
          caption = document.createElement("label");
        bar.max = values["Monthly estimate (₹)"];
        bar.value = value;
        caption.textContent = label;
        caption.append(bar);
        results.append(caption);
      }
    }
  } catch (e) {
    results.textContent = e.message;
  }
}
form.onsubmit = (e) => e.preventDefault();
let tracked = false;
function refreshEstimate() {
  update();
  if (!tracked) {
    track("calculator_usage");
    tracked = true;
  }
}
form.addEventListener("input", refreshEstimate);
form.addEventListener("change", refreshEstimate);
form.onreset = () => setTimeout(update);
cta.onclick = (e) => {
  if (!form.reportValidity()) {
    e.preventDefault();
    return;
  }
  try {
    calculate(kind, inputs());
    sessionStorage.setItem("calc:" + kind, JSON.stringify(inputs()));
    track("calculator_to_enquiry");
  } catch (err) {
    e.preventDefault();
    results.textContent = err.message;
  }
};
update();

document.querySelector("#download-estimate").addEventListener("click", () => {
  if (!form.reportValidity()) return;
  const assumptions = inputs();
  const values = calculate(kind, assumptions);
  const lines = [
    document.querySelector("h1").textContent, "Relixa Logistics", "",
    ...fields[kind].map(field => field.label + ": " + assumptions[field.key]),
    "", ...Object.entries(values).map(([label, value]) => label + ": " + formatter.format(value)),
    "", document.querySelector(".method p").textContent, document.querySelector("#calc .fine").textContent,
    "Planning estimate only. Commercial quotations require a scope review.",
  ];
  const url = URL.createObjectURL(new Blob([lines.join("\n")], {type: "text/plain;charset=utf-8"}));
  const download = document.createElement("a");
  download.href = url;
  download.download = "relixa-" + kind + ".txt";
  download.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
