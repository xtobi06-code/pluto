// ---------- Arenen und Bosse der Welten 3 und 4 ------------------
// Welt 1: Glutfelder · Welt 2: Eissäulen · Welt 3: Magmawurm im Lavasee · Welt 4: Mutterschiff mit Schildgeneratoren

const SFX2={
  laserWarn:()=>tone(880,0.12,"square",660,0.025),
  laser:()=>{ tone(1200,0.35,"sawtooth",300,0.05); noiseBurst(0.25,2000,800,0.08); },
  beam:()=>tone(160,0.9,"sine",320,0.06),
  zap:()=>{ tone(1500,0.1,"square",400,0.05); tone(700,0.2,"triangle",200,0.06,0.05); },
  bubble:()=>tone(120,0.12,"sine",260,0.06),
};
const BOSS_SPK=["#ffd45a","#dff6ff","#ffb347","#ff7ae0","#fff6a0","#ffe08a","#bfe8ff","#c8a8ff","#ff8ad0","#ffc87a","#8ff0ff","#ffc4ff"];
/* Zielfehler in Feldern: vordere Welten schießen daneben, ab Welt 7 sitzt jeder Schuss; spätere Phasen genauer */
const aimErr=e=>(Math.random()-0.5)*2*[1.3,1.4,1.5,1.5,0.7,0.4,0,0][(bossW(e)||1)-1]*[1,1,0.8,0.6][Math.min(3,bossPhase(e))];
const ph2Of=e=>e.hp<=(e.maxHp||3)/2+1e-6;

// ---- Aufbau beim Levelstart ----
function arenaSetup(){
  L.hotT=0; L.pillars=[];
  for(let y=0;y<L.H;y++) for(let x=0;x<L.W;x++) if(tch(x,y)==="X") L.pillars.push([x,y]);
  if(L.hotCells){ const runs=[]; for(const [x,y] of L.hotCells.sort((a,b)=>a[1]-b[1]||a[0]-b[0])){ const r=runs[runs.length-1];
      if(r&&r.y===y&&r.x1===x-1) r.x1=x; else runs.push({k:"hot",x0:x,x1:x,y}); }
    runs.forEach((r,i)=>{ r.x=(r.x0+r.x1+1)/2; r.off=i*2.5; ents.push(r); }); }
  if(L.genSlots) L.genSlots.forEach((s,i)=>ents.push({k:"gen",x:s.x,y:s.y,idx:i,alive:false,t:0,boom:0}));
}
function arenaReset(){ // nach dem Tod im Einzelspiel: Säulen wieder aufbauen
  for(const [x,y] of L.pillars||[]) setTile(x,y,"X");
  for(const e of ents) if(e.k==="gen") e.alive=false;
  if(L.boss&&bossW(L.boss)===4) activateGens(2);
}
function bossSetup(b){ const w=bossW(b); if(b.sx==null){ b.sx=b.x; b.sy=b.y; } b.stunDmg=0; b.regrown=false; b.bounced=false; b.atk=0;
  if(w===3){ b.w=1.5; b.h=1.25; b.surf=Math.round(b.sy??b.y); const r=b.surf; let a=Math.floor(b.x), c=a; while(a>0&&tch(a-1,r)==="L") a--; while(c<L.W-1&&tch(c+1,r)==="L") c++;
    b.lx0=a; b.lx1=c+1; b.bx=b.x; b.y=b.surf+2.5; b.st="hidden"; b.t=0; }
  if(w===4){ b.w=4.6; b.h=1.5; const gY=b.sy??b.y; b.hoverY=gY-4.7; b.downY=gY-0.6; b.ax0=null; golemArena(b,Math.floor((b.sy??b.y)-2)); b.y=b.oy=b.hoverY; b.st="hover"; b.t=0;
    activateGens(2); }
}
function bossVulnerable(e){ const w=bossW(e);
  if(w===2) return e.st==="stun";
  if(w===3) return !!e.mouthOpen;
  if(w===4) return e.st==="down";
  return true; }
function bossHurtFx(e){ const w=bossW(e); trauma=Math.min(1,trauma+0.4); SFX.bossHurt();
  if(w===3){ e.st="dive"; e.t=0; for(let i=0;i<14;i++) parts.push({x:e.x+(Math.random()-.5)*1.2,y:e.y-0.6,vx:(Math.random()-.5)*7,vy:-3-Math.random()*5,t:0,life:0.6,c:i%2?"#ffd45a":"#ff6a2a",r:0.09,g:20}); }
  if(w===4){ e.st="up"; e.t=0; SFX2.zap(); for(let i=0;i<16;i++) parts.push({x:e.x+(Math.random()-.5)*2,y:e.y-1.4,vx:(Math.random()-.5)*8,vy:-2-Math.random()*6,t:0,life:0.6,c:i%2?"#ff7ae0":"#c8a8ff",r:0.09,g:16}); }
}
// Zusatzwert für den Mehrspieler-Abgleich: Welt 3 = Position des Wurmkörpers, Welt 4 = lebende Generatoren als Bitmaske
function bossExtra(b){ const w=bossW(b); if(w===3||w===7) return b.bx||b.x; if(w===4){ let m=0; for(const e of ents) if(e.k==="gen"&&e.alive) m|=1<<e.idx; return m; } return 0; }
function bossExtraApply(b,v){ const w=bossW(b); if((w===3||w===7)&&isFinite(v)) b.bx+=(v-b.bx)*0.5;
  if(w===4&&isFinite(v)) for(const e of ents) if(e.k==="gen"){ const on=!!(v&(1<<e.idx)); if(on&&!e.alive){ e.alive=true; e.t=0; } else if(!on&&e.alive){ genBoom(e); } } }

// ---- Welt 1: Glutfelder ----
function updateHot(e){ e.ph=(levelTime+e.off)%5; e.hot=!L.bossDead&&e.ph>4; e.warn=!L.bossDead&&e.ph>3&&!e.hot;
  if(e.hot&&tick%3===0) parts.push({x:e.x0+Math.random()*(e.x1-e.x0+1),y:e.y,vx:0,vy:-2-Math.random()*2,t:0,life:0.45,c:Math.random()<0.5?"#ffd45a":"#ff8a2a",r:0.07});
  if(e.hot&&P.ground&&!P.dead&&Math.abs(P.y-e.y)<0.06&&P.x+PW/2>e.x0+0.1&&P.x-PW/2<e.x1+0.9) hurt(); }
