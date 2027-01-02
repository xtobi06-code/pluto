// ================================================================
//  ZU ZWEIT: ALLES VOM ANDEREN SEHEN
//  Was die eigene Figur im Bild verändert (Pusteblumen-Schirm, Luftblase, Sprungsterne, Riss-Schweif, Kanone, Schutz, Blinken …), sieht man auch beim anderen.
//  Regel: Zeichnet etwas nur für P, gehört es hierher. Zustand reist mit jeder Bewegungsmeldung mit (coZst), Einmaliges als flüchtige Meldung 113.
//  Prüfung: tools/pruefung/partnerbild.py
// ================================================================
/* Zustand als drei Zahlen: Bits, eine Zeit, eine Nummer */
function coZst(){ const an=P.dead||P.hidden?0:P.vine?1:P.bub?2:P.pte?3:P.pgn?4:P.rx?5:P.kan?6:P.baN?7:0; const nr=an===7?P.baN:an===1?P.vine:an===2?P.bub:an===3?P.pte.id||0:an===4?P.pgn:an===6?P.kan:0;
  const zt=an===7?P.baO||0:an===4?P.pga:an===5?(P.rh>0?Math.sin((1-P.rh/RX_HO)*Math.PI)*1.5:0):P.pus>0?P.pus:P.pgw>0?P.pgw:0; return [(P.inv>0?1:0)|(P.jl||0)<<1|(P.wlC||0)<<3|an<<6|(P.pus>0?512:0)|(P.pgw>0&&!P.pgn?1024:0),Math.round(zt*100)/100,nr]; }
const coXb=q=>{ const x=q&&q.xb; if(!x) return null; const b=x[0]|0; return {inv:b&1,jl:b>>1&3,wlC:b>>3&7,an:b>>6&7,pus:b&512?x[1]:0,pgw:b&1024?x[1]:0,zt:x[1]||0,nr:x[2]||0}; };
/* der sichtbare andere: Stelle, Zustand, Tempo; sonst null */
function coMateBild(){ if(!coOn()||!CO.on) return null; const r=coMate(), q=r&&r.cur; if(!q||q.fl&6) return null; return {x:q.x,y:q.y,vx:r.mvx||0,vy:r.mvy||0,ground:!!(q.fl&256),pl:r.pl,...coXb(q)}; }
/* Hängt er an etwas Beweglichem, das hier in der Gegenwart gezeichnet wird, dann genau daran und nicht dort, wo er vor einer Zehntelsekunde war */
function coAnker(z){ switch(z.an){
  case 1: { const v=L.vines&&L.vines[z.nr-1]; if(!v) return null; const [x,y]=vineEnd(v); return [x,y+0.85]; }
  case 2: { const i=Math.floor(z.nr/1e6)-1, v=L.vents&&L.vents[i], b=v&&[0,1,2,3,4].map(j=>bubNow(v,j)).find(q=>q.id===z.nr%1e6); if(!b) return null; const [x,y]=bubPos(v,b); return [x,y+0.5]; }
  case 3: { const e=CO.ids.get(z.nr); return e&&e.alive&&!e.gone?[e.x+e.dir*0.05,e.y+PH+0.12]:null; }
  case 4: { const q=L.pag&&L.pag[z.nr-1]; if(!q) return null; const [s,u]=pgLage(q), w=u<0?(s?0:Math.PI):pgWink(s,u); return [q.hx+Math.cos(w)*z.zt,q.y-Math.sin(w)*z.zt]; }
  case 5: { const e=L.boss; return e&&e.alive&&bossW(e)===21?[e.x-0.25*(e.dir||1),e.y-2.95-z.zt]:null; }
  case 7: { const e=L.baM&&baE(z.nr-1); if(!e||e.aus) return null; const o=clamp(z.zt,-1,1); return [e.x+o,e.y-BA_R-Math.sqrt(BA_R*BA_R-o*o)]; }
  case 6: { const e=L.boss; if(!e||bossW(e)!==22) return null; const m=rmMund(e,z.nr-1); return [m[0]-m[2]*0.5,m[1]-m[3]*0.5+PH*0.45]; } } return null; }
{ const p=coShow; coShow=function(dt){ const r=coMate(), alt=r&&r.cur; p(dt); const q=r&&r.cur; if(!q||P.win) return; const z=coXb(q);
    if(z&&z.an&&!(q.fl&6)){ const a=coAnker(z), nah=a&&Math.hypot(a[0]-q.x,a[1]-q.y)<5; if(nah){ if(r.anN!==z.an*1e8+z.nr){ r.anN=z.an*1e8+z.nr; r.anO=alt?[clamp(alt.x-a[0],-2,2),clamp(alt.y-a[1],-2,2)]:[0,0]; } const k=Math.exp(-dt*9); r.anO[0]*=k; r.anO[1]*=k; q.x=a[0]+r.anO[0]; q.y=a[1]+r.anO[1]; } } else { if(r.anN){ r.anN=0; r.abO=alt?[clamp(alt.x-q.x,-2,2),clamp(alt.y-q.y,-2,2)]:null; } if(r.abO){ const k=Math.exp(-dt*9); r.abO[0]*=k; r.abO[1]*=k; q.x+=r.abO[0]; q.y+=r.abO[1]; if(Math.abs(r.abO[0])+Math.abs(r.abO[1])<0.02) r.abO=null; } }
    if(alt&&dt>0){ const f=1-Math.exp(-dt*14), vx=clamp((q.x-alt.x)/dt,-30,30), vy=clamp((q.y-alt.y)/dt,-30,30); r.mvx=lerp(r.mvx||0,vx,f); r.mvy=lerp(r.mvy||0,vy,f); }
    coMateFx(r,q,z,dt); }; }
