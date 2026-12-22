// ---------- Hangar: Ausrüsten, Star Path, Boss-Skins, Shop ----------
/* Freigeschaltet wird auf Star Path / Bosses / Shop, angezogen nur unter Equip. */
const PATH_COINS=[[5,30],[15,40],[28,50],[42,60],[60,70],[80,80],[100,80],[110,90],[120,90],[130,100],[140,110],[150,120],[160,130]];
function pathCoins(){ const n=starsTotal()[0]; return PATH_COINS.reduce((s,[k,v])=>s+(n>=k?v:0),0); }
function pathStops(){ const m=starsTotal()[1]; return PATH_COINS.map(([n,c])=>({n,c})).concat(SKINS.filter(s=>s.stars).map(s=>({n:s.stars==="all"?m:s.stars,s}))).sort((a,b)=>a.n-b.n); }
function hangarNews(){ return starsTotal()[0]>(save.pathSeen||0); }
const HG_TABS=[["equip","Equip"],["path","Star Path"],["boss","Bosses"],["shop","Shop"]];
const HG={tab:"equip",slot:"skin",hint:null,hintT:0,shop:"frost",armed:false,shake:0,flash:0,pos:0,from:0,flyT:0,cam:null,drag:null,sx:0,pops:[],bg:null};
function showHangar(tab){ hideUI(); state="hangar"; HG.tab=null; hgTab(tab||(hangarNews()?"path":"equip")); }
function hgTab(t){ if(HG.tab===t) return; HG.tab=t; HG.armed=false; HG.flash=0; HG.hint=null; HG.drag=null; HG.pops=[]; HG.cam=null;
  if(t==="path"){ const n=starsTotal()[0]; HG.from=HG.pos=Math.min(save.pathSeen||0,n); HG.flyT=0; if(n!==(save.pathSeen||0)){ save.pathSeen=n; persist(); } } }
function hgBack(){ if(MP.wardBack){ MP.wardBack=false; showMP(); } else toMenu(); }
function hgDown(x,y,id){ if(HG.drag) return; HG.drag={id,x0:x,y0:y,cam:HG.cam,moved:false}; }
function hgMove(x,y,id){ const d=HG.drag; if(!d||d.id!==id) return; if(Math.abs(x-d.x0)>10*DPR) d.moved=true; if(d.moved&&HG.tab==="path"&&HG.flyT>=1){ if(d.cam==null) d.cam=HG.pos; HG.cam=clamp(d.cam-(x-d.x0)/(SH*0.0475),0,starsTotal()[1]); } }
function hgUp(x,y,id){ const d=HG.drag; if(!d||d.id!==id) return; HG.drag=null; if(!d.moved) uiTap(x,y); }

// ---- Hilfen ----
function hgText(s,x,y,z,c,al="center",w=800,max=0){ cx.save(); cx.font=font(z,w); cx.textAlign=al; cx.textBaseline="middle"; if(max){ const q=cx.measureText(s).width; if(q>max) cx.font=font(z*max/q,w); } cx.fillStyle=c; cx.fillText(s,x,y); const q=cx.measureText(s).width; cx.restore(); return q; }
function hgCard(x,y,w,h,on,r=SH*0.03){ cx.fillStyle=on?"rgba(255,170,80,.28)":"rgba(18,14,50,.62)"; rr(cx,x,y,w,h,r); cx.fill(); cx.lineWidth=(on?3:1.5)*DPR; cx.strokeStyle=on?"#ffb35c":"rgba(255,255,255,.22)"; cx.stroke(); }
function hgSkin(id,x,y,h,o){ const k=h/(1.2*TS); cx.save(); cx.translate(x,y); cx.scale(k,k); if(o&&o.a) cx.globalAlpha=o.a; drawAstronaut(0,0,Object.assign({skin:id,face:1,sqx:1,sqy:1,walk:0,air:false},o)); cx.restore(); }
function hgStar(x,y,r){ starPath(cx,x,y,r,r*0.46); cx.fillStyle="#ff8fda"; cx.fill(); }
function hgPrice(n,x,y,s,col){ cx.save(); cx.font=font(s,900); const w=cx.measureText(String(n)).width+s*1.2; cx.restore(); cx.drawImage(SPR.coin[0],x-w,y-s*0.52,s*1.02,s*1.02); hgText(n,x,y+s*0.03,s,col||"#ffd45a","right",900); return w; }

