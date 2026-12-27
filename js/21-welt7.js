// ---------- Welt 7 · Ice Giant (Uranus/Neptun) ---------------------
// Mechaniken: t Methansee (schwimmen: Sprung jederzeit, langsames Sinken) · w Drehwind (wechselt alle 4 s die Richtung)
//             d Diamantregen (fallende Diamanten treffen, liegen dann kurz als Plattform)
// Boss: Diamond Kraken – Tentakel schlagen aus dem See, danach legt er den Kopf ans Ufer.
WORLDS.push({name:"World 7 · Ice Giant", theme:"eisriese", ids:["7-1","7-2","7-3","7-4","7-5","7-6","7-F"]});
SOL_SOON.length=0; SOL_SOON.push({name:"Kuiper Belt",theme:"soon"});
THEMES.eisriese={name:"Ice Giant",sky:["#010410","#0a1a40","#1a5a8a"],h1:["#2a5a8a","#0e2a4a","#8ae0ff"],h2:["#1a4a70","#08182c","#5ac0e8"],neb:["rgba(80,220,255,.14)","rgba(120,140,255,.12)","rgba(160,255,240,.08)"],
  hills:"peaks",back:"neptune",gBody:["#5a7aa8","#3e5a88"],gCrust:["#dff8ff","#8ad8f8"],gEdge:"rgba(200,250,255,.95)",snow:true,blk:["#c8f0ff","#6ab0e0","#1a4a7a"]};
THEMES.diamantburg={name:"Diamond Keep",fort:true,sky:["#02020a","#0a1030","#1a2a5a"],h1:["#22306a","#0c1230","#8aa8ff"],h2:["#18245a","#080c20","#5a78d8"],neb:["rgba(120,200,255,.12)","rgba(200,160,255,.10)","rgba(255,255,255,.05)"],
  hills:"blocks",back:"neptune",gBody:["#4a5a8a","#323e6a"],gCrust:["#e8f4ff","#a8c8ff"],gEdge:"rgba(180,230,255,.95)",blk:["#e0f0ff","#7aa0e0","#1a2a5a"]};
Object.assign(ENEMY_PAL,{eisriese:ENEMY_PAL.eis,diamantburg:ENEMY_PAL.eis});
Object.assign(THEME_COL,{eisriese:["#c8f0ff","#2a6aa0"],diamantburg:["#e0f0ff","#516973"]});

