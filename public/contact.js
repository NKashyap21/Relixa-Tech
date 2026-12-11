import { track } from "./site.js";
import { fields, calculate, restoreInputs } from "./calculations.js";
const form = document.querySelector("#enquiry"),
  message = document.querySelector("#feedback"),
  button = form.querySelector("button"),
  notice = document.querySelector("#availability");
const params = new URLSearchParams(location.search),
  service = params.get("service"),
  kind = params.get("tool");
if ([...(form.service.options || [])].some((o) => o.value === service))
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
const fileInput = document.querySelector("#rfq-file");
const assessment = form.service.value === "assessment";
let emailOnly = false;
function emailDraft() {
  const details = [...form.querySelectorAll("label input, label select, label textarea")]
    .filter(field => field.value && field.name && !["checkbox", "file"].includes(field.type) && field.name !== "website")
    .map(field => (field.labels[0]?.firstChild.textContent.trim() || field.name) + ": " + field.value);
  if (calc && form.attachEstimate?.checked) details.push("Calculator assumptions: " + JSON.stringify(calc.inputs));
  const subject = assessment ? "Warehouse assessment request" : "Relixa project enquiry";
  return "mailto:info@relixa.in?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(details.join("\n"));
}
function showEmailOption() {
  emailOnly = true;
  button.textContent = "Prepare email enquiry";
  notice.className = "notice";
  notice.textContent = "Online submission is currently unavailable. Complete the form to prepare a draft, then send it from your email app.";
}
async function availability() {
  try {
    const response = await fetch("/api/enquiry");
    if (!response.ok) throw Error();
    const status = await response.json();
    if (!status.available) throw Error();
    if (fileInput && status.uploads) {
      fileInput.disabled = false;
      document.querySelector("#upload-note").textContent = "Attach one PDF up to 2 MB. Your document is held privately for review.";
    }
  } catch {
    showEmailOption();
  }
}
function readDocument(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ name: file.name, base64: reader.result.split(",")[1] });
    reader.onerror = () => reject(Error("The document could not be read."));
    reader.readAsDataURL(file);
  });
}
availability();
let requestId = crypto.randomUUID(),
  lastPayload = "",
  busy = false;
form.onsubmit = async (e) => {
  e.preventDefault();
  if (busy || !form.reportValidity()) return;
  if (emailOnly) {
    const draft = document.createElement("a");
    draft.href = emailDraft();
    draft.textContent = "Open your draft in your email app";
    message.replaceChildren("Send the draft to complete your enquiry. ", draft);
    draft.click();
    return;
  }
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
  if (assessment) data.intent = "assessment";
  else if (Object.hasOwn(intent, params.get("intent"))) data.intent = params.get("intent");
  busy = true;
  button.disabled = true;
  button.textContent = "Submitting…";
  message.textContent = "";
  try {
    const file = fileInput?.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024 || !/\.pdf$/i.test(file.name)) throw Error("Choose a PDF of up to 2 MB.");
      data.document = await readDocument(file);
    }
    const content = JSON.stringify(data);
    if (lastPayload && content !== lastPayload) requestId = crypto.randomUUID();
    lastPayload = content;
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
    if (result.rfqReceived) track("rfq_upload");
    if (assessment) track("assessment_request");
    if (data.intent === "consultation") track("consultation_request");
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
