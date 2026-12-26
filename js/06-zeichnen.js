// ---------- Zeichnen -------------------------------------------
function drawTile(c,x,y,sx,sy,t){
  if(drawMechTile(c,x,y,sx,sy,t)) return;
  if(c==="#"){ const top=(y>0&&tch(x,y-1)!=="#"&&tch(x,y-1)!=="I")?1:0, Lf=tch(x-1,y)!=="#"?2:0, R=tch(x+1,y)!=="#"?4:0;
    cx.drawImage(SPR["g"+(top|Lf|R)+"_"+((hash(x,y)*GV)|0)],sx,sy);
    if(!top){ let d=1; while(d<4&&tch(x,y-d-1)==="#") d++; cx.fillStyle=`rgba(58,10,92,${0.085*d})`; cx.fillRect(sx,sy,TS,TS); }
    const below=tch(x,y+1); if(y+1<L.H&&!SOLID.has(below)&&below!=="L") drawUnderside(x,y,sx,sy); }
  else if(c==="B") cx.drawImage(y>0&&tch(x,y-1)==="B"?SPR["BW"+((hash(x,y)*3)|0)]:SPR.B,sx,sy);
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
  cx.fillStyle="rgba(54,69,76,.8)"; cx.beginPath(); const mx=sx+w*TS/2, my=sy+TS*0.16;
  if(type==="h"){ cx.moveTo(mx-TS*0.45,my); cx.lineTo(mx-TS*0.3,my-TS*0.07); cx.lineTo(mx-TS*0.3,my+TS*0.07); cx.moveTo(mx+TS*0.45,my); cx.lineTo(mx+TS*0.3,my-TS*0.07); cx.lineTo(mx+TS*0.3,my+TS*0.07); }
  else { cx.moveTo(mx,my-TS*0.1); cx.lineTo(mx-TS*0.09,my); cx.lineTo(mx+TS*0.09,my); cx.moveTo(mx,my+TS*0.1); cx.lineTo(mx-TS*0.09,my+TS*0.01); cx.lineTo(mx+TS*0.09,my+TS*0.01); }
  cx.fill(); }
