// ---------- Welt 8 · Kuiper Belt (Finale) ---------------------------
// Mechaniken: Dunkelheit (nur Plutos Licht und Lichtkristalle leuchten) · c Lichtkristall (berühren = entzünden)
//             y Schattenplattform (nur fest, solange Licht auf sie fällt)
// Boss: Void Shepherd – schwebt, wirft Leere-Kugeln; ein entzündeter Kristall blendet ihn, er stürzt ab und ist verwundbar.
WORLDS.push({name:"World 8 · Kuiper Belt", theme:"kuiper", ids:["8-1","8-2","8-3","8-4","8-5","8-6","8-F"]});
SOL_SOON.length=0;
THEMES.kuiper={name:"Kuiper Belt",dark:0.8,sky:["#03040e","#0c1436","#24306a"],h1:["#1a2040","#080a18","#6a7ab8"],h2:["#12182e","#05060e","#4a5a90"],neb:["rgba(120,140,255,.08)","rgba(180,120,255,.07)","rgba(120,255,240,.05)"],
  hills:"peaks",back:"pluto",gBody:["#3a3e58","#262a40"],gCrust:["#c8d0f0","#8a94c8"],gEdge:"rgba(200,210,255,.8)",snow:true,blk:["#a8b0d8","#5a6290","#1a1e3a"]};
THEMES.voidburg={name:"Void Gate",fort:true,dark:0.86,sky:["#030208","#0e0820","#24164a"],h1:["#1a1030","#06040e","#8a6ad8"],h2:["#120a24","#040208","#5a4a9a"],neb:["rgba(160,100,255,.10)","rgba(80,200,255,.06)","rgba(255,255,255,.03)"],
  hills:"blocks",back:"pluto",gBody:["#2e2848","#1c1830"],gCrust:["#b8a8f0","#7a6ac8"],gEdge:"rgba(200,180,255,.85)",blk:["#9a8ad0","#4e4290","#1a1438"]};
Object.assign(ENEMY_PAL,{kuiper:ENEMY_PAL.eis,voidburg:ENEMY_PAL.festung});
Object.assign(THEME_COL,{kuiper:["#d4dfe4","#3a4a50"],voidburg:["#bdd2db","#2f4047"]});

