"use strict";
// ================================================================
//  SIGNALE IM KOOP: sechs kurze Zeichen, mit zwei Fingertipps verschickt.
//  Über der Figur erscheint eine Sprechblase. Ist der andere nicht im Bild, sitzt sie bei seinem Pfeil am Bildrand.
//  Im Level geht das Zeichen als Schnellmeldung raus und steht zusätzlich im Zustand (Karte, Ergebnis, verlorene Meldung). Jedes zählt nur einmal.
// ================================================================
const SG=[["Here!","#3a8cf4","#1c56b8"],["Wait!","#ff9a2e","#c85a10"],["Go!","#2fbf68","#167a42"],["Help!","#f2465e","#a81c3c"],["Nice!","#a566f5","#6430b8"],["Oops!","#1fb2be","#0e6f80"]];
const SGS={open:0,at:0,a:0,me:null,he:null,got:null,peer:null,out:null,press:-1,pt:0,ox:0,oy:0}, SG_LIFE=2500;
/* überall, wo man zu zweit ist: Level, Karte, Ergebnis */
const sgOn=()=>coRoom()&&!!coMate()&&!coAlone()&&!paused&&(state==="map"&&!MP.inGame||coOn()&&CO.on&&(state==="play"&&!P.win||state==="complete"));

// ---- Zeichen, weiß, passend in einen Kreis mit Radius 1 ----------
function sgIcon(g,i,x,y,r,t,bg){ g.save(); g.translate(x,y); g.scale(r,r); g.fillStyle=g.strokeStyle="#ffffff"; g.lineCap=g.lineJoin="round";
  if(i===0){ /* Stecknadel */ g.beginPath(); g.arc(0,-0.2,0.45,Math.PI*0.86,Math.PI*0.14); g.quadraticCurveTo(0.26,0.28,0,0.7); g.quadraticCurveTo(-0.26,0.28,-0.43,-0.02); g.fill(); sOval(g,0,-0.2,0.18,0.18,bg); }
  else if(i===1){ /* flache Hand */ for(const [a,b,h] of [[-0.34,-0.26,0.5],[-0.12,-0.36,0.6],[0.1,-0.34,0.58],[0.31,-0.2,0.46]]){ rr(g,a-0.085,b-0.14,0.17,h+0.2,0.085); g.fill(); } rr(g,-0.425,0.06,0.82,0.52,0.24); g.fill(); g.lineWidth=0.19; g.beginPath(); g.moveTo(0.3,0.36); g.quadraticCurveTo(0.54,0.26,0.6,0.02); g.stroke(); }
  else if(i===2){ g.lineWidth=0.23; const d=Math.sin(t*9)*0.05; for(const q of [-0.3,0.16]){ g.beginPath(); g.moveTo(q+d-0.1,-0.4); g.lineTo(q+d+0.28,0); g.lineTo(q+d-0.1,0.4); g.stroke(); } }
  else if(i===3){ g.beginPath(); g.moveTo(-0.16,-0.6); g.quadraticCurveTo(0,-0.7,0.16,-0.6); g.lineTo(0.1,0.16); g.quadraticCurveTo(0,0.24,-0.1,0.16); g.closePath(); g.fill(); sOval(g,0,0.5,0.15,0.15,"#ffffff"); }
  else if(i===4){ /* Daumen hoch */ rr(g,-0.6,-0.08,0.26,0.62,0.07); g.fill(); g.beginPath(); g.moveTo(-0.26,-0.02); g.quadraticCurveTo(-0.02,-0.2,-0.02,-0.52); g.quadraticCurveTo(0.0,-0.72,0.18,-0.66); g.quadraticCurveTo(0.34,-0.58,0.24,-0.14); g.lineTo(0.46,-0.14); g.quadraticCurveTo(0.64,-0.12,0.6,0.06); g.lineTo(0.5,0.42); g.quadraticCurveTo(0.46,0.56,0.3,0.56); g.lineTo(-0.1,0.56); g.quadraticCurveTo(-0.2,0.54,-0.26,0.48); g.closePath(); g.fill(); }
  else { /* Hoppla: zugekniffene Augen, Wellenmund, Schweißtropfen */ g.lineWidth=0.13; for(const s of [-1,1]){ g.beginPath(); g.moveTo(s*0.46,-0.36); g.lineTo(s*0.2,-0.2); g.lineTo(s*0.46,-0.04); g.stroke(); } g.beginPath(); g.moveTo(-0.32,0.38); g.quadraticCurveTo(-0.16,0.2,0,0.38); g.quadraticCurveTo(0.16,0.56,0.32,0.36); g.stroke(); g.beginPath(); g.moveTo(0.66,-0.72); g.quadraticCurveTo(0.84,-0.44,0.68,-0.38); g.quadraticCurveTo(0.5,-0.42,0.66,-0.72); g.fill(); }
  g.restore(); }
