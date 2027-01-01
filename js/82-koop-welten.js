// ================================================================
//  KAMPAGNE ZU ZWEIT, die Besonderheiten der einzelnen Welten: Was sich nach dem Spieler richtet, wird hier für beide verabredet.
//  Welt 3 steigende Lava · 5 Wolken · 7 Diamantregen · 8 Laternen und Schattenblöcke · 11 Blasen · 12 Wendeblöcke · 14 Schattenlifte und Echo
// ================================================================
/* wer gerade mitspielt: ich und die gezeigte Figur des anderen */
const coUps=()=>{ const a=[]; if(!P.dead&&!P.win&&P.x>-50) a.push(P); if(coMateUp()) a.push(coMate().cur); return a; };
Object.assign(CO,{lv:null});
function coWorldStart(){ CO.lv={on:0,sp:0.95,h:new Map(),t:0}; CO.fl=[0,0]; CO.st=[null,null]; CO.mySt=0; CO.myX=0; CO.fT=0; CO.sq=[null,null]; CO.myL=0; }

// ---- Lava: steigt, sobald beide im Schacht sind, und richtet sich nach dem, der tiefer steht ----
const coCheckX=()=>(L.check||L.start).x, coFlood=()=>!!(coOn()&&L.rise&&L.rise.on&&coCheckX()<L.rise.x1);
/* hier hilft nur der andere: im Bosskampf und über der Lava */ const coDanger=()=>coBoss()||coFlood();
function coLava(k){ const r=L.rise, V=CO.lv; if(!r||!V) return; const lead=clamp(coLead(),12,24);
  if(!r.on){ if((MP.host||coAlone())&&!(V.t>k)&&!P.dead&&(coAlone()||coMateUp())){ const a=coUps(); if(a.length>=(coAlone()?1:2)&&a.every(q=>q.x>r.trig)){ V.t=k+lead; coSay(24,V.t); coLavaOn(V.t); } } return; }
  if(L.bossDead||P.win) return; r.y=Math.max(r.lim,r.y-V.sp*TICK); if(k%6===0){ V.h.set(k,r.y); for(const q of V.h.keys()) if(q<k-240) V.h.delete(q); }
  if((MP.host||coAlone())&&k%18===0){ const a=coUps(), low=a.length?Math.max(...a.map(q=>q.y)):null, gap=low==null?0:r.y-low, sp=gap>9?3.2:gap>5?1.35:0.95, T=k+lead; coQuick(104,T,sp,k,Math.round(r.y*1e4)/1e4); CO.at.push([T,()=>{ V.sp=sp; }]); }
  if(!P.dead&&!P.win&&P.y-0.3>r.y&&P.x>r.x0&&P.x<r.x1) die(false,true); }
function coLavaOn(T){ CO.at.push([T,()=>{ const r=L.rise; if(!r||r.on) return; r.on=true; r.y=r.y0; CO.lv.sp=0.95; CO.lv.h.clear(); trauma=Math.min(1,trauma+0.3); SFX.slam(); }]); }
function coLavaOff(){ const r=L.rise; if(!r) return; r.on=false; r.y=r.y0; CO.lv.t=0; CO.lv.h.clear(); }

// ---- Schattenlifte: laufen, solange jemand in der Nähe stillsteht. Wer steht oder losgeht, sagt es mit kurzem Vorlauf an ----
function coShades(k){ if(!L.shades) return; const on=!P.dead&&!P.win&&P.ground&&Math.abs(P.vx)<0.4&&!keys.ArrowRight&&!keys.ArrowLeft&&!input.left&&!input.right?1:0;
  const li=on&&P.plat&&P.plat.li||0; if(on!==CO.mySt||on&&(li!==CO.myL||Math.abs(P.x-CO.myX)>5)){ CO.mySt=on; CO.myL=li; CO.myX=P.x; const T=k+coLead(), x=Math.round(P.x*10)/10, y=Math.round(P.y*10)/10; coSay(17,T,on,x,y,li); CO.at.push([T,()=>{ coStand(coNr(true),on,x,y,li); }]); } }