function drawHangar(dt){ titleT+=dt; const S=SH, m=S*0.04+SAFE*DPR, my=S*0.04+SAFE_T*DPR, bs=Math.min(S*0.11,64*DPR); uiButtons=[]; if(HG.shake>0) HG.shake-=dt; if(HG.flash>0) HG.flash-=dt; if(HG.hintT>0) HG.hintT-=dt;
  if(HG.tab==="equip") hgRoom(); else { ensureBG("krater"); drawBG(titleT*0.6); dim(0.42); }
  uiButtons.push({x:m,y:my,w:bs,h:bs,act:hgBack}); // zuerst, damit Zurück immer gewinnt
  const wallet0=balance(), [sn]=starsTotal(), fs=S*0.048; let rx=SW-m; rx-=hgPrice(wallet0,rx,my+bs/2,fs,"#fff")+S*0.03; rx-=hgText(sn,rx,my+bs/2,fs,"#fff","right",900)+S*0.032; hgStar(rx,my+bs/2,S*0.025); rx-=S*0.05;
  const x0=m+bs+S*0.03, tw=Math.min(S*0.285,(rx-x0)/4), bx=clamp(SW/2-tw*2,x0,Math.max(x0,rx-tw*4)); cx.fillStyle="rgba(10,8,34,.72)"; rr(cx,bx,my,tw*4,bs,bs*0.4); cx.fill();
  HG_TABS.forEach(([id,n],i)=>{ const x=bx+i*tw, on=HG.tab===id; if(on){ const g=cx.createLinearGradient(0,my,0,my+bs); g.addColorStop(0,"#ffb35c"); g.addColorStop(1,"#ff6a3d"); cx.fillStyle=g; rr(cx,x+S*0.008,my+S*0.008,tw-S*0.016,bs-S*0.016,bs*0.34); cx.fill(); } hgText(n,x+tw/2,my+bs/2,S*0.044,on?"#fff":"rgba(230,225,255,.72)","center",900,tw*0.88); uiButtons.push({x,y:my,w:tw,h:bs,act:()=>{ SFX.bump(); hgTab(id); }}); });
  const A={m,top:my+bs+S*0.025,bot:S-S*0.035}; A.h=A.bot-A.top; A.w=SW-2*m;
  if(HG.tab==="equip") hgEquip(A); else if(HG.tab==="path") hgPath(A,dt); else if(HG.tab==="boss") hgBoss(A); else hgShop(A);
  edIconBtn({x:m,y:my,w:bs,h:bs},q=>{cx.beginPath();cx.moveTo(q*0.12,-q*0.2);cx.lineTo(-q*0.12,0);cx.lineTo(q*0.12,q*0.2);cx.stroke();}); }

