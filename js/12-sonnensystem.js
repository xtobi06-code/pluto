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
function solSpacing(){ return Math.min(SW*0.34,SH*0.78); }
function solGeom(i){ const d=i-SOL.pos, a=Math.abs(d), sp=solSpacing();
  const x=SW*0.5+d*sp, y=SH*0.43+Math.min(a,3)*Math.min(a,3)*SH*0.03, R=Math.min(SH*0.17,SW*0.12)*(1-Math.min(a,1.6)*0.3);
  return {x,y,R,d}; }
function solSelect(i){ i=clamp(i,0,solCount()-1); if(i!==SOL.target) SFX.check&&SFX.check(); SOL.target=i; }
function solEnter(i){ if(!solOpen(i)){ SOL.shake=0.4; return; } if(MAP.w!==i){ MAP.w=i; MAP.cur=MAP.sel=0; save.map={w:i,cur:0}; persist(); }
  SOL.zoom={i,t:0}; }

function updateSolar(dt){
  SOL.t+=dt; if(SOL.shake>0) SOL.shake-=dt;
  if(!SOL.drag){ const k=Math.min(1,dt*60); // gedämpfte Feder zum gewählten Planeten
    SOL.vel+=(SOL.target-SOL.pos)*0.07*k; SOL.vel*=Math.pow(0.74,k); SOL.pos+=SOL.vel*k; }
  if(SOL.zoom){ SOL.zoom.t+=dt*1.6; if(SOL.zoom.t>=1){ const i=SOL.zoom.i; SOL.zoom=null; goMap(); MAP.w=i; ensureBG(WORLDS[i].theme); MAP.fadeIn=1; } }
}

function drawWorldPlanet(x,y,R,theme,t,locked){
  const g=cx; g.save();
  if(theme==="krater"){ drawPlanet(x,y,R); g.restore(); if(locked) solLockShade(x,y,R); return; }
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
  const sh=g.createRadialGradient(x+R*.55,y+R*.55,R*.15,x+R*.3,y+R*.3,R*1.4); sh.addColorStop(0,"rgba(5,0,25,.55)"); sh.addColorStop(.65,"rgba(5,0,25,0)"); g.fillStyle=sh; g.fillRect(x-R,y-R,2*R,2*R);
  g.restore();
  if(theme==="nebel"){ g.save(); g.translate(x,y); g.rotate(-0.35); g.strokeStyle="rgba(240,205,255,.6)"; g.lineWidth=R*0.09; g.beginPath(); g.ellipse(0,0,R*1.75,R*0.42,0,0,Math.PI); g.stroke(); g.restore(); }
  if(theme==="soon"){ g.fillStyle="rgba(255,255,255,.55)"; g.textAlign="center"; g.textBaseline="middle"; g.font=font(R*0.8,900); g.fillText("?",x,y+R*0.04); }
  g.restore(); if(locked&&theme!=="soon") solLockShade(x,y,R);
}
function solLockShade(x,y,R){ const g=cx; g.save(); g.fillStyle="rgba(10,8,30,.55)"; g.beginPath(); g.arc(x,y,R*1.01,0,7); g.fill();
  const s=R*0.3; g.fillStyle="rgba(255,255,255,.85)"; rr(g,x-s*0.7,y-s*0.2,s*1.4,s*1.1,s*0.2); g.fill(); g.strokeStyle="rgba(255,255,255,.85)"; g.lineWidth=s*0.22; g.beginPath(); g.arc(x,y-s*0.25,s*0.45,Math.PI,0); g.stroke(); g.restore(); }

