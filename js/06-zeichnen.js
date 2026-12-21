// ---------- Zeichnen -------------------------------------------
function drawTile(c,x,y,sx,sy,t){
  if(drawMechTile(c,x,y,sx,sy,t)) return;
  if(c==="#"){ const top=(y>0&&tch(x,y-1)!=="#"&&tch(x,y-1)!=="I")?1:0, Lf=tch(x-1,y)!=="#"?2:0, R=tch(x+1,y)!=="#"?4:0;
    cx.drawImage(SPR["g"+(top|Lf|R)+"_"+((hash(x,y)*3)|0)],sx,sy);
    if(!top){ let d=1; while(d<4&&tch(x,y-d-1)==="#") d++; cx.fillStyle=`rgba(25,10,35,${0.13*d})`; cx.fillRect(sx,sy,TS,TS); }
    const below=tch(x,y+1); if(y+1<L.H&&!SOLID.has(below)&&below!=="L") drawUnderside(x,y,sx,sy); }
  else if(c==="B") cx.drawImage(SPR.B,sx,sy);
  else if(c==="E") cx.drawImage(SPR.E,sx,sy);
  else if(c==="?"||ITEM_OF[c]){ cx.drawImage(SPR.Q,sx,sy); const a=0.18+0.12*Math.sin(t*4+x); cx.fillStyle=`rgba(255,255,255,${a})`; cx.fillRect(sx+TS*0.1,sy+TS*0.1,TS*0.8,TS*0.12); }
  else if(c==="-") cx.drawImage(SPR.plat,sx,sy+Math.round(Math.sin(t*2+x*0.5)*TS*0.03));
  else if(c==="^") cx.drawImage(SPR.spike,sx,sy);
  else if(c==="I") cx.drawImage(SPR.I,sx,sy);
  else if(c==="X"){ const top=tch(x,y-1)!=="X", bot=tch(x,y+1)!=="X"; const gr=cx.createLinearGradient(sx,0,sx+TS,0); gr.addColorStop(0,"#f4fdff"); gr.addColorStop(0.5,"#a8dcff"); gr.addColorStop(1,"#5fa8e0");
    cx.fillStyle=gr; cx.fillRect(sx+TS*0.1,sy,TS*0.8,TS); cx.strokeStyle="#2d6f9c"; cx.lineWidth=TS*0.05; cx.strokeRect(sx+TS*0.1,sy,TS*0.8,TS);
    cx.fillStyle="rgba(255,255,255,.7)"; cx.fillRect(sx+TS*0.2,sy+TS*0.08,TS*0.12,TS*0.84);
    cx.strokeStyle="rgba(45,111,156,.5)"; cx.lineWidth=TS*0.035; cx.beginPath(); cx.moveTo(sx+TS*0.5,sy+TS*0.2); cx.lineTo(sx+TS*0.65,sy+TS*0.45); cx.lineTo(sx+TS*0.45,sy+TS*0.7); cx.stroke();
    if(top){ cx.fillStyle="#dff6ff"; cx.beginPath(); cx.moveTo(sx+TS*0.1,sy); cx.lineTo(sx+TS*0.3,sy-TS*0.35); cx.lineTo(sx+TS*0.5,sy-TS*0.05); cx.lineTo(sx+TS*0.7,sy-TS*0.45); cx.lineTo(sx+TS*0.9,sy); cx.closePath(); cx.fill(); cx.strokeStyle="#2d6f9c"; cx.lineWidth=TS*0.04; cx.stroke(); } }
  else if(c==="v") cx.drawImage(SPR.spikeDown,sx,sy);
  else if(c==="L") drawLava(x,y,sx,sy,t);
  else if(c==="|"&&state==="editor"){ cx.strokeStyle="rgba(255,120,140,.9)"; cx.lineWidth=TS*0.08; cx.setLineDash([TS*0.15,TS*0.12]); cx.beginPath(); cx.moveTo(sx+TS/2,sy+TS*0.05); cx.lineTo(sx+TS/2,sy+TS*0.95); cx.stroke(); cx.setLineDash([]);
    cx.fillStyle="rgba(255,120,140,.9)"; cx.beginPath(); cx.moveTo(sx+TS*0.15,sy+TS/2); cx.lineTo(sx+TS*0.35,sy+TS*0.35); cx.lineTo(sx+TS*0.35,sy+TS*0.65); cx.fill(); cx.beginPath(); cx.moveTo(sx+TS*0.85,sy+TS/2); cx.lineTo(sx+TS*0.65,sy+TS*0.35); cx.lineTo(sx+TS*0.65,sy+TS*0.65); cx.fill(); }
}
function bumpOff(x,y){ const b=L.bumps.get(x+","+y); return b?Math.round(Math.sin(b*Math.PI)*TS*0.3):0; }
// Statische Kacheln werden in 8×8-Blöcke vorgezeichnet: pro Frame ~15 Bilder statt ~400 Einzelkacheln.
const CH=8, TC={L:null,ts:0,th:"",map:new Map(),pool:[]}, DYN=new Set(["?","P","K","N","U","-","L"]);
function tcKey(kx,ky){ return (kx+2)*4096+(ky+2); }
function tcFree(c){ if(c instanceof HTMLCanvasElement){ if(TC.pool.length<8) TC.pool.push(c); else c.width=0; } else if(c&&c.close) c.close(); }
function tcReset(){ for(const c of TC.map.values()) tcFree(c.cv); TC.map.clear(); TC.L=L; TC.ts=TS; TC.th=BG.theme; }
function tcInval(x,y,r=1){ if(TC.L!==L) return; const k0=new Set(); for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++) k0.add(tcKey(Math.floor((x+dx)/CH),Math.floor((y+dy)/CH)));
  for(const k of k0){ const c=TC.map.get(k); if(c){ TC.map.delete(k); tcFree(c.cv); } } }
function tcBuild(kx,ky){
  const sz=CH*TS; let cvs=TC.pool.pop(); if(!cvs) cvs=document.createElement("canvas"); if(cvs.width!==sz||cvs.height!==sz){ cvs.width=sz; cvs.height=sz; }
  const g=cvs.getContext("2d"); g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,sz,sz);
  const X0=kx*CH, Y0=ky*CH, dyn=[], main=cx, t=performance.now()/1000; cx=g;
  try{ for(let y=Math.max(0,Y0-1);y<=Math.min(L.H-1,Y0+CH);y++) for(let x=Math.max(0,X0-1);x<=Math.min(L.W-1,X0+CH);x++){
      const c=tch(x,y); if(c===".") continue; const inside=x>=X0&&x<X0+CH&&y>=Y0&&y<Y0+CH;
      if(DYN.has(c)||L.bumps.has(x+","+y)){ if(inside) dyn.push(x,y); continue; }
      drawTile(c,x,y,(x-X0)*TS,(y-Y0)*TS,t); } }
  finally{ cx=main; }
  const key=tcKey(kx,ky), e={cv:cvs,dyn}; TC.map.set(key,e);
  if(HAS_BMP) createImageBitmap(cvs).then(b=>{ if(TC.map.get(key)===e&&e.cv===cvs){ e.cv=b; tcFree(cvs); } else if(b.close) b.close(); }).catch(()=>{});
  while(TC.map.size>30){ const k=TC.map.keys().next().value, c=TC.map.get(k); TC.map.delete(k); tcFree(c.cv); }
  return e; }
function drawTiles(ox,oy,vw=VIEW_W,vh=VIEW_H){
  const t=performance.now()/1000;
  if(state==="editor"){ // Editor: direkt zeichnen (Kacheln ändern sich ständig)
    const x0=Math.floor(ox)-1,x1=Math.ceil(ox+vw)+1,y0=Math.max(0,Math.floor(oy)-1),y1=Math.min(L.H-1,Math.ceil(oy+vh)+1);
    for(let y=y0;y<=y1;y++)for(let x=Math.max(0,x0);x<=Math.min(L.W-1,x1);x++){ const c=tch(x,y); if(c===".") continue; drawTile(c,x,y,Math.round((x-ox)*TS),Math.round((y-oy)*TS)-bumpOff(x,y),t); }
    return; }
  if(TC.L!==L||TC.ts!==TS||TC.th!==BG.theme) tcReset();
  const kx0=Math.max(0,Math.floor(ox/CH)), kx1=Math.min(Math.ceil(L.W/CH)-1,Math.floor((ox+vw)/CH)),
        ky0=Math.max(0,Math.floor(oy/CH)), ky1=Math.min(Math.ceil(L.H/CH)-1,Math.floor((oy+vh)/CH));
  let built=0; const vis=[];
  for(let ky=ky0;ky<=ky1;ky++) for(let kx=kx0;kx<=kx1;kx++){
    const k=tcKey(kx,ky); let e=TC.map.get(k); if(e){ TC.map.delete(k); TC.map.set(k,e); } else { e=tcBuild(kx,ky); built++; }
    cx.drawImage(e.cv,Math.round((kx*CH-ox)*TS),Math.round((ky*CH-oy)*TS)); vis.push(e); }
  for(const e of vis){ const d=e.dyn; for(let i=0;i<d.length;i+=2){ const x=d[i], y=d[i+1]; if(L.bumps.has(x+","+y)) continue; drawTile(tch(x,y),x,y,Math.round((x-ox)*TS),Math.round((y-oy)*TS),t); } }
  for(const k of L.bumps.keys()){ const i=k.indexOf(","), x=+k.slice(0,i), y=+k.slice(i+1); drawTile(tch(x,y),x,y,Math.round((x-ox)*TS),Math.round((y-oy)*TS)-bumpOff(x,y),t); }
  if(!built){ // einen Block in Laufrichtung vorab zeichnen, damit beim Scrollen kein Frame hängt
    for(const kx of [kx1+1,kx0-1]) if(kx>=0&&kx<Math.ceil(L.W/CH)) for(let ky=ky0;ky<=ky1;ky++) if(!TC.map.has(tcKey(kx,ky))){ tcBuild(kx,ky); return; } }
}
function drawPlatform(sx,sy,w,type,t){ // sx,sy = linke obere Ecke
  if(type==="s"){ const T=TS, gr=cx.createLinearGradient(0,sy,0,sy+T*0.6); gr.addColorStop(0,"#5a3a30"); gr.addColorStop(1,"#22100c");
    cx.fillStyle=gr; cx.beginPath(); cx.moveTo(sx,sy+T*0.05); cx.lineTo(sx+w*T,sy+T*0.05); cx.lineTo(sx+w*T-T*0.25,sy+T*0.6); cx.lineTo(sx+T*0.25,sy+T*0.6); cx.closePath(); cx.fill();
    cx.fillStyle="#7a5244"; cx.fillRect(sx,sy,w*T,T*0.12);
    cx.strokeStyle=`rgba(255,150,50,${0.5+0.3*Math.sin(t*4+sx*0.01)})`; cx.lineWidth=T*0.05; cx.beginPath(); cx.moveTo(sx+T*0.4,sy+T*0.2); cx.lineTo(sx+T*1.1,sy+T*0.4); cx.lineTo(sx+T*1.6,sy+T*0.25); cx.lineTo(sx+T*2.4,sy+T*0.45); cx.stroke(); return; }
  for(let i=0;i<w;i++) cx.drawImage(SPR.plat,Math.round(sx+i*TS),Math.round(sy));
  const f=0.6+0.4*Math.sin(t*12); cx.fillStyle=`rgba(255,${type==="h"?190:150},90,${0.55*f})`;
  for(const k of [0.5,w-0.5]){ cx.beginPath(); cx.ellipse(sx+k*TS,sy+TS*0.42,TS*0.1,TS*(0.12+0.06*f),0,0,7); cx.fill(); }
  cx.fillStyle="rgba(40,40,90,.8)"; cx.beginPath(); const mx=sx+w*TS/2, my=sy+TS*0.16;
  if(type==="h"){ cx.moveTo(mx-TS*0.45,my); cx.lineTo(mx-TS*0.3,my-TS*0.07); cx.lineTo(mx-TS*0.3,my+TS*0.07); cx.moveTo(mx+TS*0.45,my); cx.lineTo(mx+TS*0.3,my-TS*0.07); cx.lineTo(mx+TS*0.3,my+TS*0.07); }
  else { cx.moveTo(mx,my-TS*0.1); cx.lineTo(mx-TS*0.09,my); cx.lineTo(mx+TS*0.09,my); cx.moveTo(mx,my+TS*0.1); cx.lineTo(mx-TS*0.09,my+TS*0.01); cx.lineTo(mx+TS*0.09,my+TS*0.01); }
  cx.fill(); }
