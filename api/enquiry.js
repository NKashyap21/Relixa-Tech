import { configured, validate, rpc, deliver, hash } from "../server/leads.mjs";
export default async function enquiry(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "GET")
    return res.status(200).json({ available: configured(), uploads: false });
  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Unsupported method." });
  }
  if (!/^application\/json(?:;|$)/i.test(req.headers["content-type"] || ""))
    return res
      .status(415)
      .json({ error: "Submit an enquiry as JSON. Attachments are disabled." });
  if (req.headers.origin) {
    try {
      if (new URL(req.headers.origin).host !== req.headers.host) throw Error();
    } catch {
      return res.status(403).json({ error: "Invalid origin." });
    }
  }
  if (Buffer.byteLength(JSON.stringify(req.body ?? null)) > 24000)
    return res.status(413).json({ error: "Enquiry is too large." });
  let data;
  try {
    data = validate(req.body);
  } catch (e) {
    return res.status(400).json({ error: e.message });
  }
  if (!configured())
    return res
      .status(503)
      .json({
        error:
          "Development mode: lead submission is awaiting configuration. Contact Relixa on WhatsApp.",
      });
  try {
    const ip = process.env.VERCEL
      ? req.headers["x-vercel-forwarded-for"] || req.socket?.remoteAddress
      : req.socket?.remoteAddress;
    const ref = await rpc("submit", {
      p_id: req.body.requestId,
      p_hash: hash(JSON.stringify(data)),
      p_data: data,
      p_actor: hash(String(ip).split(",")[0]),
      p_email: hash(data.email),
    });
    try {
      await deliver(ref);
    } catch {
      console.warn("Enquiry email pending retry");
    }
    return res.status(201).json({ reference: "RLX-" + ref });
  } catch (e) {
    const status = { rate_limited: 429, conflict: 409 }[e.message] || 503;
    return res
      .status(status)
      .json({
        error:
          status === 429
            ? "Too many recent enquiries. Please try again later."
            : status === 409
              ? "This request changed. Review the form and submit again."
              : "Receipt could not be confirmed. Retry with the same details.",
      });
  }
}