function coStand(i,on,x,y,li){ CO.st[i]=on?x:null; const Q=CO.sq||(CO.sq=[null,null]), a=Q[i]; if(on){ if(a&&a.r&&li!==a.r) for(const e of ents) if(e.li===a.r) e.rid=false; Q[i]={x,y,r:li}; } else { if(a) for(const e of ents) if(e.li===a.r) e.rid=false; Q[i]=null; } }
{ const p=shStill; shStill=e=>coOn()?(CO.sq||[]).filter((q,i)=>q&&Math.abs(e.x-q.x)<14):p(e); }
const coNr=mine=>mine?0:1;
function coFlows(){ for(let i=0;i<2;i++){ const on=CO.st[i]!=null; if(on) CO.fx=Object.assign(CO.fx||[0,0],{[i]:CO.st[i]}); CO.fl[i]=on?Math.min(1,CO.fl[i]+TICK*3.2):Math.max(0,CO.fl[i]-TICK*7); } }
const coFlowAt=x=>{ let f=0; for(let i=0;i<2;i++) if(CO.fx&&Math.abs(x-CO.fx[i])<14) f=Math.max(f,CO.fl[i]); return f; };
{ const p=movePlat; movePlat=function(e){ if(!coOn()||e.type!=="q"&&e.type!=="Q") return p(e); if(CO.fT!==CO.k){ CO.fT=CO.k; coFlows(); } L.flow=coFlowAt(e.x); p(e); L.flow=coFlowAt(P.x>-50?P.x:cam.x+VIEW_W/2); }; }

// ---- Echo: folgt dem, der es geweckt hat, und sieht aus wie er ----
{ const p=ecSkin, j=ecJet, his=e=>coOn()&&e.own==="his"&&coMate()&&coMate().pres; ecSkin=e=>{ const q=his(e); return q&&q.sk||p(e); }; ecJet=e=>{ const q=his(e); return q&&q.jt||j(e); }; }
{ const M=MON2.echo, u=M.upd; M.upd=function(e,near){ if(!coOn()) return u(e,near); const r=coMate(), c=r&&r.cur;
    if(e.own==="his"&&!coAlone()){ if(!c) return; const up=coMateUp(); coAs(Object.assign(coNo(),{x:c.x,y:c.y,ox:c.x,oy:c.y,face:c.f||1,ground:!!(c.fl&256),dead:!up,inv:9}),()=>u(e,near)); if(!e.on) e.own=null; else if(e.u>=1&&P.x>-50) monTouch(e); return; }
    const w=!!e.on; if(P.x<-50&&!w) return; u(e,near); if(e.on&&!w){ e.own="me"; coSay(20,e.id); } else if(!e.on) e.own=null; }; }

// ---- Wendeblöcke: Jeder Sprung in ihrer Nähe wendet sie, bei beiden im selben Schritt ----
{ const p=onJump; onJump=function(){ if(!coOn()) return p(); if(!L||!L.flips||CO.rx||!L.flips.some(f=>Math.abs(f.x-P.x)<13)) return; const T=CO.k+coLead(); coSay(22,T); coFlip(T); }; }
/* worauf gerade jemand steht, bleibt fest: Der Sprung des einen lässt den anderen nicht fallen */
{ const p=syncTiles; syncTiles=function(l,on,solid,ghost){ if(!coOn()||l!==L.flips) return p(l,on,solid,ghost); const u=coUps().filter(q=>q===P?P.ground:!!(q.fl&256)); p(u.length?l.filter(s=>on(s.g)||tch(s.x,s.y)!==solid[s.g]||!u.some(q=>Math.abs(q.y-s.y)<0.15&&q.x+PW/2>s.x&&q.x-PW/2<s.x+1)):l,on,solid,ghost); }; }
function coFlip(T){ CO.at.push([T,()=>{ L.flip^=1; SFX.flip(L.flip); }]); }

