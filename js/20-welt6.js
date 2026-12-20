// ---------- Welt 6 · Ring World (Saturn) --------------------------
// Mechaniken: r Ringkreisel (4 Eisbrocken kreisen um einen Mittelpunkt) · m Mondfels-Trampolin
// Boss: Ring Warden – kreist auf einer Ringbahn über der Arena, wirft Ringscheiben, landet zum Aufladen (dann verwundbar).
WORLDS.push({name:"World 6 · Ring World", theme:"ringe", ids:["6-1","6-2","6-3","6-4","6-5","6-6","6-F"]});
SOL_SOON.length=0; SOL_SOON.push({name:"Ice Giant",theme:"soon"});
THEMES.ringe={name:"Ring World",sky:["#05040c","#1a1630","#4a3a5a"],h1:["#6a5a7a","#2a2238","#e8d8b0"],h2:["#4a3e5c","#1a1428","#c8b890"],neb:["rgba(255,230,180,.10)","rgba(160,150,255,.10)","rgba(255,200,160,.08)"],
  hills:"round",back:"saturn",gBody:["#a89a88","#847666"],gCrust:["#f4ecd8","#d8ccb0"],gEdge:"rgba(255,248,230,.95)",blk:["#e8e0d0","#a89880","#5a4a3a"]};
THEMES.ringburg={name:"Ring Fortress",fort:true,sky:["#04040a","#141428","#2e2a48"],h1:["#3a3858","#1a1830","#c8c0e8"],h2:["#2a2848","#10101e","#8a84b8"],neb:["rgba(255,230,180,.08)","rgba(140,160,255,.10)","rgba(255,255,255,.05)"],
  hills:"blocks",back:"saturn",gBody:["#6a6680","#4a465e"],gCrust:["#f0ead8","#c8c0a8"],gEdge:"rgba(255,240,200,.95)",blk:["#d8d0c0","#8a8270","#3a3428"]};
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
    const gr=cx.createLinearGradient(0,sy,0,sy+T); gr.addColorStop(0,"#d8d0f0"); gr.addColorStop(1,"#8a82b0"); cx.fillStyle=gr; rr(cx,sx+T*0.04,sy+T*0.2,T*0.92,T*0.8,T*0.2); cx.fill();
    cx.fillStyle="#b0a8d8"; for(const [dx,dy,r] of [[0.3,0.55,0.1],[0.7,0.7,0.08],[0.55,0.4,0.06]]){ cx.beginPath(); cx.arc(sx+dx*T,sy+dy*T,r*T,0,7); cx.fill(); }
    cx.fillStyle="#ff7ae0"; rr(cx,sx+T*0.15,sy+T*0.05,T*0.7,T*0.18,T*0.09); cx.fill(); cx.fillStyle="rgba(255,255,255,.7)"; cx.fillRect(sx+T*0.25,sy+T*0.08,T*0.3,T*0.05); return true; };
  const prevUnder=drawMechUnder; drawMechUnder=function(ox,oy,t){ prevUnder(ox,oy,t); if(!L.orbits) return; cx.strokeStyle="rgba(230,220,255,.18)"; cx.lineWidth=TS*0.05; cx.setLineDash([TS*0.2,TS*0.25]);
    for(const o of L.orbits){ const sx=(o.x-ox)*TS, sy=(o.y-oy)*TS; if(sx<-TS*5||sx>SW+TS*5) continue; cx.beginPath(); cx.arc(sx,sy,o.r*TS,0,7); cx.stroke(); } cx.setLineDash([]); };
}
{ const prevDP=drawPlatform; drawPlatform=function(sx,sy,w,type,t){ if(type!=="o") return prevDP(sx,sy,w,type,t); const T=TS;
    const gr=cx.createLinearGradient(0,sy,0,sy+T*0.55); gr.addColorStop(0,"#f4f0ff"); gr.addColorStop(1,"#9a94c0"); cx.fillStyle=gr; cx.beginPath(); cx.moveTo(sx+T*0.1,sy); cx.lineTo(sx+w*T-T*0.1,sy); cx.lineTo(sx+w*T-T*0.4,sy+T*0.5); cx.lineTo(sx+T*0.3,sy+T*0.55); cx.closePath(); cx.fill();
    cx.strokeStyle="rgba(90,80,140,.7)"; cx.lineWidth=T*0.04; cx.stroke(); cx.fillStyle="rgba(255,255,255,.8)"; cx.fillRect(sx+T*0.3,sy+T*0.06,T*0.8,T*0.06); }; }

