// Tägliche Rätsel: jedes ist lösbar, und die schon ausgegebenen bleiben für immer gleich. Aufruf: node tools/pruefung/raetsel.js [Tage]
const fs = require("fs"), path = require("path"), code = fs.readFileSync(path.join(__dirname, "../../js/93-raetsel.js"), "utf8");
const A = new Function(code + ";return {DQ_START,DQ_W,DQ_H,dqNum,dqKey,dqKind,dqHard,dqGet,dqSlide,dqDriftSolve,dqBeamAll,dqBits,dqBeamRun,dqRadarSolve};")();
const tage = +process.argv[2] || 420, st = {}, bad = []; let max = 0, sum = "";
for (let i = 0; i < tage; i++) { const k = A.dqKey(A.dqNum(A.DQ_START) + i), t = process.hrtime.bigint(), q = A.dqGet(k), ms = Number(process.hrtime.bigint() - t) / 1e6, p = q.p; max = Math.max(max, ms); const s = st[q.kind + q.hard] = st[q.kind + q.hard] || { n: 0, par: {}, ms: 0 }; s.n++; s.ms += ms;
  if (!p) { bad.push([k, q.kind, "kein Rätsel"]); continue; } s.par[p.par] = (s.par[p.par] || 0) + 1;
  if (q.kind === "drift") { const l = A.dqDriftSolve(p, p.p, 0); if (!l || l.length !== p.par) bad.push([k, "drift"]); }
  if (q.kind === "beam") { const l = A.dqBeamAll(p); if (!l.length || Math.min(...l.map(c => A.dqBits(c ^ p.k))) !== p.par) bad.push([k, "beam"]); s.sol = (s.sol || 0) + l.length; }
  if (q.kind === "radar") { const K = A.dqRadarSolve(p, null, q.hard), al = [...K].filter(e => e[1]).map(e => e[0]).sort((a, b) => a - b); if (al.join() !== p.a.join()) bad.push([k, "radar"]); s.zahlen = (s.zahlen || 0) + p.z.filter(v => v >= 0).length; }
  if (i < 90) sum += JSON.stringify(p); }
let h = 2166136261; for (let i = 0; i < sum.length; i++) h = Math.imul(h ^ sum.charCodeAt(i), 16777619); h = (h >>> 0).toString(16);
for (const k in st) { const s = st[k]; console.log(k, "Tage", s.n, "Züge", JSON.stringify(s.par), "ms", (s.ms / s.n).toFixed(1), s.sol ? "Lösungen " + (s.sol / s.n).toFixed(1) : "", s.zahlen ? "Zahlen " + (s.zahlen / s.n).toFixed(1) : ""); }
const SOLL = "bda61ec9";
console.log("längste Rechenzeit", max.toFixed(0), "ms; Fehler", bad.length, bad.slice(0, 5)); console.log("Prüfsumme der ersten 90 Tage", h, tage < 90 ? "" : h === SOLL ? "unverändert" : "ANDERS ALS " + SOLL); process.exit(bad.length ? 1 : 0);
