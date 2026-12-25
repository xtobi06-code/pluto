// Pluto-Raumserver: ein Durable Object pro Raum ("lobby" oder "pluto-abcd").
// Jeder Spieler schickt seinen eigenen Zustand ("Presence"), der Server verteilt ihn an alle anderen im Raum.
// Räume speichern nichts dauerhaft. Spielerkonten (PlutoAccount) speichern Passwort-Hash und Spielstand.

const ALLOWED_ORIGINS = [/^https:\/\/xtobi06-code\.github\.io$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/];
const MAX_PEERS = 16, MAX_MSG = 20000;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith("/acc/")) return accountRoute(req, env, url);
    if (url.pathname.startsWith("/dev/")) return devRoute(req, env, url);
    if (url.pathname === "/levels") { const h = cors(req); if (!h) return new Response("Nicht erlaubt", { status: 403 });
      const r = await levelStore(env).fetch("https://acc/lvget", { method: "POST", body: JSON.stringify({ v: Number(url.searchParams.get("v")) || 0, lock: !!(env.DEV_PASSWORD || env.DEV_CHECK) }) });
      return new Response(r.body, { headers: { "content-type": "application/json", "cache-control": "no-store", ...h } }); }
    const m = url.pathname.match(/^\/room\/([a-z0-9][a-z0-9_.-]{0,47})$/);
    if (!m) return new Response("Pluto-Server läuft", { headers: { "content-type": "text/plain; charset=utf-8" } });
    if (req.headers.get("Upgrade") !== "websocket") return new Response("WebSocket erwartet", { status: 426 });
    const origin = req.headers.get("Origin") || "";
    if (!ALLOWED_ORIGINS.some(r => r.test(origin))) return new Response("Nicht erlaubt", { status: 403 });
    return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req);
  },
};

export class PlutoRoom {
  constructor(state) {
    this.state = state;
    this.pres = new Map(); // peer -> letzter Zustand (geht beim Ruhezustand verloren; Clients senden alle paar Sekunden neu)
  }
  sockets() { return this.state.getWebSockets(); }
  peerOf(ws) { try { return (ws.deserializeAttachment() || {}).peer; } catch { return null; } }
  send(ws, obj) { try { ws.send(JSON.stringify(obj)); } catch {} }
  broadcast(obj, except) { const s = JSON.stringify(obj); for (const w of this.sockets()) if (w !== except) try { w.send(s); } catch {} }

  async fetch(req) {
    // Wer kurz weg war, kommt mit demselben geheimen Schlüssel als derselbe Spieler zurück. Nach außen geht nur die Prüfsumme.
    const key = new URL(req.url).searchParams.get("k") || "";
    let peer = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
    if (/^[a-zA-Z0-9]{16,64}$/.test(key)) { const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("pluto-peer:" + key)); peer = [...new Uint8Array(h)].slice(0, 8).map(b => b.toString(16).padStart(2, "0")).join(""); }
    for (const w of this.sockets()) if (this.peerOf(w) === peer) { try { w.serializeAttachment({ peer: null }); w.close(4000, "ersetzt"); } catch {} }
    if (this.sockets().filter(w => this.peerOf(w)).length >= MAX_PEERS) return new Response("Raum voll", { status: 429 });
    const [client, server] = Object.values(new WebSocketPair());
    this.state.acceptWebSocket(server);
    server.serializeAttachment({ peer });
    const live = new Set(this.sockets().map(w => this.peerOf(w)));
    const peers = [];
    for (const [p, v] of this.pres) if (live.has(p) && p !== peer) peers.push({ peer: p, p: v });
    this.send(server, { t: "hello", peer, peers, f: ["m", "clk", "id"], s: Date.now() });
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, msg) {
    if (typeof msg !== "string" || msg.length > MAX_MSG) return;
    let m; try { m = JSON.parse(msg); } catch { return; }
    const peer = this.peerOf(ws); if (!peer) return;
    if (m.t === "p" && m.p && typeof m.p === "object" && !Array.isArray(m.p)) {
      this.pres.set(peer, m.p);
      this.broadcast({ t: "u", peer, p: m.p }, ws);
    } else if (m.t === "m" && Array.isArray(m.m) && m.m.length <= 120 && m.m.every(n => typeof n === "number" && isFinite(n))) {
      this.broadcast({ t: "m", peer, m: m.m }, ws); // nur Bewegung: klein, häufig, wird nicht gespeichert
    } else if (m.t === "ping") this.send(ws, { t: "pong", c: typeof m.c === "number" ? m.c : 0, s: Date.now() }); // gemeinsame Uhr
  }
  leave(ws, bye) {
    const peer = this.peerOf(ws); if (!peer) return;
    this.pres.delete(peer);
    this.broadcast({ t: "left", peer, bye: bye ? 1 : 0 }, ws);
  }
  webSocketClose(ws, code) { this.leave(ws, code === 1000); try { ws.close(code === 1005 ? 1000 : code, "bye"); } catch {} }
  webSocketError(ws) { this.leave(ws); }
}

