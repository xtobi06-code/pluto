// ---------- Neue Mechaniken, je Welt eigene ----------------------
// W1: R Sonnenstrahl (wandert, Schatten schützt) · D bröckelnder Sandstein (kommt wieder)
// W2: W Eiswand (Blaster schmilzt sie) · O dünnes Eis (bricht) · a/e Wind nach rechts/links
// W3: Y steigende Lava (Auslöser) · J Geysir (schleudert hoch) · k Feuerstab
// W4: l wenig Schwerkraft · h Schwerkraft-Aufzug · > < Förderband · n Laserschranke · p Teleporter (paarweise)
const MECH_SOLID=["W","D","O",">","<"];
for(const c of MECH_SOLID) SOLID.add(c);
function mechDecode(ch,x,y){ // gibt die Kachel zurück
  switch(ch){
    case "W": case "D": case "O": case ">": case "<": return ch;
    case "a": case "e": case "l": case "h": (L.zone||(L.zone={}))[x+","+y]=ch; return ".";
    case "R": ents.push({k:"sbeam",x:x+0.5,x0:x+0.5,y0:y,range:5,ph:(x*0.37)%1}); return ".";
    case "J": ents.push({k:"geyser",x:x+0.5,y:y+1,ph:(x*0.21)%1}); return "B";
    case "k": ents.push({k:"firebar",x:x+0.5,y:y+0.5,n:5,dir:x%2?1:-1}); return "B";
    case "n": ents.push({k:"gate",x:x+0.5,y0:y+1,ph:(x*0.13)%1}); return "B";
    case "p": { const t={k:"tele",x:x+0.5,y:y+1,id:(L.teles||(L.teles=[])).length}; L.teles.push(t); ents.push(t); return "."; }
    case "Y": (L.riseTrig||(L.riseTrig=[])).push(x); L.riseRow=y; return ".";
    case "A": L.riseLimit=y; return ".";
  }
  return null; }
function mechInit(){ L.crumb={}; L.melt={}; L.rise=null; if(L.teles){ L.teles.sort((a,b)=>a.x-b.x); L.teles.forEach((t,i)=>{ t.id=i; t.to=L.teles[i^1]||null; }); } }
function mechReset(){ // nach dem Tod: Sandstein und Eis wieder da, Lava zurück
  for(const k in L.crumb){ const [x,y]=k.split(",").map(Number), c=L.crumb[k].c; setTile(x,y,c); } L.crumb={};
  if(L.rise){ const cp=(L.check||L.start); Object.assign(L.rise,{y:Math.max(cp.y+5,L.rise.lim),on:false,trig:cp.x+1.5}); } }
