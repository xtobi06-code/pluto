// ---------- Skins: eigene Figuren statt Umfärbungen ---------------
// Freischalten über Festungen (Welt 1–4) und gesammelte Sterne. Auswahl im Kleiderschrank auf dem Titelbild.
const SKINS=[
  {id:"pluto",  name:"Pluto"},
  {id:"sun",    name:"Sun Knight",  fort:"1-F"},
  {id:"yeti",   name:"Yeti",        fort:"2-F"},
  {id:"golem",  name:"Lava Golem",  fort:"3-F"},
  {id:"pirate", name:"Saucer Pilot",fort:"4-F"},
  {id:"cat",    name:"Space Cat",   stars:10},
  {id:"penguin",name:"Penguin",     stars:20},
  {id:"robo",   name:"Robo",        stars:35},
  {id:"zib",    name:"Alien Zib",   stars:50},
  {id:"dragon", name:"Mini Dragon", stars:70},
  {id:"phantom",name:"Phantom",     stars:"all"},
];
function skinNeed(s){ if(DEV) return 0; const [n,m]=starsTotal(); if(s.fort) return idDone(s.fort)?0:-1; if(s.stars==="all") return Math.max(0,m-n); if(s.stars) return Math.max(0,s.stars-n); return 0; }
function skinUnlocked(s){ return skinNeed(s)===0; }
function skinReqText(s){ if(s.fort) return `Beat the fortress of World ${s.fort[0]}`; const need=skinNeed(s); return s.stars==="all"?`Collect all stars (${need} to go)`:`${s.stars} stars (${need} to go)`; }
function curSkin(){ const id=save.skin||"pluto", s=SKINS.find(k=>k.id===id); return s&&skinUnlocked(s)?id:"pluto"; }
function unlockedSkinIds(){ return SKINS.filter(skinUnlocked).map(s=>s.id); }
let SKIN_NEW=[]; // im Abschluss-Bildschirm angezeigt
function skinCheckNew(before){ const now=unlockedSkinIds(); SKIN_NEW=now.filter(id=>!before.includes(id)); if(SKIN_NEW.length) setTimeout(()=>SFX.star(),400); }

// ---- Zeichnen ----
function skinLegs(g,T,sw,air,col,foot,len=0.3,w=0.2){
  const leg=(off,ang,c)=>{ g.save(); g.translate(off,-T*len*0.93); g.rotate(ang); g.fillStyle=c; rr(g,-T*w/2,0,T*w,T*len,T*0.08); g.fill(); g.fillStyle=foot; rr(g,-T*(w/2+0.02),T*(len-0.1),T*(w+0.08),T*0.1,T*0.05); g.fill(); g.restore(); };
  return { back:()=>leg(-T*0.1,air?-0.5:-sw,shade(col,-0.18)), front:()=>leg(T*0.1,air?0.35:sw,col) }; }
function shade(hex,k){ const n=parseInt(hex.slice(1),16); let r=n>>16, gg=(n>>8)&255, b=n&255; const f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));
  return "#"+((1<<24)|(f(r)<<16)|(f(gg)<<8)|f(b)).toString(16).slice(1); }
let SKIN_AIM=false, SKIN_HAND=null;
function skinArm(g,T,sw,air,still,col,hand,ox=0.02,oy=-0.6,len=0.28){ g.save(); const ax=SKIN_AIM?ox:ox-0.03*still; g.translate(T*ax,T*oy); const rot=SKIN_AIM?(-Math.PI/2+0.12+sw*0.06):air?-2.3:(-sw*0.9+0.5*still); g.rotate(rot); if(SKIN_AIM) SKIN_HAND=[ax-Math.sin(rot)*len,oy+Math.cos(rot)*len]; g.fillStyle=col; rr(g,-T*0.07,0,T*0.14,T*len,T*0.07); g.fill();
  g.fillStyle=hand; g.beginPath(); g.arc(0,T*len,T*0.075,0,7); g.fill(); g.restore(); }
function skinEyes(g,T,x,y,r,blink,c="#1c1240"){ g.fillStyle=c; g.beginPath(); g.ellipse(x,y,r*0.75,r*(blink?0.15:1),0,0,7); g.ellipse(x+r*2.6,y,r*0.75,r*(blink?0.15:1),0,0,7); g.fill();
  if(!blink){ g.fillStyle="#fff"; g.beginPath(); g.arc(x+r*0.25,y-r*0.35,r*0.28,0,7); g.arc(x+r*2.85,y-r*0.35,r*0.28,0,7); g.fill(); } }

