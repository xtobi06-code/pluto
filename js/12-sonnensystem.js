// ---------- Sonnensystem: Weltauswahl ----------------------------
// Jede Welt ist ein Planet auf einer Umlaufbahn. Wischen oder Tippen wählt, Tippen auf den gewählten Planeten fliegt hinein.
const SOL_SOON=[{name:"World 5",theme:"soon"}];               // angekündigte Welten (noch nicht spielbar)
const SOL={sys:0,warp:null,pos:0,vel:0,target:0,drag:null,zoom:null,t:0,enter:0};
function solCount(){ return WORLDS.length+SOL_SOON.length; }
function solWorld(i){ return i<WORLDS.length?WORLDS[i]:null; }
function solName(i){ const W=solWorld(i); return W?W.name.replace(/^Welt \d+ · /,""):SOL_SOON[i-WORLDS.length].name; }
function solTheme(i){ const W=solWorld(i); return W?W.theme:"soon"; }
function solOpen(i){ return i<WORLDS.length&&worldOpen(i); }
function worldStars(w){ let n=0,m=0; WORLDS[w].ids.forEach(id=>{ if(!idBuilt(id)) return; const c=lvStarCount(id); m+=c; n+=idStars(id).slice(0,c).filter(Boolean).length; }); return [n,m]; }
function worldLevelsDone(w){ return WORLDS[w].ids.filter(id=>idDone(id)).length; }

function goSolar(){ hideUI(); state="solar"; paused=false; if(typeof m3Prebuild==="function") m3Prebuild(); SOL.pos=SOL.target=MAP.w; SOL.sys=MAP.w>=SOL_N?1:0; SOL.warp=null; SOL.vel=0; SOL.zoom=null; SOL.enter=0; SOL.drag=null; ensureBG("krater"); }
function solSpacing(){ return Math.min(SW*0.34,SH*0.78); }
function solGeom(i){ if(S3.ok) return sol3Geom(i); const d=i-SOL.pos, a=Math.abs(d), sp=solSpacing();
  const x=SW*0.5+d*sp, y=SH*0.43+Math.min(a,3)*Math.min(a,3)*SH*0.03, R=Math.min(SH*0.17,SW*0.12)*(1-Math.min(a,1.6)*0.3);
  return {x,y,R,d}; }
function solSelect(i){ i=clamp(i,0,solCount()-1); SOL.target=i; }
function solEnter(i){ if(i>=WORLDS.length){ SOL.shake=0.4; SFX.bump(); return; } uiClick(); /* gesperrte Welten darf man ansehen */ if(MAP.w!==i){ MAP.w=i; MAP.cur=MAP.sel=0; save.map={w:i,cur:0}; persist(); }
  SOL.zoom={i,t:0}; }