function drawArenaUnder(ox,oy){ const t=performance.now()/1000;
  for(const e of ents) if(e.k==="hot"){ const sx=(e.x0-ox)*TS, sy=(e.y-oy)*TS, w=(e.x1-e.x0+1)*TS; if(sx>SW||sx+w<0) continue;
    const a=e.hot?0.85:e.warn?0.3+0.3*Math.sin(t*14):0.14;
    const gr=cx.createLinearGradient(0,sy-TS*0.5,0,sy+TS*0.35); gr.addColorStop(0,"rgba(255,140,40,0)"); gr.addColorStop(0.6,`rgba(255,170,60,${a*0.6})`); gr.addColorStop(1,`rgba(255,90,30,${a})`);
    cx.fillStyle=gr; cx.fillRect(sx,sy-TS*0.5,w,TS*0.85);
    cx.strokeStyle=`rgba(255,${e.hot?230:180},120,${0.35+a*0.6})`; cx.lineWidth=TS*0.05; cx.beginPath();
    for(let i=0;i<=e.x1-e.x0;i++){ const bx=sx+i*TS; cx.moveTo(bx+TS*0.15,sy+TS*0.08); cx.lineTo(bx+TS*0.42,sy+TS*0.22); cx.lineTo(bx+TS*0.62,sy+TS*0.1); cx.lineTo(bx+TS*0.88,sy+TS*0.26); }
    cx.stroke(); }
}

// ---- Welt 4: Schildgeneratoren und Laser ----
function activateGens(n){ const free=ents.filter(e=>e.k==="gen"&&!e.alive); for(let i=free.length-1;i>0;i--){ const j=(Math.random()*(i+1))|0; [free[i],free[j]]=[free[j],free[i]]; }
  for(const e of free.slice(0,n)){ e.alive=true; e.t=0; sparkle(e.x,e.y-0.6,"#c8a8ff",10); } }
function genBoom(e){ e.alive=false; e.boom=0.6; SFX2.zap(); trauma=Math.min(1,trauma+0.2); for(let i=0;i<12;i++) parts.push({x:e.x,y:e.y-0.7,vx:(Math.random()-.5)*7,vy:-2-Math.random()*5,t:0,life:0.6,c:i%2?"#c8a8ff":"#7ff3ff",r:0.08,g:16}); }
function hitGen(e){ if(!e.alive) return; genBoom(e); }
function updateGen(e){ e.t+=TICK; if(e.boom>0) e.boom-=TICK; if(!e.alive) return;
  if(!P.dead&&P.vy>0&&Math.abs(P.x-e.x)<0.6&&P.y>=e.y-1.15&&P.oy<=e.y-1.15+0.3){ P.vy=-V_JUMP*0.8; P.airJumps=1; P.y=e.y-1.15; hitGen(e); } }
function drawGen(e,sx,sy,t){ if(!e.alive){ if(e.boom>0){ cx.fillStyle=`rgba(255,200,255,${e.boom})`; cx.beginPath(); cx.arc(sx,sy-TS*0.6,TS*(1.2-e.boom),0,7); cx.fill(); }
    cx.fillStyle="#3a3256"; rr(cx,sx-TS*0.32,sy-TS*0.25,TS*0.64,TS*0.25,TS*0.06); cx.fill(); return; }
  const k=Math.min(1,e.t/0.4), T=TS, pul=0.5+0.5*Math.sin(t*6+e.idx);
  cx.save(); cx.translate(sx,sy); cx.scale(k,k);
  cx.fillStyle="#4a4070"; rr(cx,-T*0.36,-T*0.3,T*0.72,T*0.3,T*0.08); cx.fill();
  const gr=cx.createLinearGradient(-T*0.2,0,T*0.2,0); gr.addColorStop(0,"#8f86c0"); gr.addColorStop(1,"#4a4070"); cx.fillStyle=gr; cx.beginPath(); cx.moveTo(-T*0.2,-T*0.3); cx.lineTo(T*0.2,-T*0.3); cx.lineTo(T*0.12,-T*0.85); cx.lineTo(-T*0.12,-T*0.85); cx.closePath(); cx.fill();
  cx.strokeStyle="#2c1d5a"; cx.lineWidth=T*0.04; cx.stroke();
  const gl=cx.createRadialGradient(0,-T*1.0,0,0,-T*1.0,T*0.55); gl.addColorStop(0,`rgba(255,122,224,${0.6+0.3*pul})`); gl.addColorStop(1,"rgba(255,122,224,0)"); cx.fillStyle=gl; cx.beginPath(); cx.arc(0,-T*1.0,T*0.55,0,7); cx.fill();
  cx.fillStyle="#ffd6f6"; cx.beginPath(); cx.arc(0,-T*1.0,T*0.16+T*0.03*pul,0,7); cx.fill(); cx.restore();
  // Energieband hinauf zum Mutterschiff
  const B=L.boss; if(B&&B.alive&&bossW(B)===4&&B.st!=="down"&&B.st!=="drop"){ const bx=(B.x-e.x)*TS+sx, by=(B.y-0.2-e.y)*TS+sy;
    cx.strokeStyle=`rgba(255,122,224,${0.25+0.25*pul})`; cx.lineWidth=TS*0.06; cx.setLineDash([TS*0.2,TS*0.15]); cx.lineDashOffset=-t*TS*2; cx.beginPath(); cx.moveTo(sx,sy-TS*1.0); cx.lineTo(bx,by); cx.stroke(); cx.setLineDash([]); }
}
function updateLaser(e){ e.t+=TICK; const on=e.t>e.warn&&e.t<e.warn+e.fire;
  if(e.t>e.warn&&!e.fired){ e.fired=true; SFX2.laser(); trauma=Math.min(1,trauma+0.25); }
  if(on&&!P.dead&&Math.abs(P.x-e.x)<0.5&&P.y>e.y0) hurt();
  if(on&&tick%2===0){ const gy=floorAt(Math.floor(e.x)); if(gy>=0) parts.push({x:e.x+(Math.random()-.5)*0.4,y:gy,vx:(Math.random()-.5)*5,vy:-2-Math.random()*3,t:0,life:0.35,c:"#ffb6f0",r:0.07}); }
  if(e.t>e.warn+e.fire) e.gone=true; }
