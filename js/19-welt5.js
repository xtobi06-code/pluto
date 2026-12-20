// ---------- Welt 5 · Gas Giant (Jupiter) ---------------------------
// Mechaniken: b Wolkenplattform (löst sich auf) · x Sturmwirbel (Aufwind) · z Blitzschlag im Takt · q Wolkenqualle (Gegner)
// Boss: Storm Eye – schwebender Sturm, ruft Blitze, Böen und Sturzflug; nach dem Sturz liegt das Auge offen.
WORLDS.push({name:"World 5 · Gas Giant", theme:"wolken", ids:["5-1","5-2","5-3","5-4","5-5","5-6","5-F"]});
SOL_SOON.length=0; SOL_SOON.push({name:"Ring World",theme:"soon"});
THEMES.wolken={name:"Gas Giant",sky:["#1a0c08","#6a2e18","#d88a4a"],h1:["#c8784a","#8a4a2a","#ffd8a8"],h2:["#a85a3a","#6a3020","#f0b888"],neb:["rgba(255,200,140,.14)","rgba(255,140,90,.10)","rgba(255,230,180,.10)"],
  hills:"round",back:"moons",gBody:["#e8c49a","#c4966a"],gCrust:["#fff6e8","#f2d6b0"],gEdge:"rgba(255,245,225,.95)",blk:["#f4dcc0","#c89a70","#7a4a2a"]};
THEMES.sturmburg={name:"Storm Citadel",fort:true,sky:["#0a0610","#2a1a3a","#5a3a6a"],h1:["#4a3a5a","#20182c","#b8a0d8"],h2:["#3a2a4a","#140c1c","#8a70b0"],neb:["rgba(200,180,255,.12)","rgba(255,220,120,.08)","rgba(140,120,255,.10)"],
  hills:"blocks",back:"moons",gBody:["#6a5a7a","#4a3c5a"],gCrust:["#e8e0ff","#b0a0d8"],gEdge:"rgba(255,240,150,.95)",blk:["#c8bce8","#7a6aa0","#2a2040"]};
Object.assign(ENEMY_PAL,{wolken:ENEMY_PAL.nebel,sturmburg:ENEMY_PAL.nebel});
Object.assign(THEME_COL,{wolken:["#ffe0b8","#b0602a"],sturmburg:["#e8e0ff","#6a5aa0"]});