function drawBlasterGun(g,r,mg){ /* gleiche Form wie das Icon; Ursprung = Griff */ g.save(); g.translate(r*0.55,-r*0.08);
  if(mg) for(const dy of [-0.55,0.45]){ g.fillStyle="#ff7ae0"; rr(g,r*0.35,dy*r,r*0.5,r*0.18,r*0.08); g.fill(); }
  g.fillStyle="#7a3b12"; g.beginPath(); g.moveTo(-r*0.55,r*0.05); g.lineTo(-r*0.15,r*0.05); g.lineTo(-r*0.3,r*0.95); g.lineTo(-r*0.75,r*0.9); g.closePath(); g.fill();
  g.fillStyle="#ffffff"; rr(g,-r*0.85,-r*0.45,r*1.3,r*0.6,r*0.28); g.fill(); g.strokeStyle="#c2531a"; g.lineWidth=r*0.1; g.stroke();
  g.fillStyle="#ff8a3d"; for(const fx of [-0.55,-0.3,-0.05]) g.fillRect(fx*r,-r*0.62,r*0.13,r*0.2);
  g.fillStyle="#c9d1e6"; rr(g,r*0.4,-r*0.3,r*0.55,r*0.3,r*0.1); g.fill(); g.strokeStyle="#7a849c"; g.lineWidth=r*0.06; g.stroke();
  g.fillStyle=mg?"#ff9af0":"#ffd27a"; g.beginPath(); g.arc(r*0.98,-r*0.15,r*0.1,0,7); g.fill(); g.restore(); }
function drawItem(type,x,y,t){ // Mittelpunkt x,y
  const r=TS*0.3, g=cx; g.save(); g.translate(x,y);
  const glow=(c)=>{ const gl=g.createRadialGradient(0,0,0,0,0,r*1.9); gl.addColorStop(0,c); gl.addColorStop(1,"rgba(0,0,0,0)"); g.fillStyle=gl; g.beginPath(); g.arc(0,0,r*1.9,0,7); g.fill(); };
  if(type==="shield"){ glow("rgba(110,220,255,.7)");
    const bub=g.createRadialGradient(0,0,r*0.2,0,0,r*1.05); bub.addColorStop(0,"rgba(120,230,255,.08)"); bub.addColorStop(0.75,"rgba(120,230,255,.28)"); bub.addColorStop(1,"rgba(230,252,255,.95)");
    g.fillStyle=bub; g.beginPath(); g.arc(0,0,r*1.05,0,7); g.fill();
    g.save(); g.beginPath(); g.arc(0,0,r,0,7); g.clip(); g.rotate(t*0.6); g.strokeStyle="rgba(200,248,255,.45)"; g.lineWidth=Math.max(1,r*0.06);
    const hx=r*0.42; for(let i=-2;i<=2;i++) for(let j=-2;j<=2;j++){ const cx0=i*hx*1.5, cy0=j*hx*1.73+(i&1?hx*0.865:0); g.beginPath(); for(let k=0;k<6;k++){ const a=k*Math.PI/3; g.lineTo(cx0+Math.cos(a)*hx*0.55,cy0+Math.sin(a)*hx*0.55); } g.closePath(); g.stroke(); }
    g.restore();
    g.beginPath(); g.moveTo(0,-r*0.55); g.lineTo(r*0.42,-r*0.38); g.quadraticCurveTo(r*0.42,r*0.2,0,r*0.58); g.quadraticCurveTo(-r*0.42,r*0.2,-r*0.42,-r*0.38); g.closePath();
    const cr=g.createLinearGradient(0,-r*0.55,0,r*0.58); cr.addColorStop(0,"#ffffff"); cr.addColorStop(1,"#5fd2ff"); g.fillStyle=cr; g.fill(); g.lineWidth=r*0.08; g.strokeStyle="#1d6fa8"; g.stroke();
    starPath(g,0,-r*0.02,r*0.22,r*0.1); g.fillStyle="#1d6fa8"; g.fill();
    g.fillStyle="rgba(255,255,255,.9)"; g.beginPath(); g.ellipse(-r*0.45,-r*0.5,r*0.18,r*0.09,-0.7,0,7); g.fill();
    for(let k=0;k<3;k++){ const a=t*2.4+k*2.094; g.fillStyle="#e8fbff"; starPath(g,Math.cos(a)*r*1.25,Math.sin(a)*r*0.5,r*0.14,r*0.05,4,a); g.fill(); } }
  else if(type==="blaster"||type==="mega"){ const mg=type==="mega"; glow(mg?`hsla(${300+Math.sin(t*5)*30},100%,70%,.85)`:"rgba(255,170,80,.7)"); g.rotate(-0.15);
    if(mg) for(const dy of [-0.55,0.45]){ g.fillStyle="#ff7ae0"; rr(g,r*0.35,dy*r,r*0.5,r*0.18,r*0.08); g.fill(); }
    g.fillStyle="#7a3b12"; g.beginPath(); g.moveTo(-r*0.55,r*0.05); g.lineTo(-r*0.15,r*0.05); g.lineTo(-r*0.3,r*0.95); g.lineTo(-r*0.75,r*0.9); g.closePath(); g.fill();   // Griff
    g.fillStyle="#ffffff"; rr(g,-r*0.85,-r*0.45,r*1.3,r*0.6,r*0.28); g.fill(); g.strokeStyle="#c2531a"; g.lineWidth=r*0.08; g.stroke();          // Körper
    g.fillStyle="#ff8a3d"; for(const fx of [-0.55,-0.3,-0.05]){ g.fillRect(fx*r,-r*0.62,r*0.13,r*0.2); }                                         // Kühlrippen
    g.fillStyle="#c9d1e6"; rr(g,r*0.4,-r*0.3,r*0.55,r*0.3,r*0.1); g.fill();                                                                       // Lauf
    const tip=g.createRadialGradient(r*1.0,-r*0.15,0,r*1.0,-r*0.15,r*0.38); tip.addColorStop(0,"#fff6c0"); tip.addColorStop(0.5,"rgba(255,150,60,.9)"); tip.addColorStop(1,"rgba(255,90,40,0)");
    g.fillStyle=tip; g.beginPath(); g.arc(r*1.0,-r*0.15,r*0.38,0,7); g.fill(); }
  else if(type==="nova"){ glow(`hsla(${(t*200)%360},100%,70%,.8)`); g.rotate(Math.sin(t*4)*0.2); starPath(g,0,0,r*0.95,r*0.42); const gr=g.createLinearGradient(0,-r,0,r); gr.addColorStop(0,"#fffbd0"); gr.addColorStop(1,"#ffc43a"); g.fillStyle=gr; g.fill();
    g.fillStyle="#3a2400"; g.beginPath(); g.ellipse(-r*0.18,-r*0.05,r*0.07,r*0.13,0,0,7); g.ellipse(r*0.18,-r*0.05,r*0.07,r*0.13,0,0,7); g.fill(); }
  else if(type==="shoes"){ glow("rgba(140,200,255,.75)"); g.fillStyle="#4f8fe0"; g.beginPath(); g.moveTo(-r*0.6,-r*0.6); g.lineTo(-r*0.1,-r*0.6); g.lineTo(-r*0.1,0); g.lineTo(r*0.75,r*0.05); g.quadraticCurveTo(r*0.9,r*0.5,r*0.5,r*0.5); g.lineTo(-r*0.6,r*0.5); g.closePath(); g.fill();
    g.fillStyle="#dff1ff"; g.fillRect(-r*0.6,r*0.32,r*1.3,r*0.18); g.fillStyle="#fff"; g.beginPath(); g.ellipse(-r*0.75,-r*0.25,r*0.35,r*0.14,-0.5,0,7); g.ellipse(-r*0.78,-r*0.02,r*0.3,r*0.12,-0.2,0,7); g.fill(); }
  g.restore(); }
function drawUnderside(x,y,sx,sy){ // Unterkante von Decken/Überhängen
  const TH=THEMES[BG.theme||"krater"], cave=BG.theme==="hoehle";
  cx.fillStyle="rgba(10,4,16,.35)"; cx.fillRect(sx,sy+TS*0.82,TS,TS*0.18);
  cx.fillStyle="rgba(20,10,24,.55)";
  for(let k=0;k<2;k++){ const h=hash(x*3+k,y*7); if(h<(cave?0.45:0.6)) continue; const px=sx+TS*(0.2+k*0.5+hash(x,k)*0.15), len=TS*(0.1+h*(cave?0.3:0.18));
    cx.beginPath(); cx.moveTo(px-TS*0.12,sy+TS*0.98); cx.lineTo(px+TS*0.12,sy+TS*0.98); cx.lineTo(px,sy+TS+len); cx.closePath(); cx.fill(); }
  if(cave&&hash(x,y*3)>0.72){ const px=sx+TS*0.5, py=sy+TS*1.02, tt=performance.now()/1000, a=0.6+0.4*Math.sin(tt*2+x);
    const gl=cx.createRadialGradient(px,py,0,px,py,TS*0.7); gl.addColorStop(0,`rgba(120,230,255,${0.35*a})`); gl.addColorStop(1,"rgba(120,230,255,0)"); cx.fillStyle=gl; cx.fillRect(px-TS*0.7,py-TS*0.7,TS*1.4,TS*1.4);
    cx.fillStyle="#9ff0ff"; for(const [dx,h2] of [[-0.12,0.32],[0.02,0.45],[0.14,0.28]]){ cx.beginPath(); cx.moveTo(px+dx*TS-TS*0.05,py-TS*0.04); cx.lineTo(px+dx*TS+TS*0.05,py-TS*0.04); cx.lineTo(px+dx*TS,py+h2*TS); cx.closePath(); cx.fill(); } }
}
function drawLava(x,y,sx,sy,t){
  const top=tch(x,y-1)!=="L";
  if(top){ const g=cx.createLinearGradient(0,sy,0,sy+TS); g.addColorStop(0,"#ffe08a"); g.addColorStop(0.35,"#ff7a2a"); g.addColorStop(1,"#c2301a"); cx.fillStyle=g;
    cx.beginPath(); cx.moveTo(sx,sy+TS); for(let i=0;i<=4;i++){ const xx=sx+i*TS/4; cx.lineTo(xx,sy+TS*(0.28+0.06*Math.sin(t*3+(x*4+i)*0.9))); } cx.lineTo(sx+TS,sy+TS); cx.closePath(); cx.fill();
    cx.fillStyle="rgba(255,240,180,.8)"; const bx=(hash(x,7)+t*0.15)%1; cx.beginPath(); cx.arc(sx+bx*TS,sy+TS*0.55+Math.sin(t*2+x)*TS*0.08,TS*0.06,0,7); cx.fill();
    const gl=cx.createLinearGradient(0,sy-TS*0.6,0,sy+TS*0.3); gl.addColorStop(0,"rgba(255,120,40,0)"); gl.addColorStop(1,"rgba(255,120,40,.35)"); cx.fillStyle=gl; cx.fillRect(sx,sy-TS*0.6,TS,TS*0.9); }
  else { cx.fillStyle="#c2301a"; cx.fillRect(sx,sy,TS,TS); cx.fillStyle="rgba(255,150,60,.35)"; cx.beginPath(); cx.arc(sx+TS*(0.3+0.4*hash(x,y)),sy+TS*(0.5+0.3*Math.sin(t+x+y)),TS*0.12,0,7); cx.fill(); }
}
function W2S(x,y,ox,oy){return [(x-ox)*TS,(y-oy)*TS];}

