// ---------- Welt 6 · Ring World (Saturn) --------------------------
// Mechaniken: r Ringkreisel (4 Eisbrocken kreisen um einen Mittelpunkt) · m Mondfels-Trampolin
// Boss: Ring Warden – kreist auf einer Ringbahn über der Arena, wirft Ringscheiben, landet zum Aufladen (dann verwundbar).
WORLDS.push({name:"World 6 · Ring World", theme:"ringe", ids:["6-1","6-2","6-3","6-4","6-5","6-6","6-F"]});
SOL_SOON.length=0; SOL_SOON.push({name:"Ice Giant",theme:"soon"});
THEMES.ringe={name:"Ring World",sky:["#05040c","#1a1630","#4a3a5a"],h1:["#6a5a7a","#2a2238","#e8d8b0"],h2:["#4a3e5c","#1a1428","#c8b890"],neb:["rgba(255,230,180,.10)","rgba(160,150,255,.10)","rgba(255,200,160,.08)"],
  hills:"round",back:"saturn",gBody:["#a89a88","#847666"],gCrust:["#f4ecd8","#d8ccb0"],gEdge:"rgba(255,248,230,.95)",blk:["#e8e0d0","#a89880","#5a4a3a"]};
THEMES.ringburg={name:"Saturn Spire",fort:true,sky:["#04040a","#141428","#2e2a48"],h1:["#3a3858","#1a1830","#c8c0e8"],h2:["#2a2848","#10101e","#8a84b8"],neb:["rgba(255,230,180,.08)","rgba(140,160,255,.10)","rgba(255,255,255,.05)"],
  hills:"blocks",back:"none",gBody:["#6a6680","#4a465e"],gCrust:["#f0ead8","#c8c0a8"],gEdge:"rgba(255,240,200,.95)",blk:["#d8d0c0","#8a8270","#3a3428"]};
Object.assign(ENEMY_PAL,{ringe:ENEMY_PAL.krater,ringburg:ENEMY_PAL.festung});
Object.assign(THEME_COL,{ringe:["#f4ecd8","#8a7a6a"],ringburg:["#e8e0d0","#5a5470"]});