function drawSolar(dt){
  updateSolar(dt); const t=SOL.t, n=solCount();
  { cx.drawImage(BG.sky,0,0,SW,SH); const cam=SOL.pos*solSpacing()*0.25+t*SH*0.01; // nur Himmel, Nebel und Sterne – keine Berge
    for(const [img,f] of [[BG.neb,0.3],[BG.s1,0.6],[BG.s2,1]]){ const w=img.width; let o=-((cam*f)%w); if(o>0) o-=w; for(let x=o;x<SW;x+=w) cx.drawImage(img,Math.round(x),0); } }
  // Sonne links, Bahnen als Kreisbögen um sie
  const sx=-SW*0.05-SOL.pos*solSpacing()*0.15, sy=SH*0.45;
  { const g=cx, R=SH*0.42, p=1+0.02*Math.sin(t*1.3); g.save();
    const gl=g.createRadialGradient(sx,sy,R*0.4,sx,sy,R*1.9); gl.addColorStop(0,"rgba(255,200,90,.45)"); gl.addColorStop(1,"rgba(255,150,60,0)"); g.fillStyle=gl; g.beginPath(); g.arc(sx,sy,R*1.9,0,7); g.fill();
    const sg=g.createRadialGradient(sx+R*0.2,sy-R*0.2,R*0.1,sx,sy,R*p); sg.addColorStop(0,"#fff7d6"); sg.addColorStop(0.5,"#ffc85a"); sg.addColorStop(1,"#ff8a2a"); g.fillStyle=sg; g.beginPath(); g.arc(sx,sy,R*p,0,7); g.fill(); g.restore(); }
  cx.save(); cx.strokeStyle="rgba(255,255,255,.12)"; cx.lineWidth=1.5*DPR; cx.setLineDash([4*DPR,7*DPR]);
  for(let i=0;i<n;i++){ const p=solGeom(i), r=Math.hypot(p.x-sx,p.y-sy); if(p.x<-SW||p.x>SW*2) continue; cx.beginPath(); cx.arc(sx,sy,r,-0.9,0.9); cx.stroke(); }
  cx.restore();
  // Planeten (der gewählte zuletzt, damit er vorne liegt)
  const order=[...Array(n).keys()].sort((a,b)=>Math.abs(b-SOL.pos)-Math.abs(a-SOL.pos));
  SOL.hits=[];
  for(const i of order){ const p=solGeom(i); if(p.x<-p.R*2||p.x>SW+p.R*2) continue;
    const near=Math.max(0,1-Math.abs(p.d)), bob=Math.sin(t*1.6+i)*SH*0.01, sh=(SOL.shake>0&&i===SOL.target)?Math.sin(SOL.shake*60)*SH*0.012:0;
    let R=p.R*(1+near*0.04*Math.sin(t*2.2));
    if(SOL.zoom&&SOL.zoom.i===i){ const z=SOL.zoom.t; R*=1+z*z*7; }
    cx.save(); cx.globalAlpha=0.45+0.55*near;
    drawWorldPlanet(p.x+sh,p.y+bob,R,solTheme(i),t+i*3,!solOpen(i)&&i<WORLDS.length); cx.restore();
    SOL.hits.push({i,x:p.x,y:p.y+bob,R});
    // Beschriftung
    if(SOL.zoom) continue;
    const W=solWorld(i); cx.save(); cx.globalAlpha=0.35+0.65*near; cx.textAlign="center"; cx.textBaseline="middle";
    const ty=p.y+p.R*1.25+SH*0.025;
    cx.font=font(SH*0.032,800); cx.fillStyle="#c9c1ff"; cx.fillText(`WELT ${i+1}`,p.x,ty);
    cx.font=font(SH*0.055,900); cx.fillStyle="#fff"; cx.fillText(solName(i),p.x,ty+SH*0.055);
    if(W&&solOpen(i)){ const [a,b]=worldStars(i), dn=worldLevelsDone(i); cx.font=font(SH*0.036,800); const txt=`${a}/${b}   ·   ${dn}/7 Level`, tw=cx.measureText(txt).width;
      starPath(cx,p.x-tw/2-SH*0.005,ty+SH*0.112,SH*0.02,SH*0.009); cx.fillStyle="#ff8fda"; cx.fill(); cx.fillStyle="rgba(255,255,255,.8)"; cx.fillText(txt,p.x+SH*0.015,ty+SH*0.112);
      if(worldDone(i)){ cx.fillStyle="#8fffc4"; cx.font=font(SH*0.03,800); cx.fillText("✓ Festung besiegt",p.x,ty+SH*0.158); } }
    else if(W){ cx.font=font(SH*0.034,700); cx.fillStyle="rgba(255,255,255,.6)"; cx.fillText(`Besiege die Festung von Welt ${i}`,p.x,ty+SH*0.112); }
    else { cx.font=font(SH*0.034,700); cx.fillStyle="rgba(255,255,255,.6)"; cx.fillText("Bald verfügbar",p.x,ty+SH*0.112); }
    cx.restore(); }
  // Pluto schwebt neben dem gewählten Planeten
  if(!SOL.zoom){ const p=solGeom(Math.round(SOL.pos)), k=p.R*0.55/TS, a=t*0.9;
    cx.save(); cx.translate(p.x+Math.cos(a)*p.R*1.25, p.y-p.R*0.15+Math.sin(a)*p.R*0.35+p.R*0.4); cx.rotate(Math.sin(t*1.3)*0.25); cx.scale(k,k);
    drawAstronaut(0,0,{face:Math.cos(a+Math.PI/2)>0?1:-1,sqx:1,sqy:1,walk:0,air:true,blink:((t*60)|0)%200<6,boost:0.25+0.2*Math.sin(t*9)}); cx.restore(); }
  // Kopfzeile
  uiButtons=[]; const m=SH*0.04+SAFE*DPR, my=SH*0.04+SAFE_T*DPR, bs=Math.min(SH*0.11,64*DPR);
  uiButtons.push({x:m,y:my,w:bs,h:bs,act:()=>toMenu()});
  edIconBtn({x:m,y:my,w:bs,h:bs},q=>{cx.beginPath();cx.moveTo(q*0.12,-q*0.2);cx.lineTo(-q*0.12,0);cx.lineTo(q*0.12,q*0.2);cx.stroke();});
  cx.save(); cx.textAlign="center"; cx.textBaseline="middle"; cx.font=font(SH*0.058,900); cx.fillStyle="#fff"; cx.fillText("Sonnensystem",SW/2,my+bs/2);
  const [sn,sm]=starsTotal(); cx.font=font(SH*0.05,800); cx.textAlign="right"; starPath(cx,SW-m-cx.measureText(`${sn}/${sm}`).width-SH*0.05,my+bs/2,SH*0.03,SH*0.013); cx.fillStyle="#ff8fda"; cx.fill();
  cx.fillStyle="#fff"; cx.fillText(`${sn}/${sm}`,SW-m,my+bs/2);
  // Punkte für die Anzahl der Welten
  for(let i=0;i<n;i++){ const on=i===SOL.target, dx=SW/2+(i-(n-1)/2)*SH*0.045, dy=SH-SH*0.035-SAFE_B*DPR*0.6; cx.fillStyle=on?"#ffd45a":(i<WORLDS.length?"rgba(255,255,255,.45)":"rgba(255,255,255,.18)"); cx.beginPath(); cx.arc(dx,dy,on?SH*0.013:SH*0.009,0,7); cx.fill(); }
  cx.restore();
  if(SOL.zoom){ cx.save(); cx.globalAlpha=clamp((SOL.zoom.t-0.55)/0.45,0,1); cx.fillStyle="#07071c"; cx.fillRect(0,0,SW,SH); cx.restore(); }
}