// ---- Equip: Pluto steht auf der Plattform, rechts die Auswahl zum angetippten Teil ----
function hgRoom(){ const key=SW+"x"+SH; if(!HG.bg||HG.bg.key!==key){ const c=document.createElement("canvas"); c.width=SW; c.height=SH; const g=c.getContext("2d"), S=SH, fy=S*0.8; let q=g.createLinearGradient(0,0,0,fy); q.addColorStop(0,"#1d1747"); q.addColorStop(1,"#40327c"); g.fillStyle=q; g.fillRect(0,0,SW,fy);
    /* Tor zum All */ const wx=SW*0.29, ww=S*0.98*hgZ(), wy=S*0.17; g.save(); rr(g,wx-ww/2,wy,ww,fy-wy+S*0.1,S*0.16); g.clip(); q=g.createLinearGradient(0,wy,0,fy); q.addColorStop(0,"#070616"); q.addColorStop(1,"#1a1140"); g.fillStyle=q; g.fillRect(wx-ww/2,wy,ww,fy); for(let i=0;i<90;i++){ g.fillStyle=`rgba(255,255,255,${(0.25+hash(i,5)*0.6).toFixed(2)})`; g.beginPath(); g.arc(wx+(hash(i,1)-0.5)*ww,wy+hash(i,2)*(fy-wy),S*(0.0012+hash(i,3)*0.0025),0,7); g.fill(); }
    q=g.createRadialGradient(wx+ww*0.24,wy+S*0.12,0,wx+ww*0.28,wy+S*0.17,S*0.14); q.addColorStop(0,"#e8c6a8"); q.addColorStop(1,"#7a5668"); g.fillStyle=q; g.beginPath(); g.arc(wx+ww*0.28,wy+S*0.17,S*0.105,0,7); g.fill(); g.restore();
    g.strokeStyle="#6a5ab4"; g.lineWidth=S*0.022; rr(g,wx-ww/2,wy,ww,fy-wy+S*0.1,S*0.16); g.stroke(); g.strokeStyle="rgba(143,233,255,.35)"; g.lineWidth=S*0.005; g.stroke();
    /* Wandplatten und Boden */ g.strokeStyle="rgba(255,255,255,.05)"; g.lineWidth=S*0.006; for(let x=wx+ww/2+S*0.12;x<SW;x+=S*0.26){ g.beginPath(); g.moveTo(x,0); g.lineTo(x,fy); g.stroke(); }
    q=g.createLinearGradient(0,fy,0,S); q.addColorStop(0,"#584a94"); q.addColorStop(1,"#2a2158"); g.fillStyle=q; g.fillRect(0,fy,SW,S-fy); g.fillStyle="rgba(255,255,255,.14)"; g.fillRect(0,fy,SW,S*0.006); g.strokeStyle="rgba(255,255,255,.06)"; for(let i=-9;i<12;i++){ g.beginPath(); g.moveTo(wx+i*S*0.2,fy); g.lineTo(wx+i*S*0.36,S); g.stroke(); }
    HG.bg={key,c,wx,fy}; } cx.drawImage(HG.bg.c,0,0); }
