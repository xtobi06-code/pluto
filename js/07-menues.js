// ---------- Menüs ----------------------------------------------
let uiButtons=[];
let button; /* 29-grafik-neu.js */
function uiTap(x,y){ for(const b of uiButtons){ if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){ uiAct(b); return; } } }
function goFull(){ const d=document.documentElement; try{ if(!document.fullscreenElement&&d.requestFullscreen) d.requestFullscreen({navigationUI:"hide"}).catch(()=>{}); }catch(e){} }

let titleT=0;
let drawTitle; /* 29-grafik-neu.js */
function fmtT(t){ if(t==null) return "–"; const m=Math.floor(t/60), s=t-m*60; return `${m}:${s.toFixed(1).padStart(4,"0")}`; }
function dim(a=0.55){cx.fillStyle=`rgba(12,14,56,${a})`;cx.fillRect(0,0,SW,SH);}
function drawPause(){ dim(); uiButtons=[]; cx.save(); { const w=SH*0.74, h=SH*(MP.inGame&&!(coOn()&&MP.host&&!coAlone())?0.665:0.82), x=SW/2-w/2, y=SH*0.09; cx.fillStyle="#0c1450"; hullPath(cx,x,y+SH*0.014,w,h,SH*0.05); cx.fill(); cx.fillStyle=sL(cx,0,y,0,y+h,"#3556cc","#23389c","#182672"); hullPath(cx,x,y,w,h,SH*0.05); cx.fill(); cx.strokeStyle="rgba(150,180,255,.55)"; cx.lineWidth=SH*0.006; cx.stroke(); } cx.textAlign="center";cx.fillStyle="#fff";cx.font=font(SH*0.1,900);cx.fillText(MP.inGame&&!ptOn()?"Menu":"Pause",SW/2,SH*0.25); const pn=ptPauseNote(); if(pn){ cx.font=font(SH*0.042,800); cx.fillStyle="#cfdcff"; cx.fillText(pn,SW/2,SH*0.325); } cx.restore();
  const bw=SH*0.55,bh=SH*0.12;
  button("Resume",SW/2,SH*0.45,bw,bh,()=>{ if(ptOn()&&!PT.solo) ptPause(false); else paused=false; },true);
  if(MP.inGame){ const cm=coOn()&&MP.host&&!coAlone(); if(cm) button("World map",SW/2,SH*0.6,bw,bh,()=>{ paused=false; mpHostSet({ph:"lobby",back:1}); }); button(cm?"Stop co-op":coOn()?"Leave level":PT.solo?"Quit game":"Leave room",SW/2,SH*(cm?0.75:0.6),bw,bh,()=>{paused=false;mpLeaveRoom(false);}); return; }
  button("Restart",SW/2,SH*0.6,bw,bh,()=>restartLevel());
  if(playOpts.test) button(playOpts.tryOut?"Back to shop":"Back to editor",SW/2,SH*0.75,bw,bh,()=>edResume());
  else if(playOpts.idx>=0) button("World map",SW/2,SH*0.75,bw,bh,()=>{paused=false;goMap();});
  else button(playOpts.custom?"Level list":"Menu",SW/2,SH*0.75,bw,bh,()=>{paused=false; playOpts.custom?showEdList():toMenu();});
}
/* Alle Leben weg: Blende schließt sich um Pluto, er treibt benommen durchs All, die Herzen zerbrechen, dann Auswahl. Danach geht die Blende wieder auf. */
let OVER={t:0,x:0,y:0,n:0}, IRIS=null;
function overStart(){ OVER={t:0,n:0,x:clamp((P.x-cam.x)*TS,SW*0.12,SW*0.88),y:clamp((P.y-0.5-cam.y)*TS,SH*0.2,SH*0.8)}; pointers.clear(); updateMoveFromPointers(); state="over"; uiButtons=[]; }
function overAgain(){ restartLevel(); IRIS={t:0}; }
function irisDraw(x,y,r){ cx.fillStyle="#0a1040"; cx.beginPath(); cx.rect(0,0,SW,SH); if(r>0.5){ cx.moveTo(x+r,y); cx.arc(x,y,r,0,Math.PI*2,true); } cx.fill(); if(r>0.5){ cx.strokeStyle="#ff9a3c"; cx.lineWidth=SH*0.012; cx.beginPath(); cx.arc(x,y,r,0,7); cx.stroke(); } }
function drawIrisIn(dt){ if(!IRIS) return; IRIS.t+=Math.min(dt,0.04); const u=IRIS.t/0.6; if(u>=1){ IRIS=null; return; } irisDraw((P.x-cam.x)*TS,(P.y-0.5-cam.y)*TS,Math.hypot(SW,SH)*u*u); }
function heartHalf(x,y,r,side,k){ cx.save(); cx.translate(x+side*k*r*1.1,y-Math.sin(Math.min(1,k*1.6)*Math.PI)*r*0.7+k*k*r*4.5); cx.rotate(side*k*0.6); cx.globalAlpha*=clamp(1.3-k*1.7,0,1); cx.beginPath(); cx.moveTo(0,-r*1.6); for(const [a,b] of [[0.16,-0.6],[-0.14,-0.15],[0.18,0.3],[0,1.3]]) cx.lineTo(a*r,b*r); cx.lineTo(side*r*2,r*1.3); cx.lineTo(side*r*2,-r*1.6); cx.closePath(); cx.clip(); heartPath(cx,0,0,r,true); cx.restore(); }
function drawOver(dt){ const o=OVER, S=SH, t=o.t+=Math.min(dt,0.05); uiButtons=[]; const at=(k,f)=>{ if(o.n<=k&&t>=f.at){ o.n=k+1; f.s(); } };
  if(t<0.6){ const u=t/0.6; irisDraw(o.x,o.y,Math.hypot(SW,SH)*Math.pow(1-u,2.2)); if(u<0.75) return; cx.globalAlpha=(u-0.75)*4; }
  const q=t-0.45; cx.fillStyle=sL(cx,0,0,0,S,"#0a1040","#1a2268","#3a2a80"); cx.fillRect(0,0,SW,S);
  for(let i=0;i<70;i++){ const z=0.3+hash(i,3)*0.7, x=((hash(i,1)*SW*1.1-q*S*0.03*z)%(SW*1.1)+SW*1.1)%(SW*1.1), y=hash(i,2)*S; cx.fillStyle=`rgba(255,255,255,${(0.25+0.55*z*(0.7+0.3*Math.sin(t*2+i))).toFixed(2)})`; cx.beginPath(); cx.arc(x,y,S*0.0042*z,0,7); cx.fill(); }
  /* ferner Ringplanet */ { const x=SW*0.1-q*S*0.006, y=S*0.86, r=S*0.2; cx.save(); cx.translate(x,y); cx.rotate(-0.3); const ring=(a,b)=>{ cx.strokeStyle="#ffc46a"; cx.lineWidth=r*0.13; cx.beginPath(); cx.ellipse(0,0,r*1.65,r*0.42,0,a,b); cx.stroke(); }; ring(Math.PI,Math.PI*2); cx.fillStyle="#ff9a3c"; cx.beginPath(); cx.arc(0,0,r,0,7); cx.fill(); cx.save(); cx.clip(); cx.fillStyle="#e8722a"; cx.beginPath(); cx.arc(r*0.45,r*0.4,r*1.05,0,7); cx.fill(); cx.restore(); ring(0,Math.PI); cx.restore(); }
  /* Pluto treibt */ const e=1-Math.pow(1-clamp(q/1.5,0,1),3), px=lerp(o.x,SW*0.27,e), py=lerp(o.y,S*0.5,e)+Math.sin(t*1.3)*S*0.02, h=S*(0.2+0.14*e), rot=-0.35+Math.sin(t*0.7)*0.28+(1-e)*-4;
  sHalo(cx,px,py,h*1.1,"140,170,255",0.28); cx.save(); cx.translate(px,py); cx.rotate(rot); hgSkin(curSkin(),0,h*0.45,h,{jet:COSM.jet.cur(),air:true,blink:true}); 
  for(let i=0;i<4;i++){ const a=t*2.6+i*Math.PI/2, bx=Math.cos(a)*h*0.42, by=-h*0.6+Math.sin(a)*h*0.11; cx.globalAlpha=0.65+0.35*Math.sin(a); cx.fillStyle="#ffd84a"; starPath(cx,bx,by,h*0.075*(1+0.25*Math.sin(a)),h*0.034); cx.fill(); } cx.restore(); cx.globalAlpha=1;
  /* Herzen zerbrechen nacheinander */ const cxm=SW*0.66, pop=(a,d=0.4)=>{ const u=clamp((t-a)/d,0,1); return u<=0?0:1+2.7*Math.pow(u-1,3)+1.7*Math.pow(u-1,2); };
  const nH=coOn()?CO_H:3; for(let i=0;i<nH;i++){ const x=cxm+(i-(nH-1)/2)*S*(nH>3?0.125:0.15), y=S*0.2, r=S*0.052, a=0.95+i*0.22, k=(t-a)/0.8; heartPath(cx,x,y,r,false); if(t>a-0.1) at(i,{at:a,s:()=>SFX.crack()}); if(k<0){ const j=t>a-0.2?Math.sin(t*70)*r*0.08:0; heartPath(cx,x+j,y,r,true); } else if(k<1.1){ heartHalf(x,y,r,-1,k); heartHalf(x,y,r,1,k); } }
  { const k=pop(1.5), nm=(L.name||"").trim(); if(k>0){ cx.save(); cx.translate(cxm,S*0.4); cx.scale(k,k); hgText("Out of lives!",0,0,S*0.115,"#ffffff","center",900,SW*0.56); if(nm) hgText(nm,0,S*0.09,S*0.045,"rgba(214,226,255,.8)","center",700,SW*0.5); cx.restore(); } }
  { const u=clamp((t-1.8)/0.35,0,1); if(u>0){ const d=(1-u)*(1-u)*S*0.25, bw=S*0.56, bh=S*0.13; cx.globalAlpha=u; if(coOn()){ coBtns(cxm,S*0.64+d,cxm,S*0.8+d,bw,bh,false); cx.globalAlpha=1; } else button("Try again",cxm,S*0.64+d,bw,bh,()=>overAgain(),true); if(playOpts.idx>=0) button("World map",cxm,S*0.8+d,bw,bh,()=>goMap()); else button(playOpts.custom?"Level list":"Menu",cxm,S*0.8+d,bw,bh,()=>playOpts.custom?showEdList():toMenu()); cx.globalAlpha=1; } } }