function zoneAt(x,y){ return L.zone?L.zone[Math.floor(x)+","+Math.floor(y)]:undefined; }
function mechPre(){ if(!L) return;
  // Zonen am Körper (Mitte und Füße)
  const z1=zoneAt(P.x,P.y-0.45), z2=zoneAt(P.x,P.y-0.05), z=z1||z2;
  P.lowG=z==="l"; P.lift=z==="h";
  if(z==="a"||z==="e"){ const ox=P.x; P.x+=(z==="a"?1:-1)*(P.ground?2.2:3.2)*TICK; if(overlapSolid(P.x,P.y,PW,PH)) P.x=ox; if(tick%3===0) parts.push({x:P.x+(Math.random()-.5)*3,y:P.y-Math.random()*2,vx:(z==="a"?1:-1)*6,vy:0.5,t:0,life:0.5,c:"rgba(255,255,255,.8)",r:0.05}); }
  // unter den Füßen: Förderband, Sandstein, dünnes Eis
  if(P.ground&&!P.dead){ const fx=[Math.floor(P.x-PW/2+0.05),Math.floor(P.x),Math.floor(P.x+PW/2-0.05)], fy=Math.floor(P.y+0.05);
    for(const x of new Set(fx)){ const c=tch(x,fy);
      if(c===">"||c==="<"){ const ox=P.x; P.x+=(c===">"?1:-1)*3*TICK/ (new Set(fx)).size; if(overlapSolid(P.x,P.y,PW,PH)) P.x=ox; }
      if((c==="D"||c==="O")&&!L.crumb[x+","+fy]) L.crumb[x+","+fy]={c,t:0,gone:false}; } }
  if(mpA()) for(const q of mpRemoteFeet()){ if(!q.ground) continue; const fy=Math.floor(q.y+0.05); for(const x of new Set([Math.floor(q.x-PW/2+0.05),Math.floor(q.x),Math.floor(q.x+PW/2-0.05)])){ const c=tch(x,fy); if((c==="D"||c==="O")&&!L.crumb[x+","+fy]) L.crumb[x+","+fy]={c,t:0,gone:false}; } }
  for(const k in L.crumb){ const o=L.crumb[k], [x,y]=k.split(",").map(Number); o.t+=TICK;
    if(!o.gone){ const lim=o.c==="D"?0.45:0.7; if(tick%4===0) parts.push({x:x+Math.random(),y:y+0.1,vx:0,vy:1,t:0,life:0.3,c:o.c==="D"?"#e0b080":"#dff6ff",r:0.05});
      if(o.t>lim){ o.gone=true; o.t=0; setTile(x,y,"."); SFX[o.c==="D"?"bump":"shatter"](); for(let i=0;i<6;i++) parts.push({x:x+Math.random(),y:y+0.5,vx:(Math.random()-.5)*3,vy:Math.random()*3,t:0,life:0.6,c:o.c==="D"?"#c89060":"#bfe8ff",r:0.09,g:20}); } }
    else if(o.c==="D"&&o.t>3){ const blocked=Math.abs(P.x-(x+0.5))<0.9&&P.y>y&&P.y-PH<y+1; if(!blocked){ setTile(x,y,"D"); delete L.crumb[k]; } } }
  // steigende Lava
  if(L.riseTrig&&!L.rise){ const tx=Math.min(...L.riseTrig), ry=L.riseRow; let a=tx, b=tx; while(a>0&&!SOLID.has(tch(a-1,ry))) a--; while(b<L.W-1&&!SOLID.has(tch(b+1,ry))) b++;
    L.rise={y:L.H+1,y0:L.H+1,on:false,trig:tx,x0:a,x1:b+1,lim:L.riseLimit??4}; }
  if(L.rise&&!coOn()){ /* zu zweit: 82-koop-welten.js */ const r=L.rise;
    if(!r.on&&P.x>r.trig){ r.on=true; trauma=Math.min(1,trauma+0.3); SFX.slam(); }
    if(r.on&&!L.bossDead&&!P.win){ const gap=r.y-P.y, sp=gap>9?3.2:gap>5?1.35:0.95; r.y=Math.max(r.lim,r.y-sp*TICK); }
    if(!P.dead&&P.y-0.3>r.y&&P.x>r.x0&&P.x<r.x1) die(false,true); }
  // Teleporter
  if(P.teleCd>0) P.teleCd-=TICK; }
function mechGravity(g){ return P.lowG?g*0.35:g; }
function mechMaxFall(m){ return P.lowG?m*0.45:m; }
function mechAfterGravity(){ if(P.lift){ P.vy=Math.max(-8.5,P.vy-110*TICK); P.ground=false; } }
function meltHit(x,y){ const k=x+","+y; L.melt[k]=(L.melt[k]||0)+1; SFX.crack(); for(let i=0;i<5;i++) parts.push({x:x+0.5,y:y+Math.random(),vx:(Math.random()-.5)*2,vy:-1-Math.random()*2,t:0,life:0.6,c:"rgba(230,245,255,.8)",r:0.1});
  if(L.melt[k]>=3){ setTile(x,y,"."); SFX.shatter(); for(let i=0;i<14;i++) parts.push({x:x+Math.random(),y:y+Math.random(),vx:(Math.random()-.5)*4,vy:-2-Math.random()*3,t:0,life:0.9,c:i%2?"rgba(255,255,255,.7)":"#bfe8ff",r:0.12}); }
  else setTile(x,y,"W"); }
