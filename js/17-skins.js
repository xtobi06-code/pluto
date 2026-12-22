// ---------- Skins: eigene Figuren statt Umfärbungen ---------------
// Freischalten über Festungen (Welt 1–4) und gesammelte Sterne. Auswahl im Kleiderschrank auf dem Titelbild.
const SKINS=[
  {id:"pluto",  name:"Pluto"},
  {id:"sun",    name:"Sun Knight",  fort:"1-F"},
  {id:"yeti",   name:"Yeti",        fort:"2-F"},
  {id:"golem",  name:"Lava Golem",  fort:"3-F"},
  {id:"pirate", name:"Saucer Pilot",fort:"4-F"},
  {id:"cat",    name:"Space Cat",   stars:10},
  {id:"zib",    name:"Alien Zib",   stars:50},
  {id:"dragon", name:"Mini Dragon", stars:70},
  {id:"phantom",name:"Phantom",     stars:140},
  {id:"eclipse",name:"Eclipse Lord", stars:"all"},
];
function skinNeed(s){ if(DEV) return 0; if(s.coins) return save.shop&&save.shop["skin-"+s.id]!=null?0:-1; const [n,m]=starsTotal(); if(s.fort) return idDone(s.fort)?0:-1; if(s.stars==="all") return Math.max(0,m-n); if(s.stars) return Math.max(0,s.stars-n); return 0; }
function skinUnlocked(s){ return skinNeed(s)===0; }
function skinReqText(s){ if(s.coins) return `${s.coins} coins in the shop`; if(s.fort) return `Beat the fortress of World ${s.fort[0]}`; const need=skinNeed(s); return s.stars==="all"?`Collect all stars (${need} to go)`:`${s.stars} stars (${need} to go)`; }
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
let SKIN_SHOES=false, SKIN_AIM=false, SKIN_HAND=null, SKIN_ARM=null;
/* Zielhaltung: der Arm zeigt leicht nach unten, damit die Faust am Griff sitzt und der Lauf darüber liegt */
const AIM_ROT=-Math.PI/2+0.33, AIM_LEN=0.115;
/* Hand vor dem Blaster: Unterarm und Faust noch einmal über die Waffe zeichnen, dazu Finger um den Griff und am Abzug */
/* Handfarbe der kantigen Figuren (0 = Tentakel, Klaue oder Greifer: keine Finger zeichnen) */
const GRIP_COL={yeti:"#3a5c96",golem:"#6a5258",mecha:"#3a4568",quasar:"#46527e",eclipse:"#4a4054",king:"#dc9a34",valkyrie:"#c3cde8",ringknight:"#3a2e4a",storm:"#8a7ec4",diver:0,pirate:0,venom:0};
function skinGrip(g,T,h,arm,id){ const x=h[0]*T, y=h[1]*T; g.save(); g.beginPath(); g.rect(x-T*0.15,y-T*0.4,T,T*0.8); g.clip(); arm.draw(); g.restore();
  g.save(); g.lineCap="round"; const c=GRIP_COL[id]??arm.hand; if(c===0){ g.restore(); return; } if(c){ g.strokeStyle=shade(c,-0.12); g.lineWidth=T*0.05; g.beginPath(); g.moveTo(x+T*0.035,y-T*0.045); g.lineTo(x+T*0.105,y-T*0.05); g.stroke(); }
  g.strokeStyle=c?shade(c,-0.38):"rgba(8,6,24,.45)"; g.lineWidth=T*0.014; for(const d of [-0.012,0.024]){ g.beginPath(); g.moveTo(x+T*0.012,y+T*d); g.lineTo(x+T*0.062,y+T*(d-0.004)); g.stroke(); } g.restore(); }
function skinArm(g,T,sw,air,still,col,hand,ox=0.02,oy=-0.6,len=0.28){ g.save(); const ax=SKIN_AIM?ox:ox-0.03*still; g.translate(T*ax,T*oy); const rot=SKIN_AIM?(-Math.PI/2+0.12+sw*0.06):air?-2.3:(-sw*0.9+0.5*still); g.rotate(rot); if(SKIN_AIM) SKIN_HAND=[ax-Math.sin(rot)*len,oy+Math.cos(rot)*len]; g.fillStyle=col; rr(g,-T*0.07,0,T*0.14,T*len,T*0.07); g.fill();
  g.fillStyle=hand; g.beginPath(); g.arc(0,T*len,T*0.075,0,7); g.fill(); g.restore(); }
function skinEyes(g,T,x,y,r,blink,c="#1c1240"){ g.fillStyle=c; g.beginPath(); g.ellipse(x,y,r*0.75,r*(blink?0.15:1),0,0,7); g.ellipse(x+r*2.6,y,r*0.75,r*(blink?0.15:1),0,0,7); g.fill();
  if(!blink){ g.fillStyle="#fff"; g.beginPath(); g.arc(x+r*0.25,y-r*0.35,r*0.28,0,7); g.arc(x+r*2.85,y-r*0.35,r*0.28,0,7); g.fill(); } }

