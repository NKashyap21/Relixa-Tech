import { createHmac } from "node:crypto";
import { calculate, fields, restoreInputs } from "../public/calculations.js";
import { services } from "../src/content.mjs";
export const configured = () =>
  [
    "SUPABASE_URL",
    "SUPABASE_SERVICE_ROLE_KEY",
    "RESEND_API_KEY",
    "EMAIL_FROM",
    "RATE_LIMIT_SECRET",
  ].every((k) => process.env[k]);
const validServices = new Set([
  ...services.map((s) => s.slug),
  "assessment",
  "solution-design",
  "technology",
]);
export function validate(body) {
  if (
    !body ||
    Array.isArray(body) ||
    typeof body !== "object" ||
    body.website ||
    ["file","rfq","attachment","attachments"].some(key => key in body) ||
    body.consent !== true ||
    !validServices.has(body.service) ||
    !/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(
      body.requestId,
    )
  )
    throw Error("Invalid enquiry.");
  const data = { service: body.service, consent: true };
  if (body.intent && ["assessment", "consultation", "rfq"].includes(body.intent)) data.intent = body.intent;
  if (data.service === "assessment" && (typeof body.assessmentArea !== "string" || !body.assessmentArea.trim() || body.assessmentArea.length > 160))
    throw Error("Choose an assessment area.");
  if (data.service === "assessment") data.assessmentArea = body.assessmentArea.trim();
  for (const [key, max, required] of [
    ["name", 100, true],
    ["company", 160, true],
    ["email", 254, true],
    ["mobile", 22, true],
    ["location", 120, true],
    ["requirements", 5000, data.service !== "assessment"],
    ["designation", 100],
    ["start", 10],
    ["source", 200],
    ["referrer", 255],
  ]) {
    const value = body[key] ?? "";
    if (
      typeof value !== "string" ||
      value.length > max ||
      (required && !value.trim())
    )
      throw Error("Check " + key + ".");
    data[key] = value.trim();
  }
  data.email = data.email.toLowerCase();
  if (
    !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/u.test(data.email) ||
    !/^\+?[\d ()-]+$/.test(data.mobile) ||
    !/^\d{7,15}$/.test(data.mobile.replace(/\D/g, "")) ||
    (data.service !== "assessment" && data.requirements.length < 10)
  )
    throw Error("Check the email, mobile number and project requirements.");
  if (
    data.start &&
    (!/^\d{4}-\d{2}-\d{2}$/.test(data.start) ||
      isNaN(Date.parse(data.start)) ||
      new Date(data.start).toISOString().slice(0, 10) !== data.start)
  )
    throw Error("Check the commencement date.");
  for (const key of ["area", "manpower"])
    if (body[key] !== undefined && body[key] !== "") {
      const v = Number(body[key]);
      if (
        !["number", "string"].includes(typeof body[key]) ||
        !Number.isFinite(v) ||
        v < 0 ||
        v > 1e9 ||
        (key === "manpower" && !Number.isInteger(v))
      )
        throw Error("Check " + key + ".");
      data[key] = v;
    }
  data.source = /^\/[a-z0-9/-]*$/.test(data.source) ? data.source : "/contact/";
  if (data.referrer) {
    try {
      const u = new URL(data.referrer);
      data.referrer = ["http:", "https:"].includes(u.protocol) ? u.origin : "";
    } catch {
      data.referrer = "";
    }
  }
  data.campaign = {};
  for (const key of [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_term",
    "utm_content",
  ])
    if (typeof body.campaign?.[key] === "string")
      data.campaign[key] = body.campaign[key].slice(0, 100);
  if (body.calculator) {
    const { kind } = body.calculator;
    const inputs = restoreInputs(kind, body.calculator.inputs);
    const results = calculate(kind, inputs);
    data.calculator = {
      kind,
      inputs: Object.fromEntries(
        fields[kind].map((f) => [f.key, inputs[f.key]]),
      ),
      results,
    };
  }
  return data;
}
export async function rpc(name, params) {
  const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key } = process.env;
  const result = await fetch(
    url.replace(/\/$/, "") + "/rest/v1/rpc/relixa_" + name,
    {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(params),
      signal: AbortSignal.timeout(7000),
    },
  );
  if (!result.ok) {
    const err = await result.json().catch(() => ({}));
    throw Error(
      ["rate_limited", "conflict"].includes(err.message)
        ? err.message
        : "database_unavailable",
    );
  }
  const raw = await result.text();
  return raw ? JSON.parse(raw) : null;
}
export const hash = (v) =>
  createHmac("sha256", process.env.RATE_LIMIT_SECRET).update(v).digest("hex");
export async function deliver(lead = null) {
  const pending = await rpc("pending", { p_lead: lead });
  await Promise.all(
    pending.map(async (row) => {
      const sales = row.audience === "sales",
        ref = "RLX-" + row.lead;
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + process.env.RESEND_API_KEY,
          "Content-Type": "application/json",
          "Idempotency-Key": row.lead + "-" + row.audience,
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM,
          to: [sales ? "info@relixa.in" : row.email],
          subject:
            (sales ? "New project enquiry " : "Relixa enquiry received ") + ref,
          text: sales
            ? "Review enquiry " + ref + " in the private lead database."
            : "Thank you for contacting Relixa Logistics. Your project enquiry has been received. Your reference is " +
              ref +
              ".",
        }),
        signal: AbortSignal.timeout(6000),
      });
      if (!response.ok) throw Error("email_unavailable");
      await rpc("sent", { p_lead: row.lead, p_audience: row.audience });
    }),
  );
}
