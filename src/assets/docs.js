import { viewer } from "./viewer.js";
viewer();

// search: every section of the guide, ranked by where the words are found
const box = document.querySelector(".search");
const input = box.querySelector("input"), hits = box.querySelector("ul"), base = box.dataset.base;
let index;
const load = () => (index ??= fetch(`${base}search.json`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }));
input.addEventListener("focus", () => load().catch(() => { index = undefined; }), { once: true });

function row(x, words) {
  const li = document.createElement("li"), a = document.createElement("a"), s = document.createElement("strong"), t = document.createElement("span");
  a.href = base + x.u;
  s.textContent = x.s === x.p ? x.p : `${x.s}, in ${x.p}`;
  const low = x.t.toLowerCase(), at = Math.max(0, low.indexOf(words.find((w) => low.includes(w))) - 40);
  t.textContent = (at ? "… " : "") + x.t.slice(at, at + 130) + (x.t.length > at + 130 ? " …" : "");
  a.append(s, t);
  li.append(a);
  return li;
}
const note = (text) => { const li = document.createElement("li"); li.textContent = text; hits.replaceChildren(li); };

input.addEventListener("input", async () => {
  const q = input.value.trim().toLowerCase();
  if (q.length < 2) return hits.replaceChildren();
  const stale = () => q !== input.value.trim().toLowerCase();
  let data;
  try { data = await load(); } catch {
    index = undefined;
    return stale() ? undefined : note("The search index didn't load. Check your connection and type again.");
  }
  if (stale()) return;
  const words = q.split(/\s+/);
  const found = data.map((x) => {
    const s = x.s.toLowerCase(), t = x.t.toLowerCase(), p = x.p.toLowerCase();
    if (!words.every((w) => s.includes(w) || t.includes(w) || p.includes(w))) return null;
    return { x, n: (s.includes(q) ? 100 : 0) + (t.includes(q) ? 30 : 0) + words.filter((w) => s.includes(w)).length * 20 + words.filter((w) => p.includes(w)).length * 8 };
  }).filter(Boolean).sort((a, b) => b.n - a.n).slice(0, 8);
  if (!found.length) return note(`Nothing in the guide matches "${input.value.trim()}".`);
  hits.replaceChildren(...found.map(({ x }) => row(x, words)));
});

// the outline follows the page
const links = new Map([...document.querySelectorAll(".toc a")].map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
if (links.size) {
  const heads = [...links.keys()].map((id) => document.getElementById(id)).filter(Boolean);
  const mark = () => {
    const h = heads.findLast((x) => x.getBoundingClientRect().top < 130) ?? heads[0];
    links.forEach((a, id) => a.classList.toggle("here", id === h.id));
  };
  addEventListener("scroll", mark, { passive: true });
  mark();
}

// on a small screen the list of pages starts closed
const menu = document.querySelector(".menu"), small = matchMedia("(max-width: 900px)");
if (menu) {
  const fit = () => { menu.open = !small.matches; };
  small.addEventListener("change", fit);
  fit();
}

// with reduced motion, an animated picture shows its first frame; opening it plays it
if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
  for (const img of document.querySelectorAll('img[src$=".gif"]')) {
    const freeze = () => {
      const c = Object.assign(document.createElement("canvas"), { width: img.naturalWidth, height: img.naturalHeight });
      c.getContext("2d").drawImage(img, 0, 0);
      img.src = c.toDataURL();
    };
    if (img.complete && img.naturalWidth) freeze(); else img.addEventListener("load", freeze, { once: true });
  }
}