function updateSolar(dt){
  SOL.t+=dt; if(SOL.shake>0) SOL.shake-=dt;
  if(!SOL.drag||!SOL.drag.moved){ /* ein Tipp hält den Flug nicht an, erst echtes Wischen */ const w=13, d=SOL.pos-SOL.target, v=SOL.vel*60, h=Math.min(dt,0.05), e=Math.exp(-w*h), c=v+w*d; /* zügig hin, ohne Nachfedern (kritisch gedämpft, exakt gerechnet) */
    let p=SOL.target+(d+c*h)*e; SOL.vel=(v-w*c*h)*e/60; if((p-SOL.target)*d<0){ p=SOL.target; SOL.vel=0; } { const st=solStops(); SOL.pos=clamp(p,st[0]-0.3,st[st.length-1]+0.3); } }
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
function solLockShade(x,y,R){ const g=cx; g.save(); g.fillStyle="rgba(16,26,82,.55)"; g.beginPath(); g.arc(x,y,R*1.01,0,7); g.fill();
  const s=R*0.3; g.fillStyle="rgba(255,255,255,.85)"; rr(g,x-s*0.7,y-s*0.2,s*1.4,s*1.1,s*0.2); g.fill(); g.strokeStyle="rgba(255,255,255,.85)"; g.lineWidth=s*0.22; g.beginPath(); g.arc(x,y-s*0.25,s*0.45,Math.PI,0); g.stroke(); g.restore(); }

function drawSolar(dt){
  updateSolar(dt); const t=SOL.t, n=solCount(), D3=sol3Render(dt);
  if(D3) cx.clearRect(0,0,SW,SH);
  else { cx.drawImage(BG.sky,0,0,SW,SH); const cam=SOL.pos*solSpacing()*0.25+t*SH*0.01; // nur Himmel, Nebel und Sterne – keine Berge
    for(const [img,f] of [[BG.s1,0.6]]){ const w=img.width; let o=-((cam*f)%w); if(o>0) o-=w; for(let x=o;x<SW;x+=w) cx.drawImage(img,Math.round(x),0); } }
  if(!D3){
  // Sonne links, Bahnen als Kreisbögen um sie
  const sx=-SW*0.05-SOL.pos*solSpacing()*0.15, sy=SH*0.45;
  { const g=cx, R=SH*0.42, p=1+0.02*Math.sin(t*1.3); g.save();
    const gl=g.createRadialGradient(sx,sy,R*0.4,sx,sy,R*1.9); gl.addColorStop(0,"rgba(255,200,90,.45)"); gl.addColorStop(1,"rgba(255,150,60,0)"); g.fillStyle=gl; g.beginPath(); g.arc(sx,sy,R*1.9,0,7); g.fill();
    const sg=g.createRadialGradient(sx+R*0.2,sy-R*0.2,R*0.1,sx,sy,R*p); sg.addColorStop(0,"#fff7d6"); sg.addColorStop(0.5,"#ffc85a"); sg.addColorStop(1,"#ff8a2a"); g.fillStyle=sg; g.beginPath(); g.arc(sx,sy,R*p,0,7); g.fill(); g.restore(); }
  cx.save(); cx.strokeStyle="rgba(255,255,255,.12)"; cx.lineWidth=1.5*DPR; cx.setLineDash([4*DPR,7*DPR]);
  for(let i=0;i<n;i++){ const p=solGeom(i), r=Math.hypot(p.x-sx,p.y-sy); if(p.x<-SW||p.x>SW*2) continue; cx.beginPath(); cx.arc(sx,sy,r,-0.9,0.9); cx.stroke(); }
  cx.restore(); }
  // Planeten (der gewählte zuletzt, damit er vorne liegt)
  const order=[...Array(n).keys()].sort((a,b)=>Math.abs(b-SOL.pos)-Math.abs(a-SOL.pos));
  SOL.hits=[];
  for(const i of order){ const p=solGeom(i); if(p.x<-p.R*2||p.x>SW+p.R*2) continue;
    const near=Math.max(0,1-Math.abs(p.d)), bob=Math.sin(t*1.6+i)*SH*0.01, sh=(SOL.shake>0&&i===SOL.target)?Math.sin(SOL.shake*60)*SH*0.012:0;
    let R=p.R*(1+near*0.04*Math.sin(t*2.2));
    if(SOL.zoom&&SOL.zoom.i===i){ const z=SOL.zoom.t; R*=1+z*z*7; }
    if(!D3){ cx.save(); cx.globalAlpha=0.45+0.55*near;
    drawWorldPlanet(p.x+sh,p.y+bob,R,solTheme(i),t+i*3,!solOpen(i)&&i<WORLDS.length); cx.restore(); }
    else if(!solOpen(i)&&i<WORLDS.length&&!SOL.zoom){ cx.save(); cx.globalAlpha=0.5+0.5*near; const s2=p.R*0.3; cx.fillStyle="rgba(255,255,255,.9)"; rr(cx,p.x-s2*0.7,p.y-s2*0.2,s2*1.4,s2*1.1,s2*0.2); cx.fill(); cx.strokeStyle="rgba(255,255,255,.9)"; cx.lineWidth=s2*0.22; cx.beginPath(); cx.arc(p.x,p.y-s2*0.25,s2*0.45,Math.PI,0); cx.stroke(); cx.restore(); }
    if(D3) { SOL.hits.push({i,x:p.x,y:p.y,R:p.R}); } else
    SOL.hits.push({i,x:p.x,y:p.y+bob,R});
    // Beschriftung
    if(SOL.zoom||(D3&&near<0.35)) continue;
    const W=solWorld(i); cx.save(); cx.globalAlpha=D3?clamp((near-0.35)/0.5,0,1):0.35+0.65*near; cx.textAlign="center"; cx.textBaseline="middle";
    const ty=p.y+p.R*1.25+SH*0.025;
    { /* Platte, damit der Name auch vor Ringen lesbar bleibt */ cx.font=font(SH*0.055,900); const pw=Math.max(cx.measureText(solName(i)).width,SH*0.5)+SH*0.07, ph=W&&solOpen(i)&&worldDone(i)?SH*0.175:SH*0.13; cx.fillStyle="rgba(16,26,82,.82)"; hullPath(cx,p.x-pw/2,ty+SH*0.015,pw,ph,SH*0.022); cx.fill(); }
    cx.font=font(SH*0.055,900); cx.fillStyle="#fff"; cx.fillText(solName(i),p.x,ty+SH*0.055);
    if(W&&solOpen(i)){ const [a,b]=worldStars(i), dn=worldLevelsDone(i); cx.font=font(SH*0.036,800); const txt=`${a}/${b}   ·   ${dn}/7 levels`, tw=cx.measureText(txt).width;
      icStar(cx,p.x-tw/2-SH*0.005,ty+SH*0.112,SH*0.022); cx.fillStyle="rgba(255,255,255,.8)"; cx.fillText(txt,p.x+SH*0.015,ty+SH*0.112);
      if(worldDone(i)){ cx.fillStyle="#8fffc4"; cx.font=font(SH*0.03,800); cx.fillText("✓ Fortress beaten",p.x,ty+SH*0.158); } }
    else if(W){ cx.font=font(SH*0.034,700); cx.fillStyle="rgba(255,255,255,.6)"; cx.fillText(`Beat the fortress of World ${i}`,p.x,ty+SH*0.112); }
    else { cx.font=font(SH*0.034,700); cx.fillStyle="rgba(255,255,255,.6)"; cx.fillText("Coming soon",p.x,ty+SH*0.112); }
    cx.restore(); }
  // Pluto schwebt neben dem gewählten Planeten
  if(!SOL.zoom){ const p=solGeom(clamp(Math.round(SOL.pos),0,n-1)), k=p.R*0.55/TS, a=t*0.9;
    cx.save(); cx.translate(p.x+Math.cos(a)*p.R*1.25, p.y-p.R*0.15+Math.sin(a)*p.R*0.35+p.R*0.4); cx.rotate(Math.sin(t*1.3)*0.25); cx.scale(k,k);
    drawAstronaut(0,0,{skin:curSkin(),jet:COSM.jet.cur(),face:Math.cos(a+Math.PI/2)>0?1:-1,sqx:1,sqy:1,walk:0,air:true,blink:((t*60)|0)%200<6,boost:0.25+0.2*Math.sin(t*9)}); cx.restore(); }
  // Kopfzeile
  uiButtons=[]; const m=SH*0.04+SAFE*DPR, my=SH*0.04+SAFE_T*DPR, bs=Math.min(SH*0.11,64*DPR);
  uiButtons.push({x:m,y:my,w:bs,h:bs,act:()=>toMenu()});
  edIconBtn({x:m,y:my,w:bs,h:bs},q=>{cx.beginPath();cx.moveTo(q*0.12,-q*0.2);cx.lineTo(-q*0.12,0);cx.lineTo(q*0.12,q*0.2);cx.stroke();});
  cx.save(); cx.textAlign="center"; cx.textBaseline="middle"; cx.font=font(SH*0.058,900); cx.fillStyle="#fff"; cx.fillText("Solar system",SW/2,my+bs/2);
  const [sn,sm]=starsTotal(); cx.font=font(SH*0.05,800); cx.textAlign="right"; icStar(cx,SW-m-cx.measureText(`${sn}/${sm}`).width-SH*0.05,my+bs/2,SH*0.034);
  cx.fillStyle="#fff"; cx.fillText(`${sn}/${sm}`,SW-m,my+bs/2);
  // Punkte für die Anzahl der Welten
  for(let i=0;i<n;i++){ const on=i===SOL.target, dx=SW/2+(i-(n-1)/2)*SH*0.045, dy=SH-SH*0.035-SAFE_B*DPR*0.6; cx.fillStyle=on?"#ffd45a":(i<WORLDS.length?"rgba(255,255,255,.45)":"rgba(255,255,255,.18)"); cx.beginPath(); cx.arc(dx,dy,on?SH*0.013:SH*0.009,0,7); cx.fill(); }
  cx.restore();
  if(SOL.zoom){ cx.save(); cx.globalAlpha=clamp((SOL.zoom.t-0.55)/0.45,0,1); cx.fillStyle="#0c141b"; cx.fillRect(0,0,SW,SH); cx.restore(); }
}

// Eingabe: Wischen mit Schwung, Tippen wählt bzw. betritt
function solDown(x,y,id){ if(SOL.zoom||SOL.warp) return; SOL.drag={id,x0:x,y0:y,x,pos0:SOL.pos,lastX:x,lastT:performance.now(),v:0,moved:false}; }
function solMove(x,y,id){ const d=SOL.drag; if(!d||d.id!==id) return; const now=performance.now(), sp=solSpacing();
  if(!d.moved){ if(Math.abs(x-d.x0)<=8*DPR) return; d.moved=true; d.x0=d.lastX=x; d.lastT=now; d.pos0=SOL.pos; d.v=0; SOL.vel=0; }
  { const st=solStops(); SOL.pos=clamp(d.pos0-(x-d.x0)/sp,st[0]-0.4,st[st.length-1]+0.4); } const dtm=Math.max(1,now-d.lastT); d.v=d.v*0.6+(-(x-d.lastX)/sp/dtm*16)*0.4; d.lastX=x; d.lastT=now; }
function solUp(x,y,id){ const d=SOL.drag; if(!d||d.id!==id) return; SOL.drag=null; d.v=clamp(d.v,-0.3,0.3);
  if(!d.moved){ solTap(x,y); return; }
  const proj=SOL.pos+d.v*6; { const a=solNear(d.pos0), b=solNear(proj); SOL.target=a===b&&Math.abs(proj-a)>0.14&&Math.sign(proj-a)===Math.sign(proj-d.pos0)?solNext(a,Math.sign(proj-a)):b; } SOL.vel=d.v; }
function solTap(x,y){ for(const b of uiButtons){ if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){ uiAct(b); return; } }
  /* unterwegs zählt nur die Seite: schnelles Tippen blättert zuverlässig weiter */ if(Math.abs(SOL.target-SOL.pos)>0.12){ if(x>SW*0.58) solStep(1); else if(x<SW*0.42) solStep(-1); return; }
  if(SOL.gh&&Math.hypot(x-SOL.gh.x,y-SOL.gh.y)<SOL.gh.R*1.2){ if(SOL.target===SOL_GATE[SOL.sys]) solDive(); else SOL.target=SOL_GATE[SOL.sys]; return; }
  const hs=(SOL.hits||[]).slice().reverse(); for(const h of hs){ if(Math.hypot(x-h.x,y-h.y)<h.R*1.2){ if(h.i===SOL.target&&Math.abs(SOL.pos-h.i)<0.3) solEnter(h.i); else solSelect(h.i); return; } }
  // Tipp links/rechts außerhalb der Planeten blättert
  if(x<SW*0.3) solStep(-1); else if(x>SW*0.7) solStep(1); }
