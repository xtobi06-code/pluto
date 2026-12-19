// ---------- Sonnensystem: Weltauswahl ----------------------------
// Jede Welt ist ein Planet auf einer Umlaufbahn. Wischen oder Tippen wählt, Tippen auf den gewählten Planeten fliegt hinein.
const SOL_SOON=[{name:"Welt 5",theme:"soon"}];               // angekündigte Welten (noch nicht spielbar)
const SOL={pos:0,vel:0,target:0,drag:null,zoom:null,t:0,enter:0};
function solCount(){ return WORLDS.length+SOL_SOON.length; }
function solWorld(i){ return i<WORLDS.length?WORLDS[i]:null; }
function solName(i){ const W=solWorld(i); return W?W.name.replace(/^Welt \d+ · /,""):SOL_SOON[i-WORLDS.length].name; }
function solTheme(i){ const W=solWorld(i); return W?W.theme:"soon"; }
function solOpen(i){ return i<WORLDS.length&&worldOpen(i); }
function worldStars(w){ let n=0,m=0; WORLDS[w].ids.forEach(id=>{ if(!idBuilt(id)) return; const c=lvStarCount(id); m+=c; n+=idStars(id).slice(0,c).filter(Boolean).length; }); return [n,m]; }
function worldLevelsDone(w){ return WORLDS[w].ids.filter(id=>idDone(id)).length; }

function goSolar(){ hideUI(); state="solar"; paused=false; SOL.pos=SOL.target=MAP.w; SOL.vel=0; SOL.zoom=null; SOL.enter=0; SOL.drag=null; ensureBG("krater"); }
// 3D-Umlaufbahn: geneigte Ellipse um die Sonne, der gewählte Planet steht vorne
const solMod=i=>((i%solCount())+solCount())%solCount();
function solCenter(){ return {x:SW*0.5, y:SH*0.37, RX:Math.min(SW*0.4,SH*1.05), RY:SH*0.235}; }
function solSpacing(){ return solCenter().RX*1.15; }
function solGeom(i){ const C=solCenter(), n=solCount(); let d=i-SOL.pos; d-=Math.round(d/n)*n; const a=d/n*Math.PI*2;
  const z=Math.cos(a), x=C.x+Math.sin(a)*C.RX, y=C.y+z*C.RY, k=0.42+0.58*(z+1)/2, R=Math.min(SH*0.15,SW*0.1)*k;
  return {x,y,R,z,d,k}; }
function solSelect(i){ const n=solCount(); let d=i-solMod(SOL.target); d-=Math.round(d/n)*n; if(d) SFX.check&&SFX.check(); SOL.target+=d; }
function solLight(x,y,R,L){ const g=cx; g.save(); g.beginPath(); g.arc(x,y,R,0,7); g.clip();
  const gr=g.createLinearGradient(x+L[0]*R,y+L[1]*R,x-L[0]*R,y-L[1]*R); gr.addColorStop(0,"rgba(255,240,200,.18)"); gr.addColorStop(0.45,"rgba(5,0,25,0)"); gr.addColorStop(1,"rgba(5,0,25,.72)");
  g.fillStyle=gr; g.fillRect(x-R,y-R,2*R,2*R); g.restore(); }
function solEnter(i){ if(!solOpen(i)){ SOL.shake=0.4; return; } if(MAP.w!==i){ MAP.w=i; MAP.cur=MAP.sel=0; save.map={w:i,cur:0}; persist(); }
  SOL.zoom={i,t:0}; }

function updateSolar(dt){
  SOL.t+=dt; if(SOL.shake>0) SOL.shake-=dt;
  if(!SOL.drag){ const k=Math.min(1,dt*60); // gedämpfte Feder zum gewählten Planeten
    SOL.vel+=(SOL.target-SOL.pos)*0.07*k; SOL.vel*=Math.pow(0.74,k); SOL.pos+=SOL.vel*k; }
  if(SOL.zoom){ SOL.zoom.t+=dt*1.6; if(SOL.zoom.t>=1){ const i=SOL.zoom.i; SOL.pos=SOL.target=i; SOL.zoom=null; goMap(); MAP.w=i; ensureBG(WORLDS[i].theme); MAP.fadeIn=1; } }
}