{ const prevDecode=mechDecode;
  mechDecode=function(ch,x,y){
    if(ch==="t"||ch==="w"){ (L.zone||(L.zone={}))[x+","+y]=ch; return "."; }
    if(ch==="d"){ ents.push({k:"diarain",x:x+0.5,y0:y,ph:(x*0.17)%1}); return "."; }
    return prevDecode(ch,x,y); };
  SOLID.add("Y");
  const prevPre=mechPre; mechPre=function(){ prevPre(); if(!L) return;
    const zm=zoneAt(P.x,P.y-0.45), zf=zoneAt(P.x,P.y-0.05); P.swim=zm==="t"||zf==="t";
    if(P.swim&&!P.dead){ if(P.lastPress===tick||P.lastPress===tick-1){ const top=zoneAt(P.x,P.y-1.3)!=="t"; P.vy=top?-V_JUMP*1.05:-8.5; P.lastPress=-999; P.airJumps=1; SFX.air(); for(let i=0;i<4;i++) parts.push({x:P.x+(Math.random()-.5)*0.6,y:P.y-0.3,vx:(Math.random()-.5),vy:-1.5,t:0,life:0.6,c:"rgba(200,255,255,.7)",r:0.06}); }
      if(tick%14===0) parts.push({x:P.x+0.2*P.face,y:P.y-0.8,vx:0,vy:-1.2,t:0,life:0.8,c:"rgba(220,255,255,.6)",r:0.06}); }
    if((zm==="w"||zf==="w")&&!P.dead){ const d=windDir(), ox=P.x; P.x+=d*(P.ground?2.4:3.4)*TICK; if(overlapSolid(P.x,P.y,PW,PH)) P.x=ox; } };
  const prevG=mechGravity; mechGravity=function(g){ return P.swim?g*0.28:prevG(g); };
  const prevMF=mechMaxFall; mechMaxFall=function(m){ return P.swim?3.2:prevMF(m); };
  const prevTile=drawMechTile; drawMechTile=function(c,x,y,sx,sy,t){ if(c!=="Y") return prevTile(c,x,y,sx,sy,t); const T=TS;
    const gr=cx.createLinearGradient(sx,sy,sx+T,sy+T); gr.addColorStop(0,"#ffffff"); gr.addColorStop(0.5,"#9ae8ff"); gr.addColorStop(1,"#4a8ad8"); cx.fillStyle=gr;
    cx.beginPath(); cx.moveTo(sx+T*0.5,sy); cx.lineTo(sx+T,sy+T*0.4); cx.lineTo(sx+T*0.5,sy+T); cx.lineTo(sx,sy+T*0.4); cx.closePath(); cx.fill(); cx.strokeStyle="#2a5aa0"; cx.lineWidth=T*0.04; cx.stroke(); return true; };
  const prevUnder=drawMechUnder; drawMechUnder=function(ox,oy,t){ prevUnder(ox,oy,t); if(!L.zone) return; const T=TS, d=windDir(), ph=(levelTime%4)/4;
    for(const k in L.zone){ const z=L.zone[k]; if(z!=="t"&&z!=="w") continue; const [x,y]=k.split(",").map(Number), sx=(x-ox)*T, sy=(y-oy)*T; if(sx<-T||sx>SW||sy<-T||sy>SH) continue;
      if(z==="t"){ const top=L.zone[x+","+(y-1)]!=="t"; const x0=Math.round(sx), y0=Math.round(sy); cx.fillStyle="rgba(40,170,200,.42)"; cx.fillRect(x0,y0,Math.round(sx+T)-x0,Math.round(sy+T)-y0);
        if(top){ cx.fillStyle="rgba(200,255,255,.55)"; cx.beginPath(); cx.moveTo(sx,sy+T*0.1); for(let i=0;i<=4;i++) cx.lineTo(sx+i*T/4,sy+T*0.1+Math.sin(t*3+x*1.3+i)*T*0.06); cx.lineTo(sx+T,sy+T*0.2); cx.lineTo(sx,sy+T*0.2); cx.closePath(); cx.fill(); } }
      else { if(hash(x,y*7)>0.13) continue; const warn=ph>0.8, f=((t*0.9*d+hash(y,x))%1+1)%1; cx.globalAlpha=Math.sin(f*Math.PI);
        cx.strokeStyle=warn?"rgba(255,220,120,.85)":"rgba(210,245,255,.55)"; cx.lineWidth=T*0.05; cx.lineCap="round"; const xx=sx+T*(f*3-1)*d, yy=sy+T*(0.3+0.4*hash(x+3,y));
        cx.beginPath(); cx.moveTo(xx,yy); cx.lineTo(xx+d*T*1.1,yy); cx.moveTo(xx+d*T*0.4,yy+T*0.18); cx.lineTo(xx+d*T*1.2,yy+T*0.18); cx.stroke(); cx.globalAlpha=1; cx.lineCap="butt"; } } };
}
/* Lücken in Zonen (Münzen, Sterne, Gegner im See) auffüllen */
{ const prevInit=mechInit; mechInit=function(){ prevInit(); if(!L.zone) return; const Z=L.zone;
    for(let pass=0;pass<3;pass++){ const add=[];
      for(let y=0;y<L.H;y++) for(let x=0;x<L.W;x++){ const k=x+","+y; if(Z[k]||SOLID.has(tch(x,y))) continue;
        for(const c of ["t","w","l","x","h","a","e"]){ const n=[[x-1,y],[x+1,y],[x,y-1],[x,y+1]].map(([a,b])=>Z[a+","+b]===c?2:(SOLID.has(tch(a,b))?1:0));
          const nc=n.filter(v=>v===2).length; if(nc>=2&&nc+n.filter(v=>v===1).length>=3){ add.push([k,c]); break; } } }
      if(!add.length) break; for(const [k,c] of add) Z[k]=c; } }; }