/* Stauchen beim Landen, Strecken beim Absprung, Staub, Leuchtspur: aus seiner Bewegung abgelesen */
function coMateFx(r,q,z,dt){ const da=!(q.fl&6), g=!!(q.fl&256), F=r.fx||(r.fx={g:true,s:1,v:0,t:0,pus:0}); F.t+=dt; if(!da){ F.g=true; F.s=1; F.v=0; return; } const nah=hear(q.x,q.y);
  if(!g) F.v=Math.max(F.v*0.98,r.mvy||0); if(g&&!F.g){ F.s=F.v>9?0.72:0.86; if(nah&&F.v>9) dust(q.x,q.y,6); F.v=0; } else if(!g&&F.g&&(r.mvy||0)<-4){ F.s=1.16; if(nah) dust(q.x,q.y,3); } F.g=g; F.s+=(1-F.s)*(1-Math.exp(-dt*11)); if(!q.sy){ q.sy=F.s; q.sx=2-F.s; q.fx=1; }
  if(!z||!nah) return; const T=(F.n=(F.n||0)+dt)>0.13; if(T) F.n=0; if(z.pus>0){ if(!F.pus) coPustet(q.x,q.y-PH/2); if(T) parts.push({x:q.x+(Math.random()-.5)*0.5,y:q.y-1.7,vx:-(r.mvx||0)*0.1,vy:0.3,t:0,life:0.8,c:"#ffffff",r:0.045}); } F.pus=z.pus>0;
  if(T&&q.fl&64&&!g) parts.push({x:q.x,y:q.y,vx:0,vy:0.5,t:0,life:0.35,c:"#9fd0ff",r:0.07}); if(T&&q.fl&32) parts.push({x:q.x+(Math.random()-.5)*0.6,y:q.y-Math.random()*PH,vx:0,vy:-0.6,t:0,life:0.5,c:["#ff9ee3","#ffd45a","#8fe9ff"][(F.t*8|0)%3],r:0.08,star:true}); }
const coPustet=(x,y)=>{ for(let i=0;i<14;i++) parts.push({x:x+(Math.random()-.5)*0.6,y:y+(Math.random()-.5)*0.6,vx:(Math.random()-.5)*3,vy:-0.6-Math.random()*2,t:0,life:1.2,c:"#ffffff",r:0.05,g:1}); };
/* Blinken nach einem Treffer */
{ const p=mpDrawRemotes; mpDrawRemotes=function(ox,oy){ const r=coOn()&&coMate(), q=r&&r.cur; if(!q||!(q.fl&6)&&!(q.xb&&q.xb[0]&1&&(tick>>2)&1)){ return p(ox,oy); } if(q.fl&6) return p(ox,oy); const f=q.fl; q.fl|=4; try{ p(ox,oy); } finally{ q.fl=f; } }; }
/* über der Figur: Schirm, Sprungsterne, Riss-Schweif, Kanonenrohr */
{ const p=drawMechOver; drawMechOver=function(ox,oy,t){ p(ox,oy,t); const m=coMateBild(); if(!m||!L) return; if(m.pus>0) puBild(m,ox,oy,t); if(m.jl&&!m.ground) jlBild(m,ox,oy,t); if(m.wlC) wlSpur(m,ox,oy,t); if(m.an===6&&L.boss&&bossW(L.boss)===22&&L.boss.ax0!=null) kanBild(L.boss,m.nr-1,ox,oy); }; }
/* Einmaliges: Wackelpudding, Bumper, Riss */
{ const p=coPost; coPost=function(){ p(); if(!CO.on||P.x<-50) return; (L.jly||[]).forEach((q,i)=>{ if(q.w===1&&!q.wCo) coQuick(113,1,i,0,0,0); q.wCo=0; }); (L.nb||[]).forEach((q,i)=>{ if(q.an===1&&!q.wCo) coQuick(113,2,i,0,0,0); q.wCo=0; }); };
  const w=wlDurch; wlDurch=function(q){ const x=P.x, y=P.y; w(q); if(coOn()&&!CO.rx) coQuick(113,3,Math.round(x*100)/100,Math.round(y*100)/100,Math.round(P.x*100)/100,Math.round(P.y*100)/100); };
  const f=coFast; coFast=function(e){ if(e[0]!==113) return f(e); const [,a,b,c,d,g]=e; if(!L) return; if(a===1&&L.jly&&L.jly[b]){ const q=L.jly[b]; q.w=0.99; if(hear(q.x,q.y)){ for(let i=0;i<8;i++) parts.push({x:q.x+(Math.random()-.5)*1.4,y:q.y-0.9,vx:(Math.random()-.5)*6,vy:-1-Math.random()*4,t:0,life:0.45,c:["#ffffff","#ffd0e4","#ffe07c"][i%3],r:0.08,g:16}); } } else if(a===2&&L.nb&&L.nb[b]){ const q=L.nb[b]; q.an=0.99; if(hear(q.x,q.y)) sparkle(q.x,q.y,"#ffe45c",7); } else if(a===3){ for(const [x,y] of [[b,c],[d,g]]) if(hear(x,y)) for(let i=0;i<10;i++){ const w=Math.random()*6.283; parts.push({x,y:y-PH/2,vx:Math.cos(w)*5,vy:Math.sin(w)*5,t:0,life:0.35,c:i%2?"#aef2ff":"#ffc27a",r:0.08}); } } }; }