const hgZ=()=>Math.min(1,SW/SH/1.85); /* Bühne auf schmaleren Bildschirmen (iPad) kleiner */
function hgEquip(A){ const S=SH*hgZ(), wx=Math.max(HG.bg.wx,A.m+S*0.46), fy=SH*0.875, t=titleT, cs=curSkin(), cb=curBlaster(), pop=Math.max(0,HG.flash)*0.1;
  /* geparkte Rakete */ { const k=S*0.42/(2.7*TS), lv=L; L=null; cx.save(); cx.translate(wx-S*0.33,SH*0.835); cx.scale(k,k); const mg=MP.inGame; MP.inGame=false; drawRocket({fly:0},0,0); MP.inGame=mg; cx.restore(); L=lv; }
  /* Plattform */ cx.fillStyle="#2b2160"; cx.beginPath(); cx.ellipse(wx,fy+S*0.03,S*0.25,S*0.055,0,0,7); cx.fill(); cx.fillStyle="#7565c4"; cx.beginPath(); cx.ellipse(wx,fy,S*0.25,S*0.055,0,0,7); cx.fill(); cx.strokeStyle=`rgba(143,233,255,${0.55+0.25*Math.sin(t*2.5)})`; cx.lineWidth=S*0.008; cx.beginPath(); cx.ellipse(wx,fy,S*0.215,S*0.044,0,0,7); cx.stroke();
  { const g=cx.createLinearGradient(0,fy,0,fy-S*0.575); g.addColorStop(0,"rgba(143,233,255,.2)"); g.addColorStop(1,"rgba(143,233,255,0)"); cx.fillStyle=g; cx.beginPath(); cx.moveTo(wx-S*0.215,fy); cx.lineTo(wx-S*0.27,fy-S*0.575); cx.lineTo(wx+S*0.27,fy-S*0.575); cx.lineTo(wx+S*0.215,fy); cx.fill(); }
  const h=S*0.5*(1+pop*0.4); hgSkin(cs,wx-S*0.03,fy,h,{blaster:true,gun:cb,blink:((t*60)|0)%200<6}); const tip=GUN_TIP||[wx+S*0.3,fy-S*0.2];
  /* antippbare Teile */ const lab=(slot,txt,x,y)=>{ const on=HG.slot===slot; cx.save(); cx.font=font(S*0.038,900); const w=cx.measureText(txt).width+S*0.05; cx.restore(); const bx=x-w/2, by=y-S*0.034; if(on){ const g=cx.createLinearGradient(0,by,0,by+S*0.068); g.addColorStop(0,"#ffb35c"); g.addColorStop(1,"#ff6a3d"); cx.fillStyle=g; } else cx.fillStyle="rgba(20,16,58,.85)"; rr(cx,bx,by,w,S*0.068,S*0.034); cx.fill(); cx.lineWidth=1.5*DPR; cx.strokeStyle="rgba(255,255,255,.35)"; cx.stroke(); hgText(txt,x,y+S*0.002,S*0.038,"#fff","center",900); return {x:bx-S*0.02,y:by-S*0.02,w:w+S*0.04,h:S*0.108}; };
  const set=s=>()=>{ HG.slot=s; HG.hint=null; SFX.bump(); };
  const b1=lab("skin","Skin",wx-S*0.03,fy-S*0.575), b2=lab("blaster","Blaster",Math.max(tip[0],wx+S*0.18),tip[1]-S*0.13);
  uiButtons.push({...b2,act:set("blaster")},{...b1,act:set("skin")},{x:tip[0]-S*0.17,y:tip[1]-S*0.075,w:S*0.21,h:S*0.17,act:set("blaster")},{x:wx-S*0.18,y:fy-S*0.54,w:S*0.3,h:S*0.56,act:set("skin")});
  /* Auswahl */ const px=Math.max(wx+S*0.44,A.m+A.w*0.5), pw=SW-A.m-px, gp=S*0.016, sk=HG.slot==="skin", list=sk?SKINS:BLASTERS, cols=sk?4:3, rows=Math.ceil(list.length/cols), pad=S*0.02; cx.fillStyle="rgba(10,8,34,.66)"; rr(cx,px,A.top,pw,A.h,S*0.035); cx.fill();
  const cw=(pw-2*pad-(cols-1)*gp)/cols, ch=Math.min((A.h-2*pad-(rows-1)*gp)/rows,cw*1.15), y0=A.top+(A.h-(rows*ch+(rows-1)*gp))/2;
  list.forEach((s,i)=>{ const x=px+pad+(i%cols)*(cw+gp), y=y0+((i/cols)|0)*(ch+gp), own=sk?skinUnlocked(s):blasterOwned(s.id), on=(sk?cs:cb)===s.id; hgCard(x,y,cw,ch,on,S*0.022); if(HG.hint===s.id&&HG.hintT>0){ cx.lineWidth=4*DPR; cx.strokeStyle=`rgba(143,233,255,${0.5+0.5*Math.sin(t*10)})`; cx.stroke(); }
    if(sk) hgSkin(s.id,x+cw/2,y+ch*0.76,ch*0.6,{a:own?1:0.3,walk:on?t*2.2:0,blink:((t*60+i*37)|0)%200<6}); else { const k=Math.min(ch*0.25,cw*0.23); cx.save(); if(!own) cx.globalAlpha=0.35; cx.translate(x+cw*0.5,y+ch*0.42); cx.scale(k,k); s.gun(cx,false,t); cx.restore(); }
    const z=Math.min(ch*0.13,cw*0.13); if(own) hgText(s.name,x+cw/2,y+ch*0.885,z,"#fff","center",800,cw*0.92);
    else if(s.fort) hgText("Beat "+s.fort,x+cw/2,y+ch*0.885,z,"#ffdcb4","center",800,cw*0.92); else if(s.price||s.coins){ const w=hgPrice(s.price||s.coins,-9999,0,z*1.1); hgPrice(s.price||s.coins,x+cw/2+w/2,y+ch*0.885,z*1.1); }
    else { const n=s.stars==="all"?starsTotal()[1]:s.stars; hgStar(x+cw/2-z*0.95,y+ch*0.88,z*0.58); hgText(n,x+cw/2-z*0.1,y+ch*0.885,z*1.1,"#fff","left",900); }
    if(!own) hgText("🔒",x+cw-z*0.95,y+z*1.05,z*1.05,"#fff"); else if(on) hgText("✓",x+cw-z*0.95,y+z*1.05,z*1.4,"#6fe08a","center",900);
    uiButtons.push({x,y,w:cw,h:ch,act:()=>{ if(own){ if(!on){ if(sk) save.skin=s.id; else save.blaster=s.id; persist(); SFX.coin(); HG.flash=0.5; } return; } SFX.bump(); if(s.fort) hgTab("boss"); else if(s.price||s.coins){ hgTab("shop"); HG.shop=sk?"skin-"+s.id:s.id; } else { hgTab("path"); HG.flyT=1; HG.pos=HG.from=starsTotal()[0]; HG.cam=s.stars==="all"?starsTotal()[1]:s.stars; } }}); }); }