/* Aufwinde: jede Säule als durchgehendes Rechteck, ohne Löcher, wo eine Münze oder ein Gegner stand */
{ const prevInit=mechInit; mechInit=function(){ prevInit(); L.flows=null; if(!L.zone) return; const Z=L.zone, S=new Set(Object.keys(Z).filter(k=>Z[k]==="h")), F=[]; while(S.size){ const st=[[...S][0]], r=[1e9,-1,1e9,-1]; S.delete(st[0]); while(st.length){ const [x,y]=st.pop().split(",").map(Number); r[0]=Math.min(r[0],x); r[1]=Math.max(r[1],x); r[2]=Math.min(r[2],y); r[3]=Math.max(r[3],y); for(let dx=-1;dx<=1;dx++) for(let dy=-4;dy<=4;dy++){ const k=(x+dx)+","+(y+dy); if(S.has(k)){ S.delete(k); st.push(k); } } } for(let y=r[2];y<=r[3];y++) for(let x=r[0];x<=r[1];x++) if(!SOLID.has(tch(x,y))) Z[x+","+y]="h"; F.push({x0:r[0],x1:r[1]+1,y0:r[2],y1:r[3]+1,top:[0,1].some(d=>solidAt(d?r[1]:r[0],r[2]-1)),bot:solidAt(r[0],r[3]+1)}); } if(F.length) L.flows=F; }; }
/* weiches Lichtband mit Schlieren und ruhig aufsteigenden Pfeilen */
let FLOWI=null; function drawFlows(ox,oy,t){ const T=TS, g=cx; if(!FLOWI){ FLOWI=mk(64,64); const c=FLOWI.getContext("2d"), D=c.createImageData(64,64), q=u=>u<=0?0:u>=1?1:u*u*(3-2*u); for(let j=0;j<64;j++) for(let i=0;i<64;i++){ const u=(i+0.5)/64, v=(j+0.5)/64, o=(j*64+i)*4; D.data[o]=150; D.data[o+1]=255; D.data[o+2]=228; D.data[o+3]=255*0.3*q(u/0.34)*q((1-u)/0.34)*q(v/0.5); } c.putImageData(D,0,0); }
  for(const f of L.flows){ const X=(f.x0-0.3-ox)*T, W=(f.x1-f.x0+0.6)*T, Y0=(f.y0-oy)*T, Y1=(f.y1-oy)*T; if(X>SW||X+W<0||Y0>SH||Y1<0) continue; const H=Y1-Y0, e=Math.min(H*0.4,T*2.2);
    /* oben und unten läuft das Band aus, außer es stößt an festen Boden */ const mid0=f.top?Y0:Y0+e, mid1=f.bot?Y1:Y1-e; g.drawImage(FLOWI,0,40,64,16,X,mid0,W,mid1-mid0); if(!f.top) g.drawImage(FLOWI,0,0,64,40,X,Y0,W,mid0-Y0); if(!f.bot){ g.save(); g.translate(0,Y1); g.scale(1,-1); g.drawImage(FLOWI,0,0,64,40,X,0,W,Y1-mid1); g.restore(); }
    const al=y=>Math.min(1,(y-Y0)/(T*(f.top?0.5:1.6)),(Y1-y)/(T*(f.bot?0.4:1.4))), n=f.x1-f.x0; g.lineCap="round";
    for(let i=0;i<n*3;i++){ const x=X+W*(0.16+0.68*(i+0.5)/(n*3)), sp=5+hash(i,f.x0)*3, L0=T*(1+hash(f.x0,i)*1.3), y=Y1-(((t*sp+hash(i,7)*20)*T)%(H+L0)), a=al(clamp(y,Y0,Y1)); if(a<=0) continue; g.strokeStyle=`rgba(214,255,244,${(0.3*a).toFixed(3)})`; g.lineWidth=T*0.035; g.beginPath(); g.moveTo(x,Math.min(Y1,y+L0)); g.lineTo(x,Math.max(Y0,y)); g.stroke(); }
    g.lineJoin="round"; g.lineWidth=T*0.075; for(let c=0;c<n;c++){ const x=(f.x0+c+0.5-ox)*T, st=1.9; for(let k=0;k<(H/T)/st+1;k++){ const y=Y1-(((t*1.5+c*st/2)%st)+k*st)*T, a=al(y); if(a<=0||y<-T||y>SH+T) continue; g.strokeStyle=`rgba(196,255,238,${(0.62*a).toFixed(3)})`; g.beginPath(); g.moveTo(x-T*0.17,y+T*0.09); g.lineTo(x,y-T*0.09); g.lineTo(x+T*0.17,y+T*0.09); g.stroke(); } } g.lineCap="butt"; g.lineJoin="miter"; } }
function windDir(){ return Math.floor(levelTime/4)%2?-1:1; }
function updateDiaRain(e){ e.t=(e.t||0)+TICK; const per=2.4;
  if(e.t>per){ e.t-=per; const x=e.x+(hash(Math.floor(levelTime*10),e.x|0)-0.5)*3; ents.push({k:"dia",x,y:e.y0+0.5,ox:x,oy:e.y0+0.5,vy:0}); } }
function updateDia(e){ e.ox=e.x; e.oy=e.y; e.vy=Math.min(e.vy+20*TICK,9); e.y+=e.vy*TICK;
  if(!P.dead&&Math.abs(P.x-e.x)<0.5&&P.y>e.y-0.2&&P.y-PH<e.y+0.3){ hurt(); e.gone=true; SFX.shatter(); return; }
  const cx2=Math.floor(e.x), cy2=Math.floor(e.y+0.4);
  if(SOLID.has(tch(cx2,cy2))||tch(cx2,cy2)==="-"||e.y>L.H){ e.gone=true; const ty=cy2-1; if(ty>=0&&tch(cx2,ty)==="."&&!(L.zone&&L.zone[cx2+","+ty])&&e.y<=L.H){ setTile(cx2,ty,"Y"); (L.dias||(L.dias=[])).push({x:cx2,y:ty,t:0}); if(hear(cx2,ty)) SFX.crack(); } } }
