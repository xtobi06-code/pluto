// Pluto-Raumserver: ein Durable Object pro Raum ("lobby" oder "pluto-abcd").
// Jeder Spieler schickt seinen eigenen Zustand ("Presence"), der Server verteilt ihn an alle anderen im Raum.
// Nichts wird dauerhaft gespeichert.

const ALLOWED_ORIGINS = [/^https:\/\/xtobi06-code\.github\.io$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/];
const MAX_PEERS = 16, MAX_MSG = 6000;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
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

  async fetch() {
    if (this.sockets().length >= MAX_PEERS) return new Response("Raum voll", { status: 429 });
    const [client, server] = Object.values(new WebSocketPair());
    const peer = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
    this.state.acceptWebSocket(server);
    server.serializeAttachment({ peer });
    const live = new Set(this.sockets().map(w => this.peerOf(w)));
    const peers = [];
    for (const [p, v] of this.pres) if (live.has(p) && p !== peer) peers.push({ peer: p, p: v });
    this.send(server, { t: "hello", peer, peers });
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, msg) {
    if (typeof msg !== "string" || msg.length > MAX_MSG) return;
    let m; try { m = JSON.parse(msg); } catch { return; }
    const peer = this.peerOf(ws); if (!peer) return;
    if (m.t === "p" && m.p && typeof m.p === "object" && !Array.isArray(m.p)) {
      this.pres.set(peer, m.p);
      this.broadcast({ t: "u", peer, p: m.p }, ws);
    } else if (m.t === "ping") this.send(ws, { t: "pong" });
  }
  leave(ws) {
    const peer = this.peerOf(ws); if (!peer) return;
    this.pres.delete(peer);
    this.broadcast({ t: "left", peer }, ws);
  }
  webSocketClose(ws, code) { this.leave(ws); try { ws.close(code === 1005 ? 1000 : code, "bye"); } catch {} }
  webSocketError(ws) { this.leave(ws); }
}