function hgGoEquip(slot,id){ SFX.bump(); hgTab("equip"); HG.slot=slot; HG.hint=id; HG.hintT=3; }

// ---- Star Path ----
const HG_PLANET=[["#ffd9a0","#c8743a"],["#a8e8ff","#3a7ac8"],["#ffb0c8","#b03a78"],["#c8f0a0","#4a9a4a"],["#d8c0ff","#6a4ac0"],["#fff0b0","#d09a2a"]];
function hgPath(A,dt){ const S=SH, [n,max]=starsTotal(), t=titleT, U=S*0.0475, stops=pathStops();
  if(HG.flyT<1){ const d=n-HG.from; HG.flyT=d<=0?1:Math.min(1,HG.flyT+dt/clamp(0.8+d*0.09,1,4)); const e=HG.flyT, k=e*e*(3-2*e), old=HG.pos; HG.pos=HG.from+d*k; for(const s of stops) if(old<s.n&&HG.pos>=s.n-0.001){ HG.pops.push({n:s.n,t:0,x:s.s?"New skin!":"+"+s.c}); s.s?SFX.star():SFX.coin(); } }
  const want=HG.cam==null?HG.pos:HG.cam; HG.sx=HG.sx==null||Math.abs(HG.sx-want)>40?want:HG.sx+(want-HG.sx)*Math.min(1,dt*9);
  const cam=HG.sx, X=s=>SW*0.42+(s-cam)*U, Y=s=>A.top+A.h*0.64+Math.sin(s*0.21)*S*0.07+Math.sin(s*0.083+1)*S*0.02, a=Math.max(0,cam-SW*0.46/U), b=Math.min(max,cam+SW*0.64/U);
  /* Flugbahn aus Sternenstaub statt Straße */ const done=Math.min(b,HG.pos);
  if(done>a){ cx.save(); cx.lineCap=cx.lineJoin="round"; for(const [w,al] of [[0.05,0.07],[0.026,0.14],[0.007,0.6]]){ cx.beginPath(); for(let s=a;s<=done+0.01;s+=0.5) cx.lineTo(X(s),Y(s)); cx.strokeStyle=`rgba(255,216,120,${al})`; cx.lineWidth=S*w; cx.stroke(); } cx.restore(); }
  for(let i=Math.floor(a*4);i<=b*4;i++){ const s=i/4, on=s<=HG.pos; if(!on&&i%2) continue; const j=(hash(i,3)-0.5)*S*(on?0.05:0.014), tw=0.5+0.5*Math.sin(t*2.6+i*1.9), x=X(s)+(hash(i,8)-0.5)*U*0.3, y=Y(s)+j; if(on){ cx.fillStyle=`rgba(255,${(225+hash(i,4)*30)|0},${(150+hash(i,5)*100)|0},${(0.3+0.65*tw).toFixed(2)})`; if(i%7===0){ starPath(cx,x,y,S*0.011*(0.6+tw*0.6),S*0.0035,4,0); cx.fill(); continue; } } else cx.fillStyle="rgba(190,180,240,.38)"; cx.beginPath(); cx.arc(x,y,S*(on?0.0022+hash(i,6)*0.003:0.0034),0,7); cx.fill(); }
  /* Stationen als kleine Planeten */ stops.forEach((q,i)=>{ const x=X(q.n), y=Y(q.n); if(x<-S*0.25||x>SW+S*0.25) return; const got=HG.pos>=q.n-0.001, r=S*(q.s?0.042:0.027), c=HG_PLANET[i%HG_PLANET.length], g=cx.createRadialGradient(x-r*0.4,y-r*0.45,0,x,y,r*1.1); g.addColorStop(0,got?c[0]:"#7a70a8"); g.addColorStop(1,got?c[1]:"#352c60");
    if(got){ const h=cx.createRadialGradient(x,y,r*0.6,x,y,r*2.2); h.addColorStop(0,"rgba(255,214,120,.38)"); h.addColorStop(1,"rgba(255,214,120,0)"); cx.fillStyle=h; cx.beginPath(); cx.arc(x,y,r*2.2,0,7); cx.fill(); } cx.fillStyle=g; cx.beginPath(); cx.arc(x,y,r,0,7); cx.fill(); cx.fillStyle="rgba(0,0,0,.14)"; for(const [u,v,w] of [[0.35,-0.3,0.2],[-0.35,0.3,0.26],[0.3,0.42,0.14]]){ cx.beginPath(); cx.arc(x+u*r,y+v*r,w*r,0,7); cx.fill(); }
    const ly=y+r+S*0.036; hgStar(x-S*0.024,ly,S*0.017); hgText(q.n,x,ly+S*0.002,S*0.034,got?"#ffe9a8":"#fff","left",900);
    if(q.s){ const w=S*0.23, h=S*0.27, yy=y-r-S*0.022-h; hgCard(x-w/2,yy,w,h,got); hgSkin(q.s.id,x,yy+h*0.77,h*0.62,{a:got?1:0.35}); hgText(q.s.name,x,yy+h*0.89,S*0.033,"#fff","center",900,w*0.9); hgText(got?"✓":"🔒",x+w*0.37,yy+h*0.12,S*(got?0.042:0.032),got?"#6fe08a":"#fff","center",900); uiButtons.push({x:x-w/2,y:yy,w,h:h+r*2,act:()=>{ if(skinUnlocked(q.s)) hgGoEquip("skin",q.s.id); else SFX.bump(); }}); }
    else { const yy=y-r-S*0.036; cx.save(); if(got) cx.globalAlpha=0.6; const w=hgPrice("+"+q.c,-9999,0,S*0.038); hgPrice("+"+q.c,x+w/2,yy,S*0.038); cx.restore(); } });
  hgShip(X(HG.pos),Y(HG.pos)-S*0.004+Math.sin(t*2.2)*S*0.004,Math.atan2(Y(HG.pos+1)-Y(HG.pos-1),2*U),S*0.052,HG.flyT<1);
  for(const p of HG.pops) p.t+=dt; HG.pops=HG.pops.filter(p=>p.t<1.5); for(const p of HG.pops){ cx.save(); cx.globalAlpha=clamp((1.5-p.t)*2,0,1); hgText(p.x,X(p.n),Y(p.n)-S*0.17-p.t*S*0.08,S*0.055,"#ffe27a","center",900); cx.restore(); }
  const nx=stops.filter(q=>q.n>n), c=nx.find(q=>!q.s), s=nx.find(q=>q.s), left=q=>`${q.n-n} star${q.n-n===1?"":"s"}`; const msg=!nx.length?"All stars collected – legendary!":[s&&[s.n,`${s.s.name} in ${left(s)}`],c&&[c.n,`+${c.c} coins in ${left(c)}`]].filter(Boolean).sort((p,q)=>p[0]-q[0]).map(q=>q[1]).join("  ·  ");
  cx.save(); cx.font=font(S*0.037,800); const w=cx.measureText(msg).width+S*0.08; cx.restore(); cx.fillStyle="rgba(10,8,34,.72)"; rr(cx,SW/2-w/2,A.bot-S*0.07,w,S*0.07,S*0.035); cx.fill(); hgText(msg,SW/2,A.bot-S*0.034,S*0.037,"#ffe9a8");
  if(HG.cam!=null&&Math.abs(HG.cam-n)>12) { const bs=S*0.1, d=HG.cam>n?-1:1, bx=d<0?A.m:SW-A.m-bs, by=A.bot-bs; edIconBtn({x:bx,y:by,w:bs,h:bs},q=>{cx.beginPath();cx.moveTo(-d*q*0.12,-q*0.2);cx.lineTo(d*q*0.12,0);cx.lineTo(-d*q*0.12,q*0.2);cx.stroke();}); uiButtons.push({x:bx,y:by,w:bs,h:bs,act:()=>{ HG.cam=null; SFX.bump(); }}); } }
