"use strict";
// Koop: Am Ziel stehen zwei Raketen nebeneinander, jeder steigt in seine eigene, beide heben gleichzeitig ab.

/* fester, freier Platz neben der Rakete, auch eine Stufe höher oder tiefer; auf beiden Geräten derselbe */
function rkSpot(r){ const j=Math.floor(r.y+0.1); for(const d of [2.4,-2.4,2,-2]) for(const h of [0,1,-1]){ let ok=true; for(const q of [-0.6,0,0.6]){ const c=Math.floor(r.x+d+q); if(!SOLID.has(tch(c,j+h))) ok=false; for(let i=1;i<=3;i++) if(SOLID.has(tch(c,j+h-i))) ok=false; } if(ok) return {x:r.x+d,y:r.y+h}; } return null; }
function coPair(){ CO.w2=null; const a=ents.find(e=>e.k==="rocket"), s=a&&rkSpot(a); if(!a) return; a.sd=0; if(s) ents.push({k:"rocket",sd:1,x:s.x,y:s.y,ox:s.x,oy:s.y}); }
/* Wer hat das Spiel gestartet? Ihm gehört die vordere. Nach dem Neuladen eines Geräts bleibt die Verteilung gleich */
function coRkNr(){ if(CO.nr!=null) return CO.nr; const h=MP.cfg&&MP.cfg.co&&MP.cfg.co.h, r=coMate(); if(!h||h===MP.myPeer) return CO.nr=0; if(!r) return 0; return CO.nr=h===r.peer?1:0; }
const coRk=n=>ents.find(e=>e.k==="rocket"&&e.sd===n)||ents.find(e=>e.k==="rocket");
function coRkLook(){ const n=coRkNr(), r=coMate(); for(const e of ents) if(e.k==="rocket") e.rk=e.sd===n||!r?COSM.rocket.cur():r.pres.rk||COSM.rocket.cur(); }
/* bei der eigenen Rakete oder irgendwo zwischen beiden */
function coAtRk(){ const o=coRk(coRkNr()); if(!o) return false; if(Math.abs(P.x-o.x)<2.6&&Math.abs(P.y-o.y)<1.3) return true; const m=coRk(1-coRkNr()); return Math.abs(P.y-m.y)<1.3&&P.x>Math.min(o.x,m.x)-1.6&&P.x<Math.max(o.x,m.x)+1.6; }
/* die Rakete des anderen startet im selben Schritt */
function coMit(){ const o=coRk(1-coRkNr()), r=coMate(), c=r&&r.cur; coRkLook(); if(!o||o===coRk(coRkNr())||!r||coAlone()) return; const da=c&&!(c.fl&6)&&Math.abs(c.x-o.x)<=4.4&&Math.abs(c.y-o.y)<4; Object.assign(o,{w2:1,fly:0,ign:0,vy:0,hop:false,y1:o.y,x0:da?c.x:o.x-1.2,y0:da?c.y:o.y,gr0:true}); CO.w2=o; }
{ const p=updateWin; updateWin=function(){ p(); const o=CO.w2; if(!o||!coOn()) return; const W=winTimes(o); if(winT>=W.tin&&!o.zu){ o.zu=1; sparkle(o.x,o.y-hatchH(o),"#fff3b0",10); } rkFly(o,W); }; }
/* der andere springt in seine Luke, gerechnet statt übertragen: beide Sprünge sind so auf jedem Bild gleichzeitig */
{ const p=coShow; coShow=function(dt){ p(dt); const o=CO.w2, r=coMate(); if(!o||!r||!P||!P.win) return; const W=winTimes(o), q={x:o.x0,y:o.y0,f:o.x>=o.x0?1:-1,fl:0,w:0,sx:1,sy:1}; if(winT<W.t0){ q.sy=1-0.2*Math.sin(Math.PI*winT/W.t0); q.sx=2-q.sy; } else if(winT<W.tin){ const u=(winT-W.t0)/0.52, z=clamp((u-0.4)/0.6,0,1), s=1-0.68*z*z; q.fl=1; q.sx=q.sy=s; q.x=lerp(o.x0,o.x,u*u*(3-2*u)); q.y=lerp(o.y0,o.y-hatchH(o)+0.7*s,u)-Math.sin(Math.PI*u)*Math.max(0.55,1.5-(o.y-o.y0)*0.5); } else q.fl=4; r.cur=q; }; }
{ const p=coPost; coPost=function(){ if(CO.k%20===1) coRkLook(); p(); }; }