// ---- Laternen, Diamanten, Blasen, dünnes Eis ----
{ const p=updateMech; updateMech=function(e){ if(!coOn()) return p(e); const on=e.on, g=e.gone, n=L.dias?L.dias.length:0; p(e); if(P.x<-50||CO.rx) return; if(e.k==="lantern"&&e.on&&!on&&e.id!=null) coSay(16,e.id); if(e.k==="dia"&&e.gone&&!g&&(L.dias?L.dias.length:0)===n&&!P.dead&&Math.abs(P.x-e.x)<0.5&&P.y>e.y-0.2&&P.y-PH<e.y+0.3) coSay(21,Math.round(e.x*100)/100); }; }
{ const p=litAt; litAt=function(x,y){ if(p(x,y)) return true; if(!coOn()||!coMateUp()) return false; const c=coMate().cur; return (x-c.x)**2+(y-(c.y-0.7))**2<LIGHT_P*LIGHT_P; }; }
function coPops(){ if(!L.pop) return; const s=CO.pop||(CO.pop=new Set()); for(const q in L.pop) if(!s.has(q)){ s.add(q); coSay(23,...q.split("_").map(Number)); } }
/* dünnes Eis bricht für den Ersten: Damit der Zweite nicht festsitzt, friert es wieder zu */
function coIce(){ for(const q in L.crumb){ const o=L.crumb[q]; if(o.c!=="O"||!o.gone||o.t<3) continue; const [x,y]=q.split(",").map(Number); if(coUps().some(p=>Math.abs(p.x-(x+0.5))<0.9&&p.y>y&&p.y-PH<y+1)) continue; setTile(x,y,"O"); delete L.crumb[q]; } }
function coWorlds(k){ coLava(k); coShades(k); coPops(); coIce(); }

function coDoW(e,mine){ const [t,a,b,c,d,f]=e, g=CO.ids.get(a); switch(t){
  case 16: if(g&&!g.on&&g.k==="lantern"){ g.on=true; g.flash=1; if(hear(g.x,g.y)&&!CO.sil) SFX.coin(); sparkle(g.x,g.y-0.6,"#bff3ff",14); } break;
  case 17: CO.at.push([a,()=>{ coStand(coNr(mine),b,c,d||0,f||0); }]); break;
  case 20: if(g&&g.alive&&!mine&&!(g.own==="me"&&MP.host)){ g.own="his"; g.on=true; g.tr=[]; g.n=0; g.ac=0; g.ein=0; } break;
  case 21: { for(const o of ents) if(o.k==="dia"&&Math.abs(o.x-a)<0.02) o.gone=true; if(L.dias) for(const d of L.dias) if(d.x===Math.floor(a)&&d.t<1&&tch(d.x,d.y)==="Y"){ setTile(d.x,d.y,"."); d.gone=true; } break; }
  case 25: if(g&&g.k==="check"){ const neu=!g.on; g.on=true; g.mine=g.his=1; /* welche gilt, sagt der, der allein weitergespielt hat: in Türmen liegt die nächste Flagge oft weiter links */ if(b?neu:!L.check) L.check={x:g.x,y:g.y}; } break;
  case 22: coFlip(a); break;
  case 23: if(L.pop){ const q=a+"_"+b; (CO.pop||(CO.pop=new Set())).add(q); L.pop[q]=1; } break;
  case 24: coLavaOn(a); break; } }
function coFastW(e){ if(e[0]===104&&CO.lv&&L.rise){ const [,T,sp,k,y]=e, V=CO.lv, h=V.h.get(k); if(h!=null&&L.rise.on&&Math.abs(h-y)>0.01){ L.rise.y+=y-h; V.h.clear(); CO.lvd=(CO.lvd||0)+1; } CO.at.push([T,()=>{ V.sp=sp; }]); } }

/* War einer kurz weg, hat der andere die Zwischenflagge vielleicht allein gehisst: nach der Rückkehr gilt sie für beide */
{ const p=coPost; coPost=function(){ p(); const al=coAlone(); if(CO.al0&&!al) for(const e of ents) if(e.k==="check"&&e.on&&e.id!=null) coSay(25,e.id,L.check&&e.x===L.check.x&&e.y===L.check.y?1:0); CO.al0=al; }; }