function hgShip(x,y,rot,R,fly){ const fl=1+(fly?0.5:0)+Math.sin(titleT*30)*0.08; cx.save(); cx.translate(x-R*1.6,y); cx.rotate(rot);
  const f=cx.createLinearGradient(-R*(1.5+2.1*fl),0,-R*1.5,0); f.addColorStop(0,"rgba(255,90,40,0)"); f.addColorStop(0.6,"#ff8a3d"); f.addColorStop(1,"#fff2b0"); cx.fillStyle=f; cx.beginPath(); cx.moveTo(-R*1.45,-R*0.42); cx.quadraticCurveTo(-R*2.5,-R*0.5,-R*(1.5+2.1*fl),0); cx.quadraticCurveTo(-R*2.5,R*0.5,-R*1.45,R*0.42); cx.fill();
  cx.save(); cx.beginPath(); cx.rect(-R*2.2,-R*4,R*4.4,R*3.7); cx.clip(); hgSkin(curSkin(),-R*0.1,R*1.1,R*2.75); cx.restore();
  cx.fillStyle="#ff5d73"; for(const q of [-1,1]){ cx.beginPath(); cx.moveTo(-R*0.7,q*R*0.4); cx.lineTo(-R*1.9,q*R*1.12); cx.lineTo(-R*1.4,q*R*0.2); cx.fill(); }
  const g=cx.createLinearGradient(0,-R*0.7,0,R*0.8); g.addColorStop(0,"#ffffff"); g.addColorStop(1,"#b9c2e4"); cx.fillStyle=g; cx.beginPath(); cx.moveTo(-R*1.5,-R*0.45); cx.quadraticCurveTo(0,-R*0.75,R*1.1,-R*0.5); cx.quadraticCurveTo(R*1.8,-R*0.2,R*2.1,0.08*R); cx.quadraticCurveTo(R*1.6,R*0.6,R*0.6,R*0.75); cx.quadraticCurveTo(-R*0.6,R*0.85,-R*1.5,R*0.45); cx.closePath(); cx.fill();
  cx.save(); cx.clip(); cx.fillStyle="#ff5d73"; cx.fillRect(R*1.15,-R,R*2,R*2); cx.restore(); cx.fillStyle="#5fd2ff"; for(const q of [-0.7,0,0.7]){ cx.beginPath(); cx.arc(q*R,R*0.14,R*0.17,0,7); cx.fill(); } cx.restore(); }