function drawLaser(e,sx,t){ if(L&&L.world===5){ drawBolt(sx,e.x,e.y0-camY(),e.y0-camY()+30,e.t>e.warn&&e.t<e.warn+e.fire,e.t<e.warn,TS,t); return; } const y0=(e.y0-camY())*TS, k=e.t<e.warn?e.t/e.warn:1;
  /* Der Strahl kommt aus einem Ring, der sich während der Warnung öffnet: kein abgeschnittener Anfang mitten in der Luft */
  const T=TS, on=e.t>=e.warn, z=on?1-Math.max(0,(e.t-e.warn)/e.fire-0.7)/0.3:Math.min(1,k*2.2), R=T*(e.wide?0.62:0.4)*z, w=T*(e.wide?0.62:0.42)*z, gf=floorAt(Math.floor(e.x)), yb=gf>=0?Math.max(y0+T*0.3,(gf-CAMY)*T):SH, ring=vorn=>{ cx.beginPath(); cx.ellipse(sx,y0,R*1.12,R*0.36,0,vorn?0:Math.PI,vorn?Math.PI:Math.PI*2); cx.stroke(); };
  sHalo(cx,sx,y0,R*2.4,"255,110,216",on?0.8:0.45*z); cx.lineWidth=Math.max(1,T*0.09*z); cx.strokeStyle="#b03cc8"; ring(false); cx.fillStyle=on?"#ffd8f6":`rgba(255,120,220,${0.25+0.35*z})`; cx.beginPath(); cx.ellipse(sx,y0,R,R*0.28,0,0,7); cx.fill();
  if(!on){ cx.strokeStyle=`rgba(255,80,160,${0.3+0.5*k*(0.5+0.5*Math.sin(t*30))})`; cx.lineWidth=T*0.05; cx.setLineDash([T*0.25,T*0.15]); cx.beginPath(); cx.moveTo(sx,y0+R*0.3); cx.lineTo(sx,yb); cx.stroke(); cx.setLineDash([]); /* Fleck am Boden: hier schlägt es gleich ein */ cx.strokeStyle=`rgba(255,120,220,${0.35+0.45*k})`; cx.lineWidth=T*0.06; cx.beginPath(); cx.ellipse(sx,yb,T*(1.15-0.55*k),T*(0.2-0.08*k),0,0,7); cx.stroke(); cx.fillStyle=`rgba(255,110,216,${0.12+0.3*k})`; cx.beginPath(); cx.ellipse(sx,yb,T*0.6*k,T*0.13*k,0,0,7); cx.fill(); }
  else { const gr=cx.createLinearGradient(sx-w,0,sx+w,0); gr.addColorStop(0,"rgba(255,80,200,0)"); gr.addColorStop(0.3,"rgba(255,120,220,.85)"); gr.addColorStop(0.5,"#ffffff"); gr.addColorStop(0.7,"rgba(255,120,220,.85)"); gr.addColorStop(1,"rgba(255,80,200,0)"); cx.fillStyle=gr; cx.beginPath(); cx.moveTo(sx-w,y0); cx.ellipse(sx,y0,w,R*0.3,0,Math.PI,Math.PI*2); cx.lineTo(sx+w,yb); cx.ellipse(sx,yb,w,w*0.24,0,0,Math.PI); cx.closePath(); cx.fill(); sHalo(cx,sx,yb,w*2.6,"255,140,226",0.8*z); }
  cx.lineWidth=Math.max(1,T*0.09*z); cx.strokeStyle="#ffb0ee"; ring(true); }
let CAMY=0; function camY(){ return CAMY; }

// ---- Welt 3: Magmawurm ----
function updateWorm(e,tg,face){ const ph=bossPhase(e), ph2=ph>=2, S=e.surf, openDur=[0,1.35,1.05,0.8][ph], lx0=e.lx0+1, lx1=e.lx1-1, ease=k=>k<0?0:k>1?1:k*k*(3-2*k);
  const aimX=clamp(tg.x,lx0,lx1);
  switch(e.st){
    case "hidden": e.bx+=clamp(aimX-e.bx,-7*TICK,7*TICK); e.x=e.bx; e.y=S+2.5;
      if(e.t>[0,1.7,1.4,1.1][ph]&&e.seen){ e.st="warn"; e.t=0; // abwechselnd links/rechts vom Spieler, nie zweimal an derselben Stelle
        e.side=-(e.side||1); let x=aimX+e.side*(2.4+Math.random()*3); if(x<lx0||x>lx1) x=aimX-e.side*(2.4+Math.random()*3);
        if(e.lastX!=null&&Math.abs(x-e.lastX)<1.5) x+=e.side*2; e.bx=e.lastX=clamp(x,lx0,lx1); e.x=e.bx; SFX2.bubble(); } break;
    case "warn": if(tick%3===0) parts.push({x:e.bx+(Math.random()-.5)*1.2,y:S,vx:(Math.random()-.5)*2,vy:-2-Math.random()*3,t:0,life:0.45,c:Math.random()<0.5?"#ffd45a":"#ff6a2a",r:0.1,g:12});
      if(tick%14===0) SFX2.bubble(); if(e.t>[0,1.35,1.15,1.0][ph]){ e.st="rise"; e.t=0; SFX.bossRoar(); SFX.splash(); trauma=Math.min(1,trauma+0.35); } break;
    case "rise": { if(e.t<TICK*1.5&&ph>=3&&!e.decoyMade){ e.decoyMade=true; wormDecoy(e,tg); } const k=ease(e.t/0.45); e.y=S+1-(4.0)*k; e.dir=face; e.x=e.bx+clamp((tg.x-e.bx)*0.25,-1.2,1.2)*k; if(e.t>0.45){ e.st="spit"; e.t=0; } break; }
    case "spit": e.dir=face; e.x=e.bx+clamp((tg.x-e.bx)*0.25,-1.2,1.2)+Math.sin(e.t*5)*0.08; e.mouthOpen=e.t<openDur&&!e.spat;
      if(e.t>openDur&&!e.spat){ e.spat=true; const n=ph>=3?4:3, mis=aimErr(e); SFX.spit(); for(let i=0;i<n;i++){ const tx=tg.x+mis+(i-(n-1)/2)*1.8, T2=0.85+0.12*i, hx=e.x+face*0.5, hy=e.y-0.6;
          ents.push({k:"goo",x:hx,y:hy,vx:(tx-hx)/T2,vy:((tg.y-0.4-hy)-0.5*28*T2*T2)/T2,ox:hx,oy:hy}); } }
      if(e.t>openDur+0.55){ e.spat=false; e.mouthOpen=false; if(ph>=3&&!e.second){ e.second=true; e.t=0; e.bx=clamp(e.bx+clamp(tg.x-e.bx,-2.5,2.5),lx0,lx1); } else { e.second=false; e.st="dive"; e.t=0; } } break;
    case "dive": { e.mouthOpen=false; e.decoyMade=false; e.y+=5*TICK; if(e.y>S+2.5){ e.st="hidden"; e.t=0; SFX.splash();
        if(ph>=3) for(let i=0;i<2;i++){ const gx=clamp(tg.x+(i?3.6:-3.6),lx0,lx1); ents.push({k:"goo",x:gx,y:S,vx:0,vy:-15,ox:gx,oy:S}); } } break; }
    default: e.st="hidden"; e.t=0;
  }
  e.vx=0; e.vy=0; bossContact(e); }
function wormPts(e){ const S=e.surf, top=Math.min(e.y-0.55,S+0.3), n=9, pts=[]; // Körper: Bogen vom Lavaspiegel bis unter den Kopf
  for(let i=0;i<=n;i++){ const k=i/n, cxk=e.bx+(e.x-e.bx)*k*k, cy=(S+0.4)+(top-(S+0.4))*k; pts.push([cxk+Math.sin(k*3+tick*0.08)*0.12*(1-k),cy]); } return pts; }
function wormContact(e){ if(e.st==="hidden"||e.st==="warn") return;
  if(P.vy>0&&Math.abs(P.x-e.x)<(PW+e.w)/2-0.05&&P.y>e.y-e.h&&P.oy<=e.y-e.h+0.5&&e.binv<=0&&bossVulnerable(e)){ P.vy=-V_JUMP*0.85; P.airJumps=1; P.y=e.y-e.h; P.sqT=0.88; hitBoss(e,1); return; }
  if(P.nova>0) return;
  if(Math.abs(P.x-e.x)<(PW+e.w)/2-0.15&&P.y>e.y-e.h+0.15&&P.y-PH<e.y-0.1){ hurt(); return; }
  for(const [x,y] of wormPts(e)) if(y<e.surf+0.1&&Math.abs(P.x-x)<0.42+PW/2-0.12&&Math.abs((P.y-PH/2)-y)<0.42+PH/2-0.12){ hurt(); return; } }

