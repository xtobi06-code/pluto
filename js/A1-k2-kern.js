// ================================================================
//  KAMPAGNE 2: Geräte statt Blaster
//  Jede Welt hat ein Gerät, das auf dem Knopf liegt, der in Kampagne 1 der Blaster ist. Mehr Knöpfe gibt es nie.
//  Jedes Gerät rechnet nur die eigene Figur. Was der andere davon merken muss (Abdruck, Platte, zerbrochene Wand …), geht als Meldung hinüber.
//  Geräte: A2-k2-geraete.js, Level: A3-k2-level.js. Zustand der Figur steht in P, Zustand des Levels in L.k2, beides ohne Umwege kopierbar (Lösungssuche in tools/pruefung/k2.py).
// ================================================================
const K2={}, K2O=[], K2L=[]; let K2N=null, K2S=0, K2DRAW=0, K2REM=null;
const isK2=l=>!!l&&l.id[0]==="K";
/* o: n Name, d Satz für die Auswahl, hint Satz beim Start, c [hell, mittel, dunkel], icon(g,r,t), use(), pre(), post(inp), hold(inp), draw(ox,oy,t), under(ox,oy,t), ready() */
function k2G(id,o){ K2[id]=Object.assign({id,c:["#ffffff","#8fb4ff","#2a3a9c"]},o); K2O.push(id); }
/* Level bauen: A.f füllt Rechtecke (x0,x1,y0,y1,Zeichen), A.t schreibt nach rechts, A.v nach unten */
const K2_UP=6;
function k2L(gd,name,theme,w,h,fn){ const R=Array.from({length:h},()=>Array(w).fill(".")), A={w,h,f(x0,x1,y0,y1,c){ for(let y=Math.max(0,y0);y<=Math.min(h-1,y1);y++) for(let x=Math.max(0,x0);x<=Math.min(w-1,x1);x++) R[y][x]=c; },t(x,y,s){ [...s].forEach((c,i)=>{ if(c!==" "&&x+i<w&&y>=0&&y<h) R[y][x+i]=c; }); },v(x,y,s){ [...s].forEach((c,i)=>{ if(c!==" "&&y+i<h) R[y+i][x]=c; }); }}; fn(A);
  /* Luft nach oben, damit niemand aus dem Bild fliegt; Wände, die oben anstoßen, wachsen mit */ if(!/^(grav|mag)$/.test(gd)){ const z=R[0].map(c=>"#BIŹśŚĢ".includes(c)?c:"."); for(let i=0;i<K2_UP;i++) R.unshift(z.slice()); h+=K2_UP; }
  const nr=K2L.filter(q=>q.gd===gd).length+1, l={id:`K-${gd}-${nr}`,n:name,t:theme,w,h,d:rleEnc(R.map(r=>r.join("")).join("")),gd}; LV_BY_ID[l.id]=LEVELS.length; LEVELS.push(l); K2L.push(l); return l; }

// ---- Start, Rücksetzen --------------------------------------------
{ const p=startLevel; startLevel=function(src,opts){ const lv=opts&&opts.idx>=0?LEVELS[opts.idx]:null; K2N=lv&&lv.gd||null; k2Size(false); const r=p.apply(this,arguments); if(K2N){ L.gd=K2N; L.k2=L.k2||{}; L.k2.on=L.k2.on||{}; if(!L.k2.t0) L.k2.t0=1; const G=K2[K2N]; G.start&&G.start(); if(/-1$/.test(lv.id)) banner=0; } return r; }; }
{ const p=spawnPlayer; spawnPlayer=function(s){ k2Size(false); p(s); if(K2N){ k2Clean(); const G=K2[K2N]; G.spawn&&G.spawn(); } }; }
function k2Clean(){ if(K2REM) K2REM.gv=1; P.gv=1; P.big=false; if(coOn()&&CO.on&&L&&L.gd) k2Tell(0,0); }
/* Größe der Figur: nur das Größen-Gerät macht sie anders */
function k2Size(b){ PW=b?1.3:0.66; PH=b?1.84:0.92; }