// ---- Mechaniken ----
{ const prevDecode=mechDecode;
  mechDecode=function(ch,x,y){
    switch(ch){
      case "b": (L.cloud||(L.cloud={}))[x+","+y]=1; return "-";
      case "x": (L.zone||(L.zone={}))[x+","+y]="x"; return ".";
      case "z": ents.push({k:"bolt",x:x+0.5,y0:y,ph:(x*0.29)%1}); return ".";
      case "q": { const e=mkEnemy("drone",x,y); e.jelly=true; ents.push(e); return "."; }
    }
    return prevDecode(ch,x,y); };
  const prevPre=mechPre;
  mechPre=function(){ prevPre(); if(!L) return;
    const z=zoneAt(P.x,P.y-0.45)||zoneAt(P.x,P.y-0.05); P.vortex=z==="x";
    if(P.vortex&&tick%2===0) parts.push({x:P.x+(Math.random()-.5)*1.2,y:P.y-Math.random()*1.4,vx:(Math.random()-.5)*4,vy:-6,t:0,life:0.4,c:"rgba(255,240,220,.85)",r:0.07});
    // Wolken lösen sich unter den Füßen auf und kommen zurück
    if(P.ground&&!P.dead&&L.cloud){ const fy=Math.floor(P.y+0.05); for(const x of new Set([Math.floor(P.x-PW/2+0.05),Math.floor(P.x),Math.floor(P.x+PW/2-0.05)])){ const k=x+","+fy; if(L.cloud[k]&&!L.crumb[k]&&tch(x,fy)==="-") L.crumb[k]={c:"b",t:0,gone:false}; } }
    for(const k in L.crumb){ const o=L.crumb[k]; if(o.c!=="b") continue; const [x,y]=k.split(",").map(Number);
      if(!o.gone){ if(o.t>0.75){ o.gone=true; o.t=0; setTile(x,y,"."); for(let i=0;i<6;i++) parts.push({x:x+Math.random(),y:y+0.2,vx:(Math.random()-.5)*2,vy:-0.5-Math.random(),t:0,life:0.7,c:"rgba(255,248,235,.8)",r:0.16}); } }
      else if(o.t>2.6){ setTile(x,y,"-"); delete L.crumb[k]; } } };
  const prevAfter=mechAfterGravity;
  mechAfterGravity=function(){ prevAfter(); if(P.vortex){ P.vy=Math.max(-13.5,P.vy-150*TICK); P.ground=false; P.airJumps=1; } };
  const prevReset=mechReset;
  mechReset=function(){ for(const k in L.crumb){ if(L.crumb[k].c==="b"){ const [x,y]=k.split(",").map(Number); setTile(x,y,"-"); delete L.crumb[k]; } } prevReset(); };
  const prevTile=drawMechTile;
  drawMechTile=function(c,x,y,sx,sy,t){ if(c==="-"&&L.cloud&&L.cloud[x+","+y]){ const T=TS, k=L.crumb&&L.crumb[x+","+y], sh=k&&!k.gone?Math.sin(performance.now()/30)*T*0.04:0;
      cx.fillStyle="rgba(255,248,235,.95)"; for(const [dx,dy,r] of [[0.2,0.25,0.28],[0.5,0.15,0.34],[0.8,0.25,0.28],[0.5,0.38,0.3]]){ cx.beginPath(); cx.arc(sx+dx*T+sh,sy+dy*T,r*T,0,7); cx.fill(); }
      cx.fillStyle="rgba(230,200,170,.55)"; cx.beginPath(); cx.ellipse(sx+T*0.5+sh,sy+T*0.5,T*0.45,T*0.1,0,0,7); cx.fill(); return true; }
    return prevTile(c,x,y,sx,sy,t); };
  const prevUnder=drawMechUnder;
  drawMechUnder=function(ox,oy,t){ prevUnder(ox,oy,t); if(!L.zone) return; const T=TS;
    for(const k in L.zone){ if(L.zone[k]!=="x") continue; const [x,y]=k.split(",").map(Number), sx=(x-ox)*T, sy=(y-oy)*T; if(sx<-T||sx>SW||sy<-T||sy>SH) continue;
      cx.fillStyle="rgba(255,235,210,.10)"; cx.fillRect(sx,sy,T,T); cx.strokeStyle="rgba(255,240,220,.45)"; cx.lineWidth=T*0.04;
      const a=t*6+hash(x,y)*6; cx.beginPath(); cx.arc(sx+T*0.5,sy+T*(1-((t*1.8+hash(x,y))%1)),T*0.28,a,a+2.4); cx.stroke(); } }; }
function updateBolt(e){ const c=(levelTime/3.6+e.ph)%1; e.warn=c>0.62&&c<0.86; e.on=c>=0.86&&c<0.95; e.y1=floorBelow(e.x,e.y0+1);
  if(e.on&&!e.zap){ e.zap=true; SFX2.zap(); trauma=Math.min(1,trauma+0.25); } if(!e.on) e.zap=false;
  if(e.on&&!P.dead&&Math.abs(P.x-e.x)<0.55&&P.y>e.y0&&P.y-PH<e.y1) hurt(); }
function drawBolt(sx,x0,y0,y1,on,warn,T,t){ const a=(y0)*T, b=(y1)*T;
  if(warn){ cx.strokeStyle=`rgba(255,240,140,${0.25+0.35*Math.sin(t*35)})`; cx.lineWidth=T*0.05; cx.setLineDash([T*0.2,T*0.2]); cx.beginPath(); cx.moveTo(sx,a); cx.lineTo(sx,b); cx.stroke(); cx.setLineDash([]); }
  if(on){ cx.save(); cx.shadowColor="#fff6a0"; cx.shadowBlur=T*0.6; cx.strokeStyle="#ffffff"; cx.lineWidth=T*0.12; cx.beginPath(); cx.moveTo(sx,a); let yy=a, xx=sx, i=0;
    while(yy<b){ yy+=T*0.6; xx=sx+(hash(i,(t*20)|0)-0.5)*T*0.7; cx.lineTo(xx,Math.min(yy,b)); i++; } cx.stroke(); cx.strokeStyle="#ffe86a"; cx.lineWidth=T*0.05; cx.stroke(); cx.restore();
    cx.fillStyle="rgba(255,250,200,.5)"; cx.beginPath(); cx.ellipse(sx,b,T*0.7,T*0.15,0,0,7); cx.fill(); }
  /* Gewitterwolke oben */ cx.fillStyle=on?"#fff8d0":"rgba(90,80,110,.9)"; for(const [dx,r] of [[-0.35,0.3],[0,0.4],[0.35,0.3]]){ cx.beginPath(); cx.arc(sx+dx*T,a+T*0.1,r*T,0,7); cx.fill(); } }
{ const prevUpd=updateMech; updateMech=function(e){ if(e.k==="bolt") return updateBolt(e); return prevUpd(e); };
  const prevEnt=drawMechEnt; drawMechEnt=function(e,sx,sy,t,ox,oy){ if(e.k==="bolt"){ drawBolt(sx,e.x,e.y0-oy,(e.y1??e.y0+8)-oy,e.on,e.warn,TS,t); return; } return prevEnt(e,sx,sy,t,ox,oy); }; }