function drawWorldPlanet(x,y,R,theme,t,locked,light){
  const g=cx; g.save();
  if(theme==="krater"){ drawPlanet(x,y,R,!!light); g.restore(); if(light) solLight(x,y,R,light); if(locked) solLockShade(x,y,R); return; }
  const P={eis:["#e6f8ff","#5aa8de","#1d4f86"],glut:["#ffd08a","#e0552d","#3a0d0a"],nebel:["#f4d2ff","#9a5ad0","#2c1050"],soon:["#55516e","#2c2942","#141225"]}[theme]||["#ccc","#888","#333"];
  // Ringe hinter dem Planeten
  if(theme==="nebel"){ g.save(); g.translate(x,y); g.rotate(-0.35); g.strokeStyle="rgba(230,190,255,.35)"; g.lineWidth=R*0.09; g.beginPath(); g.ellipse(0,0,R*1.75,R*0.42,0,Math.PI,Math.PI*2); g.stroke(); g.restore(); }
  // Leuchten
  const glow={eis:"rgba(120,210,255,.28)",glut:"rgba(255,120,50,.4)",nebel:"rgba(200,120,255,.28)",soon:"rgba(140,130,200,.12)"}[theme];
  const gl=g.createRadialGradient(x,y,R*0.8,x,y,R*1.6); gl.addColorStop(0,glow); gl.addColorStop(1,"rgba(0,0,0,0)"); g.fillStyle=gl; g.beginPath(); g.arc(x,y,R*1.6,0,7); g.fill();
  const bg=g.createRadialGradient(x-R*.35,y-R*.35,R*.1,x,y,R); bg.addColorStop(0,P[0]); bg.addColorStop(0.65,P[1]); bg.addColorStop(1,P[2]);
  g.fillStyle=bg; g.beginPath(); g.arc(x,y,R,0,7); g.fill();
  g.save(); g.beginPath(); g.arc(x,y,R,0,7); g.clip();
  const rot=(t*0.06)%1; // langsame Drehung: Muster wandern nach rechts
  if(theme==="eis"){ g.strokeStyle="rgba(255,255,255,.55)"; g.lineWidth=R*0.035; for(let k=0;k<7;k++){ const bx=x-R+(((hash(k,3)+rot)%1)*2.4-0.2)*R, by=y+(hash(k,8)-0.5)*1.6*R;
      g.beginPath(); g.moveTo(bx,by); g.lineTo(bx+R*0.25,by+R*0.12); g.lineTo(bx+R*0.42,by-R*0.05); g.stroke(); }
    g.fillStyle="rgba(255,255,255,.35)"; g.beginPath(); g.ellipse(x,y-R*0.86,R*0.7,R*0.22,0,0,7); g.fill(); }
  if(theme==="glut"){ for(let k=0;k<6;k++){ const bx=x-R+(((hash(k,4)+rot)%1)*2.4-0.2)*R, by=y+(hash(k,9)-0.5)*1.5*R;
      g.strokeStyle=`rgba(255,${170+hash(k,2)*60|0},80,${0.6+0.3*Math.sin(t*3+k)})`; g.lineWidth=R*0.05; g.beginPath(); g.moveTo(bx,by); g.quadraticCurveTo(bx+R*0.2,by+R*0.25,bx+R*0.45,by+R*0.1); g.stroke(); } }
  if(theme==="nebel"){ for(let k=0;k<4;k++){ g.fillStyle=k%2?"rgba(255,220,255,.18)":"rgba(80,30,130,.25)"; g.fillRect(x-R,y-R*0.7+k*R*0.38,R*2,R*0.16); } }
  if(theme==="soon"){ g.fillStyle="rgba(255,255,255,.08)"; [[-.3,-.2,.2],[.35,.3,.14],[.1,-.5,.09]].forEach(([a,b,q])=>{g.beginPath();g.arc(x+a*R,y+b*R,q*R,0,7);g.fill();}); }
  if(!light){ const sh=g.createRadialGradient(x+R*.55,y+R*.55,R*.15,x+R*.3,y+R*.3,R*1.4); sh.addColorStop(0,"rgba(5,0,25,.55)"); sh.addColorStop(.65,"rgba(5,0,25,0)"); g.fillStyle=sh; g.fillRect(x-R,y-R,2*R,2*R); }
  g.restore();
  if(theme==="nebel"){ g.save(); g.translate(x,y); g.rotate(-0.35); g.strokeStyle="rgba(240,205,255,.6)"; g.lineWidth=R*0.09; g.beginPath(); g.ellipse(0,0,R*1.75,R*0.42,0,0,Math.PI); g.stroke(); g.restore(); }
  if(theme==="soon"){ g.fillStyle="rgba(255,255,255,.55)"; g.textAlign="center"; g.textBaseline="middle"; g.font=font(R*0.8,900); g.fillText("?",x,y+R*0.04); }
  g.restore(); if(light) solLight(x,y,R,light); if(locked&&theme!=="soon") solLockShade(x,y,R);
}
function solLockShade(x,y,R){ const g=cx; g.save(); g.fillStyle="rgba(10,8,30,.55)"; g.beginPath(); g.arc(x,y,R*1.01,0,7); g.fill();
  const s=R*0.3; g.fillStyle="rgba(255,255,255,.85)"; rr(g,x-s*0.7,y-s*0.2,s*1.4,s*1.1,s*0.2); g.fill(); g.strokeStyle="rgba(255,255,255,.85)"; g.lineWidth=s*0.22; g.beginPath(); g.arc(x,y-s*0.25,s*0.45,Math.PI,0); g.stroke(); g.restore(); }

