import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import enquiry from "../api/enquiry.js";
import notifications from "../api/notifications.js";
const root = resolve("build"),
  headers = JSON.parse(await readFile("vercel.json")).headers[0].headers;
const types = {
  ".js": "text/javascript",
  ".css": "text/css",
  ".html": "text/html",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".xml": "application/xml",
  ".txt": "text/plain",
};
const server = http.createServer(async (req, res) => {
  for (const { key, value } of headers) res.setHeader(key, value);
  try {
    const path = decodeURIComponent(
      new URL(req.url, "http://localhost").pathname,
    );
    if (path === "/about" || path === "/about/") {
      res.writeHead(308, { Location: "/#about" });
      return res.end();
    }
    if (
      ["/api/enquiry", "/api/notifications"].includes(path.replace(/\/$/, ""))
    ) {
      res.status = (n) => {
        res.statusCode = n;
        return res;
      };
      res.json = (x) => {
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(x));
      };
      let raw = "";
      for await (const chunk of req) {
        raw += chunk;
        if (Buffer.byteLength(raw) > 24000)
          return res.status(413).json({ error: "Too large." });
      }
      if (raw) {
        try {
          req.body = JSON.parse(raw);
        } catch {
          return res.status(400).json({ error: "Invalid JSON." });
        }
      }
      return await (path.startsWith("/api/enquiry") ? enquiry : notifications)(
        req,
        res,
      );
    }
    let file = resolve(root, "." + path);
    if (file !== root && !file.startsWith(root + sep)) throw Error();
    if ((await stat(file)).isDirectory()) file += "/index.html";
    const bytes = await readFile(file);
    res.setHeader(
      "Content-Type",
      types[extname(file)] || "application/octet-stream",
    );
    res.end(bytes);
  } catch {
    res.statusCode = 404;
    res.end("Page unavailable");
  }
});
server.listen(Number(process.env.PORT || 4173), "127.0.0.1", () =>
  console.log("Local preview http://127.0.0.1:" + server.address().port),
);
