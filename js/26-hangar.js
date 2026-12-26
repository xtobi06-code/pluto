// ---------- Hangar: Ausrüsten, Star Path, Boss-Skins, Shop ----------
/* Freigeschaltet wird auf Star Path / Bosses / Shop, angezogen nur unter Equip. */
const PATH_COINS=[[5,30],[18,40],[43,50],[80,60],[120,70],[135,80],[160,90]];
function pathCoins(){ const n=starsTotal()[0]; return PATH_COINS.reduce((s,[k,v])=>s+(n>=k?v:0),0); }
let PATH_STOPS=null; function pathStops(){ if(PATH_STOPS) return PATH_STOPS; const m=starsTotal()[1], out=PATH_COINS.map(([n,c])=>({n,c})); for(const k in COSM) for(const s of COSM[k].list()) if(s.stars) out.push({n:s.stars==="all"?m:s.stars,s,kind:k}); return PATH_STOPS=out.sort((a,b)=>a.n-b.n); }
function hangarNews(){ return starsTotal()[0]>(save.pathSeen||0); }
const HG_TABS=[["equip","Equip"],["path","Star Path"],["boss","Bosses"],["shop","Shop"]];
const HG={tab:"equip",slot:"skin",hint:null,hintT:0,cat:"skin",shop:{},ly:0,lv:0,lk:null,lh:null,list:null,dt:0,armed:false,shake:0,flash:0,pos:0,from:0,flyT:0,cam:null,drag:null,vel:0,goto:null,sx:0,pops:[],bg:null};
function showHangar(tab){ hideUI(); state="hangar"; HG.tab=null; HG.ret=[]; hgTab(tab||(hangarNews()?"path":"equip")); }
function hgTab(t){ if(HG.tab===t) return; HG.tab=t; HG.armed=false; HG.flash=0; HG.hint=null; HG.drag=null; HG.pops=[]; HG.cam=null; HG.vel=0; HG.goto=null;
  if(t==="path"){ const n=starsTotal()[0]; HG.from=HG.pos=HG.sx=Math.min(save.pathSeen||0,n); HG.flyT=0; if(n!==(save.pathSeen||0)){ save.pathSeen=n; persist(); } } }
/* Von einer Karte in einen anderen Reiter gesprungen: Zurück führt erst wieder dorthin (gleiche Stelle), dann aus dem Hangar */
function hgJump(){ (HG.ret||(HG.ret=[])).push({tab:HG.tab,slot:HG.slot,lk:HG.lk,ly:HG.ly,cam:HG.cam}); if(HG.ret.length>4) HG.ret.shift(); }
function hgBack(){ const q=HG.ret&&HG.ret.pop(); if(q){ hgTab(q.tab); HG.slot=q.slot; HG.lk=q.lk; HG.ly=q.ly; HG.lv=0; if(q.tab==="path"){ HG.flyT=1; HG.pos=HG.from=starsTotal()[0]; if(q.cam!=null) HG.cam=HG.sx=q.cam; } return; } if(MP.wardBack){ MP.wardBack=false; if(PT.hb){ PT.hb=0; const m=PT.mode; showParty(); PT.mode=m; } else showMP(); } else toMenu(); }
function hgDown(x,y,id){ if(HG.drag) return; const L0=HG.list; if(L0&&L0.max>0&&x>=L0.x&&x<=L0.x+L0.w&&y>=L0.y&&y<=L0.y+L0.h){ HG.drag={id,v0:true,x0:x,y0:y,sy:HG.ly,ly:y,lt:performance.now(),v:0,moved:false,caught:Math.abs(HG.lv)>SH*0.15}; HG.lv=0; return; } HG.drag={id,x0:x,y0:y,cam:HG.cam==null?HG.sx:HG.cam,lx:x,lt:performance.now(),v:0,moved:false,caught:Math.abs(HG.vel||0)>4}; HG.vel=0; if(HG.tab==="path"&&HG.flyT>=1) HG.cam=HG.drag.cam=HG.sx; }
function hgMove(x,y,id){ const d=HG.drag; if(!d||d.id!==id) return; const now=performance.now(), U=SH*0.0475; if(d.v0){ if(!d.moved&&Math.abs(y-d.y0)>8*DPR){ d.moved=true; d.y0=y; d.ly=y; d.lt=now; } if(!d.moved) return; const m=HG.list?HG.list.max:0, q=SH*0.35; let c=d.sy-(y-d.y0); if(c<0) c=-q*(1-Math.exp(c/(q*2))); else if(c>m) c=m+q*(1-Math.exp((m-c)/(q*2))); const dt=Math.max(1,now-d.lt)/1000; d.v+=(-(y-d.ly)/dt-d.v)*Math.min(1,dt*28); d.ly=y; d.lt=now; HG.ly=c; return; } if(!d.moved&&Math.abs(x-d.x0)>8*DPR){ d.moved=true; d.x0=x; d.lx=x; d.lt=now; } if(!d.moved||HG.tab!=="path"||HG.flyT<1) return;
  const max=starsTotal()[1]; let c=d.cam-(x-d.x0)/U; if(c<0) c=-12*(1-Math.exp(c/24)); else if(c>max) c=max+12*(1-Math.exp((max-c)/24)); /* am Rand gibt der Pfad gummiartig nach */ const dt=Math.max(1,now-d.lt)/1000, v=-(x-d.lx)/U/dt; d.v+=(v-d.v)*Math.min(1,dt*28); d.lx=x; d.lt=now; HG.cam=HG.sx=c; }
function hgUp(x,y,id){ const d=HG.drag; if(!d||d.id!==id) return; HG.drag=null; if(d.v0){ if(d.moved) HG.lv=performance.now()-d.lt>90?0:clamp(d.v,-SH*7,SH*7); else if(!d.caught) uiTap(x,y); return; } if(d.moved){ HG.vel=performance.now()-d.lt>90?0:clamp(d.v,-160,160); return; } if(!d.caught) uiTap(x,y); }