// ---- Bosses ----
function hgBoss(A){ const S=SH, F=SKINS.filter(s=>s.fort), gp=S*0.022, w=(A.w-gp*3)/4, h=(A.h-gp)/2, cs=curSkin();
  F.forEach((s,i)=>{ const x=A.m+(i%4)*(w+gp), y=A.top+((i/4)|0)*(h+gp), got=skinUnlocked(s), on=cs===s.id; hgCard(x,y,w,h,on,S*0.035); const px=x+w*0.28; cx.fillStyle=got?"#c98f2e":"#3b3170"; rr(cx,px-w*0.17,y+h*0.8,w*0.34,h*0.1,h*0.03); cx.fill(); cx.fillStyle=got?"#ffd45a":"#564a96"; rr(cx,px-w*0.14,y+h*0.74,w*0.28,h*0.07,h*0.02); cx.fill();
    hgSkin(s.id,px,y+h*0.74,Math.min(h*0.54,w*0.55),{a:got?1:0.38,blink:((titleT*60+i*37)|0)%200<6}); const tx=x+w*0.52, mw=w*0.45; hgText("World "+(i+1),tx,y+h*0.3,S*0.034,"rgba(230,225,255,.65)","left",700,mw); hgText(s.name,tx,y+h*0.45,S*0.04,"#fff","left",900,mw); hgText(got?(on?"Equipped ✓":"Unlocked"):"🔒 Beat "+s.fort,tx,y+h*0.62,S*0.034,got?"#6fe08a":"#ffdcb4","left",800,mw);
    uiButtons.push({x,y,w,h,act:()=>{ if(got) hgGoEquip("skin",s.id); else SFX.bump(); }}); }); }