function updateDias(){ if(!L.dias) return; for(const d of L.dias){ d.t+=TICK; if(d.t>3.6&&tch(d.x,d.y)==="Y"){ setTile(d.x,d.y,"."); for(let i=0;i<6;i++) parts.push({x:d.x+0.5,y:d.y+0.5,vx:(Math.random()-.5)*4,vy:-2-Math.random()*2,t:0,life:0.5,c:"#bff3ff",r:0.07,g:12}); d.gone=true; } } L.dias=L.dias.filter(d=>!d.gone); }
{ const prevUpd=updateMech; updateMech=function(e){ if(e.k==="diarain") return updateDiaRain(e); if(e.k==="dia") return updateDia(e); return prevUpd(e); };
  const prevPre2=mechPre; mechPre=function(){ prevPre2(); if(L) updateDias(); };
  const prevReset=mechReset; mechReset=function(){ if(L.dias){ for(const d of L.dias) if(tch(d.x,d.y)==="Y") setTile(d.x,d.y,"."); L.dias=[]; } ents=ents.filter(e=>e.k!=="dia"); prevReset(); };
  const prevEnt=drawMechEnt; drawMechEnt=function(e,sx,sy,t,ox,oy){ if(e.k==="diarain"){ cx.fillStyle="rgba(150,200,255,.35)"; for(const [dx,r] of [[-0.5,0.4],[0,0.55],[0.5,0.4]]){ cx.beginPath(); cx.arc(sx+dx*TS,(e.y0-oy)*TS+TS*0.4,r*TS,0,7); cx.fill(); } return; }
    if(e.k==="dia"){ const T=TS; cx.save(); cx.translate(sx,sy); cx.rotate(t*4); cx.fillStyle="#dff8ff"; cx.beginPath(); cx.moveTo(0,-T*0.3); cx.lineTo(T*0.22,0); cx.lineTo(0,T*0.3); cx.lineTo(-T*0.22,0); cx.closePath(); cx.fill(); cx.strokeStyle="#4a8ad8"; cx.lineWidth=T*0.04; cx.stroke(); cx.restore();
      cx.strokeStyle="rgba(200,240,255,.4)"; cx.lineWidth=TS*0.03; cx.beginPath(); cx.moveTo(sx,sy-TS*0.4); cx.lineTo(sx,sy-TS*1.2); cx.stroke(); return; }
    return prevEnt(e,sx,sy,t,ox,oy); }; }

// ---- Boss: Diamond Kraken ----
// Ein Tentakel, der in eine Diamantspitze schlägt, bleibt stecken: Der Kopf taucht auf, man läuft über den Arm und springt ihm auf den Kopf (höchstens zwei Treffer).
// Phase 2: mehr Tentakel, Spitzen wandern nach jedem Treffer. Phase 3: schnellere Schläge, ein Tentakel fegt quer.
{ const prevSetup=bossSetup; bossSetup=function(b){ prevSetup(b); if(bossW(b)!==7) return; b.w=1.9; b.h=1.5; b.surf=Math.round(b.sy??b.y); const r=b.surf; let a=Math.floor(b.x), c=a;
    while(a>0&&L.zone&&L.zone[(a-1)+","+r]==="t") a--; while(c<L.W-1&&L.zone&&L.zone[(c+1)+","+r]==="t") c++; b.lx0=a; b.lx1=c+1; b.bx=b.x; b.y=b.surf+2.5; b.st="sub"; b.t=0; b.volley=0; b.phaseHp=[4,2]; b.phaseN=null; b.tents=[]; b.hitN=0; b.spk=-1; b.squash=0;
    if(typeof ents==="undefined") return; ents=ents.filter(o=>o.k!=="dspike"&&o.type!=="krak"); golemArena(b,Math.floor(r-3));
    /* Spitzen auf festen Standflächen: linkes Ufer, Trittsteine, rechtes Ufer */ const spots=[]; for(let x=b.ax0+1;x<b.ax1-1;x++){ const t=tch(x,r-1), u=tch(x,r); if(SOLID.has(u)&&t==="."&&!SOLID.has(tch(x,r-2))) spots.push(x); else if(SOLID.has(t)&&tch(x,r-2)===".") spots.push(x+0.001); }
    const cand=[]; for(const x of spots){ if(!cand.length||Math.abs(x-cand[cand.length-1])>3.5) cand.push(x); } const stones=cand.filter(x=>x%1>0), shore=cand.filter(x=>x%1===0); /* links Platz lassen für das Tor in den Saal */ const s0=spots.includes(shore[0]+4)?shore[0]+4:shore[0]; const pick=stones.length&&shore.length?[s0,...stones,shore[shore.length-1]]:cand;
    for(const x of pick){ const top=SOLID.has(tch(Math.floor(x),r-1))?r-1:r; ents.push({k:"dspike",x:Math.floor(x)+0.5,y:top,st:"up",t:0,boss:b}); } };
  const prevVul=bossVulnerable; bossVulnerable=function(e){ return bossW(e)===7?e.st==="held":prevVul(e); };
  const prevHurt=bossHurtFx; bossHurtFx=function(e){ if(bossW(e)!==7) return prevHurt(e); trauma=Math.min(1,trauma+0.5); SFX.bossHurt(); e.squash=1; e.hitN=(e.hitN||0)+1; if(e.hitN>=2) krakenFree(e,"howl");
    for(let i=0;i<14;i++) parts.push({x:e.bx+(Math.random()-.5)*2,y:e.surf-1,vx:(Math.random()-.5)*7,vy:-2-Math.random()*5,t:0,life:0.6,c:i%2?"#dff8ff":"#8ad8ff",r:0.1,g:16}); }; }
