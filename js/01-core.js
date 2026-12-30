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
let VIEW_H = 11, FIT = 19;                    // sichtbare Kachelhöhe; so viele Kacheln müssen mindestens nebeneinander passen
const JUMP_ROOM = 5.3;                         // Kacheln Luft über dem Kopf im Stand                            // sichtbare Kachelhöhe
let PW = 0.66, PH = 0.92;                     // Spieler-Hitbox (Kampagne 2: das Größen-Gerät ändert sie, siehe A1-k2-kern.js)

// ---------- Canvas / Skalierung ---------------------------------
const cv = document.getElementById("c"); let cx = cv.getContext("2d");
let PIC_MAX = 2; /* Stromsparen senkt das: 97-ton-bild.js */
let DPR = 0, SW = 0, SH = 0, TS = 32, VIEW_W = 20;
const DIAG={resize:0,rebuild:0,vv:0,cancel:0,long:0,touch:0,lastLong:0,tAt:-1e9,tMax:0,longT:0,jAt:-1e9,longJ:0,longM:0};
function resize(){
  DIAG.resize++;
  const nd=Math.min(window.devicePixelRatio||1, PIC_MAX), nw=Math.round((cv.clientWidth||innerWidth)*nd), nh=Math.round((cv.clientHeight||innerHeight)*nd);
  if(nw===SW&&nh===SH&&nd===DPR) return;          // iOS meldet oft „Größe geändert“, obwohl nichts passiert ist
  DIAG.rebuild++; DPR=nd; SW=nw; SH=nh;
  cv.width = SW; cv.height = SH;
  try{const st=getComputedStyle(document.documentElement), v=k=>parseFloat(st.getPropertyValue(k))||0; SAFE=Math.max(v('--sal'),v('--sar')); SAFE_T=v('--sat'); SAFE_B=v('--sab');}catch(e){SAFE=SAFE_T=SAFE_B=0;}
  TS = Math.max(12, Math.round(Math.min(SH/11, SW/FIT))); /* schmale Bildschirme (Tablet, alte Handys) zeigen dafür mehr Höhe */
  VIEW_W = SW/TS; VIEW_H = SH/TS>11.4 ? SH/TS : 11;
  const old=bgAll(); buildSprites(); if(BG.theme) buildBackground(); else ensureBG("krater"); const cur=bgAll(); bmpAll(); bgFree(old,cur);
}

function setFit(n){ if(FIT===n) return; const o=FIT; FIT=n; if(Math.min(SH/11,SW/o)===Math.min(SH/11,SW/n)) return; SW=0; resize(); }
/* Kamerahöhe: ist das Level niedriger als das Bild, steht der Boden unten und darüber ist Himmel */
const camLow=()=>Math.min(0,L.H-VIEW_H), camHigh=()=>L.H-VIEW_H;

// ---------- Hilfen ----------------------------------------------
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const hash=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=(h^(h>>13))*1274126177|0;return ((h^(h>>16))&0x7fffffff)/2147483648;};
function mk(w,h){const c=document.createElement("canvas");c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c;}
function rr(c,x,y,w,h,r){c.beginPath();if(!(w>0&&h>0))return;r=Math.max(0,Math.min(r,w/2,h/2));c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function starPath(c,x,y,R,r,n=5,rot=-Math.PI/2){c.beginPath();for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,rad=i%2?r:R;c.lineTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad);}c.closePath();}

// ---------- Speicher --------------------------------------------
const SAVE_KEY="pluto_save_v1";
let save={levels:{}};
try{const s=JSON.parse(localStorage.getItem(SAVE_KEY));if(s&&s.levels)save=s;}catch(e){}
function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save));}catch(e){}}
/* Stern: Sammelstück je Level (3 Stück) und Zeichen für den Fortschritt. Bewusst ohne Gesicht. r = Radius */
function icStar(g,x,y,r,on=true,off="rgba(255,255,255,.22)"){ g.save(); g.lineJoin="round"; const s=(o,R,f,w)=>{ starPath(g,x+o,y+o*1.4,R,R*0.52); g.fillStyle=g.strokeStyle=f; g.lineWidth=w; g.fill(); g.stroke(); };
  if(!on){ starPath(g,x,y,r,r*0.5); g.fillStyle=off; g.fill(); g.restore(); return; }
  const w=r*0.2, R=r*0.86; s(r*0.07,R,"#b5447f",w); s(0,R,"#ff93c4",w); /* helle Facetten zur Mitte hin */ g.lineJoin="miter"; for(let i=0;i<5;i++){ const a=-Math.PI/2+i*Math.PI*0.4, p=(k,q)=>[x+Math.cos(a+q)*R*k,y+Math.sin(a+q)*R*k], A=p(1,0), B=p(0.52,-Math.PI/5); g.fillStyle=i===0||i===4?"#ffd4e8":i===3?"#ffc0dc":"#ffb0d2"; g.beginPath(); g.moveTo(x,y); g.lineTo(A[0],A[1]); g.lineTo(B[0],B[1]); g.closePath(); g.fill(); } g.restore(); }