const LIGHT_P=4.4, LIGHT_C=5.5;
function litAt(x,y){ if((x-P.x)**2+(y-(P.y-0.7))**2<LIGHT_P*LIGHT_P) return true;
  for(const e of L.lanterns||[]) if(e.on&&(x-e.x)**2+(y-(e.y-0.6))**2<LIGHT_C*LIGHT_C) return true; return false; }
{ const prevDecode=mechDecode;
  mechDecode=function(ch,x,y){
    if(ch==="c"){ const e={k:"lantern",x:x+0.5,y:y+1,on:false}; ents.push(e); (L.lanterns||(L.lanterns=[])).push(e); return "."; }
    if(ch==="y"){ (L.shadows||(L.shadows=[])).push({x,y}); return "y"; }
    return prevDecode(ch,x,y); };
  SOLID.add("y");
  const prevInit=mechInit; mechInit=function(){ prevInit(); const th=THEMES[(playOpts&&playOpts.src&&playOpts.src.theme)||BG.theme]; L.dark=th&&th.dark||0; };
  const prevPre=mechPre; mechPre=function(){ prevPre(); if(!L||!L.shadows) return;
    for(const s of L.shadows){ const want=litAt(s.x+0.5,s.y+0.5)?"y":"~", cur=tch(s.x,s.y); if(cur!==want&&(cur==="y"||cur==="~")){
      if(want==="~"&&P.ground&&Math.floor(P.y+0.05)===s.y&&Math.abs(P.x-(s.x+0.5))<0.5+PW/2) continue; setTile(s.x,s.y,want); } } };
  const prevReset=mechReset; mechReset=function(){ prevReset(); if(L.shadows) for(const s of L.shadows) setTile(s.x,s.y,"y"); };
  const prevTile=drawMechTile; drawMechTile=function(c,x,y,sx,sy,t){ if(c!=="y"&&c!=="~") return prevTile(c,x,y,sx,sy,t); const T=TS;
    if(c==="y"){ const gr=cx.createLinearGradient(0,sy,0,sy+T); gr.addColorStop(0,"#ccd5fb"); gr.addColorStop(1,"#3454de"); cx.fillStyle=gr; rr(cx,sx+T*0.03,sy+T*0.03,T*0.94,T*0.94,T*0.18); cx.fill();
      cx.fillStyle="rgba(255,255,255,.55)"; cx.fillRect(sx+T*0.18,sy+T*0.12,T*0.5,T*0.08); cx.strokeStyle="rgba(13,40,157,.8)"; cx.lineWidth=T*0.04; cx.stroke(); }
    else { cx.strokeStyle=`rgba(149,167,246,${0.25+0.1*Math.sin(t*3+x)})`; cx.lineWidth=T*0.04; cx.setLineDash([T*0.12,T*0.12]); rr(cx,sx+T*0.08,sy+T*0.08,T*0.84,T*0.84,T*0.18); cx.stroke(); cx.setLineDash([]); }
    return true; };
  const prevUpd=updateMech; updateMech=function(e){ if(e.k!=="lantern") return prevUpd(e); if(e.off) return; if(e.arena) return updateArenaLantern(e);
    if(!e.on&&!P.dead&&Math.abs(P.x-e.x)<0.85&&P.y>e.y-2.2&&P.y-PH<e.y){ e.on=true; e.flash=1; SFX.coin(); sparkle(e.x,e.y-0.6,"#bff3ff",14); trauma=Math.min(1,trauma+0.15); if(typeof shepherdLantern==="function") shepherdLantern(e); }
    if(e.flash>0) e.flash=Math.max(0,e.flash-TICK*1.5); };
  const prevEnt=drawMechEnt; drawMechEnt=function(e,sx,sy,t,ox,oy){ if(e.k!=="lantern") return prevEnt(e,sx,sy,t,ox,oy); if(e.off) return; const T=TS, by=(e.y-oy)*TS; if(e.arena&&e.cd>0&&!e.on){ cx.strokeStyle="rgba(190,250,255,.7)"; cx.lineWidth=T*0.06; cx.beginPath(); cx.arc(sx,by-T*0.85,T*0.42,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-e.cd/7)); cx.stroke(); }
    cx.fillStyle="#2d396d"; rr(cx,sx-T*0.32,by-T*0.3,T*0.64,T*0.3,T*0.06); cx.fill(); cx.fillStyle="#4758a3"; cx.fillRect(sx-T*0.24,by-T*0.36,T*0.48,T*0.08);
    const cy2=by-T*0.85-(e.on?Math.sin(t*2)*T*0.06:0);
    if(e.on){ const gl=cx.createRadialGradient(sx,cy2,0,sx,cy2,T*(1.4+(e.flash||0))); gl.addColorStop(0,"rgba(190,250,255,.7)"); gl.addColorStop(1,"rgba(120,200,255,0)"); cx.fillStyle=gl; cx.beginPath(); cx.arc(sx,cy2,T*(1.4+(e.flash||0)),0,7); cx.fill(); }
    cx.fillStyle=e.on?"#e8feff":"#4359b7"; cx.beginPath(); cx.moveTo(sx,cy2-T*0.48); cx.lineTo(sx+T*0.24,cy2); cx.lineTo(sx,cy2+T*0.42); cx.lineTo(sx-T*0.24,cy2); cx.closePath(); cx.fill();
    cx.strokeStyle=e.on?"#7ff3ff":"#1e2d6c"; cx.lineWidth=T*0.05; cx.stroke(); }; }