{ const prevDecode=mechDecode;
  mechDecode=function(ch,x,y){
    if(ch==="r"){ const n=4, cxp=x+0.5, cyp=y+0.5, R=3.2, dir=(x%2)?1:-1; (L.orbits||(L.orbits=[])).push({x:cxp,y:cyp,r:R});
      for(let i=0;i<n;i++){ const e=mkPlat("o",x,y); Object.assign(e,{cx:cxp,cy:cyp,r:R,a0:i/n*Math.PI*2,spd:0.75*dir}); const a=e.a0; e.x=e.ox=cxp+Math.cos(a)*R-e.w/2; e.y=e.oy=cyp+Math.sin(a)*R; ents.push(e); }
      return "B"; }
    if(ch==="m") return "m";
    return prevDecode(ch,x,y); };
  SOLID.add("m");
  const prevMove=movePlat; movePlat=function(e){ if(e.type!=="o") return prevMove(e); e.ox=e.x; e.oy=e.y; const a=e.a0+levelTime*e.spd, nx=e.cx+Math.cos(a)*e.r-e.w/2, ny=e.cy+Math.sin(a)*e.r; e.dx=nx-e.x; e.dy=ny-e.y; e.x=nx; e.y=ny; };
  const prevPre=mechPre; mechPre=function(){ prevPre(); if(!L||P.dead) return;
    if(P.ground){ const fy=Math.floor(P.y+0.05); for(const x of [Math.floor(P.x-PW/2+0.1),Math.floor(P.x+PW/2-0.1)]) if(tch(x,fy)==="m"){ P.vy=-28; P.ground=false; P.airJumps=1; P.sqT=0.8; P.bounceT=1.2; SFX.jump(); sparkle(P.x,P.y,"#e8e0ff",8); break; } } };
  const prevTile=drawMechTile; drawMechTile=function(c,x,y,sx,sy,t){ if(c!=="m") return prevTile(c,x,y,sx,sy,t); const T=TS;
    const gr=cx.createLinearGradient(0,sy,0,sy+T); gr.addColorStop(0,"#c9d2f7"); gr.addColorStop(1,"#707fc2"); cx.fillStyle=gr; rr(cx,sx+T*0.04,sy+T*0.2,T*0.92,T*0.8,T*0.2); cx.fill();
    cx.fillStyle="#9daae3"; for(const [dx,dy,r] of [[0.3,0.55,0.1],[0.7,0.7,0.08],[0.55,0.4,0.06]]){ cx.beginPath(); cx.arc(sx+dx*T,sy+dy*T,r*T,0,7); cx.fill(); }
    cx.fillStyle="#ff7ae0"; rr(cx,sx+T*0.15,sy+T*0.05,T*0.7,T*0.18,T*0.09); cx.fill(); cx.fillStyle="rgba(255,255,255,.7)"; cx.fillRect(sx+T*0.25,sy+T*0.08,T*0.3,T*0.05); return true; };
  const prevUnder=drawMechUnder; drawMechUnder=function(ox,oy,t){ prevUnder(ox,oy,t); if(!L.orbits) return; cx.strokeStyle="rgba(230,220,255,.18)"; cx.lineWidth=TS*0.05; cx.setLineDash([TS*0.2,TS*0.25]);
    for(const o of L.orbits){ const sx=(o.x-ox)*TS, sy=(o.y-oy)*TS; if(sx<-TS*5||sx>SW+TS*5) continue; cx.beginPath(); cx.arc(sx,sy,o.r*TS,0,7); cx.stroke(); } cx.setLineDash([]); };
}
{ const prevDP=drawPlatform; drawPlatform=function(sx,sy,w,type,t){ if(type!=="o") return prevDP(sx,sy,w,type,t); const T=TS;
    const gr=cx.createLinearGradient(0,sy,0,sy+T*0.55); gr.addColorStop(0,"#f4f9fb"); gr.addColorStop(1,"#8694ce"); cx.fillStyle=gr; cx.beginPath(); cx.moveTo(sx+T*0.1,sy); cx.lineTo(sx+w*T-T*0.1,sy); cx.lineTo(sx+w*T-T*0.4,sy+T*0.5); cx.lineTo(sx+T*0.3,sy+T*0.55); cx.closePath(); cx.fill();
    cx.strokeStyle="rgba(60,79,160,.7)"; cx.lineWidth=T*0.04; cx.stroke(); cx.fillStyle="rgba(255,255,255,.8)"; cx.fillRect(sx+T*0.3,sy+T*0.06,T*0.8,T*0.06); }; }

// ---- Boss: Ring Warden ----
{ const prevSetup=bossSetup; bossSetup=function(b){ prevSetup(b); if(bossW(b)!==6) return; b.w=1.8; b.h=2.0; const gY=b.sy??b.y; b.ax0=null; golemArena(b,Math.floor(gY-2));
    b.ocx=(b.ax0+b.ax1)/2; b.ocy=gY-4.6; b.orx=(b.ax1-b.ax0)/2-3; b.ory=1.4; b.downY=gY; b.oa=-Math.PI/2; b.x=b.ocx; b.y=b.oy=b.ocy; b.st="orbit"; b.t=0; b.throws=0;
    b.phaseHp=[4,2]; b.shield=0; b.phaseN=null; b.hintStart=false; if(typeof ents!=="undefined") ents=ents.filter(o=>o.k!=="disc"); };
  const prevVul=bossVulnerable; bossVulnerable=function(e){ return bossW(e)===6?!!e.discHit:prevVul(e); };
  const prevHurt=bossHurtFx; bossHurtFx=function(e){ if(bossW(e)!==6) return prevHurt(e); trauma=Math.min(1,trauma+0.45); SFX.bossHurt(); e.st="reel"; e.t=0; if(bossPhase(e)>=3) e.shield=1;
    for(let i=0;i<14;i++) parts.push({x:e.x+(Math.random()-.5)*2,y:e.y-1.2,vx:(Math.random()-.5)*7,vy:-2-Math.random()*5,t:0,life:0.6,c:i%2?"#ffe08a":"#e8e0ff",r:0.1,g:16}); }; }