function solKey(code){ if(SOL.warp) return; if((code==="Enter"||code==="Space")&&SOL.target===SOL_GATE[SOL.sys]){ solDive(); return; } if(code==="ArrowRight"||code==="KeyD") solStep(1); else if(code==="ArrowLeft"||code==="KeyA") solStep(-1);
  else if(code==="Enter"||code==="Space") solEnter(SOL.target); else if(code==="Escape") toMenu(); }

// ---------- Echtes 3D (three.js / WebGL) --------------------------
// Sonne links als Lichtquelle, Planeten als texturierte Kugeln; die Kamera fliegt beim Wischen von Planet zu Planet.
// Ohne WebGL bleibt die gezeichnete 2D-Ansicht.
const S3={ok:false,tried:false};
function sol3Tex(theme){ const W=512,H=256,c=mk(W,H),g=c.getContext("2d"), R=(a,b)=>a+Math.random()*(b-a);
  let seed=7; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  const base={krater:["#dcc9b1","#9c8670"],eis:["#d9f2ff","#6fb3e3"],glut:["#3b1210","#1d0807"],nebel:["#b77ae0","#5a2a8a"],soon:["#4a4762","#2a283c"],wolken:["#f4d4a8","#c07a48"],ringe:["#f0e2c0","#b89a6a"],eisriese:["#9ae8ff","#2a6ab8"],kuiper:["#e8d8c8","#8a6a5a"]}[theme]||["#4a4762","#2a283c"];
  const gr=g.createLinearGradient(0,0,0,H); gr.addColorStop(0,base[0]); gr.addColorStop(0.5,base[1]); gr.addColorStop(1,base[0]); g.fillStyle=gr; g.fillRect(0,0,W,H);
  const wrap=(fn)=>{ for(const d of [-W,0,W]) fn(d); };
  if(theme==="krater"||theme==="soon"){ for(let i=0;i<70;i++){ const x=rnd()*W,y=H*0.1+rnd()*H*0.8,r=2+rnd()*rnd()*22; wrap(d=>{ g.fillStyle="rgba(70,40,30,.22)"; g.beginPath(); g.ellipse(x+d,y,r*1.2,r,0,0,7); g.fill(); g.fillStyle="rgba(255,245,235,.18)"; g.beginPath(); g.ellipse(x+d-r*0.25,y-r*0.25,r*0.8,r*0.6,0,0,7); g.fill(); }); }
    if(theme==="krater"){ for(let i=0;i<14;i++){ const x=rnd()*W,y=H*0.15+rnd()*H*0.7,r=6+rnd()*rnd()*28; for(const d of [-W,0,W]){ g.strokeStyle="rgba(255,245,230,.25)"; g.lineWidth=r*0.2; g.beginPath(); g.ellipse(x+d,y,r*1.2,r,0,Math.PI*0.6,Math.PI*1.6); g.stroke(); } } } }
  if(theme==="eis"){ g.strokeStyle="rgba(255,255,255,.75)"; for(let i=0;i<60;i++){ let x=rnd()*W,y=rnd()*H; g.lineWidth=0.6+rnd()*1.8; g.beginPath(); g.moveTo(x,y); for(let k=0;k<4;k++){ x+=R(-30,30); y+=R(-14,14); g.lineTo(x,y); } g.stroke(); }
    g.fillStyle="rgba(255,255,255,.85)"; g.fillRect(0,0,W,H*0.12); g.fillRect(0,H*0.9,W,H*0.1); }
  if(theme==="nebel"){ for(let y=0;y<H;y+=2){ const v=Math.sin(y*0.09)+0.5*Math.sin(y*0.23+1)+0.3*Math.sin(y*0.5); g.fillStyle=v>0?`rgba(255,215,255,${v*0.12})`:`rgba(40,10,80,${-v*0.2})`; g.fillRect(0,y,W,2); }
    g.fillStyle="rgba(255,200,240,.35)"; g.beginPath(); g.ellipse(W*0.3,H*0.62,30,14,0,0,7); g.fill(); }
  if(theme==="wolken"){ for(let y=0;y<H;y+=2){ const v=Math.sin(y*0.11)+0.6*Math.sin(y*0.29+2)+0.3*Math.sin(y*0.7); g.fillStyle=v>0?`rgba(255,240,220,${v*0.16})`:`rgba(150,70,30,${-v*0.22})`; g.fillRect(0,y,W,2); }
    g.fillStyle="rgba(190,70,40,.75)"; g.beginPath(); g.ellipse(W*0.35,H*0.64,34,15,0,0,7); g.fill(); g.strokeStyle="rgba(255,220,190,.5)"; g.lineWidth=3; g.stroke(); }
  const tex=new THREE.CanvasTexture(c); tex.wrapS=THREE.RepeatWrapping; tex.anisotropy=4; return tex; }