/* scrollbare Liste: fn(oben) zeichnet und legt Knöpfe an; Knöpfe werden auf den sichtbaren Bereich gekürzt */
function hgList(key,x,y,w,h,total,dt,fn){ if(HG.lk!==key){ HG.lk=key; HG.ly=0; HG.lv=0; HG.seek=true; } const max=Math.max(0,total-h); HG.list={x,y,w,h,max}; if(!(HG.drag&&HG.drag.v0)){ if(HG.lv){ HG.ly+=HG.lv*dt; HG.lv*=Math.exp(-dt*3); if(Math.abs(HG.lv)<SH*0.02) HG.lv=0; } const e=clamp(HG.ly,0,max); if(e!==HG.ly){ HG.lv*=Math.exp(-dt*14); HG.ly+=(e-HG.ly)*(1-Math.exp(-dt*12)); if(Math.abs(e-HG.ly)<0.5) HG.ly=e; } }
  const n0=uiButtons.length; cx.save(); cx.beginPath(); cx.rect(x,y,w,h); cx.clip(); fn(y-HG.ly); cx.restore(); uiButtons=uiButtons.filter((b,i)=>{ if(i<n0) return true; const y0=Math.max(b.y,y), y1=Math.min(b.y+b.h,y+h); b.y=y0; b.h=y1-y0; return b.h>SH*0.02; });
  if(max>0){ const bh=h*h/total, by=y+clamp(HG.ly/max,0,1)*(h-bh); cx.fillStyle="rgba(255,255,255,.1)"; rr(cx,x+w-SH*0.008,y,SH*0.008,h,SH*0.004); cx.fill(); cx.fillStyle="rgba(255,205,150,.75)"; rr(cx,x+w-SH*0.008,by,SH*0.008,bh,SH*0.004); cx.fill(); } }

// ---- Seltenheit: gilt für alles im Hangar; was hier fehlt, ist Common ----
const RAR=[["Common","#a9bbe8"],["Rare","#4fb4ff"],["Epic","#c77dff"],["Legendary","#ffc23d"]];
const RAR_OF={
 skin:{1:"sun yeti pirate storm ringknight diver dragon cloud phantom gold fox samurai",2:"golem voidwalker mecha venom phoenix",3:"valkyrie king quasar eclipse"},
 blaster:{1:"retro storm saturn banana",2:"void photon",3:"quasar eclipse"},
 buddy:{1:"pup bunny ufo",2:"guardian serpent",3:"quasar raven"},
 rocket:{1:"ice saucer banana",2:"gold seraph",3:"quasar eclipse"},
 jet:{1:"frost rainbow pixel thunder",2:"void feather galaxy",3:"quasar eclipse"}};
