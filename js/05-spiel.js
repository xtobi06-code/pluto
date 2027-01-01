// ---------- Spielzustand ----------------------------------------
let state="title", paused=false, lvlIdx=0, L=null, P=null, cam={x:0,y:0,look:0};
let ents=[], parts=[], pops=[], tick=0, freeze=0, trauma=0, banner=0, winT=0, deadT=0, levelTime=0;
const SOLID=new Set(["#","B","?","P","E","I","K","N","U","X"]);
const ITEM_OF={P:"shield",K:"mega",N:"nova",U:"shoes"};
const PLAT_W=3, PLAT_SPD_H=2.2, PLAT_SPD_V=1.8, PLAT_RANGE=12;

let playOpts={};
function loadLevel(i){ startLevel(decodeLevel(LEVELS[i]),{idx:i}); }
function restartLevel(){ startLevel(playOpts.src,playOpts); }
function padTop(src){ // Luft nach oben, damit man nicht an die unsichtbare Levelgrenze stößt
  const R=src.rows, W=R[0].length, st=c=>"#BIKNUP?-EXWDO<>".includes(c); let top=R.length;
  for(let y=1;y<R.length&&top===R.length;y++) for(let x=0;x<W;x++) if(st(R[y][x])&&!st(R[y-1][x])){ top=y; break; }
  const pad=Math.max(0,7-top); if(!pad) return src;
  return Object.assign({},src,{rows:Array(pad).fill(".".repeat(W)).concat(R), padded:pad}); }
function startLevel(src,opts={}){ if(!(MP.inGame&&MP.cfg&&MP.cfg.m==="party")) setFit(19);
  playOpts=Object.assign({},opts,{src}); lvlIdx=opts.idx??-1; ensureBG(src.theme);
  if(opts.spawn&&!opts.padApplied){ const ps=padTop(src); if(ps.padded){ opts=Object.assign({},opts,{spawn:{x:opts.spawn.x,y:opts.spawn.y+ps.padded},padApplied:true}); playOpts=Object.assign({},opts,{src}); } }
  src=padTop(src);
  const H=src.rows.length, W=src.rows[0].length;
  const grid=new Uint8Array(W*H); const code=c=>c.charCodeAt(0);
  L={W,H,grid,name:src.name,coinsTotal:0,coins:0,stars:[false,false,false],starTotal:0,bumps:new Map(),
     lives:opts.mp||opts.test?null:3,
     start:{x:2,y:H-4},check:null};
  ents=[]; parts=[]; pops=[];
  let si=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const ch=src.rows[y][x]; let t="."; const mt=mechDecode(ch,x,y);
    if(mt!==null) t=mt; else switch(ch){
      case "?": L.coinsTotal++; t=ch; break;
      case "#":case "B":case "P":case "K":case "N":case "U":case "-":case "^":case "v":case "I":case "L":case "|":case "X": t=ch; break;
      case "H": t="#"; (L.hotCells||(L.hotCells=[])).push([x,y]); break;      // Glutfeld (Boden, heizt sich auf)
      case "Q": ents.push(mkPlat("s",x,y)); break;                                // sinkende Basaltscholle
      case "G": (L.genSlots||(L.genSlots=[])).push({x:x+0.5,y:y+1}); break;    // Platz für einen Schildgenerator
      case "s": ents.push(mkEnemy("spiky",x,y)); break;
      case "i": ents.push(mkEnemy("icicle",x,y)); break;
      case "f": t="L"; ents.push(mkEnemy("fireball",x,y)); break;
      case "u": ents.push(mkEnemy("drone",x,y)); break;
      case "Z": { const b=mkEnemy("boss",x,y); ents.push(b); L.hasBoss=true; L.boss=b; b.st="walk"; b.nextAtk=0; break; }
      case "M": ents.push(mkPlat("h",x,y)); break;
      case "V": ents.push(mkPlat("v",x,y)); break;
      case "o": ents.push({k:"coin",x:x+0.5,y:y+0.5}); L.coinsTotal++; break;
      case "*": ents.push({k:"star",x:x+0.5,y:y+0.5,idx:0}); si++; break;
      case "g": ents.push(mkEnemy("glorp",x,y)); break;
      case "j": ents.push(mkEnemy("hopper",x,y)); break;
      case "C": ents.push({k:"check",x:x+0.5,y:y+1,on:false}); break;
      case "F": ents.push({k:"rocket",x:x+0.5,y:y+1}); break;
      case "T": ents.push({k:"door",x:x+0.5,y:y+1,hold:0}); break;
      case "S": L.start={x:x+0.5,y:y+1}; break;
    }
    grid[y*W+x]=code(t);
  }
  { const li=opts.idx!=null&&opts.idx>=0?opts.idx:(opts.lvIdx!=null&&opts.lvIdx>=0?opts.lvIdx:-1), lv=li>=0?LEVELS[li]:null; L.world=lv&&lv.id?clamp(parseInt(lv.id)||1,1,WORLDS.length):1; }
  mechInit(); arenaSetup();
  if(L.boss){ const w=L.world; L.boss.maxHp=L.boss.hp=[0,3,4,4,5,5][w]||6; L.boss.rageBase=w>=3?1:0; if(w===2){ L.boss.w=2.0; L.boss.h=2.1; } bossSetup(L.boss); L.boss.spdK=[0,0.8,0.95,1.08,1.22,1.36][w]||1+Math.min(7,w-1)*0.12; }
  L.starTotal=si; ents.filter(e=>e.k==="star").sort((a,b)=>a.x-b.x||a.y-b.y).forEach((e,i)=>{ const q=typeof STERN_PLATZ==="object"&&!opts.mp&&LEVELS[lvlIdx]&&STERN_PLATZ[LEVELS[lvlIdx].id]; e.idx=q?+q[i]:i; }); /* Nummer = Speicherplatz; gezeigt wird in der Reihenfolge des Weges (stStelle) */
  if(!opts.mp&&lvlIdx>=0&&LEVELS[lvlIdx]){ const have=idStars(LEVELS[lvlIdx].id), gone=opts.co?coStarsBoth(lvlIdx):have; L.stars=[0,1,2].map(i=>!!have[i]); ents=ents.filter(e=>!(e.k==="star"&&gone[e.idx])); } /* schon geholte Sterne bleiben geholt */
  if(opts.spawn) L.start=opts.spawn;
  else if(!src.rows.some(r=>r.includes("S"))){ // kein Start gesetzt -> erste Standfläche von links
    outer: for(let x=0;x<W;x++) for(let y=0;y<H-1;y++){ const c=String.fromCharCode(grid[y*W+x]), b=String.fromCharCode(grid[(y+1)*W+x]); if(!SOLID.has(c)&&(SOLID.has(b)||b==="-")){ L.start={x:x+0.5,y:y+1}; break outer; } } }
  // nicht in festem Boden starten
  for(let i=0;i<H&&overlapSolid(L.start.x,L.start.y,PW,PH);i++) L.start={x:L.start.x,y:Math.floor(L.start.y)-1};
  ents.forEach(e=>{ if(e.k==="enemy"&&!(e.type==="boss"&&e.sx!=null)){e.sx=e.x;e.sy=e.y;} });
  spawnPlayer(L.start); levelTime=0; SKIN_NEW=[]; banner=opts.test?0:2.6; state="play"; paused=false; winT=0; acc=0;
}
function tileAt(x,y){ if(x<0||x>=L.W) return 35; if(y<0||y>=L.H) return 46; return L.grid[y*L.W+x]; }
function tch(x,y){ return String.fromCharCode(tileAt(x,y)); }
function doorWarp(e){
  let best=null; for(const o of ents) if(o.k==="door"&&o!==e&&(o.x<L.W/2)!==(e.x<L.W/2)&&(!best||Math.abs(o.y-e.y)<Math.abs(best.y-e.y))) best=o;
  if(!best) return; const inward=best.x<L.W/2?1:-1; sparkle(P.x,P.y-0.5,"#8fe9ff",14);
  P.x=P.ox=best.x+inward*0.9; P.y=P.oy=best.y; P.vx=inward*Math.abs(P.vx); P.vy=0; P.face=inward;
  cam.x=cam.px=clamp(P.x-VIEW_W*0.42,0,Math.max(0,L.W-VIEW_W)); sparkle(P.x,P.y-0.5,"#8fe9ff",14); SFX.coin(); }
function setTile(x,y,c){ L.grid[y*L.W+x]=c.charCodeAt(0); tcInval(x,y); }
function solidAt(x,y){ return SOLID.has(tch(x,y)); }