/* Abschlussbild: Pluto jubelt links, rechts springen die Sterne nacheinander hinein, Münzen zählen hoch */
/* nächste Belohnung auf dem Star Path: wie weit es noch ist, oder was gerade frei wurde */
function cmpNext(x,y,w,h,k,t){ if(k<=0) return; const S=SH, n=starsTotal()[0], l=pathStops(), got=l.filter(q=>q.n<=n&&q.n>(save.pathSeen||0)).pop(), q=got||l.find(z=>z.n>n); if(!q) return; const nm=q.s?q.s.name:q.c+" coins", cxm=x+w/2, iw=h*1.15; cx.save(); cx.translate(cxm,y+h/2); cx.scale(k,k); cx.translate(-cxm,-y-h/2); cx.fillStyle=got?"rgba(60,190,130,.35)":"rgba(10,18,74,.6)"; hullPath(cx,x,y,w,h,S*0.02); cx.fill(); if(got){ cx.strokeStyle="#8fe8b0"; cx.lineWidth=S*0.005; cx.stroke(); }
  const ix=x+iw*0.62; if(q.s) hgIcon(q.kind,q.s,ix,y+h*0.5,iw,h*0.86,t,{}); else cx.drawImage(SPR.coin[((t*8)|0)%8],ix-h*0.36,y+h*0.14,h*0.72,h*0.72); const tx=x+iw*1.25, tw=w-iw*1.25-S*0.02; if(got) hgText(`Unlocked: ${nm}`,tx,y+h*0.52,S*0.042,"#fff","left",900,tw); else { const num=`${n}/${q.n}`; hgText(`Next: ${nm}`,tx,y+h*0.33,S*0.034,"#fff","left",800,tw*0.68); hgText(num,x+w-S*0.022,y+h*0.33,S*0.034,"#ffc0dc","right",900); icStar(cx,x+w-S*0.022-S*0.019*num.length-S*0.022,y+h*0.31,S*0.016); const by=y+h*0.6, bh=h*0.2, v=clamp((t-1.7)/0.7,0,1)*n/q.n; cx.fillStyle="rgba(120,150,255,.28)"; rr(cx,tx,by,tw,bh,bh/2); cx.fill(); if(v>0){ cx.fillStyle="#ff93c4"; rr(cx,tx,by,Math.max(bh,tw*v),bh,bh/2); cx.fill(); } } cx.restore(); }
