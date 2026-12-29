// ================================================================
//  KAMPAGNE ZU ZWEIT, Bosse: Was ein Spieler am Boss oder in seiner Arena auslöst (Treffer, Kick, Laterne, Ableiter, Spiegelbild …), wird verabredet
//  und geschieht auf beiden Geräten im selben Schritt. Was der Boss selbst tut, rechnen beide aus denselben Zielpunkten und demselben Zufall.
// ================================================================
/* auf wen gezielt wird */ function aimP(){ return coOn()?coTg():P; }
/* Klänge und Effekte dürfen den gemeinsamen Zufall nicht verbrauchen: Ob ein Gerät stumm ist, soll am Boss nichts ändern */
{ const R0=Math.random, w=f=>function(...a){ if(Math.random===R0) return f.apply(this,a); const R=Math.random; Math.random=R0; try{ return f.apply(this,a); } finally{ Math.random=R; } };
  for(const S of [SFX,SFX2]) for(const k in S) if(typeof S[k]==="function") S[k]=w(S[k]); syn=w(syn); hiss=w(hiss); sparkle=w(sparkle); dust=w(dust); }
const CO_NID=1e5, coBy=(k,i)=>ents.filter(e=>e.k===k)[i], coIdx=e=>ents.filter(o=>o.k===e.k).indexOf(e);
/* was der Boss wirft oder ruft, bekommt auf beiden Geräten dieselbe Nummer */
function coSpawned(){ let j=0; for(const e of ents) if(e.bs===undefined&&e.id==null&&e.k!=="shot"&&e.k!=="item"&&e.k!=="boss"){ e.bs=CO.k; if(e.k==="enemy"||e.k==="disc"||e.k==="mine"){ e.id=CO_NID+(CO.k%1e5)*10+j++; CO.ids.set(e.id,e); } } }
/* Verabredung: a Art, b was, c Zusatz */
/* nur Zahlen: alles andere verwirft der Server */ function coDeal(a,b,c=0){ const T=CO.k+coLead(); coSay(30,T,a,b,c); CO.at.push([T,()=>coDealt(a,b,c)]); return T; }
function coDealt(a,b,c){ const B=L.boss, g=CO.ids.get(b), live=B&&B.alive; if(L.bossDead&&a!==1) return; switch(a){
  case 1: if(g&&g.alive&&!g.gone){ g.hidden=false; CO.rx=1; try{ killEnemy(g,!!c); } finally{ CO.rx=0; } } break;
  case 2: { const o=coBy("gice",b); if(o&&o.st==="hang"){ o.st="shake"; o.t=0; SFX.crack(); } break; }
  case 3: { const o=coBy("rod",b); if(o) o.ch=5; break; }
  case 4: if(g&&g.st==="roll"&&!g.gone) discKick(g,c); break;
  case 5: if(g&&!g.gone){ g.gone=true; if(g.k==="mine"){ SFX.bubPop(); sparkle(g.x,g.y,"#ff9ac0",9); } } break;
  case 6: { const l=(L.lanterns||[])[b]; if(l&&!l.off&&!(l.flare>0)){ l.flare=3.5; l.on=true; l.flash=1; l.burned=false; l.cd=0; SFX.coin(); sparkle(l.x,l.y-0.6,"#bff3ff",18); trauma=Math.min(1,trauma+0.15); } break; }
  case 8: if(live&&B.md) mirrorSet(B,b,c?1:-1); break;
  case 9: if(live&&B.bar!=null) voltSet(B,b); break;
  case 7: if(live&&B.im&&B.im[b]&&B.st==="down") prismBreak(B,b,!!c); break; } }
/* gerufene Gegner: verschwinden beim Treffer sofort aus dem Bild und zählen für den Boss auf beiden Geräten ab demselben Schritt nicht mehr */
{ const p=killEnemy; killEnemy=function(e,flip){ if(coOn()&&!CO.rx&&!CO.ap&&e.alive&&e.id>=CO_NID&&e.type!=="icicle"){ if(e.hidden&&e.kT>CO.k) return; e.hidden=true; SFX.stomp(); sparkle(e.x,e.y-0.3,"#b6ff7a",10); e.kT=coDeal(1,e.id,flip?1:0); return; } return p(e,flip); }; }