function drawAstronaut(x,y,o){ // x,y in Screen-Pixeln (Füße Mitte)
  if(o.skin&&o.skin!=="pluto"&&SKIN_DRAW[o.skin]) return drawSkin(x,y,o);
  const T=TS, g=cx, ACC=o.acc||"#ff8a3d", S=o.big?1.15:1; g.save(); g.translate(x,y); g.scale(o.face*o.sqx*S,o.sqy*S);
  const walk=o.walk, air=o.air, sw=air?0.5:Math.sin(walk*Math.PI)*0.55;
  const legY=-T*0.28;
  // Beine
  if(o.nova){ const gl=g.createRadialGradient(0,-T*0.6,0,0,-T*0.6,T*0.95); gl.addColorStop(0,`hsla(${(performance.now()/4)%360},100%,70%,.55)`); gl.addColorStop(1,"rgba(255,255,255,0)"); g.fillStyle=gl; g.beginPath(); g.arc(0,-T*0.6,T*0.95,0,7); g.fill(); }
  const leg=(off,ang,col)=>{g.save();g.translate(off,legY);g.rotate(ang);g.fillStyle=col;rr(g,-T*0.1,0,T*0.2,T*0.3,T*0.08);g.fill();
    g.fillStyle=o.shoes?"#4f8fe0":ACC;rr(g,-T*0.12,T*0.2,T*0.26,T*0.1,T*0.05);g.fill();
    if(o.shoes){ g.fillStyle="rgba(200,235,255,.9)"; g.beginPath(); g.ellipse(-T*0.15,T*0.2,T*0.1,T*0.04,-0.5,0,7); g.fill(); } g.restore();};
  leg(-T*0.1, air? -0.5: -sw, "#d6dcef");
  // Jetpack-Flamme
  if(o.boost>0){ const fl=T*(0.35+0.35*o.boost+Math.random()*0.12); const fx=-T*0.26, fy=-T*0.3;
    const fg=g.createLinearGradient(0,fy,0,fy+fl); fg.addColorStop(0,"#ffffff"); fg.addColorStop(0.3,"#8fe9ff"); fg.addColorStop(0.7,"rgba(255,160,70,.85)"); fg.addColorStop(1,"rgba(255,90,40,0)");
    g.fillStyle=fg; g.beginPath(); g.moveTo(fx-T*0.08,fy); g.quadraticCurveTo(fx,fy+fl*1.4,fx+T*0.08,fy); g.closePath(); g.fill(); }
  // Rucksack
  g.fillStyle="#9aa3c4";rr(g,-T*0.36,-T*0.72,T*0.2,T*0.42,T*0.07);g.fill();g.fillStyle=ACC;g.fillRect(-T*0.34,-T*0.6,T*0.06,T*0.16);
  // Körper
  const bg=g.createLinearGradient(0,-T*0.7,0,-T*0.2);bg.addColorStop(0,"#ffffff");bg.addColorStop(1,"#cfd6ee");
  g.fillStyle=bg;rr(g,-T*0.22,-T*0.66,T*0.44,T*0.42,T*0.14);g.fill();
  g.fillStyle="#5ac8ff";rr(g,-T*0.05,-T*0.52,T*0.17,T*0.1,T*0.03);g.fill(); // Brustpanel
  g.fillStyle="#ff5d73";g.beginPath();g.arc(T*0.03,-T*0.36,T*0.03,0,7);g.fill();
  leg(T*0.1, air? 0.35: sw, "#eef1fb");
  // Arm
  const still=air?0:Math.max(0,1-Math.abs(sw)/0.3); // im Stand: Arm seitlich am Körper statt vor dem Bauch
  g.save();g.translate(T*(o.blaster?0.1:0.02-0.03*still),-T*(o.blaster?0.56:0.6));g.rotate(o.blaster?(-Math.PI/2+0.3+sw*0.06):air?-2.3:(-sw*0.9+0.5*still)); /* im Stand hängt die Hand seitlich an der Hüfte */ g.fillStyle="#eef1fb";rr(g,-T*0.07,0,T*0.14,T*0.28,T*0.07);g.fill();
  g.fillStyle=ACC;g.beginPath();g.arc(0,T*0.28,T*0.075,0,7);g.fill();
  g.restore(); if(o.blaster){ const rot=-Math.PI/2+0.3+sw*0.06, ax=0.1, hx=ax-Math.sin(rot)*0.28, hy=-0.56+Math.cos(rot)*0.28; g.save(); g.translate(T*hx,T*hy); drawBlasterGun(g,T*0.2,o.mega); g.restore(); }
  // Helm
  const hy=-T*0.86, hr=T*0.31;
  g.fillStyle="#ffffff";g.beginPath();g.arc(0,hy,hr,0,7);g.fill();g.strokeStyle="#b9c1dd";g.lineWidth=T*0.035;g.stroke();
  // Antenne
  g.strokeStyle="#b9c1dd";g.lineWidth=T*0.03;g.beginPath();g.moveTo(-T*0.12,hy-hr*0.85);g.lineTo(-T*0.18,hy-hr*1.35);g.stroke();
  g.fillStyle=o.acc||"#ff5d73";g.beginPath();g.arc(-T*0.18,hy-hr*1.38,T*0.045,0,7);g.fill();
  // Visier
  const vg=g.createLinearGradient(0,hy-hr*0.6,0,hy+hr*0.6);vg.addColorStop(0,"#2f3b8f");vg.addColorStop(1,"#141a45");
  g.fillStyle=vg;rr(g,-hr*0.35,hy-hr*0.55,hr*1.12,hr*1.0,hr*0.45);g.fill();
  // Augen
  const blink=o.blink?0.15:1;
  g.fillStyle="#bff3ff";g.beginPath();g.ellipse(hr*0.12,hy-hr*0.05,hr*0.1,hr*0.17*blink,0,0,7);g.ellipse(hr*0.48,hy-hr*0.05,hr*0.1,hr*0.17*blink,0,0,7);g.fill();
  g.fillStyle="rgba(255,255,255,.55)";g.beginPath();g.ellipse(-hr*0.05,hy-hr*0.32,hr*0.16,hr*0.08,-0.5,0,7);g.fill();
  g.restore();
}
// Gegnerfarben je Welt/Thema: [oben, unten, Kontur, Akzent]
const BOSS_PAL=[ // [oben je Wut], [unten je Wut], Kontur
  [["#fff1a8","#ffd86a","#ffb04a"],["#ff9a2a","#f06a1e","#d23a12"],"#8a2a0c"],
  [["#eafcff","#c4eeff","#ffd6f2"],["#3f8fcf","#4f6fcf","#8a4fb8"],"#1d4f7a"],
  [["#ffd27a","#ffab5a","#ff7a4a"],["#a8341a","#8a1c10","#5a0c08"],"#4a1408"],
  [["#f3cfff","#dcaaff","#ffa8e6"],["#6a3fc0","#5a2a9a","#8a2a7a"],"#2c1d5a"]];