// ---- Boss: Storm Eye ----
// Schaden nur über Blitzableiter: Ein Blitz, der in einen Ableiter fährt, während das Auge darüber schwebt, trifft es selbst.
// Phase 2: Ableiter wandern auf Wolkenwagen. Phase 3: Ableiter leiten nur, wenn du sie vorher berührst und auflädst.
{ const prevSetup=bossSetup; bossSetup=function(b){ prevSetup(b); if(bossW(b)!==5) return; b.w=3.2; b.h=2.0; const gY=b.sy??b.y; b.hoverY=gY-5.2; b.downY=gY; b.y=b.oy=b.hoverY; b.st="hover"; b.t=0; b.ax0=null; golemArena(b,Math.floor(gY-3));
    b.phaseHp=[4,2]; b.phaseN=null; b.atk=0; b.bolts=[];
    if(typeof ents!=="undefined"){ ents=ents.filter(o=>o.k!=="rod"); const w=b.ax1-b.ax0; for(const f of [0.27,0.73]){ const x=b.ax0+w*f; ents.push({k:"rod",x,x0:x,y:gY,ch:0,fl:0,boss:b,ph:f*7}); } } };
  const prevVul=bossVulnerable; bossVulnerable=function(e){ return bossW(e)===5?!!e.rodHit:prevVul(e); };
  const prevHurt=bossHurtFx; bossHurtFx=function(e){ if(bossW(e)!==5) return prevHurt(e); trauma=Math.min(1,trauma+0.5); SFX.bossHurt(); e.st="zap"; e.t=0;
    for(let i=0;i<22;i++) parts.push({x:e.x+(Math.random()-.5)*2.5,y:e.y-1,vx:(Math.random()-.5)*8,vy:-2-Math.random()*5,t:0,life:0.7,c:i%2?"#fff6c0":"#c8b8ff",r:0.1,g:14}); }; }
function stormRods(){ return ents.filter(o=>o.k==="rod"); }
function updateRod(r){ const e=r.boss; if(!e||!e.alive){ return; } const ph=bossPhase(e); r.fl=Math.max(0,r.fl-TICK*2);
  if(ph>=2){ r.ph+=TICK*(ph>=3?0.7:0.55); r.x=clamp(r.x0+Math.sin(r.ph)*3.2,e.ax0+1.5,e.ax1-1.5); } else r.x=r.x0;
  if(ph>=3){ if(r.ch>0) r.ch-=TICK; if(!P.dead&&Math.abs(P.x-r.x)<0.7&&P.y>r.y-3&&P.y-PH<r.y){ if(r.ch<=0){ SFX.coin(); sparkle(r.x,r.y-2.6,"#fff6a0",10); } r.ch=5; } } }
