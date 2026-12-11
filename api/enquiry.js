import { rfqEnabled, rfqLimit, validateRfq } from "../server/rfq.mjs";
import { configured, validate, rpc, deliver, hash } from "../server/leads.mjs";
export default async function enquiry(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "GET")
    return res.status(200).json({ available: configured(), uploads: configured() && rfqEnabled() });
  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Unsupported method." });
  }
  if (!/^application\/json(?:;|$)/i.test(req.headers["content-type"] || ""))
    return res
      .status(415)
      .json({ error: "Use the online enquiry form to submit your request." });
  if (req.headers.origin) {
    try {
      if (new URL(req.headers.origin).host !== req.headers.host) throw Error();
    } catch {
      return res.status(403).json({ error: "Invalid origin." });
    }
  }
  const { document: documentUpload, ...fields } = req.body ?? {};
  if (Buffer.byteLength(JSON.stringify(fields)) > 24000 ||
      (documentUpload && Buffer.byteLength(JSON.stringify(documentUpload)) > rfqLimit * 4 / 3 + 1024))
    return res.status(413).json({ error: "Enquiry is too large." });
  let data, file;
  try {
    data = validate(fields);
    if (documentUpload !== undefined) file = validateRfq(documentUpload);
  } catch (e) {
    return res.status(400).json({ error: e.message });
  }
  if (!configured())
    return res
      .status(503)
      .json({
        error:
          "Online submission is awaiting configuration. Please use the business email or WhatsApp link.",
      });
  try {
    const ip = process.env.VERCEL
      ? req.headers["x-vercel-forwarded-for"] || req.socket?.remoteAddress
      : req.socket?.remoteAddress;
    const ref = await rpc(file ? "submit_rfq" : "submit", {
      p_id: req.body.requestId,
      p_hash: hash(JSON.stringify(file ? [data, file] : data)),
      ...(file ? { p_name: file.name, p_file: file.base64 } : {}),
      p_data: data,
      p_actor: hash(String(ip).split(",")[0]),
      p_email: hash(data.email),
    });
    try {
      await deliver(ref);
    } catch {
      console.warn("Enquiry email pending retry");
    }
    return res.status(201).json({ reference: "RLX-" + ref, ...(file ? { rfqReceived: true } : {}) });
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