// ---- Shop ----
function hgShopItems(){ return BLASTERS.filter(b=>b.price).map(b=>({key:b.id,slot:"blaster",id:b.id,name:b.name,price:b.price,b})).concat(SKINS.filter(s=>s.coins).map(s=>({key:"skin-"+s.id,slot:"skin",id:s.id,name:s.name,price:s.coins,s}))); }
function hgOwned(it){ return DEV||!!(save.shop&&save.shop[it.key]!=null); }
function hgBuy(it){ if((save.shop&&save.shop[it.key]!=null)||balance()<it.price) return false; wallet(); save.shop=Object.assign({},save.shop,{[it.key]:it.price}); persist(); return true; }
function hgShop(A){ const S=SH, t=titleT, items=hgShopItems(), gp=S*0.02, cols=Math.max(3,Math.ceil(items.length/3)), rows=Math.ceil(items.length/cols), gw=Math.min(A.w*0.58,S*1.25), cw=(gw-gp*(cols-1))/cols, ch=(A.h-gp*(rows-1))/rows, pw=Math.min(A.w-gw-gp*1.5,S*0.85), ox=(SW-(gw+gp*1.5+pw))/2, it=items.find(i=>i.key===HG.shop)||items[0];
  items.forEach((q,i)=>{ const x=ox+(i%cols)*(cw+gp), y=A.top+((i/cols)|0)*(ch+gp), own=hgOwned(q); hgCard(x,y,cw,ch,q===it); if(q.b){ const k=Math.min(ch*0.27,cw*0.24); cx.save(); cx.translate(x+cw*0.5,y+ch*0.46); cx.scale(k,k); q.b.gun(cx,false,t); cx.restore(); } else hgSkin(q.id,x+cw/2,y+ch*0.76,ch*0.58);
    hgText(q.name,x+cw/2,y+ch*0.88,Math.min(ch*0.13,cw*0.1),"#fff","center",800,cw*0.92); if(own) hgText("✓",x+cw-ch*0.13,y+ch*0.15,ch*0.17,"#6fe08a","center",900); else hgPrice(q.price,x+cw-ch*0.08,y+ch*0.14,ch*0.13); uiButtons.push({x,y,w:cw,h:ch,act:()=>{ HG.shop=q.key; HG.armed=false; HG.flash=0; SFX.bump(); }}); });
  /* Vorschau: Pluto schießt, abwechselnd normal und Mega */ const px=ox+gw+gp*1.5, H=A.h, ty=v=>A.top+H*v, mega=!!it.b&&Math.floor(t/2.4)%2===1; cx.save(); cx.fillStyle="rgba(18,14,50,.62)"; rr(cx,px,A.top,pw,H,S*0.04); cx.fill(); cx.clip(); hgText(it.name,px+pw/2,ty(0.09),Math.min(H*0.085,pw*0.1),"#fff","center",900); if(it.b) hgText(mega?"with Mega-Blaster":"Normal",px+pw/2,ty(0.175),H*0.05,mega?"#ff9ae8":"rgba(230,225,255,.7)","center",700);
  const h=Math.min(H*0.36,pw*0.42), T=h/1.2, gx=px+pw*(it.b?0.27:0.5), gy=ty(0.68); hgSkin(it.b?curSkin():it.id,gx,gy,h,{blaster:!!it.b,mega,gun:it.id,walk:it.b?0:t*2.2,blink:((t*60)|0)%200<6});
  if(it.b){ const tip=GUN_TIP||[gx+T*0.7,gy-T*0.53], x0=tip[0]+T*0.12, len=px+pw+T*0.3-x0, sp=T*1.35; for(let d=(t*T*3.2)%sp;d<len;d+=sp) for(const v of mega?[-0.23,0,0.23]:[0]){ cx.save(); cx.translate(x0+d,tip[1]+d*v+Math.sign(v)*T*0.3); if(v) cx.rotate(Math.atan(v)); cx.scale(T*0.17,T*0.17); cx.globalAlpha=Math.min(1,d/(T*0.2)); it.b.shot(cx,mega,t); cx.restore(); } } cx.restore();
  const own=hgOwned(it), can=balance()>=it.price, bx=px+pw/2+(HG.shake>0?Math.sin(HG.shake*60)*S*0.01:0), bw=pw*0.86, bh=Math.min(H*0.15,S*0.12), by=ty(0.88), worn=(it.slot==="skin"?curSkin():curBlaster())===it.id;
  if(own&&worn) hgText("Equipped ✓",px+pw/2,by,bh*0.42,"#6fe08a","center",900); else if(own) button(HG.flash>0?"Bought! Go equip":"Equip in Hangar",bx,by,bw,bh,()=>hgGoEquip(it.slot,it.id),HG.flash>0);
  else button(!can?`${it.price-balance()} coins missing`:HG.armed?"Tap again to buy":`Buy for ${it.price}`,bx,by,bw,bh,()=>{ if(!can){ HG.shake=0.35; SFX.bump(); } else if(!HG.armed){ HG.armed=true; SFX.bump(); } else { HG.armed=false; if(hgBuy(it)){ HG.flash=4; SFX.power(); } } },can); }