// ---- Phasen & Hinweise für alle Bosse ----
function bossPhaseHp(e){ return e.phaseHp||[(e.maxHp||3)/2]; }
function bossPhase(e){ let p=1; for(const h of bossPhaseHp(e)) if(e.hp<=h+1e-6) p++; return p; }
function bossHint(e,txt,dur=4){ /* Hinweistexte bewusst aus */ }
function bossPhaseCheck(e,hints){ const p=bossPhase(e); if(e.seen&&!e.hintStart&&hints&&hints[0]){ e.hintStart=true; bossHint(e,hints[0],5); }
  if(e.phaseN==null) e.phaseN=p; if(p!==e.phaseN){ e.phaseN=p; trauma=Math.min(1,trauma+0.5); SFX.bossPhase(); if(hints&&hints[p-1]) bossHint(e,hints[p-1],4.5); e.phaseFlash=1; return true; }
  if(e.hintT>0) e.hintT-=TICK; if(e.phaseFlash>0) e.phaseFlash-=TICK*1.5; return false; }
// ---- Frost Golem: nur herabstürzende Eiszapfen verletzen ihn ----
// Phase 1: Golem gegen Wand/Säule krachen lassen, dann den Eiszapfen darüber abschießen.
// Phase 2: Benommen hält er die ersten Momente die Arme über den Kopf. Phase 3: doppelter Ansturm, Zapfen wachsen langsamer nach.
{ const prevSetup=bossSetup; bossSetup=function(b){ prevSetup(b); if(bossW(b)!==2) return; b.phaseHp=[4,2]; b.phaseN=null; golemArena(b);
    if(typeof ents==="undefined") return; ents=ents.filter(o=>o.k!=="gice"); const gY=b.sy??b.y, xs=[b.ax0+1.6,b.ax1-1.6];
    const px=[...new Set((L.pillars||[]).map(p=>p[0]))]; for(const x of px) xs.push(x+0.5-1.3,x+0.5+1.3);
    for(const x of xs) ents.push({k:"gice",x,y:gY-4.3,sy:gY-4.3,st:"hang",t:0,boss:b}); };
  const prevVul=bossVulnerable; bossVulnerable=function(e){ return bossW(e)===2?!!e.iceHit:prevVul(e); }; }
function updateGice(c){ const e=c.boss; c.t+=TICK; c.ox=c.x; c.oy=c.y; if(!e||!e.alive){ c.gone=true; return; } const ph=bossPhase(e);
  switch(c.st){
    case "hang": for(const s of ents) if(s.k==="shot"&&!s.gone&&Math.abs(s.x-c.x)<0.5&&s.y>c.y-0.15&&s.y<c.y+1.2){ s.gone=true; if(coOn()){ if(!s.gh&&!(c.kT>CO.k)){ SFX.crack(); c.kT=coDeal(2,coIdx(c)); } break; } c.st="shake"; c.t=0; SFX.crack(); } break;
    case "shake": if(c.t>0.3){ c.st="fall"; c.t=0; c.vy=0; } break;
    case "fall": { c.vy=Math.min((c.vy||0)+40*TICK,24); c.y+=c.vy*TICK; const tip=c.y+1.0;
      if(Math.abs(e.x-c.x)<e.w/2+0.15&&tip>e.y-e.h&&c.y<e.y){ const guard=ph>=2&&e.st==="stun"&&e.t<0.8;
        c.st="broken"; c.t=0; SFX.shatter(); for(let i=0;i<10;i++) parts.push({x:c.x+(Math.random()-.5),y:tip,vx:(Math.random()-.5)*7,vy:-2-Math.random()*4,t:0,life:0.6,c:"#dff6ff",r:0.09,g:20});
        if(guard){ sparkle(c.x,tip,"#ffffff",8); break; } { e.iceHit=true; e.binv=0; hitBoss(e,1); e.iceHit=false; } break; }
      if(!P.dead&&Math.abs(P.x-c.x)<0.55&&tip>P.y-PH&&c.y<P.y&&!(P.nova>0)){ hurt(); }
      if(SOLID.has(tch(Math.floor(c.x),Math.floor(tip)))||c.y>L.H){ c.st="broken"; c.t=0; SFX.shatter(); for(let i=0;i<8;i++) parts.push({x:c.x+(Math.random()-.5),y:tip-0.2,vx:(Math.random()-.5)*6,vy:-2-Math.random()*3,t:0,life:0.5,c:"#bfeaff",r:0.08,g:20}); } break; }
    case "broken": if(c.t>[0,4,5,7][ph]){ c.st="grow"; c.t=0; c.y=c.sy; } break;
    case "grow": c.y=c.sy; if(c.t>1){ c.st="hang"; c.t=0; } break;
  } }
function drawGice(c,sx,sy,t){ const T=TS, ay=(c.sy-(L?0:0)); const k=c.st==="grow"?Math.min(1,c.t):c.st==="broken"?0:1;
  /* Eiskristall-Anker */ const by=sy-(c.y-c.sy)*T; cx.fillStyle="rgba(200,240,255,.85)"; cx.beginPath(); cx.moveTo(sx-T*0.5,by); cx.lineTo(sx-T*0.25,by-T*0.35); cx.lineTo(sx,by-T*0.15); cx.lineTo(sx+T*0.28,by-T*0.4); cx.lineTo(sx+T*0.5,by); cx.closePath(); cx.fill();
  if(k<=0) return; const sh=c.st==="shake"?Math.sin(c.t*80)*T*0.06:0; cx.save(); cx.translate(sx+sh,sy); const gr=cx.createLinearGradient(0,0,0,T*1.1*k); gr.addColorStop(0,"#ffffff"); gr.addColorStop(1,"#7fd0ff"); cx.fillStyle=gr;
  cx.beginPath(); cx.moveTo(-T*0.3*k,0); cx.lineTo(T*0.3*k,0); cx.lineTo(0,T*1.1*k); cx.closePath(); cx.fill(); cx.strokeStyle="rgba(60,120,180,.7)"; cx.lineWidth=T*0.04; cx.stroke();
  cx.fillStyle="rgba(255,255,255,.8)"; cx.fillRect(-T*0.12*k,T*0.08,T*0.06,T*0.5*k); cx.restore(); }
{ const prevUpd=updateMech; updateMech=function(e){ if(e.k==="gice") return updateGice(e); return prevUpd(e); };
  const prevEnt=drawMechEnt; drawMechEnt=function(e,sx,sy,t,ox,oy){ if(e.k==="gice") return drawGice(e,sx,sy,t); return prevEnt(e,sx,sy,t,ox,oy); }; }
{ const prevDG=drawGolem; drawGolem=function(g,e,T){ prevDG(g,e,T); if(bossPhase(e)>=2&&e.st==="stun"&&e.t<0.8){ /* Eisdach über dem Kopf, bis es zerspringt */ const k=Math.min(1,e.t/0.12), q=e.t>0.6?(e.t-0.6)/0.2:0, P2=(f,...v)=>wPoly(g,f,v.map(x=>x*T)); g.save(); g.translate(0,-T*(2.36+q*0.3)); g.scale(k,k); g.globalAlpha=1-q; sHalo(g,0,0,T*1.3,"150,230,255",0.45);
      P2("#5aa8f6",-1.15,0.2,-0.7,-0.28,0,-0.55,0.7,-0.28,1.15,0.2,0.6,0.08,-0.6,0.08); P2("#ffffff",-1.15,0.2,-0.7,-0.28,-0.35,-0.02); P2("#d8f4ff",-0.7,-0.28,0,-0.55,-0.35,-0.02); P2("#a8dcff",0,-0.55,0.35,-0.02,-0.35,-0.02); P2("#7cc0ff",0,-0.55,0.7,-0.28,0.35,-0.02); P2("#3f7fe2",0.7,-0.28,1.15,0.2,0.35,-0.02); for(const [x,l] of [[-0.85,0.3],[-0.4,0.22],[0.1,0.3],[0.55,0.2],[0.9,0.26]]) P2("#c8ecff",x-0.09,0.06,x,0.06+l,x+0.09,0.06); g.restore(); } }; }

