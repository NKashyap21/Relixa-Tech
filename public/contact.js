import { track } from "./site.js";
import { fields, calculate, restoreInputs } from "./calculations.js";
const form = document.querySelector("#enquiry"),
  message = document.querySelector("#feedback"),
  button = form.querySelector("button"),
  notice = document.querySelector("#availability");
const params = new URLSearchParams(location.search),
  service = params.get("service"),
  kind = params.get("tool");
if ([...form.service.options].some((o) => o.value === service))
  form.service.value = service;
const intent = {
  rfq: "I would like to discuss a secure RFQ handover.",
  consultation: "I would like to schedule a consultation.",
};
if (Object.hasOwn(intent, params.get("intent")))
  form.requirements.value = intent[params.get("intent")];
function saved(key, fallback) {
  try {
    return sessionStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}
let calc = null;
if (kind && Object.hasOwn(fields, kind)) {
  try {
    const inputs = restoreInputs(kind, JSON.parse(saved("calc:" + kind, "null")));
    calculate(kind, inputs);
    calc = { kind, inputs };
    const label = document.createElement("label"),
      include = document.createElement("input");
    include.type = "checkbox";
    include.checked = true;
    include.name = "attachEstimate";
    label.className = "check";
    label.append(
      include,
      "Include my calculator assumptions with this enquiry",
    );
    form.querySelector("#context").append(label);
  } catch {}
}
async function availability() {
  try {
    const r = await fetch("/api/enquiry");
    if (!r.ok || !(await r.json()).available) throw Error();
  } catch {
    notice.className = "notice";
    notice.textContent =
      "Development mode · Online submission is awaiting configuration. You can contact Relixa on WhatsApp.";
  }
}
availability();
let requestId = crypto.randomUUID(),
  lastPayload = "",
  busy = false;
form.onsubmit = async (e) => {
  e.preventDefault();
  if (busy || !form.reportValidity()) return;
  const data = Object.fromEntries(new FormData(form));
  data.consent = form.consent.checked;
  data.source = saved("leadSource", "/contact/");
  data.referrer = saved("referrer", "");
  try {
    data.campaign = JSON.parse(saved("campaign", "{}"));
  } catch {
    data.campaign = {};
  }
  if (calc && form.attachEstimate?.checked) data.calculator = calc;
  delete data.attachEstimate;
  const content = JSON.stringify(data);
  if (lastPayload && content !== lastPayload) requestId = crypto.randomUUID();
  lastPayload = content;
  busy = true;
  button.disabled = true;
  button.textContent = "Submitting…";
  message.textContent = "";
  try {
    const response = await fetch("/api/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, requestId }),
    });
    const result = await response.json();
    if (!response.ok || !/^RLX-[a-f0-9-]{36}$/.test(result.reference))
      throw Error(result.error || "Receipt could not be confirmed.");
    message.textContent =
      "Enquiry received. Your reference is " + result.reference + ".";
    track("enquiry_submission");
    form.reset();
    requestId = crypto.randomUUID();
    lastPayload = "";
  } catch (err) {
    message.textContent =
      err instanceof SyntaxError
        ? "Online submission is unavailable. Please use WhatsApp."
        : err.message;
  } finally {
    busy = false;
    button.disabled = false;
    button.textContent = "Submit enquiry";
    message.focus();
  }
};

form.mobile.addEventListener("input", () => {
  const value = form.mobile.value.trim();
  const digits = value.replace(/\D/g, "");
  const valid = /^\+?[\d ()-]+$/.test(value) && /^\d{7,15}$/.test(digits);
  form.mobile.setCustomValidity(value && !valid ? "Enter a mobile number with 7 to 15 digits." : "");
});
