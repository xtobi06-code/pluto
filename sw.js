// Pluto ohne Netz: hält die zuletzt vollständig geladene Fassung des Spiels auf dem Gerät.
// Seite: zuerst Netz, sonst Vorrat. Spieldateien mit ?v=Fassung ändern sich nie und kommen deshalb zuerst aus dem Vorrat.
// Eine neue Fassung ersetzt die alte erst, wenn alle ihre Dateien da sind. So passt auch ohne Netz immer alles zusammen.
const META = "pluto-meta", box = v => "pluto-v" + v, base = () => new URL("./", self.registration.scope);
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
const cur = async () => { const r = await (await caches.open(META)).match("cur"); return r ? (await r.text()) : ""; };
const vOf = t => (/pluto-version" content="(\d+)/.exec(t) || [])[1] || "";
const inTime = (p, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error("langsam")), ms); p.then(r => { clearTimeout(t); ok(r); }, e => { clearTimeout(t); no(e); }); });
async function page(req, off) {
  const v = await cur(), old = v ? await (await caches.open(box(v))).match("index.html") : null;
  if (off && old) return old;
  try { const r = await (old ? inTime(fetch(req), 4500) : fetch(req)); if (r.ok || !old) return r; } catch (e) { if (!old) throw e; }
  return old;
}
async function file(req, path, v) {
  const c = await caches.open(box(v)), hit = await c.match(path); if (hit) return hit;
  const r = await fetch(req); if (r.ok) c.put(path, r.clone()).catch(() => {}); return r;
}
self.addEventListener("fetch", e => {
  const q = e.request, u = new URL(q.url), b = base(); if (q.method !== "GET" || u.origin !== b.origin || !u.pathname.startsWith(b.pathname)) return;
  const path = u.pathname.slice(b.pathname.length), v = u.searchParams.get("v");
  if (q.mode === "navigate") { if (path === "" || path === "index.html") e.respondWith(page(q, u.searchParams.has("off"))); return; }
  if (/^\d+$/.test(v || "") && /^(js|levels)\/[\w-]+\.js(on)?$/.test(path)) { e.respondWith(file(q, path, v)); return; }
  if (/^(icons\/[\w-]+\.png|manifest\.json)$/.test(path)) e.respondWith(fetch(q).catch(async () => (await caches.match(path)) || Response.error()));
});
/* Die Seite meldet nach dem Start ihre Fassung und Dateiliste: alles Fehlende holen, dann umschalten und Altes löschen */
let busy = null;
async function save(v, files) {
  const c = await caches.open(box(v)), miss = []; for (const f of files) if (!(await c.match(f))) miss.push(f);
  for (let i = 0; i < miss.length; i += 6) await Promise.all(miss.slice(i, i + 6).map(async f => { const r = await fetch(f + "?v=" + v, { cache: "no-cache" }); if (!r.ok) throw new Error(f); await c.put(f, r); }));
  if (!(await c.match("index.html"))) { const r = await fetch("index.html?t=" + Date.now(), { cache: "no-store" }), t = await r.clone().text(); if (!r.ok || vOf(t) !== String(v)) throw new Error("andere Fassung"); await c.put("index.html", r); }
  for (const f of ["icons/icon-192.png", "manifest.json"]) if (!(await c.match(f))) try { const r = await fetch(f); if (r.ok) await c.put(f, r); } catch {}
  await (await caches.open(META)).put("cur", new Response(String(v))); for (const k of await caches.keys()) if (k.startsWith("pluto-v") && k !== box(v)) await caches.delete(k);
}
self.addEventListener("message", e => { const m = e.data || {}, say = o => { try { e.source.postMessage(o); } catch {} };
  if (m.t === "save" && /^\d+$/.test(m.v) && Array.isArray(m.files)) { const p = busy = (busy || Promise.resolve()).catch(() => {}).then(() => save(m.v, m.files.filter(f => /^(js|levels)\/[\w-]+\.js(on)?$/.test(f)))); e.waitUntil(p.then(() => say({ t: "saved", v: m.v }), x => say({ t: "fail", v: m.v, e: String(x && x.message || x) }))); }
  if (m.t === "ask") e.waitUntil(cur().then(v => say({ t: "cur", v }))); });