const WARDEN_HINTS=["Stomp a rolling disc to kick it back!","Phase 2: discs must bounce off a wall first!","Phase 3: break his ring shield, then hit him!"];
function wardenThrow(e,tg,n){ SFX.spit(); for(let i=0;i<n;i++){ const T2=0.9+i*0.3, hx=e.x, hy=e.y-1.0, sd=n>1?(i?1:-1):(e.side=-(e.side||1)), ax=clamp(tg.x+sd*(1.8+Math.random()*1.6),e.ax0+1.5,e.ax1-1.5); /* landet neben dem Spieler, nie genau auf ihm */
    ents.push({k:"disc",st:"fly",x:hx,y:hy,ox:hx,oy:hy,vx:(ax-hx)/T2,vy:((e.downY-0.35-hy)-0.5*28*T2*T2)/T2,t:0,b:0,boss:e}); } }
function updateWarden(e,tg,face){ const ph=bossPhase(e); if(bossPhaseCheck(e,WARDEN_HINTS)&&ph>=3) e.shield=2;
  const discs=ents.filter(o=>o.k==="disc"&&o.st!=="dead").length;
  switch(e.st){
    case "orbit": { e.oa+=[0,0.45,0.6,0.75][ph]*TICK; const nx=e.ocx+Math.cos(e.oa)*e.orx, ny=e.ocy+Math.sin(e.oa)*e.ory; e.vx=(nx-e.x)/TICK; e.x=nx; e.y=ny; e.dir=face;
      if(e.t>[0,2.6,2.3,2.1][ph]&&e.seen){ e.t=0; if(discs<[0,2,2,3][ph]){ wardenThrow(e,tg,ph>=3?2:1); e.throws++; }
        if(e.throws>=[0,5,4,4][ph]){ e.throws=0; e.st="land"; e.t=0; e.lx=clamp(tg.x,e.ax0+2,e.ax1-2); e.sy0=e.y; e.sx0=e.x; SFX.bossRoar(); } } break; }
    case "land": { const k=Math.min(1,e.t/0.8); e.x=e.sx0+(e.lx-e.sx0)*k; e.y=e.sy0+(e.downY-e.sy0)*k*k; if(k>=1){ e.st="slam"; e.t=0; trauma=Math.min(1,trauma+0.5); SFX.slam(); dust(e.x,e.y,10);
        for(const d of [-1,1]) ents.push({k:"wave",x:e.x+d*1.2,y:e.y,dir:d,life:2.2,ox:e.x+d*1.2,oy:e.y}); if(ph>=3&&discs<3) wardenThrow(e,tg,1); } break; }
    case "slam": e.y=e.downY; if(e.t>1.3){ e.st="rise"; e.t=0; } break;
    case "reel": e.x+=Math.sin(e.t*40)*0.03; if(e.t>0.7){ e.st="orbit"; e.t=0; } break;
    case "rise": { const k=Math.min(1,e.t/2.0), tx=e.ocx+Math.cos(e.oa)*e.orx, ty=e.ocy+Math.sin(e.oa)*e.ory; e.x+=(tx-e.x)*(0.01+0.07*k*k); e.y=e.downY+(ty-e.downY)*k*k*(3-2*k); if(k>=1){ e.st="orbit"; e.t=0; } break; }
    default: e.st="orbit"; e.t=0;
  }
  bossContact(e); }
function wardenContact(e){ if(P.dead) return; const over=Math.abs(P.x-e.x)<(PW+e.w)/2-0.1&&P.y>e.y-e.h+0.1&&P.y-PH<e.y-0.05;
  if(P.vy>0&&Math.abs(P.x-e.x)<(PW+e.w)/2&&P.y>e.y-e.h-0.1&&P.oy<=e.y-e.h+0.45){ P.vy=-V_JUMP*0.8; P.airJumps=1; P.y=e.y-e.h; SFX.bump(); sparkle(P.x,P.y,"#f0d890",4); return; }
  if(over&&!(P.nova>0)) hurt(); }