function sgDisc(g,i,x,y,r,t){ const c=SG[i]; g.fillStyle=c[2]; g.beginPath(); g.arc(x,y+r*0.1,r,0,7); g.fill(); g.fillStyle=sL(g,0,y-r,0,y+r,shade(c[1],0.14),c[1]); g.beginPath(); g.arc(x,y,r,0,7); g.fill(); sgIcon(g,i,x,y,r*0.86,t,c[1]); }

// ---- Klänge: zwei weiche Töne je Zeichen, das eigene leiser ------
const SG_SND=[[523,659],[392,330],[440,587],[587,494],[523,784],[440,277]];
function sgSnd(i,own){ const [a,b]=SG_SND[i], v=own?0.6:1; syn(a,0.11,{vol:0.05*v,at:0.012}); syn(b,0.18,{to:i===5?b*0.8:0,vol:0.05*v,at:0.014,delay:0.09}); syn(b*2,0.12,{vol:0.007*v,at:0.02,delay:0.09}); }

// ---- Verschicken und empfangen -----------------------------------
function sgSend(i){ const now=performance.now(); if(!sgOn()||!SG[i]||SGS.me&&now-SGS.me.t<650) return; const n=1+Date.now()%1e9; SGS.me={i,t:now}; SGS.out=[n,i]; SGS.press=i; SGS.pt=now; if(CO.on&&coOn()) coQuick(113,n,i); mpSendPresence(true); sgSnd(i,true); SGS.open=0; if(typeof bzSignal==="function") bzSignal(i); }
function sgGot(n,i){ i|=0; const d=((n-SGS.got)%1e9+1e9)%1e9; /* nur Neueres: Der Zustand hinkt der Schnellmeldung hinterher */ if(!SG[i]||!(n>0)||!d||d>5e8) return; SGS.got=n; SGS.he={i,t:performance.now()}; sgSnd(i,false); }
{ const p=coFast; coFast=function(e){ if(e[0]===113){ if(SGS.peer!=null) sgGot(e[1],e[2]); return; } p(e); }; }
{ const p=mpBuildPresence; mpBuildPresence=function(){ const q=p(); if(coRoom()) q.sg=SGS.out; return q; }; }
{ const p=coCare; coCare=function(){ p(); const r=coMate(); if(!r){ SGS.peer=null; SGS.he=null; return; } const m=Array.isArray(r.pres.sg)?r.pres.sg:null; if(SGS.peer!==r.peer){ /* was vor dem Wiederkommen war, zählt nicht */ SGS.peer=r.peer; SGS.got=m?+m[0]:0; SGS.he=null; return; } if(m) sgGot(+m[0],m[1]); }; }

