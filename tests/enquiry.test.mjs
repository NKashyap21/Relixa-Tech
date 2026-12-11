import test from "node:test";
import assert from "node:assert/strict";
import handler from "../api/enquiry.js";
import retry from "../api/notifications.js";
import { validate } from "../server/leads.mjs";
const customer = {
  requestId: "c6e4fb4a-ebf3-4001-bef3-04ac48c5c4b6",
  service: "warehousing",
  name: "Example Buyer",
  company: "Example",
  email: "buyer@example.invalid",
  mobile: "9999999999",
  location: "Demo site",
  requirements: "Plan a storage operation",
  consent: true,
};
function response() {
  return {
    headers: {},
    setHeader(k, v) {
      this.headers[k] = v;
    },
    status(n) {
      this.code = n;
      return this;
    },
    json(x) {
      this.body = x;
    },
  };
}
test("reject invalid form values and minimise attribution", () => {
  for (const bad of [
    { website: "bot" },
    { email: "invalid" },
    { mobile: "123" },
    { consent: false },
    { start: "2025-02-31" },
    { service: "unknown" },
    { area: -1 },
    { calculator: { kind: "toString", inputs: {} } },
  ])
    assert.throws(() => validate({ ...customer, ...bad }));
  const clean = validate({
    ...customer,
    referrer: "https://example.test/private?email=x",
    source: "/contact/?email=x",
  });
  assert.equal(clean.referrer, "https://example.test");
  assert.equal(clean.source, "/contact/");
});
test("failure responses, idempotent delivery contract and notification protection", async (t) => {
  const env = { ...process.env };
  t.after(() => {
    for (const k of Object.keys(process.env))
      if (!(k in env)) delete process.env[k];
    Object.assign(process.env, env);
  });
  delete process.env.SUPABASE_URL;
  const call = async (headers = {}, body = customer) => {
    const res = response();
    await handler(
      {
        method: "POST",
        headers: {
          host: "example.test",
          "content-type": "application/json",
          ...headers,
        },
        body,
        socket: { remoteAddress: "127.0.0.1" },
      },
      res,
    );
    return res;
  };
  assert.equal((await call()).code, 503);
  assert.equal((await call({ origin: "https://other.test" })).code, 403);
  assert.equal(
    (await call({ "content-type": "multipart/form-data" })).code,
    415,
  );
  const denied = response();
  await retry({ method: "GET", headers: {} }, denied);
  assert.equal(denied.code, 403);
  Object.assign(process.env, {
    SUPABASE_URL: "https://test.invalid",
    SUPABASE_SERVICE_ROLE_KEY: "mock",
    RESEND_API_KEY: "mock",
    EMAIL_FROM: "test@example.invalid",
    RATE_LIMIT_SECRET: "testing",
  });
  const sent = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.endsWith("_submit")) return Response.json(customer.requestId);
    if (url.endsWith("_pending"))
      return Response.json(
        ["sales", "customer"].map((audience) => ({
          lead: customer.requestId,
          audience,
          email: customer.email,
        })),
      );
    if (url.endsWith("/emails")) sent.push(JSON.parse(options.body).to[0]);
    return Response.json(null);
  });
  const ok = await call();
  assert.equal(ok.code, 201);
  assert.equal(ok.body.reference, "RLX-" + customer.requestId);
  assert.deepEqual(sent.sort(), [customer.email, "info@relixa.in"]);
});

test("PDF quarantine intake and assessment validation", async (t) => {
  const {validateRfq} = await import("../server/rfq.mjs");
  const previous = process.env.ENABLE_PRIVATE_RFQ;
  t.after(() => {
    if (previous === undefined) delete process.env.ENABLE_PRIVATE_RFQ;
    else process.env.ENABLE_PRIVATE_RFQ = previous;
  });
  const file = {name:"scope.pdf", base64:Buffer.from("%PDF-1.4\n%%EOF").toString("base64")};
  delete process.env.ENABLE_PRIVATE_RFQ;
  assert.throws(() => validateRfq(file));
  process.env.ENABLE_PRIVATE_RFQ = "true";
  assert.deepEqual(validateRfq(file), file);
  for (const change of [{name:"scope.txt"}, {base64:"invalid"}, {base64:Buffer.from("plain text").toString("base64")}, {base64:"A".repeat(3000000)}])
    assert.throws(() => validateRfq({...file, ...change}));
  assert.throws(() => validate({...customer, service:"assessment", requirements:""}));
  assert.equal(validate({...customer, service:"assessment", requirements:"", assessmentArea:"Inventory management"}).assessmentArea, "Inventory management");
});