// Frost Golem: kantiger Eisriese mit Kristallschultern, leuchtenden Augen; lehnt sich beim Ansturm vor, taumelt benommen
function drawGolem(g,e,T){ const at=tick/60, st=e.st, dir=e.dir<0?-1:1, mh=e.maxHp||4, ph2=(e.hp??mh)<=mh/2+1e-6, sq=e.squash||0;
  const walk=st==="walk"||st==="charge", sp=st==="charge"?14:5, ph=walk?Math.sin(at*sp):0;
  g.save(); g.scale(dir*(1+sq*0.12),1-sq*0.16);
  const lean=st==="charge"?0.22:st==="chargeWind"?-0.12:st==="stun"?-0.18+Math.sin(at*3)*0.05:st==="hurt"?-0.25:0;
  // Beine
  const leg=(x,lift,c)=>{ g.fillStyle=c; g.beginPath(); g.moveTo(x-T*0.27,-T*0.62); g.lineTo(x+T*0.27,-T*0.62); g.lineTo(x+T*0.32,-lift); g.lineTo(x-T*0.32,-lift); g.closePath(); g.fill(); g.strokeStyle="#1d4f7a"; g.lineWidth=T*0.05; g.stroke(); };
  leg(-T*0.45,Math.max(0,ph)*T*0.22,"#4f8fc8"); 
  g.rotate(lean);
  const by=st==="stun"?T*0.05:Math.abs(ph)*T*0.05;
  // hinterer Arm
  const armSw=st==="charge"?-0.9:st==="chargeWind"?0.5:st==="stun"?0.5+Math.sin(at*3)*0.2:-ph*0.45;
  const arm=(x,y,a,c,c2)=>{ g.save(); g.translate(x,y); g.rotate(a); g.fillStyle=c; g.beginPath(); g.moveTo(-T*0.2,-T*0.05); g.lineTo(T*0.2,-T*0.05); g.lineTo(T*0.24,T*0.75); g.lineTo(-T*0.24,T*0.75); g.closePath(); g.fill(); g.strokeStyle="#1d4f7a"; g.lineWidth=T*0.05; g.stroke();
    g.fillStyle=c2; g.beginPath(); g.moveTo(-T*0.32,T*0.7); g.lineTo(T*0.32,T*0.7); g.lineTo(T*0.27,T*1.08); g.lineTo(-T*0.27,T*1.08); g.closePath(); g.fill(); g.stroke(); g.restore(); };
  const thr=st==="throwWind", tk=thr?Math.min(1,(e.t||0)/0.35):0; arm(-T*0.8,-T*1.62+by,thr?lerp(-armSw*0.8,Math.PI+0.36,tk):-armSw*0.8,"#5f9fd8","#7fb8e8");
  // Rumpf (Facetten)
  const y0=-T*0.5+by, y1=-T*1.85+by, gr=g.createLinearGradient(-T,y1,T*0.6,y0); gr.addColorStop(0,"#f2fdff"); gr.addColorStop(0.45,"#a8dcff"); gr.addColorStop(1,"#4f8fc8");
  g.fillStyle=gr; g.beginPath(); g.moveTo(-T*0.72,y0); g.lineTo(T*0.72,y0); g.lineTo(T*0.98,y1+T*0.35); g.lineTo(T*0.62,y1); g.lineTo(-T*0.62,y1); g.lineTo(-T*0.98,y1+T*0.35); g.closePath(); g.fill(); g.strokeStyle="#1d4f7a"; g.lineWidth=T*0.06; g.stroke();
  g.fillStyle="rgba(255,255,255,.55)"; g.beginPath(); g.moveTo(-T*0.55,y1+T*0.12); g.lineTo(-T*0.1,y1+T*0.12); g.lineTo(-T*0.35,y1+T*0.7); g.lineTo(-T*0.78,y1+T*0.42); g.closePath(); g.fill();
  g.fillStyle="rgba(29,79,122,.25)"; g.beginPath(); g.moveTo(T*0.15,y0); g.lineTo(T*0.72,y0); g.lineTo(T*0.9,y1+T*0.5); g.lineTo(T*0.35,y1+T*0.85); g.closePath(); g.fill();
  // Risse (mehr in Phase 2)
  g.strokeStyle=ph2?"rgba(120,230,255,.95)":"rgba(29,79,122,.55)"; g.lineWidth=T*(ph2?0.045:0.035); g.beginPath(); g.moveTo(-T*0.2,y0); g.lineTo(-T*0.05,y0-T*0.35); g.lineTo(-T*0.25,y0-T*0.6); g.moveTo(T*0.4,y1+T*0.4); g.lineTo(T*0.2,y1+T*0.65);
  if(ph2){ g.moveTo(T*0.55,y0); g.lineTo(T*0.35,y0-T*0.45); g.lineTo(T*0.5,y0-T*0.75); g.moveTo(-T*0.6,y1+T*0.5); g.lineTo(-T*0.35,y1+T*0.75); } g.stroke();
  // Kristallschultern
  const crys=(x,y,s,a)=>{ g.save(); g.translate(x,y); g.rotate(a); [[-0.18,0.55,-0.25],[0,0.8,0],[0.2,0.5,0.3]].forEach(([dx,h,r])=>{ g.save(); g.rotate(r); const cg=g.createLinearGradient(-T*0.1*s,0,T*0.1*s,0); cg.addColorStop(0,"#ffffff"); cg.addColorStop(1,"#7fd8ff"); g.fillStyle=cg; g.beginPath(); g.moveTo(dx*T*s-T*0.1*s,0); g.lineTo(dx*T*s,-h*T*s); g.lineTo(dx*T*s+T*0.1*s,0); g.closePath(); g.fill(); g.strokeStyle="#3a8fc8"; g.lineWidth=T*0.03; g.stroke(); g.restore(); }); g.restore(); };
  crys(-T*0.75,y1+T*0.25,1,-0.35); crys(T*0.72,y1+T*0.25,0.9,0.35);
  // Kopf
  const hx=T*0.12+(st==="charge"?T*0.12:0), hy=y1+T*0.05+(st==="charge"?T*0.12:0);
  g.fillStyle="#cdeeff"; g.beginPath(); g.moveTo(hx-T*0.36,hy); g.lineTo(hx+T*0.36,hy); g.lineTo(hx+T*0.3,hy-T*0.48); g.lineTo(hx-T*0.3,hy-T*0.48); g.closePath(); g.fill(); g.strokeStyle="#1d4f7a"; g.lineWidth=T*0.05; g.stroke();
  const ec=ph2?"#ff7ae0":"#7ff3ff", ex=hx+T*0.12, ey=hy-T*0.26;
  if(st==="stun"){ g.strokeStyle="#1d4f7a"; g.lineWidth=T*0.05; [ex-T*0.17,ex+T*0.06].forEach(x=>{ g.beginPath(); for(let i=0;i<14;i++){ const a=i*0.75+at*6, r=T*0.012*i*0.6; g.lineTo(x+Math.cos(a)*r,ey+Math.sin(a)*r); } g.stroke(); });
    for(let i=0;i<3;i++){ const a=at*4+i*2.1, sx=hx+Math.cos(a)*T*0.55, sy=hy-T*0.7+Math.sin(a)*T*0.15; g.fillStyle="#ffe36a"; g.beginPath(); for(let k=0;k<10;k++){ const r=k%2?T*0.05:T*0.12, b=k*Math.PI/5-Math.PI/2; g.lineTo(sx+Math.cos(b)*r,sy+Math.sin(b)*r); } g.closePath(); g.fill(); } }
  else { g.save(); g.shadowColor=ec; g.shadowBlur=T*(0.35+0.15*Math.sin(at*6)); g.fillStyle=ec; rr(g,ex-T*0.24,ey-T*0.05,T*0.16,T*0.1,T*0.03); g.fill(); rr(g,ex,ey-T*0.05,T*0.16,T*0.1,T*0.03); g.fill(); g.restore();
    g.strokeStyle="#1d4f7a"; g.lineWidth=T*0.06; g.beginPath(); g.moveTo(ex-T*0.27,ey-T*0.16); g.lineTo(ex-T*0.04,ey-T*0.08); g.moveTo(ex+T*0.2,ey-T*0.16); g.lineTo(ex-0.0,ey-T*0.08); g.stroke(); }
  if(thr&&tk>0.55) drawIceBoulder(g,0,-T*2.92+by,T*0.6*Math.min(1,(tk-0.55)/0.3+0.4),0.4);
  // vorderer Arm, vorderes Bein
  arm(T*0.78,-T*1.6+by,thr?lerp(armSw,Math.PI-0.36,tk):armSw,"#7fb8e8","#a8dcff"); 
  g.rotate(-lean); leg(T*0.45,Math.max(0,-ph)*T*0.22,"#6aa8dc");
  g.restore(); }
function drawIceBoulder(g,x,y,r,rot){ if(r<=1) return; g.save(); g.translate(x,y); g.rotate(rot);
  const gr=g.createRadialGradient(-r*0.35,-r*0.35,r*0.1,0,0,r); gr.addColorStop(0,"#ffffff"); gr.addColorStop(0.5,"#bfe8ff"); gr.addColorStop(1,"#4f8fc8");
  g.fillStyle=gr; g.beginPath(); for(let i=0;i<9;i++){ const a=i/9*Math.PI*2, rr2=r*(0.88+0.12*((i*7)%3)/2); g.lineTo(Math.cos(a)*rr2,Math.sin(a)*rr2); } g.closePath(); g.fill(); g.strokeStyle="#1d4f7a"; g.lineWidth=Math.max(1.5,r*0.09); g.stroke();
  g.strokeStyle="rgba(29,79,122,.45)"; g.lineWidth=Math.max(1,r*0.06); g.beginPath(); g.moveTo(-r*0.5,-r*0.1); g.lineTo(0,r*0.2); g.lineTo(r*0.45,-r*0.25); g.moveTo(0,r*0.2); g.lineTo(r*0.1,r*0.75); g.stroke(); g.restore(); }
const ENEMY_PAL={
  krater: {glorp:["#ffcf8a","#c0703a","#7a3f1c","#fff2a8"], hopper:["#e4e8f2","#8a93ad","#4d5366","#ff8a3d"], spiky:["#ff9a6a","#b2452a","#6e2410","#ffe0c8"]},
  hoehle: {glorp:["#d8b48a","#7a5236","#43291a","#9ff0ff"], hopper:["#c9b8aa","#6a5a4e","#3a2e26","#9ff0ff"], spiky:["#c08a6a","#6a3a2a","#3a1a10","#9ff0ff"]},
  eis:    {drone:["#eefcff","#5cb4e4","#2d6f9c","#ffffff"], glorp:["#eefcff","#5cb4e4","#2d6f9c","#ffffff"], hopper:["#ffffff","#b9d9ee","#6c9cbf","#5cb4e4"], spiky:["#e4f9ff","#4fa6d6","#1e5f8a","#ffffff"]},
  glut:   {drone:["#ffcf6a","#c0442a","#6a1c10","#ffef8a"], glorp:["#5a332a","#1e0f0c","#ff7a2a","#ffb347"], hopper:["#ffcf6a","#e0442a","#8a1c10","#fff2a8"], spiky:["#3a2622","#120806","#ff6a2a","#ffb347"]},
  nebel:  {drone:["#c9b8ff","#5a3fc8","#2c1d7a","#ff8fda"], glorp:["#ffc4f0","#c04aa8","#7a1c6a","#fff0fb"], hopper:["#c9b8ff","#5a3fc8","#2c1d7a","#ff8fda"], spiky:["#e8c4ff","#8a3fd1","#4a1c7a","#fff0ff"]},
  festung:{drone:["#d0d7ea","#6b7286","#3d4356","#ff5d73"], glorp:["#d0d7ea","#6b7286","#3d4356","#ff5d73"], hopper:["#ffd45a","#b07a1a","#5a3d0c","#ff5d73"], spiky:["#a9b2cc","#4d5366","#22263a","#ff5d73"]}};