// ---- Zeichen im Level ----------------------------------------------
//  ā ē ĩ Platten, Ā Ē Ĩ die Tore dazu; alles andere gehört zu einem Gerät
const K2_PL="āēĩ", K2_DO="ĀĒĨ", K2_PC=["#ffd23a","#5ff4ff","#ff7ad8"];
{ const p=mechDecode; mechDecode=function(ch,x,y){ if(!K2N) return p(ch,x,y); const k=L.k2||(L.k2={on:{},st:{}}); let i=K2_PL.indexOf(ch); if(i>=0){ (L.kpl||(L.kpl=[])).push({x,y:y+1,g:i}); return "."; } i=K2_DO.indexOf(ch); if(i>=0){ (L.kdo||(L.kdo=[])).push({x,y,g:i}); return "B"; } const G=K2[K2N], t=G.tile&&G.tile(ch,x,y,k); return t!=null?t:p(ch,x,y); }; }

/* Bild: beim Fliegen mehr Platz nach oben */
{ const p=updateCam; updateCam=function(){ if(L&&L.gd&&L.gd!=="grav"&&P&&!P.ground&&!P.win&&!MP.spec&&cam.ay!=null&&cam.ly===cam.y) cam.ay=Math.min(cam.ay,P.y-PH-2.4); p(); }; }
// ---- Schritt ------------------------------------------------------
const k2Me=()=>!!(L&&L.gd&&P&&!P.dead&&!P.win&&P.x>-50), k2Held=()=>keys.KeyX||keys.KeyJ||keys.ShiftLeft||keys.ShiftRight||[...pointers.values()].some(p=>p.role==="fire")||!!input.gdHeld;
{ const p=fire; fire=function(){ if(!L||!L.gd) return p(); if(!k2Me()||P.wait) return; const G=K2[L.gd]; if(P.gcd>0) return; if(G.use()===false){ P.gNo=0.25; SFX.k2no(); } }; }
{ const p=mechPre; mechPre=function(){ p(); if(!k2Me()) return; const G=K2[L.gd]; if(P.gcd>0) P.gcd-=TICK; if(P.gNo>0) P.gNo-=TICK; G.pre&&G.pre(); }; }
{ const p=mechHold; mechHold=function(inp){ if(k2Me()){ const G=K2[L.gd]; if(G.hold&&G.hold(inp)) return true; } return p(inp); }; }
{ const p=stepRest; stepRest=function(inp){ if(!L||!L.gd) return p(inp); const G=K2[L.gd]; G.rest&&G.rest(inp); p(inp); if(k2Me()&&G.post) G.post(inp); k2World(); }; }
/* zu zweit läuft die Welt weiter, auch wenn die eigene Figur aussetzt */
{ const p=coWorld; coWorld=function(){ p(); if(L&&L.gd) k2World(); }; }
{ const p=mpRunK; mpRunK=function(){ const v=p(); return L&&L.gd&&P&&P.rk?v*P.rk:v; }; }

// ---- Platten und Tore: offen, solange jemand (oder etwas) darauf steht ----
function k2World(){ if(!L.kpl||L.k2w===tick&&coOn()) return; L.k2w=tick; const S=L.k2; for(let i=0;i<L.kpl.length;i++){ const q=L.kpl[i], me=!P.dead&&!P.win&&P.ground&&P.x>-50&&Math.abs(P.x-q.x-0.5)<0.5+PW/2&&Math.abs(P.y-q.y)<0.12&&(!q.sw||P.big); const a="m"+i; if(coOn()){ if(!!me!==!!S.on[a]&&P.x>-50){ S.on[a]=me?1:0; const T=CO.k+coLead(); coSay(42,T,i,me?1:0); CO.at.push([T,()=>{ S.on["e"+i]=me?1:0; }]); } } else S.on["e"+i]=me?1:0; if(q.sw&&(S.on["e"+i]||S.on["h"+i])) S.on["l"+i]=1; /* schwere Platten rasten ein */ q.d=!!(S.on["l"+i]||S.on["e"+i]||S.on["h"+i]&&!(coOn()&&!coMateUp())||ents.some(e=>e.k==="plat"&&e.type==="zeit"&&!e.gone&&Math.abs(e.x+e.w/2-q.x-0.5)<0.85&&Math.abs(e.fy-q.y)<0.12)); }
  for(let g=0;g<3;g++){ if(!L.kpl.some(q=>q.g===g)) continue; const on=L.kpl.some(q=>q.g===g&&q.d), was=!!S.on["d"+g]; if(on===was) continue; if(!on&&(L.kdo||[]).some(d=>d.g===g&&P.x+PW/2>d.x&&P.x-PW/2<d.x+1&&P.y>d.y&&P.y-PH<d.y+1&&!P.dead)) continue; S.on["d"+g]=on?1:0; let near=false; for(const d of L.kdo||[]) if(d.g===g){ setTile(d.x,d.y,on?".":"B"); if(Math.abs(d.x-P.x)<16) near=true; } if(near) SFX.k2door(on); } }