function drawSolarBack(t){ cx.drawImage(BG.sky,0,0,SW,SH); const cam=SOL.pos*SW*0.12+t*SH*0.01;
  for(const [img,f] of [[BG.neb,0.3],[BG.s1,0.6],[BG.s2,1]]){ const w=img.width; let o=-((cam*f)%w); if(o>0) o-=w; for(let x=o;x<SW;x+=w) cx.drawImage(img,Math.round(x),0); } }
function drawSolarSun(C,t){ const g=cx, R=SH*0.11, p=1+0.025*Math.sin(t*1.3); g.save();
  const gl=g.createRadialGradient(C.x,C.y,R*0.5,C.x,C.y,R*3.2); gl.addColorStop(0,"rgba(255,200,90,.5)"); gl.addColorStop(1,"rgba(255,150,60,0)"); g.fillStyle=gl; g.beginPath(); g.arc(C.x,C.y,R*3.2,0,7); g.fill();
  g.translate(C.x,C.y); g.rotate(t*0.15); for(let i=0;i<12;i++){ g.rotate(Math.PI/6); g.fillStyle="rgba(255,190,80,.25)"; g.beginPath(); g.moveTo(-R*0.18,-R*0.9); g.lineTo(0,-R*(1.45+0.12*Math.sin(t*2+i))); g.lineTo(R*0.18,-R*0.9); g.fill(); }
  g.setTransform(1,0,0,1,0,0); const sg=g.createRadialGradient(C.x-R*0.3,C.y-R*0.3,R*0.1,C.x,C.y,R*p); sg.addColorStop(0,"#fffbe6"); sg.addColorStop(0.45,"#ffd166"); sg.addColorStop(1,"#ff8a2a");
  g.fillStyle=sg; g.beginPath(); g.arc(C.x,C.y,R*p,0,7); g.fill(); g.restore(); }