// ---- Magma Worm: Schaden nur durch Schüsse ins offene Maul ----
{ const prevHB=hitBoss; hitBoss=function(e,dmg,shot){ if(bossW(e)===3&&e.mouthOpen&&shot){ e.binv=0; const r=prevHB(e,1,false); e.mouthOpen=false; return r; } return prevHB(e,dmg,shot); };
  const prevSetup=bossSetup; bossSetup=function(b){ prevSetup(b); if(bossW(b)!==3) return; b.phaseHp=[4,2]; b.phaseN=null; b.mouthOpen=false; b.second=false; if(typeof ents!=="undefined") ents=ents.filter(o=>o.k!=="wdecoy"); }; }
function wormDecoy(e,tg){ const S=e.surf, lx0=e.lx0+1, lx1=e.lx1-1; let x=clamp(tg.x-(e.bx-tg.x),lx0,lx1); if(Math.abs(x-e.bx)<2.5) x=clamp(e.bx+(e.bx<tg.x?5:-5),lx0,lx1);
  ents.push({k:"wdecoy",decoy:true,boss:e,bx:x,x,y:S+2.5,surf:S,st:"rise",t:0,dir:1,hp:e.hp,maxHp:e.maxHp,phaseHp:e.phaseHp,w:1.5,h:1.25,lx0:e.lx0,lx1:e.lx1}); }
function updateWdecoy(d){ const e=d.boss; d.t+=TICK; if(!e||!e.alive){ d.gone=true; return; } const S=d.surf, tP=aimP(), face=tP.x<d.x?-1:1, od=[0,1.35,1.05,0.8][bossPhase(e)], ease=k=>k<0?0:k>1?1:k*k*(3-2*k);
  d.hp=e.hp; d.dir=face;
  if(d.st==="rise"){ const k=ease(d.t/0.45); d.y=S+1-4.0*k; d.x=d.bx; if(d.t>0.45){ d.st="spit"; d.t=0; } }
  else if(d.st==="spit"){ if(d.t>od&&!d.spat){ d.spat=true; SFX.spit(); const mis=aimErr(e); for(let i=0;i<2;i++){ const tx=tP.x+mis+(i-0.5)*2.4, T2=0.85+0.12*i, hx=d.x+face*0.5, hy=d.y-0.6; ents.push({k:"goo",x:hx,y:hy,vx:(tx-hx)/T2,vy:((tP.y-0.4-hy)-0.5*28*T2*T2)/T2,ox:hx,oy:hy}); } }
    if(d.t>od+0.55){ d.st="dive"; d.t=0; } }
  else { d.y+=5*TICK; if(d.y>S+2.5){ d.gone=true; SFX.splash(); return; } }
  for(const s of ents) if(s.k==="shot"&&!s.gone&&Math.abs(s.x-d.x)<0.9&&s.y>d.y-1.4&&s.y<d.y+0.2){ s.gone=true; sparkle(s.x,s.y,"#8a7a70",6); SFX.crack(); }
  if(!P.dead&&!(P.nova>0)&&Math.abs(P.x-d.x)<(PW+d.w)/2-0.15&&P.y>d.y-d.h+0.15&&P.y-PH<d.y-0.1) hurt(); }
{ const prevUpd=updateMech; updateMech=function(e){ if(e.k==="wdecoy") return updateWdecoy(e); return prevUpd(e); };
  const prevEnt=drawMechEnt; drawMechEnt=function(e,sx,sy,t,ox,oy){ if(e.k==="wdecoy"){ cx.save(); cx.translate(sx,sy); drawWorm(cx,e,TS); cx.restore(); return; } return prevEnt(e,sx,sy,t,ox,oy); }; }
// ---- Mothership: Schildplatten unterm Rumpf abschießen → Traktorstrahl hebt dich aufs Schiff → Kuppel zertreten ----
// Phase 2: Drohnen-Eskorte, höher. Phase 3: das Schiff stürzt ab, schleudert Funken, rutscht auf Pluto los und bleibt danach mit offener Kuppel liegen.
{ const prevSetup=bossSetup; bossSetup=function(b){ prevSetup(b); if(bossW(b)!==4) return; const gY=b.sy??b.y; b.gY=gY; b.hoverY=gY-3.4; b.y=b.oy=b.hoverY; b.phaseHp=[4,2]; b.phaseN=null; b.panels=[-1.6,0,1.6].map(dx=>({dx,on:true}));
    if(typeof ents!=="undefined"){ for(const o of ents) if(o.k==="gen") o.alive=false; ents=ents.filter(o=>!(o.type==="drone"&&o.boss)); } };
  const prevVul=bossVulnerable; bossVulnerable=function(e){ return bossW(e)===4?!!e.domeHit:prevVul(e); };
  const prevHurt=bossHurtFx; bossHurtFx=function(e){ if(bossW(e)!==4) return prevHurt(e); trauma=Math.min(1,trauma+0.5); SFX2.zap(); SFX.bossHurt();
    for(let i=0;i<18;i++) parts.push({x:e.x+(Math.random()-.5)*2,y:e.y-1.4,vx:(Math.random()-.5)*8,vy:-2-Math.random()*6,t:0,life:0.6,c:i%2?"#ff7ae0":"#c8a8ff",r:0.09,g:16});
    if(e.st!=="wreck"){ e.st="hover"; e.t=0; for(const p of e.panels) p.on=true; } else { e.wm="flak"; e.wt=-0.5; e.fl=0; e.domeOpen=false; } };
  const prevHB=hitBoss; hitBoss=function(e,dmg,shot){ if(bossW(e)===4&&shot){ if(e.st==="hover"||e.st==="laser"){ const al=e.panels.filter(p=>p.on); if(al.length&&e.binv<=0){ const side=P.x<e.x?-1:1; al.sort((a,b)=>side*(b.dx-a.dx)); al[0].on=false; e.binv=0.15; SFX.shatter(); sparkle(e.x+al[0].dx,e.y,"#7ff3ff",12); trauma=Math.min(1,trauma+0.12);
          if(!e.panels.some(p=>p.on)){ /* wer sich den Aufstieg verdient hat, wird dabei nicht noch von einem alten Laser getroffen */ for(const o of ents) if(o.k==="laser"&&o.t<o.warn) o.gone=true; e.fired=false; e.st="lift"; e.t=0; SFX2.beam(); } return; } } sparkle(e.x,e.y-0.8,"#c8a8ff",3); return; } return prevHB(e,dmg,shot); }; }