function updateDisc(d){ const e=d.boss; d.t+=TICK; d.ox=d.x; d.oy=d.y; if(!e||!e.alive){ d.gone=true; return; } const ph=bossPhase(e), gY=e.downY;
  if(d.st==="fly"){ d.vy+=28*TICK; d.x+=d.vx*TICK; d.y+=d.vy*TICK; if(d.y>=gY-0.35){ d.y=gY-0.35; d.st="roll"; d.t=0; d.vx=(P.x<d.x?-1:1)*[0,2.5,3.0,3.4][ph]; SFX.bump(); dust(d.x,gY,4); }
    else if(!P.dead&&Math.hypot(P.x-d.x,P.y-0.7-d.y)<0.75&&!(P.nova>0)) { hurt(); d.gone=true; } return; }
  if(d.st==="roll"){ const nx=d.x+d.vx*TICK; if(nx<e.ax0+0.6||nx>e.ax1-0.6||SOLID.has(tch(Math.floor(nx+Math.sign(d.vx)*0.35),Math.floor(d.y)))) d.vx=-d.vx; else d.x=nx;
    if(d.t>9){ d.gone=true; sparkle(d.x,d.y,"#f0d890",5); return; }
    if(P.dead) return; const dx=Math.abs(P.x-d.x);
    if(P.vy>0&&dx<0.8&&P.y>d.y-0.55&&P.oy<=d.y-0.25){ /* Kick! */ P.vy=-V_JUMP*0.75; P.airJumps=1; P.y=d.y-0.4; P.sqT=0.88; SFX.stomp(); trauma=Math.min(1,trauma+0.15);
      const tx=e.x, ty=e.y-1.0, sp=13; let ang;
      if(ph===2){ const side=P.face||1; ang=Math.atan2(-1.3,side); } else ang=Math.atan2(ty-d.y,tx-d.x);
      d.st="kick"; d.t=0; d.b=0; d.vx=Math.cos(ang)*sp; d.vy=Math.sin(ang)*sp; return; }
    if(dx<0.65&&P.y>d.y-0.4&&P.y-PH<d.y+0.3&&!(P.nova>0)) hurt(); return; }
  if(d.st==="kick"){ const sp=Math.hypot(d.vx,d.vy), home=ph===2?(d.b>0?3.6:0):4;
    if(home>0){ const want=Math.atan2(e.y-1.0-d.y,e.x-d.x), cur=Math.atan2(d.vy,d.vx); let da=((want-cur+Math.PI*3)%(Math.PI*2))-Math.PI; da=clamp(da,-home*TICK,home*TICK); const a=cur+da; d.vx=Math.cos(a)*sp; d.vy=Math.sin(a)*sp; }
    d.x+=d.vx*TICK; d.y+=d.vy*TICK;
    if(d.x<e.ax0+0.6){ d.x=e.ax0+0.6; d.vx=Math.abs(d.vx); d.b++; SFX.bump(); sparkle(d.x,d.y,"#fff",6); }
    if(d.x>e.ax1-0.6){ d.x=e.ax1-0.6; d.vx=-Math.abs(d.vx); d.b++; SFX.bump(); sparkle(d.x,d.y,"#fff",6); }
    if(d.y<gY-12){ d.y=gY-12; d.vy=Math.abs(d.vy); d.b++; } if(d.y>gY-0.4){ d.y=gY-0.4; d.vy=-Math.abs(d.vy); d.b++; }
    if(d.t>3.2||d.b>4){ d.gone=true; sparkle(d.x,d.y,"#f0d890",6); return; }
    if(e.st!=="reel"&&Math.hypot(e.x-d.x,e.y-1.0-d.y)<1.6){ d.gone=true;
      if(ph===2&&d.b===0){ SFX.crack(); sparkle(d.x,d.y,"#ffffff",10); bossHint(e,"Bounce it off a wall first!",2.5); return; }
      if(ph>=3&&e.shield>0){ e.shield--; SFX.shatter(); sparkle(d.x,d.y,"#ffe08a",14); trauma=Math.min(1,trauma+0.2); return; }
      if(mpIsBossFollower()) return; e.discHit=true; e.binv=0; hitBoss(e,1); e.discHit=false; } } }