function drawEnemy(e,sx,sy){
  const T=TS,g=cx; g.save(); g.translate(sx,sy);
  if(!e.alive&&!e.flip){ g.scale(1.3,0.35); }
  if(e.flip) g.scale(1,-1), g.translate(0,T*0.7);
  const t=e.t||0;
  if(e.type==="spiky"){
    const wob=Math.sin(t*9)*0.05; g.scale(1+wob,1-wob);
    const pS=(ENEMY_PAL[BG.theme]||ENEMY_PAL.krater).spiky;
    g.fillStyle=pS[3]; for(let i=0;i<5;i++){ const a=-Math.PI+(i+0.5)*Math.PI/5; g.beginPath(); g.moveTo(Math.cos(a-0.25)*T*0.34,-T*0.32+Math.sin(a-0.25)*T*0.34); g.lineTo(Math.cos(a)*T*0.62,-T*0.32+Math.sin(a)*T*0.62); g.lineTo(Math.cos(a+0.25)*T*0.34,-T*0.32+Math.sin(a+0.25)*T*0.34); g.fill(); }
    const gr=g.createLinearGradient(0,-T*0.7,0,0); gr.addColorStop(0,pS[0]); gr.addColorStop(1,pS[1]); g.fillStyle=gr; g.beginPath(); g.ellipse(0,-T*0.32,T*0.4,T*0.33,0,0,7); g.fill(); g.strokeStyle=pS[2]; g.lineWidth=T*0.04; g.stroke();
    if(BG.theme==="glut"){ g.strokeStyle="rgba(255,140,50,.85)"; g.lineWidth=T*0.03; g.beginPath(); g.moveTo(-T*0.25,-T*0.2); g.lineTo(-T*0.1,-T*0.12); g.lineTo(T*0.05,-T*0.2); g.moveTo(T*0.12,-T*0.1); g.lineTo(T*0.26,-T*0.18); g.stroke(); }
    g.fillStyle="#fff"; [-1,1].forEach(k=>{g.beginPath();g.arc(k*T*0.13+e.dir*T*0.05,-T*0.35,T*0.09,0,7);g.fill();}); g.fillStyle="#2a0718"; [-1,1].forEach(k=>{g.beginPath();g.arc(k*T*0.13+e.dir*T*0.08,-T*0.34,T*0.045,0,7);g.fill();});
    g.strokeStyle="#2a0718"; g.lineWidth=T*0.04; g.beginPath(); g.moveTo(-T*0.22,-T*0.48); g.lineTo(-T*0.05,-T*0.43); g.moveTo(T*0.22,-T*0.48); g.lineTo(T*0.05,-T*0.43); g.stroke();
  } else if(e.type==="boss"){
    if(e.binv>0.15&&((tick>>2)&1)) g.globalAlpha=0.45;
    const BW=(e.world||(L&&L.world)||1); if(BW===2){ drawGolem(g,e,T); } else if(BW===3){ drawWorm(g,e,T); } else if(BW===4){ drawShip(g,e,T); } else if(BW===5){ drawStorm(g,e,T); } else if(BW===6){ drawWarden(g,e,T); } else if(BW===7){ drawKraken(g,e,T); } else if(BW===8){ drawShepherd(g,e,T); } else {
    const sq=e.squash||0, wob=Math.sin(t*6)*0.04; g.scale(1+wob+sq*0.22,1-wob-sq*0.28); const W=T*0.95, H=T*1.65, mh=e.maxHp||3, rage=clamp((e.rageBase||0)+Math.floor((mh-Math.ceil(e.hp??mh))*3/mh),0,2), BP=BOSS_PAL[(e.world||(L&&L.world)||1)-1]||BOSS_PAL[0], SC=BP[2];
    if((e.world||(L&&L.world)||1)===1){ const pul=0.5+0.5*Math.sin(t*4), au=g.createRadialGradient(0,-H*0.5,W*0.3,0,-H*0.5,W*2.1); au.addColorStop(0,`rgba(255,200,80,${0.35+0.15*pul})`); au.addColorStop(1,"rgba(255,120,30,0)"); g.fillStyle=au; g.beginPath(); g.arc(0,-H*0.5,W*2.1,0,7); g.fill();
      g.save(); g.globalAlpha=0.5; g.strokeStyle="#ffe08a"; g.lineWidth=T*0.05; for(let k=0;k<8;k++){ const a=k/8*Math.PI*2+t*0.6, r1=W*1.25, r2=W*(1.45+0.12*Math.sin(t*5+k)); g.beginPath(); g.moveTo(Math.cos(a)*r1,-H*0.5+Math.sin(a)*r1*0.85); g.lineTo(Math.cos(a)*r2,-H*0.5+Math.sin(a)*r2*0.85); g.stroke(); } g.restore(); }
    const gr=g.createLinearGradient(0,-H,0,0);gr.addColorStop(0,BP[0][rage]);gr.addColorStop(1,BP[1][rage]);
    g.fillStyle=gr;g.beginPath();g.moveTo(-W,0);g.bezierCurveTo(-W*1.1,-H*1.15,W*1.1,-H*1.15,W,0);g.closePath();g.fill(); g.strokeStyle=SC;g.lineWidth=T*0.07;g.stroke();
    g.fillStyle="#ffd45a"; g.beginPath(); g.moveTo(-W*0.45,-H*0.83); g.lineTo(-W*0.5,-H*1.08); g.lineTo(-W*0.22,-H*0.95); g.lineTo(0,-H*1.15); g.lineTo(W*0.22,-H*0.95); g.lineTo(W*0.5,-H*1.08); g.lineTo(W*0.45,-H*0.83); g.closePath(); g.fill();
    g.fillStyle="#fff"; g.beginPath(); g.arc(e.dir*T*0.15,-H*0.55,T*0.3,0,7); g.fill(); g.fillStyle="#1c1240"; g.beginPath(); g.arc(e.dir*T*0.27,-H*0.53,T*0.14,0,7); g.fill();
    g.strokeStyle=SC; g.lineWidth=T*0.08; g.beginPath(); g.moveTo(e.dir*T*-0.2,-H*0.78); g.lineTo(e.dir*T*0.45,-H*0.68); g.stroke();
    g.fillStyle=SC; rr(g,-T*0.4,-H*0.25,T*0.8,T*0.12,T*0.05); g.fill(); }
    
  } else if(e.type==="icicle"){
    if(e.temp&&e.gy&&(e.st==="shake"||e.st==="fall")){ const d=(e.gy-e.y)*T, k=clamp(1-(e.gy-e.y)/9,0.25,1); g.fillStyle=`rgba(20,40,90,${0.22+0.3*k})`; g.beginPath(); g.ellipse(0,d,T*0.42*k+T*0.12,T*0.1,0,0,7); g.fill(); }
    const k=e.st==="grow"?Math.min(1,e.t/0.8):1, h=T*0.88*k, w=T*0.24*(0.6+0.4*k);
    const gr=g.createLinearGradient(-w,0,w,0); gr.addColorStop(0,"#bfeaff"); gr.addColorStop(0.45,"#f4fdff"); gr.addColorStop(1,"#5cb4e4");
    g.fillStyle=gr; g.beginPath(); g.moveTo(-w,-T*0.88); g.lineTo(w,-T*0.88); g.lineTo(T*0.03,-T*0.88+h); g.closePath(); g.fill();
    g.strokeStyle="#2d6f9c"; g.lineWidth=T*0.035; g.stroke();
    g.fillStyle="rgba(255,255,255,.85)"; g.beginPath(); g.moveTo(-w*0.55,-T*0.84); g.lineTo(-w*0.15,-T*0.84); g.lineTo(-w*0.1,-T*0.88+h*0.55); g.closePath(); g.fill();
    if(e.st==="shake"||e.st==="fall"){ g.fillStyle="#1c1240"; g.beginPath(); g.arc(-T*0.07,-T*0.66,T*0.035,0,7); g.arc(T*0.08,-T*0.66,T*0.035,0,7); g.fill(); }
  } else if(e.type==="fireball"){
    const up=(e.vy||0)<0; if(!up) g.scale(1,-1), g.translate(0,T*0.66);
    const r=T*0.33, cy=-T*0.33;
    const gl=g.createRadialGradient(0,cy,0,0,cy,r*1.9); gl.addColorStop(0,"rgba(255,170,60,.55)"); gl.addColorStop(1,"rgba(255,90,30,0)"); g.fillStyle=gl; g.beginPath(); g.arc(0,cy,r*1.9,0,7); g.fill();
    g.fillStyle="#ff6a2a"; g.beginPath(); g.moveTo(-r*0.9,cy+r*0.2); g.quadraticCurveTo(-r*0.4,cy+r*2.2+Math.sin(t*20)*r*0.3,0,cy+r*1.2); g.quadraticCurveTo(r*0.4,cy+r*2.2+Math.cos(t*18)*r*0.3,r*0.9,cy+r*0.2); g.fill();
    const bg=g.createRadialGradient(-r*0.3,cy-r*0.3,0,0,cy,r); bg.addColorStop(0,"#fff6c0"); bg.addColorStop(0.5,"#ffb347"); bg.addColorStop(1,"#e0442a"); g.fillStyle=bg; g.beginPath(); g.arc(0,cy,r,0,7); g.fill();
    g.fillStyle="#3a0c04"; g.beginPath(); g.ellipse(-r*0.32,cy-r*0.15,r*0.13,r*0.22,0,0,7); g.ellipse(r*0.32,cy-r*0.15,r*0.13,r*0.22,0,0,7); g.fill();
    g.strokeStyle="#3a0c04"; g.lineWidth=T*0.04; g.beginPath(); g.moveTo(-r*0.55,cy-r*0.55); g.lineTo(-r*0.15,cy-r*0.4); g.moveTo(r*0.55,cy-r*0.55); g.lineTo(r*0.15,cy-r*0.4); g.stroke();
  } else if(e.type==="drone"&&e.jelly){ drawJelly(g,e,TS,t);
  } else if(e.type==="drone"){
    const tl=Math.sin(t*2.4)*0.12; g.rotate(tl*(e.dir||1)*-1);
    const pD=(ENEMY_PAL[BG.theme]||ENEMY_PAL.nebel).drone||["#c9b8ff","#5a3fc8","#2c1d7a","#ff8fda"];
    g.fillStyle="rgba(140,230,255,.35)"; g.beginPath(); g.ellipse(0,-T*0.05,T*0.28,T*0.06,0,0,7); g.fill();
    const dm=g.createLinearGradient(0,-T*0.7,0,-T*0.3); dm.addColorStop(0,"rgba(230,250,255,.95)"); dm.addColorStop(1,"rgba(140,220,255,.6)");
    g.fillStyle=dm; g.beginPath(); g.ellipse(0,-T*0.38,T*0.24,T*0.26,0,Math.PI,0); g.fill();
    g.fillStyle="#fff"; g.beginPath(); g.arc(e.dir*T*0.06,-T*0.44,T*0.1,0,7); g.fill(); g.fillStyle="#1c1240"; g.beginPath(); g.arc(e.dir*T*0.1,-T*0.44,T*0.05,0,7); g.fill();
    const bd=g.createLinearGradient(0,-T*0.42,0,-T*0.18); bd.addColorStop(0,pD[0]); bd.addColorStop(1,pD[1]);
    g.fillStyle=bd; g.beginPath(); g.ellipse(0,-T*0.3,T*0.45,T*0.13,0,0,7); g.fill(); g.strokeStyle=pD[2]; g.lineWidth=T*0.035; g.stroke();
    for(let i=-1;i<=1;i++){ g.fillStyle=((t*4+i)|0)%3===i+1?"#fff38a":pD[3]; g.beginPath(); g.arc(i*T*0.24,-T*0.29,T*0.045,0,7); g.fill(); }
  } else if(e.type==="glorp"){
    const wob=Math.sin(t*10)*0.06; g.scale(1+wob,1-wob);
    const pG=e.sun?["#fff1a8","#ff8a2a","#8a2a0c"]:(ENEMY_PAL[BG.theme]||ENEMY_PAL.krater).glorp; if(e.sun){ const au=g.createRadialGradient(0,-T*0.35,T*0.1,0,-T*0.35,T*0.8); au.addColorStop(0,"rgba(255,190,70,.45)"); au.addColorStop(1,"rgba(255,120,30,0)"); g.fillStyle=au; g.beginPath(); g.arc(0,-T*0.35,T*0.8,0,7); g.fill(); }
    const gr=g.createLinearGradient(0,-T*0.75,0,0);gr.addColorStop(0,pG[0]);gr.addColorStop(1,pG[1]);
    g.fillStyle=gr;g.beginPath();g.moveTo(-T*0.4,0);g.bezierCurveTo(-T*0.45,-T*0.85,T*0.45,-T*0.85,T*0.4,0);g.closePath();g.fill();
    g.strokeStyle=pG[2];g.lineWidth=T*0.04;g.stroke();
    if(BG.theme==="krater"||BG.theme==="hoehle"){ g.fillStyle="rgba(90,40,20,.28)"; [[-0.18,-0.25,0.07],[0.2,-0.18,0.05],[0.02,-0.52,0.05]].forEach(([a,b,r2])=>{g.beginPath();g.arc(a*T,b*T,r2*T,0,7);g.fill();}); }
    if(BG.theme==="eis"){ g.fillStyle="rgba(255,255,255,.85)"; g.beginPath(); g.moveTo(-T*0.3,-T*0.52); g.quadraticCurveTo(0,-T*0.78,T*0.3,-T*0.52); g.lineTo(T*0.2,-T*0.47); g.lineTo(T*0.1,-T*0.55); g.lineTo(0,-T*0.48); g.lineTo(-T*0.12,-T*0.56); g.lineTo(-T*0.2,-T*0.47); g.closePath(); g.fill(); }
    if(BG.theme==="glut"){ g.strokeStyle="rgba(255,140,50,.9)"; g.lineWidth=T*0.035; g.beginPath(); g.moveTo(-T*0.28,-T*0.15); g.lineTo(-T*0.12,-T*0.3); g.lineTo(-T*0.18,-T*0.45); g.moveTo(T*0.25,-T*0.12); g.lineTo(T*0.15,-T*0.28); g.stroke(); }
    if(THEMES[BG.theme]&&THEMES[BG.theme].fort||BG.theme==="festung"){ g.fillStyle="rgba(255,255,255,.6)"; [[-0.25,-0.15],[0.25,-0.15],[0,-0.6]].forEach(([a,b])=>{g.beginPath();g.arc(a*T,b*T,T*0.035,0,7);g.fill();}); }
    // Fühler
    g.strokeStyle=pG[1];g.lineWidth=T*0.05;[-1,1].forEach(s=>{g.beginPath();g.moveTo(s*T*0.12,-T*0.6);g.quadraticCurveTo(s*T*0.2,-T*0.9,s*T*0.28+Math.sin(t*6)*T*0.03,-T*0.95);g.stroke();
      g.fillStyle=pG[3];g.beginPath();g.arc(s*T*0.28+Math.sin(t*6)*T*0.03,-T*0.95,T*0.06,0,7);g.fill();});
    // Auge
    g.fillStyle="#fff";g.beginPath();g.arc(e.dir*T*0.06,-T*0.4,T*0.16,0,7);g.fill();
    g.fillStyle="#1c1240";g.beginPath();g.arc(e.dir*T*0.11,-T*0.4,T*0.075,0,7);g.fill();
    g.fillStyle=pG[2];g.fillRect(-T*0.15,-T*0.16,T*0.3,T*0.04);
  } else {
    const sq=e.ground?1:1.12; g.scale(1/sq,sq);
    const pH=(ENEMY_PAL[BG.theme]||ENEMY_PAL.krater).hopper;
    const gr=g.createLinearGradient(0,-T*0.8,0,0);gr.addColorStop(0,pH[0]);gr.addColorStop(1,pH[1]);
    // Feder
    g.strokeStyle="#cfd6ee";g.lineWidth=T*0.05;g.beginPath();for(let i=0;i<=4;i++){g.lineTo((i%2?1:-1)*T*0.12,-i*T*0.06);}g.stroke();
    g.fillStyle=gr;rr(g,-T*0.36,-T*0.82,T*0.72,T*0.58,T*0.25);g.fill();g.strokeStyle=pH[2];g.lineWidth=T*0.04;g.stroke();
    g.fillStyle=pH[3]; g.beginPath(); g.arc(0,-T*0.86,T*0.06,0,7); g.fill(); g.strokeStyle=pH[2]; g.lineWidth=T*0.03; g.beginPath(); g.moveTo(0,-T*0.82); g.lineTo(0,-T*0.86); g.stroke();
    g.fillStyle="#fff";[-1,1].forEach(s=>{g.beginPath();g.arc(s*T*0.14,-T*0.56,T*0.1,0,7);g.fill();});
    g.fillStyle="#1c1240";[-1,1].forEach(s=>{g.beginPath();g.arc(s*T*0.14+e.dir*T*0.03,-T*0.55,T*0.05,0,7);g.fill();});
    g.fillStyle="#fff";g.beginPath();g.moveTo(-T*0.1,-T*0.38);g.lineTo(-T*0.05,-T*0.32);g.lineTo(0,-T*0.38);g.lineTo(T*0.05,-T*0.32);g.lineTo(T*0.1,-T*0.38);g.fill();
  }
  g.restore();
}
function drawDoor(e,sx,sy,t){
  const T=TS,g=cx; g.save(); g.translate(sx,sy); const w=T*0.9,h=T*1.6;
  g.fillStyle="#2a2350"; g.beginPath(); g.moveTo(-w/2,0); g.lineTo(-w/2,-h+w/2); g.arc(0,-h+w/2,w/2,Math.PI,0); g.lineTo(w/2,0); g.closePath(); g.fill();
  const gr=g.createRadialGradient(0,-h*0.45,0,0,-h*0.45,w*0.6); gr.addColorStop(0,"rgba(190,250,255,.95)"); gr.addColorStop(0.6,"rgba(90,180,255,.6)"); gr.addColorStop(1,"rgba(120,60,255,.25)");
  g.fillStyle=gr; g.beginPath(); g.ellipse(0,-h*0.45,w*0.36,h*0.4,0,0,7); g.fill();
  g.strokeStyle="rgba(255,255,255,.7)"; g.lineWidth=T*0.04; for(let i=0;i<3;i++){ const a=t*3+i*2.1; g.beginPath(); g.ellipse(0,-h*0.45,w*0.26*(0.5+0.5*Math.sin(a)),h*0.3,0,0,7); g.stroke(); }
  g.strokeStyle="#8fe9ff"; g.lineWidth=T*0.06; g.beginPath(); g.moveTo(-w/2,0); g.lineTo(-w/2,-h+w/2); g.arc(0,-h+w/2,w/2,Math.PI,0); g.lineTo(w/2,0); g.stroke();
  // Pfeil zur Wand: „hier rein“
  const dir=e.x<L.W/2?-1:1; g.fillStyle="rgba(255,255,255,"+(0.45+0.35*Math.sin(t*5))+")"; g.beginPath(); g.moveTo(dir*w*0.2,-h-T*0.25); g.lineTo(-dir*w*0.05,-h-T*0.4); g.lineTo(-dir*w*0.05,-h-T*0.1); g.fill();
  g.restore(); }
