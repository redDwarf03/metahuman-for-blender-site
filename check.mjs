// Every internal link, anchor and file of dist/ must exist.
import fs from "node:fs";
import path from "node:path";

const DIST = path.join(import.meta.dirname, "dist");
const pages = fs.readdirSync(DIST, { recursive: true }).filter((f) => f.endsWith(".html")).map((f) => path.join(DIST, f));
const text = new Map(pages.map((p) => [p, fs.readFileSync(p, "utf8")]));
const ids = new Map([...text].map(([p, t]) => [p, new Set([...t.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
let links = 0, bad = 0;
for (const [page, t] of text) {
  for (const [, url] of t.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    if (/^https?:/.test(url)) continue;
    links++;
    const [file, hash] = url.split("#").map(decodeURIComponent);
    let to = file ? path.resolve(path.dirname(page), file) : page;
    if (fs.existsSync(to) && fs.statSync(to).isDirectory()) to = path.join(to, "index.html");
    if (fs.existsSync(to) && (!hash || ids.get(to)?.has(hash))) continue;
    console.log(`[FAIL] ${path.relative(DIST, page)}: ${url}`);
    bad++;
  }
}
console.log(`${links} internal links in ${pages.length} pages, ${bad} broken`);
process.exit(bad ? 1 : 0);