function drawSolar(dt){
  updateSolar(dt); const t=SOL.t, n=solCount(), C=solCenter();
  drawSolarBack(t);
  const orbit=(front)=>{ cx.save(); cx.strokeStyle="rgba(255,255,255,.16)"; cx.lineWidth=1.5*DPR; cx.setLineDash([5*DPR,8*DPR]); cx.beginPath();
    cx.ellipse(C.x,C.y,C.RX,C.RY,0,front?0:Math.PI,front?Math.PI:Math.PI*2); cx.stroke(); cx.restore(); };
  const items=[...Array(n).keys()].map(i=>({i,...solGeom(i)})).sort((a,b)=>a.z-b.z);
  SOL.hits=[];
  const drawP=p=>{ const i=p.i, front=Math.max(0,p.z), bob=Math.sin(t*1.6+i)*SH*0.008*p.k, sh=(SOL.shake>0&&solMod(SOL.target)===i)?Math.sin(SOL.shake*60)*SH*0.012:0;
    let R=p.R; if(SOL.zoom&&SOL.zoom.i===i){ const z=SOL.zoom.t; R*=1+z*z*8; }
    const lx=C.x-p.x, ly=(C.y-p.y)-SH*0.25, ll=Math.hypot(lx,ly)||1; // Licht kommt von der Sonne
    cx.save(); cx.globalAlpha=0.55+0.45*(p.z+1)/2;
    drawWorldPlanet(p.x+sh,p.y+bob,R,solTheme(i),t+i*3,!solOpen(i)&&i<WORLDS.length,[lx/ll,ly/ll]); cx.restore();
    SOL.hits.push({i,x:p.x,y:p.y+bob,R:p.R,z:p.z}); };
  orbit(false);
  for(const p of items) if(p.z<0) drawP(p);
  drawSolarSun(C,t);
  orbit(true);
  for(const p of items) if(p.z>=0) drawP(p);
  // Pluto fliegt um den vorderen Planeten
  if(!SOL.zoom){ const p=solGeom(Math.round(SOL.pos)), k=p.R*0.5/TS, a=t*0.9, z=Math.sin(a);
    cx.save(); cx.translate(p.x+Math.cos(a)*p.R*1.35, p.y+Math.sin(a)*p.R*0.28-p.R*0.1); cx.rotate(Math.sin(t*1.3)*0.25); cx.scale(k*(0.85+0.15*z),k*(0.85+0.15*z));
    drawAstronaut(0,0,{face:Math.cos(a+Math.PI/2)>0?1:-1,sqx:1,sqy:1,walk:0,air:true,blink:((t*60)|0)%200<6,boost:0.25+0.2*Math.sin(t*9)}); cx.restore(); }
  // Beschriftung des vorderen Planeten
  const sel=solMod(Math.round(SOL.pos)), fade=clamp(1-Math.abs(SOL.pos-Math.round(SOL.pos))*3,0,1);
  if(!SOL.zoom){ const W=solWorld(sel), ty=SH*0.83; cx.save(); cx.globalAlpha=fade; cx.textAlign="center"; cx.textBaseline="middle";
    cx.font=font(SH*0.032,800); cx.fillStyle="#c9c1ff"; cx.fillText(`WELT ${sel+1}`,SW/2,ty-SH*0.045);
    cx.font=font(SH*0.06,900); cx.fillStyle="#fff"; cx.fillText(solName(sel),SW/2,ty+SH*0.01);
    let sub, col="rgba(255,255,255,.8)";
    if(W&&solOpen(sel)){ const [a,b]=worldStars(sel); sub=`★ ${a}/${b}   ·   ${worldLevelsDone(sel)}/7 Level${worldDone(sel)?"   ·   ✓ Festung besiegt":""}`; }
    else if(W){ sub=`🔒 Besiege die Festung von Welt ${sel}`; col="rgba(255,255,255,.6)"; } else { sub="Bald verfügbar"; col="rgba(255,255,255,.6)"; }
    cx.font=font(SH*0.036,800); cx.fillStyle=col; cx.fillText(sub,SW/2,ty+SH*0.07); cx.restore(); }
  // Kopfzeile
  uiButtons=[]; const m=SH*0.04+SAFE*DPR, my=SH*0.04+SAFE_T*DPR, bs=Math.min(SH*0.11,64*DPR);
  uiButtons.push({x:m,y:my,w:bs,h:bs,act:()=>toMenu()});
  edIconBtn({x:m,y:my,w:bs,h:bs},q=>{cx.beginPath();cx.moveTo(q*0.12,-q*0.2);cx.lineTo(-q*0.12,0);cx.lineTo(q*0.12,q*0.2);cx.stroke();});
  cx.save(); cx.textAlign="center"; cx.textBaseline="middle"; cx.font=font(SH*0.058,900); cx.fillStyle="#fff"; cx.fillText("Sonnensystem",SW/2,my+bs/2);
  const [sn,sm]=starsTotal(); cx.font=font(SH*0.05,800); cx.textAlign="right"; starPath(cx,SW-m-cx.measureText(`${sn}/${sm}`).width-SH*0.05,my+bs/2,SH*0.03,SH*0.013); cx.fillStyle="#ff8fda"; cx.fill();
  cx.fillStyle="#fff"; cx.fillText(`${sn}/${sm}`,SW-m,my+bs/2); cx.restore();
  if(SOL.zoom){ cx.save(); cx.globalAlpha=clamp((SOL.zoom.t-0.55)/0.45,0,1); cx.fillStyle="#07071c"; cx.fillRect(0,0,SW,SH); cx.restore(); }
}

// Eingabe: Wischen dreht das System mit Schwung, Tippen wählt bzw. betritt
function solDown(x,y,id){ if(SOL.zoom) return; SOL.drag={id,x0:x,y0:y,pos0:SOL.pos,lastX:x,lastT:performance.now(),v:0,moved:false}; SOL.vel=0; }
function solMove(x,y,id){ const d=SOL.drag; if(!d||d.id!==id) return; const now=performance.now(), sp=solSpacing();
  if(Math.abs(x-d.x0)>10*DPR) d.moved=true;
  SOL.pos=d.pos0-(x-d.x0)/sp; const dtm=Math.max(1,now-d.lastT); d.v=d.v*0.6+(-(x-d.lastX)/sp/dtm*16)*0.4; d.lastX=x; d.lastT=now; }
function solUp(x,y,id){ const d=SOL.drag; if(!d||d.id!==id) return; SOL.drag=null;
  if(!d.moved){ SOL.pos=d.pos0; solTap(x,y); return; }
  const v=clamp(d.v,-0.35,0.35); SOL.target=Math.round(SOL.pos+v*5); SOL.vel=v; }
function solTap(x,y){ for(const b of uiButtons){ if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){ b.act(); return; } }
  const hs=(SOL.hits||[]).slice().sort((a,b)=>b.z-a.z); for(const h of hs){ if(Math.hypot(x-h.x,y-h.y)<h.R*1.25){ if(h.i===solMod(SOL.target)&&Math.abs(SOL.pos-SOL.target)<0.3) solEnter(h.i); else solSelect(h.i); return; } }
  if(x<SW*0.25) SOL.target--; else if(x>SW*0.75) SOL.target++; }
function solKey(code){ if(code==="ArrowRight"||code==="KeyD") SOL.target++; else if(code==="ArrowLeft"||code==="KeyA") SOL.target--;
  else if(code==="Enter"||code==="Space") solEnter(solMod(SOL.target)); else if(code==="Escape") toMenu(); }