// ---------- Spielerkonten ----------
const USER_RE = /^[a-zA-Z0-9_-]{3,20}$/, MAX_SAVE = 200000, PBKDF2_ITER = 100000;
function cors(req) { const o = req.headers.get("Origin") || ""; return ALLOWED_ORIGINS.some(r => r.test(o)) ? { "Access-Control-Allow-Origin": o, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type", "Vary": "Origin" } : null; }
function json(obj, status, h) { return new Response(JSON.stringify(obj), { status: status || 200, headers: { "content-type": "application/json", ...(h || {}) } }); }
async function accountRoute(req, env, url) {
  const h = cors(req); if (!h) return new Response("Nicht erlaubt", { status: 403 });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  if (req.method !== "POST") return json({ err: "method" }, 405, h);
  const op = url.pathname.slice(5); if (!["register", "login", "sync", "logout", "delete"].includes(op)) return json({ err: "unknown" }, 404, h);
  let body; try { const t = await req.text(); if (t.length > MAX_SAVE + 2000) return json({ err: "too_big" }, 413, h); body = JSON.parse(t); } catch { return json({ err: "bad_json" }, 400, h); }
  const user = String(body.user || ""); if (!USER_RE.test(user)) return json({ err: "bad_user" }, 400, h);
  const stub = env.ACCOUNTS.get(env.ACCOUNTS.idFromName("u:" + user.toLowerCase()));
  const r = await stub.fetch("https://acc/" + op, { method: "POST", body: JSON.stringify({ ...body, user }) });
  return new Response(r.body, { status: r.status, headers: { "content-type": "application/json", ...h } });
}
const DEV_SALT = "706c75746f2d646576";
// Developer Mode: das Passwort steht nie im Code. Im Code (wrangler.toml, DEV_CHECK) liegt nur ein Prüfwert, aus dem es sich
// nicht zurückrechnen lässt; ein GitHub-Secret DEV_PASSWORD hat Vorrang. Wer es kennt, bekommt einen Schlüssel,
// der nur von diesem Passwort abhängt (neues Passwort = alle alten Schlüssel ungültig).
async function devRoute(req, env, url) {
  const h = cors(req); if (!h) return new Response("Nicht erlaubt", { status: 403 });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  if (req.method !== "POST") return json({ err: "method" }, 405, h);
  if (!env.DEV_PASSWORD && !env.DEV_CHECK) return json({ err: "not_set" }, 503, h);
  let b; try { const t = await req.text(); if (t.length > 40000) return json({ err: "too_big" }, 413, h); b = JSON.parse(t); } catch { return json({ err: "bad_json" }, 400, h); }
  const check = env.DEV_PASSWORD ? await sha("k:" + await pbkdf2(env.DEV_PASSWORD, DEV_SALT)) : env.DEV_CHECK, ip = await sha("ip:" + (req.headers.get("CF-Connecting-IP") || "?")), store = levelStore(env);
  const ask = (op, o) => store.fetch("https://acc/" + op, { method: "POST", body: JSON.stringify(o) }), pass = r => new Response(r.body, { status: r.status, headers: { "content-type": "application/json", ...h } });
  if (url.pathname === "/dev/login") {
    const g = await ask("devtry", { ip }); if (!g.ok) return pass(g);
    let key = "", ok = false; for (const p of new Set([String(b.pass || ""), String(b.pass || "").trim().toLowerCase().replace(/[\s-]+/g, "-")])) if (!ok) { key = await pbkdf2(p.slice(0, 200), DEV_SALT); ok = same(await sha("k:" + key), check); }
    if (!ok) { await ask("devfail", { ip }); return json({ err: "wrong_pass" }, 401, h); }
    return json({ ok: true, key }, 200, h); }
  if (!same(await sha("k:" + String(b.key || "")), check)) return json({ err: "bad_key" }, 401, h);
  if (url.pathname === "/dev/check") return json({ ok: true }, 200, h);
  if (url.pathname !== "/dev/level") return json({ err: "unknown" }, 404, h);
  if (!/^(?:[1-9]|1[0-2])-[1-6F]$/.test(b.id) || (b.level !== null && !levelOk(b.level))) return json({ err: "bad_level" }, 400, h);
  const l = b.level; return pass(await ask("lvset", { id: b.id, level: l && { n: l.n, t: l.t, w: l.w, h: l.h, d: l.d } }));
}
const levelStore = env => env.ACCOUNTS.get(env.ACCOUNTS.idFromName("lv:levels")); // Konten heißen "u:…", kann also nie kollidieren
function levelOk(l) { if (!l || typeof l !== "object" || typeof l.n !== "string" || l.n.length > 60 || !/^\w{1,20}$/.test(l.t) || !Number.isInteger(l.w) || !Number.isInteger(l.h) || l.w < 20 || l.w > 400 || l.h < 10 || l.h > 60) return false;
  if (typeof l.d !== "string" || l.d.length > 30000 || !/^[\x21-\x7e]+$/.test(l.d) || /\d{5}/.test(l.d) || /\d$/.test(l.d)) return false;
  let n = 0; const c = {}; for (const m of l.d.matchAll(/(\d*)(\D)/g)) { const k = m[1] ? +m[1] : 1; n += k; c[m[2]] = (c[m[2]] || 0) + k; } return n === l.w * l.h && c.S === 1 && c.F === 1; }
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
async function pbkdf2(pass, saltHex) { const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveBits"]);
  const salt = new Uint8Array(saltHex.match(/../g).map(x => parseInt(x, 16)));
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: PBKDF2_ITER }, key, 256)); }
async function sha(s) { return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))); }
function same(a, b) { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
// Bestes aus beiden Spielständen: geschafft, Sterne einzeln, kürzeste Bestzeit. Karte/Skin vom neueren Gerät.
function mergeSave(a, b) { a = a && typeof a === "object" ? a : { levels: {} }; b = b && typeof b === "object" ? b : { levels: {} };
  const out = { ...a, ...b, levels: {} }; const la = a.levels || {}, lb = b.levels || {};
  const coins = [a.coins, b.coins].filter(v => Number.isFinite(v) && v >= 0); if (coins.length) out.coins = Math.floor(Math.max(...coins)); else delete out.coins;
  const shop = {}; for (const s of [a.shop, b.shop]) if (s && typeof s === "object") for (const [id, v] of Object.entries(s).slice(0, 200)) if (/^[\w-]{1,24}$/.test(id) && Number.isFinite(v) && v >= 0) shop[id] = Math.min(shop[id] ?? Infinity, Math.floor(v)); if (Object.keys(shop).length) out.shop = shop; else delete out.shop;
  for (const id of new Set([...Object.keys(la), ...Object.keys(lb)])) { if (!/^[\w-]{1,24}$/.test(id)) continue; const x = la[id] || {}, y = lb[id] || {};
    const st = []; for (let i = 0; i < 3; i++) st.push(!!((x.stars || [])[i] || (y.stars || [])[i]));
    const bt = [x.bestTime, y.bestTime].filter(v => typeof v === "number" && v > 0);
    out.levels[id] = { ...x, ...y, done: !!(x.done || y.done), stars: st }; if (bt.length) out.levels[id].bestTime = Math.min(...bt); else delete out.levels[id].bestTime; }
  return out; }
export class PlutoAccount {
  constructor(state) { this.state = state; }
  async fetch(req) {
    const op = new URL(req.url).pathname.slice(1), b = await req.json(), st = this.state.storage;
    if (op === "lvget") { const v = (await st.get("v")) || 0; if (v && v === b.v) return json({ v, same: true, lock: b.lock }); const levels = {}; for (const [k, o] of await st.list({ prefix: "l:" })) levels[k.slice(2)] = o; return json({ v, levels, lock: b.lock }); }
    if (op === "devtry" || op === "devfail") { const k = "f:" + b.ip, f = (await st.get(k)) || { n: 0, until: 0 }; if (op === "devtry") return f.until > Date.now() ? json({ err: "locked" }, 429) : json({ ok: true });
      f.n++; if (f.n >= 6) { f.n = 0; f.until = Date.now() + 15 * 60000; } await st.put(k, f); return json({ ok: true }); }
    if (op === "lvset") { const k = "l:" + b.id, old = (await st.get(k)) || null, hist = (await st.get("h:" + b.id)) || []; hist.unshift({ at: Date.now(), level: old }); await st.put("h:" + b.id, hist.slice(0, 10)); // letzte 10 Fassungen bleiben
      if (b.level) await st.put(k, b.level); else await st.delete(k); const v = Date.now(); await st.put("v", v); return json({ ok: true, v }); }
    const acc = await st.get("acc");
    if (op === "register") {
      if (acc) return json({ err: "taken" }, 409);
      const pass = String(b.pass || ""); if (pass.length < 6 || pass.length > 100) return json({ err: "bad_pass" }, 400);
      const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
      const save = mergeSave({ levels: {} }, b.save);
      const tok = hex(crypto.getRandomValues(new Uint8Array(24)));
      await st.put("acc", { name: b.user, salt, hash: await pbkdf2(pass, salt), created: Date.now(), tokens: [await sha(tok)], fails: 0, lockUntil: 0 });
      await st.put("save", save);
      return json({ ok: true, user: b.user, token: tok, save });
    }
    if (!acc) return json({ err: "no_user" }, 404);
    if (op === "login") {
      if (acc.lockUntil > Date.now()) return json({ err: "locked" }, 429);
      const ok = same(await pbkdf2(String(b.pass || ""), acc.salt), acc.hash);
      if (!ok) { acc.fails = (acc.fails || 0) + 1; if (acc.fails >= 8) { acc.lockUntil = Date.now() + 15 * 60000; acc.fails = 0; } await st.put("acc", acc); return json({ err: "wrong_pass" }, 401); }
      const tok = hex(crypto.getRandomValues(new Uint8Array(24))); acc.fails = 0; acc.tokens = [await sha(tok), ...(acc.tokens || [])].slice(0, 12); await st.put("acc", acc);
      const save = mergeSave(await st.get("save"), b.save); await st.put("save", save);
      return json({ ok: true, user: acc.name, token: tok, save });
    }
    const th = await sha(String(b.token || "")); if (!(acc.tokens || []).some(t => same(t, th))) return json({ err: "bad_token" }, 401);
    if (op === "logout") { acc.tokens = acc.tokens.filter(t => !same(t, th)); await st.put("acc", acc); return json({ ok: true }); }
    if (op === "delete") {
      if (acc.lockUntil > Date.now()) return json({ err: "locked" }, 429);
      if (!same(await pbkdf2(String(b.pass || ""), acc.salt), acc.hash)) { acc.fails = (acc.fails || 0) + 1; if (acc.fails >= 8) { acc.lockUntil = Date.now() + 15 * 60000; acc.fails = 0; } await st.put("acc", acc); return json({ err: "wrong_pass" }, 401); }
      await st.deleteAll(); return json({ ok: true });
    }
    if (op === "sync") { const save = mergeSave(await st.get("save"), b.save); await st.put("save", save); return json({ ok: true, user: acc.name, save }); }
    return json({ err: "unknown" }, 404);
  }
}