function drawRod(r,sx,sy,t){ const T=TS, e=r.boss, ph=e?bossPhase(e):1, top=sy-T*2.7;
  if(ph>=2){ cx.fillStyle="rgba(240,240,255,.9)"; for(const [dx,rr2] of [[-0.45,0.32],[0,0.42],[0.45,0.32]]){ cx.beginPath(); cx.arc(sx+dx*T,sy-T*0.1,rr2*T,0,7); cx.fill(); } }
  cx.fillStyle="#5a5a7a"; rr(cx,sx-T*0.3,sy-T*0.35,T*0.6,T*0.3,T*0.06); cx.fill();
  const live=ph<3||r.ch>0; cx.strokeStyle=live?"#d8d8f0":"#7a7a90"; cx.lineWidth=T*0.12; cx.beginPath(); cx.moveTo(sx,sy-T*0.3); cx.lineTo(sx,top); cx.stroke();
  cx.lineWidth=T*0.05; for(let k=0;k<3;k++){ const y=sy-T*(0.8+k*0.55); cx.beginPath(); cx.moveTo(sx-T*0.18,y); cx.lineTo(sx+T*0.18,y); cx.stroke(); }
  const glow=r.fl>0||(ph>=3&&r.ch>0); if(glow){ const gl=cx.createRadialGradient(sx,top,0,sx,top,T*(0.8+r.fl)); gl.addColorStop(0,"rgba(255,250,180,.9)"); gl.addColorStop(1,"rgba(255,250,180,0)"); cx.fillStyle=gl; cx.beginPath(); cx.arc(sx,top,T*(0.8+r.fl),0,7); cx.fill(); }
  cx.fillStyle=glow?"#fff6a0":live?"#c8c8e8":"#6a6a80"; cx.beginPath(); cx.arc(sx,top,T*0.17,0,7); cx.fill();
  if(ph>=3&&r.ch>0){ cx.strokeStyle="#fff6a0"; cx.lineWidth=T*0.05; cx.beginPath(); cx.arc(sx,top,T*0.32,-Math.PI/2,-Math.PI/2+Math.PI*2*r.ch/5); cx.stroke(); } }
{ const prevUpd=updateMech; updateMech=function(e){ if(e.k==="rod") return updateRod(e); return prevUpd(e); };
  const prevEnt=drawMechEnt; drawMechEnt=function(e,sx,sy,t,ox,oy){ if(e.k==="rod") return drawRod(e,sx,sy,t); return prevEnt(e,sx,sy,t,ox,oy); }; }
function stormFireBolts(e,tg,ph){ SFX2.laserWarn(); const offs=ph>=3?[-4.2,-1.4,1.4,4.2]:ph>=2?[-3.6,0,3.6]:[-3,0,3]; let xs=offs.map(o=>clamp(tg.x+o,e.ax0+0.6,e.ax1-0.6));
  /* Ableiter in der Nähe ziehen einen Blitz an */ for(const r of stormRods()){ if(Math.abs(r.x-tg.x)<4){ let bi=0; xs.forEach((x,i)=>{ if(Math.abs(x-r.x)<Math.abs(xs[bi]-r.x)) bi=i; }); xs[bi]=r.x; } }
  for(const x of xs){ const b={k:"laser",x,y0:e.y-0.4,t:0,warn:ph>=3?0.75:0.9,fire:0.35,storm:true}; ents.push(b); e.bolts.push(b); } }