function updateDspike(d){ const e=d.boss; d.t+=TICK; if(!e||!e.alive) return; if(d.st==="broken"&&d.t>[0,6,8,10][bossPhase(e)]){ d.st="up"; d.t=0; sparkle(d.x,d.y-0.6,"#dff8ff",8); } }
function drawDspike(d,sx,sy,t){ const T=TS; if(d.st==="broken"){ cx.fillStyle="rgba(200,240,255,.5)"; for(const dx of [-0.25,0.05,0.3]){ cx.beginPath(); cx.moveTo(sx+dx*T-T*0.1,sy); cx.lineTo(sx+dx*T,sy-T*0.25); cx.lineTo(sx+dx*T+T*0.1,sy); cx.fill(); } return; }
  const k=Math.min(1,d.t/0.6); for(const [dx,h,w] of [[-0.28,1.0,0.22],[0.3,1.15,0.22],[0,1.6,0.3]]){ const gr=cx.createLinearGradient(0,sy-h*T*k,0,sy); gr.addColorStop(0,"#ffffff"); gr.addColorStop(1,"#6ac8ff"); cx.fillStyle=gr;
    cx.beginPath(); cx.moveTo(sx+(dx-w/2)*T,sy); cx.lineTo(sx+dx*T,sy-h*T*k); cx.lineTo(sx+(dx+w/2)*T,sy); cx.closePath(); cx.fill(); cx.strokeStyle="rgba(40,90,170,.7)"; cx.lineWidth=T*0.035; cx.stroke(); }
  cx.fillStyle=`rgba(255,255,255,${0.5+0.5*Math.sin(t*4+d.x)})`; cx.beginPath(); cx.arc(sx,sy-T*1.3*k,T*0.06,0,7); cx.fill(); }
{ const prevUpd=updateMech; updateMech=function(e){ if(e.k==="dspike") return updateDspike(e); return prevUpd(e); };
  const prevEnt=drawMechEnt; drawMechEnt=function(e,sx,sy,t,ox,oy){ if(e.k==="dspike") return drawDspike(e,sx,sy,t); return prevEnt(e,sx,sy,t,ox,oy); }; }
function krakenVolley(e,tg,ph){ SFX.splash(); const offs=ph>=2?[-3.6,-1.2,1.2,3.6]:[-2.6,0,2.6]; const xs=offs.map(o=>tg.x+o);
  if(ph<2) xs[1]=tg.x; else xs[1]=tg.x; /* einer zielt genau auf dich */
  for(const x of xs){ const b={k:"laser",x:clamp(x,e.ax0+0.6,e.ax1-0.6),y0:e.surf-4.2,t:0,warn:[0,0.85,0.75,0.6][ph],fire:0.55,kr:true}; ents.push(b); e.tents.push(b); } }
function updateKraken(e,tg,face){ const ph=bossPhase(e), S=e.surf, lx0=e.lx0+1.2, lx1=e.lx1-1.2; bossPhaseCheck(e);
  /* Tentakel-Einschläge in Diamantspitzen */ for(const b of e.tents){ if(!b.done&&b.t>=b.warn){ b.done=true; for(const d of ents) if(d.k==="dspike"&&d.st==="up"&&Math.abs(d.x-b.x)<0.75){ d.st="broken"; d.t=0; SFX.shatter(); trauma=Math.min(1,trauma+0.3);
          for(let i=0;i<16;i++) parts.push({x:d.x+(Math.random()-.5),y:d.y-0.8,vx:(Math.random()-.5)*8,vy:-3-Math.random()*5,t:0,life:0.7,c:i%2?"#ffffff":"#7fd8ff",r:0.09,g:18});
          if(e.st!=="howl"&&e.st!=="held"){ e.spk=krakenSpikes().indexOf(d); d.st="hold"; e.st="held"; e.t=0; e.hitN=0; e.fired=false; e.volley=0; e.bx=e.x=krakenHeadX(e,d); SFX.bossRoar(); } } } }
  if(e.st==="held"){ for(const b of e.tents) if(b.t<b.warn) b.gone=true; }
  e.tents=e.tents.filter(b=>!b.done&&!b.gone);
  switch(e.st){
    case "sub": e.y=S+2.5; e.bx+=clamp(clamp(tg.x,lx0,lx1)-e.bx,-6*TICK,6*TICK); e.x=e.bx; if(e.t>[0,1.0,0.75,0.55][ph]&&e.seen){ e.st="tent"; e.t=0; } break;
    case "tent": if(!e.fired){ e.fired=true; krakenVolley(e,tg,ph); }
      if(e.t>[0,1.6,1.45,1.25][ph]){ e.fired=false; e.volley++; e.t=0; if(e.volley>=[0,3,3,4][ph]){ e.volley=0; e.st="head"; e.bx=clamp(tg.x<(lx0+lx1)/2?lx1:lx0,lx0,lx1); e.x=e.bx; } } break;
    case "head": { const k=Math.min(1,e.t/0.5); e.y=S+2.5-(3.0)*k; if(k>=1){ e.st="spray"; e.t=0; SFX.bossRoar(); } break; }
    case "spray": e.y=S-0.5+Math.sin(e.t*2)*0.05; if(e.t>0.3&&!e.sprayed){ e.sprayed=true; SFX.spit(); const n=ph+1; for(let i=0;i<n;i++){ const T2=0.9+i*0.2, hx=e.x, hy=e.y-1.0, ax=tg.x+(i-(n-1)/2)*2; ents.push({k:"goo",x:hx,y:hy,vx:(ax-hx)/T2,vy:((tg.y-0.4-hy)-0.5*28*T2*T2)/T2,ox:hx,oy:hy}); } }
      if(e.t>1.2){ e.sprayed=false; e.st="dive"; e.t=0; } break;
    case "held": { const k=Math.min(1,e.t/0.45); e.y=S+2.5-3.0*(1-(1-k)*(1-k)); e.x=e.bx; if(e.t>[0,5.2,4.6,4.0][ph]) krakenFree(e,"dive"); break; }
    case "howl": { const k=e.t<0.5?1:Math.max(0,1-(e.t-0.5)/0.5); e.y=S+2.5-3.0*k; e.x=e.bx; if(e.t>1.1){ e.st="sub"; e.t=0; } break; }
    case "dive": e.y+=5*TICK; if(e.y>S+2.5){ e.st="sub"; e.t=0; SFX.splash(); } break;
    default: e.st="sub"; e.t=0;
  }
  e.vx=0; e.vy=0; bossContact(e); }