// ---- Dunkelheit ----
let darkCv=null, darkCx=null;
{ const prevOver=drawMechOver; drawMechOver=function(ox,oy,t){ prevOver(ox,oy,t); if(!L||!(L.dark>0)) return;
    const W=Math.ceil(SW), H=Math.ceil(SH); if(!darkCv){ darkCv=document.createElement("canvas"); darkCx=darkCv.getContext("2d"); }
    if(darkCv.width!==W||darkCv.height!==H){ darkCv.width=W; darkCv.height=H; }
    const d=darkCx, T=TS; d.globalCompositeOperation="source-over"; d.clearRect(0,0,W,H); d.fillStyle=`rgba(2,2,12,${L.dark})`; d.fillRect(0,0,W,H);
    d.globalCompositeOperation="destination-out";
    const hole=(x,y,r,a=1)=>{ const X=(x-ox)*T, Y=(y-oy)*T, R=r*T; if(X<-R||X>W+R||Y<-R||Y>H+R) return; const g=d.createRadialGradient(X,Y,0,X,Y,R);
      g.addColorStop(0,`rgba(0,0,0,${a})`); g.addColorStop(0.6,`rgba(0,0,0,${a*0.92})`); g.addColorStop(1,"rgba(0,0,0,0)"); d.fillStyle=g; d.beginPath(); d.arc(X,Y,R,0,7); d.fill(); };
    const px=P.ox+(P.x-P.ox)*renderAlpha(), py=P.oy+(P.y-P.oy)*renderAlpha();
    hole(px,py-0.7,LIGHT_P*(1+0.03*Math.sin(t*5)));
    for(const e of ents){ switch(e.k){
      case "lantern": if(e.off) break; hole(e.x,e.y-0.85,e.on?LIGHT_C*(1+0.08*(e.flash||0)):(e.cd>0?0.7:1.4),e.on?1:(e.cd>0?0.35:0.7)); break;
      case "shard": hole(e.x,e.y,3.0,0.95); break;
      case "coin": case "star": hole(e.x,e.y,0.8,0.5); break;
      case "rocket": hole(e.x,e.y-1,2.2,0.8); break;
      case "check": hole(e.x,e.y-1,1.4,0.6); break;
      case "shot": case "goo": case "ember": hole(e.x,e.y,1.1,0.8); break;
      case "item": hole(e.x,e.y,1,0.7); break;
      case "enemy": if(e.st==="eclipse"&&e.type==="boss"){ hole(e.x+0.3*(e.dir<0?-1:1),e.y-4.6,2.6,0.8); break; } if(e.alive!==false&&!e.hidden) hole(e.x,e.y-(e.h||0.8)/2,e.type==="boss"?2.6:e.type==="bat"?1.5:0.9,e.type==="boss"?0.75:e.type==="bat"?0.8:0.45); break; } }
    if(MP.inGame) for(const q of MP.remotes.values()) if(q.vis&&isFinite(q.x)) hole(q.x,q.y-0.7,LIGHT_P*0.8,0.8);
    cx.drawImage(darkCv,0,0,SW,SH);
    { const X=(px-ox)*T, Y=(py-0.7-oy)*T, R=LIGHT_P*T; const g=cx.createRadialGradient(X,Y,R*0.55,X,Y,R); g.addColorStop(0,"rgba(150,220,255,0)"); g.addColorStop(0.8,"rgba(150,220,255,.07)"); g.addColorStop(1,"rgba(150,220,255,0)"); cx.fillStyle=g; cx.beginPath(); cx.arc(X,Y,R,0,7); cx.fill(); } }; }
function renderAlpha(){ return typeof RALPHA==="number"?RALPHA:1; }

// ---- Boss: Void Shepherd ----
// Finale: statt zu sterben verschluckt er alles Licht (eclipse, siehe 34-bosse-neu.js); vier Lichtsplitter einsammeln.
// Licht verbrennt ihn: Kristall entzünden, während er in dessen Schein ist. Phase 2: er löscht Kristalle und schickt Schatten. Phase 3: völlige Dunkelheit, ein wandernder Kristall.
const SHEP_HINTS=["Light a crystal while he's in its glow!","Phase 2: he snuffs crystals and sends shadows!","Phase 3: total darkness – follow the wandering crystal!"];
const SHEP_BURN=6.5;
{ const prevSetup=bossSetup; bossSetup=function(b){ prevSetup(b); if(bossW(b)!==8) return; b.w=1.8; b.h=2.3; const gY=b.sy??b.y; b.ax0=null; golemArena(b,Math.floor(gY-2));
    b.downY=gY; b.hy=gY-5.8; b.mid=(b.ax0+b.ax1)/2; b.half=(b.ax1-b.ax0)/2-2.5; b.x=b.mid; b.y=b.hy; b.tx=b.mid; b.st="hover"; b.t=0; b.swT=0; b.orbT=0; b.snT=0; b.wiT=0;
    b.phaseHp=[4,2]; b.phaseN=null; b.hintStart=false;
    if(typeof ents!=="undefined"){ b.shGot=-1; b.shIdx=-1; ents=ents.filter(o=>o.k!=="shard"&&!(o.k==="lantern"&&o.wander)&&!(o.type==="drone"&&o.boss)); if(L.lanterns) L.lanterns=L.lanterns.filter(o=>!o.wander);
      for(const l of L.lanterns||[]) if(l.x>b.ax0&&l.x<b.ax1){ l.arena=true; l.off=false; l.on=false; l.cd=0; l.flare=0; l.burned=false; }
      const th=THEMES[(playOpts&&playOpts.src&&playOpts.src.theme)||BG.theme]; L.dark=th&&th.dark||0; } };
  const prevVul=bossVulnerable; bossVulnerable=function(e){ return bossW(e)===8?!!e.lightHit:prevVul(e); };
  const prevHurt=bossHurtFx; bossHurtFx=function(e){ if(bossW(e)!==8) return prevHurt(e); trauma=Math.min(1,trauma+0.45); SFX.bossHurt(); e.st="burn"; e.t=0;
    for(let i=0;i<22;i++) parts.push({x:e.x+(Math.random()-.5)*2,y:e.y-1.2,vx:(Math.random()-.5)*7,vy:-2-Math.random()*5,t:0,life:0.8,c:i%2?"#ffffff":"#bff3ff",r:0.1,g:10}); }; }