function updateStorm(e,tg,face){ const ph=bossPhase(e), lo=e.ax0+2.5, hi=e.ax1-2.5, bob=Math.sin(levelTime*1.8)*0.2; bossPhaseCheck(e);
  const follow=s=>{ e.vx=clamp((clamp(tg.x,lo,hi)-e.x)*1.4,-s,s); e.x+=e.vx*TICK; };
  /* Blitzeinschläge prüfen */ for(const b of e.bolts){ if(!b.done&&b.t>=b.warn){ b.done=true; for(const r of stormRods()){ if(Math.abs(b.x-r.x)<0.6){ r.fl=1; if(ph>=3&&r.ch<=0){ sparkle(r.x,r.y-2.7,"#8a8aa0",6); continue; }
          if(Math.abs(e.x-r.x)<2.4&&e.st!=="zap"&&!mpIsBossFollower()){ e.rodHit=true; e.binv=0; hitBoss(e,1); e.rodHit=false; } else sparkle(r.x,r.y-2.7,"#fff6a0",10); } } } }
  e.bolts=e.bolts.filter(b=>!b.done&&!b.gone);
  switch(e.st){
    case "hover": follow([0,2.4,3.0,3.6][ph]); e.y=e.hoverY+bob; if(e.t>[0,1.3,1.0,0.8][ph]){ const seq=ph>=3?["bolts","bolts","gust","dive"]:["bolts","gust","bolts","dive"]; e.atk=((e.atk|0)+1)%4; e.st=seq[e.atk]; e.t=0; if(e.st==="dive"){ e.dx=clamp(tg.x,lo,hi); SFX.bossRoar(); } } break;
    case "bolts": follow(0.9); e.y=e.hoverY+bob; if(!e.fired){ e.fired=true; stormFireBolts(e,tg,ph); }
      if(e.t>1.6){ e.st="hover"; e.t=0; e.fired=false; } break;
    case "gust": e.vx=0; e.y=e.hoverY+bob; e.gdir=e.gdir||(tg.x<e.x?-1:1); if(e.t>2.6){ e.st="hover"; e.t=0; e.gdir=0; } break;
    case "dive": { if(e.t<0.35){ e.x+=(e.dx-e.x)*0.12; e.y=e.hoverY-Math.sin(e.t/0.35*Math.PI)*0.6; }
      else { e.y=e.hoverY+(e.downY-e.hoverY)*Math.min(1,(e.t-0.35)/0.35); } if(e.t>0.7){ e.st="slam"; e.t=0; e.y=e.downY; trauma=Math.min(1,trauma+0.6); SFX.slam(); dust(e.x-1.2,e.y,8); dust(e.x+1.2,e.y,8);
        for(const d of [-1,1]) ents.push({k:"wave",x:e.x+d*1.6,y:e.y,dir:d,life:2.2,ox:e.x+d*1.6,oy:e.y}); } break; }
    case "slam": e.y=e.downY; if(e.t>0.8){ e.st="rise"; e.t=0; } break;
    case "zap": e.y=e.hoverY+bob+Math.sin(e.t*50)*0.08; if(e.t>1.0){ e.st="hover"; e.t=0; } break;
    case "rise": { const k=Math.min(1,e.t/1.0); e.y=e.downY+(e.hoverY-e.downY)*(1-(1-k)*(1-k)); if(k>=1){ e.st="hover"; e.t=0; } break; }
    default: e.st="hover"; e.t=0;
  }
  bossContact(e); }
function stormContact(e){ if(P.dead) return; const ph=bossPhase(e);
  if(e.st==="gust"&&e.t>0.4){ const d=e.gdir||1, ox=P.x; P.x+=d*(P.ground?[0,3.2,3.8,4.4][ph]:[0,4.2,4.8,5.4][ph])*TICK; if(overlapSolid(P.x,P.y,PW,PH)) P.x=ox; if(tick%2===0) parts.push({x:P.x-d*6+Math.random()*12,y:P.y-Math.random()*4,vx:d*12,vy:0,t:0,life:0.4,c:"rgba(255,255,255,.7)",r:0.06}); }
  const over=Math.abs(P.x-e.x)<e.w/2&&P.y>e.y-e.h-0.1&&P.y-PH<e.y;
  if(P.vy>0&&Math.abs(P.x-e.x)<e.w/2&&P.y>e.y-e.h-0.1&&P.oy<=e.y-e.h+0.45){ P.vy=-V_JUMP*0.8; P.airJumps=1; P.y=e.y-e.h; SFX.bump(); return; }
  if(over&&(e.st==="dive"||e.st==="slam")&&!(P.nova>0)) hurt(); }