const krakenSpikes=()=>ents.filter(o=>o.k==="dspike");
/* Kopf taucht im See auf, gut drei Felder neben der Spitze, nicht in einem Trittstein */
function krakenHeadX(e,d){ const lo=e.lx0+1.2, hi=e.lx1-1.2, mid=(lo+hi)/2, free=x=>{ for(let c=Math.floor(x-1.1);c<=Math.floor(x+1.1);c++) if(solidAt(c,e.surf-1)) return false; return true; };
  for(let k=3.4;k<9;k+=0.4) for(const s of d.x<mid?[1,-1]:[-1,1]){ const x=d.x+s*k; if(x>=lo&&x<=hi&&free(x)) return x; } return clamp(d.x,lo,hi); }
function krakenFree(e,st){ const d=krakenSpikes()[e.spk]; if(d&&d.st==="hold"){ d.st="broken"; d.t=0; SFX.shatter(); } e.spk=-1; e.st=st; e.t=0; }
const KR_UP=1.1; /* Höhe des Arms über dem Wasser */
/* begehbarer Arm: unsichtbare Plattform, die jeder Mitspieler aus Spitze und Kopf selbst ableitet */
function krakenBridge(e){ const has=ents.find(o=>o.type==="krak"), d=e.st==="held"&&e.t>0.08?krakenSpikes()[e.spk]:null; if(!d){ if(has){ if(P.plat===has) P.plat=null; has.gone=true; ents=ents.filter(o=>o!==has); } if(e.st!=="held") for(const q of krakenSpikes()) if(q.st==="hold"){ q.st="broken"; q.t=0; } return; }
  if(d.st==="up") d.st="hold"; /* wer daneben steht, wird vom Arm angehoben (vom Ufer nur beim Auftauchen) */ { const y=e.surf-KR_UP, a=Math.min(d.x,e.bx), b=Math.max(d.x,e.bx); if(!P.dead&&P.vy>=0&&P.x>a-0.6&&P.x<b+0.6&&P.y>y+0.01&&P.y<y+(has?0.5:1.25)){ P.y=P.oy=y; P.vy=0; } } if(has) return; const a=Math.min(d.x,e.bx), b=Math.max(d.x,e.bx), y=e.surf-KR_UP; ents.push({k:"plat",type:"krak",x:a-0.2,y,ox:a-0.2,oy:y,sx:a-0.2,sy:y,w:b-a+0.4,dir:1,dx:0,dy:0}); }
{ const pX=bossExtra; bossExtra=function(b){ return bossW(b)===7&&b.st==="held"?(b.bx||b.x)+1000*(b.spk+1):pX(b); };
  const pA=bossExtraApply; bossExtraApply=function(b,v){ if(bossW(b)===7&&v>=1000){ b.spk=Math.floor(v/1000)-1; b.bx=v%1000; return; } return pA(b,v); };
  const pH=hitBoss; hitBoss=function(e,dmg,shot){ if(bossW(e)===7&&shot&&e.hp>0.01){ if(e.binv<=0){ SFX.crack(); sparkle(e.x,e.y-e.h*0.6,"#c8a8ff",4); e.binv=0.05; } return; } return pH(e,dmg,shot); }; }