function shepherdLantern(lt){ /* Schaden prüft updateShepherd */ }
function updateArenaLantern(e){ const b=L.boss, ph=b&&b.alive?bossPhase(b):1;
  if(e.wander&&b){ e.x+=(e.dir||1)*1.3*TICK; if(e.x<b.ax0+2.5) e.dir=1; if(e.x>b.ax1-2.5) e.dir=-1; }
  if(e.flare>0){ e.flare-=TICK; e.on=true; if(e.flare<=0){ e.on=false; e.flare=0; e.cd=[0,6,7,4][ph]; } }
  else if(e.cd>0){ e.cd-=TICK; e.on=false; }
  else if(!P.dead&&Math.abs(P.x-e.x)<0.9&&P.y>e.y-2.2&&P.y-PH<e.y){ e.flare=3.5; e.on=true; e.flash=1; e.burned=false; SFX.coin(); sparkle(e.x,e.y-0.6,"#bff3ff",18); trauma=Math.min(1,trauma+0.15); }
  if(e.flash>0) e.flash=Math.max(0,e.flash-TICK*1.5); }
function shepherdLightDist(l,e){ return Math.hypot(l.x-e.x,(l.y-0.85)-(e.y-1.15)); }
function updateShepherd(e,tg,face){ const ph=bossPhase(e), at=levelTime, gY=e.downY;
  if(bossPhaseCheck(e,SHEP_HINTS)){ if(ph===2){ e.wiT=0; } if(ph===3){ L.dark=0.97; for(const l of L.lanterns||[]) if(l.arena){ l.off=true; l.on=false; sparkle(l.x,l.y-0.8,"#6a5aa0",10); }
      const w={k:"lantern",arena:true,wander:true,x:e.mid,y:gY,dir:1,on:false,cd:2,flare:0}; ents.push(w); (L.lanterns||(L.lanterns=[])).push(w); } }
  // Licht verbrennt ihn
  if(e.st!=="eclipse"&&e.st!=="burn"&&e.binv<=0&&!mpIsBossFollower()) for(const l of L.lanterns||[]) if(l.arena&&!l.off&&l.flare>0&&!l.burned&&shepherdLightDist(l,e)<SHEP_BURN){ l.burned=true; e.lightHit=true; hitBoss(e,1); e.lightHit=false; break; }
  const lit=(L.lanterns||[]).find(l=>l.arena&&!l.off&&l.flare>0&&shepherdLightDist(l,e)<SHEP_BURN+2.5);
  /* wer lange am selben Fleck steht, wird beim nächsten Sturzflug genau getroffen */ if(Math.abs(tg.x-(e.cX??1e9))>1.2){ e.cX=tg.x; e.cT=0; } else e.cT+=TICK;
  e.orbT+=TICK; e.swT+=TICK; e.snT+=TICK; e.wiT+=TICK;
  switch(e.st){
    case "hover": { if(e.t>3||Math.abs(e.x-e.tx)<0.3){ e.t=0; e.tx=e.mid+(Math.random()*2-1)*e.half; }
      if(lit) e.tx=clamp(e.x+(e.x<lit.x?-8:8),e.mid-e.half,e.mid+e.half);
      const sp=[0,2.0,2.6,3.2][ph]; e.vx=clamp((e.tx-e.x)*1.5,-sp,sp); e.x+=e.vx*TICK; e.y=e.hy+Math.sin(at*2.2)*0.35; e.dir=face;
      if(e.orbT>[0,1.7,1.3,1.0][ph]&&e.seen){ e.orbT=0; SFX.spit(); const n=ph; for(let i=0;i<n;i++){ const T2=0.95+i*0.2, hx=e.x, hy=e.y-1.2, ax=tg.x+(n===2?i*2.2*(e.gs=i?e.gs:-(e.gs||1)):(i-(n-1)/2)*1.8); /* eine Kugel zielt immer auf dich */ ents.push({k:"goo",x:hx,y:hy,vx:(ax-hx)/T2,vy:((tg.y-0.4-hy)-0.5*28*T2*T2)/T2,ox:hx,oy:hy}); } }
      if(e.swT>[0,6,5,4.2][ph]&&e.seen){ e.swT=0; e.st="swoop"; e.t=0; e.sx0=e.x; e.sx1=e.cT>4?2*tg.x-e.x:clamp(tg.x+(tg.x>e.x?4:-4),e.mid-e.half-1,e.mid+e.half+1); if(e.sx1<e.ax0+1||e.sx1>e.ax1-1) e.sx1=clamp(e.sx1,e.ax0+1,e.ax1-1); SFX.bossRoar(); }
      if(ph>=2&&e.snT>8&&e.seen){ e.snT=0; const c=(L.lanterns||[]).filter(l=>l.arena&&!l.off&&!l.wander&&l.flare<=0&&l.cd<=0).sort((a,b)=>Math.abs(a.x-e.x)-Math.abs(b.x-e.x))[0];
        if(c){ c.cd=6; e.st="snuff"; e.t=0; e.snL=c; } }
      if(ph>=2&&e.wiT>10&&!(MP.inGame&&!MP.host)&&ents.filter(o=>o.type==="drone"&&o.alive&&o.boss).length<2){ e.wiT=0; const d=mkEnemy("drone",Math.floor(e.x),Math.floor(e.y-1)); d.sx=d.x; d.sy=d.y; d.boss=true; d.shadow=true;
        if(MP.inGame){ d.eid=10000+(MP.droneN=(MP.droneN|0)+1); MP.enemyById&&MP.enemyById.set(d.eid,d); } ents.push(d); sparkle(d.x,d.y,"#6a5aa0",10); }
      break; }
    case "swoop": { const T1=1.5, k=Math.min(1,e.t/T1); e.x=e.sx0+(e.sx1-e.sx0)*k; e.y=e.hy+(gY-1.0-e.hy)*Math.sin(k*Math.PI); e.dir=e.sx1>e.sx0?1:-1; if(k>=1){ e.st="hover"; e.t=0; e.tx=e.x; } break; }
    case "snuff": { e.x+=Math.sin(e.t*30)*0.02; if(e.t>0.5&&e.snL){ const l=e.snL; e.snL=null; for(let i=0;i<12;i++) parts.push({x:l.x,y:l.y-0.85,vx:(Math.random()-.5)*4,vy:-Math.random()*3,t:0,life:0.8,c:"#3a2a70",r:0.12}); SFX.crack(); }
      if(e.t>0.9){ e.st="hover"; e.t=0; } break; }
    case "burn": e.x+=Math.sin(e.t*50)*0.03; if(e.t>1.2){ e.st="hover"; e.t=0; e.tx=e.x+(Math.random()<0.5?-6:6); } break;
    case "eclipse": eclipseUpdate(e,tg); break;
    default: e.st="hover"; e.t=0;
  }
  bossContact(e); }