function drawComplete(){
  const S=SH, now=performance.now(), F=L.fin||(L.fin={t0:now,n:0}), t=(now-F.t0)/1000, fin=L.name&&(/^8-F/.test(L.name)?"The wormhole is open!":/^14-F/.test(L.name)?"You saved the stars!":""), pop=(a,d=0.42)=>{ const u=clamp((t-a)/d,0,1); return u<=0?0:1+2.7*Math.pow(u-1,3)+1.7*Math.pow(u-1,2); };
  dim(0.5*Math.min(1,t*4)+0.08); uiButtons=[]; const w=Math.min(SW-2*SAFE*DPR-S*0.08,S*1.56), h=S*0.7, x=SW/2-w/2, y=S*0.05, k=pop(0,0.36), lw=w*0.35; cx.save(); cx.translate(SW/2,y+h/2); cx.scale(0.85+0.15*k,0.85+0.15*k); cx.translate(-SW/2,-y-h/2); cx.globalAlpha=Math.min(1,t*6);
  cx.fillStyle="#0c1450"; hullPath(cx,x,y+S*0.014,w,h,S*0.05); cx.fill(); hullPath(cx,x,y,w,h,S*0.05); cx.fillStyle=sL(cx,0,y,0,y+h,"#3556cc","#23389c","#182672"); cx.fill(); cx.save(); cx.clip();
  /* linke Bühne mit Strahlen */ const mx=x+lw*0.52, gy=y+h*0.84; cx.fillStyle=sL(cx,x,0,x+lw,0,"#1a2674","#2a3f9e"); cx.beginPath(); cx.moveTo(x,y); cx.lineTo(x+lw*1.08,y); cx.lineTo(x+lw*0.94,y+h); cx.lineTo(x,y+h); cx.fill(); cx.save(); cx.clip(); for(let i=0;i<10;i++){ const a=i*Math.PI/5+t*0.25; cx.fillStyle="rgba(255,214,120,.13)"; cx.beginPath(); cx.moveTo(mx,gy-h*0.3); cx.lineTo(mx+Math.cos(a)*h,gy-h*0.3+Math.sin(a)*h); cx.lineTo(mx+Math.cos(a+0.3)*h,gy-h*0.3+Math.sin(a+0.3)*h); cx.fill(); } sHalo(cx,mx,gy-h*0.3,h*0.55,"255,214,130",0.45); cx.restore();
  cx.fillStyle="#b8560c"; cx.beginPath(); cx.ellipse(mx,gy+S*0.016,lw*0.36,S*0.034,0,0,7); cx.fill(); cx.fillStyle="#ff9a3c"; cx.beginPath(); cx.ellipse(mx,gy,lw*0.36,S*0.034,0,0,7); cx.fill(); cx.restore();
  cx.strokeStyle="rgba(150,180,255,.55)"; cx.lineWidth=S*0.006; hullPath(cx,x,y,w,h,S*0.05); cx.stroke();
  { const c=(t*1.5)%2, up=c<1&&t<6?Math.sin(c*Math.PI)*S*0.07:0, two=coOn()&&!coAlone()&&coMate(), dx=two?lw*0.17:0; if(two){ const c2=(t*1.5+0.5)%2, u2=c2<1&&t<6?Math.sin(c2*Math.PI)*S*0.07:0; hgSkin(two.pres.sk,mx+dx,gy-u2,Math.min(S*0.28,lw*0.52),{jet:two.pres.jt,air:u2>S*0.012,blink:((t*60+90)|0)%220<6}); } hgSkin(curSkin(),mx-dx,gy-up,two?Math.min(S*0.28,lw*0.52):Math.min(S*0.34,lw*0.62),{jet:COSM.jet.cur(),air:up>S*0.012,blink:((t*60)|0)%200<6}); }
  /* rechte Seite */ const rx=x+lw*1.04, rw=x+w-rx-S*0.04, cxm=rx+rw/2; hgText(fin||"Level complete!",cxm,y+h*0.12,S*0.082,"#ffffff","center",900,rw); { const nm=(L.name||"").trim(); if(nm) hgText(nm,cxm,y+h*0.225,S*0.038,"rgba(214,226,255,.8)","center",700,rw*0.9); }
  const n=L.starTotal, sy=y+h*0.42; for(let i=0;i<n;i++){ const sx=cxm+(i-(n-1)/2)*S*0.185, r=S*0.074*(n===3&&i===1?1.2:1), on=L.stars[i], a=0.45+i*0.32, q=on?pop(a):0, yy=sy-(n===3&&i===1?S*0.016:0); cx.fillStyle="rgba(8,14,60,.55)"; starPath(cx,sx,yy,r*1.12,r*0.6); cx.fill(); cx.strokeStyle="rgba(150,180,255,.4)"; cx.lineWidth=S*0.005; cx.stroke(); if(q>0){ if(F.n<=i&&t>=a){ F.n=i+1; SFX.star(); } const u=clamp((t-a)/0.6,0,1); if(u<1){ sHalo(cx,sx,yy,r*2.4,"255,150,220",0.8*(1-u)); for(let j=0;j<8;j++){ const b=j*Math.PI/4+0.3; cx.fillStyle=`rgba(255,240,190,${(1-u).toFixed(2)})`; cx.beginPath(); cx.arc(sx+Math.cos(b)*r*(0.8+u*1.5),yy+Math.sin(b)*r*(0.8+u*1.5),S*0.008*(1-u*0.5),0,7); cx.fill(); } } icStar(cx,sx,yy,r*q,true); } }
  /* Werte als kleine Schilder */ const cu=clamp((t-0.5-n*0.3)/0.7,0,1), cn=Math.round(L.coins*cu), chips=[["coin",`${cn}/${L.coinsTotal}`,"Coins"],["time",fmtT(L.endT!=null?L.endT:levelTime),L.newBest?"New best!":"Time"]]; if(playOpts.idx>=0) chips.push(["bal",String(balance()-L.coins+cn),"Balance"]); const cw=(rw-S*0.02*(chips.length-1))/chips.length, cy=y+h*0.615, ch=h*0.17;
  chips.forEach(([id,v,lab],i)=>{ const qx=rx+i*(cw+S*0.02); cx.fillStyle="rgba(10,18,74,.6)"; hullPath(cx,qx,cy,cw,ch,S*0.02); cx.fill(); hgText(v,qx+cw/2+(id==="time"?0:S*0.022),cy+ch*0.36,S*0.046,"#ffffff","center",900,cw*0.66); if(id!=="time"){ cx.save(); cx.font=font(S*0.046,900); const tw=Math.min(cx.measureText(v).width,cw*0.66); cx.restore(); cx.drawImage(SPR.coin[0],qx+cw/2-tw/2-S*0.05,cy+ch*0.36-S*0.032,S*0.064,S*0.064); } hgText(lab,qx+cw/2,cy+ch*0.76,S*0.03,L.newBest&&id==="time"?"#8dffb0":"rgba(200,214,255,.8)","center",800,cw*0.9); });
  if(SKIN_NEW.length){ const s=SKINS.find(q=>q.id===SKIN_NEW[0]), by=y+h*0.82, bh=h*0.14, q=pop(1.5), c=RAR[rarity("skin",s)][1]; if(q>0){ cx.save(); cx.translate(cxm,by+bh/2); cx.scale(q,q); cx.translate(-cxm,-by-bh/2); cx.fillStyle=c+"40"; hullPath(cx,rx,by,rw,bh,S*0.02); cx.fill(); cx.strokeStyle=c; cx.lineWidth=S*0.005; cx.stroke(); hgSkin(s.id,rx+S*0.06,by+bh*0.95,bh*1.15,{walk:t*2.2}); hgText(`New skin: ${s.name}`,rx+S*0.125,by+bh*0.52,S*0.042,"#fff","left",900,rw-S*0.16); cx.restore(); } }
  else if(playOpts.idx>=0) cmpNext(rx,y+h*0.82,rw,h*0.14,pop(1.5),t);
  cx.restore();
  const bw=S*0.52, bh=S*0.125, by=S*0.875; if(coOn()){ coBtns(SW/2+bw*0.54,by,SW/2-bw*0.54,by,bw,bh,true); return; } button("Again",SW/2-bw*0.54,by,bw,bh,()=>restartLevel());
  if(playOpts.test) button("Editor",SW/2+bw*0.54,by,bw,bh,()=>edResume(),true);
  else if(playOpts.idx>=0) button("Continue",SW/2+bw*0.54,by,bw,bh,()=>goMap(),true);
  else button(playOpts.custom?"Level list":"Menu",SW/2+bw*0.54,by,bw,bh,()=>playOpts.custom?showEdList():toMenu(),true);
}