function krakenContact(e){ if(e.squash>0) e.squash=Math.max(0,e.squash-TICK*3); krakenBridge(e); if(P.dead||e.st==="sub"||e.st==="tent") return;
  if(e.st==="held"){ if(P.vy>0&&Math.abs(P.x-e.x)<(PW+e.w)/2&&P.y>e.y-e.h&&P.oy<=e.y-e.h+0.45){ P.vy=-V_JUMP*0.85; P.airJumps=1; P.y=e.y-e.h; P.sqT=0.88; if(e.binv<=0) hitBoss(e,1); } return; }
  if(e.st==="howl") return;
  if(P.vy>0&&Math.abs(P.x-e.x)<(PW+e.w)/2&&P.y>e.y-e.h-0.1&&P.oy<=e.y-e.h+0.45){ P.vy=-V_JUMP*0.8; P.airJumps=1; P.y=e.y-e.h; SFX.bump(); return; }
  if(!(P.nova>0)&&Math.abs(P.x-e.x)<(PW+e.w)/2-0.15&&P.y>e.y-e.h+0.1&&P.y-PH<e.y-0.1) hurt(); }
{ const prevDL=drawLaser; drawLaser=function(e,sx,t){ if(L&&L.world===7){ const y0=(e.y0-camY())*TS; if(e.t<e.warn){ cx.fillStyle=`rgba(200,255,255,${0.25+0.3*Math.sin(t*25)})`; cx.beginPath(); cx.ellipse(sx,y0+4.2*TS,TS*0.7,TS*0.16,0,0,7); cx.fill(); } else drawTentacle(sx,y0,true,false,TS,t); return; } return prevDL(e,sx,t); }; }

// ---- 2D-Karte ----
const M2_P7={ sky:[[0,"#010308"],[0.45,"#06183a"],[0.75,"#0e3a6a"],[1,"#2a7ab0"]], nebula:[[0.3,0.25,0.5,"rgba(120,220,255,.12)"]],
  rockL:"#e8f8ff", rockM:"#8ac8e8", rockD:"#3a6a9a", topL:"#ffffff", topM:"#dff6ff", topD:"#a8d8f0", topEdge:"rgba(255,255,255,.9)", icy:true, crystals:true,
  ground:[[0,"#8ac8e8"],[0.5,"#4a8ac0"],[1,"#1a3a6a"]], rimL:"#dff6ff", craterM:"#6aa8d8", craterD:"#3a6aa0", acc:"#7ff3ff", beam:"140,240,255",
  wallL:"#eef8ff", wallM:"#b8d8f8", wallD:"#6a90c8", roofL:"#a8c8ff", roofM:"#6a8ae8", roofD:"#2a3a9a", roofE:"#1a2470", glow:"#7ff3ff", winL:"#e8fbff", winD:"rgba(140,240,255,.7)", bars:"#7ff3ff", flag:"#5ac8ff",
  castle:{roof:"crystal",emblem:"snow",ban:["#3a5ad8","#14206a","#bff3ff"],orb:["#ffffff","#9ae8ff","#3a8ad8"],gateBg:"#0a1440"} };
M2_WORLDS.push({ P:M2_P7, worldW:54, groundY:7.5, seed:120, nodes:M2_NODES,
  far:{base:4.9,amp:2.4,cols:["#3a6a9a","#0e2a4a","rgba(5,15,35,.45)"],lit:"rgba(220,250,255,.8)",haze:"rgba(80,170,220,.45)"},
  mid:{base:5.6,amp:1.5,cols:["#6aa8d8","#2a5a8a","rgba(10,30,60,.35)"],lit:"rgba(240,255,255,.8)",haze:"rgba(100,190,230,.45)"},
  mesa:{cols:["#dff6ff","#9ad0f0","#4a80b8"],top:"rgba(255,255,255,.95)",haze:"rgba(110,190,230,.45)"},
  plain:[[0,"#4ab8d8"],[0.4,"#2a8ab8"],[1,"#0e3a6a"]],
  skyDeco(g,W,H,u){ const cxp=W*0.3, cyp=H*0.22, r=H*0.13; const gr=g.createRadialGradient(cxp-r*0.3,cyp-r*0.3,r*0.1,cxp,cyp,r); gr.addColorStop(0,"#bff3ff"); gr.addColorStop(1,"#2a6ab0");
    g.fillStyle=gr; g.beginPath(); g.arc(cxp,cyp,r,0,7); g.fill(); g.strokeStyle="rgba(200,240,255,.4)"; g.lineWidth=H*0.006; g.beginPath(); g.ellipse(cxp,cyp,r*0.4,r*1.6,0.2,0,7); g.stroke(); },
  plainDeco(g,w,u,rnd){ for(let i=0;i<30;i++){ const x=rnd()*w, y=u*(6.6+rnd()*1.1); g.fillStyle="rgba(220,255,255,.25)"; g.beginPath(); g.ellipse(x,y,u*(0.6+rnd()),u*0.08,0,0,7); g.fill(); }
    for(let i=0;i<14;i++){ const x=rnd()*w, y=u*(6.6+rnd()*1.2), s=u*(0.15+rnd()*0.2); g.fillStyle="#dff8ff"; g.beginPath(); g.moveTo(x,y-s*2); g.lineTo(x+s,y); g.lineTo(x,y+s*0.6); g.lineTo(x-s,y); g.closePath(); g.fill(); } },
  pathDeco(g,w,u,rnd,P,G){ m2Rocks(g,w,u,rnd,G,[P.rockM,P.rockD]); },
  fore:["rgba(8,20,40,.95)","rgba(160,230,255,.3)"],
  build(u){ return m2BuildGround(this,u); } });