function drawStorm(g,e,T){ const at=tick/60, ph2=bossPhase(e)>=2, st=e.st, R=T*1.7, cy=-T*1.0, open=st==="zap"; if(open) g.globalAlpha=0.6+0.4*Math.sin(at*45);
  g.save(); g.translate(0,cy); g.scale(1,0.62);
  for(let i=5;i>=0;i--){ const r=R*(0.45+i*0.13), a=at*(ph2?2.4:1.6)*(i%2?1:-1)+i; g.fillStyle=i%2?`rgba(120,100,150,${0.55+i*0.06})`:`rgba(200,190,220,${0.5+i*0.06})`;
    g.beginPath(); for(let k=0;k<=24;k++){ const b=a+k/24*Math.PI*2, rr2=r*(1+0.08*Math.sin(b*5+at*3)); g.lineTo(Math.cos(b)*rr2,Math.sin(b)*rr2); } g.closePath(); g.fill(); }
  g.strokeStyle="rgba(255,255,255,.35)"; g.lineWidth=T*0.05; for(let k=0;k<3;k++){ const a=at*2+k*2.1; g.beginPath(); g.arc(0,0,R*0.75,a,a+1.4); g.stroke(); }
  g.restore();
  // Auge
  const eyeR=T*(open?0.55:0.42), ey=cy; g.fillStyle="#2a1a3a"; g.beginPath(); g.ellipse(0,ey,eyeR*1.3,eyeR*(open?1:0.8),0,0,7); g.fill();
  const iris=g.createRadialGradient(0,ey,0,0,ey,eyeR); iris.addColorStop(0,"#fffbd0"); iris.addColorStop(0.5,ph2?"#ff7ae0":"#ffd45a"); iris.addColorStop(1,ph2?"#8a2a7a":"#c8781a");
  g.fillStyle=iris; g.beginPath(); g.arc(open?0:Math.sin(at)*eyeR*0.2,ey,eyeR*0.72,0,7); g.fill();
  g.fillStyle="#1a0c20"; g.beginPath(); g.ellipse(open?0:Math.sin(at)*eyeR*0.2,ey,eyeR*0.18,eyeR*(open?0.5:0.4),0,0,7); g.fill();
  if(open){ g.fillStyle="#fff"; g.font=`900 ${T*0.5}px system-ui`; g.textAlign="center"; g.fillText("!",0,cy-T*1.4-Math.abs(Math.sin(at*6))*T*0.15); g.textAlign="left";
    for(let i=0;i<3;i++){ const a=at*4+i*2.1; g.fillStyle="#ffe36a"; starPath(g,Math.cos(a)*T*0.9,cy-T*0.9+Math.sin(a)*T*0.2,T*0.12,T*0.05); g.fill(); } }
  // Blitze im Sturm
  if(((at*4)|0)%5===0){ g.strokeStyle="rgba(255,250,200,.9)"; g.lineWidth=T*0.05; g.beginPath(); const x0=(hash((at*4)|0,1)-0.5)*R*1.2; g.moveTo(x0,cy-T*0.3); g.lineTo(x0+T*0.2,cy+T*0.1); g.lineTo(x0-T*0.1,cy+T*0.2); g.lineTo(x0+T*0.15,cy+T*0.6); g.stroke(); }  g.globalAlpha=1; }
function drawJelly(g,e,T,t){ const pul=0.5+0.5*Math.sin(t*4+e.x), hy=-T*0.65;
  const gl=g.createRadialGradient(0,hy,0,0,hy,T*0.7); gl.addColorStop(0,"rgba(255,240,140,.35)"); gl.addColorStop(1,"rgba(255,240,140,0)"); g.fillStyle=gl; g.beginPath(); g.arc(0,hy,T*0.7,0,7); g.fill();
  g.strokeStyle="rgba(200,180,255,.8)"; g.lineWidth=T*0.05; for(let i=0;i<4;i++){ const x=-T*0.24+i*T*0.16; g.beginPath(); g.moveTo(x,hy+T*0.1); g.quadraticCurveTo(x+Math.sin(t*5+i)*T*0.1,hy+T*0.35,x,hy+T*0.55); g.stroke(); }
  const bg=g.createLinearGradient(0,hy-T*0.4,0,hy+T*0.15); bg.addColorStop(0,"#f4ecff"); bg.addColorStop(1,"#b49ae8"); g.fillStyle=bg; g.beginPath(); g.ellipse(0,hy,T*0.36,T*0.3,0,Math.PI,0); g.lineTo(T*0.36,hy+T*0.1); g.quadraticCurveTo(0,hy+T*0.2,-T*0.36,hy+T*0.1); g.closePath(); g.fill();
  g.fillStyle=`rgba(255,240,120,${0.6+0.4*pul})`; g.beginPath(); g.arc(0,hy-T*0.08,T*0.1,0,7); g.fill();
  g.fillStyle="#3a2a5a"; g.beginPath(); g.arc(-T*0.12,hy-T*0.02,T*0.035,0,7); g.arc(T*0.12,hy-T*0.02,T*0.035,0,7); g.fill(); }