function updateShip(e,tg,face){ const ph=bossPhase(e), lo=e.ax0+2.6, hi=e.ax1-2.6, bob=Math.sin(levelTime*1.6)*0.12, gY=e.gY;
  if(bossPhaseCheck(e)&&ph>=3){ e.st="crash"; e.t=0; e.sx0=e.x; e.wx=shipFree(e,e.x); e.wm=null; SFX.bossRoar(); }
  const hoverY=gY-(ph>=2?3.8:3.4), move=s=>{ e.vx=clamp((clamp(tg.x,lo,hi)-e.x)*1.5,-s,s); e.x+=e.vx*TICK; };
  switch(e.st){
    case "hover": move([0,2.4,3.2,3.2][ph]); e.y=hoverY+bob;
      if(e.t>[0,2.2,1.6,1.6][ph]){ e.t=0; e.st=ph>=2&&(e.atk=((e.atk|0)+1)%3)===0?"beam":"laser"; if(e.st==="beam") SFX2.beam(); } break;
    case "laser": move(1); e.y=hoverY+bob;
      if(!e.fired){ e.fired=true; SFX2.laserWarn(); const offs=ph>=2?[-4.5,-1.5,1.5,4.5]:(e.vol=(e.vol|0)+1)%2?[-3.4,3.4]:[0] /* jede zweite Salve zielt auf dich: Stehenbleiben ist nicht sicher */, mis=aimErr(e)*0.6; for(const o of offs) ents.push({k:"laser",x:clamp(tg.x+mis+o,e.ax0+0.6,e.ax1-0.6),y0:e.y,t:0,warn:[0,1.35,1.2,1.2][ph],fire:0.45});
        if(ph>=2&&ents.filter(o=>o.type==="drone"&&o.alive&&o.boss).length<1){ const d=mkEnemy("drone",Math.floor(e.x),Math.floor(e.y-2)); d.sx=d.x; d.sy=d.y; d.boss=true;
          ents.push(d); } }
      if(e.t>[0,2.0,1.8,1.8][ph]){ e.st="hover"; e.t=0; e.fired=false; } break;
    case "beam": e.vx=0; e.y=hoverY+bob;
      if(e.t>2.4&&!e.blast){ e.blast=true; SFX2.laser(); trauma=Math.min(1,trauma+0.3); ents.push({k:"laser",x:e.x,y0:e.y,t:0,warn:0,fire:0.5,wide:1}); }
      if(e.t>3.0){ e.st="hover"; e.t=0; e.blast=false; } break;
    case "lift": /* wartet nie halb in einer Plattform */ if(e.t<TICK*1.5) e.wx=shipFree(e,e.x); e.vx=clamp((e.wx-e.x)*3,-4,4); e.x+=e.vx*TICK; e.y=hoverY+bob; if(e.t>[0,6,5,5][ph]){ e.st="hover"; e.t=0; for(const p of e.panels) p.on=true; sparkle(e.x,e.y,"#7ff3ff",10); } break;
    case "crash": { const k=Math.min(1,e.t/1.1); e.y=hoverY+(gY+0.12-hoverY)*k*k; e.x=lerp(e.sx0,e.wx??e.sx0,k*k*(3-2*k))+Math.sin(e.t*20)*0.1*(1-k); if(k>=1){ e.st="wreck"; e.t=0; trauma=1; SFX.slam(); dust(e.x-2,gY,12); dust(e.x+2,gY,12); } break; }
    case "wreck": { if(!e.wm){ e.wm="flak"; e.wt=-0.2; e.fl=0; } e.wt+=TICK; e.vx=0; e.y=gY+0.12; e.domeOpen=false; const u=e.wt, last=e.hp<=1.01, to=m=>{ e.wm=m; e.wt=0; e.fl=0; };
      if(e.wm==="flak"){ /* glühende Trümmer im Bogen, einer davon zielt genau */ const n=last?5:4; if(u>0.4+e.fl*0.26&&e.fl<n){ const T2=0.95, tx=clamp(tg.x+[0,-2.6,2.6,-5,5][e.fl],e.ax0+0.4,e.ax1-0.4), hx=e.x, hy=e.y-1.7; e.fl++; SFX.spit(); monShot(hx,hy,(tx-hx)/T2,((gY-0.3-hy)-0.5*24*T2*T2)/T2,24,1.6,"lava"); } if(u>0.4+n*0.26+0.35){ to("warn"); e.wx=shipDash(e,tg.x); e.sx0=e.x; e.dir=e.wx<e.x?-1:1; SFX2.laserWarn(); } }
      else if(e.wm==="warn"){ e.x=e.sx0+Math.sin(u*55)*0.07-e.dir*0.35*Math.min(1,u/0.5); if(tick%2===0) parts.push({x:e.x-e.dir*(1.8+Math.random()*0.5),y:e.y+0.2,vx:-e.dir*(4+Math.random()*5),vy:-1-Math.random()*2.5,t:0,life:0.4,c:Math.random()<0.5?"#ffd45a":"#ff8a4a",r:0.1,g:14}); if(u>(last?0.62:0.8)){ to("dash"); e.sx0=e.x; SFX.jump(); trauma=Math.min(1,trauma+0.2); } }
      else if(e.wm==="dash"){ const D=clamp(Math.abs(e.wx-e.sx0)/(last?12.5:10.5),0.45,2.2), k=Math.min(1,u/D), q=k<0.15?k*k/0.3*1.081:Math.min(1,(k-0.075)*1.081), x=lerp(e.sx0,e.wx,q); e.vx=(x-e.x)/TICK; e.x=x; e.y=gY+0.12-0.5*Math.abs(Math.sin(u*7)); if(tick%2===0) parts.push({x:e.x-e.dir*2,y:gY-0.1,vx:-e.dir*3,vy:-2-Math.random()*3,t:0,life:0.45,c:Math.random()<0.5?"#ffd45a":"#c8a8ff",r:0.1,g:12}); if(k>=1){ to("open"); e.vx=0; trauma=Math.min(1,trauma+0.45); SFX.slam(); dust(e.x-2,gY,8); dust(e.x+2,gY,8); for(const d of [-1,1]) ents.push({k:"wave",x:e.x+d*2.6,y:gY,dir:d,life:1.8,ox:e.x+d*2.6,oy:gY}); } }
      else { e.domeOpen=u>0.2; if(tick%5===0) parts.push({x:e.x+(Math.random()-.5)*1.4,y:e.y-1.5,vx:(Math.random()-.5),vy:-2.5-Math.random(),t:0,life:0.6,c:"rgba(214,206,240,.7)",r:0.15}); if(u>(last?2.1:2.5)) to("flak"); } break; }
    default: e.st="hover"; e.t=0;
  }
  bossContact(e); }