function sol3Lava(){ const W=512,H=256,c=mk(W,H),g=c.getContext("2d"); g.fillStyle="#000"; g.fillRect(0,0,W,H); let seed=3; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  for(let i=0;i<45;i++){ let x=rnd()*W,y=H*0.1+rnd()*H*0.8; g.strokeStyle=`rgb(255,${120+rnd()*100|0},40)`; g.lineWidth=1+rnd()*3; g.beginPath(); g.moveTo(x,y); for(let k=0;k<5;k++){ x+=(rnd()-0.5)*50; y+=(rnd()-0.5)*24; g.lineTo(x,y); } g.stroke(); }
  return new THREE.CanvasTexture(c); }
function sol3Glow(col){ const c=mk(128,128),g=c.getContext("2d"),gr=g.createRadialGradient(64,64,0,64,64,64); gr.addColorStop(0,col); gr.addColorStop(1,"rgba(0,0,0,0)"); g.fillStyle=gr; g.fillRect(0,0,128,128);
  return new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}); }
function sol3Init(){ S3.tried=true;
  try{ if(typeof THREE==="undefined") return;
    const el=document.createElement("canvas"); el.id="c3"; el.style.cssText="position:fixed;inset:0;width:100%;height:100%;display:none;pointer-events:none";
    cv.parentNode.insertBefore(el,cv); cv.style.background="transparent";
    const r=new THREE.WebGLRenderer({canvas:el,antialias:true,alpha:false,powerPreference:'high-performance'}); r.setClearColor(0x0a1118); r.shadowMap.enabled=true; r.shadowMap.type=THREE.PCFSoftShadowMap;
    const sc=new THREE.Scene(), cam=new THREE.PerspectiveCamera(36,1,0.1,400);
    sc.add(new THREE.AmbientLight(0x9fb0b8,0.34)); const sunL=new THREE.PointLight(0xfff2dc,0.84,0,0); sc.add(sunL); const fill=new THREE.DirectionalLight(0xc3d3d4,0.08); cam.add(fill); fill.position.set(0,0,1); sc.add(cam);
    // Sterne
    const sg=new THREE.BufferGeometry(), N=1400, pos=new Float32Array(N*3); for(let i=0;i<N;i++){ const u=Math.random()*2-1,a=Math.random()*Math.PI*2,rr2=150+Math.random()*60; pos[i*3]=Math.sqrt(1-u*u)*Math.cos(a)*rr2; pos[i*3+1]=u*rr2; pos[i*3+2]=Math.sqrt(1-u*u)*Math.sin(a)*rr2; }
    sg.setAttribute("position",new THREE.BufferAttribute(pos,3)); sc.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xf3e8d4,size:1.1,sizeAttenuation:false})));
    // Sonne
    // Sonne: Shader mit Randverdunkelung und wabernder Oberfläche, darum ein weicher Strahlenkranz
    const sunMat=new THREE.ShaderMaterial({uniforms:{t:{value:0}},
      vertexShader:"varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vP=position; vec4 mv=modelViewMatrix*vec4(position,1.0); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }",
      fragmentShader:"uniform float t; varying vec3 vN; varying vec3 vV; varying vec3 vP;"+
        "float h(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }"+
        "float n3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }"+
        "void main(){ float mu=clamp(dot(vN,vV),0.0,1.0); vec3 p=vP*1.6; float g=n3(p+vec3(t*0.25))*0.6+n3(p*2.3-vec3(t*0.4))*0.4;"+
        "vec3 core=vec3(1.0,0.97,0.82), mid=vec3(1.0,0.86,0.58), edge=vec3(1.0,0.74,0.40);"+
        "mu+=(g-0.5)*0.16; vec3 c=mix(edge,mid,smoothstep(0.36,0.39,mu)); c=mix(c,core,smoothstep(0.74,0.77,mu)); gl_FragColor=vec4(c,1.0); }"});
    const sun=new THREE.Mesh(new THREE.SphereGeometry(3.2,64,48),sunMat); sc.add(sun);
    const glowMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.BackSide,uniforms:{},
      vertexShader:"varying vec3 vN; varying vec3 vV; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.0); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }",
      fragmentShader:"varying vec3 vN; varying vec3 vV; void main(){ float r=clamp(-dot(vN,vV),0.0,1.0); float a=pow(r,3.0)*0.6; gl_FragColor=vec4(vec3(1.0,0.72,0.3)*a,a); }"});
    const glow=new THREE.Mesh(new THREE.SphereGeometry(3.2*1.9,48,32),glowMat); sc.add(glow);
    // Planeten auf ihren Bahnen
    const n=solCount(), planets=[]; /* drei klare Helligkeitsstufen wie bei den gezeichneten Planeten */ const tc=mk(4,1), tg=tc.getContext("2d"); ["#4a4a4a","#8c8c8c","#e6e6e6","#ffffff"].forEach((c,i)=>{ tg.fillStyle=c; tg.fillRect(i,0,1,1); }); const toon=new THREE.CanvasTexture(tc); toon.minFilter=toon.magFilter=THREE.NearestFilter; toon.generateMipmaps=false;
    for(let i=0;i<n;i++){ const th=solTheme(i), rad=th==="ringe"?1.25:th==="wolken"?1.45:th==="nebel"?1.15:th==="soon"?0.75:0.9, orb=8+i*3.2, ang=-0.2-i*0.62;
      const m=new THREE.MeshToonMaterial({map:sol3Tex(th),gradientMap:toon});
      if(th==="glut"){ m.emissiveMap=sol3Lava(); m.emissive=new THREE.Color(0xffffff); m.emissiveIntensity=1.1; }
      const mesh=new THREE.Mesh(new THREE.SphereGeometry(rad,48,32),m); mesh.position.set(Math.cos(ang)*orb,0,Math.sin(ang)*orb); mesh.rotation.z=0.25; sc.add(mesh);
      if(th==="ringe"||th==="nebel"){ const S=SOL_LOOK[th]; for(const [r0,r1,col] of th==="ringe"?[[1.3,1.55,S.d],[1.62,2.05,S.l],[2.12,2.28,S.d]]:[[1.45,1.6,"#a87a54"],[1.72,1.8,"#c79f76"]]){ const ring=new THREE.Mesh(new THREE.RingGeometry(rad*r0,rad*r1,96),new THREE.MeshBasicMaterial({color:new THREE.Color(col),side:THREE.DoubleSide})); ring.rotation.x=Math.PI/2-0.3; mesh.add(ring); } }
      if(th==="glut"){ const gl=new THREE.Sprite(sol3Glow("rgba(255,110,40,.45)")); gl.scale.set(rad*3.4,rad*3.4,1); mesh.add(gl); }
      const ob=new THREE.Mesh(new THREE.RingGeometry(orb-0.02,orb+0.02,160),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.13,side:THREE.DoubleSide})); ob.rotation.x=-Math.PI/2; sc.add(ob);
      planets.push({mesh,rad,orb,ang,th}); }
    Object.assign(S3,{el,r,sc,cam,planets,sun,sunMat,ok:true,v:new THREE.Vector3(),v2:new THREE.Vector3()});
  }catch(e){ S3.ok=false; }
}
function sol3PlanetPos(f){ const P=S3.planets, n=P.length, a=clamp(Math.floor(f),0,n-1), b=clamp(a+1,0,n-1), k=clamp(f-a,0,1);
  const lerpP=(key)=>P[a][key]+(P[b][key]-P[a][key])*k; return {orb:lerpP("orb"),ang:lerpP("ang"),rad:lerpP("rad")}; }
