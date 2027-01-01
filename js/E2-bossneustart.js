// ================================================================
//  NACH DEM TOD FÄNGT JEDER BOSS WIRKLICH VON VORN AN
//  Beim ersten Schritt merkt sich das Spiel, wie der Boss aus dem Aufbau kommt. Beim Neustart fällt alles weg, was erst im Kampf dazukam
//  (Gestalt, Zähler, Merker), der Rest geht auf den Anfang zurück; danach läuft der Aufbau wie immer. Prüfung: tools/pruefung/neustart.py
// ================================================================
const BN_BLEIBT=new Set(["id","maxHp","hp","hard","seen","alive","gone"]), BN_NEU=new WeakMap();
const bnEinfach=v=>v===null||typeof v!=="object"&&typeof v!=="function";
{ const p=updateEnt; updateEnt=function(e){ if(e.k==="enemy"&&e.type==="boss"&&!BN_NEU.has(e)){ const m=new Map(); for(const k in e) m.set(k,bnEinfach(e[k])?e[k]:undefined); BN_NEU.set(e,m); }
    if(!(e.k==="enemy"&&e.type==="boss")) return p(e); const x=e.x, y=e.y, r=p(e); /* nie ins Nichts: fehlt nach einer Gegenprobe ein Merker, bleibt er stehen, statt zu verschwinden */ if(!isFinite(e.x)) e.x=e.ox=isFinite(x)?x:e.sx; if(!isFinite(e.y)) e.y=e.oy=isFinite(y)?y:e.sy; return r; };
  const r=bossRestart; bossRestart=function(){ const b=L&&L.boss, m=b&&b.alive&&BN_NEU.get(b); if(m) for(const k of Object.keys(b)){ if(BN_BLEIBT.has(k)) continue; if(!m.has(k)) delete b[k]; else if(m.get(k)!==undefined) b[k]=m.get(k); } return r(); }; }