function drawBlasterGun(g,r,mg,id){ /* Ursprung = Griff; Aussehen in 25-blaster.js */ g.save(); g.translate(r*0.55,-r*0.08); g.scale(r*1.15,r*1.15); blasterById(id).gun(g,mg,performance.now()/1000); { const m=g.getTransform(); GUN_TIP=[m.a-0.15*m.c+m.e,m.b-0.15*m.d+m.f]; } g.restore(); }
let GUN_TIP=null; /* Mündung des zuletzt gezeichneten Blasters in Bildschirm-Pixeln */
function drawItem(type,x,y,t){ // Mittelpunkt x,y
  const r=TS*0.3, g=cx; g.save(); g.translate(x,y);
  const glow=(c)=>{ const gl=g.createRadialGradient(0,0,0,0,0,r*1.9); gl.addColorStop(0,c); gl.addColorStop(1,c.replace(/[\d.]+\)$/,"0)")); g.fillStyle=gl; g.beginPath(); g.arc(0,0,r*1.9,0,7); g.fill(); };
  if(type==="shield"){ glow("rgba(110,220,255,.7)");
    const bub=g.createRadialGradient(0,0,r*0.2,0,0,r*1.05); bub.addColorStop(0,"rgba(120,230,255,.08)"); bub.addColorStop(0.75,"rgba(120,230,255,.28)"); bub.addColorStop(1,"rgba(230,252,255,.95)");
    g.fillStyle=bub; g.beginPath(); g.arc(0,0,r*1.05,0,7); g.fill();
    g.save(); g.beginPath(); g.arc(0,0,r,0,7); g.clip(); g.rotate(t*0.6); g.strokeStyle="rgba(200,248,255,.45)"; g.lineWidth=Math.max(1,r*0.06);
    const hx=r*0.42; for(let i=-2;i<=2;i++) for(let j=-2;j<=2;j++){ const cx0=i*hx*1.5, cy0=j*hx*1.73+(i&1?hx*0.865:0); g.beginPath(); for(let k=0;k<6;k++){ const a=k*Math.PI/3; g.lineTo(cx0+Math.cos(a)*hx*0.55,cy0+Math.sin(a)*hx*0.55); } g.closePath(); g.stroke(); }
    g.restore();
    g.beginPath(); g.moveTo(0,-r*0.55); g.lineTo(r*0.42,-r*0.38); g.quadraticCurveTo(r*0.42,r*0.2,0,r*0.58); g.quadraticCurveTo(-r*0.42,r*0.2,-r*0.42,-r*0.38); g.closePath();
    const cr=g.createLinearGradient(0,-r*0.55,0,r*0.58); cr.addColorStop(0,"#ffffff"); cr.addColorStop(1,"#5fd2ff"); g.fillStyle=cr; g.fill(); g.lineWidth=r*0.08; g.strokeStyle="#1d6fa8"; g.stroke();
    g.fillStyle="#1d6fa8"; g.beginPath(); g.arc(0,-r*0.02,r*0.13,0,7); g.fill();
    g.fillStyle="rgba(255,255,255,.9)"; g.beginPath(); g.ellipse(-r*0.45,-r*0.5,r*0.18,r*0.09,-0.7,0,7); g.fill();
    for(let k=0;k<3;k++){ const a=t*2.4+k*2.094; g.fillStyle="#e8fbff"; starPath(g,Math.cos(a)*r*1.25,Math.sin(a)*r*0.5,r*0.14,r*0.05,4,a); g.fill(); } }
  else if(type==="blaster"||type==="mega"){ const mg=type==="mega"; glow(mg?`hsla(${300+Math.sin(t*5)*30},100%,70%,.85)`:"rgba(255,170,80,.7)"); g.rotate(-0.15);
    g.scale(r*1.05,r*1.05); g.translate(0,-0.12); blasterById(curBlaster()).gun(g,mg,t); }
  else if(type==="nova"){ glow(`hsla(${(t*200)%360},100%,70%,.8)`); /* explodierende Sonne: Strahlenkranz, Stoßwelle, heller Kern */ for(let k=0;k<2;k++){ g.save(); g.rotate(t*(k?-0.9:0.6)); g.fillStyle=k?"#fff0a0":"#ff7ac8"; for(let i=0;i<8;i++){ g.rotate(Math.PI/4); const l=r*(k?0.86:1.15)*(0.88+0.12*Math.sin(t*9+i*2)); g.beginPath(); g.moveTo(-r*0.1,-r*0.3); g.lineTo(0,-l); g.lineTo(r*0.1,-r*0.3); g.fill(); } g.restore(); }
    const gr=g.createRadialGradient(-r*0.12,-r*0.12,0,0,0,r*0.5); gr.addColorStop(0,"#ffffff"); gr.addColorStop(0.5,"#fff2a0"); gr.addColorStop(1,"#ff9a3a"); g.fillStyle=gr; g.beginPath(); g.arc(0,0,r*0.48,0,7); g.fill(); g.strokeStyle="rgba(140,240,255,.95)"; g.lineWidth=r*0.09; g.beginPath(); g.ellipse(0,0,r*(0.85+0.12*Math.sin(t*5)),r*0.26,-0.4,0,7); g.stroke(); }
  else if(type==="shoes"){ glow("rgba(110,215,255,.8)"); const hv=Math.sin(t*5)*0.05; g.save(); g.scale(r,r); for(let i=0;i<3;i++){ const c=(t*0.9+i/3)%1; g.strokeStyle=`rgba(120,230,255,${(0.8*(1-c)).toFixed(2)})`; g.lineWidth=0.07; g.beginPath(); g.ellipse(0.08,0.62+c*0.4,0.6-c*0.22,0.13-c*0.05,0,0,7); g.stroke(); } g.translate(0,hv); for(const [x,y,c,k] of [[0.24,-0.12,["#6a78b0","#38427a","#1c2350"],1],[-0.1,0,["#ffffff","#dbe3f8","#8492c6"],0]]){ g.save(); g.translate(x,y); nP(g,sL(g,-0.6,-0.8,0.4,0.5,...c),[[-0.62,-0.8],[-0.08,-0.8],[-0.04,-0.22],[0.3,-0.12],[0.66,0.1],[0.7,0.34],[-0.66,0.34],[-0.6,-0.1]],0.08); nP(g,k?"#c45a1c":"#ff8a3d",[[-0.64,-0.84],[-0.06,-0.84],[-0.05,-0.62],[-0.63,-0.62]]); nP(g,k?"#c45a1c":"#ff8a3d",[[0.36,-0.08],[0.66,0.1],[0.7,0.34],[0.44,0.34]]); nP(g,"#2a3266",[[-0.72,0.32],[0.74,0.32],[0.66,0.46],[-0.64,0.46]]); nP(g,"#8ff4ff",[[-0.56,0.42],[0.58,0.42],[0.48,0.52],[-0.46,0.52]]); if(!k){ nP(g,"#38427a",[[-0.5,-0.36],[-0.2,-0.42],[-0.18,-0.1],[-0.46,-0.04]]); nP(g,"#6fe6ff",[[-0.44,-0.3],[-0.25,-0.34],[-0.24,-0.15],[-0.41,-0.11]]); nP(g,sL(g,-1.1,-0.5,-0.5,0,"#8ff4ff","#3aa8f0"),[[-0.6,-0.2],[-1.05,-0.56],[-0.94,-0.24],[-1.1,-0.18],[-0.86,0.0],[-0.95,0.12],[-0.6,0.1]]); } g.restore(); } g.restore(); }
  g.restore(); }