// ---- Sprechblase: Spitze bei x/y, Körper bleibt im Bild ----------
function sgBubble(q,x,y,k=1){ const now=performance.now(), e=(now-q.t)/1000, L0=SG_LIFE/1000; if(e>L0) return; const S=SH, c=SG[q.i], u=clamp(e/0.24,0,1), z=(1+2.2*Math.pow(u-1,3)+1.2*Math.pow(u-1,2))*clamp((L0-e)/0.14,0,1); if(z<=0.01) return; const h=S*0.088*k, r=h*0.36, f=h*0.5; cx.save(); cx.font=font(f,900); const w=r*2+cx.measureText(c[0]).width+h*0.56, m=S*0.02+SAFE*DPR, bx=clamp(x-w/2,m,SW-m-w), tx=clamp(x,bx+h*0.4,bx+w-h*0.4), th=h*0.24, by=y-th-h;
  /* kleine Bewegung je Zeichen */ const v=e<0.9?1-e/0.9:0, dx=q.i===2?Math.sin(e*13)*S*0.008*v:q.i===3?Math.sin(e*42)*S*0.006*v:0, dy=q.i===4?-Math.abs(Math.sin(e*9))*S*0.014*v:0;
  cx.translate(x+dx,y+dy); cx.scale(z,z); cx.translate(-x,-y); const path=()=>{ hullPath(cx,bx,by,w,h,h*0.24); }; cx.fillStyle="rgba(8,14,52,.34)"; cx.save(); cx.translate(0,h*0.08); path(); cx.fill(); cx.restore(); cx.fillStyle="#ffffff"; path(); cx.fill(); cx.beginPath(); cx.moveTo(tx-h*0.16,by+h-1); cx.lineTo(tx+h*0.16,by+h-1); cx.lineTo(x,y); cx.fill(); cx.strokeStyle=c[1]; cx.lineWidth=h*0.045; hullPath(cx,bx+h*0.06,by+h*0.06,w-h*0.12,h*0.88,h*0.2); cx.stroke();
  sgDisc(cx,q.i,bx+h*0.13+r,by+h*0.49,r,now/1000); hgText(c[0],bx+h*0.26+r*2,by+h*0.53,f,"#16225e","left",900); cx.restore(); }
/* „Here!“ und „Help!“: Ringe am Boden zeigen die genaue Stelle */
function sgRings(q,x,y){ if(q.i!==0&&q.i!==3) return; const e=(performance.now()-q.t)/1000; if(e>1.7) return; cx.save(); cx.strokeStyle=SG[q.i][1]; for(let i=0;i<3;i++){ const u=(e-i*0.28)/0.95; if(u<=0||u>=1) continue; cx.globalAlpha=(1-u)*0.95; cx.lineWidth=TS*0.075*(1-u*0.6); cx.beginPath(); cx.ellipse(x,y-TS*0.04,TS*(0.25+u*1.25),TS*(0.07+u*0.32),0,0,7); cx.stroke(); } cx.restore(); }