SFX.k2no=()=>{ hiss(0.09,{vol:0.05,lp:700,lpTo:320,hp:200,at:0.004}); }; SFX.k2door=on=>{ clank(on?420:300,0,0.03,0.16,1900); hiss(0.3,{vol:0.05,lp:on?900:1500,lpTo:on?1800:500,hp:260,at:0.05}); };

// ---- Meldungen zwischen den Geräten ------------------------------
/* 40 Abdruck · 41 Felder weg · 42 Platte · 43 Ping · 44 Zustand der Figur */
{ const p=coDoW; coDoW=function(e,mine){ const [t,a,b,c,d,f]=e; if(t<40||t>49) return p(e,mine); if(!L||!L.gd) return; const G=K2[L.gd]; switch(t){
  case 40: CO.at.push([a,()=>k2Abdruck(b/100,c/100,d,mine?0:1)]); break;
  case 41: CO.at.push([a,()=>k2Weg(b,c,!0)]); break;
  case 42: if(mine) break; CO.at.push([a,()=>{ L.k2.on["h"+b]=c; }]); break;
  case 43: CO.at.push([a,()=>{ G.ping&&G.ping(b/100,c/100,true); }]); break;
  case 44: if(!mine){ K2REM=K2REM||{}; if(a===0) K2REM={gv:1}; else K2REM[["","gv","big","ph","gl"][a]]=b; } break; } }; }
const k2Tell=(a,b)=>{ if(coOn()&&CO.on&&!coAlone()) coSay(44,a,b); };
{ const p=coBegin; coBegin=function(c){ K2REM={gv:1}; p(c); }; }
/* Felder zerbrechen: bei beiden im selben Schritt */
function k2Break(x,y){ if(coOn()){ const T=CO.k+coLead(); coSay(41,T,x,y); } k2Weg(x,y); }
/* brüchige Wände zerfallen im Ganzen, auch wenn nur ein Stück getroffen wird */
function k2Weg(x,y){ const v=k2Raw(x,y); if(v===46) return; const Q=[[x,y]], S=new Set([x+","+y]); if(v===KT.C) for(let i=0;i<Q.length&&Q.length<60;i++) for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){ const X=Q[i][0]+a, Y=Q[i][1]+b, k=X+","+Y; if(X>=0&&X<L.W&&Y>=0&&Y<L.H&&k2Raw(X,Y)===v&&!S.has(k)){ S.add(k); Q.push([X,Y]); } } for(const q of Q) setTile(q[0],q[1],"."); if(!hear(x,y)) return; if(tick-(L.k2b||-99)>4){ L.k2b=tick; v===KT.C?SFX.shatter():SFX.k2knack(); trauma=Math.min(1,trauma+(v===KT.C?0.22:0.06)); } const n=Math.max(2,Math.min(7,Math.round(40/Q.length)));
  for(const [X,Y] of Q) for(let i=0;i<n;i++) parts.push({x:X+Math.random(),y:Y+Math.random(),vx:(Math.random()-.5)*7+P.vx*0.4,vy:-2-Math.random()*5,t:0,life:0.6,c:v===94||v===118?(i%2?"#dfe6ff":"#9aa8d4"):i%2?"#8c6650":"#d8a468",r:0.06+Math.random()*0.07,g:20}); }
SFX.k2knack=()=>{ hiss(0.09,{vol:0.07,lp:2400,lpTo:900,hp:500,at:0.003}); };