function floorBelow(x,y0){ for(let y=Math.floor(y0);y<L.H;y++) if(SOLID.has(tch(Math.floor(x),y))) return y; return L.H; }
function updateMech(e){ const t=levelTime;
  if(e.k==="sbeam"){ const s=((t*0.18+e.ph)%1), f=s<0.5?s*2:2-s*2; e.x=e.x0+f*e.range; e.y1=floorBelow(e.x,e.y0); e.y=e.y1;
    if(!P.dead&&Math.abs(P.x-e.x)<0.5&&P.y>e.y0&&P.y-PH<e.y1-0.02) hurt(); return; }
  if(e.k==="geyser"){ const c=(t/3.2+e.ph)%1; e.warn=c>0.55&&c<0.75; e.on=c>=0.75; e.h=4.5; e.onT=e.on?(e.onT||0)+TICK:0; if(e.on!==!!e.was){ e.was=e.on; if(e.on) hazardSnd(e,"geyser"); }
    if(e.on&&!P.dead&&Math.abs(P.x-e.x)<0.6&&P.y<=e.y-1+0.1&&P.y>e.y-1-e.h){ P.vy=-22; P.ground=false; P.airJumps=1; P.bounceT=1.0; if(tick%10===0) SFX.jump(); }
    if(e.on&&tick%2===0) parts.push({x:e.x+(Math.random()-.5)*0.6,y:e.y-1,vx:(Math.random()-.5)*2,vy:-12-Math.random()*4,t:0,life:0.4,c:Math.random()<0.5?"#ffffff":"#c8ecf8",r:0.1,g:10}); return; }
  if(e.k==="firebar"){ e.a=(t*1.6*e.dir)%(Math.PI*2); if(P.dead||P.nova>0) return;
    for(let i=1;i<=e.n;i++){ const bx=e.x+Math.cos(e.a)*i*0.5, by=e.y+Math.sin(e.a)*i*0.5; if(Math.abs(P.x-bx)<0.35+PW/2-0.1&&Math.abs(P.y-PH/2-by)<0.35+PH/2-0.1){ hurt(); break; } } return; }
  if(e.k==="gate"){ const c=(t/3.4+e.ph)%1; e.warn=c>0.45&&c<0.6; e.on=c>=0.6; e.y1=floorBelow(e.x,e.y0); if(e.on!==!!e.was){ e.was=e.on; if(e.on) hazardSnd(e,"gate"); }
    if(e.on&&!P.dead&&Math.abs(P.x-e.x)<0.35+PW/2-0.15&&P.y>e.y0&&P.y-PH<e.y1) hurt(); return; }
  if(e.k==="tele"){ if(e.to&&!P.dead&&!(P.teleCd>0)&&Math.abs(P.x-e.x)<0.5&&Math.abs(P.y-e.y)<0.6){ P.x=P.ox=e.to.x; P.y=P.oy=e.to.y; P.vx=0; P.vy=0; P.teleCd=1.0; SFX.power(); sparkle(e.x,e.y-0.6,"#c8a8ff",14); sparkle(e.to.x,e.to.y-0.6,"#c8a8ff",14); } return; }
}
// ---- Zeichnen ----
function drawMechTile(c,x,y,sx,sy,t){ const T=TS;
  if(c==="W"){ const n=(L.melt&&L.melt[x+","+y])||0; const gr=cx.createLinearGradient(sx,sy,sx+T,sy+T); gr.addColorStop(0,"rgba(235,250,255,.95)"); gr.addColorStop(1,"rgba(140,200,240,.9)");
    cx.fillStyle=gr; cx.fillRect(sx,sy,T,T); cx.strokeStyle="rgba(80,150,200,.8)"; cx.lineWidth=T*0.05; cx.strokeRect(sx+T*0.03,sy+T*0.03,T*0.94,T*0.94);
    cx.fillStyle="rgba(255,255,255,.7)"; cx.fillRect(sx+T*0.15,sy+T*0.12,T*0.1,T*0.5);
    if(n>0){ cx.strokeStyle="rgba(40,100,160,.85)"; cx.lineWidth=T*0.04; cx.beginPath(); cx.moveTo(sx+T*0.5,sy+T*0.1); cx.lineTo(sx+T*0.35,sy+T*0.45); cx.lineTo(sx+T*0.6,sy+T*0.6); if(n>1){ cx.moveTo(sx+T*0.6,sy+T*0.6); cx.lineTo(sx+T*0.45,sy+T*0.9); cx.moveTo(sx+T*0.35,sy+T*0.45); cx.lineTo(sx+T*0.1,sy+T*0.55); } cx.stroke(); }
    cx.fillStyle="rgba(255,150,80,.9)"; cx.font=`900 ${T*0.28}px Pluto,system-ui`; cx.textAlign="center"; cx.fillText("❄\uFE0E",sx+T*0.72,sy+T*0.85); cx.textAlign="left"; return true; }
  if(c==="D"){ const gr=cx.createLinearGradient(0,sy,0,sy+T); gr.addColorStop(0,"#f0c890"); gr.addColorStop(1,"#b07840"); cx.fillStyle=gr; cx.fillRect(sx,sy,T,T*0.8);
    cx.fillStyle="#8a5a30"; cx.fillRect(sx,sy+T*0.8,T,T*0.12); cx.strokeStyle="rgba(110,60,20,.7)"; cx.lineWidth=T*0.04; cx.beginPath(); cx.moveTo(sx+T*0.3,sy); cx.lineTo(sx+T*0.45,sy+T*0.4); cx.lineTo(sx+T*0.3,sy+T*0.8); cx.moveTo(sx+T*0.75,sy+T*0.2); cx.lineTo(sx+T*0.65,sy+T*0.55); cx.stroke();
    cx.fillStyle="rgba(255,240,200,.6)"; cx.fillRect(sx,sy,T,T*0.08); return true; }
  if(c==="O"){ cx.fillStyle="rgba(200,235,255,.8)"; cx.fillRect(sx,sy,T,T*0.35); cx.strokeStyle="rgba(120,180,230,.9)"; cx.lineWidth=T*0.04; cx.strokeRect(sx,sy,T,T*0.35);
    cx.strokeStyle="rgba(255,255,255,.8)"; cx.beginPath(); cx.moveTo(sx+T*0.1,sy+T*0.1); cx.lineTo(sx+T*0.4,sy+T*0.25); cx.lineTo(sx+T*0.8,sy+T*0.08); cx.stroke(); return true; }
  if(c===">"||c==="<"){ cx.fillStyle="#2d3867"; rr(cx,sx,sy,T,T*0.7,T*0.15); cx.fill(); cx.fillStyle="#56639e"; cx.fillRect(sx,sy,T,T*0.12);
    const d=c===">"?1:-1; cx.fillStyle="#ffd45a"; for(let i=0;i<2;i++){ const ax=sx+T*(0.3+i*0.45); cx.beginPath(); cx.moveTo(ax-d*T*0.12,sy+T*0.22); cx.lineTo(ax+d*T*0.12,sy+T*0.37); cx.lineTo(ax-d*T*0.12,sy+T*0.52); cx.closePath(); cx.fill(); } return true; }
  return false; }