// ---- Boss: Ring Warden ----
{ const prevSetup=bossSetup; bossSetup=function(b){ prevSetup(b); if(bossW(b)!==6) return; b.w=1.8; b.h=2.0; const gY=b.sy??b.y; b.ax0=null; golemArena(b,Math.floor(gY-2));
    b.ocx=(b.ax0+b.ax1)/2; b.ocy=gY-5.6; b.orx=(b.ax1-b.ax0)/2-3; b.ory=2.4; b.downY=gY; b.oa=-Math.PI/2; b.x=b.ocx; b.y=b.oy=b.ocy; b.st="orbit"; b.t=0; b.throws=0; };
  const prevVul=bossVulnerable; bossVulnerable=function(e){ return bossW(e)===6?e.st==="dazed":prevVul(e); };
  const prevHurt=bossHurtFx; bossHurtFx=function(e){ if(bossW(e)!==6) return prevHurt(e); trauma=Math.min(1,trauma+0.4); SFX.bossHurt(); e.st="rise"; e.t=0;
    for(let i=0;i<14;i++) parts.push({x:e.x+(Math.random()-.5)*2,y:e.y-1.2,vx:(Math.random()-.5)*7,vy:-2-Math.random()*5,t:0,life:0.6,c:i%2?"#ffe08a":"#e8e0ff",r:0.1,g:16}); }; }
function updateWarden(e,tg,face){ const ph2=ph2Of(e);
  switch(e.st){
    case "orbit": e.oa+=(ph2?0.75:0.5)*TICK; const nx=e.ocx+Math.cos(e.oa)*e.orx, ny=e.ocy+Math.sin(e.oa)*e.ory; e.vx=(nx-e.x)/TICK; e.x=nx; e.y=ny; e.dir=face;
      if(e.t>(ph2?1.2:1.7)){ e.t=0; e.throws++; SFX.spit(); const n=ph2?2:1; for(let i=0;i<n;i++){ const T2=0.9+i*0.25, hx=e.x, hy=e.y-1.0; ents.push({k:"goo",x:hx,y:hy,vx:(tg.x-hx)/T2,vy:((tg.y-0.4-hy)-0.5*28*T2*T2)/T2,ox:hx,oy:hy}); }
        if(e.throws>=(ph2?4:3)){ e.throws=0; e.st="land"; e.t=0; e.lx=clamp(tg.x,e.ax0+2,e.ax1-2); e.sy0=e.y; e.sx0=e.x; SFX.bossRoar(); } } break;
    case "land": { const k=Math.min(1,e.t/0.8); e.x=e.sx0+(e.lx-e.sx0)*k; e.y=e.sy0+(e.downY-e.sy0)*k*k; if(k>=1){ e.st="dazed"; e.t=0; trauma=Math.min(1,trauma+0.5); SFX.slam(); dust(e.x,e.y,10);
        for(const d of [-1,1]) ents.push({k:"wave",x:e.x+d*1.2,y:e.y,dir:d,life:2.2,ox:e.x+d*1.2,oy:e.y}); } break; }
    case "dazed": e.y=e.downY; if(e.t>(ph2?2.1:2.8)){ e.st="rise"; e.t=0; } break;
    case "rise": { const k=Math.min(1,e.t/1.0), tx=e.ocx+Math.cos(e.oa)*e.orx, ty=e.ocy+Math.sin(e.oa)*e.ory; e.x+=(tx-e.x)*0.08; e.y=e.downY+(ty-e.downY)*(1-(1-k)*(1-k)); if(k>=1){ e.st="orbit"; e.t=0; } break; }
    default: e.st="orbit"; e.t=0;
  }
  bossContact(e); }
function wardenContact(e){ if(P.dead) return; const over=Math.abs(P.x-e.x)<(PW+e.w)/2-0.1&&P.y>e.y-e.h+0.1&&P.y-PH<e.y-0.05;
  if(e.st==="dazed"&&P.vy>0&&Math.abs(P.x-e.x)<(PW+e.w)/2&&P.y>e.y-e.h-0.1&&P.oy<=e.y-e.h+0.45&&e.binv<=0){ P.vy=-V_JUMP*0.85; P.airJumps=1; P.y=e.y-e.h; P.sqT=0.88; hitBoss(e,1); return; }
  if(over&&e.st!=="dazed"&&!(P.nova>0)) hurt(); }