// ---- 2D-Weltkarte: Wolkenmeer über dem Gasriesen ----
const M2_P5={ sky:[[0,"#0c0608"],[0.35,"#3a1a14"],[0.62,"#a8582e"],[0.85,"#f0b070"],[1,"#ffe0b0"]], nebula:[[0.3,0.3,0.5,"rgba(255,200,150,.10)"]],
  rockL:"#fff4e4", rockM:"#e8c8a0", rockD:"#b88a64", topL:"#ffffff", topM:"#fff0dc", topD:"#e8cca8", topEdge:"rgba(255,255,255,.8)",
  ground:[[0,"#f4d8b4"],[0.5,"#d8a878"],[1,"#9a6440"]], rimL:"#fff0dc", craterM:"#e0b890", craterD:"#b8885c", acc:"#ffe36a", beam:"255,240,160",
  wallL:"#efe8ff", wallM:"#c8bce8", wallD:"#8a7ab8", roofL:"#7a6ad0", roofM:"#5a4aa8", roofD:"#2e2470", roofE:"#1c1450", glow:"#ffe36a", winL:"#fff8c0", winD:"rgba(255,230,120,.7)", bars:"#ffe36a", flag:"#ffd23a",
  castle:{roof:"cone",emblem:"sun",ban:["#6a5ad0","#2a2070","#ffe36a"],orb:["#ffffff","#ffe36a","#c8a020"],gateBg:"#1c1440"} };
M2_WORLDS.push({ P:M2_P5, worldW:54, groundY:7.5, seed:80, nodes:M2_NODES,
  far:{base:4.6,amp:1.6,cols:["#e8b888","#b87a50","rgba(60,25,15,.3)"],lit:"rgba(255,245,225,.6)",haze:"rgba(250,190,130,.45)"},
  mid:{base:5.4,amp:1.2,cols:["#f4d0a8","#c89068","rgba(60,25,15,.25)"],lit:"rgba(255,250,235,.7)",haze:"rgba(250,200,150,.45)"},
  mesa:{cols:["#fff4e4","#ecd0aa","#c09670"],top:"rgba(255,255,255,.95)",haze:"rgba(250,210,170,.45)"},
  plain:[[0,"#ffe8cc"],[0.35,"#f0c898"],[1,"#b8805a"]],
  skyDeco(g,W,H,u){ const cxp=W*0.7, cyp=H*1.15, r=H*0.85; g.save(); g.beginPath(); g.arc(cxp,cyp,r,0,7); g.clip();
    for(let i=0;i<16;i++){ const y=cyp-r+i*r*2/16; g.fillStyle=i%2?"rgba(200,120,70,.9)":"rgba(240,190,140,.9)"; g.fillRect(cxp-r,y,r*2,r*2/16+1); }
    g.fillStyle="rgba(190,70,40,.85)"; g.beginPath(); g.ellipse(cxp-r*0.25,cyp-r*0.55,r*0.16,r*0.07,0,0,7); g.fill(); g.restore();
    const gl=g.createRadialGradient(cxp,cyp,r*0.95,cxp,cyp,r*1.15); gl.addColorStop(0,"rgba(255,200,150,.35)"); gl.addColorStop(1,"rgba(255,200,150,0)"); g.fillStyle=gl; g.beginPath(); g.arc(cxp,cyp,r*1.15,0,7); g.fill(); },
  plainDeco(g,w,u,rnd){ for(let i=0;i<40;i++){ const x=rnd()*w, y=u*(6.5+rnd()*1.3), r=u*(0.4+rnd()*0.9); g.fillStyle=`rgba(255,250,240,${0.35+rnd()*0.35})`;
      for(let k=0;k<4;k++){ g.beginPath(); g.arc(x+(k-1.5)*r*0.6,y-Math.sin(k)*r*0.2,r*(0.55+0.2*(k%2)),0,7); g.fill(); } } },
  pathDeco(g,w,u,rnd,P,G){ for(let i=0;i<30;i++){ const x=rnd()*w, y=G+u*(0.2+rnd()*1.6), r=u*(0.25+rnd()*0.5); g.fillStyle="rgba(255,255,255,.55)"; g.beginPath(); g.arc(x,y,r,0,7); g.arc(x+r*0.8,y+r*0.1,r*0.7,0,7); g.fill(); } },
  fore:["rgba(120,70,50,.6)","rgba(255,240,220,.35)"],
  build(u){ return m2BuildGround(this,u); } });