function spawnPlayer(p){
  P={x:p.x,y:p.y,vx:0,vy:0,ox:p.x,oy:p.y,face:1,ground:false,lastGround:-99,lastPress:-99,shield:false,inv:0,
     sqx:1,sqy:1,walk:0,dead:false,airJumps:1,airT:0,blink:0,win:false,nova:0,shoes:0,blaster:true,mega:0};
  P.ground=landsWithin(0.05); if(P.ground) P.lastGround=tick;
  P.wait=!(typeof MP!=="undefined"&&MP.inGame); /* bis zur ersten Eingabe warten die Gegner, und nichts kann verletzen */
  const v=camView(P.x,P.y,1); cam.x=v.x; cam.y=v.y; cam.look=VIEW_W*0.08; cam.dn=null; cam.dnT=0; cam.px=cam.x; cam.py=cam.y;
}
function movePlat(e){ if(e.type==="krak") return;
  e.ox=e.x; e.oy=e.y; const blk=c=>SOLID.has(c)||c==="|";
  if(e.type==="s"){ const on=P.plat===e&&P.ground&&!P.dead||coOn()&&coStands(e), lim=e.sy+2.4; let ny=on?Math.min(lim,e.y+(e.y<e.sy+0.15?0.5:1.0)*TICK):Math.max(e.sy,e.y-1.3*TICK);
    if(on&&tick%6===0) parts.push({x:e.x+Math.random()*e.w,y:Math.min(e.y+0.4,e.sy+1.05),vx:(Math.random()-.5)*1.5,vy:-1.5-Math.random()*2,t:0,life:0.5,c:Math.random()<0.5?"#ffb347":"#ff6a2a",r:0.07,g:6});
    e.dx=0; e.dy=ny-e.y; e.y=ny; return; }
  if(e.type==="h"){ let nx=e.x+e.dir*PLAT_SPD_H*TICK; const col=e.dir>0?Math.floor(nx+e.w-1e-4):Math.floor(nx), row=Math.floor(e.y+0.01);
    if(col<0||col>=L.W||blk(tch(col,row))||Math.abs(nx-e.sx)>PLAT_RANGE){ e.dir*=-1; nx=e.x; }
    e.dx=nx-e.x; e.dy=0; e.x=nx; }
  else { let ny=e.y+e.dir*PLAT_SPD_V*TICK; let b=ny<1.2||ny>L.H-0.4||Math.abs(ny-e.sy)>PLAT_RANGE;
    for(let c=Math.floor(e.x);c<Math.floor(e.x)+e.w&&!b;c++){
      if(e.dir<0){ if(SOLID.has(tch(c,Math.floor(ny-1.05)))||tch(c,Math.floor(ny-0.01))==="|") b=true; }
      else if(blk(tch(c,Math.floor(ny+0.4)))) b=true; }
    if(b){ e.dir*=-1; ny=e.y; } e.dy=ny-e.y; e.dx=0; e.y=ny; }
}
function mkPlat(type,x,y){ return {k:"plat",type,x,y,sx:x,sy:y,ox:x,oy:y,w:PLAT_W,dir:type==="h"?1:-1,dx:0,dy:0}; }
function mkEnemy(type,x,y){ const b=type==="boss";
  if(type==="icicle") return {k:"enemy",type,x:x+0.5,y:y+0.92,w:0.5,h:0.88,vx:0,vy:0,ox:x+0.5,oy:y+0.92,alive:true,squash:0,t:0,st:"hang",dir:-1,hp:1,binv:0};
  if(type==="fireball") return {k:"enemy",type,x:x+0.5,y:y+1.25,w:0.66,h:0.66,vx:0,vy:0,ox:x+0.5,oy:y+1.25,alive:true,squash:0,t:-(0.3+hash(x,y)*0.9),st:"wait",dir:-1,hp:1,binv:0,hidden:true,base:y+1.25};
  if(type==="drone") return {k:"enemy",type,x:x+0.5,y:y+0.85,w:0.9,h:0.62,vx:0,vy:0,ox:x+0.5,oy:y+0.85,alive:true,squash:0,t:hash(x,y)*6,dir:-1,hp:1,binv:0};
  return {k:"enemy",type,x:x+0.5,y:y+1,vx:-1.5,vy:0,w:b?1.8:0.8,h:b?1.6:type==="glorp"?0.72:0.8,ox:x+0.5,oy:y+1,alive:true,squash:0,t:hash(x,y)*1.5,ground:false,dir:-1,hp:b?3:1,spd:b?1.6:0,binv:0}; }

// ---------- Kollision (achsengetrennt) --------------------------
function overlapSolid(x,y,w,h){ // Box: x=Mitte, y=Füße
  const x0=Math.floor(x-w/2+1e-4),x1=Math.floor(x+w/2-1e-4),y0=Math.floor(y-h+1e-4),y1=Math.floor(y-1e-4);
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++) if(solidAt(tx,ty)) return {tx,ty};
  return null;
}
function moveBody(b,w,h,dt,isPlayer){
  // X
  b.x+=b.vx*dt; let hit=overlapSolid(b.x,b.y,w,h); b.hitX=0;
  if(hit){ if(b.vx>0){ b.x=hit.tx-w/2-1e-4; b.hitX=1;} else if(b.vx<0){ b.x=hit.tx+1+w/2+1e-4; b.hitX=-1;} b.vx=0; }
  if(isPlayer){ b.x=clamp(b.x,w/2,L.W-w/2); if(b.y-h+b.vy*dt<0&&b.vy<0){ b.vy=0; b.boost=0; } }
  // Y
  const prevY=b.y; b.y+=b.vy*dt; b.ground=false; b.hitHead=null;
  if(b.vy>=0){ // fallen: Boden + Einweg-Plattformen
    const x0=Math.floor(b.x-w/2+1e-4),x1=Math.floor(b.x+w/2-1e-4);
    const ty0=Math.floor(prevY-1e-4), ty1=Math.floor(b.y);
    outer: for(let ty=Math.max(ty0,0);ty<=ty1;ty++){ for(let tx=x0;tx<=x1;tx++){ const c=tch(tx,ty);
      if((SOLID.has(c)||c==="-")&&prevY<=ty+0.02){ if(b.y>ty){ b.y=ty; b.vy=0; b.ground=true; break outer; } } } }
  } else {
    hit=overlapSolid(b.x,b.y,w,h);
    if(hit){
      if(isPlayer){ // Ecken-Korrektur
        for(let off=0.04;off<=CORNER;off+=0.04){ for(const s of [-1,1]){ if(!overlapSolid(b.x+s*off,b.y,w,h)){ b.x+=s*off; return; } } }
      }
      b.y=hit.ty+1+h; b.vy=0; b.hitHead=hit;
    }
  }
}

// Landet der Spieler innerhalb der Strecke d (Kacheln) unter seinen Füßen?
function landsWithin(d){ const x0=Math.floor(P.x-PW/2+1e-4), x1=Math.floor(P.x+PW/2-1e-4);
  for(let ty=Math.floor(P.y);ty<=Math.floor(P.y+d);ty++){ if(ty<P.y-1e-3) continue; for(let tx=x0;tx<=x1;tx++){ const c=tch(tx,ty); if(SOLID.has(c)||c==="-") return true; } }
  for(const e of ents) if(e.k==="plat"&&P.x+PW/2>e.x&&P.x-PW/2<e.x+e.w&&e.y>=P.y-0.01&&e.y<=P.y+d) return true; return false; }
// ---------- Update ----------------------------------------------
function onJump(){} /* jeder echte Absprung; Welt 12 hängt sich hier ein */
function step(){
  tick++;
  if(freeze>0){ freeze--; P.ox=P.x; P.oy=P.y; cam.px=cam.x; cam.py=cam.y; for(const e of ents){ if(e.ox!==undefined){ e.ox=e.x; e.oy=e.y; } } return; }
  levelTime+=TICK; if(typeof MP!=="undefined"&&MP.inGame&&MP.game&&MP.game.t0!=null){ const tg=(performance.now()-MP.game.t0)/1000, d=tg-levelTime; levelTime=Math.abs(d)>0.25?tg:levelTime+d*0.1; }
  const inp=readInput();
  if(P.wait&&(inp.left||inp.right||inp.jumpHeld||input.jumpEdge||input.fireEdge)) P.wait=false; if(P.wait&&P.inv>0) P.inv+=TICK;
  if(input.jumpEdge){ P.lastPress=tick; input.jumpEdge=false; }
  if(P.dead&&coOn()){ coDead(); return; } if(P.dead){ P.ox=P.x; P.oy=P.y; deadT+=TICK; P.vy+=G_RISE*0.9*TICK; P.y+=P.vy*TICK; if(L.lives===0){ if(deadT>0.95) overStart(); } else if(deadT>1.4){ respawn(); } updateParts(); return; }
  if(P.win){ updateWin(); updateParts(); return; }
  P.ox=P.x; P.oy=P.y; mechPre();
  for(const e of ents) if(e.k==="plat") movePlat(e);
  if(P.plat&&P.ground){ const pl=P.plat;
    if(P.x+PW/2>pl.x-0.05&&P.x-PW/2<pl.x+pl.w+0.05){ const ox=P.x; P.x+=pl.dx; if(overlapSolid(P.x,P.y,PW,PH)) P.x=ox; P.y=pl.y; if(overlapSolid(P.x,P.y,PW,PH)){ P.y=pl.y+0.5; P.plat=null; } }
    else P.plat=null; }
  if(mechHold(inp)){ stepRest(inp); return; }
  // horizontal
  const dir=(inp.right?1:0)-(inp.left?1:0); const onIce=P.ground&&!P.plat&&tch(Math.floor(P.x),Math.floor(P.y+0.05))==="I";
  const accM=P.ground?(onIce?0.22:1):AIR_MULT, decM=P.ground?(onIce?0.07:1):AIR_MULT;
  if(dir!==0){ P.face=dir; const turning=Math.sign(P.vx)===-dir&&P.vx!==0; const a=turning?DEC_GROUND*1.4*(onIce?0.18:1)/accM:ACC_GROUND; P.vx+=dir*a*accM*TICK; const rk=RUN*mpRunK(); P.vx=clamp(P.vx,-rk,rk); }
  else { const d=DEC_GROUND*decM*TICK; P.vx=Math.abs(P.vx)<=d?0:P.vx-Math.sign(P.vx)*d; }
  if(P.bounceT>0){ P.bounceT-=TICK; if(dir!==0) P.vx=dir*Math.max(Math.abs(P.vx),RUN*mpRunK()); } /* nach Trampolin/Geysir volle Luftsteuerung */
  // Sprung (Coyote + Buffer, feste Höhe)
  if(P.ground&&P.vy>=0) P.lastGround=tick;
  if(tick-P.lastPress<=BUFFER && tick-P.lastGround<=COYOTE){
    P.vy=-V_JUMP; P.lastPress=-999; P.lastGround=-999; P.ground=false; P.sqT=1.1; SFX.jump(); dust(P.x,P.y,4); onJump(); DIAG.jAt=performance.now();
  } else if(P.lastPress===tick && !P.ground && P.airJumps>0 && !(P.vy>0 && landsWithin(P.vy*TICK*BUFFER+0.05))){ // Doppelsprung (Rucksack-Düse)
    P.airJumps--; P.lastPress=-999; onJump(); P.boost=JET_T; P.jetT=0.42; DIAG.jAt=performance.now(); if(P.vy>0) P.vy*=0.25; P.sqT=1.08; SFX.jet(COSM.jet.cur());
    if(dir!==0) P.vx=dir*Math.max(Math.abs(P.vx),RUN*mpRunK()*0.75);
  }
  // Schwerkraft
  if(P.boost>0){ P.boost-=TICK; P.vy=Math.max(-JET_V,P.vy-JET_ACC*TICK); if(COSM.jet.cur()==="std") jetPuff(P.x,P.y,2); }
  else { let g=P.vy>0?G_FALL:G_RISE; if(Math.abs(P.vy)<APEX_V) g*=APEX_HANG; if(P.shoes>0) g*=0.6; g=mechGravity(g); P.vy=Math.min(P.vy+g*TICK,mechMaxFall(P.shoes>0?MAX_FALL*0.7:MAX_FALL)); mechAfterGravity(); }
  if(P.jetT>0){ P.jetT-=TICK; if(P.ground||P.vy>1||P.dead) P.jetT=0; else jetEmit(COSM.jet.cur(),P.x,P.y,P.face); } /* gekaufte Spuren laufen über den ganzen Aufstieg */
  const wasGround=P.ground, vyBefore=P.vy, feetBefore=P.y;
  moveBody(P,PW,PH,TICK,true);
  if(!P.ground){ P.plat=null; if(P.vy>=0) for(const e of ents){ if(e.k!=="plat") continue;
      if(P.x+PW/2>e.x&&P.x-PW/2<e.x+e.w&&feetBefore<=e.y+0.05+Math.max(0,e.dy)&&P.y>=e.y-0.001){ P.y=e.y; P.vy=0; P.ground=true; P.plat=e; break; } } }
  else P.plat=null;
  /* wer dauerhaft gegen die Decke gedrückt wird, stößt nur einmal an */ if(P.hitHead){ const neu=!(tick-P.hhT<10&&tick>=P.hhT); P.hhT=tick; const ty=P.hitHead.ty, cxT=Math.floor(P.x); if(neu) bumpBlock(solidAt(cxT,ty)?cxT:P.hitHead.tx,ty); }
  if(P.ground&&!wasGround){ const imp=clamp(vyBefore/MAX_FALL,0,1); if(P.airT>0.12){ if(tick-P.lastPress>BUFFER) P.sqT=0.93-0.07*imp; dust(P.x,P.y,2+imp*5|0);} }
  if(P.ground&&tick-P.lastPress<=BUFFER&&tick-P.lastPress>0){ P.vy=-V_JUMP; P.lastPress=-999; P.lastGround=-999; P.ground=false; P.plat=null; P.airJumps=1; P.sqT=1.1; SFX.jump(); dust(P.x,P.y,4); onJump(); DIAG.jAt=performance.now(); }
  P.airT=P.ground?0:P.airT+TICK;
  if(P.ground){ P.airJumps=1; P.boost=0; }
  if(P.hitHead) P.boost=0;
  P.walk+= P.ground? Math.abs(P.vx)*TICK*1.6 : 0; if(P.ground&&Math.abs(P.vx)<0.3) P.walk+=(Math.round(P.walk)-P.walk)*0.2; /* im Stehen Beine schließen */
  stepRest(inp); }
