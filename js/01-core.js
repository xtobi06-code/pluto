"use strict";
// ================================================================
//  PLUTO – Jump'n'Run   (v0.1: Kernmechanik + Level 1)
// ================================================================

// ---------- Level-Daten ----------------------------------------
// Zeichen: # Boden  B Block  ? Fragezeichen(Münze)  P Fragezeichen(Schild)
//          - Schwebeplattform  ^ Stacheln  o Münze  * Stern
//          g Glorp(Läufer)  j Hüpfer  C Checkpoint  F Rakete(Ziel)  S Start
// Format: {n:Name, t:Thema, w:Breite, h:Höhe, d:Lauflängen-kodierte Kacheln (z. B. "12.3#" = 12× ".", 3× "#")}
const LEVELS = window.PLUTO_DATA.levels;
function rleEnc(str){ let o="",i=0; while(i<str.length){ let j=i; while(j<str.length&&str[j]===str[i]) j++; const n=j-i; o+=(n>1?n:"")+str[i]; i=j; } return o; }
function rleDec(d){ let o="",n=""; for(const ch of d){ if(ch>="0"&&ch<="9") n+=ch; else { o+=ch.repeat(n?+n:1); n=""; } } return o; }
function decodeLevel(o){ if(o.rows) return o; const s=rleDec(o.d), rows=[]; for(let y=0;y<o.h;y++) rows.push(s.substr(y*o.w,o.w).padEnd(o.w,"."));
  return {name:o.n||"Level", theme:o.t||"krater", rows}; }

// ---------- Tuning (Einheiten: Kacheln, Sekunden) --------------
const TICK = 1/60;
const JUMP_H = 3.3, APEX_T = 0.32;
const G_RISE = 2*JUMP_H/(APEX_T*APEX_T);     // ~49.9
const V_JUMP = 2*JUMP_H/APEX_T;              // ~18.9
const G_FALL = G_RISE*2.0;
const APEX_HANG = 0.75, APEX_V = V_JUMP*0.25;
const MAX_FALL = 19;
const RUN = 7.2, ACC_GROUND = RUN/0.08, DEC_GROUND = RUN/0.06, AIR_MULT = 0.65;
const JET_V = V_JUMP*0.5, JET_ACC = 160, JET_T = 0.11;  // 2. Sprung: Jetpack-Schub
const COYOTE = 6, BUFFER = 8;                // Ticks
const CORNER = 0.18;                          // max. seitliches Nudging (Kacheln)
const VIEW_H = 10;
const JUMP_ROOM = 5.3;                         // Kacheln Luft über dem Kopf im Stand                            // sichtbare Kachelhöhe
const PW = 0.66, PH = 0.92;                   // Spieler-Hitbox

// ---------- Canvas / Skalierung ---------------------------------
const cv = document.getElementById("c"); let cx = cv.getContext("2d");
let DPR = 0, SW = 0, SH = 0, TS = 32, VIEW_W = 20;
const DIAG={resize:0,rebuild:0,vv:0,cancel:0,long:0,touch:0,lastLong:0,tAt:-1e9,tMax:0,longT:0,jAt:-1e9,longJ:0,longM:0};
function resize(){
  DIAG.resize++;
  const nd=Math.min(window.devicePixelRatio||1, 2), nw=Math.round((cv.clientWidth||innerWidth)*nd), nh=Math.round((cv.clientHeight||innerHeight)*nd);
  if(nw===SW&&nh===SH&&nd===DPR) return;          // iOS meldet oft „Größe geändert“, obwohl nichts passiert ist
  DIAG.rebuild++; DPR=nd; SW=nw; SH=nh;
  cv.width = SW; cv.height = SH;
  try{const st=getComputedStyle(document.documentElement), v=k=>parseFloat(st.getPropertyValue(k))||0; SAFE=Math.max(v('--sal'),v('--sar')); SAFE_T=v('--sat'); SAFE_B=v('--sab');}catch(e){SAFE=SAFE_T=SAFE_B=0;}
  TS = Math.max(16, Math.round(SH/VIEW_H));
  VIEW_W = SW/TS;
  buildSprites(); if(BG.theme) buildBackground(); else ensureBG("krater"); bmpAll();
}