const SKIN_DRAW={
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
};
// Gemeinsamer Rahmen: Lage, Blickrichtung, Jetpack-Flamme, Supernova-Schimmer, Blaster
function drawSkin(x,y,o){ const T=TS, g=cx, S=o.big?1.15:1, at=performance.now()/1000; g.save(); g.translate(x,y); g.scale(o.face*o.sqx*S,o.sqy*S);
  const air=o.air, sw=air?0.5:Math.sin(o.walk*Math.PI)*0.55, still=air?0:1; /* fester Versatz: früher sprang der Arm bei jedem Schritt kurz in die Stehhaltung */
  if(o.boost>0&&o.skin!=="dragon"&&o.skin!=="phantom"&&o.skin!=="cloud")drawPlume(g,T,-T*0.22,-T*0.3,o.boost,o.jet);
  SKIN_AIM=!!o.blaster; SKIN_SHOES=!!o.shoes; SKIN_HAND=SKIN_ARM=null; SKIN_DRAW[o.skin](g,T,o,{sw,air,still,at,blink:o.blink,boost:o.boost||0}); SKIN_AIM=SKIN_SHOES=false; const hand=SKIN_HAND, arm=SKIN_ARM; SKIN_HAND=SKIN_ARM=null;
  if(o.blaster){ g.save(); if(hand) g.translate(T*hand[0],T*(hand[1]-0.085)); else g.translate(T*0.26,-T*0.5); drawBlasterGun(g,T*0.2,o.mega,o.gun); g.restore(); if(hand&&arm) skinGrip(g,T,hand,arm,o.skin); }
  if(o.acc&&o.skin!=="pluto"){ g.fillStyle=o.acc; g.beginPath(); g.arc(-T*0.02,-T*0.12,T*0.05,0,7); g.fill(); } // Spielerfarbe im Mehrspieler als kleiner Punkt
  g.restore(); }

function wrapText(t,x,y,maxW,lh){ const w=t.split(" "); let line="", lines=[]; for(const s of w){ const tt=line?line+" "+s:s; if(cx.measureText(tt).width>maxW&&line){ lines.push(line); line=s; } else line=tt; } lines.push(line);
  lines.forEach((l,i)=>cx.fillText(l,x,y+(i-(lines.length-1)/2)*lh)); }

// ---------- Supernova: der ganze Körper leuchtet, die Strahlen außen zählen die Restsekunden ----------
const NOVA_LAY={};
{ const base=drawSkin; drawSkin=function(x,y,o){ if(!o.nova) return base(x,y,o);
  const n=o.nova===true?9:o.nova, now=performance.now()/1000, T=TS*(o.big?1.15:1), g=cx, m=g.getTransform(), k=Math.hypot(m.a,m.b)||1, L0=T*1.8, U=T*2.6, w=T*3.6, h=T*3.1, W=Math.ceil(w*k), H=Math.ceil(h*k);
  const lay=key=>{ const c=NOVA_LAY[key]||(NOVA_LAY[key]=document.createElement("canvas")), q=c.getContext("2d"); if(c.width!==W||c.height!==H){ c.width=W; c.height=H; } q.setTransform(1,0,0,1,0,0); q.globalCompositeOperation="source-over"; q.clearRect(0,0,W,H); return [c,q]; };
  const [A,a]=lay("a"); a.setTransform(k,0,0,k,L0*k,U*k); cx=a; try{ base(0,0,Object.assign({},o,{nova:false})); } finally{ cx=g; }
  if(o.blaster&&GUN_TIP){ const ux=GUN_TIP[0]/k-L0+x, uy=GUN_TIP[1]/k-U+y; GUN_TIP=[m.a*ux+m.c*uy+m.e,m.b*ux+m.d*uy+m.f]; }
  const [B,b]=lay("b"); b.drawImage(A,0,0); b.globalCompositeOperation="source-in"; { const s=(now*0.7)%1, q=b.createLinearGradient(0,H*0.1,W*0.35,H); for(let i=0;i<=8;i++) q.addColorStop(i/8,`hsl(${((i/8+s)*360)%360},100%,66%)`); b.fillStyle=q; b.fillRect(0,0,W,H); }
  const end=n<2.5, on=!end||Math.sin(now*(16+(2.5-n)*7))>-0.1, cy=y-T*0.62, pu=1+0.06*Math.sin(now*9);
  /* Schein und Strahlenkranz: ein Strahl je Restsekunde */ { const R=T*1.35*pu, q=g.createRadialGradient(x,cy,T*0.2,x,cy,R), hu=(now*160)%360; q.addColorStop(0,`hsla(${hu},100%,75%,${on?0.8:0.25})`); q.addColorStop(0.55,`hsla(${(hu+60)%360},100%,65%,${on?0.38:0.1})`); q.addColorStop(1,"rgba(255,255,255,0)"); g.fillStyle=q; g.beginPath(); g.arc(x,cy,R,0,7); g.fill(); }
  for(let i=0;i<9;i++){ const f=clamp(n-i,0,1); if(f<=0) continue; const r0=T*0.98, r1=r0+T*(0.18+0.3*f)*pu, an=now*1.3+i*Math.PI*2/9, z=0.11; g.fillStyle=`hsl(${(i*40+now*160)%360},100%,72%)`; g.beginPath(); g.moveTo(x+Math.cos(an-z)*r0,cy+Math.sin(an-z)*r0); g.lineTo(x+Math.cos(an)*r1,cy+Math.sin(an)*r1); g.lineTo(x+Math.cos(an+z)*r0,cy+Math.sin(an+z)*r0); g.lineTo(x+Math.cos(an)*(r0-T*0.07),cy+Math.sin(an)*(r0-T*0.07)); g.fill(); }
  /* farbiger Rand um die ganze Figur, dann Figur, dann Farbe darüber */ const at=(c,dx,dy)=>g.drawImage(c,x-L0+dx,y-U+dy,w,h); g.save(); if(!on) g.globalAlpha*=0.3; for(let i=0;i<6;i++) at(B,Math.cos(i*Math.PI/3)*T*0.07,Math.sin(i*Math.PI/3)*T*0.07); g.restore(); at(A,0,0); if(on){ g.save(); g.globalAlpha*=0.42+0.1*Math.sin(now*9); at(B,0,0); g.restore(); } }; }