function mechHold(){ return false; } /* Ranke oder Blase trägt den Spieler: 45-system2.js */
function stepRest(inp){
  P.sqT=lerp(P.sqT??1,1,0.16); P.sqy=lerp(P.sqy,P.sqT,0.35); P.sqx=1+(1-P.sqy)*0.75;
  if(P.inv>0) P.inv-=TICK; if(P.fireCd>0) P.fireCd-=TICK;
  if(P.nova>0){ P.nova-=TICK; if(P.nova<2.5&&P.nova>0&&(P.nova*2|0)!==((P.nova+TICK)*2|0)) tone(740,0.07,"triangle",520,0.09); /* hörbarer Countdown */ if(tick%8===0) parts.push({x:P.x+(Math.random()-.5)*0.6,y:P.y-Math.random()*0.9,vx:0,vy:-1,t:0,life:0.4,c:`hsl(${(tick*3)%360},100%,70%)`,r:0.06,star:true}); }
  if(P.mega>0) P.mega-=TICK;
  if(P.shoes>0){ P.shoes-=TICK; if(!P.ground&&tick%4===0) parts.push({x:P.x,y:P.y,vx:0,vy:0.5,t:0,life:0.35,c:"#9fd0ff",r:0.07}); }
  if(input.fireEdge){ input.fireEdge=false; fire(); }
  // Stacheln
  { const x0=Math.floor(P.x-PW/2+0.1),x1=Math.floor(P.x+PW/2-0.1),ty0=Math.floor(P.y-PH),ty1=Math.floor(P.y-0.01);
    for(let ty=ty0;ty<=ty1;ty++)for(let tx=x0;tx<=x1;tx++){ const c=tch(tx,ty); if(c==="^"&&P.y>ty+0.45) hurt(); else if(c==="v"&&P.y-PH<ty+0.6) hurt(); } }
  { const x0=Math.floor(P.x-PW/2+0.12),x1=Math.floor(P.x+PW/2-0.12),ty0=Math.floor(P.y-PH),ty1=Math.floor(P.y-0.01);
    for(let ty=ty0;ty<=ty1;ty++)for(let tx=x0;tx<=x1;tx++) if(tch(tx,ty)==="L" && P.y>ty+0.4) die(false,true); }
  if(P.y>L.H+1.5) die(true);
  // Entities
  for(const e of ents){ if(P.wait&&e.k==="enemy"&&e.type!=="boss"&&!P.dead||bossSleeps(e)){ e.ox=e.x; e.oy=e.y; continue; } updateEnt(e); }
  { let n=0; for(const e of ents) if(!e.gone) ents[n++]=e; ents.length=n; }
  updateParts();
  // Kamera
  updateCam();
}
function spawnItem(tx,ty,c){ ents.push({k:"item",type:ITEM_OF[c],x:tx+0.5,y:ty,vx:c==="K"?0:2.2,vy:-4,emerge:0.5,ox:tx+0.5,oy:ty,iid:tx+","+ty}); }
function bumpBlock(tx,ty){
  const c=tch(tx,ty); SFX.bump(); if(c==="#") return; L.bumps.set(tx+","+ty,1); tcInval(tx,ty,0);
  if(c==="?"){ setTile(tx,ty,"E"); collectCoin(tx+0.5,ty-0.4,true); }
  else if(ITEM_OF[c]){ setTile(tx,ty,"E"); spawnItem(tx,ty,c); SFX.power(); }
  // Gegner oben drauf werden umgestoßen
  for(const e of ents) if(e.k==="enemy"&&e.alive&&e.type!=="boss"&&Math.abs(e.x-(tx+0.5))<0.9&&Math.abs(e.y-ty)<0.15) killEnemy(e,true);
}
function collectCoin(x,y,fromBlock){
  L.coins++; SFX.coin(); sparkle(x,y,"#ffd45a",6);
  if(fromBlock) pops.push({x,y,vy:-9,t:0});
}
const POWER_INFO={shield:["Shield"],blaster:["Blaster"],mega:["Mega-Blaster"],nova:["Supernova"],shoes:["Antigrav Boots"]};
let toast=null;
function givePower(t){ SFX.power(); P.sqT=0.88; toast={type:t,end:performance.now()+2600};
  if(t==="shield"){ P.shield=true; sparkle(P.x,P.y-0.5,"#8fe9ff",18); }
  else if(t==="blaster"||t==="mega"){ P.blaster=true; P.mega=12; sparkle(P.x,P.y-0.5,"#ff7ae0",22); }
  else if(t==="nova"){ P.nova=9; sparkle(P.x,P.y-0.5,"#fff38a",26); }
  else if(t==="shoes"){ P.shoes=15; sparkle(P.x,P.y-0.5,"#9fd0ff",18); } }
/* Blaster ist immer dabei: höchstens 3 Schüsse gleichzeitig; Mega-Blaster (Item) schießt 12 s lang dreifach und durchschlagend */
function fire(){ if(P.dead||P.win||P.fireCd>0) return; const mega=P.mega>0; if(ents.filter(e=>e.k==="shot"&&!e.gh).length>=(mega?9:3)) return;
  P.fireCd=mega?0.22:0.3; const x=P.x+P.face*0.74, y=P.y-0.45, gun=curBlaster(); /* Mündung des Blasters */
  for(const vy of mega?[-3.2,0,3.2]:[0]) ents.push({k:"shot",gun,mo:(P.tipH||0.62)-0.62 /* nur Optik: Höhe der Mündung je Skin */,x,y,vx:P.face*14+P.vx*0.3,vy,life:0.85,ox:x,oy:y,pierce:mega,hit:mega?new Set():null}); SFX.blast(gun,mega); }
function bossW(e){ return e.world||(L&&L.world)||1; }
function hitBoss(e,dmg,shot){ if(e.binv>0) return;
  if(bossW(e)>=2&&!bossVulnerable(e)&&e.hp>0.01){ if(!shot||tick%6===0){ SFX.crack(); sparkle(e.x,e.y-e.h,bossW(e)===2?"#dff6ff":bossW(e)===3?"#ffb347":"#c8a8ff",5); } if(shot) e.binv=0.05; return; } /* Frost Golem: Panzer, nur benommen verwundbar */ const hp0=e.hp; e.hp=Math.max(0,e.hp-dmg); bossSplit(e,hp0,e.hp); e.binv=shot?0.12:1.1; SFX.stomp(); sparkle(e.x,e.y-1,BOSS_SPK[(bossW(e)||1)-1],shot?5:16);
  if(bossW(e)>=3&&e.hp>0.01){ e.stunDmg=(e.stunDmg||0)+dmg; if(!shot||e.stunDmg>=1){ e.stunDmg=0; bossHurtFx(e); } }
  else if(bossW(e)===2&&e.hp>0.01){ e.stunDmg=(e.stunDmg||0)+dmg; if(!shot||e.stunDmg>=1){ trauma=Math.min(1,trauma+0.35); e.st="hurt"; e.t=0; e.vy=-4; e.vx=(e.x<P.x?-1:1)*2.5; e.stunDmg=0; SFX.bossHurt(); SFX.shatter(); for(let i=0;i<10;i++) parts.push({x:e.x+(Math.random()-.5)*1.6,y:e.y-1.2-Math.random()*0.8,vx:(Math.random()-.5)*7,vy:-2-Math.random()*5,t:0,life:0.6,c:i%2?"#e8fbff":"#8fd8ff",r:0.09,g:20}); } }
  else if(!shot){ trauma=Math.min(1,trauma+0.35); e.st="hurt"; e.t=0; e.vy=-7; e.vx=(e.x<P.x?-1:1)*4; SFX.bossHurt(); }
  if(e.hp<=0.01){ killEnemy(e,true); L.bossDead=true; SFX.win(); trauma=0.9; freeze=10; for(let i=0;i<4;i++) sparkle(e.x+(Math.random()-.5)*1.5,e.y-1-Math.random(),["#b6ff7a","#ffd45a","#ffffff","#ff8fda"][i],18);
    ents=ents.filter(o=>o.k!=="goo"&&o.k!=="wave"); for(const o of ents) if(o.sun&&o.alive) killEnemy(o,true); for(const o of ents) if(o.temp||o.k==="boulder"||o.k==="laser") o.gone=true; for(const o of ents) if(o.k==="gen") o.alive=false; } }