function shepherdContact(e){ if(e.st==="eclipse"){ eclipseContact(e); return; } if(P.dead) return; const over=Math.abs(P.x-e.x)<(PW+e.w)/2-0.1&&P.y>e.y-e.h+0.1&&P.y-PH<e.y-0.05;
  if(P.vy>0&&Math.abs(P.x-e.x)<(PW+e.w)/2&&P.y>e.y-e.h-0.1&&P.oy<=e.y-e.h+0.45){ P.vy=-V_JUMP*0.8; P.airJumps=1; P.y=e.y-e.h; SFX.bump(); sparkle(P.x,P.y,"#6a5aa0",4); return; }
  if(over&&!(P.nova>0)) hurt(); }
function drawShepherd(g,e,T){ const at=tick/60, ph2=bossPhase(e)>=2, dz=e.st==="burn", bl=e.st==="swoop"||e.st==="snuff"; if(dz) g.globalAlpha=0.6+0.4*Math.sin(at*40);
  // Mantel
  const sway=dz?0:Math.sin(at*2)*T*0.08; const cg=g.createLinearGradient(0,-T*2.3,0,0); cg.addColorStop(0,"#3a2a70"); cg.addColorStop(1,"#0a0618"); g.fillStyle=cg;
  g.beginPath(); g.moveTo(-T*0.45,-T*1.85); g.quadraticCurveTo(-T*1.0,-T*0.8,-T*0.95+sway,0); for(let i=0;i<=6;i++){ const x=-T*0.95+i*T*0.317+sway; g.lineTo(x,(i%2?-T*0.18:0)+(dz?0:Math.sin(at*4+i)*T*0.05)); } g.quadraticCurveTo(T*1.0,-T*0.8,T*0.45,-T*1.85); g.closePath(); g.fill();
  g.fillStyle="rgba(200,220,255,.8)"; for(let i=0;i<9;i++){ const x=(hash(i,3)-0.5)*T*1.4, y=-T*(0.2+hash(i,7)*1.4); g.globalAlpha=0.4+0.6*Math.abs(Math.sin(at*2+i)); g.fillRect(x,y,T*0.05,T*0.05); } g.globalAlpha=1;
  // Kapuze
  g.fillStyle="#1e1440"; g.beginPath(); g.arc(0,-T*1.85,T*0.55,Math.PI*0.9,Math.PI*2.1); g.quadraticCurveTo(T*0.5,-T*1.4,0,-T*1.3); g.quadraticCurveTo(-T*0.5,-T*1.4,-T*0.53,-T*1.75); g.fill();
  g.fillStyle="#000"; g.beginPath(); g.ellipse(0,-T*1.68,T*0.34,T*0.3,0,0,7); g.fill();
  const ec=bl?"#ffffff":ph2?"#ff6ad8":"#7ff3ff";
  if(dz){ g.strokeStyle="#ffffff"; g.lineWidth=T*0.05; for(const x of [-0.13,0.13]){ g.beginPath(); g.moveTo((x-0.07)*T,-T*1.75); g.lineTo((x+0.07)*T,-T*1.63); g.moveTo((x+0.07)*T,-T*1.75); g.lineTo((x-0.07)*T,-T*1.63); g.stroke(); } }
  else { g.save(); g.shadowColor=ec; g.shadowBlur=T*0.35; g.fillStyle=ec; const dx=(e.dir>0?T*0.04:-T*0.04); g.beginPath(); g.ellipse(-T*0.13+dx,-T*1.69,T*0.06,bl?T*0.02:T*0.08,0,0,7); g.ellipse(T*0.13+dx,-T*1.69,T*0.06,bl?T*0.02:T*0.08,0,0,7); g.fill(); g.restore(); }
  // Hirtenstab mit Laterne
  const sx=T*0.85*(e.dir>0?1:-1); g.strokeStyle="#8a7ac8"; g.lineWidth=T*0.08; g.beginPath(); g.moveTo(sx,-T*0.1); g.lineTo(sx,-T*2.2); g.arc(sx-T*0.22*(e.dir>0?-1:1),-T*2.2,T*0.22,e.dir>0?Math.PI:0,e.dir>0?Math.PI*2:-Math.PI,e.dir<0); g.stroke();
  const lx=sx+T*0.44*(e.dir>0?1:-1), ly=-T*1.95; g.fillStyle=dz?"#3a3060":ec; g.save(); if(!dz){ g.shadowColor=ec; g.shadowBlur=T*0.5; } g.beginPath(); g.arc(lx,ly,T*0.13,0,7); g.fill(); g.restore();
  if(dz){ g.fillStyle="#fff"; g.font=`900 ${T*0.5}px Pluto,system-ui`; g.textAlign="center"; g.fillText("!",0,-T*2.6-Math.abs(Math.sin(at*6))*T*0.15); g.textAlign="left"; } g.globalAlpha=1; }