/* Zonen laufen an freien Rändern weich aus, statt als Rechteck mit harter Kante im Bild zu stehen */
const ZTI=new Map(); function zoneTile(k,x,y,sx,sy,rgb,a){ const z=L.zone[k], T=TS, frei=(X,Y)=>L.zone[X+","+Y]!==z&&X>=0&&X<L.W&&Y>=0&&Y<L.H&&!solidAt(X,Y), m=(frei(x-1,y)?1:0)|(frei(x+1,y)?2:0)|(frei(x,y-1)?4:0)|(frei(x,y+1)?8:0), x0=Math.round(sx), y0=Math.round(sy), w=Math.round(sx+T)-x0, h=Math.round(sy+T)-y0; if(!m){ cx.fillStyle=`rgba(${rgb},${a})`; cx.fillRect(x0,y0,w,h); return; }
  const id=m+"|"+rgb+a; let c=ZTI.get(id); if(!c||c.T!==T){ const n=32, C=rgb.split(",").map(Number), q=u=>u*u*(3-2*u); c=mk(n,n); c.T=T; const g=c.getContext("2d"), D=g.createImageData(n,n); for(let j=0;j<n;j++) for(let i=0;i<n;i++){ const u=(i+0.5)/n, v=(j+0.5)/n, f=(m&1?q(u):1)*(m&2?q(1-u):1)*(m&4?q(v):1)*(m&8?q(1-v):1)*((m&3)===3?2.6:1), o=(j*n+i)*4; D.data[o]=C[0]; D.data[o+1]=C[1]; D.data[o+2]=C[2]; D.data[o+3]=255*a*f; } g.putImageData(D,0,0); ZTI.set(id,c); } cx.drawImage(c,x0,y0,w,h); }
