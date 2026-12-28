"use strict";
// ================================================================
//  STERN IN DER NÄHE: Liegt ein noch nicht geholter Stern über oder unter dem Bild, blinkt am Rand ein kleiner Stern mit Pfeil.
//  Nur in der Senkrechten: Was seitlich kommt, sieht man beim Weiterlaufen von selbst.
// ================================================================
const SH_WEIT=13; /* so viele Felder außerhalb des Bilds noch melden */
function starHints(){ if(state!=="play"||!P||P.win||P.dead||L.fort||paused) return; const S=SH, n=performance.now()/1000; for(const e of ents){ if(e.k!=="star"||e.gone||L.stars[e.idx]) continue; const X=(e.x-cam.x)*TS; const up=cam.y-(e.y+0.7), dn=(e.y-0.7)-(cam.y+VIEW_H), d=Math.max(up,dn); const rand=clamp(Math.min(X,SW-X)/(TS*1.5)+0.2,0,1), soll=d>0&&d<SH_WEIT&&X>0&&X<SW?rand:0; e.hi=(e.hi||0)+(soll-(e.hi||0))*0.12; if(e.hi<0.03) continue; const o=up>0, r=S*0.026, x=clamp(X,S*0.5+SAFE*DPR,SW-S*0.5-SAFE*DPR), y=o?S*0.2+SAFE_T*DPR*0.5:S*0.93-SAFE_B*DPR, b=Math.sin(n*4)*S*0.006*(o?-1:1); cx.save(); cx.globalAlpha=e.hi*(0.72+0.2*Math.sin(n*4)); cx.translate(x,y+b); sHalo(cx,0,0,r*2.3,"255,140,215",0.45); starPath(cx,0,0,r*1.25,r*0.6); cx.fillStyle="#ff8fd8"; cx.fill(); cx.lineWidth=r*0.16; cx.strokeStyle="#ffe3f5"; cx.stroke(); const a=o?-1:1; cx.strokeStyle="#ffb9e6"; cx.lineWidth=r*0.34; cx.lineCap=cx.lineJoin="round"; cx.beginPath(); cx.moveTo(-r*0.6,a*r*1.75); cx.lineTo(0,a*r*2.3); cx.lineTo(r*0.6,a*r*1.75); cx.stroke(); cx.restore(); } }
{ const p=drawHUD; drawHUD=function(){ p(); if(!MP.inGame||coOn()) starHints(); }; }