function drawPlutoHome(x,y,R){ const g=cx; g.save(); const gr=g.createRadialGradient(x-R*0.4,y-R*0.4,R*0.1,x,y,R); gr.addColorStop(0,"#f4e6d8"); gr.addColorStop(0.6,"#c8a890"); gr.addColorStop(1,"#5a4040");
  g.fillStyle=gr; g.beginPath(); g.arc(x,y,R,0,7); g.fill(); g.fillStyle="rgba(255,250,240,.7)"; g.beginPath(); g.moveTo(x-R*0.1,y+R*0.05); g.bezierCurveTo(x+R*0.2,y-R*0.35,x+R*0.75,y-R*0.1,x+R*0.35,y+R*0.45); g.bezierCurveTo(x+R*0.2,y+R*0.6,x-R*0.15,y+R*0.4,x-R*0.1,y+R*0.05); g.fill();
  g.fillStyle="#d8cfc0"; g.beginPath(); g.arc(x-R*1.9,y+R*0.6,R*0.28,0,7); g.fill(); g.restore(); }

// ---- 2D-Karte ----
const M2_P8={ sky:[[0,"#000003"],[0.5,"#05071a"],[0.8,"#121a38"],[1,"#2a3060"]], nebula:[[0.6,0.2,0.5,"rgba(160,120,255,.10)"]],
  rockL:"#c8d0f0", rockM:"#7a84b8", rockD:"#3a4270", topL:"#eef2ff", topM:"#c8d0f0", topD:"#8a94c8", topEdge:"rgba(220,230,255,.85)", icy:true,
  ground:[[0,"#5a6290"],[0.5,"#3a4068"],[1,"#141830"]], rimL:"#c8d0f0", craterM:"#4a5280", craterD:"#2a3058", acc:"#bff3ff", beam:"170,240,255",
  wallL:"#c8c0f0", wallM:"#8a7ac8", wallD:"#4a3a8a", roofL:"#6a5ad0", roofM:"#3e2e90", roofD:"#1e1450", roofE:"#100a30", glow:"#bff3ff", winL:"#e8feff", winD:"rgba(170,240,255,.7)", bars:"#bff3ff", flag:"#a88aff",
  castle:{roof:"crystal",emblem:"star",ban:["#3e2e90","#100a30","#bff3ff"],orb:["#ffffff","#bff3ff","#6a5ad0"],gateBg:"#05030e"} };