/* Plätze, an denen über dem Schiff nichts im Weg ist: Dort bleibt es liegen, sonst käme man kaum auf die Kuppel */
function shipSpots(e){ const l=[]; for(let x=e.ax0+2.6;x<=e.ax1-2.6;x+=0.5){ let ok=true; for(let c=Math.floor(x-2.2);c<=Math.floor(x+2.2)&&ok;c++) for(let y=Math.round(e.gY)-8;y<e.gY;y++){ const q=tch(c,y); if(SOLID.has(q)||q==="-"){ ok=false; break; } } if(ok) l.push(x); } return l.length?l:[(e.ax0+e.ax1)/2]; }
function shipFree(e,x){ return shipSpots(e).reduce((a,q)=>Math.abs(q-x)<Math.abs(a-x)?q:a); }
/* Rutschpartie: quer durch Plutos Standort und ein Stück weiter */
function shipDash(e,px){ const l=shipSpots(e), d=px<e.x?-1:1, z=px+d*4.5, f=l.filter(q=>Math.abs(q-e.x)>4); return (f.length?f:l).reduce((a,q)=>Math.abs(q-z)<Math.abs(a-z)?q:a); }
/* Oberkante des Schiffs an dieser Stelle: in der Mitte die Kuppel, außen der Rumpf */
function shipTop(dx){ dx=Math.abs(dx); return Math.max(dx<1?0.9+Math.sqrt(1-dx*dx)*0.95:0,dx<2.3?0.72+0.42*Math.sqrt(1-(dx/2.3)*(dx/2.3)):0); }
function shipContact(e){ if(P.dead) return; const top=e.y-shipTop(P.x-e.x);
  if(e.st==="beam"&&e.t>0.6&&e.t<2.4&&Math.abs(P.x-e.x)<3.4&&P.y>e.y){ const d=e.x-P.x, ox=P.x; P.x+=Math.sign(d)*Math.min(Math.abs(d),2.7*TICK); if(overlapSolid(P.x,P.y,PW,PH)) P.x=ox; }
  if(e.st==="lift"&&Math.abs(P.x-e.x)<1.4&&P.y>top+0.25&&P.y<e.gY+0.5){ P.vy=Math.max(P.vy-70*TICK,-8.5); P.airJumps=1; if(tick%3===0) parts.push({x:P.x+(Math.random()-.5),y:P.y,vx:0,vy:-4,t:0,life:0.4,c:"rgba(150,255,220,.8)",r:0.07}); }
  /* oben auf dem Schiff landen */ if(P.vy>0&&Math.abs(P.x-e.x)<e.w/2&&P.y>top-0.1&&P.oy<=top+0.45){
    /* Auf der offenen Kuppel landen zählt als Treffer und federt ab. Überall sonst steht man ganz normal auf dem Rumpf und fährt mit */
    const dome=Math.abs(P.x-e.x)<1.1&&(e.st==="lift"||(e.st==="wreck"&&e.domeOpen))&&P.vy>3;
    P.y=top; P.airJumps=1; if(dome&&e.binv<=0){ P.vy=-V_JUMP*0.85; P.sqT=0.88; e.domeHit=true; hitBoss(e,1); e.domeHit=false; return; }
    /* das kaputte Schiff federt: Oben ausruhen geht nicht */ if(e.st==="wreck"&&!e.domeOpen){ P.vy=-V_JUMP*0.62; P.sqT=0.9; SFX.bump(); return; } if(P.vy>6) P.sqT=0.9; P.vy=0; P.ground=true; const nx=P.x+(e.vx||0)*TICK*(e.st==="hover"||e.st==="laser"||e.st==="lift"?1:0); if(!overlapSolid(nx,P.y-0.02,PW,PH)) P.x=nx; return; }
  if(e.st==="wreck"&&!(P.nova>0)&&Math.abs(P.x-e.x)<e.w/2-0.3&&P.y>top+0.4&&P.y-PH<e.y) hurt(); }
{ const prevDS=drawShip; drawShip=function(g,e,T){ const st0=e.st; if(st0==="lift"||st0==="wreck") e.st=st0==="lift"?"down":"down"; const open=st0==="lift"||(st0==="wreck"&&e.domeOpen);
    if(st0==="lift"){ const len=T*(e.gY-e.y+1), gr=g.createLinearGradient(0,0,0,len); gr.addColorStop(0,"rgba(150,255,220,.5)"); gr.addColorStop(1,"rgba(150,255,220,.05)"); g.fillStyle=gr; for(const [q,a] of [[1.5,0.3],[1.3,0.45],[1.08,0.6]]){ g.globalAlpha=a; g.beginPath(); g.moveTo(-T*q*0.8,0); g.lineTo(T*q*0.8,0); g.lineTo(T*q,len*0.35); g.lineTo(T*q,len); g.lineTo(-T*q,len); g.lineTo(-T*q,len*0.35); g.closePath(); g.fill(); } g.globalAlpha=1;
      g.strokeStyle="rgba(200,255,240,.5)"; g.lineWidth=T*0.04; for(let i=0;i<4;i++){ const yy=len-((tick/60*2.5+i/4)%1)*len; g.beginPath(); g.moveTo(-T*1.2,yy); g.lineTo(0,yy-T*0.4); g.lineTo(T*1.2,yy); g.stroke(); } }
    const pan=e.panels&&st0!=="wreck"&&st0!=="crash"; if(pan) for(const p of e.panels){ /* Gondel: verschwindet oben hinter dem Rumpf */ const x=p.dx*T; g.fillStyle=sL(g,x-T*0.3,0,x+T*0.3,0,"#c4b0ff","#7c5ce0","#3a2494"); g.beginPath(); g.moveTo(x-T*0.42,-T*0.62); g.quadraticCurveTo(x-T*0.36,-T*0.2,x-T*0.3,-T*0.07); g.lineTo(x+T*0.3,-T*0.07); g.quadraticCurveTo(x+T*0.36,-T*0.2,x+T*0.42,-T*0.62); g.fill(); } if(!open&&st0==="wreck"){ e.st="hover"; } prevDS(g,e,T); e.st=st0;
    if(pan) for(const p of e.panels){ const x=p.dx*T, k=0.5+0.5*Math.sin(tick/60*4+p.dx*2); g.save(); g.translate(x,0); /* Ring */ sOval(g,0,-T*0.07,T*0.3,T*0.1,sL(g,-T*0.3,0,T*0.3,0,"#efe6ff","#a48cf4","#5a3cc0")); sOval(g,0,-T*0.06,T*0.23,T*0.065,"#2c1a78");
      if(p.on){ /* geschliffener Kristall */ sHalo(g,0,T*0.12,T*0.5,"110,235,255",0.45+0.25*k); const P2=(c,...q)=>wPoly(g,c,q.map(v=>v*T)); P2("#4ac8f4",-0.21,-0.05,0.21,-0.05,0.24,0.08,0,0.4,-0.24,0.08); P2("#c8fbff",-0.21,-0.05,-0.07,-0.05,-0.08,0.1,-0.24,0.08); P2("#8af0ff",-0.07,-0.05,0.09,-0.05,0.08,0.1,-0.08,0.1); P2("#e8ffff",-0.24,0.08,-0.08,0.1,0,0.4); P2("#5ad4f8",-0.08,0.1,0.08,0.1,0,0.4); P2("#2a90d0",0.08,0.1,0.24,0.08,0,0.4); }
      else { wPoly(g,"#6a5aa0",[-T*0.15,-T*0.05,-T*0.04,-T*0.05,-T*0.09,T*0.07]); wPoly(g,"#4a3c80",[T*0.03,-T*0.05,T*0.15,-T*0.05,T*0.1,T*0.04]); } g.restore(); }
    if(st0==="wreck"){ g.fillStyle="rgba(40,30,60,.5)"; for(let i=0;i<5;i++){ const a=tick/20+i; g.beginPath(); g.arc(Math.sin(a*1.3)*T*1.5,-T*2-((tick/60+i*0.4)%2)*T,T*0.2,0,7); g.fill(); } } }; }