function drawCapsule(e,sx,sy){ // Trostziel im Wettrennen, wenn die Rakete voll ist
  const T=TS,g=cx; g.save(); g.translate(sx,sy);
  g.fillStyle="#6b7286"; g.fillRect(-T*0.6,-T*0.15,T*1.2,T*0.15);
  const gr=g.createLinearGradient(-T*0.5,0,T*0.5,0); gr.addColorStop(0,"#d0d7ea"); gr.addColorStop(1,"#8c93a8");
  g.fillStyle=gr; g.beginPath(); g.ellipse(0,-T*0.65,T*0.5,T*0.55,0,0,7); g.fill(); g.strokeStyle="#3d4356"; g.lineWidth=T*0.05; g.stroke();
  g.fillStyle="#8fe9ff"; g.beginPath(); g.arc(0,-T*0.72,T*0.2,0,7); g.fill();
  g.fillStyle="#ffd45a"; g.font=font(T*0.26,900); g.textAlign="center"; g.fillText("Pod",0,-T*1.4);
  g.restore(); }
function drawRocket(e,sx,sy){
  if(MP.inGame&&MP.game&&(MP.game.fin!=null?!MP.game.seat:mpRaceFull())) return drawCapsule(e,sx,sy); // wer einen Platz hat, fliegt mit der Rakete
  const T=TS,g=cx; g.save(); g.translate(sx,sy);
  const w=T*1.0,h=T*2.6;
  // Flossen
  g.fillStyle="#ff5d73";[-1,1].forEach(s=>{g.beginPath();g.moveTo(s*w*0.35,-h*0.35);g.lineTo(s*w*0.8,-T*0.05);g.lineTo(s*w*0.35,-T*0.15);g.fill();});
  const gr=g.createLinearGradient(-w/2,0,w/2,0);gr.addColorStop(0,"#ffffff");gr.addColorStop(1,"#c3c9e6");
  const body=()=>{g.beginPath();g.moveTo(-w*0.42,-T*0.12);g.lineTo(-w*0.42,-h*0.62);g.quadraticCurveTo(0,-h*1.12,w*0.42,-h*0.62);g.lineTo(w*0.42,-T*0.12);g.closePath();};
  body();g.fillStyle=gr;g.fill();
  g.save();body();g.clip();g.fillStyle="#ff5d73";g.fillRect(-w,-h*1.2,2*w,h*0.42);g.fillStyle="rgba(255,255,255,.35)";g.fillRect(-w,-h*0.79,2*w,h*0.02);g.restore();
  body();g.strokeStyle="#8d95bb";g.lineWidth=T*0.04;g.stroke();
  g.fillStyle="#2f3b8f";g.beginPath();g.arc(0,-h*0.55,w*0.2,0,7);g.fill();g.strokeStyle="#ffd45a";g.lineWidth=T*0.06;g.stroke();
  g.fillStyle="rgba(255,255,255,.6)";g.beginPath();g.arc(-w*0.06,-h*0.59,w*0.06,0,7);g.fill();
  g.fillStyle="#555b7e";rr(g,-w*0.25,-T*0.16,w*0.5,T*0.16,T*0.04);g.fill();
  if(L&&L.hasBoss&&!L.bossDead){ g.fillStyle="#ff3355"; g.beginPath(); g.arc(0,-h*1.02,T*0.09,0,7); g.fill(); }
  if(!e.fly){ const f=0.5+0.5*Math.sin(performance.now()/120); g.fillStyle=`rgba(200,220,255,${0.25+f*0.2})`; g.beginPath();g.ellipse(0,T*0.02,w*0.35,T*0.06,0,0,7);g.fill(); }
  else { const fl=T*(0.6+Math.random()*0.4); const fg=g.createLinearGradient(0,0,0,fl);fg.addColorStop(0,"#fff3b0");fg.addColorStop(1,"rgba(255,120,40,0)");
    g.fillStyle=fg;g.beginPath();g.moveTo(-w*0.22,0);g.quadraticCurveTo(0,fl*1.6,w*0.22,0);g.fill(); }
  g.restore();
}
function drawFlag(e,sx,sy,t){
  const T=TS,g=cx; g.save();g.translate(sx,sy);
  g.fillStyle="#555b7e";rr(g,-T*0.2,-T*0.12,T*0.4,T*0.12,T*0.04);g.fill();
  g.fillStyle="#cfd6ee";g.fillRect(-T*0.04,-T*2.6,T*0.08,T*2.5);
  const col=e.on?"#7affd4":"#8d95bb"; g.fillStyle=col; g.beginPath();g.moveTo(T*0.04,-T*2.55);
  for(let i=0;i<=6;i++){g.lineTo(T*0.04+i*T*0.11,-T*2.55+Math.sin(t*5+i*0.9)*T*0.05*(i/6));}
  for(let i=6;i>=0;i--){g.lineTo(T*0.04+i*T*0.11,-T*2.05+Math.sin(t*5+i*0.9)*T*0.05*(i/6));} g.closePath();g.fill();
  if(e.on){const gl=g.createRadialGradient(0,-T*2.6,0,0,-T*2.6,T*0.6);gl.addColorStop(0,"rgba(122,255,212,.6)");gl.addColorStop(1,"rgba(122,255,212,0)");g.fillStyle=gl;g.fillRect(-T*0.6,-T*3.2,T*1.2,T*1.2);}
  g.fillStyle=e.on?"#eafff8":"#ff5d73";g.beginPath();g.arc(0,-T*2.62,T*0.07,0,7);g.fill();
  g.restore();
}

