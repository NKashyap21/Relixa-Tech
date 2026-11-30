import { deliver, configured } from "../server/leads.mjs";
export default async function retry(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (
    req.method !== "GET" ||
    !process.env.CRON_SECRET ||
    req.headers.authorization !== "Bearer " + process.env.CRON_SECRET
  )
    return res.status(403).json({ error: "Access denied." });
  if (!configured())
    return res.status(503).json({ error: "Integration unavailable." });
  try {
    await deliver();
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(503).json({ error: "Retry pending." });
  }
}