const SKIN_DRAW={
  sun(g,T,o,p){ const L=skinLegs(g,T,p.sw,p.air,"#e8b23a","#7a4a1a");
    // Umhang
    g.fillStyle="#c8323c"; g.beginPath(); g.moveTo(-T*0.18,-T*0.68); g.quadraticCurveTo(-T*0.5-p.sw*T*0.1,-T*0.35,-T*0.38-(p.air?T*0.15:0),-T*0.1); g.lineTo(-T*0.08,-T*0.2); g.closePath(); g.fill();
    L.back(); const bg=g.createLinearGradient(0,-T*0.7,0,-T*0.2); bg.addColorStop(0,"#ffe08a"); bg.addColorStop(1,"#d89a2a"); g.fillStyle=bg; rr(g,-T*0.23,-T*0.68,T*0.46,T*0.44,T*0.12); g.fill();
    g.strokeStyle="#8a5a10"; g.lineWidth=T*0.03; g.stroke();
    g.fillStyle="#fff6c8"; g.beginPath(); g.arc(T*0.02,-T*0.46,T*0.07,0,7); g.fill(); g.strokeStyle="#fff6c8"; g.lineWidth=T*0.025; for(let i=0;i<8;i++){ const a=i*Math.PI/4; g.beginPath(); g.moveTo(T*0.02+Math.cos(a)*T*0.09,-T*0.46+Math.sin(a)*T*0.09); g.lineTo(T*0.02+Math.cos(a)*T*0.14,-T*0.46+Math.sin(a)*T*0.14); g.stroke(); }
    L.front(); skinArm(g,T,p.sw,p.air,p.still,"#e8b23a","#8a5a10");
    // Helm mit Federbusch
    const hy=-T*0.88, hr=T*0.28; const hg=g.createLinearGradient(0,hy-hr,0,hy+hr); hg.addColorStop(0,"#fff0b0"); hg.addColorStop(1,"#d89a2a"); g.fillStyle=hg; rr(g,-hr,hy-hr,hr*2,hr*2,hr*0.7); g.fill(); g.strokeStyle="#8a5a10"; g.lineWidth=T*0.03; g.stroke();
    g.fillStyle="#2a1a40"; rr(g,-hr*0.2,hy-hr*0.2,hr*1.15,hr*0.32,hr*0.12); g.fill(); g.fillStyle=`rgba(255,220,120,${p.blink?0.2:0.9})`; g.fillRect(hr*0.2,hy-hr*0.1,hr*0.5,hr*0.1);
    g.fillStyle="#e83c4a"; g.beginPath(); g.moveTo(-hr*0.2,hy-hr); g.quadraticCurveTo(-hr*0.9,hy-hr*2.1,-hr*1.7-Math.sin(p.at*6)*hr*0.15,hy-hr*0.9); g.quadraticCurveTo(-hr*0.9,hy-hr*1.2,-hr*0.2,hy-hr*0.7); g.fill(); },
  yeti(g,T,o,p){ const L=skinLegs(g,T,p.sw,p.air,"#eef4ff","#9fb6d8",0.26,0.24); L.back();
    const fur=(x,y,r)=>{ g.beginPath(); for(let i=0;i<14;i++){ const a=i/14*Math.PI*2, rr2=r*(i%2?0.88:1.06); g.lineTo(x+Math.cos(a)*rr2,y+Math.sin(a)*rr2); } g.closePath(); g.fill(); };
    g.fillStyle="#dfe9fb"; fur(0,-T*0.55,T*0.36); g.fillStyle="#f6faff"; fur(T*0.03,-T*0.58,T*0.3);
    L.front(); skinArm(g,T,p.sw,p.air,p.still,"#e6eefc","#9fb6d8",0.05,-0.62,0.3);
    // Gesicht
    g.fillStyle="#7fa8e0"; g.beginPath(); g.ellipse(T*0.12,-T*0.74,T*0.17,T*0.14,0,0,7); g.fill();
    skinEyes(g,T,T*0.04,-T*0.78,T*0.035,p.blink); g.fillStyle="#2a3a6a"; g.beginPath(); g.ellipse(T*0.14,-T*0.66,T*0.06,T*0.025,0,0,Math.PI); g.fill();
    g.fillStyle="#fff"; g.fillRect(T*0.11,-T*0.665,T*0.025,T*0.03);
    g.fillStyle="#c8d4ea"; g.beginPath(); g.moveTo(-T*0.12,-T*0.86); g.quadraticCurveTo(-T*0.28,-T*1.05,-T*0.2,-T*1.12); g.quadraticCurveTo(-T*0.18,-T*0.98,-T*0.02,-T*0.9); g.fill();
    g.beginPath(); g.moveTo(T*0.16,-T*0.9); g.quadraticCurveTo(T*0.26,-T*1.08,T*0.36,-T*1.1); g.quadraticCurveTo(T*0.28,-T*0.98,T*0.26,-T*0.86); g.fill(); },
  golem(g,T,o,p){ const L=skinLegs(g,T,p.sw,p.air,"#4a3028","#2a1810",0.28,0.24); L.back(); const pul=0.6+0.4*Math.sin(p.at*4);
    const rock=(pts,c)=>{ g.fillStyle=c; g.beginPath(); pts.forEach(([x,y],i)=>i?g.lineTo(x*T,y*T):g.moveTo(x*T,y*T)); g.closePath(); g.fill(); };
    rock([[-0.28,-0.28],[-0.32,-0.62],[-0.12,-0.76],[0.2,-0.74],[0.32,-0.55],[0.26,-0.26]],"#4a3028"); rock([[-0.2,-0.66],[0.05,-0.74],[0.24,-0.6],[0.0,-0.55]],"#6a4434");
    g.strokeStyle=`rgba(255,${130+60*pul|0},40,.95)`; g.lineWidth=T*0.04; g.beginPath(); g.moveTo(-T*0.2,-T*0.3); g.lineTo(-T*0.05,-T*0.45); g.lineTo(-T*0.12,-T*0.6); g.moveTo(T*0.1,-T*0.32); g.lineTo(T*0.2,-T*0.5); g.stroke();
    L.front(); skinArm(g,T,p.sw,p.air,p.still,"#5a3a30","#3a2018",0.05,-0.62,0.3);
    rock([[-0.22,-0.76],[-0.24,-1.02],[-0.05,-1.12],[0.22,-1.06],[0.28,-0.86],[0.18,-0.74]],"#5a3a30");
    g.save(); g.shadowColor="#ffb347"; g.shadowBlur=T*0.2; g.fillStyle=`rgba(255,${180+50*pul|0},80,1)`; g.fillRect(T*0.02,-T*0.96,T*0.08,T*0.05); g.fillRect(T*0.15,-T*0.96,T*0.08,T*0.05); g.restore(); },
  pirate(g,T,o,p){ const at=p.at||0, L=skinLegs(g,T,p.sw,p.air,"#3a3260","#2c1d5a");
    if(p.air){ const gr=g.createLinearGradient(0,0,0,T*0.6); gr.addColorStop(0,"rgba(150,255,220,.45)"); gr.addColorStop(1,"rgba(150,255,220,0)"); g.fillStyle=gr; g.beginPath(); g.moveTo(-T*0.18,0); g.lineTo(T*0.18,0); g.lineTo(T*0.34,T*0.6); g.lineTo(-T*0.34,T*0.6); g.closePath(); g.fill(); }
    L.back(); const hull=g.createLinearGradient(0,-T*0.7,0,-T*0.22); hull.addColorStop(0,"#d8d2f0"); hull.addColorStop(1,"#6a60a0"); g.fillStyle=hull; rr(g,-T*0.21,-T*0.68,T*0.42,T*0.44,T*0.12); g.fill();
    /* Untertassen-Ring um die Hüfte */ g.fillStyle="#2c1d5a"; g.beginPath(); g.ellipse(0,-T*0.36,T*0.44,T*0.1,0,0,7); g.fill();
    const rg=g.createLinearGradient(0,-T*0.46,0,-T*0.3); rg.addColorStop(0,"#e8e2ff"); rg.addColorStop(1,"#8a80b8"); g.fillStyle=rg; g.beginPath(); g.ellipse(0,-T*0.38,T*0.42,T*0.085,0,0,7); g.fill();
    for(let i=0;i<5;i++){ const on=((at*6+i)|0)%3===0; g.fillStyle=on?"#7ff3ff":"#4a4070"; g.beginPath(); g.arc(-T*0.3+i*T*0.15,-T*0.375,T*0.03,0,7); g.fill(); }
    L.front(); skinArm(g,T,p.sw,p.air,p.still,"#b8b0e0","#2c1d5a");
    /* Glaskuppel mit pinkem Kern wie das Mutterschiff */ const hy=-T*0.9, hr=T*0.3;
    g.fillStyle="#5a4f8a"; g.beginPath(); g.ellipse(0,hy+hr*0.72,hr*1.05,hr*0.22,0,0,7); g.fill();
    const cg=g.createRadialGradient(0,hy,0,0,hy,hr*0.95); cg.addColorStop(0,"rgba(255,122,224,.85)"); cg.addColorStop(1,"rgba(255,122,224,0)"); g.fillStyle=cg; g.beginPath(); g.arc(0,hy,hr,0,7); g.fill();
    g.fillStyle="#ffb6f0"; g.beginPath(); g.arc(hr*0.08,hy+hr*0.05,hr*0.42,0,7); g.fill();
    g.fillStyle="#2c1d5a"; g.beginPath(); g.ellipse(hr*0.22,hy+hr*0.02,hr*0.11,hr*(p.blink?0.03:0.17),0,0,7); g.fill();
    g.fillStyle="rgba(190,230,255,.32)"; g.beginPath(); g.arc(0,hy,hr,Math.PI,0); g.lineTo(hr,hy+hr*0.7); g.lineTo(-hr,hy+hr*0.7); g.closePath(); g.fill();
    g.strokeStyle="rgba(230,245,255,.8)"; g.lineWidth=T*0.03; g.beginPath(); g.arc(0,hy,hr,Math.PI,0); g.stroke();
    g.fillStyle="rgba(255,255,255,.7)"; g.beginPath(); g.ellipse(-hr*0.45,hy-hr*0.45,hr*0.12,hr*0.22,-0.6,0,7); g.fill();
    g.strokeStyle="#8a80b8"; g.lineWidth=T*0.025; g.beginPath(); g.moveTo(0,hy-hr); g.lineTo(0,hy-hr*1.45); g.stroke(); g.fillStyle=((at*3)|0)%2?"#ff5a7a":"#7ff3ff"; g.beginPath(); g.arc(0,hy-hr*1.5,T*0.04,0,7); g.fill(); },
  cat(g,T,o,p){ const L=skinLegs(g,T,p.sw,p.air,"#f0f2fa","#ff8a3d");
    g.strokeStyle="#ff9a4a"; g.lineWidth=T*0.08; g.lineCap="round"; g.beginPath(); g.moveTo(-T*0.18,-T*0.32); g.quadraticCurveTo(-T*0.45,-T*0.3,-T*0.42,-T*0.6-Math.sin(p.at*3)*T*0.08); g.stroke(); g.lineCap="butt";
    L.back(); const bg=g.createLinearGradient(0,-T*0.7,0,-T*0.2); bg.addColorStop(0,"#ffffff"); bg.addColorStop(1,"#cfd6ee"); g.fillStyle=bg; rr(g,-T*0.21,-T*0.64,T*0.42,T*0.4,T*0.14); g.fill();
    g.fillStyle="#ff9a4a"; g.beginPath(); g.arc(T*0.02,-T*0.44,T*0.06,0,7); g.fill();
    L.front(); skinArm(g,T,p.sw,p.air,p.still,"#f0f2fa","#ff9a4a");
    const hy=-T*0.88, hr=T*0.32; g.fillStyle="#ff9a4a"; g.beginPath(); g.ellipse(0,hy+hr*0.1,hr*0.72,hr*0.62,0,0,7); g.fill();
    g.beginPath(); g.moveTo(-hr*0.6,hy-hr*0.2); g.lineTo(-hr*0.5,hy-hr*0.85); g.lineTo(-hr*0.15,hy-hr*0.45); g.fill(); g.beginPath(); g.moveTo(hr*0.15,hy-hr*0.45); g.lineTo(hr*0.5,hy-hr*0.85); g.lineTo(hr*0.6,hy-hr*0.2); g.fill();
    g.fillStyle="#d86a2a"; g.fillRect(-hr*0.15,hy-hr*0.5,hr*0.08,hr*0.3); g.fillRect(hr*0.05,hy-hr*0.52,hr*0.08,hr*0.3);
    skinEyes(g,T,hr*0.0,hy+hr*0.05,T*0.035,p.blink,"#2a6a3a"); g.fillStyle="#ff6a8a"; g.beginPath(); g.arc(hr*0.3,hy+hr*0.28,hr*0.06,0,7); g.fill();
    g.strokeStyle="rgba(60,30,10,.6)"; g.lineWidth=T*0.012; g.beginPath(); g.moveTo(hr*0.35,hy+hr*0.3); g.lineTo(hr*0.8,hy+hr*0.2); g.moveTo(hr*0.35,hy+hr*0.35); g.lineTo(hr*0.8,hy+hr*0.4); g.stroke();
    g.fillStyle="rgba(200,235,255,.22)"; g.strokeStyle="rgba(230,245,255,.85)"; g.lineWidth=T*0.03; g.beginPath(); g.arc(0,hy,hr*1.05,0,7); g.fill(); g.stroke();
    g.fillStyle="rgba(255,255,255,.6)"; g.beginPath(); g.ellipse(-hr*0.45,hy-hr*0.5,hr*0.2,hr*0.09,-0.6,0,7); g.fill(); },
  penguin(g,T,o,p){ const L=skinLegs(g,T,p.sw,p.air,"#ff9a2a","#ff9a2a",0.16,0.14); L.back();
    g.fillStyle="#1e2236"; g.beginPath(); g.ellipse(0,-T*0.58,T*0.3,T*0.46,0,0,7); g.fill();
    g.fillStyle="#f4f6fc"; g.beginPath(); g.ellipse(T*0.08,-T*0.44,T*0.19,T*0.28,0,0,7); g.fill(); L.front();
    g.save(); g.translate(T*0.02,-T*0.68); g.rotate(p.air?-1.6+Math.sin(p.at*20)*0.4:(-p.sw*0.6+0.3)); g.fillStyle="#1e2236"; g.beginPath(); g.ellipse(0,T*0.18,T*0.07,T*0.2,0,0,7); g.fill(); g.restore();
    g.fillStyle="#fff"; g.beginPath(); g.ellipse(T*0.04,-T*0.84,T*0.06,T*(p.blink?0.012:0.07),0,0,7); g.ellipse(T*0.17,-T*0.84,T*0.05,T*(p.blink?0.012:0.065),0,0,7); g.fill(); if(!p.blink){ g.fillStyle="#101020"; g.beginPath(); g.arc(T*0.06,-T*0.83,T*0.03,0,7); g.arc(T*0.18,-T*0.83,T*0.026,0,7); g.fill(); } g.fillStyle="#ff9a2a"; g.beginPath(); g.moveTo(T*0.18,-T*0.8); g.lineTo(T*0.36,-T*0.76); g.lineTo(T*0.18,-T*0.72); g.closePath(); g.fill();
    g.fillStyle="#5ac8ff"; rr(g,-T*0.22,-T*1.02,T*0.44,T*0.08,T*0.04); g.fill(); g.fillStyle="#ff5d73"; g.beginPath(); g.arc(-T*0.18,-T*1.06,T*0.04,0,7); g.fill(); },
  robo(g,T,o,p){ const L=skinLegs(g,T,p.sw,p.air,"#9aa3c4","#5a6080",0.3,0.16); L.back();
    const bg=g.createLinearGradient(0,-T*0.7,0,-T*0.24); bg.addColorStop(0,"#d6dcef"); bg.addColorStop(1,"#8a92b4"); g.fillStyle=bg; rr(g,-T*0.24,-T*0.68,T*0.48,T*0.44,T*0.05); g.fill(); g.strokeStyle="#4a5070"; g.lineWidth=T*0.03; g.stroke();
    for(let i=0;i<3;i++){ g.fillStyle=((p.at*4+i)|0)%3===0?"#7affd4":"#3a4060"; g.fillRect(-T*0.12+i*T*0.09,-T*0.5,T*0.06,T*0.06); }
    L.front(); skinArm(g,T,p.sw,p.air,p.still,"#b8c0dc","#5a6080");
    const hy=-T*0.92; g.fillStyle="#c8d0ea"; rr(g,-T*0.27,hy-T*0.22,T*0.54,T*0.42,T*0.06); g.fill(); g.strokeStyle="#4a5070"; g.stroke();
    g.fillStyle="#1a2040"; rr(g,-T*0.12,hy-T*0.13,T*0.34,T*0.22,T*0.04); g.fill();
    g.fillStyle="#7affd4"; if(p.blink){ g.fillRect(-T*0.06,hy-T*0.02,T*0.08,T*0.02); g.fillRect(T*0.08,hy-T*0.02,T*0.08,T*0.02); } else { g.fillRect(-T*0.06,hy-T*0.07,T*0.07,T*0.09); g.fillRect(T*0.09,hy-T*0.07,T*0.07,T*0.09); }
    g.strokeStyle="#4a5070"; g.lineWidth=T*0.03; g.beginPath(); g.moveTo(0,hy-T*0.22); g.lineTo(0,hy-T*0.4); g.stroke(); g.fillStyle=((p.at*2)|0)%2?"#ff5d73":"#ffd45a"; g.beginPath(); g.arc(0,hy-T*0.42,T*0.05,0,7); g.fill(); },
  zib(g,T,o,p){ const L=skinLegs(g,T,p.sw,p.air,"#5ad86a","#2a8a3a",0.26,0.15); L.back();
    g.fillStyle="#6ae27a"; rr(g,-T*0.16,-T*0.56,T*0.32,T*0.32,T*0.12); g.fill(); g.fillStyle="#b46aff"; rr(g,-T*0.16,-T*0.44,T*0.32,T*0.1,T*0.03); g.fill();
    L.front(); skinArm(g,T,p.sw,p.air,p.still,"#6ae27a","#3aa84a",0.02,-0.5,0.22);
    const hy=-T*0.86; g.fillStyle="#7aee8a"; g.beginPath(); g.ellipse(0,hy,T*0.34,T*0.3,0,0,7); g.fill();
    for(const [dx,h] of [[-0.18,0.32],[0,0.42],[0.18,0.32]]){ g.strokeStyle="#4ac85a"; g.lineWidth=T*0.03; g.beginPath(); g.moveTo(dx*T,hy-T*0.24); g.quadraticCurveTo(dx*T*1.3,hy-T*(0.24+h*0.6),dx*T*1.1+Math.sin(p.at*4+dx*9)*T*0.04,hy-T*(0.24+h)); g.stroke();
      g.fillStyle="#ffd45a"; g.beginPath(); g.arc(dx*T*1.1+Math.sin(p.at*4+dx*9)*T*0.04,hy-T*(0.24+h),T*0.045,0,7); g.fill(); }
    g.fillStyle="#101020"; const eh=p.blink?0.03:0.15; g.beginPath(); g.ellipse(T*0.0,hy+T*0.01,T*0.11,T*eh,-0.35,0,7); g.ellipse(T*0.24,hy+T*0.01,T*0.09,T*eh,0.35,0,7); g.fill();
    if(!p.blink){ g.fillStyle="#fff"; g.beginPath(); g.arc(T*0.05,hy-T*0.04,T*0.03,0,7); g.arc(T*0.25,hy-T*0.04,T*0.025,0,7); g.fill(); } },
  dragon(g,T,o,p){ const flap=p.air?Math.sin(p.at*18):Math.sin(p.at*3)*0.3;
    g.fillStyle="#8a5ae0"; g.beginPath(); g.moveTo(-T*0.05,-T*0.62); g.lineTo(-T*0.45,-T*(0.95+0.25*flap)); g.lineTo(-T*0.35,-T*0.72); g.lineTo(-T*0.55,-T*(0.7+0.15*flap)); g.lineTo(-T*0.12,-T*0.48); g.closePath(); g.fill();
    g.strokeStyle="#6aa84a"; g.lineWidth=T*0.1; g.lineCap="round"; g.beginPath(); g.moveTo(-T*0.15,-T*0.3); g.quadraticCurveTo(-T*0.45,-T*0.22,-T*0.5,-T*0.4+Math.sin(p.at*3)*T*0.05); g.stroke(); g.lineCap="butt";
    g.fillStyle="#ffd45a"; g.beginPath(); g.moveTo(-T*0.5,-T*0.44); g.lineTo(-T*0.62,-T*0.4); g.lineTo(-T*0.5,-T*0.34); g.fill();
    const L=skinLegs(g,T,p.sw,p.air,"#5a9a3a","#3a6a2a",0.26,0.2); L.back();
    g.fillStyle="#7ac85a"; g.beginPath(); g.ellipse(0,-T*0.48,T*0.25,T*0.26,0,0,7); g.fill(); g.fillStyle="#f0e08a"; g.beginPath(); g.ellipse(T*0.08,-T*0.45,T*0.13,T*0.2,0,0,7); g.fill();
    g.fillStyle="#ffb347"; for(let i=0;i<3;i++){ g.beginPath(); g.moveTo(-T*0.22+i*T*0.02,-T*(0.55+i*0.1)); g.lineTo(-T*(0.32-i*0.02),-T*(0.6+i*0.1)); g.lineTo(-T*0.2+i*T*0.03,-T*(0.62+i*0.1)); g.fill(); }
    L.front(); skinArm(g,T,p.sw,p.air,p.still,"#7ac85a","#5a9a3a",0.05,-0.58,0.22);
    const hy=-T*0.88; g.fillStyle="#7ac85a"; g.beginPath(); g.ellipse(0,hy,T*0.26,T*0.23,0,0,7); g.fill(); g.beginPath(); g.ellipse(T*0.24,hy+T*0.06,T*0.17,T*0.12,0,0,7); g.fill();
    g.fillStyle="#3a6a2a"; g.beginPath(); g.arc(T*0.34,hy+T*0.03,T*0.02,0,7); g.fill();
    g.fillStyle="#f0e08a"; g.beginPath(); g.moveTo(-T*0.12,hy-T*0.18); g.lineTo(-T*0.2,hy-T*0.38); g.lineTo(-T*0.02,hy-T*0.2); g.fill(); g.beginPath(); g.moveTo(T*0.04,hy-T*0.2); g.lineTo(T*0.02,hy-T*0.42); g.lineTo(T*0.15,hy-T*0.18); g.fill();
    skinEyes(g,T,T*0.02,hy-T*0.03,T*0.035,p.blink);
    if(p.boost>0){ g.fillStyle=`rgba(255,${150+Math.random()*80|0},60,.8)`; g.beginPath(); g.arc(T*0.48,hy+T*0.07,T*(0.06+Math.random()*0.04),0,7); g.fill(); } },
  phantom(g,T,o,p){ const fl=Math.sin(p.at*2.5)*T*0.06, a=0.78; g.save(); g.translate(0,-T*0.06+fl); g.globalAlpha*=a;
    const gl=g.createRadialGradient(0,-T*0.65,0,0,-T*0.65,T*0.8); gl.addColorStop(0,"rgba(190,170,255,.45)"); gl.addColorStop(1,"rgba(190,170,255,0)"); g.fillStyle=gl; g.beginPath(); g.arc(0,-T*0.65,T*0.8,0,7); g.fill();
    const bg=g.createLinearGradient(0,-T*1.15,0,0); bg.addColorStop(0,"#ffffff"); bg.addColorStop(1,"#c8bcff"); g.fillStyle=bg; g.beginPath(); g.moveTo(-T*0.3,-T*0.1); g.lineTo(-T*0.3,-T*0.8);
    g.quadraticCurveTo(-T*0.3,-T*1.18,0,-T*1.18); g.quadraticCurveTo(T*0.3,-T*1.18,T*0.3,-T*0.8); g.lineTo(T*0.3,-T*0.1);
    for(let i=0;i<4;i++){ const x1=T*0.3-(i+0.5)*T*0.15, x2=T*0.3-(i+1)*T*0.15; g.quadraticCurveTo(x1,-T*(0.02+0.1*((i+((p.at*4)|0))%2)),x2,-T*0.1); } g.closePath(); g.fill();
    g.save(); g.shadowColor="#7ff3ff"; g.shadowBlur=T*0.25; g.fillStyle="#3a2a7a"; g.beginPath(); g.ellipse(T*0.02,-T*0.8,T*0.055,T*(p.blink?0.015:0.09),0,0,7); g.ellipse(T*0.17,-T*0.8,T*0.055,T*(p.blink?0.015:0.09),0,0,7); g.fill(); g.restore();
    g.fillStyle="#3a2a7a"; g.beginPath(); g.ellipse(T*0.1,-T*0.62,T*0.05,T*0.06,0,0,7); g.fill();
    g.save(); g.translate(T*0.2,-T*0.6); g.rotate(p.air?-2.0:(-p.sw*0.8+0.4)); g.fillStyle="#e8e2ff"; g.beginPath(); g.ellipse(0,T*0.14,T*0.07,T*0.16,0,0,7); g.fill(); g.restore(); g.restore(); },
};
// Gemeinsamer Rahmen: Lage, Blickrichtung, Jetpack-Flamme, Supernova-Schimmer, Blaster
function drawSkin(x,y,o){ const T=TS, g=cx, S=o.big?1.15:1, at=performance.now()/1000; g.save(); g.translate(x,y); g.scale(o.face*o.sqx*S,o.sqy*S);
  const air=o.air, sw=air?0.5:Math.sin(o.walk*Math.PI)*0.55, still=air?0:Math.max(0,1-Math.abs(sw)/0.3);
  if(o.nova){ const gl=g.createRadialGradient(0,-T*0.6,0,0,-T*0.6,T*0.95); gl.addColorStop(0,`hsla(${(performance.now()/4)%360},100%,70%,.55)`); gl.addColorStop(1,"rgba(255,255,255,0)"); g.fillStyle=gl; g.beginPath(); g.arc(0,-T*0.6,T*0.95,0,7); g.fill(); }
  if(o.boost>0&&o.skin!=="dragon"&&o.skin!=="phantom"&&o.skin!=="cloud"){ const fl=T*(0.35+0.35*o.boost+Math.random()*0.12), fx=-T*0.22, fy=-T*0.3; const fg=g.createLinearGradient(0,fy,0,fy+fl); fg.addColorStop(0,"#ffffff"); fg.addColorStop(0.3,"#8fe9ff"); fg.addColorStop(0.7,"rgba(255,160,70,.85)"); fg.addColorStop(1,"rgba(255,90,40,0)");
    g.fillStyle=fg; g.beginPath(); g.moveTo(fx-T*0.08,fy); g.quadraticCurveTo(fx,fy+fl*1.4,fx+T*0.08,fy); g.closePath(); g.fill(); }
  SKIN_AIM=!!o.blaster; SKIN_HAND=null; SKIN_DRAW[o.skin](g,T,o,{sw,air,still,at,blink:o.blink,boost:o.boost||0}); SKIN_AIM=false; const hand=SKIN_HAND; SKIN_HAND=null;
  if(o.blaster){ g.save(); if(hand) g.translate(T*(hand[0]-0.02),T*(hand[1]-0.02)); else g.translate(T*0.24,-T*0.55); g.fillStyle="#5a5a7a"; rr(g,-T*0.02,T*0.02,T*0.08,T*0.1,T*0.02); g.fill(); g.fillStyle=o.acc||"#ff8a3d"; rr(g,-T*0.08,-T*0.06,T*0.28,T*0.13,T*0.06); g.fill(); g.fillStyle="#fff3c0"; g.beginPath(); g.arc(T*0.2,T*0.005,T*0.045,0,7); g.fill(); g.restore(); }
  if(o.acc&&o.skin){ g.fillStyle=o.acc; g.beginPath(); g.arc(-T*0.02,-T*0.12,T*0.05,0,7); g.fill(); } // Spielerfarbe im Mehrspieler als kleiner Punkt
  g.restore(); }