function drawWorld(alpha){
  const sh=trauma*trauma; const st=performance.now()/1000;
  const shx=sh*0.35*Math.sin(st*47), shy=sh*0.25*Math.sin(st*61);
  const cxp=cam.px??cam.x, cyp=cam.py??cam.y;
  // auf ganze Pixel runden, damit Kacheln und Figuren synchron springen
  const ox=Math.round((lerp(cxp,cam.x,alpha)+shx)*TS)/TS, oy=Math.round((lerp(cyp,cam.y,alpha)+shy)*TS)/TS;
  drawBG(ox);
  drawTiles(ox,oy);
  CAMY=oy; drawArenaUnder(ox,oy); drawMechUnder(ox,oy,performance.now()/1000);
  const t=performance.now()/1000;
  for(const e of ents){
    const ix=e.ox!==undefined?lerp(e.ox,e.x,alpha):e.x, iy=e.oy!==undefined?lerp(e.oy,e.y,alpha):e.y;
    const sx=(ix-ox)*TS, sy=(iy-oy)*TS; if(sx<-TS*3||sx>SW+TS*3) continue;
    if(e.k==="coin"){ if(e.taken) continue; const f=((t*10+e.x)|0)%8; cx.drawImage(SPR.coin[f],sx-TS/2,sy-TS/2); }
    else if(e.k==="star"){ const b=Math.sin(t*3+e.x)*TS*0.08; cx.save();cx.translate(sx,sy+b);cx.rotate(Math.sin(t*2)*0.15);cx.drawImage(SPR.star,-TS*0.8,-TS*0.8);cx.restore(); }
    else if(e.k==="enemy"){ if(!e.hidden) drawEnemy(e,sx,sy); }
    else if(e.k==="plat") drawPlatform(sx,sy,e.w,e.type,performance.now()/1000);
    else if(e.k==="check") drawFlag(e,sx,sy,t);
    else if(e.k==="rocket") drawRocket(e,sx,sy);
    else if(e.k==="door") drawDoor(e,sx,sy,t);
    else if(e.k==="goo"&&L&&L.world===8){ const r=TS*0.3, gl=cx.createRadialGradient(sx,sy,0,sx,sy,r*2.2); gl.addColorStop(0,"rgba(180,120,255,.6)"); gl.addColorStop(1,"rgba(120,60,255,0)"); cx.fillStyle=gl; cx.beginPath(); cx.arc(sx,sy,r*2.2,0,7); cx.fill(); cx.fillStyle="#0a0418"; cx.beginPath(); cx.arc(sx,sy,r,0,7); cx.fill(); cx.strokeStyle="#bff3ff"; cx.lineWidth=TS*0.05; cx.beginPath(); cx.arc(sx,sy,r*0.75,t*8,t*8+4); cx.stroke(); }
    else if(e.k==="goo"&&L&&L.world===6){ cx.save(); cx.translate(sx,sy); cx.rotate(t*12); cx.strokeStyle="#f0d890"; cx.lineWidth=TS*0.1; cx.beginPath(); cx.ellipse(0,0,TS*0.32,TS*0.12,0,0,7); cx.stroke(); cx.strokeStyle="rgba(255,255,255,.7)"; cx.lineWidth=TS*0.03; cx.stroke(); cx.restore(); }
    else if(e.k==="goo"){ const r=TS*(L&&L.world===3?0.3:0.24), sun=L&&(L.world===1||L.world===3); if(sun){ const gl=cx.createRadialGradient(sx,sy,0,sx,sy,r*2.4); gl.addColorStop(0,"rgba(255,190,70,.55)"); gl.addColorStop(1,"rgba(255,110,30,0)"); cx.fillStyle=gl; cx.beginPath(); cx.arc(sx,sy,r*2.4,0,7); cx.fill(); } cx.fillStyle=sun?"#ff9a2a":"#7dff6a"; cx.beginPath(); cx.ellipse(sx,sy,r*1.1,r*0.9,Math.atan2(e.vy,e.vx),0,7); cx.fill(); cx.fillStyle=sun?"#fff1a8":"#d8ffc8"; cx.beginPath(); cx.arc(sx-r*0.3,sy-r*0.3,r*0.3,0,7); cx.fill(); }
    else if(e.k==="laser") drawLaser(e,sx,t);
    else if(e.k==="sbeam"||e.k==="geyser"||e.k==="firebar"||e.k==="gate"||e.k==="tele"||e.k==="bolt"||e.k==="diarain"||e.k==="dia"||e.k==="lantern"||e.k==="disc"||e.k==="rod"||e.k==="gice"||e.k==="wdecoy"||e.k==="dspike") drawMechEnt(e,sx,sy,t,ox,oy);
    else if(e.k==="gen") drawGen(e,sx,sy,t);
    else if(e.k==="boulder"){ drawIceBoulder(cx,sx,sy-e.r*TS,e.r*TS,e.rot||0); }
    else if(e.k==="wave"){ if(e.delay>0) continue; const h=TS*0.75, w=TS*0.55; const gr=cx.createLinearGradient(0,sy-h,0,sy); gr.addColorStop(0,"rgba(255,255,255,0)"); gr.addColorStop(1,"rgba(220,210,255,.9)");
      cx.fillStyle=gr; cx.beginPath(); cx.moveTo(sx-w,sy); cx.quadraticCurveTo(sx-e.dir*w*0.2,sy-h*1.3,sx+w,sy); cx.closePath(); cx.fill(); }
    else if(e.k==="item"){ const sc=1.3*(e.emerge>0?0.45+0.55*(1-e.emerge/0.5):1); cx.save(); cx.translate(sx,sy-TS*0.4); cx.scale(sc,sc); drawItem(e.type,0,0,t); cx.restore(); }
    else if(e.k==="shot"){ const r=TS*0.17; const gl=cx.createRadialGradient(sx,sy-r,0,sx,sy-r,r*2.2); gl.addColorStop(0,"#fff6c0"); gl.addColorStop(0.4,"rgba(255,150,60,.9)"); gl.addColorStop(1,"rgba(255,90,40,0)");
      cx.fillStyle=gl; cx.beginPath(); cx.arc(sx,sy-r,r*2.2,0,7); cx.fill(); }
  }
  // Münz-Pops aus Blöcken
  for(const p of pops){ const f=((t*20)|0)%8; cx.globalAlpha=1-p.t/0.55; cx.drawImage(SPR.coin[f],(p.x-ox)*TS-TS/2,(p.y-oy)*TS-TS/2); cx.globalAlpha=1; }
  // Spieler
  if(!P.hidden){
    const ix=lerp(P.ox,P.x,alpha), iy=lerp(P.oy,P.y,alpha); const sx=(ix-ox)*TS, sy=(iy-oy)*TS;
    if(!(P.inv>0&&((tick>>2)&1))){
      if(P.dead){ cx.save();cx.translate(sx,sy-TS*0.5);cx.rotate(deadT*6);cx.translate(-sx,-(sy-TS*0.5)); }
      drawAstronaut(sx,sy,{skin:curSkin(),big:true,face:P.face,sqx:P.sqx,sqy:P.sqy,walk:P.walk,air:!P.ground&&!P.dead,boost:P.boost>0?P.boost/JET_T:(P.boostFade||0),blink:(tick%220)<6,acc:MP.inGame?MP_COLORS[MP.color]:null,blaster:P.blaster,mega:P.mega>0,shoes:P.shoes>0&&(P.shoes>2.5||(tick>>3)&1),nova:P.nova>0?(P.nova>2||(tick>>2)&1):false});
      if(P.dead) cx.restore();
    }
    if(P.shield){ const r=TS*0.86; const gl=cx.createRadialGradient(sx,sy-TS*0.66,r*0.6,sx,sy-TS*0.66,r);
      gl.addColorStop(0,"rgba(143,233,255,0)");gl.addColorStop(0.85,"rgba(143,233,255,.35)");gl.addColorStop(1,"rgba(200,250,255,.7)");
      cx.fillStyle=gl;cx.beginPath();cx.arc(sx,sy-TS*0.66,r,0,7);cx.fill(); }
  }
  mpDrawRemotes(ox,oy);
  drawMechOver(ox,oy,t);
  // Partikel
  for(const p of parts){ const a=1-p.t/p.life; cx.globalAlpha=a; cx.fillStyle=p.c; const px=(p.x-ox)*TS,py=(p.y-oy)*TS,r=p.r*TS*(p.star?1.4:1)*(0.5+a*0.5);
    if(p.star){starPath(cx,px,py,r,r*0.45,4);cx.fill();} else {cx.beginPath();cx.arc(px,py,r,0,7);cx.fill();} }
  cx.globalAlpha=1;
}

// ---------- HUD & Touch-Steuerung -------------------------------
function font(px,w=800){return `${w} ${Math.round(px)}px system-ui,-apple-system,Segoe UI,sans-serif`;}
function hudButtons(){ const s=Math.min(SH*0.085,54*DPR), m=s*0.35+SAFE*DPR, my=s*0.3+SAFE_T*DPR, g=s*0.35; const b={pause:{x:SW-m-s,y:my,s}, mute:{x:SW-m-g-s*2,y:my,s}}; if(playOpts.test) b.edit={x:SW-m-g*2-s*3,y:my,s}; return b; }
let perfOn=false; const perf={frames:[],worst:0,steps:0};
function hudTap(x,y){ const b=hudButtons(); const inB=o=>x>=o.x&&x<=o.x+o.s&&y>=o.y&&y<=o.y+o.s;
  if(x<SH*0.3+SAFE*DPR&&y<SH*0.15){ perfOn=!perfOn; if(perfOn){ perf.frames.length=0; Object.assign(DIAG,{long:0,longT:0,longJ:0,longM:0,touch:0,tMax:0,cancel:0,vv:0,resize:0,rebuild:0}); } return true; }
  if(inB(b.pause)){ togglePause(); return true; }
  if(b.edit&&inB(b.edit)){ edResume(); return true; }
  if(inB(b.mute)){ muted=!muted; try{localStorage.setItem("pluto_mute",muted?"1":"0");}catch(e){} return true; }
  return false; }
function togglePause(){ if(state!=="play") return; paused=!paused; pointers.clear(); updateMoveFromPointers(); }
function roundBtn(x,y,s,draw,alpha=0.85){ cx.save();cx.globalAlpha=alpha;cx.fillStyle="rgba(20,18,60,.55)";rr(cx,x,y,s,s,s*0.3);cx.fill();
  cx.strokeStyle="rgba(255,255,255,.25)";cx.lineWidth=2*DPR;cx.stroke();cx.translate(x+s/2,y+s/2);cx.fillStyle="#fff";cx.strokeStyle="#fff";draw(s);cx.restore(); }
function heartPath(g,x,y,r,full){ g.beginPath(); g.moveTo(x,y+r*0.85); g.bezierCurveTo(x-r*1.5,y-r*0.15,x-r*0.75,y-r*1.25,x,y-r*0.45); g.bezierCurveTo(x+r*0.75,y-r*1.25,x+r*1.5,y-r*0.15,x,y+r*0.85); g.closePath();
  g.fillStyle=full?"#ff5a72":"rgba(255,255,255,.16)"; g.fill(); g.lineWidth=2*DPR; g.strokeStyle=full?"#fff":"rgba(255,255,255,.35)"; g.stroke(); }