function bossSplit(){} /* früher: Schleim teilt sich */
// Frost Golem (Welt 2): stampft heran, nimmt Anlauf und rast los. Wer drüberspringt, lässt ihn gegen die Wand krachen → benommen, dann verwundbar.
function golemArena(e,gy){ if(e.ax0!=null) return; let a=Math.floor(e.x), b=a; gy=gy??Math.floor(e.y-0.5); const wall=c=>SOLID.has(c)&&c!=="X"; while(a>0&&!wall(tch(a-1,gy))) a--; while(b<L.W-1&&!wall(tch(b+1,gy))) b++; e.ax0=a; e.ax1=b+1; }
function golemIcicles(e,tx,n){ golemArena(e); for(let i=0;i<n;i++){ const x=clamp(tx+(i-(n-1)/2)*2.6+(Math.random()-.5)*0.8,e.ax0+1,e.ax1-1), c=mkEnemy("icicle",Math.floor(x),Math.floor(e.y-8.5));
    c.x=c.sx=x; c.sy=c.y; c.st="shake"; c.t=-0.5-i*0.18; c.temp=true; c.gy=e.y;
    for(let y=Math.floor(c.y)+1;y<e.y;y++){ const q=tch(Math.floor(x),y); if(SOLID.has(q)||q==="-"){ c.gy=y; c.t-=0.3; break; } } /* Plattform darunter: Schatten dort, und mehr Zeit zum Ausweichen, weil der Fallweg kürzer ist */
    ents.push(c); } }
function golemThrow(e){ const ph2=e.hp<=(e.maxHp||4)/2+1e-6, x=e.x+e.dir*0.6, y=e.y-2.6, tx=aimP().x+aimErr(e); SFX.bossHurt();
  const m=(e.throwN=((e.throwN|0)+1+((Math.random()*2)|0))%3); let vx,vy,bnc,r=0.55;
  if(m===0){ vy=-(10+Math.random()*2.5); const ft=(-vy+Math.sqrt(vy*vy+2*30*2.6))/30; vx=clamp((tx-x)/ft,-13,13); bnc=0.25; r=0.65; }  // hoher Bogen, landet beim Spieler
  else if(m===1){ vy=-2.5; vx=e.dir*(ph2?11:9.5); bnc=0.1; r=0.48; }                                                      // flacher, schneller Roller
  else { vy=-7; vx=e.dir*(5.5+Math.random()*2); bnc=0.62; }                                                                 // Hüpfer
  ents.push({k:"boulder",x,y,ox:x,oy:y,vx,vy,r,rot:0,life:6,bnc}); }
function golemBreakPillar(e){ const c=Math.floor(e.x+e.dir*(e.w/2+0.35)); let n=0; for(let y=Math.floor(e.y-2.6);y<=Math.floor(e.y-0.2);y++) if(tch(c,y)==="X"){ setTile(c,y,"."); n++;
    for(let i=0;i<6;i++) parts.push({x:c+Math.random(),y:y+Math.random(),vx:(Math.random()-.5)*8,vy:-3-Math.random()*5,t:0,life:0.8,c:i%2?"#e8fbff":"#8fd8ff",r:0.1,g:20}); } if(n) SFX.shatter(); }
function golemRegrow(){ for(const [x,y] of L.pillars||[]){ if(Math.abs(P.x-(x+0.5))<0.9&&P.y>y&&P.y-PH<y+1){ if(!coOn()) continue; /* zu zweit wächst sie überall zugleich und hebt einen an */ P.y=P.oy=Math.min(...L.pillars.filter(q=>q[0]===x).map(q=>q[1])); P.vy=0; } if(L.boss&&Math.abs(L.boss.x-(x+0.5))<1.4) continue; if(tch(x,y)!=="X"){ setTile(x,y,"X"); sparkle(x+0.5,y+0.5,"#dff6ff",6); } } SFX.crack(); }
function golemCrash(e,tg,bounce){ const ph2=e.hp<=(e.maxHp||4)/2+1e-6; golemBreakPillar(e); trauma=Math.min(1,trauma+0.75); freeze=6; SFX.slam(); SFX.shatter(); dust(e.x+e.dir*0.9,e.y,10);
  for(let i=0;i<14;i++) parts.push({x:e.x+e.dir*1.0,y:e.y-0.4-Math.random()*1.6,vx:-e.dir*(1+Math.random()*5),vy:-2-Math.random()*5,t:0,life:0.7,c:i%3?"#e8fbff":"#8fd8ff",r:0.08,g:20});
  golemIcicles(e,tg.x+aimErr(e),ph2?2:1); }
function updateGolem(e,tg,face){ const mh=e.maxHp||4, ph=bossPhase(e), ph2=ph>=2; bossPhaseCheck(e); if(ph2&&!e.regrown){ e.regrown=true; golemRegrow(); }
  golemArena(e);
  switch(e.st){
    case "walk": { let room=0; { const gy=Math.floor(e.y-0.5); let c=Math.floor(e.x); while(room<30&&!SOLID.has(tch(c+face*(room+1),gy))) room++; room+=face>0?(c+1-e.x):(e.x-c); } // zu nah an der Wand: erst Abstand holen, sonst werfen/stampfen
      if(room<4.5){ e.dir=-face; e.vx=e.dir*(ph2?2.4:2); if(e.t>1.4){ e.t=0; e.st=tg.d>2.5?"throwWind":"jumpWind"; } break; } }
      e.dir=face; e.vx=e.dir*(ph2?1.6:1.2); if(Math.floor(e.t*2.2)!==Math.floor((e.t-TICK)*2.2)){ trauma=Math.min(1,trauma+0.12); SFX.slam(); dust(e.x,e.y,3); }
      if(tg.y<e.y-2.6&&e.t>1.2){ e.st="jumpWind"; e.t=0; break; }
      if(e.t>(ph2?0.5:0.75)){ e.atk=((e.atk|0)+1)%3; e.t=0; e.dir=face; if(e.atk===2&&tg.d>3){ e.st="throwWind"; } else { e.st="chargeWind"; SFX.bossRoar(); } } break;
    case "throwWind": e.vx=0; e.dir=face; if(e.t>(ph2?0.72:0.9)){ golemThrow(e); if(ph>=3&&!e.thrown2){ e.thrown2=true; e.t=0.1; } else { e.thrown2=false; e.st="land"; e.t=0.15; } } break;
    case "chargeWind": e.vx=0; e.dir=e.t<0.25?face:e.dir; e.squash=Math.min(0.7,e.t*1.4); if(tick%3===0) parts.push({x:e.x-e.dir*0.9,y:e.y-0.05,vx:-e.dir*(2+Math.random()*3),vy:-1-Math.random()*2,t:0,life:0.4,c:"#e8fbff",r:0.08,g:10});
      if(e.t>(ph2?0.85:1.1)){ e.st="charge"; e.t=0; SFX.jump(); } break;
    case "charge": e.vx=e.dir*(ph2?12.5:11); if(tick%2===0) parts.push({x:e.x-e.dir*0.8,y:e.y-0.1-Math.random()*0.3,vx:-e.dir*3,vy:-Math.random()*2,t:0,life:0.35,c:"#cfefff",r:0.07});
      if(e.hitX&&e.t<0.25){ e.st="land"; e.t=0.2; e.bounced=false; trauma=Math.min(1,trauma+0.2); SFX.slam(); break; } // zu kurzer Anlauf: nur abprallen
      if(e.hitX||e.t>6){ if(e.hitX&&ph2&&!e.bounced&&(ph>=3||Math.random()<0.4)){ e.bounced=true; golemCrash(e,tg,true); e.vx=-e.dir*2; e.vy=-3; e.dir=-e.dir; e.st="chargeWind"; e.t=0.15; /* der zweite Anlauf braucht genug Vorwarnung */ }
        else if(e.hitX){ e.bounced=false; e.st="stun"; e.t=0; e.vx=-e.dir*2.5; e.vy=-4; e.stunDmg=0; golemCrash(e,tg); } else { e.bounced=false; e.st="land"; e.t=0; } } break;
    case "stun": e.vx*=0.9; if(e.t>[0,2.8,2.4,2.0][ph]){ e.st="land"; e.t=0.3; } break;
    case "jumpWind": e.vx=0; e.squash=Math.min(1,e.t/0.5); if(e.t>0.5){ e.st="jump"; e.t=0; e.vy=-9; e.vx=0; SFX.jump(); } break;
    case "jump": if(e.ground&&e.t>0.15){ e.st="land"; e.t=0; e.vx=0; trauma=Math.min(1,trauma+0.6); SFX.slam(); dust(e.x-0.8,e.y,6); dust(e.x+0.8,e.y,6);
        for(const d of [-1,1]) ents.push({k:"wave",x:e.x+d*1.1,y:e.y,dir:d,life:2.2,ox:e.x+d*1.1,oy:e.y}); golemIcicles(e,tg.x,ph2?3:2); } break;
    case "land": e.vx=0; if(e.t>0.6){ e.st="walk"; e.t=0; } break;
    case "hurt": e.vx*=0.9; if(e.t>0.6){ e.st="walk"; e.t=0; e.dir=face; } break;
    default: e.st="walk"; e.t=0;
  }
  e.vy=Math.min(e.vy+G_RISE*0.8*TICK,MAX_FALL); moveBody(e,e.w,e.h,TICK,false);
  if(e.st!=="chargeWind"&&e.st!=="jumpWind") e.squash=Math.max(0,(e.squash||0)-TICK*4);
  bossContact(e); }