function drawUnderside(x,y,sx,sy){ // Unterkante von Decken/Überhängen
  const TH=THEMES[BG.theme||"krater"], cave=BG.theme==="hoehle";
  cx.fillStyle="rgba(10,4,16,.35)"; cx.fillRect(sx,sy+TS*0.82,TS,TS*0.18);
  cx.fillStyle="rgba(14,18,20,.55)";
  for(let k=0;k<2;k++){ const h=hash(x*3+k,y*7); if(!cave||h<0.7) continue; const px=sx+TS*(0.2+k*0.5+hash(x,k)*0.15), len=TS*(0.1+h*(cave?0.3:0.18));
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
  return drawSkin(x,y,o.skin&&SKIN_DRAW[o.skin]?o:Object.assign({},o,{skin:"pluto"})); /* Pluto selbst: SKIN_DRAW.pluto in 28-skins-neu.js */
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
  eis:    {drone:["#b8d0ff","#3f5cf0","#1a2a9c","#8ff0ff"], glorp:["#a8c4ff","#4a62f0","#1e2c9e","#ffffff"], hopper:["#e8f0ff","#7a92ee","#2f3f9e","#ff8a3d"], spiky:["#9cbcff","#4152e6","#1c2490","#ffffff"]},
  glut:   {drone:["#ffd45a","#f04a3a","#8a1430","#fff2a8"], glorp:["#d8a0ff","#8a3fe0","#46167c","#ffd45a"], hopper:["#ffe07a","#f0562e","#8a1c30","#fff2a8"], spiky:["#c890ff","#7a34d8","#3c1270","#ffd45a"]},
  nebel:  {drone:["#c9b8ff","#5a3fc8","#2c1d7a","#ff8fda"], glorp:["#ffc4f0","#c04aa8","#7a1c6a","#fff0fb"], hopper:["#c9b8ff","#5a3fc8","#2c1d7a","#ff8fda"], spiky:["#e8c4ff","#8a3fd1","#4a1c7a","#fff0ff"]},
  festung:{drone:["#dbe4ff","#6a7ce0","#2c3a94","#ff5d73"], glorp:["#dbe4ff","#6a7ce0","#2c3a94","#ff5d73"], hopper:["#eef2ff","#8c9cf0","#36449e","#ff5d73"], spiky:["#c8d2ff","#5a68d8","#222c88","#ff8a9a"]}};
function drawEnemy(e,sx,sy){
  const T=TS,g=cx; g.save(); g.translate(sx,sy);
  if(!e.alive&&!e.flip){ g.scale(1.3,0.35); }
  if(e.flip) g.scale(1,-1), g.translate(0,T*0.7);
  const t=e.t||0;
  if(ENEMY_DRAW[e.type]) ENEMY_DRAW[e.type](g,e,T,t); /* 29-grafik-neu.js */
  else if(e.type==="boss"){
    if(e.binv>0.15&&((tick>>2)&1)) g.globalAlpha=0.45;
    const BW=(e.world||(L&&L.world)||1); if(BOSS2[BW]){ BOSS2[BW].draw(g,e,T); } else if(BW===2){ drawGolem(g,e,T); } else if(BW===3){ drawWorm(g,e,T); } else if(BW===4){ drawShip(g,e,T); } else if(BW===5){ drawStorm(g,e,T); } else if(BW===6){ drawWarden(g,e,T); } else if(BW===7){ drawKraken(g,e,T); } else if(BW===8){ drawShepherd(g,e,T); } else {
    drawKnight(g,e,T); }
    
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
  const T=TS,g=cx, wn=P&&P.win&&P.rocket===e&&!!e.y1, W=wn?winTimes(e):null; g.save(); g.translate(sx,sy);
  if(wn){ /* federt beim Einstieg, zittert bei der Zündung, streckt sich beim Abheben */ const a=winT-W.tin, b=winT-W.go, i=winT>W.ign&&b<0?e.ign:0, sy1=1-(a>0&&a<0.35?0.07*Math.sin(a/0.35*Math.PI):0)-0.07*i+(b>0?0.13*Math.min(1,b*5)*Math.exp(-b*1.6):0); g.translate(i?T*0.035*Math.sin(winT*95):0,0); g.scale(2-sy1,sy1); }
  const w=T*1.0,h=T*2.6;
  const rk=cosmById("rocket",e.rk||COSM.rocket.cur()); if(rk.draw) rk.draw(g,T); else {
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
  }
  if(L&&L.hasBoss&&!L.bossDead){ g.fillStyle="#ff3355"; g.beginPath(); g.arc(0,-h*1.02,T*0.09,0,7); g.fill(); }
  if(!e.fly){ const f=0.5+0.5*Math.sin(performance.now()/120); g.fillStyle=`rgba(200,220,255,${0.25+f*0.2})`; g.beginPath();g.ellipse(0,T*0.02,w*0.35,T*0.06,0,0,7);g.fill(); }
  if(e.fly||e.ign>0){ const p=e.fp!=null?e.fp:e.fly?(wn?Math.min(1,0.35+Math.max(0,e.y1-e.y)*0.5):1):e.ign*0.35, tt=performance.now()/1000, q=1+0.12*Math.sin(tt*47)+0.08*Math.sin(tt*83); for(const [b,l,c0,c1] of [[0.34,1.7,"rgba(255,140,50,.95)","rgba(255,70,40,0)"],[0.23,1.15,"#ffd45a","rgba(255,170,60,0)"],[0.13,0.7,"#ffffff","rgba(190,240,255,0)"]]){ const y=T*l*p*q, k=g.createLinearGradient(0,0,0,y); k.addColorStop(0,c0); k.addColorStop(0.45,c0); k.addColorStop(1,c1); g.fillStyle=k; g.beginPath(); g.moveTo(-T*b*0.6,0); g.bezierCurveTo(-T*b*1.25,y*0.35,-T*b*0.5,y*0.7,0,y); g.bezierCurveTo(T*b*0.5,y*0.7,T*b*1.25,y*0.35,T*b*0.6,0); g.fill(); } }
  if(wn){ /* Luke */ const y=-T*hatchH(), a=winT-W.tin, op=a<0?clamp(winT/0.2,0,1):clamp(1-a/0.2,0,1); if(op>0){ const R=T*0.4*op; const k=g.createRadialGradient(0,y,R*0.4,0,y,R*2); k.addColorStop(0,"rgba(255,226,140,.75)"); k.addColorStop(1,"rgba(255,200,90,0)"); g.fillStyle=k; g.beginPath(); g.arc(0,y,R*2,0,7); g.fill(); g.fillStyle="#39406e"; g.beginPath(); g.arc(0,y,R*1.16,0,7); g.fill(); g.fillStyle=sR(g,0,y,R,"#fffdf0","#ffe08a","#ff9f43"); g.beginPath(); g.arc(0,y,R,0,7); g.fill(); g.strokeStyle="#e8edff"; g.lineWidth=T*0.05; g.beginPath(); g.arc(0,y,R*1.14,0,7); g.stroke(); } if(a>0.12&&a<0.5){ const u=(a-0.12)/0.38; g.strokeStyle=`rgba(255,244,200,${(0.9*(1-u)).toFixed(2)})`; g.lineWidth=T*0.07*(1-u); g.beginPath(); g.arc(0,y,T*(0.25+u*0.75),0,7); g.stroke(); } }
  g.restore();
}
/* Checkpoint: Fähnchen am Mast. Aus = grau und halb gehisst, an = türkis mit Pluto-Zeichen, leuchtende Spitze */
function drawFlag(e,sx,sy,t){ const T=TS, g=cx, on=!!e.on, now=performance.now()/1000; if(on&&!e.onT) e.onT=now; const v=on?clamp((now-e.onT)/0.5,0,1):0, u=v?1-Math.pow(1-v,3)*Math.cos(v*7):0; g.save(); g.translate(sx,sy); g.scale(T,T);
  if(on) sHalo(g,0.3,-2.2,1.0,"110,255,215",0.45*v);
  nP(g,sL(g,-0.34,0,0.34,0,"#9aa8d4","#5f6c9c","#363e6a"),[[-0.34,0],[-0.24,-0.15],[0.24,-0.15],[0.34,0]]); nP(g,on?"#5ff5d0":"#ff8a3d",[[-0.25,-0.045],[0.25,-0.045],[0.22,-0.09],[-0.22,-0.09]]);
  nP(g,sL(g,-0.05,0,0.05,0,"#f2f5ff","#b4bfe2","#6a76a6"),[[-0.052,-0.15],[0.052,-0.15],[0.038,-2.58],[-0.038,-2.58]]);
  /* Tuch */ const y0=lerp(-2.0,-2.52,u), L=0.86, h=0.54, n=10, wv=q=>Math.sin(t*5-q*4.2)*0.06*q, top=[], bot=[]; for(let i=0;i<=n;i++){ const q=i/n; top.push([0.03+q*L,y0+wv(q)]); bot.unshift([0.03+q*L*(1-0.0),y0+h+wv(q)-(q>0.99?0:0)]); } const mid=[0.03+L*0.8,y0+h/2+wv(0.85)]; nP(g,on?sL(g,0,y0,L,y0+h,"#a4ffe6","#3fe0bd","#17a08e"):sL(g,0,y0,L,y0+h,"#b4bddc","#8791b8","#5f6990"),top.concat([mid],bot));
  { const cxx=0.36, cy=y0+h/2+wv(0.38), c=on?"#ffffff":"rgba(225,230,250,.75)"; sOval(g,cxx,cy,0.115,0.115,c); g.save(); g.translate(cxx,cy); g.rotate(-0.38); g.strokeStyle=c; g.lineWidth=0.034; g.beginPath(); g.ellipse(0,0,0.2,0.055,0,-0.25,Math.PI+0.25); g.stroke(); g.strokeStyle=on?"#23b39c":"#7d87ae"; g.lineWidth=0.016; g.beginPath(); g.ellipse(0,-0.012,0.14,0.034,0,0.1,Math.PI-0.1); g.stroke(); g.restore(); }
  sOval(g,0,-2.63,0.085,0.085,on?sR(g,0,-2.63,0.085,"#ffffff","#b8fff0","#3fe0bd"):sR(g,0,-2.63,0.085,"#ffb0a0","#ff5d73","#a82a48")); if(on) sHalo(g,0,-2.63,0.34,"190,255,240",0.9*v); g.restore(); }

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
    else if(e.k==="star"){ const b=Math.sin(t*3+e.x)*TS*0.08; cx.save();cx.translate(sx,sy+b);cx.rotate(Math.sin(t*2)*0.1);cx.drawImage(SPR.star,-TS*0.8,-TS*0.8);cx.restore(); }
    else if(e.k==="enemy"){ if(!e.hidden) drawEnemy(e,sx,sy); }
    else if(e.k==="plat"){ if(e.type!=="krak") drawPlatform(sx,sy,e.w,e.type,performance.now()/1000); }
    else if(e.k==="check") drawFlag(e,sx,sy,t);
    else if(e.k==="rocket") drawRocket(e,sx,sy);
    else if(e.k==="door") drawDoor(e,sx,sy,t);
    else if(e.k==="goo"&&L&&L.world===8){ const r=TS*0.3, gl=cx.createRadialGradient(sx,sy,0,sx,sy,r*2.2); gl.addColorStop(0,"rgba(180,120,255,.6)"); gl.addColorStop(1,"rgba(120,60,255,0)"); cx.fillStyle=gl; cx.beginPath(); cx.arc(sx,sy,r*2.2,0,7); cx.fill(); cx.fillStyle="#0a0418"; cx.beginPath(); cx.arc(sx,sy,r,0,7); cx.fill(); cx.strokeStyle="#bff3ff"; cx.lineWidth=TS*0.05; cx.beginPath(); cx.arc(sx,sy,r*0.75,t*8,t*8+4); cx.stroke(); }
    else if(e.k==="goo"&&L&&L.world===6){ cx.save(); cx.translate(sx,sy); cx.rotate(t*12); cx.strokeStyle="#f0d890"; cx.lineWidth=TS*0.1; cx.beginPath(); cx.ellipse(0,0,TS*0.32,TS*0.12,0,0,7); cx.stroke(); cx.strokeStyle="rgba(255,255,255,.7)"; cx.lineWidth=TS*0.03; cx.stroke(); cx.restore(); }
    else if(e.k==="goo"){ const r=TS*(L&&L.world===3?0.3:0.24), sun=L&&(L.world===1||L.world===3); if(sun){ const gl=cx.createRadialGradient(sx,sy,0,sx,sy,r*2.4); gl.addColorStop(0,"rgba(255,190,70,.55)"); gl.addColorStop(1,"rgba(255,110,30,0)"); cx.fillStyle=gl; cx.beginPath(); cx.arc(sx,sy,r*2.4,0,7); cx.fill(); } cx.fillStyle=sun?"#ff9a2a":"#7dff6a"; cx.beginPath(); cx.ellipse(sx,sy,r*1.1,r*0.9,Math.atan2(e.vy,e.vx),0,7); cx.fill(); cx.fillStyle=sun?"#fff1a8":"#d8ffc8"; cx.beginPath(); cx.arc(sx-r*0.3,sy-r*0.3,r*0.3,0,7); cx.fill(); }
    else if(e.k==="laser") drawLaser(e,sx,t);
    else if(e.k==="sbeam"||e.k==="geyser"||e.k==="firebar"||e.k==="gate"||e.k==="tele"||e.k==="bolt"||e.k==="diarain"||e.k==="dia"||e.k==="lantern"||e.k==="disc"||e.k==="rod"||e.k==="gice"||e.k==="wdecoy"||e.k==="thorn"||e.k==="cogp"||e.k==="mine"||e.k==="lbeam"||e.k==="dspike"||e.k==="ember") drawMechEnt(e,sx,sy,t,ox,oy);
    else if(e.k==="gen") drawGen(e,sx,sy,t);
    else if(e.k==="boulder"){ drawIceBoulder(cx,sx,sy-e.r*TS,e.r*TS,e.rot||0); }
    else if(e.k==="wave"){ if(e.delay>0) continue; const h=TS*0.75, w=TS*0.55; const gr=cx.createLinearGradient(0,sy-h,0,sy); gr.addColorStop(0,"rgba(255,255,255,0)"); gr.addColorStop(1,"rgba(220,210,255,.9)");
      cx.fillStyle=gr; cx.beginPath(); cx.moveTo(sx-w,sy); cx.quadraticCurveTo(sx-e.dir*w*0.2,sy-h*1.3,sx+w,sy); cx.closePath(); cx.fill(); }
    else if(e.k==="item"){ const sc=1.3*(e.emerge>0?0.45+0.55*(1-e.emerge/0.5):1); cx.save(); cx.translate(sx,sy-TS*0.4); cx.scale(sc,sc); drawItem(e.type,0,0,t); cx.restore(); }
    else if(e.k==="shot"){ const r=TS*0.17; cx.save(); cx.translate(sx,sy-r-(e.mo||0)*TS); cx.scale(e.vx<0?-r:r,r); if(e.vy) cx.rotate(Math.atan2(e.vy,Math.abs(e.vx)||1)); blasterById(e.gun).shot(cx,!!e.pierce,performance.now()/1000); cx.restore(); }
  }
  // Münz-Pops aus Blöcken
  for(const p of pops){ const f=((t*20)|0)%8; cx.globalAlpha=clamp(1-p.t/0.55,0,1); cx.drawImage(SPR.coin[f],(p.x-ox)*TS-TS/2,(p.y-oy)*TS-TS/2); cx.globalAlpha=1; }
  // Spieler
  if(!P.hidden&&!(ptOn()&&PT.cur&&PT.cur.G.nb)){
    const ix=lerp(P.ox,P.x,alpha), iy=lerp(P.oy,P.y,alpha); const sx=(ix-ox)*TS, sy=(iy-oy)*TS;
    jetDraw(ox,oy); if(P.win){ cx.save(); cx.globalAlpha=clamp(((P.winS||1)-0.35)*2,0,1); } drawBuddyWorld(COSM.buddy.cur(),BUDDY_ME,ix,iy,P.face,P.dead,ox,oy); if(P.win) cx.restore();
    if(!(P.inv>0&&((tick>>2)&1))){
      if(P.dead){ cx.save();cx.translate(sx,sy-TS*0.5);cx.rotate(deadT*6);cx.translate(-sx,-(sy-TS*0.5)); }
      drawAstronaut(sx,sy,{skin:curSkin(),jet:COSM.jet.cur(),big:true,face:P.face,sqx:P.sqx,sqy:P.sqy,walk:P.walk,air:!P.ground&&!P.dead,boost:P.boost>0?P.boost/JET_T:P.jetT>0&&COSM.jet.cur()!=="std"?0.35+P.jetT:(P.boostFade||0),blink:(tick%220)<6,acc:MP.inGame?mpTagCol(null):null,blaster:P.blaster,gun:curBlaster(),mega:P.mega>0,shoes:P.shoes>0&&(P.shoes>2.5||(tick>>3)&1),nova:P.nova>0?P.nova:false}); if(P.blaster&&GUN_TIP&&!P.dead) P.tipH=clamp((sy-GUN_TIP[1])/TS,0.4,0.9);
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
function font(px,w=800){return `${w} ${Math.round(px)}px Pluto,system-ui,sans-serif`;}
function hudButtons(){ const s=Math.min(SH*0.085,54*DPR), m=s*0.35+SAFE*DPR, my=s*0.3+SAFE_T*DPR, g=s*0.35; const b={pause:{x:SW-m-s,y:my,s}, mute:{x:SW-m-g-s*2,y:my,s}}; if(playOpts.test) b.edit={x:SW-m-g*2-s*3,y:my,s}; return b; }
let perfOn=false; const perf={frames:[],worst:0,steps:0};
function hudTap(x,y){ const b=hudButtons(); const inB=o=>x>=o.x&&x<=o.x+o.s&&y>=o.y&&y<=o.y+o.s;
  if(x<SH*0.3+SAFE*DPR&&y<SH*0.15){ perfOn=!perfOn; if(perfOn){ perf.frames.length=0; Object.assign(DIAG,{long:0,longT:0,longJ:0,longM:0,touch:0,tMax:0,cancel:0,vv:0,resize:0,rebuild:0}); } return true; }
  if(inB(b.pause)){ togglePause(); uiClick(); return true; }
  if(b.edit&&inB(b.edit)){ edResume(); uiClick(); return true; }
  if(inB(b.mute)){ muted=!muted; try{localStorage.setItem("pluto_mute",muted?"1":"0");}catch(e){} if(!muted){ audioInit(); uiClick(); } return true; }
  return false; }
function togglePause(){ if(ptOn()&&!PT.solo){ ptPause(!paused); return; } if(state!=="play"&&!(state==="party"&&PT.view==="board")) return; paused=!paused; pointers.clear(); updateMoveFromPointers(); }
function roundBtn(x,y,s,draw,alpha=0.85){ cx.save();cx.globalAlpha=alpha;plateBtn(cx,x,y,s,s,s*0.2,false,s*0.06);
  cx.translate(x+s/2,y+s/2);cx.fillStyle="#fff6e0";cx.strokeStyle="#fff6e0";draw(s);cx.restore(); }
function heartPath(g,x,y,r,full){ g.beginPath(); g.moveTo(x,y+r*0.85); g.bezierCurveTo(x-r*1.5,y-r*0.15,x-r*0.75,y-r*1.25,x,y-r*0.45); g.bezierCurveTo(x+r*0.75,y-r*1.25,x+r*1.5,y-r*0.15,x,y+r*0.85); g.closePath();
  g.fillStyle=full?"#ff5a72":"rgba(255,255,255,.16)"; g.fill(); g.lineWidth=2*DPR; g.strokeStyle=full?"#fff":"rgba(255,255,255,.35)"; g.stroke(); }
/* Steht eine Figur hinter einem Knopf, wird er durchsichtiger, damit man sie sieht */
const CFADE={};
function ctrlFade(x,y,r){ const k=Math.round(x/r), hit=(a,b)=>{ const dx=(a-cam.x)*TS-x, dy=(b-0.6-cam.y)*TS-y; return dx*dx+dy*dy<(r+TS*0.3)*(r+TS*0.3); }; let on=!!(P&&!P.hidden&&hit(P.x,P.y)); if(!on&&MP.inGame) for(const q of MP.remotes.values()) if(q.cur&&!(q.cur.fl&4)&&hit(q.cur.x,q.cur.y)){ on=true; break; } const v=CFADE[k]??1; return CFADE[k]=v+((on?0.45:1)-v)*0.14; }
function drawHUD(){
  const s=Math.min(SH*0.075,46*DPR), m=s*0.5+SAFE*DPR, my=s*0.45+SAFE_T*DPR;
  // Münzen
  if(!playOpts.tryOut&&!ptOn()){
  cx.drawImage(SPR.coin[0],m-s*0.05,my-s*0.05,s*1.1,s*1.1);
  cx.font=font(s*0.72);cx.textBaseline="middle";cx.textAlign="left";
  cx.fillStyle="rgba(0,0,0,.35)";cx.fillText(L.coins,m+s*1.1+2*DPR,my+s*0.5+2*DPR);cx.fillStyle="#fff";cx.fillText(L.coins,m+s*1.1,my+s*0.5); }
  // Sterne
  for(let i=0;i<L.starTotal;i++){ const x=m+s*3.4+i*s*1.0, y=my+s*0.5; icStar(cx,x,y,s*0.46,!!L.stars[i],"rgba(255,255,255,.3)"); }
  // Leben
  if(L.lives!=null) for(let i=0;i<3;i++) heartPath(cx,m+s*0.45+i*s*0.85,my+s*1.55,s*0.34,i<L.lives);
  // Buttons oben rechts
  const b=hudButtons();
  roundBtn(b.pause.x,b.pause.y,b.pause.s,s2=>{cx.fillRect(-s2*0.16,-s2*0.2,s2*0.11,s2*0.4);cx.fillRect(s2*0.05,-s2*0.2,s2*0.11,s2*0.4);},0.8);
  roundBtn(b.mute.x,b.mute.y,b.mute.s,s2=>{cx.beginPath();cx.moveTo(-s2*0.22,-s2*0.08);cx.lineTo(-s2*0.1,-s2*0.08);cx.lineTo(s2*0.05,-s2*0.2);cx.lineTo(s2*0.05,s2*0.2);cx.lineTo(-s2*0.1,s2*0.08);cx.lineTo(-s2*0.22,s2*0.08);cx.fill();
    cx.lineWidth=2*DPR; if(muted){cx.beginPath();cx.moveTo(s2*0.1,-s2*0.1);cx.lineTo(s2*0.25,s2*0.1);cx.moveTo(s2*0.25,-s2*0.1);cx.lineTo(s2*0.1,s2*0.1);cx.stroke();}
    else {cx.beginPath();cx.arc(s2*0.08,0,s2*0.14,-0.8,0.8);cx.stroke();}},0.8);
  if(b.edit) roundBtn(b.edit.x,b.edit.y,b.edit.s,s2=>drawPencil(s2),0.8);
  mpDrawHUD();
  // Touch-Buttons (in der Party nicht über Ansage und Ergebnis)
  if(ptOn()&&PT.cur&&(ptPhase()==="res"||PT.cur.me.out!=null&&!PT.cur.G.re||ptPhase()==="intro"&&PT.T<-3)) return;
  const g=ctrlGeom(); const inp=readInput();
  const pad=(x,y,r,dir,on)=>{const fd=ctrlFade(x,y,r);cx.save();cx.globalAlpha=(on?0.75:0.38)*fd;cx.fillStyle=on?"rgba(240,138,60,.85)":"rgba(24,36,110,.55)";cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();
    cx.lineWidth=2.5*DPR;cx.strokeStyle="rgba(255,255,255,.55)";cx.stroke();cx.fillStyle="#fff";cx.globalAlpha=(on?1:0.75)*fd;cx.beginPath();
    cx.moveTo(x+dir*r*0.38,y);cx.lineTo(x-dir*r*0.22,y-r*0.36);cx.lineTo(x-dir*r*0.22,y+r*0.36);cx.closePath();cx.fill();cx.restore();};
  /* wo es nur einen Knopf gibt, auch nur einen zeigen */ const G1=ptOn()&&PT.cur&&PT.cur.G; if(!(G1&&G1.fix&&!G1.steer)){ pad(g.lx,g.y,g.mr,-1,inp.left); pad(g.rx,g.y,g.mr,1,inp.right); }
  const jf=ctrlFade(g.jx,g.jy,g.jr); cx.save();cx.globalAlpha=(inp.jumpHeld?0.8:0.42)*jf;cx.fillStyle=inp.jumpHeld?"rgba(255,140,90,.7)":"rgba(24,36,110,.55)";cx.beginPath();cx.arc(g.jx,g.jy,g.jr,0,7);cx.fill();
  cx.lineWidth=2.5*DPR;cx.strokeStyle="rgba(255,255,255,.55)";cx.stroke();cx.globalAlpha=jf;cx.fillStyle="#fff";cx.beginPath();
  cx.moveTo(g.jx,g.jy-g.jr*0.38);cx.lineTo(g.jx+g.jr*0.34,g.jy+g.jr*0.12);cx.lineTo(g.jx+g.jr*0.12,g.jy+g.jr*0.12);cx.lineTo(g.jx+g.jr*0.12,g.jy+g.jr*0.36);
  cx.lineTo(g.jx-g.jr*0.12,g.jy+g.jr*0.36);cx.lineTo(g.jx-g.jr*0.12,g.jy+g.jr*0.12);cx.lineTo(g.jx-g.jr*0.34,g.jy+g.jr*0.12);cx.closePath();cx.fill();cx.restore();
  if(P.blaster){ const on=[...pointers.values()].some(p=>p.role==="fire"); cx.save(); cx.globalAlpha=on?0.85:0.5; cx.fillStyle=on?"rgba(255,150,60,.75)":"rgba(24,36,110,.55)"; cx.beginPath(); cx.arc(g.fx,g.fy,g.fr,0,7); cx.fill();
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
    cx.fillStyle="rgba(20,32,92,.92)"; rr(cx,x,y,w,h,h*0.3); cx.fill(); cx.strokeStyle="rgba(255,255,255,.2)"; cx.lineWidth=1.5*DPR; cx.stroke();
    cx.save(); cx.translate(x+h*0.55,y+h/2); cx.scale(SH*0.1/TS*1.6,SH*0.1/TS*1.6); drawItem(toast.type,0,0,performance.now()/1000); cx.restore();
    cx.textAlign="left"; cx.textBaseline="middle"; cx.fillStyle="#fff"; cx.font=font(SH*0.06,900); cx.fillText(nm,x+h*1.05,y+h*0.52); cx.restore(); }
  // Boss-Lebensbalken
  { const B=L.boss; if(B&&B.alive&&B.seen){ const bw=SW*0.36, bh=SH*0.03, bx=SW/2-bw/2, by=SH*0.15; cx.save(); cx.textAlign="center"; cx.font=font(SH*0.042,900); cx.fillStyle="#fff"; cx.fillText(["SUN KNIGHT","FROST GOLEM","MAGMA WORM","MOTHERSHIP","STORM EYE","RING WARDEN","DIAMOND KRAKEN","VOID SHEPHERD","QUEEN THORNMAW","COLOSSUS COG","ABYSS ANGLER","PRISM EMPRESS","VOLTRA","UMBRA"][(L.world||1)-1],SW/2,by-SH*0.01);
      cx.fillStyle="rgba(0,0,0,.5)"; rr(cx,bx,by+SH*0.01,bw,bh,bh/2); cx.fill(); const f=clamp(B.hp/(B.maxHp||3),0,1); const gr=cx.createLinearGradient(bx,0,bx+bw,0); const HC=([["#ff8a2a","#ffe36a"],["#5cc8ff","#eafcff"],["#ff4a2a","#ffb35a"],["#b07aff","#ff7ae0"],["#fff6a0","#c8a8ff"],["#ffe08a","#c8b8a0"],["#bfe8ff","#7ff3ff"],["#c8a8ff","#ff7ae0"]])[(L.world||1)-1]||["#ff8a2a","#ffe36a"]; gr.addColorStop(0,HC[0]); gr.addColorStop(1,HC[1]); if(B.hp<=(B.maxHp||3)/2+1e-6){ cx.shadowColor=HC[0]; cx.shadowBlur=8*DPR*(0.6+0.4*Math.sin(tick*0.2)); }
      cx.fillStyle=gr; rr(cx,bx,by+SH*0.01,bw*f,bh,bh/2); cx.fill(); cx.shadowBlur=0; cx.strokeStyle="rgba(255,255,255,.5)"; cx.lineWidth=1.5*DPR; rr(cx,bx,by+SH*0.01,bw,bh,bh/2); cx.stroke();
      cx.strokeStyle="rgba(255,255,255,.9)"; cx.lineWidth=2*DPR; for(const h of bossPhaseHp(B)){ const mx=bx+bw*clamp(h/(B.maxHp||3),0,1); cx.beginPath(); cx.moveTo(mx,by+SH*0.004); cx.lineTo(mx,by+SH*0.016+bh); cx.stroke(); }
      if(B.hintT>0&&B.hint){ cx.globalAlpha=clamp(B.hintT,0,1); cx.font=font(SH*0.036,800); cx.fillStyle="rgba(16,26,82,.6)"; const tw=cx.measureText(B.hint).width+SH*0.05; rr(cx,SW/2-tw/2,by+SH*0.055,tw,SH*0.055,SH*0.027); cx.fill(); cx.fillStyle="#ffe9a8"; cx.fillText(B.hint,SW/2,by+SH*0.09); }
      cx.restore(); } }
  // Level-Banner
  if(banner>0){ const a=Math.min(1,banner,2.6-banner+0.3); cx.save();cx.globalAlpha=clamp(a,0,1);cx.textAlign="center";cx.font=font(SH*0.075,900);
    cx.fillStyle="rgba(0,0,0,.4)";cx.fillText(L.name,SW/2+3*DPR,SH*0.3+3*DPR);cx.fillStyle="#fff";cx.fillText(L.name,SW/2,SH*0.3);cx.restore(); }
}