M2_WORLDS.push({ P:M2_P8, worldW:54, groundY:7.5, seed:140, nodes:M2_NODES,
  far:{base:4.9,amp:2.2,cols:["#2a3058","#0c0e20","rgba(0,0,8,.5)"],lit:"rgba(200,210,255,.35)",haze:"rgba(60,70,130,.45)"},
  mid:{base:5.6,amp:1.4,cols:["#3a4270","#161a34","rgba(0,0,8,.4)"],lit:"rgba(220,230,255,.4)",haze:"rgba(70,80,140,.45)"},
  mesa:{cols:["#a8b0d8","#5a6290","#2a3058"],top:"rgba(230,240,255,.85)",haze:"rgba(70,80,140,.45)"},
  plain:[[0,"#4a5280"],[0.35,"#2e3460"],[1,"#0e1028"]],
  skyDeco(g,W,H,u){ const cxp=W*0.72, cyp=H*0.24, r=H*0.12; const gr=g.createRadialGradient(cxp-r*0.4,cyp-r*0.4,r*0.1,cxp,cyp,r); gr.addColorStop(0,"#f4e6d8"); gr.addColorStop(0.6,"#c8a890"); gr.addColorStop(1,"#6a5048");
    g.fillStyle=gr; g.beginPath(); g.arc(cxp,cyp,r,0,7); g.fill(); g.fillStyle="rgba(255,250,240,.75)"; g.beginPath(); g.moveTo(cxp-r*0.1,cyp+r*0.05); g.bezierCurveTo(cxp+r*0.2,cyp-r*0.35,cxp+r*0.75,cyp-r*0.1,cxp+r*0.35,cyp+r*0.45); g.bezierCurveTo(cxp+r*0.2,cyp+r*0.6,cxp-r*0.15,cyp+r*0.4,cxp-r*0.1,cyp+r*0.05); g.fill();
    g.fillStyle="#d8cfc0"; g.beginPath(); g.arc(cxp-r*1.9,cyp+r*0.6,r*0.28,0,7); g.fill(); },
  plainDeco(g,w,u,rnd,P){ for(let i=0;i<26;i++){ const y=u*(6.5+rnd()*1.2); m2Crater(g,u,rnd()*w,y,u*(0.3+rnd()*0.6),P); }
    for(let i=0;i<10;i++){ const x=rnd()*w, y=u*(6.6+rnd()*1.1), s=u*(0.12+rnd()*0.12); g.fillStyle="#bff3ff"; g.globalAlpha=0.8; g.beginPath(); g.moveTo(x,y-s*2); g.lineTo(x+s,y); g.lineTo(x,y+s*0.5); g.lineTo(x-s,y); g.closePath(); g.fill(); g.globalAlpha=1; } },
  pathDeco(g,w,u,rnd,P,G){ m2Rocks(g,w,u,rnd,G,[P.rockM,P.rockD]); },
  fore:["rgba(2,2,10,.96)","rgba(190,240,255,.25)"],
  build(u){ return m2BuildGround(this,u); } });