const BOSS2={}; /* Bosse ab Welt 9: {setup,update,contact,draw,vul,hurt,cup} */
function updateBoss(e){ // Kampf je Welt: 1 in 34, 2 hier, 3/4 in 16, 5–8 in 19–22
  if(!e.seen&&!mpA()&&(coOn()||Math.abs(P.x-e.x)>=VIEW_W*0.55)){ e.ox=e.x; e.oy=e.y; return; } /* bis man sich begegnet, bleibt er an seinem Platz: sonst zieht er ungesehen davon und bleibt außerhalb des Bildes stehen */
  e.t+=TICK; if(e.binv>0) e.binv-=TICK; const tP=coOn()?coTg():P, tg={x:tP.x,y:tP.y,d:Math.abs(tP.x-e.x)}; const mh=e.maxHp||3, rage=Math.min(2,(e.rageBase||0)+Math.floor((mh-Math.ceil(e.hp))*3/mh)), face=tg.x<e.x?-1:1;
  if(!e.seen&&tg.d<VIEW_W*0.55){ e.seen=true; SFX.bossIntro(); trauma=0.4; }
  if(MP.inGame&&!e.seen){ if(bossW(e)<3){ e.vx=0; e.vy=Math.min(e.vy+G_RISE*0.8*TICK,MAX_FALL); moveBody(e,e.w,e.h,TICK,false); } return; }
  if(bossW(e)===2){ updateGolem(e,tg,face); return; }
  if(bossW(e)===3){ updateWorm(e,tg,face); return; }
  if(bossW(e)===4){ updateShip(e,tg,face); return; }
  if(bossW(e)===5){ updateStorm(e,tg,face); return; }
  if(bossW(e)===6){ updateWarden(e,tg,face); return; }
  if(bossW(e)===7){ updateKraken(e,tg,face); return; }
  if(BOSS2[bossW(e)]){ BOSS2[bossW(e)].update(e,tg,face); return; }
  if(bossW(e)===8){ updateShepherd(e,tg,face); return; }
  updateKnight(e,tg,face);
}
function bossContact(e){
  if(!e.alive||P.dead||P.win) return;
  if(bossW(e)===1) return knightContact(e);
  if(bossW(e)===3) return wormContact(e);
  if(bossW(e)===4) return shipContact(e);
  if(bossW(e)===5) return stormContact(e);
  if(bossW(e)===6) return wardenContact(e);
  if(bossW(e)===7) return krakenContact(e);
  if(BOSS2[bossW(e)]) return BOSS2[bossW(e)].contact(e);
  if(bossW(e)===8) return shepherdContact(e);
  if(Math.abs(P.x-e.x)<(PW+e.w)/2-0.05&&P.y>e.y-e.h&&P.y-PH<e.y){
    if(P.vy>0&&P.oy<=e.y-e.h+0.5){ P.vy=-V_JUMP*0.85; P.airJumps=1; P.y=e.y-e.h; P.sqT=0.88; if(e.binv<=0) hitBoss(e,1); }
    else if(!(P.nova>0)&&!(bossW(e)===2&&e.st==="stun")) hurt(); }
}
function hurt(){
  if(P.inv>0||P.dead||P.win||P.nova>0||P.wait) return;
  if(P.shield){ P.shield=false; P.inv=1.6; SFX.hurt(); trauma=Math.min(1,trauma+0.25); sparkle(P.x,P.y-0.5,"#8fe9ff",14); return; }
  die(false);
}
function die(fell,lava){
  if(P.dead) return; if(lava) sparkle(P.x,P.y-0.3,"#ffb347",16); P.dead=true; deadT=0; P.vy=fell?-6:-11; P.vx=0; SFX.die(); trauma=0.6; freeze=fell?0:12; if(L.lives!=null) L.lives--;
}
function respawn(){
  mechReset();
  const sp=L.check||L.start;
  // lebende Gegner zurücksetzen
  if(!MP.inGame) for(const e of ents) if(e.k==="enemy"&&e.alive){ e.x=e.ox=e.sx; e.y=e.oy=e.sy; e.vx=-1.5; e.vy=0; e.dir=-1; e.t=0; if(e.type==="icicle"){ e.st="hang"; e.hidden=false; } if(MON[e.type]){ e.vx=0; e.cyc=0; e.shot=undefined; e.under=e.hard=e.on=e.up=e.swoop=false; } if(e.type==="fireball"){ e.st="wait"; e.hidden=true; e.t=-(0.3+hash(e.sx,e.sy)*1.8); } }
  ents=ents.filter(e=>e.type!=="krak"&&e.k!=="item"&&e.k!=="shot"&&e.k!=="goo"&&e.k!=="ember"&&e.k!=="wave"&&e.k!=="boulder"&&e.k!=="laser"&&e.k!=="dia"&&!e.sun&&!e.temp);
  if(!MP.inGame) bossRestart();
  for(const e of ents) if(e.k==="plat"){ e.x=e.ox=e.sx; e.y=e.oy=e.sy; e.dir=e.type==="h"?1:-1; e.dx=e.dy=0; }
  spawnPlayer(sp); P.inv=1.0;
}
function bossRestart(){ if(L.boss&&L.boss.alive){ const b=L.boss; b.hp=b.maxHp||3; b.st="walk"; b.t=0; b.binv=0; b.seen=false; b.vx=0; b.stunDmg=0; b.x=b.ox=b.sx??b.x; b.y=b.oy=b.sy??b.y; bossSetup(b); arenaReset(); } }
function killEnemy(e,flip){ e.alive=false; e.squash=0; e.flip=!!flip; e.vy=flip?-8:0; SFX.stomp(); sparkle(e.x,e.y-0.3,"#b6ff7a",10); }