function drawWarden(g,e,T){ const at=tick/60, ph2=ph2Of(e), dz=e.st==="dazed";
  // Ring um den Körper
  g.save(); g.translate(0,-T*1.0); g.rotate(dz?0:Math.sin(at*2)*0.15); g.strokeStyle=ph2?"#ff9a6a":"#f0d890"; g.lineWidth=T*0.14; g.beginPath(); g.ellipse(0,0,T*1.25,T*0.32,0,Math.PI,0); g.stroke(); g.restore();
  const bg=g.createLinearGradient(0,-T*2,0,0); bg.addColorStop(0,"#e8e0ff"); bg.addColorStop(1,"#6a5aa0"); g.fillStyle=bg; g.beginPath(); g.moveTo(-T*0.6,0); g.lineTo(-T*0.75,-T*1.3); g.quadraticCurveTo(0,-T*2.25,T*0.75,-T*1.3); g.lineTo(T*0.6,0); g.closePath(); g.fill();
  g.strokeStyle="#2a2050"; g.lineWidth=T*0.05; g.stroke();
  g.fillStyle="#2a2050"; rr(g,-T*0.45,-T*1.55,T*0.9,T*0.3,T*0.12); g.fill();
  const ec=dz?"#ffffff":ph2?"#ff7a5a":"#ffe36a"; if(dz){ g.strokeStyle=ec; g.lineWidth=T*0.05; for(const x of [-0.2,0.2]){ g.beginPath(); g.moveTo((x-0.08)*T,-T*1.45); g.lineTo((x+0.08)*T,-T*1.35); g.moveTo((x+0.08)*T,-T*1.45); g.lineTo((x-0.08)*T,-T*1.35); g.stroke(); } }
  else { g.save(); g.shadowColor=ec; g.shadowBlur=T*0.3; g.fillStyle=ec; g.fillRect(-T*0.3+(e.dir>0?T*0.06:0),-T*1.46,T*0.18,T*0.1); g.fillRect(T*0.12+(e.dir>0?T*0.06:0),-T*1.46,T*0.18,T*0.1); g.restore(); }
  g.save(); g.translate(0,-T*1.0); g.rotate(dz?0:Math.sin(at*2)*0.15); g.strokeStyle=ph2?"#ff9a6a":"#f0d890"; g.lineWidth=T*0.14; g.beginPath(); g.ellipse(0,0,T*1.25,T*0.32,0,0,Math.PI); g.stroke(); g.restore();
  if(dz){ g.fillStyle="#fff"; g.font=`900 ${T*0.5}px system-ui`; g.textAlign="center"; g.fillText("!",0,-T*2.4-Math.abs(Math.sin(at*6))*T*0.15); g.textAlign="left"; } }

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
  const bg=g.createLinearGradient(0,-T*0.7,0,-T*0.2); bg.addColorStop(0,"#e8e0ff"); bg.addColorStop(1,"#8a7ac0"); g.fillStyle=bg; rr(g,-T*0.23,-T*0.68,T*0.46,T*0.44,T*0.12); g.fill();
  g.strokeStyle="#f0d890"; g.lineWidth=T*0.05; g.beginPath(); g.ellipse(0,-T*0.46,T*0.32,T*0.08,-0.2,0,7); g.stroke();
  L2.front(); skinArm(g,T,p.sw,p.air,p.still,"#c8c0e8","#2a2050");
  const hy=-T*0.88, hr=T*0.29; g.fillStyle="#d8d0f0"; g.beginPath(); g.arc(0,hy,hr,0,7); g.fill(); g.fillStyle="#2a2050"; rr(g,-hr*0.2,hy-hr*0.25,hr*1.1,hr*0.4,hr*0.15); g.fill();
  g.fillStyle=p.blink?"#2a2050":"#ffe36a"; g.fillRect(hr*0.05,hy-hr*0.12,hr*0.25,hr*0.12); g.fillRect(hr*0.45,hy-hr*0.12,hr*0.25,hr*0.12);
  g.save(); g.translate(0,hy); g.rotate(-0.3+Math.sin(p.at*2)*0.1); g.strokeStyle="#f0d890"; g.lineWidth=T*0.06; g.beginPath(); g.ellipse(0,0,hr*1.7,hr*0.4,0,0,7); g.stroke(); g.restore(); };