// ================================================================
//  LEVEL-EDITOR
// ================================================================
const TOOLS=[
  {c:"x",n:"Eraser"},{c:"#",n:"Ground"},{c:"B",n:"Block"},{c:"?",n:"Item block (coin)"},{c:"P",n:"Item block (shield)"},
  {c:"-",n:"Floating platform"},{c:"^",n:"Spikes"},{c:"v",n:"Ceiling spikes"},{c:"o",n:"Coin"},{c:"*",n:"Star (max. 3)"},{c:"g",n:"Glorp"},
  {c:"K",n:"Item block (Blaster)"},{c:"N",n:"Item block (Supernova)"},{c:"U",n:"Item block (antigrav boots)"},
  {c:"s",n:"Spiky (don’t stomp!)"},{c:"Z",n:"Boss (rocket only after)"},
  {c:"I",n:"Ice (slippery)"},{c:"L",n:"Lava"},{c:"M",n:"Platform ↔\uFE0E"},{c:"V",n:"Platform ↕\uFE0E"},{c:"|",n:"Platform turn marker"},
  {c:"j",n:"Hopper"},{c:"i",n:"Icicle (on ceiling)"},{c:"f",n:"Lava jumper (in lava)"},{c:"u",n:"Drone"},{c:"$",n:"Drill Mole"},{c:"%",n:"Frost Ram"},{c:"&",n:"Lava Toad"},{c:"+",n:"Blinker"},{c:"=",n:"Storm Puff"},{c:"~",n:"Moonling"},{c:"@",n:"Shard Crab"},{c:"!",n:"Night Swooper"},{c:"T",n:"Teleport door (at the edge)"},{c:"C",n:"Checkpoint"},{c:"F",n:"Rocket (goal)"},{c:"S",n:"Start"}];
const ENT_CH=new Set(["o","*","g","j","C","F","S","M","V","s","Z","i","f","u","T","$","%","&","+","=","~","@","!"]);
const CUSTOM_KEY="pluto_custom_v1";
let ED=null;

function toMenu(){ hideUI(); state="title"; paused=false; }
function loadCustom(){ try{ const a=JSON.parse(localStorage.getItem(CUSTOM_KEY)); return Array.isArray(a)?a:[]; }catch(e){ return []; } }
function saveCustom(list){ try{ localStorage.setItem(CUSTOM_KEY,JSON.stringify(list)); return true; }catch(e){ return false; } }