/* Der Boss rührt sich erst, wenn sich die Wand hinter dem Spieler geschlossen hat */
function bossSleeps(e){ return e.type==="boss"&&e.alive&&(coOn()?coSleeps():!MP.inGame&&!!L.lock&&!L.lock.on); }
function updateEnt(e){
  if(e.m3){ updateMech(e); return; } /* Geschosse und Geräte der Welten ab 15 */
  const near=Math.abs(e.x-(cam.x+VIEW_W/2))<VIEW_W/2+5||(e.type==="boss"&&e.seen)||e.temp;
  switch(e.k){
  case "coin": if(Math.abs(P.x-e.x)<0.65&&Math.abs((P.y-PH/2)-e.y)<0.75){ collectCoin(e.x,e.y); e.gone=true; } break;
  case "star": if(Math.abs(P.x-e.x)<0.8&&Math.abs((P.y-PH/2)-e.y)<0.9){ L.stars[e.idx]=true; e.gone=true; SFX.star(); sparkle(e.x,e.y,"#ff9ee3",22); } break;
  case "check": if(coOn()){ coFlag(e); break; } if(!e.on&&Math.abs(P.x-e.x)<0.7&&P.y>e.y-2.5&&P.y<=e.y+0.2){ e.on=true; L.check={x:e.x,y:e.y}; SFX.check(); sparkle(e.x,e.y-2.2,"#7affd4",16);} break;
  case "door": { // Teleport-Tür: gegen die Wand laufen → bei der Tür auf der anderen Seite herauskommen
    const toWall=e.x<L.W/2?-1:1, d=readInput(), push=(toWall<0?d.left:d.right);
    if(!P.dead&&!P.win&&Math.abs(P.x-e.x)<0.8&&Math.abs(P.y-e.y)<0.7&&push){ e.hold+=TICK; if(e.hold>0.18){ e.hold=0; doorWarp(e); } } else e.hold=Math.max(0,e.hold-TICK*2);
    break; }
  case "rocket": if(Math.abs(P.x-e.x)<1.0&&P.y>e.y-2.6&&P.y<e.y+0.6&&(!L.hasBoss||L.bossDead)&&!coOn()){ startWin(e);} break;
  case "item": {
    e.ox=e.x;e.oy=e.y;
    if(e.emerge>0){ e.emerge-=TICK; e.y-=TICK*2; if(tick%3===0) parts.push({x:e.x+(Math.random()-.5)*0.6,y:e.y-0.2,vx:(Math.random()-.5)*2,vy:-2-Math.random()*2,t:0,life:0.45,c:e.type==="shield"?"#bff4ff":e.type==="nova"?"#fff38a":e.type==="shoes"?"#9fd0ff":"#ffb347",r:0.08,star:true}); break; }
    const spd=(e.type==="blaster"||e.type==="mega")?0:(e.type==="nova"?3:2.2);
    e.vy=Math.min(e.vy+G_RISE*0.6*TICK,12); moveBody(e,0.6,0.6,TICK,false); if(e.hitX) e.vx=-e.hitX*spd; else if(e.vx===0&&spd) e.vx=spd;
    if(e.type==="nova"&&e.ground) e.vy=-10;
    if(e.y>L.H+2) e.gone=true;
    if(Math.abs(P.x-e.x)<0.9&&Math.abs((P.y-PH/2)-(e.y-0.4))<0.95){ e.gone=true; givePower(e.type); }
    break; }
  case "goo": {
    e.ox=e.x; e.oy=e.y; e.vy+=28*TICK; e.x+=e.vx*TICK; e.y+=e.vy*TICK;
    if(solidAt(Math.floor(e.x),Math.floor(e.y))||e.y>L.H+1){ e.gone=true; sparkle(e.x,e.y-0.1,"#9dff6a",8); break; }
    if(Math.hypot(P.x-e.x,(P.y-PH/2)-e.y)<0.6) hurt(); break; }
  case "hot": updateHot(e); break;
  case "sbeam": case "geyser": case "firebar": case "gate": case "tele": case "bolt": case "diarain": case "dia": case "lantern": case "disc": case "rod": case "gice": case "wdecoy": case "thorn": case "cogp": case "mine": case "lbeam": case "rbeam": case "erupt": case "boom": case "scloud": case "dspike": case "ember": updateMech(e); break;
  case "gen": updateGen(e); break;
  case "laser": updateLaser(e); break;
  case "boulder": { e.ox=e.x; e.oy=e.y; e.life-=TICK; e.vy=Math.min(e.vy+30*TICK,20); e.x+=e.vx*TICK; e.y+=e.vy*TICK; e.rot+=e.vx*TICK/e.r;
    const fy=Math.floor(e.y); if(e.vy>0&&(SOLID.has(tch(Math.floor(e.x),fy))||tch(Math.floor(e.x),fy)==="-")){ e.y=fy; if(e.vy>4){ dust(e.x,e.y,4); if(hear(e.x,e.y)) SFX.slam(); } e.vy=e.vy>4?-e.vy*(e.bnc??0.3):0; }
    const wall=solidAt(Math.floor(e.x+Math.sign(e.vx)*e.r),Math.floor(e.y-e.r));
    const kill=()=>{ e.gone=true; if(hear(e.x,e.y)) SFX.shatter(); for(let i=0;i<10;i++) parts.push({x:e.x+(Math.random()-.5)*0.6,y:e.y-e.r,vx:(Math.random()-.5)*7,vy:-2-Math.random()*5,t:0,life:0.6,c:i%2?"#e8fbff":"#8fd8ff",r:0.09,g:20}); };
    if(wall||e.life<=0||e.y>L.H+1){ kill(); break; }
    if(!P.dead&&Math.abs(P.x-e.x)<e.r+PW/2-0.1&&P.y>e.y-e.r*2&&P.y-PH<e.y){ if(P.vy>0&&P.oy<=e.y-e.r*2+0.35){ P.vy=-V_JUMP*0.8; P.airJumps=1; kill(); } else hurt(); }
    break; }
  case "wave": {
    e.ox=e.x; e.oy=e.y; if(e.delay>0){ e.delay-=TICK; break; } e.life-=TICK; e.x+=e.dir*(L.world<=4?6.2:7.5)*TICK;
    const ahead=Math.floor(e.x+e.dir*0.3), gnd=tch(ahead,Math.floor(e.y+0.05));
    if(e.life<=0||solidAt(ahead,Math.floor(e.y-0.3))||!(SOLID.has(gnd)||gnd==="-")){ e.gone=true; break; }
    if(tick%3===0) parts.push({x:e.x,y:e.y-0.1,vx:-e.dir*1.5,vy:-2,t:0,life:0.35,c:"#d9cfee",r:0.1,g:4});
    /* baut sich erst auf: wer direkt daneben steht, hat noch Zeit zum Springen */ e.a=(e.a||0)+TICK; if(e.a>0.2&&Math.abs(P.x-e.x)<0.5&&P.y>e.y-0.75&&P.y<=e.y+0.1) hurt(); break; }
  case "shot": {
    e.ox=e.x; e.oy=e.y; e.life-=TICK; e.x+=e.vx*TICK; e.y+=(e.vy||0)*TICK;
    { const hx=Math.floor(e.x+Math.sign(e.vx)*0.15), hy=Math.floor(e.y-0.18); if(tch(hx,hy)==="W"){ e.gone=true; meltHit(hx,hy); break; } }
    if(solidAt(Math.floor(e.x+Math.sign(e.vx)*0.15),Math.floor(e.y-0.18))||e.life<=0){ e.gone=true; sparkle(e.x,e.y-0.2,"#ffb347",6); break; }
    if(tick%2===0) parts.push({x:e.x-Math.sign(e.vx)*0.2,y:e.y-0.18,vx:0,vy:0,t:0,life:0.18,c:"#ffcf7a",r:0.07});
    for(const o of ents) if(o.k==="enemy"&&o.alive&&!o.hidden&&!o.under&&Math.abs(o.x-e.x)<o.w/2+0.2&&e.y>o.y-o.h-0.1&&e.y-0.36<o.y){
      if(monWehrt(o,e)){ e.gone=true; break; }
      if(o.hard){ e.gone=true; SFX.crack(); sparkle(e.x,e.y-0.2,"#dff6ff",6); break; }
      if(e.pierce){ if(e.hit.has(o)) continue; e.hit.add(o); } else e.gone=true; if(o.type==="boss") hitBoss(o,0.2,true); else killEnemy(o,true); if(!e.pierce) break; }
    if(!e.gone) for(const o of ents) if(o.k==="gen"&&o.alive&&Math.abs(o.x-e.x)<0.5&&e.y>o.y-1.2&&e.y-0.36<o.y){ e.gone=true; hitGen(o,1); break; }
    break; }
  case "enemy": {
    e.ox=e.x; e.oy=e.y;
    if(!e.alive){ e.squash+=TICK; if(e.flip){ e.vy+=G_RISE*0.7*TICK; e.y+=e.vy*TICK; } if(e.squash>(e.flip?2:0.5)) e.gone=true; break; }
    if(!near&&!MP.inGame) break;
    if(e.type==="boss"){ updateBoss(e); break; }
    if(MON[e.type]){ e.ox=e.x; e.oy=e.y; updateMon(e); break; } /* 34-bosse-neu.js */
    if(e.type==="icicle"||e.type==="fireball"||e.type==="drone"){ updateSpecial(e); break; }
    e.t+=TICK;
    if(e.binv>0) e.binv-=TICK;
    if(e.type==="hopper"&&e.ground&&e.t>1.1){ e.t=0; const nx=Math.floor(e.x+e.dir*0.9), b=tch(nx,Math.floor(e.y+0.05)), w=tch(nx,Math.floor(e.y-0.5));
      if(!(SOLID.has(b)||b==="-")||SOLID.has(w)) e.dir*=-1; e.vy=-11; }
    e.vy=Math.min(e.vy+G_RISE*0.8*TICK,MAX_FALL);
    if(e.sun&&e.ground){ const tx=P.x; e.dir=tx<e.x?-1:1; if(Math.random()<0.02){ e.vy=-7.5; } }
    walkFree(e); const d0=e.dir; if(e.rest>0) e.rest--; const sp=e.rest>0&&!e.sun?0:e.type==="boss"?e.spd:e.sun?2.2:e.type==="hopper"?1.1:e.type==="spiky"?1.2:1.5; e.vx=e.dir*sp;
    moveBody(e,e.w,e.h,TICK,false);
    if(e.hitX) e.dir=-e.hitX;
    // Kante erkennen (am Boden umdrehen statt runterfallen)
    if(e.ground){ const ax=Math.floor(e.x+e.dir*(e.w/2+0.05)), ay=Math.floor(e.y+0.05); const below=tch(ax,ay);
      if(!(SOLID.has(below)||below==="-")) e.dir*=-1; } if(e.rest>0) e.dir=d0; else walkTurn(e,d0);
    if(e.y>L.H+2||tch(Math.floor(e.x),Math.floor(e.y-0.2))==="L"){e.gone=true;sparkle(e.x,e.y-0.3,"#ffb347",8);break;}
    // Spieler-Kontakt
    if(!P.dead&&Math.abs(P.x-e.x)<(PW+e.w)/2-0.05 && P.y>e.y-e.h && P.y-PH<e.y){
      if(P.nova>0&&e.type!=="boss"){ killEnemy(e,true); break; }
      if(e.type==="boss"&&P.vy>0&&P.oy<=e.y-e.h+0.45){ P.vy=-V_JUMP*0.85; P.airJumps=1; P.y=e.y-e.h; P.sqT=0.88; freeze=4; hitBoss(e,1); break; }
      if(P.vy>0 && P.oy<=e.y-e.h+0.35 && e.type!=="spiky" && e.type!=="boss"){ killEnemy(e,false); P.airJumps=1; P.vy=-V_JUMP*0.72; P.y=e.y-e.h; P.sqT=0.88;
        // Sprung halten / gepuffert -> voller Sprung
        if(readInput().jumpHeld||tick-P.lastPress<=BUFFER){P.vy=-V_JUMP;P.lastPress=-999;} }
      else hurt();
    }
    break; }
  }
}
function touchesP(e){ return !P.dead&&!e.hidden&&Math.abs(P.x-e.x)<(PW+e.w)/2-0.05&&P.y>e.y-e.h&&P.y-PH<e.y; }
function updateSpecial(e){
  e.t+=TICK; e.ox=e.x; e.oy=e.y;
  if(e.type==="icicle"){ // Eiszapfen: hängt, wackelt, fällt, zerspringt, wächst nach
    switch(e.st){
      case "hang": e.x=e.sx; e.y=e.sy; if(Math.abs(P.x-e.x)<3.2&&P.y>e.y-0.2&&P.y<e.y+12&&(MP.inGame||e.y-0.7>cam.y)){ /* fällt nie, solange er oben aus dem Bild ragt */ e.st="shake"; e.t=0; SFX.crack(); } break;
      case "shake": e.x=e.sx+Math.sin(e.t*70)*0.05; if(e.t>0.5){ e.st="fall"; e.t=0; e.x=e.sx; e.vy=0; } break;
      case "fall": e.vy=Math.min(e.vy+42*TICK,24); e.y+=e.vy*TICK; { const c=tch(Math.floor(e.x),Math.floor(e.y-0.05));
        if(SOLID.has(c)||c==="-"||c==="L"||e.y>L.H+1){ e.st="broken"; e.hidden=true; e.t=0; if(hear(e.x,e.y)) SFX.shatter(); for(let i=0;i<10;i++) parts.push({x:e.x+(Math.random()-.5)*0.4,y:Math.floor(e.y-0.05)-0.05,vx:(Math.random()-.5)*6,vy:-2-Math.random()*4,t:0,life:0.5,c:i%2?"#e8fbff":"#8fd8ff",r:0.07,g:20}); } } break;
      case "broken": if(e.temp){ e.gone=true; break; } if(e.t>3.2){ e.st="grow"; e.t=0; e.x=e.sx; e.y=e.sy; e.hidden=false; } break;
      case "grow": if(e.t>0.8){ e.st="hang"; e.t=0; } break; }
    if(e.st!=="grow"&&touchesP(e)){ if(P.nova>0) killEnemy(e,true); else hurt(); }
    return; }
  if(e.type==="fireball"){ // Lavaspringer: taucht auf, springt hoch, fällt zurück
    if(e.st==="wait"){ e.hidden=true; e.y=e.base; if(e.t>1.5){ e.st="fly"; e.t=0; e.hidden=false; e.vy=-Math.sqrt(2*26*4.9); if(hear(e.x,e.base)) SFX.splash(); sparkle(e.x,e.base-1.1,"#ffb347",6); } }
    else { e.vy+=26*TICK; e.y+=e.vy*TICK; if(e.vy>0&&e.y>=e.base){ e.y=e.base; e.st="wait"; e.t=0; e.hidden=true; sparkle(e.x,e.base-1.1,"#ff7a2a",5); }
      if(tick%3===0) parts.push({x:e.x+(Math.random()-.5)*0.3,y:e.y-0.3,vx:0,vy:0.5,t:0,life:0.3,c:Math.random()<0.5?"#ffb347":"#ff6a2a",r:0.08}); }
    if(touchesP(e)){ if(P.nova>0) killEnemy(e,true); else hurt(); }
    return; }
  if(e.type==="drone"){ // Flugdrohne: patrouilliert schwebend, kann man draufspringen
    e.x+=e.dir*2.1*TICK; const ahead=Math.floor(e.x+e.dir*0.55);
    if(Math.abs(e.x-e.sx)>3.5||solidAt(ahead,Math.floor(e.y-0.3))){ e.dir*=-1; e.x=clamp(e.x,e.sx-3.5,e.sx+3.5); }
    e.y=e.sy+Math.sin(e.t*2.4)*0.55; e.vy=Math.cos(e.t*2.4)*1.3;
    if(touchesP(e)){ if(P.nova>0){ killEnemy(e,true); return; }
      if(P.vy>0&&P.oy<=e.oy-e.h+0.4){ killEnemy(e,false); e.flip=true; e.vy=-2; P.airJumps=1; P.vy=-V_JUMP*0.72; P.y=e.y-e.h; P.sqT=0.88; if(readInput().jumpHeld||tick-P.lastPress<=BUFFER){P.vy=-V_JUMP;P.lastPress=-999;} }
      else hurt(); }
    return; }
}
function startWin(r){ P.win=true; winT=0; L.endT=levelTime; /* die Uhr läuft für Lifte und Figuren weiter, gezählt wird bis hierher */ P.vx=0; P.rocket=r; r.fly=0; r.ign=0; r.x0=P.x; r.y0=P.y; r.y1=r.y; r.gr0=P.ground; P.walk=0; if(Math.abs(r.x-P.x)>0.1) P.face=r.x>P.x?1:-1; SFX.win();
  if(playOpts.idx==null||playOpts.idx<0) return;
  const skinsBefore=unlockedSkinIds(); setTimeout(()=>skinCheckNew(skinsBefore),0);
  earn(L.coins); /* vor dem neuen Bestwert, sonst zählt das Startguthaben doppelt */
  const k=LEVELS[lvlIdx].id, prev=save.levels[k]||{stars:[false,false,false],done:false,bestTime:null,bestCoins:0};
  const wi=WORLDS.findIndex(w=>w.ids.includes(k)), ki=wi>=0?WORLDS[wi].ids.indexOf(k):0;
  mapPending={w:Math.max(0,wi),k:ki,unlock:!prev.done}; save.map={w:Math.max(0,wi),cur:ki};
  L.newBest=prev.bestTime!=null&&levelTime<prev.bestTime;
  prev.done=true; prev.stars=prev.stars.map((s,i)=>s||L.stars[i]); prev.bestCoins=Math.max(prev.bestCoins||0,L.coins);
  prev.bestTime=prev.bestTime?Math.min(prev.bestTime,levelTime):levelTime; save.levels[k]=prev; persist(); }