// ---- Kleiderschrank ----
let WARD={sel:null,shake:0,shakeId:null};
function showWardrobe(){ hideUI(); state="wardrobe"; WARD.sel=curSkin(); }
function drawWardrobe(dt){ titleT+=dt; ensureBG("krater"); drawBG(titleT*0.6); dim(0.35); uiButtons=[];
  cx.save(); cx.textAlign="center"; cx.textBaseline="middle"; cx.fillStyle="#fff"; cx.font=font(SH*0.075,900); cx.fillText("Wardrobe",SW/2,SH*0.1); cx.restore();
  const cols=Math.ceil(SKINS.length/2), gap=SH*0.022, cw=Math.min((SW*0.94-gap*(cols-1))/cols,SH*0.3), ch=Math.min(cw*1.12,SH*0.33), x0=SW/2-(cols*cw+(cols-1)*gap)/2, y0=SH*0.17, cur=curSkin();
  if(WARD.shake>0) WARD.shake-=dt;
  SKINS.forEach((s,i)=>{ const c=i%cols, r=(i/cols)|0, x=x0+c*(cw+gap)+(WARD.shakeId===s.id&&WARD.shake>0?Math.sin(WARD.shake*60)*SH*0.01:0), y=y0+r*(ch+gap), un=skinUnlocked(s), on=cur===s.id;
    cx.save(); cx.fillStyle=on?"rgba(255,170,80,.28)":"rgba(255,255,255,.08)"; rr(cx,x,y,cw,ch,cw*0.12); cx.fill(); cx.lineWidth=(on?3:1.5)*DPR; cx.strokeStyle=on?"#ffb35c":"rgba(255,255,255,.25)"; cx.stroke();
    // Vorschau: läuft auf der Stelle
    const k=ch*0.52/(1.2*TS); cx.save(); cx.translate(x+cw/2,y+ch*0.7); cx.scale(k,k); if(!un) cx.globalAlpha=0.28;
    drawAstronaut(0,0,{skin:s.id,face:1,sqx:1,sqy:1,walk:on?titleT*2.2:0,air:false,blink:((titleT*60+i*37)|0)%200<6}); cx.restore();
    cx.textAlign="center"; cx.textBaseline="middle"; cx.fillStyle=un?"#fff":"rgba(255,255,255,.6)"; cx.font=font(cw*0.12,800); cx.fillText(s.name,x+cw/2,y+ch*0.8);
    if(!un){ cx.font=font(cw*0.075,600); cx.fillStyle="rgba(255,220,180,.85)"; wrapText(skinReqText(s),x+cw/2,y+ch*0.91,cw*0.9,cw*0.085); cx.font=font(cw*0.2,900); cx.fillText("🔒",x+cw/2,y+ch*0.32); }
    cx.restore();
    uiButtons.push({x,y,w:cw,h:ch,act:()=>{ if(un){ save.skin=s.id; persist(); SFX.coin(); } else { WARD.shake=0.35; WARD.shakeId=s.id; SFX.bump(); } }}); });
  button("Back",SW/2,SH*0.935,SH*0.38,SH*0.085,()=>{ if(MP.wardBack){ MP.wardBack=false; showMP(); } else toMenu(); },true);
}
function wrapText(t,x,y,maxW,lh){ const w=t.split(" "); let line="", lines=[]; for(const s of w){ const tt=line?line+" "+s:s; if(cx.measureText(tt).width>maxW&&line){ lines.push(line); line=s; } else line=tt; } lines.push(line);
  lines.forEach((l,i)=>cx.fillText(l,x,y+(i-(lines.length-1)/2)*lh)); }