function sol3Camera(){ const f=SOL.pos, q=sol3PlanetPos(f), ox=Math.cos(q.ang), oz=Math.sin(q.ang);
  const px=ox*q.orb, pz=oz*q.orb; let d=6.2+q.rad*1.5;
  if(SOL.zoom){ const z=SOL.zoom.t; d*=1-0.82*z*z; }
  // Kamera außen vor dem Planeten, etwas erhöht und seitlich gedreht, so dass die Sonne links im Bild liegt
  const tx=-oz, tz=ox, k=1.25; // Blick fast tangential entlang der Bahn: Sonne links, Planet von vorne-seitlich beleuchtet
  S3.cam.position.set(px+(ox*Math.cos(k)+tx*Math.sin(k))*d, d*0.3, pz+(oz*Math.cos(k)+tz*Math.sin(k))*d);
  S3.cam.lookAt(px-ox*q.rad*0.6, -q.rad*0.15, pz-oz*q.rad*0.6); }
function sol3Render(dt){
  if(!S3.tried) sol3Init(); if(!S3.ok) return false;
  const W=Math.round(SW/DPR), H=Math.round(SH/DPR); if(S3.w!==W||S3.h!==H||S3.dpr!==DPR){ S3.w=W; S3.h=H; S3.dpr=DPR; S3.r.setPixelRatio(DPR); S3.r.setSize(W,H,false); S3.r.outputEncoding=THREE.LinearEncoding; S3.r.toneMapping=THREE.NoToneMapping; S3.cam.aspect=W/H; S3.cam.updateProjectionMatrix(); }
  S3.cam.aspect=W/H; S3.cam.updateProjectionMatrix(); S3.el.style.display="block"; const t=SOL.t;
  S3.planets.forEach((p,i)=>{ p.mesh.rotation.y=t*0.25+i; const locked=i<WORLDS.length&&!solOpen(i); p.mesh.material.color.setScalar(locked?0.45:1); });
  S3.sunMat.uniforms.t.value=t; S3.sun.rotation.y=t*0.03;
  sol3Camera(); S3.r.render(S3.sc,S3.cam); return true; }
function sol3Hide(){ if(S3.el) S3.el.style.display="none"; }
function sol3Geom(i){ const p=S3.planets[i], v=S3.v.copy(p.mesh.position).project(S3.cam), x=(v.x+1)/2*SW, y=(1-v.y)/2*SH;
  const right=S3.v2.setFromMatrixColumn(S3.cam.matrixWorld,0).multiplyScalar(p.rad).add(p.mesh.position).project(S3.cam), R=Math.abs((right.x+1)/2*SW-x);
  return {x,y,R,d:i-SOL.pos,behind:v.z>1}; }