/* Einstieg: ducken, in die offene Luke springen, Luke zu, Zündung, Start */
const HATCH={saucer:0.98}, rkNow=()=>P&&P.rocket&&P.rocket.rk||COSM.rocket.cur(), hatchH=r=>HATCH[r&&r.rk||rkNow()]||1.35;
function winTimes(r){ const t0=r.gr0?0.18:0, tin=t0+0.52; return {t0,tin,ign:tin+0.3,go:tin+0.78}; }
function updateWin(){
  winT+=TICK; const r=P.rocket, W=winTimes(r), h=hatchH(); P.ox=P.x; P.oy=P.y;
  if(winT<W.t0){ P.sqy=1-0.2*Math.sin(Math.PI*winT/W.t0); P.sqx=2-P.sqy; }
  else if(winT<W.tin){ if(!r.hop){ r.hop=true; SFX.jump(); } const u=(winT-W.t0)/0.52, e=u*u*(3-2*u), z=clamp((u-0.4)/0.6,0,1), sc=1-0.68*z*z; P.ground=false; P.sqx=P.sqy=P.winS=sc; P.x=lerp(r.x0,r.x,e); P.y=lerp(r.y0,r.y-h+0.7*sc,u)-Math.sin(Math.PI*u)*Math.max(0.55,1.5-(r.y-r.y0)*0.5); }
  else { if(!P.hidden){ P.hidden=true; SFX.bump(); sparkle(r.x,r.y-h,"#fff3b0",10); }
    if(winT>W.ign&&!r.ign) SFX.launch(); rkFly(r,W); }
  if(winT>3.2&&state==="play"&&!playOpts.mp){ state="complete"; }
  updateCam();
}
/* Zündung und Flug einer Rakete */
function rkFly(r,W){ r.ox=r.x; r.oy=r.y; /* vorige Stelle für die Zwischenbilder; ohne das springt die Rakete */
    if(winT>W.ign){ r.ign=Math.min(1,(r.ign||0.01)+TICK*2.4); if(winT<W.go) trauma=Math.max(trauma,0.3); /* nur bei der Zündung, nicht während des ganzen Flugs */
      if(r.y>r.y1-2.5) for(const s of [-1,1]) if(Math.random()<0.8) parts.push({x:r.x+s*(0.1+Math.random()*0.35),y:r.y1-0.12,vx:s*(2+Math.random()*5.5),vy:-0.2-Math.random()*1.1,t:0,life:0.7+Math.random()*0.5,c:Math.random()<0.5?"rgba(235,240,255,.75)":"rgba(196,206,240,.7)",r:0.2+Math.random()*0.2}); }
    if(winT>W.go){ r.fly+=TICK; r.vy=(r.vy||0)-TICK*(7+r.fly*24); r.y+=r.vy*TICK;
      if(r.y<r.y1-2.6) for(let i=0;i<2;i++) parts.push({x:r.x+(Math.random()-.5)*0.4,y:r.y+0.5+Math.random()*0.4,vx:(Math.random()-.5)*1.6,vy:1.5+Math.random()*2,t:0,life:0.65,c:Math.random()<.45?"#ffc861":"rgba(225,232,255,.7)",r:0.2}); } }

// ---------- Partikel -------------------------------------------
function jetPuff(x,y,n=9){ for(let i=0;i<n;i++){const a=Math.PI/2+(Math.random()-.5)*0.6,s=5+Math.random()*4; parts.push({x:x-P.face*0.27,y:y-0.32,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0,life:0.3+Math.random()*0.2,c:i%3?"#8fe9ff":"#ffb347",r:0.09+Math.random()*0.07});} }
function dust(x,y,n){ for(let i=0;i<n;i++) parts.push({x:x+(Math.random()-.5)*0.6,y:y-0.05,vx:(Math.random()-.5)*3,vy:-Math.random()*1.5,t:0,life:0.35+Math.random()*0.2,c:"#d9cfee",r:0.1+Math.random()*0.08,g:2}); }
function sparkle(x,y,c,n){ for(let i=0;i<n;i++){const a=Math.random()*7,s=2+Math.random()*4; parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0,life:0.4+Math.random()*0.3,c,r:0.07+Math.random()*0.07,star:Math.random()<.5});} }
function updateParts(){
  let n=0; for(const p of parts){p.t+=TICK;p.vx*=0.94;p.vy=p.vy*0.94+(p.g||0)*TICK;p.x+=p.vx*TICK;p.y+=p.vy*TICK; if(p.t<p.life) parts[n++]=p;} parts.length=Math.min(n,220);
  n=0; for(const p of pops){p.t+=TICK;p.vy+=30*TICK;p.y+=p.vy*TICK;if(p.vx)p.x+=p.vx*TICK; if(p.t<0.55) pops[n++]=p;} pops.length=n;
  for(const [k,v] of L.bumps){ const nv=v-TICK*6; if(nv<=0){ L.bumps.delete(k); const i=k.indexOf(","); tcInval(+k.slice(0,i),+k.slice(i+1),0); } else L.bumps.set(k,nv); }
}

// ---------- Kamera ---------------------------------------------
// Unterste Standfläche (oder Lava-Oberfläche) je Spalte = "Boden" des Levels an dieser Stelle
function floorAt(col){ if(col<0||col>=L.W) return -1; const cache=state!=="editor";
  if(cache){ if(!L.floorC) L.floorC=new Int16Array(L.W).fill(-2); if(L.floorC[col]!==-2) return L.floorC[col]; }
  const f=c=>SOLID.has(c)||c==="-"||c==="L"; let r=-1;
  for(let y=L.H-1;y>=1;y--){ if(f(tch(col,y))&&!f(tch(col,y-1))){ r=y; break; } }
  if(cache) L.floorC[col]=r; return r; }