const RAR_MAP={}; for(const k in RAR_OF) for(const n in RAR_OF[k]) for(const id of RAR_OF[k][n].split(" ")) RAR_MAP[k+"-"+id]=+n;
const rarity=(kind,s)=>RAR_MAP[kind+"-"+s.id]||0;
const rarSort=(kind,l)=>l.map((s,i)=>[rarity(kind,s),i,s]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(q=>q[2]);

// ---- Hilfen ----
function hgText(s,x,y,z,c,al="center",w=800,max=0){ if(s==="🔒"){ icLock(cx,x,y,z*0.95,"#cfdcff"); return z; } if(s==="✓"){ icCheck(cx,x,y,z*0.62,c); return z; } cx.save(); cx.font=font(z,w); cx.textAlign=al; cx.textBaseline="middle"; if(max){ const q=cx.measureText(s).width; if(q>max) cx.font=font(z*max/q,w); } cx.fillStyle=c; cx.fillText(s,x,y); const q=cx.measureText(s).width; cx.restore(); return q; }
function hgCard(x,y,w,h,on,r=SH*0.03,rar=-1){ r*=0.55; cx.fillStyle=on?"rgba(255,150,60,.34)":"rgba(24,38,106,.72)"; rr(cx,x,y,w,h,r); cx.fill(); cx.lineWidth=(on?3:1.5)*DPR; cx.strokeStyle=on?"#ff8a2a":"rgba(150,180,255,.35)"; if(rar>0){ const c=RAR[rar][1], g=cx.createLinearGradient(0,y,0,y+h); g.addColorStop(0,c+(rar>2?"30":"1c")); g.addColorStop(1,c+(rar>2?"a0":"6c")); cx.fillStyle=g; cx.fill(); if(!on){ cx.lineWidth=2*DPR; cx.strokeStyle=c+"c8"; } } cx.stroke(); }
/* Ausgeblasst zeichnen: erst voll in einen Zwischenspeicher, dann als Ganzes durchsichtig. So kann kein Teil der Figur (z. B. der Kraken) voll sichtbar bleiben */
const HG_DIM=new Map(); /* je Gegenstand und Größe nur einmal gezeichnet, deshalb schnell */
function hgDim(key,a,x,y,r,fn){ const n=Math.ceil(r)*2, k=key+":"+n; let c=HG_DIM.get(k); if(!c){ if(HG_DIM.size>120) HG_DIM.clear(); c=document.createElement("canvas"); c.width=c.height=n; const main=cx; cx=c.getContext("2d"); try{ fn(n/2,n/2); } finally{ cx=main; } HG_DIM.set(k,c); } cx.save(); cx.globalAlpha*=a; cx.drawImage(c,Math.round(x-n/2),Math.round(y-n/2)); cx.restore(); }
function hgSkin(id,x,y,h,o){ if(o&&o.a&&o.a<1){ hgDim("s:"+id,o.a,x,y-h*0.5,h*1.3,(u,v)=>hgSkin(id,u,v+h*0.5,h,{})); return; } const k=h/(1.2*TS); cx.save(); cx.translate(x,y); cx.scale(k,k); if(o&&o.a) cx.globalAlpha=o.a; drawAstronaut(0,0,Object.assign({skin:id,face:1,sqx:1,sqy:1,walk:0,air:false},o)); cx.restore(); }
function hgStar(x,y,r){ icStar(cx,x,y,r*1.12); }
function hgPrice(n,x,y,s,col){ cx.save(); cx.font=font(s,900); const w=cx.measureText(String(n)).width+s*1.2; cx.restore(); cx.drawImage(SPR.coin[0],x-w+s*0.5-s*0.78,y-s*0.78,s*1.56,s*1.56); hgText(n,x,y+s*0.03,s,col||"#ffd45a","right",900); return w; }

function drawHangar(dt){ titleT+=dt; HG.list=null; HG.dt=dt; const S=SH, m=S*0.04+SAFE*DPR, my=S*0.04+SAFE_T*DPR, bs=Math.min(S*0.11,64*DPR); uiButtons=[]; if(HG.shake>0) HG.shake-=dt; if(HG.flash>0) HG.flash-=dt; if(HG.hintT>0) HG.hintT-=dt;
  if(HG.tab==="equip") hgRoom(); else drawMenuBG(titleT);
  uiButtons.push({x:m,y:my,w:bs,h:bs,act:hgBack}); // zuerst, damit Zurück immer gewinnt
  const wallet0=balance(), [sn]=starsTotal(), fs=S*0.048; let rx=SW-m; rx-=hgPrice(wallet0,rx,my+bs/2,fs,"#fff")+S*0.03; rx-=hgText(sn,rx,my+bs/2,fs,"#fff","right",900)+S*0.032; hgStar(rx,my+bs/2,S*0.025); rx-=S*0.05;
  const x0=m+bs+S*0.03, tw=Math.min(S*0.285,(rx-x0)/4), bx=clamp(SW/2-tw*2,x0,Math.max(x0,rx-tw*4)); cx.fillStyle="rgba(16,26,82,.8)"; hullPath(cx,bx,my,tw*4,bs,bs*0.24); cx.fill();
  HG_TABS.forEach(([id,n],i)=>{ const x=bx+i*tw, on=HG.tab===id; if(on){ plateBtn(cx,x+S*0.008,my+S*0.006,tw-S*0.016,bs-S*0.02,bs*0.2,true,S*0.006); } hgText(n,x+tw/2,my+bs/2,S*0.044,on?"#ffffff":"rgba(225,234,255,.72)","center",900,tw*0.88); uiButtons.push({x,y:my,w:tw,h:bs,act:()=>{ SFX.click(); HG.ret=[]; hgTab(id); }}); });
  const A={m,top:my+bs+S*0.025,bot:S-S*0.035}; A.h=A.bot-A.top; A.w=SW-2*m;
  if(HG.tab==="equip") hgEquip(A); else if(HG.tab==="path") hgPath(A,dt); else if(HG.tab==="boss") hgBoss(A); else hgShop(A);
  edIconBtn({x:m,y:my,w:bs,h:bs},q=>{cx.beginPath();cx.moveTo(q*0.12,-q*0.2);cx.lineTo(-q*0.12,0);cx.lineTo(q*0.12,q*0.2);cx.stroke();}); }

// ---- Equip: Pluto steht auf der Plattform, rechts die Auswahl zum angetippten Teil ----
function hgRoom(){ const key=SW+"x"+SH; if(!HG.bg||HG.bg.key!==key){ const c=document.createElement("canvas"); c.width=SW; c.height=SH; const g=c.getContext("2d"), S=SH, fy=S*0.8; let q=g.createLinearGradient(0,0,0,fy); q.addColorStop(0,"#20368c"); q.addColorStop(1,"#4a78e0"); g.fillStyle=q; g.fillRect(0,0,SW,fy);
    /* Tor zum All */ const wx=SW*0.29, ww=S*0.98*hgZ(), wy=S*0.17; g.save(); rr(g,wx-ww/2,wy,ww,fy-wy+S*0.1,S*0.16); g.clip(); q=g.createLinearGradient(0,wy,0,fy); q.addColorStop(0,"#090b34"); q.addColorStop(1,"#24429a"); g.fillStyle=q; g.fillRect(wx-ww/2,wy,ww,fy); for(let i=0;i<90;i++){ g.fillStyle=`rgba(255,255,255,${(0.25+hash(i,5)*0.6).toFixed(2)})`; g.beginPath(); g.arc(wx+(hash(i,1)-0.5)*ww,wy+hash(i,2)*(fy-wy),S*(0.0012+hash(i,3)*0.0025),0,7); g.fill(); }
    drawCharon(g,wx+ww*0.27,wy+S*0.18,S*0.115); g.restore();
    g.strokeStyle="#a4c0ff"; g.lineWidth=S*0.022; rr(g,wx-ww/2,wy,ww,fy-wy+S*0.1,S*0.16); g.stroke(); g.strokeStyle="rgba(225,234,255,.25)"; g.lineWidth=S*0.005; g.stroke();
    /* Wandplatten und Boden */ g.strokeStyle="rgba(255,255,255,.05)"; g.lineWidth=S*0.006; for(let x=wx+ww/2+S*0.12;x<SW;x+=S*0.26){ g.beginPath(); g.moveTo(x,0); g.lineTo(x,fy); g.stroke(); }
    q=g.createLinearGradient(0,fy,0,S); q.addColorStop(0,"#5f8cf0"); q.addColorStop(1,"#20388e"); g.fillStyle=q; g.fillRect(0,fy,SW,S-fy); g.fillStyle="rgba(255,255,255,.14)"; g.fillRect(0,fy,SW,S*0.006); g.strokeStyle="rgba(255,255,255,.06)"; for(let i=-9;i<12;i++){ g.beginPath(); g.moveTo(wx+i*S*0.2,fy); g.lineTo(wx+i*S*0.36,S); g.stroke(); }
    HG.bg={key,c,wx,fy}; } cx.drawImage(HG.bg.c,0,0); }
const hgZ=()=>Math.min(1,SW/SH/1.85); /* Bühne auf schmaleren Bildschirmen (iPad) kleiner */
function hgEquip(A){ const S=SH*hgZ(), wx=Math.max(HG.bg.wx,A.m+S*0.46), fy=SH*0.875, t=titleT, cs=curSkin(), cb=curBlaster(), pop=Math.max(0,HG.flash)*0.1;
  const ry=SH*0.835, rx=wx-S*0.36, px0=wx+S*0.1; hgRocket(COSM.rocket.cur(),rx,ry,S*0.42);
  /* Plattform */ cx.fillStyle="#1a2a78"; cx.beginPath(); cx.ellipse(px0,fy+S*0.03,S*0.23,S*0.05,0,0,7); cx.fill(); cx.fillStyle="#ff9a3c"; cx.beginPath(); cx.ellipse(px0,fy,S*0.23,S*0.05,0,0,7); cx.fill(); cx.strokeStyle=`rgba(255,240,190,${0.55+0.25*Math.sin(t*2.5)})`; cx.lineWidth=S*0.008; cx.beginPath(); cx.ellipse(px0,fy,S*0.195,S*0.039,0,0,7); cx.stroke();
  { const g=cx.createLinearGradient(0,fy,0,fy-S*0.575); g.addColorStop(0,"rgba(143,233,255,.2)"); g.addColorStop(1,"rgba(143,233,255,0)"); cx.fillStyle=g; cx.beginPath(); cx.moveTo(px0-S*0.215,fy); cx.lineTo(px0-S*0.27,fy-S*0.575); cx.lineTo(px0+S*0.27,fy-S*0.575); cx.lineTo(px0+S*0.215,fy); cx.fill(); }
  const jet=COSM.jet.cur(), fl=HG.slot==="jet", up=fl?S*(0.075+0.012*Math.sin(t*3)):0, h=S*0.46*(1+pop*0.4), T=h/1.2, bud=COSM.buddy.cur(), bx0=wx-S*0.165, by0=fy-S*0.2+Math.sin(t*2.2)*S*0.012;
  if(fl) jetDemo(jet,px0-S*0.03-T*0.26,fy-up-T*0.12,T,t);
  hgSkin(cs,px0-S*0.03,fy-up,h,{blaster:true,gun:cb,jet,air:fl,boost:fl?0.55:0,blink:((t*60)|0)%200<6}); const tip=GUN_TIP||[px0+S*0.3,fy-S*0.2];
  if(bud==="none"){ cx.save(); cx.setLineDash([S*0.02,S*0.016]); cx.strokeStyle="rgba(230,225,255,.45)"; cx.lineWidth=S*0.006; cx.beginPath(); cx.arc(bx0,by0,S*0.07,0,7); cx.stroke(); cx.restore(); hgText("+",bx0,by0,S*0.07,"rgba(225,234,255,.7)"); } else drawBuddy(bud,bx0,by0,S*0.21,t);
  /* antippbare Teile */ const lab=(slot,txt,x,y)=>{ const on=HG.slot===slot; cx.save(); cx.font=font(S*0.038,900); const w=cx.measureText(txt).width+S*0.05; cx.restore(); const bx=x-w/2, by=y-S*0.034; plateBtn(cx,bx,by,w,S*0.066,S*0.016,on,S*0.007); hgText(txt,x,y+S*0.004,S*0.038,on?"#ffffff":"#fff6e0","center",900); return {x:bx-S*0.02,y:by-S*0.02,w:w+S*0.04,h:S*0.108}; };
  const set=s=>()=>{ HG.slot=s; HG.hint=null; SFX.click(); };
  const tags=[["skin","Skin",px0-S*0.03,fy-up-S*0.535],["blaster","Blaster",Math.max(tip[0],px0+S*0.16)+S*0.02,tip[1]-S*0.115],["jet","Jetpack",px0-S*0.2,fy-S*0.4],["buddy","Buddy",bx0,fy-S*0.055],["rocket","Rocket",rx,ry-S*0.465]].map(([k,n,x,y])=>({...lab(k,n,x,y),act:set(k)}));
  uiButtons.push(...tags,{x:tip[0]-S*0.15,y:tip[1]-S*0.07,w:S*0.19,h:S*0.16,act:set("blaster")},{x:bx0-S*0.1,y:by0-S*0.11,w:S*0.19,h:S*0.21,act:set("buddy")},{x:rx-S*0.13,y:ry-S*0.43,w:S*0.24,h:S*0.44,act:set("rocket")},{x:px0-S*0.17,y:fy-S*0.36,w:S*0.08,h:S*0.2,act:set("jet")},{x:px0-S*0.16,y:fy-S*0.5,w:S*0.28,h:S*0.52,act:set("skin")});
  /* Auswahl */ const px=Math.max(wx+S*0.44,A.m+A.w*0.5), pw=SW-A.m-px, gp=S*0.016, kind=HG.slot, C=COSM[kind], list=rarSort(kind,C.list()), cur=C.cur(), sk=kind==="skin", cols=sk?4:3, pad=SH*0.02; cx.fillStyle="rgba(16,26,82,.74)"; rr(cx,px,A.top,pw,A.h,S*0.035); cx.fill();
  const cw=(pw-2*pad-SH*0.012-(cols-1)*gp)/cols, ch=Math.min(SH*0.235,cw*1.15), hh=SH*0.066, vh=A.h-2*pad, pos=[], heads=[]; let tot=0; { let col=0, last=-1; for(const s of list){ const q=rarity(kind,s); if(q!==last){ if(last>=0) tot+=ch+gp*1.4; heads.push([q,tot]); tot+=hh; col=0; last=q; } else if(col===cols){ col=0; tot+=ch+gp; } pos.push([col++,tot]); } tot+=ch; } if(HG.lk!=="eq"+kind||HG.hint!==HG.lh){ HG.lh=HG.hint; const at=list.findIndex(q=>q.id===(HG.hint||cur)); HG.lk="eq"+kind; HG.lv=0; HG.ly=clamp((pos[Math.max(0,at)][1])-vh/2+ch/2,0,Math.max(0,tot-vh)); }
  hgList("eq"+kind,px+pad*0.6,A.top+pad,pw-pad*1.2,vh,tot,HG.dt,top=>{ const y0=top; for(const [q,y] of heads){ const hy=y0+y+hh*0.44, c=RAR[q][1], w=hgText(RAR[q][0],px+pad+SH*0.006,hy,SH*0.04,c,"left",900), n=list.filter(s=>rarity(kind,s)===q), wn=hgText(n.filter(s=>C.own(s)).length+"/"+n.length,px+pw-pad-SH*0.022,hy,SH*0.034,"rgba(225,234,255,.7)","right",800); cx.fillStyle=c+"55"; cx.fillRect(px+pad+w+SH*0.025,hy-SH*0.002,Math.max(0,pw-2*pad-w-wn-SH*0.075),SH*0.004); }
  list.forEach((s,i)=>{ const x=px+pad+pos[i][0]*(cw+gp), y=y0+pos[i][1]; if(y>A.bot||y+ch<A.top) return; const own=C.own(s), on=cur===s.id, price=C.price(s); hgCard(x,y,cw,ch,on,S*0.022,rarity(kind,s)); if(HG.hint===s.id&&HG.hintT>0){ cx.lineWidth=4*DPR; cx.strokeStyle=`rgba(143,233,255,${0.5+0.5*Math.sin(t*10)})`; cx.stroke(); }
    hgIcon(kind,s,x+cw/2,y+ch*0.45,cw,ch*0.6,t+i*0.7,Object.assign({a:own?1:0.32},sk?{walk:on?t*2.2:0,blink:((t*60+i*37)|0)%200<6}:{}));
    const z=Math.min(ch*0.13,cw*0.14); if(own) hgText(s.name,x+cw/2,y+ch*0.885,z,"#fff","center",800,cw*0.92);
    else if(s.fort) hgText("Beat "+s.fort,x+cw/2,y+ch*0.885,z,"#ffdcb4","center",800,cw*0.92); else if(price){ const w=hgPrice(price,-9999,0,z*1.1); hgPrice(price,x+cw/2+w/2,y+ch*0.885,z*1.1); }
    else { const n=s.stars==="all"?starsTotal()[1]:s.stars; hgStar(x+cw/2-z*0.95,y+ch*0.88,z*0.58); hgText(n,x+cw/2-z*0.1,y+ch*0.885,z*1.1,"#fff","left",900); }
    if(!own) hgText("🔒",x+cw-z*0.95,y+z*1.05,z*1.05,"#fff"); else if(on) hgText("✓",x+cw-z*0.95,y+z*1.05,z*1.4,"#6fe08a","center",900);
    uiButtons.push({x,y,w:cw,h:ch,act:()=>{ if(own){ if(!on){ save[kind]=s.id; persist(); if(kind==="skin"||kind==="buddy") SFX.coin(); else SFX.preview(kind,s.id); HG.flash=0.5; } return; } SFX.click(); hgJump(); if(s.fort) hgTab("boss"); else if(price){ hgTab("shop"); HG.cat=kind; HG.shop[kind]=C.key(s); } else { hgTab("path"); HG.flyT=1; HG.pos=HG.from=starsTotal()[0]; HG.sx=HG.pos; HG.cam=HG.pos; HG.goto=s.stars==="all"?starsTotal()[1]:s.stars; } }}); }); }); }
function hgGoEquip(slot,id){ SFX.click(); hgJump(); hgTab("equip"); HG.slot=slot; HG.hint=id; HG.hintT=3; }

/* eine Karte / Vorschau für jede Art: x/y = Mitte, w/h = verfügbarer Platz */
function hgIcon(kind,s,x,y,w,h,t,o={}){ if(o.a&&o.a<1){ hgDim(kind+":"+s.id+":"+Math.round(h),o.a,x,y,Math.max(w,h)*1.15,(u,v)=>hgIcon(kind,s,u,v,w,h,0.8)); return; } cx.save(); if(o.a!=null&&kind!=="skin") cx.globalAlpha=o.a;
  if(kind==="skin") hgSkin(s.id,x,y+h*0.5,h,o); else if(kind==="blaster"){ const k=Math.min(h*0.42,w*0.25); cx.translate(x,y-h*0.05); cx.scale(k,k); s.gun(cx,false,t); }
  else if(kind==="buddy"){ if(s.id==="none"){ cx.strokeStyle="rgba(230,225,255,.6)"; cx.lineWidth=h*0.06; cx.beginPath(); cx.arc(x,y,h*0.28,0,7); cx.moveTo(x-h*0.2,y+h*0.2); cx.lineTo(x+h*0.2,y-h*0.2); cx.stroke(); } else drawBuddy(s.id,x,y+Math.sin(t*2.6)*h*0.03,Math.min(h*1.02,w*0.8),t); }
  else if(kind==="rocket") hgRocket(s.id,x,y+h*0.5,Math.min(h,w*1.35));
  else { const T=Math.min(h*1.15,w*1.1), yy=y-h*0.36; drawPlume(cx,T,x,yy+T*0.16,0.5,s.id); drawPack(cx,T,x,yy,s.id); jetDemo(s.id,x,yy+T*0.22,T*1.05,t); }
  cx.restore(); }
function hgRocket(id,x,y,h,fly,fp){ const k=h/(2.7*TS), lv=L, mg=MP.inGame; L=null; MP.inGame=false; cx.save(); cx.translate(x,y); cx.scale(k,k); drawRocket({fly:fly||0,rk:id,fp},0,0); cx.restore(); MP.inGame=mg; L=lv; }

// ---- Star Path ----
const HG_PLANET=[["#ffd9a0","#c8743a"],["#a8e8ff","#3a7ac8"],["#ffb0c8","#b03a78"],["#c8f0a0","#4a9a4a"],["#d8c0ff","#6a4ac0"],["#fff0b0","#d09a2a"]];
function hgPath(A,dt){ const S=SH, [n,max]=starsTotal(), t=titleT, U=S*0.0475, stops=pathStops();
  if(HG.flyT<1){ const d=n-HG.from; HG.flyT=d<=0?1:Math.min(1,HG.flyT+dt/clamp(0.8+d*0.09,1,4)); const e=HG.flyT, k=e*e*(3-2*e), old=HG.pos; HG.pos=HG.from+d*k; for(const s of stops) if(old<s.n&&HG.pos>=s.n-0.001){ HG.pops.push({n:s.n,t:0,x:s.s?`New ${COSM[s.kind].label.toLowerCase()}!`:"+"+s.c}); s.s?SFX.star():SFX.coin(); } }
  if(HG.cam!=null&&!HG.drag){ if(HG.vel){ HG.cam+=HG.vel*dt; HG.vel*=Math.exp(-dt*2.6); if(Math.abs(HG.vel)<0.4) HG.vel=0; } const e=clamp(HG.cam,0,max); if(e!==HG.cam){ HG.vel*=Math.exp(-dt*14); HG.cam+=(e-HG.cam)*(1-Math.exp(-dt*11)); if(Math.abs(e-HG.cam)<0.02&&!HG.vel) HG.cam=e; } }
  const want=HG.cam==null?HG.pos:HG.cam; if(HG.goto!=null){ HG.sx+=(HG.goto-HG.sx)*(1-Math.exp(-dt*6)); HG.cam=HG.sx; if(Math.abs(HG.goto-HG.sx)<0.05||HG.drag) HG.goto=null; } else HG.sx=HG.cam!=null||HG.sx==null?want:HG.sx+(want-HG.sx)*(1-Math.exp(-dt*7));
  const cam=HG.sx, X=s=>SW*0.42+(s-cam)*U, Y=s=>A.top+A.h*0.64+Math.sin(s*0.21)*S*0.07+Math.sin(s*0.083+1)*S*0.02, a=Math.max(0,cam-SW*0.46/U), b=Math.min(max,cam+SW*0.64/U);
  /* Flugbahn aus Sternenstaub statt Straße */ const done=Math.min(b,HG.pos);
  if(done>a){ cx.save(); cx.lineCap=cx.lineJoin="round"; for(const [w,al] of [[0.05,0.07],[0.026,0.14],[0.007,0.6]]){ cx.beginPath(); for(let s=a;s<=done+0.01;s+=0.5) cx.lineTo(X(s),Y(s)); cx.strokeStyle=`rgba(255,216,120,${al})`; cx.lineWidth=S*w; cx.stroke(); } cx.restore(); }
  for(let i=Math.floor(a*4);i<=b*4;i++){ const s=i/4, on=s<=HG.pos; if(!on&&i%2) continue; const j=(hash(i,3)-0.5)*S*(on?0.05:0.014), tw=0.5+0.5*Math.sin(t*2.6+i*1.9), x=X(s)+(hash(i,8)-0.5)*U*0.3, y=Y(s)+j; if(on){ cx.fillStyle=`rgba(255,${(225+hash(i,4)*30)|0},${(150+hash(i,5)*100)|0},${(0.3+0.65*tw).toFixed(2)})`; if(i%7===0){ starPath(cx,x,y,S*0.011*(0.6+tw*0.6),S*0.0035,4,0); cx.fill(); continue; } } else cx.fillStyle="rgba(190,208,255,.5)"; cx.beginPath(); cx.arc(x,y,S*(on?0.0022+hash(i,6)*0.003:0.0034),0,7); cx.fill(); }
  /* Stationen als kleine Planeten */ stops.forEach((q,i)=>{ const x=X(q.n), y=Y(q.n); if(x<-S*0.25||x>SW+S*0.25) return; const got=HG.pos>=q.n-0.001, r=S*(q.s?0.042:0.027), c=HG_PLANET[i%HG_PLANET.length], g=cx.createRadialGradient(x-r*0.4,y-r*0.45,0,x,y,r*1.1); g.addColorStop(0,got?c[0]:"#93a4f0"); g.addColorStop(1,got?c[1]:"#3f4eae");
    if(got){ const h=cx.createRadialGradient(x,y,r*0.6,x,y,r*2.2); h.addColorStop(0,"rgba(255,214,120,.38)"); h.addColorStop(1,"rgba(255,214,120,0)"); cx.fillStyle=h; cx.beginPath(); cx.arc(x,y,r*2.2,0,7); cx.fill(); } cx.fillStyle=g; cx.beginPath(); cx.arc(x,y,r,0,7); cx.fill(); cx.fillStyle="rgba(0,0,0,.14)"; for(const [u,v,w] of [[0.35,-0.3,0.2],[-0.35,0.3,0.26],[0.3,0.42,0.14]]){ cx.beginPath(); cx.arc(x+u*r,y+v*r,w*r,0,7); cx.fill(); }
    const ly=y+r+S*0.036; hgStar(x-S*0.024,ly,S*0.017); hgText(q.n,x,ly+S*0.002,S*0.034,got?"#ffe9a8":"#fff","left",900);
    if(q.s){ const w=S*0.23, h=S*0.27, yy=y-r-S*0.022-h; hgCard(x-w/2,yy,w,h,false,SH*0.03,rarity(q.kind,q.s)); if(got){ cx.lineWidth=3*DPR; cx.strokeStyle="#ff8a2a"; cx.stroke(); } hgIcon(q.kind,q.s,x,yy+h*0.46,w,h*0.62,t+i,{a:got?1:0.35}); hgText(q.s.name,x,yy+h*0.89,S*0.033,"#fff","center",900,w*0.9); hgText(got?"✓":"🔒",x+w*0.37,yy+h*0.12,S*(got?0.042:0.032),got?"#6fe08a":"#fff","center",900); uiButtons.push({x:x-w/2,y:yy,w,h:h+r*2,act:()=>{ if(COSM[q.kind].own(q.s)) hgGoEquip(q.kind,q.s.id); else SFX.bump(); }}); }
    else { const yy=y-r-S*0.036; cx.save(); if(got) cx.globalAlpha=0.6; const w=hgPrice("+"+q.c,-9999,0,S*0.038); hgPrice("+"+q.c,x+w/2,yy,S*0.038); cx.restore(); } });
  { /* Rumpfmitte liegt auf der Bahn, Bug und Heck ebenfalls: Richtung aus der Sehne */ const R=S*0.052, sc=HG.pos-R*1.6/U, d=R*1.5/U; let a0=0, k=d; for(let i=0;i<3;i++){ a0=Math.atan2(Y(sc+k)-Y(sc-k),2*k*U); k=d*Math.cos(a0); } hgShip(X(sc),(Y(sc+k)+Y(sc-k)+2*Y(sc))/4-R*0.1*Math.cos(a0),a0,R,HG.flyT<1); }
  for(const p of HG.pops) p.t+=dt; HG.pops=HG.pops.filter(p=>p.t<1.5); for(const p of HG.pops){ cx.save(); cx.globalAlpha=clamp((1.5-p.t)*2,0,1); hgText(p.x,X(p.n),Y(p.n)-S*0.17-p.t*S*0.08,S*0.055,"#ffe27a","center",900); cx.restore(); }
  const nx=stops.filter(q=>q.n>n), c=nx.find(q=>!q.s), s=nx.find(q=>q.s), left=q=>`${q.n-n} star${q.n-n===1?"":"s"}`; const msg=!nx.length?"All stars collected – legendary!":[s&&[s.n,`${s.s.name} in ${left(s)}`],c&&[c.n,`+${c.c} coins in ${left(c)}`]].filter(Boolean).sort((p,q)=>p[0]-q[0]).map(q=>q[1]).join("  ·  ");
  cx.save(); cx.font=font(S*0.037,800); const w=cx.measureText(msg).width+S*0.08; cx.restore(); cx.fillStyle="rgba(16,26,82,.8)"; hullPath(cx,SW/2-w/2,A.bot-S*0.07,w,S*0.07,S*0.016); cx.fill(); hgText(msg,SW/2,A.bot-S*0.034,S*0.037,"#ffe9a8");
  if(HG.cam!=null&&Math.abs(HG.cam-n)>12) { const bs=S*0.1, d=HG.cam>n?-1:1, bx=d<0?A.m:SW-A.m-bs, by=A.bot-bs; edIconBtn({x:bx,y:by,w:bs,h:bs},q=>{cx.beginPath();cx.moveTo(-d*q*0.12,-q*0.2);cx.lineTo(d*q*0.12,0);cx.lineTo(-d*q*0.12,q*0.2);cx.stroke();}); uiButtons.push({x:bx,y:by,w:bs,h:bs,act:()=>{ HG.goto=n; HG.vel=0; SFX.click(); }}); } }
function hgShip(x,y,rot,R,fly){ const rk=cosmById("rocket",COSM.rocket.cur()), fl=1+(fly?0.5:0)+Math.sin(titleT*30)*0.08; cx.save(); cx.translate(x,y); cx.rotate(rot);
  const f=cx.createLinearGradient(-R*(1.5+2.1*fl),0,-R*1.5,0); f.addColorStop(0,"rgba(255,90,40,0)"); f.addColorStop(0.6,"#ff8a3d"); f.addColorStop(1,"#fff2b0"); cx.fillStyle=f; cx.beginPath(); cx.moveTo(-R*1.45,-R*0.42); cx.quadraticCurveTo(-R*2.5,-R*0.5,-R*(1.5+2.1*fl),0); cx.quadraticCurveTo(-R*2.5,R*0.5,-R*1.45,R*0.42); cx.fill();
  cx.save(); cx.beginPath(); cx.rect(-R*2.2,-R*4,R*4.4,R*3.7); cx.clip(); hgSkin(curSkin(),-R*0.1,R*1.1,R*2.75); cx.restore();
  cx.fillStyle=rk.a; for(const q of [-1,1]){ cx.beginPath(); cx.moveTo(-R*0.7,q*R*0.4); cx.lineTo(-R*1.9,q*R*1.12); cx.lineTo(-R*1.4,q*R*0.2); cx.fill(); }
  const g=cx.createLinearGradient(0,-R*0.7,0,R*0.8); g.addColorStop(0,rk.b[0]); g.addColorStop(1,rk.b[1]); cx.fillStyle=g; cx.beginPath(); cx.moveTo(-R*1.5,-R*0.45); cx.quadraticCurveTo(0,-R*0.75,R*1.1,-R*0.5); cx.quadraticCurveTo(R*1.8,-R*0.2,R*2.1,0.08*R); cx.quadraticCurveTo(R*1.6,R*0.6,R*0.6,R*0.75); cx.quadraticCurveTo(-R*0.6,R*0.85,-R*1.5,R*0.45); cx.closePath(); cx.fill();
  cx.save(); cx.clip(); cx.fillStyle=rk.a; cx.fillRect(R*1.15,-R,R*2,R*2); cx.restore(); cx.fillStyle="#5fd2ff"; for(const q of [-0.7,0,0.7]){ cx.beginPath(); cx.arc(q*R,R*0.14,R*0.17,0,7); cx.fill(); } cx.restore(); }

// ---- Bosses ----
function hgBoss(A){ const S=SH, F=SKINS.filter(s=>s.fort), gp=S*0.022, n=F.length>12?5:4, w=(A.w-gp*(n-1))/n, h=(A.h-gp*2)/3, cs=curSkin();
  F.forEach((s,i)=>{ const x=A.m+(i%n)*(w+gp), y=A.top+((i/n)|0)*(h+gp), got=skinUnlocked(s), on=cs===s.id; hgCard(x,y,w,h,on,S*0.035,rarity("skin",s)); const px=x+w*(n>4?0.25:0.28); cx.fillStyle=got?"#c98f2e":"#33434e"; rr(cx,px-w*0.17,y+h*0.8,w*0.34,h*0.1,h*0.03); cx.fill(); cx.fillStyle=got?"#ffd45a":"#4d616e"; rr(cx,px-w*0.14,y+h*0.74,w*0.28,h*0.07,h*0.02); cx.fill();
    hgSkin(s.id,px,y+h*0.74,Math.min(h*0.6,w*0.55),{a:got?1:0.38,blink:((titleT*60+i*37)|0)%200<6}); const tx=x+w*(n>4?0.47:0.52), mw=w*(n>4?0.5:0.45); hgText("World "+(i+1),tx,y+h*0.3,S*0.034,"rgba(225,234,255,.65)","left",700,mw); hgText(s.name,tx,y+h*0.45,S*0.04,"#fff","left",900,mw); hgText(got?(on?"Equipped ✓":"Unlocked"):"Beat "+s.fort,tx,y+h*0.62,S*0.034,got?"#6fe08a":"#ffdcb4","left",800,mw);
    uiButtons.push({x,y,w,h,act:()=>{ if(got) hgGoEquip("skin",s.id); else SFX.bump(); }}); }); }

// ---- Shop ----
function hgShopItems(kind){ const C=COSM[kind]; return rarSort(kind,C.list().filter(s=>C.price(s))).map(s=>({key:C.key(s),slot:kind,id:s.id,name:s.name,price:C.price(s),s})); }
function hgOwned(it){ return COSM[it.slot].own(it.s); }
function hgBuy(it){ if((save.shop&&save.shop[it.key]!=null)||balance()<it.price) return false; wallet(); save.shop=Object.assign({},save.shop,{[it.key]:it.price}); persist(); return true; }
function hgShop(A){ const S=SH, t=titleT, kind=HG.cat, items=kind==="pack"?[]:hgShopItems(kind), gp=S*0.02, gw=Math.min(A.w*0.6,S*1.32), pw=Math.min(A.w-gw-gp*1.5,S*0.85), ox=(SW-(gw+gp*1.5+pw))/2, it=items.find(i=>i.key===HG.shop[kind])||items[0];
  /* Kategorien */ const kinds=["pack",...Object.keys(COSM)], kh=S*0.085, kw=(gw-gp*0.6*(kinds.length-1))/kinds.length; kinds.forEach((k,i)=>{ const x=ox+i*(kw+gp*0.6), on=k===kind; if(on) plateBtn(cx,x,A.top,kw,kh*0.95,kh*0.2,true,kh*0.07); else { cx.fillStyle="rgba(28,46,128,.85)"; hullPath(cx,x,A.top,kw,kh,kh*0.2); cx.fill(); } hgText(k==="pack"?"Packs":COSM[k].tab,x+kw/2,A.top+kh/2,S*0.039,"#ffffff","center",900,kw*0.88); uiButtons.push({x,y:A.top,w:kw,h:kh+gp*0.5,act:()=>{ HG.cat=k; HG.armed=false; HG.flash=0; SFX.click(); }}); });
  const gy0=A.top+kh+gp*0.8; if(kind==="pack") return hgPacks(A,ox,gy0,gw,ox+gw+gp*1.5,pw); const gh=A.bot-gy0, cols=3, rows=Math.ceil(items.length/cols), cw=(gw-gp*(cols-1)-S*0.012)/cols, ch=Math.max((gh-gp*(Math.max(2,rows)-1))/Math.max(2,rows),S*0.29); hgList("sh"+kind,ox-S*0.006,gy0,gw+S*0.012,gh,rows*ch+(rows-1)*gp,HG.dt,top=>{
  items.forEach((q,i)=>{ const x=ox+(i%cols)*(cw+gp), y=top+((i/cols)|0)*(ch+gp); if(y>A.bot||y+ch<gy0) return; const own=hgOwned(q); hgCard(x,y,cw,ch,q===it,SH*0.03,rarity(kind,q.s)); hgIcon(kind,q.s,x+cw/2,y+ch*0.47,cw,ch*0.6,t+i*0.7);
    const z=Math.min(ch*0.13,S*0.036); hgText(q.name,x+cw/2,y+ch*0.89,z,"#fff","center",800,cw*0.92); if(own) hgText("✓",x+cw-z,y+z*1.15,z*1.4,"#6fe08a","center",900); else hgPrice(q.price,x+cw-z*0.7,y+z*1.1,z); uiButtons.push({x,y,w:cw,h:ch,act:()=>{ HG.shop[kind]=q.key; HG.armed=false; HG.flash=0; SFX.preview(kind,q.id??q.s.id); }}); }); });
  /* Vorschau */ const px=ox+gw+gp*1.5, H=A.h, ty=v=>A.top+H*v, mega=kind==="blaster"&&Math.floor(t/2.4)%2===1, mid=px+pw/2; cx.save(); cx.fillStyle="rgba(24,38,106,.72)"; rr(cx,px,A.top,pw,H,S*0.04); cx.fill(); cx.clip(); if(kind==="blaster") hgText(mega?"with Mega-Blaster":"Normal",mid,ty(0.225),H*0.045,mega?"#ff9ae8":"rgba(225,234,255,.7)","center",700);
  const h=Math.min(H*0.36,pw*0.42), T=h/1.2, gy=ty(0.68), bl=((t*60)|0)%200<6;
  if(kind==="blaster"){ const gx=px+pw*0.27; hgSkin(curSkin(),gx,gy,h,{blaster:true,jet:COSM.jet.cur(),mega,gun:it.id,blink:bl}); const tip=GUN_TIP||[gx+T*0.7,gy-T*0.53], x0=tip[0]+T*0.12, len=px+pw+T*0.3-x0, sp=T*1.35; for(let d=(t*T*3.2)%sp;d<len;d+=sp) for(const v of mega?[-0.23,0,0.23]:[0]){ cx.save(); cx.translate(x0+d,tip[1]+d*v+Math.sign(v)*T*0.3); if(v) cx.rotate(Math.atan(v)); cx.scale(T*0.17,T*0.17); cx.globalAlpha=Math.min(1,d/(T*0.2)); it.s.shot(cx,mega,t); cx.restore(); } }
  else if(kind==="skin") hgSkin(it.id,mid,gy+H*0.065,h*1.12,{walk:t*2.2,blink:bl});
  else if(kind==="buddy"){ hgSkin(curSkin(),mid+pw*0.17,gy,h,{jet:COSM.jet.cur(),walk:t*2.2,blink:bl}); drawBuddy(it.id,mid-pw*0.2,gy-h*0.72+Math.sin(t*2.6)*h*0.05,h*0.72,t); }
  else if(kind==="rocket"){ const c=t%3.6, f=c<1.6?0:c-1.6, dy=f*f*H*0.42; hgRocket(it.id,mid,ty(0.76)-dy,H*0.5,f); }
  else { const c=(t*0.9)%2, k=Math.sin(Math.min(c,1)*Math.PI), y=gy-k*H*0.06, gx=mid+T*0.1; jetDemo(it.id,gx-T*0.24,y-T*0.12,T,t); hgSkin(curSkin(),gx,y,h,{air:true,boost:0.7,jet:it.id,blink:bl}); }
  hgText(it.name,mid,ty(0.09),Math.min(H*0.085,pw*0.1),"#fff","center",900,pw*0.9); { const q=RAR[rarity(kind,it.s)]; hgText(q[0],mid,ty(0.165),H*0.05,q[1],"center",900); } cx.restore();
  const own=hgOwned(it), can=balance()>=it.price, mb=mid+(tryOk()?pw*0.135:0), bx=mb+(HG.shake>0?Math.sin(HG.shake*60)*S*0.01:0), bw=pw*(tryOk()?0.59:0.86), bh=Math.min(H*0.15,S*0.12), by=ty(0.88), worn=COSM[kind].cur()===it.id; tryBtn(px,pw,by,bh,{[kind]:it.id},it.name);
  if(own&&worn) hgText("Equipped ✓",mb,by,bh*0.42,"#6fe08a","center",900); else if(own) button(HG.flash>0?"Go equip":"Equip",bx,by,bw,bh,()=>hgGoEquip(kind,it.id),HG.flash>0);
  else buyBtn(it.price,bx,by,bw,bh,()=>buyAsk(it.name,it.price,()=>hgBuy(it))); }