function drawDisc(d,sx,sy,t){ const T=TS, r=T*0.38, k=d.st==="kick"; cx.save(); cx.translate(sx,sy);
  if(k){ cx.strokeStyle="rgba(255,230,150,.5)"; cx.lineWidth=T*0.12; cx.beginPath(); cx.moveTo(0,0); cx.lineTo(-d.vx*0.05*T,-d.vy*0.05*T); cx.stroke(); }
  cx.rotate(t*(k?20:d.st==="roll"?Math.sign(d.vx)*8:10)); cx.scale(1,d.st==="roll"?0.55:1);
  cx.fillStyle=k?"#fff3c0":"#f0d890"; cx.beginPath(); cx.arc(0,0,r,0,7); cx.fill(); cx.fillStyle="#6a5aa0"; cx.beginPath(); cx.arc(0,0,r*0.45,0,7); cx.fill();
  cx.strokeStyle="#8a6a20"; cx.lineWidth=T*0.04; cx.beginPath(); cx.arc(0,0,r,0,7); cx.stroke(); cx.restore();
  if(d.st==="roll"&&d.t<1.5){ cx.fillStyle=`rgba(255,240,180,${0.6-0.4*d.t})`; cx.font=font(T*0.3,900); cx.textAlign="center"; cx.fillText("▼",sx,sy-T*0.75); cx.textAlign="left"; } }
{ const prevUpd=updateMech; updateMech=function(e){ if(e.k==="disc") return updateDisc(e); return prevUpd(e); };
  const prevEnt=drawMechEnt; drawMechEnt=function(e,sx,sy,t,ox,oy){ if(e.k==="disc") return drawDisc(e,sx,sy,t); return prevEnt(e,sx,sy,t,ox,oy); }; }
function drawWarden(g,e,T){ const at=tick/60, ph=bossPhase(e), ph2=ph>=2, dz=e.st==="slam", reel=e.st==="reel", cy=-T*1.05, R=T*0.82, tilt=-0.28+(dz?0:Math.sin(at*1.6)*0.08);
  if(reel) g.globalAlpha=0.55+0.45*Math.sin(at*40);
  const ringC=ph>=3?["#ffb08a","#c8603a"]:ph2?["#ffd28a","#c88a3a"]:["#f6e6b0","#b89a5a"];
  const ring=(front)=>{ g.save(); g.translate(0,cy); g.rotate(tilt); for(const [k,w,a] of [[1.85,0.2,1],[1.55,0.1,0.75],[2.15,0.07,0.6]]){ g.globalAlpha*=1; g.strokeStyle=k===1.85?ringC[0]:ringC[1]; g.lineWidth=T*w; g.beginPath(); g.ellipse(0,0,R*k,R*k*0.26,0,front?0:Math.PI,front?Math.PI:Math.PI*2); g.stroke(); } g.restore(); };
  /* Schwebeglühen */ const gl=g.createRadialGradient(0,-T*0.1,0,0,-T*0.1,T*1.1); gl.addColorStop(0,"rgba(255,220,150,.45)"); gl.addColorStop(1,"rgba(255,220,150,0)"); g.fillStyle=gl; g.beginPath(); g.ellipse(0,-T*0.1,T*1.1,T*0.35,0,0,7); g.fill();
  ring(false);
  /* Planetenkörper mit Bändern */ const bg=g.createRadialGradient(-R*0.35,cy-R*0.4,R*0.1,0,cy,R); bg.addColorStop(0,"#fff4d8"); bg.addColorStop(0.6,"#e0b878"); bg.addColorStop(1,"#8a6038"); g.fillStyle=bg; g.beginPath(); g.arc(0,cy,R,0,7); g.fill();
  g.save(); g.beginPath(); g.arc(0,cy,R,0,7); g.clip(); g.rotate(tilt*0.5); for(const [y,h,c] of [[-0.55,0.12,"rgba(150,90,40,.35)"],[-0.2,0.18,"rgba(120,70,30,.28)"],[0.25,0.1,"rgba(150,90,40,.35)"],[0.55,0.16,"rgba(110,60,30,.3)"]]){ g.fillStyle=c; g.fillRect(-R*1.2,cy+y*R,R*2.4,h*R); } g.restore();
  /* Helm-Visier */ g.fillStyle="#2a2050"; g.beginPath(); g.ellipse(0,cy-R*0.12,R*0.72,R*0.26,0,0,7); g.fill(); g.strokeStyle="#8a6038"; g.lineWidth=T*0.05; g.stroke();
  const ec=ph>=3?"#ff6a4a":ph2?"#ffb03a":"#7ff3ff", look=e.dir>0?T*0.07:-T*0.07;
  if(dz){ g.strokeStyle="#fff"; g.lineWidth=T*0.05; for(const x of [-0.28,0.28]){ g.beginPath(); g.moveTo(x*R-T*0.08,cy-R*0.2); g.lineTo(x*R+T*0.08,cy-R*0.04); g.moveTo(x*R+T*0.08,cy-R*0.2); g.lineTo(x*R-T*0.08,cy-R*0.04); g.stroke(); } }
  else { g.save(); g.shadowColor=ec; g.shadowBlur=T*0.35; g.fillStyle=ec; for(const x of [-0.3,0.3]){ g.beginPath(); g.ellipse(x*R+look,cy-R*0.12,T*0.11,T*0.07,0,0,7); g.fill(); } g.restore(); }
  /* Krone aus Ringsplittern */ g.fillStyle=ringC[0]; for(const [x,h] of [[-0.45,0.35],[0,0.5],[0.45,0.35]]){ g.beginPath(); g.moveTo(x*R-T*0.12,cy-R*0.92); g.lineTo(x*R,cy-R*0.92-h*T); g.lineTo(x*R+T*0.12,cy-R*0.92); g.closePath(); g.fill(); }
  /* Ärmchen mit Scheibe */ const side=e.dir>0?1:-1, wob=Math.sin(at*4)*T*0.05; g.strokeStyle="#8a6038"; g.lineWidth=T*0.13; g.lineCap="round"; g.beginPath(); g.moveTo(side*R*0.85,cy+R*0.2); g.lineTo(side*R*1.25,cy+R*0.05+wob); g.stroke();
  g.beginPath(); g.moveTo(-side*R*0.85,cy+R*0.2); g.lineTo(-side*R*1.15,cy+R*0.5); g.stroke(); g.lineCap="butt";
  if(e.st==="orbit"&&e.t>1.2){ g.fillStyle="#f0d890"; g.beginPath(); g.arc(side*R*1.35,cy+wob,T*0.28,0,7); g.fill(); g.fillStyle="#6a5aa0"; g.beginPath(); g.arc(side*R*1.35,cy+wob,T*0.12,0,7); g.fill(); }
  ring(true);
  if(e.shield>0){ for(let i=0;i<e.shield;i++){ const a2=at*2.4+i/e.shield*Math.PI*2, x=Math.cos(a2)*T*1.9, y=cy+Math.sin(a2)*T*1.1; g.fillStyle="#ffe08a"; g.beginPath(); g.arc(x,y,T*0.24,0,7); g.fill(); g.fillStyle="#6a5aa0"; g.beginPath(); g.arc(x,y,T*0.1,0,7); g.fill(); } }
  g.globalAlpha=1; }