function drawMechUnder(ox,oy,t){ if(!L.zone) return; const T=TS;
  for(const k in L.zone){ const [x,y]=k.split(",").map(Number), sx=(x-ox)*T, sy=(y-oy)*T; if(sx<-T||sx>SW||sy<-T||sy>SH) continue; const z=L.zone[k];
    if(z==="l"){ zoneTile(k,x,y,sx,sy,"130,152,245",0.1); if(hash(x,y)<0.3){ cx.fillStyle="rgba(204,213,251,.7)"; cx.beginPath(); cx.arc(sx+T*hash(y,x),sy+T*((t*0.2+hash(x,y))%1),T*0.04,0,7); cx.fill(); } }
    else if(z==="h"){ zoneTile(k,x,y,sx,sy,"120,255,220",0.17); cx.strokeStyle="rgba(160,255,230,.5)"; cx.lineWidth=T*0.04; const yy=sy+T*(1-((t*1.5+hash(x,y))%1)); cx.beginPath(); cx.moveTo(sx+T*0.3,yy); cx.lineTo(sx+T*0.5,yy-T*0.2); cx.lineTo(sx+T*0.7,yy); cx.stroke(); }
    else { const d=z==="a"?1:-1; cx.strokeStyle="rgba(255,255,255,.25)"; cx.lineWidth=T*0.03; const xx=sx+T*(((t*2*d+hash(x,y))%1+1)%1); cx.beginPath(); cx.moveTo(xx,sy+T*0.4); cx.lineTo(xx+d*T*0.35,sy+T*0.4); cx.stroke(); } } }