// ---- Arena-Sperre: hinter dem Spieler schließt sich die Eingangswand bis ganz nach oben ----
function arenaLockFind(b){ const gy=Math.round(b.sy??b.y); const sol=(x,y)=>SOLID.has(tch(x,y))&&tch(x,y)!=="X";
  for(let c=Math.floor(b.sx??b.x)-1;c>0;c--){ if(sol(c,gy-1)&&sol(c,gy-2)&&sol(c,gy-3)&&(sol(c,gy)||tch(c,gy)==="L")){ let top=gy-1; while(top>0&&sol(c,top-1)) top--; return {x:c,top}; } } return null; }
function arenaUnlock(){ if(L&&L.lock&&L.lock.cells){ for(const [x,y] of L.lock.cells) if(tch(x,y)==="B") setTile(x,y,"."); L.lock.cells=null; L.lock.on=false; } }
{ const prevSetup=bossSetup; bossSetup=function(b){ prevSetup(b); if(typeof L==="undefined"||!L) return; arenaUnlock(); L.lock=arenaLockFind(b); if(L.lock) L.lock.on=false; };
  const prevPre=mechPre; mechPre=function(){ prevPre(); if(!L||!L.lock||mpA()||coOn()&&L.fort) return; const b=L.boss, k=L.lock;
    if(b&&b.alive&&!L.bossDead&&!k.on&&!P.dead&&P.x>k.x+1.7){ k.on=true; k.cells=[]; for(let y=0;y<k.top;y++) if(tch(k.x,y)==="."){ setTile(k.x,y,"B"); k.cells.push([k.x,y]); }
      trauma=Math.min(1,trauma+0.4); SFX.slam(); for(let i=0;i<14;i++) parts.push({x:k.x+0.5,y:k.top-1-Math.random()*8,vx:(Math.random()-.5)*4,vy:Math.random()*3,t:0,life:0.6,c:"#ffffff",r:0.08}); }
    if(k.on&&(L.bossDead||(b&&!b.alive))) arenaUnlock(); }; }
// ---- Keine sicheren Verstecke: erhöhte Plattformen in Boss-Arenen zerbröseln, wenn man zu lange darauf steht ----
function arenaCrumbleFind(b){ if(!L.lock||bossW(b)===3) return []; const gy=Math.round(b.sy??b.y), sol=(x,y)=>SOLID.has(tch(x,y))&&tch(x,y)!=="X";
  let rx=L.W-1; for(let c=Math.floor(b.sx??b.x)+1;c<L.W;c++){ if(sol(c,gy-1)&&sol(c,gy-2)&&sol(c,gy-3)){ rx=c; break; } }
  const runs=[]; for(let y=1;y<=gy-3;y++){ let x=L.lock.x+1; while(x<rx){ const c=tch(x,y), ok=(c==="-"||(sol(x,y)&&c!=="y"&&c!=="m"))&&tch(x,y-1)===".";
      if(!ok){ x++; continue; } const x0=x; while(x<rx&&tch(x,y)===c&&tch(x,y-1)===".") x++; if(!ents.some(o=>(o.k==="lantern"||o.k==="rod"||o.k==="dspike")&&o.x>=x0&&o.x<=x&&Math.abs(o.y-y)<0.6)) runs.push({x0,x1:x-1,y,ch:c,st:"solid",t:0}); } }
  return runs; }
{ const prevSetup=bossSetup; bossSetup=function(b){ if(typeof L!=="undefined"&&L&&L.crumble) for(const r of L.crumble) if(r.st==="gone") for(let x=r.x0;x<=r.x1;x++) setTile(x,r.y,r.ch);
    prevSetup(b); if(typeof L==="undefined"||!L) return; L.crumble=L.lock?arenaCrumbleFind(b):[]; };
  const prevPre=mechPre; mechPre=function(){ prevPre(); if(!L||!L.crumble||!L.crumble.length) return; const b=L.boss; if(!b||!b.alive||L.bossDead||!(L.lock&&L.lock.on||mpA())) return;
    const lim=[0,1.6,1.25,0.95][bossPhase(b)]||1.2;
    for(const r of L.crumble){ r.t+=0;
      if(r.st==="solid"){ const on=(P.ground&&!P.dead&&Math.abs(P.y-r.y)<0.05&&P.x>r.x0-0.3&&P.x<r.x1+1.3); r.t=on?r.t+TICK:Math.max(0,r.t-TICK*0.5); if(r.t>lim){ r.st="shake"; r.t=0; SFX.crack(); } }
      else if(r.st==="shake"){ r.t+=TICK; if(tick%3===0) parts.push({x:r.x0+Math.random()*(r.x1-r.x0+1),y:r.y+0.9,vx:(Math.random()-.5)*2,vy:1,t:0,life:0.5,c:"#cfc8e8",r:0.07,g:12});
        if(r.t>0.45){ r.st="gone"; r.t=0; for(let x=r.x0;x<=r.x1;x++){ setTile(x,r.y,"."); for(let i=0;i<3;i++) parts.push({x:x+Math.random(),y:r.y+Math.random(),vx:(Math.random()-.5)*3,vy:-1-Math.random()*2,t:0,life:0.7,c:"#a8a0c8",r:0.09,g:18}); } SFX.shatter(); } }
      else if(r.st==="gone"){ r.t+=TICK; const ins=q=>q.x+PW/2>r.x0&&q.x-PW/2<r.x1+1&&q.y>r.y&&q.y-PH<r.y+1, inside=ins(P); if(r.t>4&&!inside){ r.st="solid"; r.t=0; for(let x=r.x0;x<=r.x1;x++){ setTile(x,r.y,r.ch); sparkle(x+0.5,r.y+0.5,"#ffffff",3); } } } } };
  const prevUnlock=arenaUnlock; arenaUnlock=function(){ prevUnlock(); if(L&&L.crumble) for(const r of L.crumble){ if(r.st==="gone") for(let x=r.x0;x<=r.x1;x++) setTile(x,r.y,r.ch); r.st="solid"; r.t=0; } }; }