// ---- Skins für Welt 5 ----
SKINS.splice(5,0,{id:"storm",name:"Storm Eye",fort:"5-F"});
SKINS.splice(SKINS.length-1,0,{id:"cloud",name:"Cloud Sprite",stars:90});
SKIN_DRAW.storm=function(g,T,o,p){ const at=p.at||0, L2=skinLegs(g,T,p.sw,p.air,"#4a3a6a","#2a1a3a"); L2.back();
  /* wirbelnder Sturmkörper */ for(let i=3;i>=0;i--){ const r=T*(0.16+i*0.045), a=at*(1.6+i*0.3)*(i%2?1:-1)+i; g.fillStyle=i%2?"rgba(120,100,150,.95)":"rgba(200,190,220,.95)";
    g.beginPath(); for(let k=0;k<=16;k++){ const b=a+k/16*Math.PI*2, rr2=r*(1+0.1*Math.sin(b*5+at*3)); g.lineTo(Math.cos(b)*rr2*1.25,-T*0.45+Math.sin(b)*rr2); } g.closePath(); g.fill(); }
  L2.front(); skinArm(g,T,p.sw,p.air,p.still,"#8a7aaa","#2a1a3a");
  /* Kopf = großes Sturmauge */ const hy=-T*0.9, hr=T*0.31;
  g.save(); g.translate(0,hy); g.scale(1,0.8); for(let i=2;i>=0;i--){ const r=hr*(0.8+i*0.18), a=-at*(2+i)*(i%2?-1:1); g.fillStyle=i%2?"#7a6a9a":"#c8bce0"; g.beginPath(); for(let k=0;k<=18;k++){ const b=a+k/18*Math.PI*2, r2=r*(1+0.07*Math.sin(b*6)); g.lineTo(Math.cos(b)*r2,Math.sin(b)*r2); } g.closePath(); g.fill(); } g.restore();
  g.fillStyle="#2a1a3a"; g.beginPath(); g.ellipse(hr*0.08,hy,hr*0.62,hr*(p.blink?0.08:0.5),0,0,7); g.fill();
  if(!p.blink){ const iris=g.createRadialGradient(hr*0.14,hy,0,hr*0.14,hy,hr*0.42); iris.addColorStop(0,"#fffbd0"); iris.addColorStop(0.5,"#ffd45a"); iris.addColorStop(1,"#c8781a"); g.fillStyle=iris; g.beginPath(); g.arc(hr*0.14,hy,hr*0.38,0,7); g.fill();
    g.fillStyle="#1a0a20"; g.beginPath(); g.ellipse(hr*0.18,hy,hr*0.1,hr*0.28,0,0,7); g.fill(); g.fillStyle="#fff"; g.beginPath(); g.arc(hr*0.02,hy-hr*0.14,hr*0.08,0,7); g.fill(); }
  if(((at*4)|0)%5===0){ g.strokeStyle="#fff7a0"; g.lineWidth=T*0.035; g.beginPath(); g.moveTo(-hr*1.1,hy-hr*0.6); g.lineTo(-hr*0.85,hy-hr*0.2); g.lineTo(-hr*1.15,hy-hr*0.05); g.lineTo(-hr*0.9,hy+hr*0.35); g.stroke(); } };
SKIN_DRAW.cloud=function(g,T,o,p){ const fl=Math.sin(p.at*2.2)*T*0.05; g.save(); g.translate(0,fl-T*0.04);
  g.fillStyle="#ffffff"; for(const [x,y,r] of [[-0.18,-0.4,0.2],[0.12,-0.42,0.22],[0,-0.62,0.26],[-0.22,-0.72,0.18],[0.2,-0.74,0.2],[0,-0.88,0.22]]){ g.beginPath(); g.arc(x*T,y*T,r*T,0,7); g.fill(); }
  g.fillStyle="rgba(200,215,255,.6)"; g.beginPath(); g.ellipse(0,-T*0.3,T*0.3,T*0.08,0,0,7); g.fill();
  skinEyes(g,T,T*0.0,-T*0.72,T*0.04,p.blink,"#3a4a8a"); g.fillStyle="#ff9ab0"; g.beginPath(); g.arc(-T*0.08,-T*0.62,T*0.04,0,7); g.arc(T*0.22,-T*0.62,T*0.04,0,7); g.fill();
  g.strokeStyle="#3a4a8a"; g.lineWidth=T*0.025; g.beginPath(); g.arc(T*0.08,-T*0.62,T*0.05,0.2,Math.PI-0.2); g.stroke();
  if(p.air){ g.fillStyle="rgba(140,200,255,.8)"; for(let i=0;i<3;i++){ g.beginPath(); g.ellipse((-0.12+i*0.12)*T,-T*0.1+((p.at*3+i*0.3)%1)*T*0.3,T*0.025,T*0.05,0,0,7); g.fill(); } }
  g.restore(); };