// ---------- Hilfen ----------------------------------------------
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const hash=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=(h^(h>>13))*1274126177|0;return ((h^(h>>16))&0x7fffffff)/2147483648;};
function mk(w,h){const c=document.createElement("canvas");c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c;}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function starPath(c,x,y,R,r,n=5,rot=-Math.PI/2){c.beginPath();for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,rad=i%2?r:R;c.lineTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad);}c.closePath();}

// ---------- Speicher --------------------------------------------
const SAVE_KEY="pluto_save_v1";
let save={levels:{}};
try{const s=JSON.parse(localStorage.getItem(SAVE_KEY));if(s&&s.levels)save=s;}catch(e){}
function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save));}catch(e){}}
/* Komet: Sammelstück je Level (3 Stück) und Zeichen für den Fortschritt. Kopf links unten, Schweif nach rechts oben; r = halbe Größe */
function icComet(g,x,y,r,on=true,off="rgba(255,255,255,.22)"){ g.save(); g.translate(x-r*0.08,y+r*0.08); const lin=(a,b)=>{ const q=g.createLinearGradient(-r*0.3,r*0.3,r*0.95,-r*0.95); q.addColorStop(0,a); q.addColorStop(1,b); return q; };
  const tail=(w,l,c,a=0)=>{ g.save(); g.rotate(-Math.PI/4+a); g.fillStyle=c; g.beginPath(); g.moveTo(-r*0.42,-w*r); g.quadraticCurveTo(r*0.5*l,-w*r*0.95,r*1.5*l,-w*r*0.1); g.quadraticCurveTo(r*0.75*l,w*r*0.2,r*0.95*l,w*r*0.62); g.quadraticCurveTo(r*0.3*l,w*r*0.7,-r*0.42,w*r); g.closePath(); g.fill(); g.restore(); };
  if(!on){ /* eine einzige Fläche, sonst sieht man die Naht */ g.beginPath(); g.arc(-r*0.3,r*0.3,r*0.5,0,7); g.closePath(); g.rotate(-Math.PI/4); g.moveTo(-r*0.42,-r*0.48); g.quadraticCurveTo(r*0.5,-r*0.45,r*1.5,-r*0.05); g.quadraticCurveTo(r*0.75,r*0.1,r*0.95,r*0.3); g.quadraticCurveTo(r*0.3,r*0.34,-r*0.42,r*0.48); g.closePath(); g.fillStyle=off; g.fill("nonzero"); g.restore(); return; }
  tail(0.52,1,lin("#ff5fa8","#8a3fe8")); tail(0.34,0.78,lin("#ffb84a","#ff6a8a"),0.03); tail(0.16,0.56,lin("#fff6c8","#ffc060"),0.02);
  const q=g.createRadialGradient(-r*0.46,r*0.12,r*0.05,-r*0.3,r*0.3,r*0.56); q.addColorStop(0,"#ffffff"); q.addColorStop(0.45,"#c8f6ff"); q.addColorStop(1,"#38b4f0"); g.fillStyle=q; g.beginPath(); g.arc(-r*0.3,r*0.3,r*0.52,0,7); g.fill();
  g.fillStyle="rgba(24,110,190,.4)"; for(const [a,b,k] of [[-0.12,0.45,0.1],[-0.42,0.52,0.07],[-0.16,0.12,0.06]]){ g.beginPath(); g.arc(a*r,b*r,k*r,0,7); g.fill(); } g.fillStyle="rgba(255,255,255,.95)"; g.beginPath(); g.ellipse(-r*0.48,r*0.08,r*0.14,r*0.08,-0.7,0,7); g.fill(); g.restore(); }