// ---- Bild ----------------------------------------------------------
{ const p=drawWorld; drawWorld=function(a){ K2DRAW=1; try{ p(a); } finally{ K2DRAW=0; } }; }
{ const p=drawMechUnder; drawMechUnder=function(ox,oy,t){ p(ox,oy,t); if(!L||!L.gd) return; k2Doors(ox,oy,t); const G=K2[L.gd]; G.under&&G.under(ox,oy,t); }; }
{ const p=drawMechOver; drawMechOver=function(ox,oy,t){ p(ox,oy,t); if(!L||!L.gd) return; const G=K2[L.gd]; G.draw&&G.draw(ox,oy,t); }; }
/* Platten und Energietore */
function k2Doors(ox,oy,t){ const T=TS, g=cx; for(const q of L.kpl||[]){ const X=(q.x-ox)*T, Y=(q.y-oy)*T; if(X<-T*2||X>SW+T) continue; const c=K2_PC[q.g], h=T*(q.d?0.06:0.17); if(!q.d) sHalo(g,X+T/2,Y-T*0.1,T*0.8,wHex(c).join(","),0.35+0.12*Math.sin(t*4)); g.fillStyle="#1a2050"; rr(g,X-T*0.12,Y-T*0.07,T*1.24,T*0.1,T*0.04); g.fill(); g.fillStyle=q.d?wMix(c,"#101538",0.35):c; rr(g,X+T*0.02,Y-T*0.05-h,T*0.96,h,T*0.05); g.fill(); g.fillStyle="rgba(255,255,255,.6)"; g.fillRect(X+T*0.1,Y-T*0.05-h,T*0.8,T*0.025); if(q.sw){ g.fillStyle="#101538"; g.fillRect(X+T*0.34,Y-T*0.03-h*0.75,T*0.32,h*0.45); } }
  for(const d of L.kdo||[]){ const X=(d.x-ox)*T, Y=(d.y-oy)*T; if(X<-T||X>SW||Y<-T||Y>SH) continue; const on=!!L.k2.on["d"+d.g], c=K2_PC[d.g], rgb=wHex(c).join(","); if(on){ g.fillStyle=`rgba(${rgb},.1)`; g.fillRect(X+T*0.1,Y,T*0.8,T); g.strokeStyle=`rgba(${rgb},.35)`; g.lineWidth=T*0.03; g.setLineDash([T*0.14,T*0.14]); g.strokeRect(X+T*0.1,Y,T*0.8,T); g.setLineDash([]); continue; } g.fillStyle="#141a4a"; g.fillRect(X,Y,T,T); g.fillStyle=sL(g,X,0,X+T,0,`rgba(${rgb},.35)`,`rgba(${rgb},.95)`,`rgba(${rgb},.35)`); g.fillRect(X+T*0.12,Y,T*0.76,T); g.fillStyle="rgba(255,255,255,.8)"; for(let i=0;i<3;i++){ const y=((i/3+t*0.5)%1)*T; g.fillRect(X+T*0.18,Y+y,T*0.64,T*0.035); } g.fillStyle="#2a3280"; g.fillRect(X,Y,T*0.12,T); g.fillRect(X+T*0.88,Y,T*0.12,T); } }