function drawMechEnt(e,sx,sy,t,ox,oy){ const T=TS;
  if(e.k==="sbeam"){ let up=0; const cxl=Math.floor(e.x); while(up<4&&!SOLID.has(tch(cxl,e.y0-up-1))) up++; const y0=(e.y0-up-oy)*T, y1=(e.y1-oy)*T, im=sbeamImg(T), fy=Math.min(y1,y0+T*Math.max(1.2,up*0.9)); if(fy>y0) cx.drawImage(im.f,sx-T*0.6,y0,T*1.2,fy-y0); if(y1>fy) cx.drawImage(im.s,sx-T*0.6,fy,T*1.2,y1-fy);
    cx.fillStyle="rgba(255,220,120,.5)"; cx.beginPath(); cx.ellipse(sx,y1,T*0.6,T*0.12,0,0,7); cx.fill(); return; }
  if(e.k==="geyser"){ /* Dampfstrahl: hell und kühl statt feurig, Pfeile zeigen, dass er trägt */ const gy=(e.y-1-oy)*T, c=(performance.now()/1000), up=(x,y,w,a)=>{ cx.strokeStyle=`rgba(40,150,190,${a})`; cx.lineWidth=T*0.1; cx.lineCap="round"; cx.lineJoin="round"; cx.beginPath(); cx.moveTo(x-w,y+w*0.7); cx.lineTo(x,y); cx.lineTo(x+w,y+w*0.7); cx.stroke(); cx.lineCap="butt"; }, puff=(x,y,r,a)=>{ cx.fillStyle=`rgba(244,252,255,${a})`; cx.beginPath(); cx.arc(x,y,r,0,7); cx.fill(); };
    if(e.on){ const g0=clamp((e.onT||0)/0.16,0,1), h=e.h*T*(1-(1-g0)*(1-g0)), gr=cx.createLinearGradient(0,gy-h,0,gy); gr.addColorStop(0,"rgba(232,248,255,0)"); gr.addColorStop(0.28,"rgba(226,246,255,.6)"); gr.addColorStop(1,"rgba(244,252,255,.92)"); cx.fillStyle=gr; cx.beginPath(); cx.moveTo(sx-T*0.3,gy); cx.quadraticCurveTo(sx-T*0.34,gy-h*0.5,sx-T*0.52,gy-h); cx.lineTo(sx+T*0.52,gy-h); cx.quadraticCurveTo(sx+T*0.34,gy-h*0.5,sx+T*0.3,gy); cx.fill();
      for(let i=0;i<7;i++){ const u=(c*1.5+i/7)%1, sd=i%2?1:-1; puff(sx+sd*T*(0.16+0.3*u),gy-h*u,T*(0.12+0.2*u),0.55*(1-u)); } for(let i=0;i<4;i++){ const u=(c*1.1+i/4)%1; if(h*u<T*0.3) continue; up(sx,gy-h*u*0.92,T*0.2,0.85*Math.min(1,(1-u)*2.2)); } }
    else if(e.warn){ for(let i=0;i<4;i++){ const u=(c*1.6+i/4)%1; puff(sx+Math.sin(i*2.1+c*3)*T*0.16,gy-T*0.75*u,T*(0.08+0.1*u),0.7*(1-u)); } }
    /* Düse: kühler Metallring mit Pfeil auf dem Block */ cx.fillStyle="#24506a"; rr(cx,sx-T*0.42,gy-T*0.07,T*0.84,T*0.24,T*0.08); cx.fill(); cx.fillStyle="#a6dcec"; rr(cx,sx-T*0.42,gy-T*0.07,T*0.84,T*0.08,T*0.04); cx.fill(); cx.fillStyle="#0f2c40"; cx.fillRect(sx-T*0.27,gy-T*0.07,T*0.54,T*0.06); cx.fillStyle="#24506a"; rr(cx,sx-T*0.25,gy+T*0.3,T*0.5,T*0.46,T*0.09); cx.fill(); cx.strokeStyle=e.on||e.warn?"#d8f8ff":"#7cc4da"; cx.lineWidth=T*0.075; cx.lineCap=cx.lineJoin="round"; for(const y of [0.4,0.54]){ cx.beginPath(); cx.moveTo(sx-T*0.12,gy+T*(y+0.1)); cx.lineTo(sx,gy+T*y); cx.lineTo(sx+T*0.12,gy+T*(y+0.1)); cx.stroke(); } cx.lineCap="butt"; return; }
  if(e.k==="firebar"){ for(let i=0;i<=e.n;i++){ const bx=sx+Math.cos(e.a||0)*i*0.5*T, by=sy+Math.sin(e.a||0)*i*0.5*T, r=T*(i?0.22:0.18); const gr=cx.createRadialGradient(bx,by,0,bx,by,r*1.6); gr.addColorStop(0,"#fff3b0"); gr.addColorStop(0.5,"#ff9a2a"); gr.addColorStop(1,"rgba(255,80,30,0)"); cx.fillStyle=gr; cx.beginPath(); cx.arc(bx,by,r*1.6,0,7); cx.fill(); } return; }
  if(e.k==="gate"){ const y0=(e.y0-oy)*T, y1=(e.y1-oy)*T; cx.fillStyle="#31407f"; rr(cx,sx-T*0.3,y0-T*0.3,T*0.6,T*0.3,T*0.08); cx.fill();
    if(e.on){ const gr=cx.createLinearGradient(sx-T*0.25,0,sx+T*0.25,0); gr.addColorStop(0,"rgba(255,80,160,0)"); gr.addColorStop(0.5,"rgba(255,140,220,.95)"); gr.addColorStop(1,"rgba(255,80,160,0)"); cx.fillStyle=gr; cx.fillRect(sx-T*0.25,y0,T*0.5,y1-y0); }
    else if(e.warn){ cx.strokeStyle=`rgba(255,100,180,${0.4+0.4*Math.sin(t*30)})`; cx.lineWidth=T*0.04; cx.setLineDash([T*0.2,T*0.15]); cx.beginPath(); cx.moveTo(sx,y0); cx.lineTo(sx,y1); cx.stroke(); cx.setLineDash([]); } return; }
  if(e.k==="tele"){ const cy=sy-T*0.6, pul=0.5+0.5*Math.sin(t*4+e.id); cx.strokeStyle=`rgba(200,168,255,${0.6+0.3*pul})`; cx.lineWidth=T*0.08; cx.beginPath(); cx.ellipse(sx,cy,T*0.38,T*0.6,0,0,7); cx.stroke();
    const gr=cx.createRadialGradient(sx,cy,0,sx,cy,T*0.5); gr.addColorStop(0,"rgba(255,255,255,.8)"); gr.addColorStop(1,"rgba(160,120,255,.15)"); cx.fillStyle=gr; cx.beginPath(); cx.ellipse(sx,cy,T*0.32,T*0.54,0,0,7); cx.fill();
    cx.fillStyle="#fff"; cx.font=`900 ${T*0.3}px Pluto,system-ui`; cx.textAlign="center"; cx.fillText(String.fromCharCode(65+(e.id>>1)),sx,cy+T*0.1); cx.textAlign="left"; return; } }
