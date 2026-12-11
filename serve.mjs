// A static server for dist/, on http://localhost:4173
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const DIST = path.join(import.meta.dirname, "dist");
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml",
  ".webp": "image/webp", ".jpg": "image/jpeg", ".gif": "image/gif", ".woff2": "font/woff2", ".txt": "text/plain" };
http.createServer((req, res) => {
  let f = path.normalize(path.join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname)));
  if (!f.startsWith(DIST)) return res.writeHead(403).end();
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f)) return res.writeHead(404).end("Not found");
  res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] ?? "application/octet-stream", "Cache-Control": "no-store" });
  fs.createReadStream(f).pipe(res);
}).listen(4173, "127.0.0.1", () => console.log("http://localhost:4173"));