// ---- Knopf und Auswahl -------------------------------------------
const sgBlob=(g,q)=>{ const w=q, h=q*0.66, c=q*0.32; g.beginPath(); g.moveTo(-w+c*0.4,-h); g.lineTo(w-c,-h); g.lineTo(w,-h+c); g.lineTo(w,h-c*0.4); g.lineTo(w-c*0.4,h); g.lineTo(q*0.1,h); g.lineTo(-q*0.5,h+q*0.52); g.lineTo(-q*0.44,h); g.lineTo(-w+c,h); g.lineTo(-w,h-c); g.lineTo(-w,-h+c*0.4); g.closePath(); };
/* in den Leveln oben rechts unter dem Pausenknopf */
function sgGeom(){ const S=SH; if(state==="play"||state==="ctrl"){ const h=hudButtons().pause, r=S*0.056; return {x:h.x+h.s/2,y:h.y+h.s+S*0.035+r,r}; } const r=S*0.06, m=S*0.04+SAFE*DPR; return {x:SW-m-r,y:SH-S*0.04-r-SAFE_B*DPR*0.5,r}; }
function sgChips(){ const S=SH, b=sgGeom(), w=S*0.162, h=S*0.142, gp=S*0.014, pl=state==="play", x1=pl?b.x-b.r-S*0.028:b.x+b.r, y1=pl?b.y-b.r+2*h+gp:b.y-b.r-S*0.026; return SG.map((c,i)=>({x:x1-(3-i%3)*w-(2-i%3)*gp,y:y1-(i<3?2:1)*h-(i<3?gp:0),w,h})); }
function sgTap(x,y){ if(!sgOn()) return false; const b=sgGeom(); if(Math.hypot(x-b.x,y-b.y)<b.r*1.28){ SGS.open=SGS.open?0:performance.now(); SFX.click(); return true; } if(SGS.open){ const C=sgChips(); for(let i=0;i<6;i++){ const q=C[i]; if(x>=q.x-SH*0.007&&x<=q.x+q.w+SH*0.007&&y>=q.y-SH*0.007&&y<=q.y+q.h+SH*0.007){ sgSend(i); return true; } } SGS.open=0; } return false; }
{ const p=hudTap; hudTap=function(x,y){ return state==="play"&&sgTap(x,y)||p(x,y); }; }
function sgButton(){ const now=performance.now(), S=SH, b=sgGeom(), dt=clamp((now-SGS.at)/1000,0,0.05); SGS.at=now; if(SGS.open&&now-SGS.open>5000) SGS.open=0; SGS.a+=((SGS.open?1:0)-SGS.a)*(1-Math.exp(-dt*20)); if(SGS.a<0.004) SGS.a=0; const a=SGS.a, on=!!SGS.open, play=state==="play";
  cx.save(); cx.globalAlpha=play&&!on?0.62*ctrlFade(b.x,b.y,b.r):1; cx.fillStyle=on?"#ff8a2a":play?"rgba(24,36,110,.75)":"#4470ec"; cx.beginPath(); cx.arc(b.x,b.y,b.r,0,7); cx.fill(); cx.lineWidth=2.5*DPR; cx.strokeStyle="rgba(255,255,255,.6)"; cx.stroke();
  /* Sprechblase mit drei Punkten */ const q=b.r*0.56; cx.fillStyle="#fff"; cx.save(); cx.translate(b.x,b.y-q*0.08); sgBlob(cx,q); cx.fill(); for(let i=-1;i<2;i++) sOval(cx,i*q*0.5,-q*0.08+(on?Math.sin(now/110+i)*q*0.1:0),q*0.16,q*0.16,on?"#e06a10":"#2a48a8"); cx.restore(); cx.restore();
  if(a>0){ const C=sgChips(); C.forEach((c,i)=>{ const k=clamp(a*1.5-(2-i%3)*0.16,0,1); if(k<=0) return; const x=c.x+c.w/2, y=c.y+c.h/2; cx.save(); cx.globalAlpha=k; cx.translate(x+(1-k)*S*0.06,y); cx.scale(0.8+0.2*k,0.8+0.2*k); cx.translate(-x,-y); cx.fillStyle="rgba(8,14,52,.4)"; hullPath(cx,c.x,c.y+c.h*0.05,c.w,c.h,c.h*0.16); cx.fill(); cx.fillStyle=play?"rgba(22,34,104,.9)":"rgba(22,34,104,.97)"; hullPath(cx,c.x,c.y,c.w,c.h,c.h*0.16); cx.fill(); cx.strokeStyle=SG[i][1]; cx.lineWidth=S*0.0045; cx.stroke(); sgDisc(cx,i,x,c.y+c.h*0.37,c.h*0.255,now/1000); hgText(SG[i][0],x,c.y+c.h*0.81,S*0.034,"#fff","center",900,c.w*0.9); cx.restore(); }); }
  else if(play&&(save.sgN|0)<3&&CO.k*TICK>1&&CO.k*TICK<6.5){ /* die ersten Male steht daneben, wofür der Knopf ist */ const t=CO.k*TICK, k=clamp((t-1)*4,0,1)*clamp((6.5-t)*4,0,1), z=S*0.036, s="Talk to your friend"; cx.save(); cx.globalAlpha=k; cx.font=font(z,900); const w=cx.measureText(s).width+S*0.05, x=b.x-b.r-S*0.022-w; cx.fillStyle="rgba(16,26,82,.86)"; hullPath(cx,x,b.y-S*0.035,w,S*0.07,S*0.014); cx.fill(); cx.beginPath(); cx.moveTo(x+w-1,b.y-S*0.014); cx.lineTo(x+w+S*0.014,b.y); cx.lineTo(x+w-1,b.y+S*0.014); cx.fill(); hgText(s,x+w/2,b.y+S*0.002,z,"#fff","center",900); cx.restore(); } }