// Kamerahöhe im Stand: Der tiefste Boden im sichtbaren Bereich sitzt unten im Bild.
// Steht der Spieler so hoch, dass er sonst oben rausfällt, geht die Kamera mit (er bleibt bei 55 % Bildhöhe).
function camTargetY(camX,py,px){
  let f=-1; for(let c=Math.floor(camX);c<=Math.ceil(camX+VIEW_W);c++) f=Math.max(f,floorAt(c));
  let ty=f>=0?f+1.8-VIEW_H:py-VIEW_H*0.7;
  if(py<ty+VIEW_H*0.45){ // passt nicht alles ins Bild: die nächste Ebene unter dem Spieler unten zeigen
    let nb=-1; const stand=c=>SOLID.has(c)||c==="-"||c==="L";
    for(let c=Math.floor(px)-5;c<=Math.floor(px)+5;c++) for(let y=Math.floor(py)+1;y<Math.min(L.H,Math.floor(py)+VIEW_H);y++){
      if(stand(tch(c,y))&&!stand(tch(c,y-1))){ if(nb<0||y<nb) nb=y; break; } }
    ty = nb>0 ? nb+1.8-VIEW_H : py-VIEW_H*0.55; }
  ty=Math.min(ty,py-PH-JUMP_ROOM);                 // Platz über dem Kopf für einen Doppelsprung
  if(py>ty+VIEW_H-1.8) ty=py-VIEW_H+1.8;
  return ty; }
function camView(px,py,face){ // Bildausschnitt im Stand (auch für die Editor-Vorschau)
  const x=clamp(px-VIEW_W*0.42+face*VIEW_W*0.08,0,Math.max(0,L.W-VIEW_W));
  return {x, y:clamp(camTargetY(x,py,px),camLow(),camHigh())}; }
/* Blick nach unten: Wo landet man in Laufrichtung (oder beim Fallen)? Die Stelle soll im Bild sein, bevor man springt.
   Nach oben bleibt dafür nur so viel Platz, dass die nächste erreichbare Stufe noch zu sehen ist. */
function camDown(F,ty,air){
  const st=c=>SOLID.has(c)||c==="-"||c==="y"||c==="b", py=Math.round(F.y), c0=Math.floor(F.x), d=F.face<0?-1:1, lim=Math.min(L.H-1,py+11); let need=-1, near=false, gap=false; const haz=[], land=[];
  for(let i=air?-2:0;i<=8;i++){ const c=c0+d*i; if(c<0||c>=L.W) continue;
    if(i>0){ if(solidAt(c,py-1)&&solidAt(c,py-2)&&solidAt(c,py-3)&&solidAt(c,py-4)) break; if(!st(tch(c,py))) gap=true; if(gap) for(let y=py-5;y<=py+5&&y<L.H;y++) if(y>1&&st(tch(c,y))&&!SOLID.has(tch(c,y-1))) near=true; }
    for(let y=py;y<=lim;y++){ const q=tch(c,y); if(st(q)){ land.push(y); break; } if(q==="L"||q==="^"){ haz.push(y); break; } } }
  for(const y of land) if(y>need) need=y; for(const h of haz) if(h>need&&land.some(y=>y>py&&Math.abs(y-h)<=1)) need=h; /* Dornen im Landeboden zählen, der Grund einer Schlucht nicht */
  if(need<=py) return ty; return Math.max(ty,Math.min(need+0.95-VIEW_H,F.y-PH-(near&&!air?4:1.1))); } /* geht es per Sprung weiter, bleibt oben Platz für den Sprung */
/* Blick nach oben: jede Stufe, die von hier aus per Doppelsprung erreichbar ist, soll mit Platz darüber im Bild sein, bevor man springt; ein Gegner darauf ganz. Gibt die höchste erlaubte Oberkante zurück */
function camUp(F){ const st=c=>SOLID.has(c)||c==="-"||c==="y"||c==="b", py=Math.round(F.y), c0=Math.floor(F.x), d=F.face<0?-1:1, hud=x=>x<cam.x+6.5?1.05:0; /* links oben liegen Herzen und Sterne darüber */ let top=1e9;
  for(let i=-4;i<=8;i++){ const c=c0+d*i; if(c<0||c>=L.W) continue; for(let y=py-2;y>=Math.max(2,py-6);y--) if(st(tch(c,y))&&!SOLID.has(tch(c,y-1))&&!SOLID.has(tch(c,y-2))) top=Math.min(top,y-1.75-hud(c)); }
  for(const e of ents){ if(e.k==="plat"){ const a=(e.x+(e.w||0)/2-F.x)*d; if(a>-4&&a<9&&e.y<F.y-1.5&&e.y>F.y-6.2) top=Math.min(top,e.y-1.75-hud(e.x)); }
    else if(e.k==="enemy"&&e.alive&&e.type!=="boss"&&e.type!=="icicle"){ const a=(e.x-F.x)*d; if(a>-3&&a<8&&e.y<F.y-1.5&&e.y>F.y-6.5) top=Math.min(top,e.y-(e.h||0.8)-0.7-hud(e.x)*1.2); } }
  return Math.max(top,F.y-8.2); } /* unten bleiben knapp drei Felder unter Pluto zu sehen */
/* ist die Stelle im Bild oder knapp daneben? Töne von weiter weg bleiben stumm */
function hear(x,y){ return Math.abs(x-cam.x-VIEW_W/2)<VIEW_W/2+2&&Math.abs(y-cam.y-VIEW_H/2)<VIEW_H/2+3; }
function updateCam(){
  cam.px=cam.x; cam.py=cam.y; const F=MP.spec||P, k=1-Math.exp(-7*TICK); cam.look=lerp(cam.look,F.face*VIEW_W*0.08,1-Math.exp(-2.5*TICK)); const tx=F.x-VIEW_W*0.42+cam.look;
  /* Höhe: ein festes Ziel (cam.ay), das nur aus gutem Grund wechselt. Hoch: sobald eine höhere Stufe betreten ist oder ein Sprung oben hinausginge. Runter: erst nach kurzem Stehen oder beim echten Fallen, damit das Bild beim Hüpfen von Plattform zu Plattform ruhig bleibt */
  if(cam.ay==null||cam.ly!==cam.y){ /* neu gesetzt: Start, Flagge, Tor */ cam.ay=cam.y; cam.vy=0; cam.icT=0; } const G0=F.ground||F.win||F.hold; cam.gt=G0?(cam.gt||0)+TICK:0; let w=6;
  /* hängende Eiszapfen über dem Weg gehören ins Bild, sonst fallen sie aus dem Nichts; danach bleibt das Bild noch kurz oben, damit es zwischen zwei Zapfen nicht pendelt */
  let ic=99; if(!F.win) for(const e of ents) if(e.type==="icicle"&&e.sy!=null&&!e.temp){ const d=(e.x-F.x)*(F.face||1), h=F.y-e.sy; if(d>-3&&d<8&&h>0&&h<9.2) ic=Math.min(ic,e.sy-1.35); } if(ic<99){ cam.ic=ic; cam.icT=1.6; } else cam.icT=Math.max(0,(cam.icT||0)-TICK);
  const cap=cam.icT>0?Math.max(cam.ic,Math.max(F.y,cam.gy??F.y)-VIEW_H+1.4):1e9; /* der Boden unter Pluto geht vor */ if(cam.ay>cap) cam.ay=cap;
  const fall=!G0&&F.vy>3&&F.y>(cam.gy??F.y)+1.2;
  if(G0){ cam.gy=F.y; const b=camTargetY(cam.x,F.y,F.x), lo=b-1.3, hi=Math.max(b,Math.min(b+2.6,F.y-PH-4)); const up=camUp(F); if(cam.ay>up){ cam.ay=up; w=9; } if(cam.ay>hi) cam.ay=hi; else if(cam.ay<lo-0.01&&(cam.gt>0.5||cam.ay<lo-2.5)) cam.ay=Math.min(lo,cap,up);
    if(!F.win&&cam.gt>0.5){ const q=Math.min(camDown(F,-99,false),F.y-PH-3,cap,up); if(q>cam.ay+0.8) cam.ay=q; } }
  else if(fall){ const q=camDown(F,-99,true); if(q>cam.ay){ cam.ay=q; } w=9; }
  /* schon beim Herunterkommen auf die nächste Stufe schauen, damit das Bild bei der Landung steht */
  if(!G0&&!fall&&!F.win&&F.vy>0){ const c=Math.floor(F.x); for(let y=Math.max(1,Math.ceil(F.y-0.2));y<Math.min(L.H,F.y+4);y++){ const q=tch(c,y); if(SOLID.has(q)||q==="-"||q==="y"||q==="b"){ const up=camUp({x:F.x,y,face:F.face}); if(cam.ay>up){ cam.ay=up; w=9; } break; } } }
  /* Sprung: Scheitelpunkt vorausrechnen und dem Bild Zeit geben, statt oben anzustoßen */
  if(!G0&&F.vy<0){ const top=F.y-F.vy*F.vy/(2*G_RISE)-PH-0.35; if(top<cam.ay) cam.ay=top; w=11; }
  const tMin=F.y-VIEW_H+1.4, tMax=F.y-PH-0.3; let ty=clamp(cam.ay,tMin,tMax); if(ty!==cam.ay){ if(!F.win) cam.ay=ty; w=14; }
  ty=clamp(ty,camLow(),camHigh());
  /* kritisch gedämpft: läuft weich an und weich aus */ cam.w=cam.w==null?w:lerp(cam.w,w,0.15); const W=cam.w, d=cam.y-ty, v=cam.vy||0, e=Math.exp(-W*TICK), c=v+W*d; cam.y=ty+(d+c*TICK)*e; cam.vy=(v-W*c*TICK)*e;
  if(F.y-PH<cam.y+0.05){ cam.y=F.y-PH-0.05; cam.vy=Math.min(cam.vy,0); } if(F.y>cam.y+VIEW_H-0.3){ cam.y=F.y-VIEW_H+0.3; cam.vy=Math.max(cam.vy,0); }
  cam.x=lerp(cam.x,tx,k); cam.x=clamp(cam.x,0,Math.max(0,L.W-VIEW_W)); const y1=clamp(cam.y,camLow(),camHigh()); if(y1!==cam.y){ cam.y=y1; cam.vy=0; } cam.ly=cam.y; }