// ---- 2D-Weltkarte ----
const M2_P6={ sky:[[0,"#04030a"],[0.45,"#141228"],[0.75,"#3a3050"],[1,"#6a5868"]], nebula:[[0.3,0.25,0.5,"rgba(200,180,255,.10)"]],
  rockL:"#efe6d4", rockM:"#bcae96", rockD:"#7a6c5a", topL:"#ffffff", topM:"#ece4d4", topD:"#c8bca4", topEdge:"rgba(255,250,235,.8)",
  ground:[[0,"#c8bca8"],[0.5,"#a09280"],[1,"#5a5044"]], rimL:"#ece4d4", craterM:"#a89a86", craterD:"#7a6e5e", acc:"#f0d890", beam:"240,220,160",
  wallL:"#f0ead8", wallM:"#c8c0a8", wallD:"#8a8270", roofL:"#8a84b8", roofM:"#5a5488", roofD:"#2e2a50", roofE:"#1c1a34", glow:"#f0d890", winL:"#fff6d0", winD:"rgba(240,220,160,.7)", bars:"#f0d890", flag:"#c8b8ff",
  castle:{roof:"crystal",emblem:"sun",ban:["#5a5488","#1c1a34","#f0d890"],orb:["#ffffff","#f0d890","#a08840"],gateBg:"#1a1830"} };