// ---- Zeichnen im Level -------------------------------------------
{ const p=drawWorld; drawWorld=function(a){ SGS.al=a; p(a); }; } { const p=mpDrawRemotes; mpDrawRemotes=function(ox,oy){ SGS.ox=ox; SGS.oy=oy; p(ox,oy); if(!coOn()) return; const r=coMate(), c=r&&r.cur; if(SGS.he&&c&&!(c.fl&6)) sgRings(SGS.he,(c.x-ox)*TS,(c.y-oy)*TS); if(SGS.me&&!P.hidden&&!P.dead) sgRings(SGS.me,(lerp(P.ox,P.x,SGS.al)-ox)*TS,(lerp(P.oy,P.y,SGS.al)-oy)*TS); }; }
{ const p=mpDrawHUD; mpDrawHUD=function(){ p(); if(!coOn()||!CO.on||state!=="play"||P.win) return; const S=SH, r=coMate(), c=r&&r.cur, X=x=>clamp(x,S*0.1+SAFE*DPR,SW-S*0.1-SAFE*DPR), Y=y=>clamp(y,S*0.24,S*0.86);
  if(SGS.he&&c){ let x=(c.x-SGS.ox)*TS, y=(c.y-1.62-SGS.oy)*TS; const x0=(c.x-SGS.ox)*TS, y0=(c.y-0.6-SGS.oy)*TS; if(!(c.fl&6)&&(x0<-TS*0.4||x0>SW+TS*0.4||y0<-TS*0.4||y0>SH+TS*0.4)){ /* über dem Kopf im Pfeil am Rand */ const m=S*0.085+SAFE*DPR; x=clamp(x0,m,SW-m); y=clamp(y0,S*0.3,x>SW*0.8?S*0.43:S*0.66)-S*0.075; } sgBubble(SGS.he,X(x),Y(y),1.08); }
  if(SGS.me) sgBubble(SGS.me,X((lerp(P.ox,P.x,SGS.al)-SGS.ox)*TS),Y((lerp(P.oy,P.y,SGS.al)-1.5-SGS.oy)*TS),0.92);
  if(sgOn()) sgButton(); }; }
// ---- Karte und Ergebnis ------------------------------------------
function sgMenu(){ if(!sgOn()){ SGS.open=0; return; } sgButton(); const b=sgGeom(); if(SGS.open){ sgChips().forEach((q,i)=>uiButtons.unshift({x:q.x,y:q.y,w:q.w,h:q.h,co:1,act:()=>sgSend(i)})); } uiButtons.unshift({x:b.x-b.r*1.2,y:b.y-b.r*1.2,w:b.r*2.4,h:b.r*2.4,co:1,act:()=>{ SGS.open=SGS.open?0:performance.now(); SFX.click(); }}); }
{ const p=drawMap; drawMap=function(dt){ p(dt); if(!coRoom()||MP.inGame) return; if(CO.mp) for(const [me,x,y,u] of CO.mp){ const q=me?SGS.me:SGS.he; if(q) sgBubble(q,clamp(x,SH*0.1,SW-SH*0.1),Math.max(SH*0.2,y-u*1.5),me?0.92:1.08); } sgMenu(); }; }
{ const p=drawComplete; drawComplete=function(){ p(); if(!coOn()) return; const S=SH, w=Math.min(SW-2*SAFE*DPR-S*0.08,S*1.56), lw=w*0.35, mx=SW/2-w/2+lw*0.52, y=S*0.05+S*0.7*0.84-Math.min(S*0.28,lw*0.52)-S*0.05; if(SGS.me) sgBubble(SGS.me,mx-lw*0.17,y,0.92); if(SGS.he) sgBubble(SGS.he,mx+lw*0.17,y-(SGS.me&&performance.now()-SGS.me.t<SG_LIFE?S*0.1:0),1.08); sgMenu(); }; }
addEventListener("keydown",e=>{ if(e.repeat||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||!sgOn()) return; if(/^Digit[1-6]$/.test(e.code)) sgSend(+e.code[5]-1); else if(e.code==="KeyT") SGS.open=SGS.open?0:performance.now(); });
{ const p=coBegin; coBegin=function(c){ p(c); SGS.open=0; SGS.me=SGS.he=null; if((save.sgN|0)<3){ save.sgN=(save.sgN|0)+1; persist(); } }; }