SKINS.splice(7,0,{id:"diver",name:"Mini Kraken",fort:"7-F"});
SKIN_DRAW.diver=function(g,T,o,p){ /* kleiner Kraken */ const at=p.at||0, w=p.air?1.6:1+(p.sw*p.sw*1.8)*0.8;
  const leg=(x,i,c)=>{ const s=Math.sin(at*4+i*1.7)*T*0.035*w+p.sw*T*0.12*(i%2?1:-1), y=p.air?-T*0.02:0; g.strokeStyle=c; g.lineCap=g.lineJoin="round"; g.lineWidth=T*0.115; g.beginPath(); g.moveTo(x*0.8,-T*0.36); g.quadraticCurveTo(x*1.15+s,-T*0.16,x*1.25+s,-T*0.06+y); g.lineTo(x*1.25+s+T*0.07,-T*0.06+y); g.stroke(); g.lineCap="butt"; };
  [-0.2,0.1].forEach((x,i)=>leg(x*T,i,"#4a3aa0")); [-0.07,0.22].forEach((x,i)=>leg(x*T,i+2,"#7a68e0"));
  /* Kopf und Mantel in einem: hohe, leicht nach hinten geneigte Kuppel mit Flossen */
  const top=-T*1.24, wob=Math.sin(at*2.5)*T*0.012; for(const s of [-1,1]){ g.fillStyle=s<0?"#5244b0":"#6a58d0"; g.beginPath(); g.moveTo(s*T*0.08-T*0.04,-T*1.22); g.quadraticCurveTo(s*T*0.3-T*0.04,-T*1.2+wob*2,s*T*0.45-T*0.04,-T*1.02+wob*3); g.quadraticCurveTo(s*T*0.36,-T*0.98,s*T*0.26,-T*0.88); g.closePath(); g.fill(); }
  const gr=g.createLinearGradient(0,top,0,-T*0.28); gr.addColorStop(0,"#b3a4ff"); gr.addColorStop(0.55,"#7c6ae4"); gr.addColorStop(1,"#5a49b8"); g.fillStyle=gr; g.beginPath(); g.moveTo(-T*0.06,top); g.bezierCurveTo(T*0.26,top+wob,T*0.33,-T*0.92,T*0.31,-T*0.66); g.quadraticCurveTo(T*0.3,-T*0.3,0,-T*0.3); g.quadraticCurveTo(-T*0.3,-T*0.3,-T*0.31,-T*0.66); g.bezierCurveTo(-T*0.33,-T*0.95,-T*0.32,top+T*0.02,-T*0.06,top); g.closePath(); g.fill();
  g.fillStyle="rgba(214,248,255,.75)"; for(const [x,y,r] of [[-0.19,-0.86,0.035],[-0.13,-0.97,0.024],[-0.22,-0.72,0.022]]){ g.beginPath(); g.arc(x*T,y*T,r*T,0,7); g.fill(); }
  { const x=T*0.06, y=-T*1.03, s=T*0.095; g.fillStyle="#dff8ff"; g.beginPath(); g.moveTo(x,y-s); g.lineTo(x+s*0.72,y-s*0.1); g.lineTo(x,y+s); g.lineTo(x-s*0.72,y-s*0.1); g.closePath(); g.fill(); g.fillStyle="#8fdcff"; g.beginPath(); g.moveTo(x,y-s); g.lineTo(x+s*0.72,y-s*0.1); g.lineTo(x,y+s); g.closePath(); g.fill(); }
  for(const x of [-0.02,0.2]){ g.fillStyle="#fff"; g.beginPath(); g.ellipse(x*T,-T*0.72,T*0.095,T*(p.blink?0.015:0.115),0,0,7); g.fill(); if(!p.blink){ g.fillStyle="#ffc93a"; g.beginPath(); g.arc((x+0.02)*T,-T*0.715,T*0.066,0,7); g.fill(); g.fillStyle="#1a0a3a"; g.beginPath(); g.arc((x+0.025)*T,-T*0.715,T*0.036,0,7); g.fill(); g.fillStyle="#fff"; g.beginPath(); g.arc((x+0.045)*T,-T*0.745,T*0.017,0,7); g.fill(); } }
  g.strokeStyle="#33246e"; g.lineWidth=T*0.022; g.lineCap="round"; g.beginPath(); g.arc(T*0.1,-T*0.56,T*0.045,0.35,2.8); g.stroke(); g.lineCap="butt";
  skinArm(g,T,p.sw,p.air,p.still,"#8f7df0","#c9bcff",0.02,-0.5,0.28); };