M2_WORLDS.push({ P:M2_P6, worldW:54, groundY:7.5, seed:100, nodes:M2_NODES,
  far:{base:4.9,amp:2.0,cols:["#5a5068","#2a2438","rgba(10,8,20,.4)"],lit:"rgba(255,240,210,.35)",haze:"rgba(150,130,170,.4)"},
  mid:{base:5.6,amp:1.3,cols:["#7a6e84","#3e3650","rgba(10,8,20,.3)"],lit:"rgba(255,245,225,.4)",haze:"rgba(170,150,190,.4)"},
  mesa:{cols:["#e8e0d0","#b8ac98","#7a6e5e"],top:"rgba(255,255,255,.85)",haze:"rgba(170,150,190,.4)"},
  plain:[[0,"#d8ccb8"],[0.35,"#a89a86"],[1,"#5a5044"]],
  skyDeco(g,W,H,u){ const cxp=W*0.62, cyp=H*0.26, r=H*0.16; g.save(); g.translate(cxp,cyp); g.rotate(-0.25);
    g.strokeStyle="rgba(240,220,180,.55)"; g.lineWidth=H*0.03; g.beginPath(); g.ellipse(0,0,r*2.3,r*0.55,0,Math.PI,0); g.stroke();
    const gr=g.createLinearGradient(0,-r,0,r); gr.addColorStop(0,"#f4e0b8"); gr.addColorStop(1,"#a8865a"); g.fillStyle=gr; g.beginPath(); g.arc(0,0,r,0,7); g.fill();
    g.fillStyle="rgba(120,80,40,.25)"; for(let i=-3;i<=3;i++) g.fillRect(-r,i*r*0.25,r*2,r*0.08);
    g.strokeStyle="rgba(255,235,200,.75)"; g.beginPath(); g.ellipse(0,0,r*2.3,r*0.55,0,0,Math.PI); g.stroke(); g.restore(); },
  plainDeco(g,w,u,rnd,P){ for(let i=0;i<30;i++){ const y=u*(6.5+rnd()*1.2); m2Crater(g,u,rnd()*w,y,u*(0.4+rnd()*0.7),P); } },
  pathDeco(g,w,u,rnd,P,G){ m2Rocks(g,w,u,rnd,G,[P.rockM,P.rockD]); },
  fore:["rgba(30,26,40,.95)","rgba(240,220,180,.25)"],
  build(u){ return m2BuildGround(this,u); } });

SKINS.splice(6,0,{id:"ringknight",name:"Ring Knight",fort:"6-F"});
SKIN_DRAW.ringknight=function(g,T,o,p){ const L2=skinLegs(g,T,p.sw,p.air,"#6a5aa0","#2a2050"); L2.back();
  /* Ringe in zwei Hälften: hinten vor dem Körper zeichnen, vorne danach – so verschwindet der hintere Teil wirklich */
  const ring=(y,rx,ry,rot,w,front)=>{ g.save(); g.translate(0,y); g.rotate(rot); g.strokeStyle=front?"#f0d890":"#b89a58"; g.lineWidth=w; g.beginPath(); g.ellipse(0,0,rx,ry,0,front?0:Math.PI,front?Math.PI:Math.PI*2); g.stroke(); g.restore(); };
  const hy=-T*0.88, hr=T*0.29, tilt=-0.3+Math.sin(p.at*2)*0.1;
  ring(-T*0.44,T*0.33,T*0.08,-0.2,T*0.05,false); ring(hy,hr*1.7,hr*0.42,tilt,T*0.06,false);
  const bg=g.createLinearGradient(0,-T*0.7,0,-T*0.2); bg.addColorStop(0,"#e8e0ff"); bg.addColorStop(1,"#8a7ac0"); g.fillStyle=bg; rr(g,-T*0.23,-T*0.68,T*0.46,T*0.44,T*0.12); g.fill();
  L2.front(); ring(-T*0.44,T*0.33,T*0.08,-0.2,T*0.05,true); skinArm(g,T,p.sw,p.air,p.still,"#c8c0e8","#2a2050");
  const hg=g.createRadialGradient(-hr*0.3,hy-hr*0.4,0,0,hy,hr); hg.addColorStop(0,"#f4f0ff"); hg.addColorStop(1,"#c2b6ea"); g.fillStyle=hg; g.beginPath(); g.arc(0,hy,hr,0,7); g.fill(); g.fillStyle="#2a2050"; rr(g,-hr*0.2,hy-hr*0.42,hr*1.1,hr*0.4,hr*0.15); g.fill();
  g.fillStyle=p.blink?"#2a2050":"#ffe36a"; g.fillRect(hr*0.05,hy-hr*0.29,hr*0.25,hr*0.12); g.fillRect(hr*0.45,hy-hr*0.29,hr*0.25,hr*0.12);
  ring(hy,hr*1.7,hr*0.42,tilt,T*0.06,true); };