/* Figur: ohne Blaster in der Hand, und je nach Gerät kopfüber oder riesig */
let K2MATE=0; { const p=mpDrawRemotes; mpDrawRemotes=function(ox,oy){ K2MATE=1; try{ p(ox,oy); } finally{ K2MATE=0; } }; }
{ const p=drawAstronaut; drawAstronaut=function(x,y,o){ if(!K2DRAW||!L||!L.gd||!o.big||!("gun" in o)) return p(x,y,o); const q=K2MATE?K2REM||{}:P, V=K2MATE?K2VM:K2VI, dt=clamp((tick-(V.t??tick))/60,0,0.1); V.t=tick; const zg=q.gv<0?-1:1, zs=q.big?2:1; V.g=lerp(V.g??zg,zg,1-Math.exp(-dt*16)); V.s=lerp(V.s??zs,zs,1-Math.exp(-dt*18)); o=Object.assign({},o,{blaster:false}); const G=K2[L.gd]; if(G.pose&&G.pose(x,y,o,q,p)) return; cx.save(); const hh=0.92*zs*TS; cx.translate(x,y-hh/2); if(V.g<0.999){ cx.scale(1,Math.abs(V.g)<0.25?(V.g<0?-0.25:0.25):V.g); } cx.translate(0,hh/2); cx.scale(V.s,V.s); p(0,0,o); cx.restore(); }; }
const K2VI={}, K2VM={};
/* Knopf */
let K2HUD=0; { const p=drawHUD; drawHUD=function(){ K2HUD=1; try{ p(); } finally{ K2HUD=0; } if(L&&L.gd&&state==="play"&&!paused&&levelTime<7&&!P.win) k2Hint(); }; const q=drawItem; drawItem=function(type,x,y,t){ if(type!=="blaster"||!K2HUD||!L||!L.gd) return q(type,x,y,t); const g=ctrlGeom(), r=g.fr, G=K2[L.gd]; if(P.mega>0&&Math.abs(x)<1) return; k2Icon(G,x,y,r*0.62,performance.now()/1000,G.ready?!!G.ready():true); if(P.gNo>0){ cx.strokeStyle=`rgba(255,90,90,${(P.gNo*4).toFixed(2)})`; cx.lineWidth=r*0.12; cx.beginPath(); cx.arc(x,y,r,0,7); cx.stroke(); } }; }
function k2Icon(G,x,y,r,t,ok){ cx.save(); cx.translate(x,y); if(ok===false) cx.globalAlpha*=0.35; cx.lineCap=cx.lineJoin="round"; G.icon(cx,r,t); cx.restore(); }
function k2Hint(){ const G=K2[L.gd], S=SH, t=levelTime, a=Math.min(1,t*3,(7-t)*2), z=S*0.045; if(!/-1$/.test(LEVELS[lvlIdx].id)) return; cx.save(); cx.globalAlpha=clamp(a,0,1); cx.font=font(z,900); const w=Math.min(SW*0.72,cx.measureText(G.hint).width+S*0.17), y=S*0.27; cx.fillStyle="rgba(16,26,82,.82)"; hullPath(cx,SW/2-w/2,y-S*0.05,w,S*0.1,S*0.02); cx.fill(); k2Icon(G,SW/2-w/2+S*0.055,y,S*0.032,t); hgText(G.hint,SW/2+S*0.035,y+S*0.003,z,"#fff","center",900,w-S*0.13); cx.restore(); }

// ---- Fortschritt, Karte, Ergebnis ----------------------------------
{ const p=startWin; startWin=function(r){ const m=save.map, k2=isK2(LEVELS[playOpts.idx]); p(r); if(k2){ mapPending=null; save.map=m; persist(); } }; }
const k2On=()=>!!(L&&L.gd)&&["play","over","complete"].includes(state);
{ const p=goMap; goMap=function(){ if(k2On()) return showK2(); return p(); }; }
{ const p=coLobby; coLobby=function(){ if(state==="k2"&&!MP.inGame) return; return p(); }; }
{ const p=starsTotal; starsTotal=function(){ let n=0,m=0; for(const l of LEVELS){ if(isK2(l)) continue; const c=lvStarCount(l.id); m+=c; n+=idStars(l.id).slice(0,c).filter(Boolean).length; } return [n,m]; }; }
function k2Next(id){ const i=K2L.findIndex(l=>l.id===id); return i>=0&&i+1<K2L.length?K2L[i+1].id:null; }
function k2Go(id){ const i=LV_BY_ID[id]; if(i==null) return; audioInit(); if(coRoom()&&coMate()&&!coAlone()){ if(!MP.host){ CO.kw=[Date.now()%1e9,i]; mpSendPresence(true); return; } goFull(); mpHostSet({seq:MP.hcfg.seq+1,ph:"play",back:0,co:Object.assign({},MP.hcfg.co,{id,h:MP.myPeer,t0:Math.round(mpClock()+1700),fb:0})}); return; } goFull(); hideUI(); pointers.clear(); updateMoveFromPointers(); startLevel(decodeLevel(LEVELS[i]),{idx:i}); }
{ const p=mpBuildPresence; mpBuildPresence=function(){ const q=p(); if(coRoom()&&!MP.host&&CO.kw) q.kw=CO.kw; return q; }; }
{ const p=coWishes; coWishes=function(){ p(); const r=coMate(), m=r&&r.pres.kw; if(!MP.host||!Array.isArray(m)) return; if(CO.kwP!==r.peer){ CO.kwP=r.peer; CO.kwS=m[0]; if(Date.now()%1e9-m[0]>4000) return; CO.kwS=0; } if(m[0]===CO.kwS) return; CO.kwS=m[0]; if(MP.inGame) return; const l=LEVELS[m[1]|0]; if(isK2(l)) k2Go(l.id); }; }
{ const p=coAsk; coAsk=function(v){ const o=MP.hcfg&&MP.hcfg.co, id=o&&o.id; if(!coOn()||!MP.host||state==="play"||!id||id[0]!=="K"||v>2) return p(v); const z=v===2?k2Next(id):id; if(z&&!coAlone()) k2Go(z); else mpHostSet({ph:"lobby",back:1}); }; const q=coNext; coNext=function(){ const o=MP.cfg&&MP.cfg.co; if(o&&o.id&&o.id[0]==="K"){ const z=k2Next(o.id); return z?[0,0]:null; } return q(); }; }