function drawHUD(){
  const s=Math.min(SH*0.075,46*DPR), m=s*0.5+SAFE*DPR, my=s*0.45+SAFE_T*DPR;
  // Münzen
  cx.drawImage(SPR.coin[0],m-s*0.05,my-s*0.05,s*1.1,s*1.1);
  cx.font=font(s*0.72);cx.textBaseline="middle";cx.textAlign="left";
  cx.fillStyle="rgba(0,0,0,.35)";cx.fillText(L.coins,m+s*1.1+2*DPR,my+s*0.5+2*DPR);cx.fillStyle="#fff";cx.fillText(L.coins,m+s*1.1,my+s*0.5);
  // Sterne
  for(let i=0;i<L.starTotal;i++){ const x=m+s*3.4+i*s*1.0, y=my+s*0.5; starPath(cx,x,y,s*0.42,s*0.19);
    cx.fillStyle=L.stars[i]?"#ff8fda":"rgba(255,255,255,.18)";cx.fill();cx.lineWidth=2*DPR;cx.strokeStyle=L.stars[i]?"#fff":"rgba(255,255,255,.35)";cx.stroke(); }
  // Leben
  if(L.lives!=null) for(let i=0;i<3;i++) heartPath(cx,m+s*0.45+i*s*0.85,my+s*1.55,s*0.34,i<L.lives);
  if(L.lives===0&&P.dead){ cx.save(); cx.textAlign="center"; cx.textBaseline="middle"; cx.font=font(SH*0.09,900); cx.fillStyle="rgba(0,0,0,.45)"; cx.fillText("Out of lives!",SW/2+3*DPR,SH*0.34+3*DPR); cx.fillStyle="#fff"; cx.fillText("Out of lives!",SW/2,SH*0.34); cx.restore(); }
  // Buttons oben rechts
  const b=hudButtons();
  roundBtn(b.pause.x,b.pause.y,b.pause.s,s2=>{cx.fillRect(-s2*0.16,-s2*0.2,s2*0.11,s2*0.4);cx.fillRect(s2*0.05,-s2*0.2,s2*0.11,s2*0.4);},0.8);
  roundBtn(b.mute.x,b.mute.y,b.mute.s,s2=>{cx.beginPath();cx.moveTo(-s2*0.22,-s2*0.08);cx.lineTo(-s2*0.1,-s2*0.08);cx.lineTo(s2*0.05,-s2*0.2);cx.lineTo(s2*0.05,s2*0.2);cx.lineTo(-s2*0.1,s2*0.08);cx.lineTo(-s2*0.22,s2*0.08);cx.fill();
    cx.lineWidth=2*DPR; if(muted){cx.beginPath();cx.moveTo(s2*0.1,-s2*0.1);cx.lineTo(s2*0.25,s2*0.1);cx.moveTo(s2*0.25,-s2*0.1);cx.lineTo(s2*0.1,s2*0.1);cx.stroke();}
    else {cx.beginPath();cx.arc(s2*0.08,0,s2*0.14,-0.8,0.8);cx.stroke();}},0.8);
  if(b.edit) roundBtn(b.edit.x,b.edit.y,b.edit.s,s2=>drawPencil(s2),0.8);
  mpDrawHUD();
  // Touch-Buttons
  const g=ctrlGeom(); const inp=readInput();
  const pad=(x,y,r,dir,on)=>{cx.save();cx.globalAlpha=on?0.75:0.38;cx.fillStyle=on?"rgba(140,120,255,.6)":"rgba(20,18,60,.6)";cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();
    cx.lineWidth=2.5*DPR;cx.strokeStyle="rgba(255,255,255,.55)";cx.stroke();cx.fillStyle="#fff";cx.globalAlpha=on?1:0.75;cx.beginPath();
    cx.moveTo(x+dir*r*0.38,y);cx.lineTo(x-dir*r*0.22,y-r*0.36);cx.lineTo(x-dir*r*0.22,y+r*0.36);cx.closePath();cx.fill();cx.restore();};
  pad(g.lx,g.y,g.mr,-1,inp.left); pad(g.rx,g.y,g.mr,1,inp.right);
  cx.save();cx.globalAlpha=inp.jumpHeld?0.8:0.42;cx.fillStyle=inp.jumpHeld?"rgba(255,140,90,.7)":"rgba(20,18,60,.6)";cx.beginPath();cx.arc(g.jx,g.jy,g.jr,0,7);cx.fill();
  cx.lineWidth=2.5*DPR;cx.strokeStyle="rgba(255,255,255,.55)";cx.stroke();cx.globalAlpha=1;cx.fillStyle="#fff";cx.beginPath();
  cx.moveTo(g.jx,g.jy-g.jr*0.38);cx.lineTo(g.jx+g.jr*0.34,g.jy+g.jr*0.12);cx.lineTo(g.jx+g.jr*0.12,g.jy+g.jr*0.12);cx.lineTo(g.jx+g.jr*0.12,g.jy+g.jr*0.36);
  cx.lineTo(g.jx-g.jr*0.12,g.jy+g.jr*0.36);cx.lineTo(g.jx-g.jr*0.12,g.jy+g.jr*0.12);cx.lineTo(g.jx-g.jr*0.34,g.jy+g.jr*0.12);cx.closePath();cx.fill();cx.restore();
  if(P.blaster){ const on=[...pointers.values()].some(p=>p.role==="fire"); cx.save(); cx.globalAlpha=on?0.85:0.5; cx.fillStyle=on?"rgba(255,150,60,.75)":"rgba(20,18,60,.6)"; cx.beginPath(); cx.arc(g.fx,g.fy,g.fr,0,7); cx.fill();
    cx.lineWidth=2.5*DPR; cx.strokeStyle="rgba(255,255,255,.55)"; cx.stroke(); cx.globalAlpha=1; drawItem("blaster",g.fx,g.fy,0); cx.restore(); }
  { let px0=m+s*3.4+L.starTotal*s+s*0.4; const pw=[]; if(P.shield) pw.push(["shield",1]); if(P.mega>0) pw.push(["mega",P.mega/12]); if(P.nova>0) pw.push(["nova",P.nova/9]); if(P.shoes>0) pw.push(["shoes",P.shoes/15]);
    for(const [t2,f] of pw){ cx.save(); cx.translate(px0+s*0.5,my+s*0.5); cx.scale(s/TS*1.25,s/TS*1.25); drawItem(t2,0,0,performance.now()/1000); cx.restore();
      if(f<1){ cx.strokeStyle="#fff"; cx.lineWidth=2.5*DPR; cx.beginPath(); cx.arc(px0+s*0.5,my+s*0.5,s*0.55,-Math.PI/2,-Math.PI/2+f*Math.PI*2); cx.stroke(); } px0+=s*1.25; } }
  if(perfOn){ const f=perf.frames, n=f.length, avg=n?f.reduce((a,b)=>a+b,0)/n:0, worst=n?Math.max(...f):0, over=f.filter(v=>v>avg*1.8).length;
    cx.save(); cx.font=font(SH*0.035,700); cx.textAlign="left"; cx.textBaseline="top"; cx.fillStyle="rgba(0,0,0,.6)"; cx.fillRect(m,my+s*1.3,SH*0.62,SH*0.13);
    cx.fillStyle="#8fffc4"; cx.fillText(`${avg?Math.round(1000/avg):0} fps · max ${worst.toFixed(1)} ms`,m+SH*0.015,my+s*1.3+SH*0.012);
    cx.fillText(`Hitches (2 s): ${over} · Particles ${parts.length}`,m+SH*0.015,my+s*1.3+SH*0.065);
    cx.fillStyle="rgba(0,0,0,.6)"; cx.fillRect(m,my+s*1.3+SH*0.13,SH*0.95,SH*0.13); cx.fillStyle="#ffd48a";
    cx.fillText(`Frames >25 ms: ${DIAG.long} · after jump ${DIAG.longJ} · after tap w/o jump ${DIAG.longM}`,m+SH*0.015,my+s*1.3+SH*0.142);
    cx.fillText(`Touch ${DIAG.touch} · Touch-Code max ${DIAG.tMax.toFixed(1)} ms · Resize ${DIAG.rebuild}`,m+SH*0.015,my+s*1.3+SH*0.195); cx.restore(); }
  if(toast&&toast.end>performance.now()){ toast.t=(toast.end-performance.now())/1000; const a=Math.min(1,toast.t*2,(2.6-toast.t)*5), [nm]=POWER_INFO[toast.type]; cx.save(); cx.globalAlpha=clamp(a,0,1);
    cx.font=font(SH*0.06,900); const w=cx.measureText(nm).width+SH*0.32, h=SH*0.13, x=SW/2-w/2, y=SH*0.17;
    cx.fillStyle="rgba(12,9,34,.88)"; rr(cx,x,y,w,h,h*0.3); cx.fill(); cx.strokeStyle="rgba(255,255,255,.2)"; cx.lineWidth=1.5*DPR; cx.stroke();
    cx.save(); cx.translate(x+h*0.55,y+h/2); cx.scale(SH*0.1/TS*1.6,SH*0.1/TS*1.6); drawItem(toast.type,0,0,performance.now()/1000); cx.restore();
    cx.textAlign="left"; cx.textBaseline="middle"; cx.fillStyle="#fff"; cx.font=font(SH*0.06,900); cx.fillText(nm,x+h*1.05,y+h*0.52); cx.restore(); }
  // Boss-Lebensbalken
  { const B=L.boss; if(B&&B.alive&&B.seen){ const bw=SW*0.36, bh=SH*0.03, bx=SW/2-bw/2, by=SH*0.15; cx.save(); cx.textAlign="center"; cx.font=font(SH*0.042,900); cx.fillStyle="#fff"; cx.fillText(["SOLAR SLIME KING","FROST GOLEM","MAGMA WORM","MOTHERSHIP","STORM EYE","RING WARDEN","DIAMOND KRAKEN","VOID SHEPHERD"][(L.world||1)-1],SW/2,by-SH*0.01);
      cx.fillStyle="rgba(0,0,0,.5)"; rr(cx,bx,by+SH*0.01,bw,bh,bh/2); cx.fill(); const f=clamp(B.hp/(B.maxHp||3),0,1); const gr=cx.createLinearGradient(bx,0,bx+bw,0); const HC=([["#ff8a2a","#ffe36a"],["#5cc8ff","#eafcff"],["#ff4a2a","#ffb35a"],["#b07aff","#ff7ae0"],["#fff6a0","#c8a8ff"],["#ffe08a","#c8b8a0"],["#bfe8ff","#7ff3ff"],["#c8a8ff","#ff7ae0"]])[(L.world||1)-1]||["#ff8a2a","#ffe36a"]; gr.addColorStop(0,HC[0]); gr.addColorStop(1,HC[1]); if(B.hp<=(B.maxHp||3)/2+1e-6){ cx.shadowColor=HC[0]; cx.shadowBlur=8*DPR*(0.6+0.4*Math.sin(tick*0.2)); }
      cx.fillStyle=gr; rr(cx,bx,by+SH*0.01,bw*f,bh,bh/2); cx.fill(); cx.shadowBlur=0; cx.strokeStyle="rgba(255,255,255,.5)"; cx.lineWidth=1.5*DPR; rr(cx,bx,by+SH*0.01,bw,bh,bh/2); cx.stroke();
      cx.strokeStyle="rgba(255,255,255,.9)"; cx.lineWidth=2*DPR; for(const h of bossPhaseHp(B)){ const mx=bx+bw*clamp(h/(B.maxHp||3),0,1); cx.beginPath(); cx.moveTo(mx,by+SH*0.004); cx.lineTo(mx,by+SH*0.016+bh); cx.stroke(); }
      if(B.hintT>0&&B.hint){ cx.globalAlpha=clamp(B.hintT,0,1); cx.font=font(SH*0.036,800); cx.fillStyle="rgba(10,8,30,.6)"; const tw=cx.measureText(B.hint).width+SH*0.05; rr(cx,SW/2-tw/2,by+SH*0.055,tw,SH*0.055,SH*0.027); cx.fill(); cx.fillStyle="#ffe9a8"; cx.fillText(B.hint,SW/2,by+SH*0.09); }
      cx.restore(); } }
  // Level-Banner
  if(banner>0){ const a=Math.min(1,banner,2.6-banner+0.3); cx.save();cx.globalAlpha=clamp(a,0,1);cx.textAlign="center";cx.font=font(SH*0.075,900);
    cx.fillStyle="rgba(0,0,0,.4)";cx.fillText(L.name,SW/2+3*DPR,SH*0.3+3*DPR);cx.fillStyle="#fff";cx.fillText(L.name,SW/2,SH*0.3);cx.restore(); }
}