function drawMechOver(ox,oy,t){ if(!L.rise||L.rise.y>L.H) return; const T=TS, y=(L.rise.y-oy)*T; if(y>SH) return; cx.save(); cx.beginPath(); cx.rect((L.rise.x0-ox)*T,0,(L.rise.x1-L.rise.x0)*T,SH); cx.clip();
  const gr=cx.createLinearGradient(0,y,0,y+T*2); gr.addColorStop(0,"#ffd45a"); gr.addColorStop(0.15,"#ff7a2a"); gr.addColorStop(1,"#a82010"); cx.fillStyle=gr; cx.beginPath(); cx.moveTo(0,SH);
  for(let x=0;x<=SW;x+=T*0.5){ cx.lineTo(x,y+Math.sin(x/T*1.3+t*3)*T*0.12); } cx.lineTo(SW,SH); cx.closePath(); cx.fill();
  cx.fillStyle="rgba(255,240,180,.6)"; for(let i=0;i<8;i++){ const x=((i*137+t*40)%SW); cx.beginPath(); cx.arc(x,y+T*0.3+Math.sin(t*2+i)*T*0.1,T*0.06,0,7); cx.fill(); } cx.restore(); }
/* Gegnerfarben der Festungs-Themes passen zur jeweiligen Welt */
Object.assign(ENEMY_PAL,{sonnenburg:ENEMY_PAL.krater,eispalast:ENEMY_PAL.eis,vulkanfeste:ENEMY_PAL.glut,sternenstation:ENEMY_PAL.nebel});
Object.assign(THEME_COL,{sonnenburg:["#ffd8a0","#b0602a"],eispalast:["#e4f6ff","#3f86c4"],vulkanfeste:["#ffb070","#a82a1a"],sternenstation:["#deebf1","#607b86"]});

let SBEAM_IMG=null; function sbeamImg(T){ const w=Math.max(8,Math.round(T*1.2)); if(SBEAM_IMG&&SBEAM_IMG.w===w) return SBEAM_IMG;
  const mk=fade=>{ const c=document.createElement("canvas"); c.width=w; c.height=128; const g=c.getContext("2d");
    const gr=g.createLinearGradient(0,0,w,0); gr.addColorStop(0,"rgba(255,230,120,0)"); gr.addColorStop(0.5,"rgba(255,240,170,.65)"); gr.addColorStop(1,"rgba(255,230,120,0)"); g.fillStyle=gr; g.fillRect(0,0,w,128);
    g.fillStyle="rgba(255,250,210,.8)"; g.fillRect(w/2-w*0.067,0,w*0.133,128);
    if(fade){ g.globalCompositeOperation="destination-in"; const v=g.createLinearGradient(0,0,0,128); v.addColorStop(0,"rgba(0,0,0,0)"); v.addColorStop(1,"rgba(0,0,0,1)"); g.fillStyle=v; g.fillRect(0,0,w,128); }
    return c; };
  return SBEAM_IMG={w,f:mk(true),s:mk(false)}; }