// ---- Auswahl -------------------------------------------------------
const K2M={at:0,y:0};
function showK2(){ hideUI(); state="k2"; paused=false; K2M.at=0; pointers.clear(); } MUS_STATES.add("k2");
{ const p=drawTitle; drawTitle=function(dt){ if(state==="k2") return drawK2(dt); return p(dt); }; }
function drawK2(dt){ titleT+=dt; K2M.at+=dt; drawMenuBG(titleT); uiButtons=[]; const S=SH, m=S*0.045+SAFE*DPR, my=S*0.035+SAFE_T*DPR, bs=Math.min(S*0.105,64*DPR), t=titleT, room=coRoom();
  uiButtons.push({x:m,y:my,w:bs,h:bs,act:()=>room?(K2N=null,L=L&&L.gd?null:L,goMap()):showModes()}); edIconBtn({x:m,y:my,w:bs,h:bs},q=>{ cx.beginPath(); cx.moveTo(q*0.12,-q*0.2); cx.lineTo(-q*0.12,0); cx.lineTo(q*0.12,q*0.2); cx.stroke(); }); hgText("Campaign 2",m+bs+S*0.03,my+bs*0.4,S*0.058,"#fff","left",900,SW*0.4); hgText(room&&coMate()?`Together with ${coName()}`:"One gadget per world. Test levels",m+bs+S*0.03,my+bs*0.88,S*0.032,"#ffd98a","left",800,SW*0.45);
  if(!room) button("Co-op",SW-m-S*0.17,my+bs/2,S*0.34,bs*0.9,()=>coInvite());
  const PG=6, pg=Math.max(1,Math.ceil(K2O.length/PG)), rows=2, col=3, g=S*0.022, y0=my+bs+S*0.035, W=SW-2*m, H=S-y0-S*(pg>1?0.105:0.04)-SAFE_B*DPR*0.5, cw=(W-g*(col-1))/col, ch=Math.min(S*0.4,(H-g*(rows-1))/rows); K2M.p=clamp(K2M.p||0,0,pg-1);
  if(pg>1){ const y=S-S*0.055-SAFE_B*DPR*0.5, w=S*0.13, h=S*0.082, go=d=>()=>{ K2M.p=(K2M.p+d+pg)%pg; K2M.at=0; }; button("‹",SW/2-S*0.2,y,w,h,go(-1)); button("›",SW/2+S*0.2,y,w,h,go(1)); for(let i=0;i<pg;i++){ cx.fillStyle=i===K2M.p?"#ffd98a":"rgba(255,255,255,.35)"; cx.beginPath(); cx.arc(SW/2+(i-(pg-1)/2)*S*0.045,y,S*(i===K2M.p?0.012:0.009),0,7); cx.fill(); } }
  K2O.slice(K2M.p*PG,K2M.p*PG+PG).forEach((id,i)=>{ const G=K2[id], x=m+(i%col)*(cw+g), y=y0+Math.floor(i/col)*(ch+g), e=1-Math.pow(1-clamp((K2M.at-i*0.03)/0.3,0,1),3), c=G.c; cx.save(); cx.globalAlpha=e; cx.fillStyle="rgba(6,10,34,.5)"; hullPath(cx,x,y+S*0.01,cw,ch,S*0.024); cx.fill(); hullPath(cx,x,y,cw,ch,S*0.024); cx.fillStyle=sL(cx,x,y,x+cw,y+ch,wMix(c[2],"#1a2674",0.35),"#16206a"); cx.fill(); cx.strokeStyle=c[1]; cx.lineWidth=S*0.005; cx.stroke();
    const r=Math.min(ch*0.17,cw*0.1); sHalo(cx,x+r*1.75,y+r*1.8,r*2,wHex(c[1]).join(","),0.3); cx.fillStyle="rgba(10,16,64,.7)"; cx.beginPath(); cx.arc(x+r*1.75,y+r*1.8,r*1.3,0,7); cx.fill(); k2Icon(G,x+r*1.75,y+r*1.8,r*0.8,t); hgText(G.n,x+r*3.5,y+r*1.25,Math.min(S*0.05,ch*0.19),"#fff","left",900,cw-r*4); 
    { const z=Math.min(S*0.028,ch*0.095), w=cw-r*3.9, q=G.d.split(" "), Z=[""]; cx.font=font(z,800); for(const a of q){ const l=Z[Z.length-1]; if(cx.measureText(l+" "+a).width>w&&l) Z.push(a); else Z[Z.length-1]=l?l+" "+a:a; } Z.slice(0,2).forEach((l,k)=>hgText(l,x+r*3.5,y+r*2.35+k*z*1.18,z,c[0],"left",800,w)); }
    K2L.filter(l=>l.gd===id).slice(0,2).forEach((l,k)=>{ const bw=(cw-r*0.9*2-g*0.6)/2, bh=ch*0.36, bx=x+r*0.9+k*(bw+g*0.6), by=y+ch-bh-r*0.6, s=idStars(l.id), done=idDone(l.id), nS=lvStarCount(l.id); uiButtons.push({x:bx,y:by,w:bw,h:bh,act:()=>k2Go(l.id)}); cx.fillStyle="rgba(8,12,50,.55)"; hullPath(cx,bx,by+S*0.006,bw,bh,S*0.014); cx.fill(); cx.fillStyle=sL(cx,0,by,0,by+bh,done?"#3fbf7c":"#5c8cff",done?"#1c8a52":"#2f57d6"); hullPath(cx,bx,by,bw,bh,S*0.014); cx.fill(); hgText(l.n,bx+bw/2,by+bh*(nS?0.36:0.52),Math.min(S*0.034,bh*0.34),"#fff","center",900,bw*0.9); for(let j=0;j<nS;j++) icStar(cx,bx+bw/2+(j-(nS-1)/2)*bh*0.36,by+bh*0.74,bh*0.15,!!s[j],"rgba(255,255,255,.35)"); }); cx.restore(); }); }
/* Zugang, solange es ein Versuch ist: im Entwicklermodus bei den Spielarten und auf der Karte */
{ const p=drawModes; drawModes=function(dt){ p(dt); if(DEV&&!ptRoom()&&K2L.length){ const S=SH, bs=Math.min(S*0.105,64*DPR), w=S*0.42, m=S*0.045+SAFE*DPR; button("Campaign 2",SW-m-S*0.42-w/2-S*0.03,S*0.035+SAFE_T*DPR+bs/2,w,bs*0.92,()=>{ audioInit(); showK2(); },true); } }; const q=drawMap; drawMap=function(dt){ q(dt); if(DEV&&K2L.length&&!MAP.reveal){ const S=SH, m=S*0.04+SAFE*DPR, my=S*0.04+SAFE_T*DPR, bs=Math.min(S*0.11,64*DPR); coBtn(m+bs+S*0.02,my+bs*0.08,S*0.34,bs*0.84,"Campaign 2",()=>{ audioInit(); showK2(); }); } }; }