// Eingabe: Wischen mit Schwung, Tippen wählt bzw. betritt
function solDown(x,y,id){ if(SOL.zoom) return; SOL.drag={id,x0:x,y0:y,x,pos0:SOL.pos,lastX:x,lastT:performance.now(),v:0,moved:false}; SOL.vel=0; }
function solMove(x,y,id){ const d=SOL.drag; if(!d||d.id!==id) return; const now=performance.now(), sp=solSpacing();
  if(Math.abs(x-d.x0)>10*DPR) d.moved=true;
  SOL.pos=clamp(d.pos0-(x-d.x0)/sp,-0.4,solCount()-0.6); const dtm=Math.max(1,now-d.lastT); d.v=d.v*0.6+(-(x-d.lastX)/sp/dtm*16)*0.4; d.lastX=x; d.lastT=now; }
function solUp(x,y,id){ const d=SOL.drag; if(!d||d.id!==id) return; SOL.drag=null;
  if(!d.moved){ SOL.pos=d.pos0; solTap(x,y); return; }
  const proj=SOL.pos+d.v*6; SOL.target=clamp(Math.round(proj),0,solCount()-1); SOL.vel=d.v; }
function solTap(x,y){ for(const b of uiButtons){ if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){ b.act(); return; } }
  const hs=(SOL.hits||[]).slice().reverse(); for(const h of hs){ if(Math.hypot(x-h.x,y-h.y)<h.R*1.2){ if(h.i===SOL.target&&Math.abs(SOL.pos-h.i)<0.3) solEnter(h.i); else solSelect(h.i); return; } }
  // Tipp links/rechts außerhalb der Planeten blättert
  if(x<SW*0.3) solSelect(SOL.target-1); else if(x>SW*0.7) solSelect(SOL.target+1); }
function solKey(code){ if(code==="ArrowRight"||code==="KeyD") solSelect(SOL.target+1); else if(code==="ArrowLeft"||code==="KeyA") solSelect(SOL.target-1);
  else if(code==="Enter"||code==="Space") solEnter(SOL.target); else if(code==="Escape") toMenu(); }