SKINS.splice(8,0,{id:"voidwalker",name:"Void Walker",fort:"8-F"});
SKIN_DRAW.voidwalker=function(g,T,o,p){ /* Kapuzenmantel mit Akkretionsring */ const at=p.at||0, sw=p.air?0.16:(p.sw*p.sw*1.8)*0.06, wv=i=>Math.sin(at*4+i*1.3)*T*0.02, hy=-T*0.86;
  /* Ring hinter dem Kopf */ const gl=g.createRadialGradient(0,hy,T*0.2,0,hy,T*0.56); gl.addColorStop(0,"rgba(150,100,255,.5)"); gl.addColorStop(1,"rgba(150,100,255,0)"); g.fillStyle=gl; g.beginPath(); g.arc(0,hy,T*0.56,0,7); g.fill();
  g.lineCap="round"; for(const [a,c] of [[0,"#ff8af0"],[2.1,"#8ff0ff"],[4.2,"#b89aff"]]){ g.strokeStyle=c; g.lineWidth=T*0.035; g.beginPath(); g.arc(-T*0.02,hy,T*0.43,a+at*1.4,a+at*1.4+1.5); g.stroke(); } g.lineCap="butt";
  /* Füße */ g.fillStyle="#8ff0ff"; for(const s of [-1,1]){ rr(g,s*T*0.1-T*0.09+(p.air?0:s*p.sw*T*0.14),-T*0.09,T*0.18,T*0.09,T*0.04); g.fill(); }
  /* Mantel mit zackigem Saum */ const bg=g.createLinearGradient(0,-T*0.75,0,-T*0.04); bg.addColorStop(0,"#6a50c8"); bg.addColorStop(0.6,"#36247a"); bg.addColorStop(1,"#1c1150"); g.fillStyle=bg; g.beginPath(); g.moveTo(-T*0.17,-T*0.72); g.lineTo(-T*0.36,-T*0.6); g.lineTo(-T*0.29,-T*0.5);
  const x0=-T*(0.34+sw), x1=T*0.29, n=6; g.lineTo(x0,-T*0.1); for(let i=0;i<=n;i++) g.lineTo(x0+(x1-x0)*i/n,(i%2?-T*0.17:-T*0.045)+wv(i)); g.lineTo(T*0.25,-T*0.5); g.lineTo(T*0.33,-T*0.6); g.lineTo(T*0.17,-T*0.72); g.closePath(); g.fill();
  for(const [x,y,i] of [[-0.16,-0.42,0],[0.02,-0.27,1],[0.16,-0.4,2],[-0.2,-0.24,3],[0.06,-0.5,4]]){ g.fillStyle=`rgba(214,240,255,${(0.5+0.45*Math.sin(at*3+i*2)).toFixed(2)})`; starPath(g,x*T,y*T,T*0.035,T*0.012,4,0); g.fill(); }
  skinArm(g,T,p.sw,p.air,p.still,"#6a50c8","#8ff0ff");
  /* Kapuze, Spitze nach hinten */ const hg=g.createLinearGradient(-T*0.2,-T*1.3,T*0.2,-T*0.6); hg.addColorStop(0,"#8a6cf0"); hg.addColorStop(1,"#3f2b90"); g.fillStyle=hg; g.beginPath(); g.moveTo(T*0.27,-T*0.66); g.quadraticCurveTo(T*0.38,-T*1.02,T*0.1,-T*1.14); g.quadraticCurveTo(-T*0.1,-T*1.2,-T*0.4,-T*1.3+wv(2)); g.quadraticCurveTo(-T*0.27,-T*1.12,-T*0.31,-T*0.9); g.quadraticCurveTo(-T*0.33,-T*0.72,-T*0.2,-T*0.62); g.closePath(); g.fill();
  g.fillStyle="#0a0520"; g.beginPath(); g.ellipse(T*0.08,-T*0.84,T*0.205,T*0.215,0.1,0,7); g.fill();
  if(!p.blink) for(const [x,r] of [[0.0,0.32],[0.17,-0.32]]){ { const eg=g.createRadialGradient(x*T,-T*0.84,0,x*T,-T*0.84,T*0.11); eg.addColorStop(0,"rgba(127,243,255,.5)"); eg.addColorStop(1,"rgba(127,243,255,0)"); g.fillStyle=eg; g.beginPath(); g.arc(x*T,-T*0.84,T*0.11,0,7); g.fill(); } g.fillStyle="#a8f7ff"; g.save(); g.translate(x*T,-T*0.84); g.rotate(r); g.beginPath(); g.moveTo(-T*0.06,-T*0.02); g.lineTo(T*0.06,-T*0.02); g.quadraticCurveTo(T*0.03,T*0.045,-T*0.035,T*0.035); g.closePath(); g.fill(); g.restore(); } };
