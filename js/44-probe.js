// ================================================================
//  RUCKSACK: jeder Skin trägt das gewählte Jetpack sichtbar auf dem Rücken, die Flamme kommt aus dessen Düse.
//  PROBEWELT: „Try“ im Shop öffnet ein kleines Übungslevel mit dem gewählten Teil (oder dem ganzen Set), ohne es zu kaufen.
// ================================================================
/* Seitenansicht, Mitte bei x,y, Höhe ~0.46; Farbe wie im Shop */
function drawBackPack(g,T,x,y,s,id){ const a=PACK_COL[id]||PACK_COL.std; g.save(); g.translate(T*x,T*y); g.scale(T*s,T*s);
  /* hinterer Tank */ g.fillStyle=sL(g,-0.15,0,0.02,0,"#8d97b8","#6a7497"); rr(g,-0.145,-0.2,0.15,0.36,0.065); g.fill();
  /* Düse */ g.fillStyle=sL(g,-0.08,0,0.08,0,"#7d87a6","#4b5474","#343b58"); g.beginPath(); g.moveTo(-0.045,0.17); g.lineTo(0.045,0.17); g.lineTo(0.075,0.25); g.lineTo(-0.075,0.25); g.fill();
  /* vorderer Tank */ g.fillStyle=sL(g,-0.1,0,0.1,0,"#ffffff","#dde3f2","#97a2c4"); rr(g,-0.095,-0.23,0.19,0.43,0.085); g.fill(); g.save(); g.clip(); g.fillStyle=sL(g,-0.1,0,0.1,0,shade(a,0.35),a,shade(a,-0.3)); g.fillRect(-0.1,-0.24,0.2,0.12); g.fillRect(-0.1,0.07,0.2,0.05); g.restore();
  g.fillStyle="rgba(255,255,255,.7)"; rr(g,-0.062,-0.19,0.026,0.24,0.013); g.fill(); g.fillStyle="#2b3352"; rr(g,-0.012,-0.075,0.07,0.09,0.018); g.fill(); g.fillStyle=shade(a,0.2); rr(g,0.004,-0.058,0.038,0.03,0.008); g.fill(); g.restore(); }
/* Lage je Figur: x, y, Größe; v = vor der Figur (über Umhang, Flügeln oder einem gemalten Rucksack) */
const BACK={_:[-0.27,-0.5,0.95],pluto:[-0.275,-0.5,1.02,1],cat:[-0.275,-0.5,0.98,1],gold:[-0.275,-0.5,1.02,1],
 sun:[-0.25,-0.47,0.9,1],yeti:[-0.4,-0.5,1.05],golem:[-0.35,-0.5,1.05],storm:[-0.3,-0.48,0.95],ringknight:[-0.28,-0.48,0.92],diver:[-0.28,-0.42,0.92,1],voidwalker:[-0.27,-0.46,0.92,1],
 dragon:[-0.29,-0.46,0.9,1],phantom:[-0.33,-0.42,0.92,1],cloud:[-0.35,-0.38,0.92,1],eclipse:[-0.27,-0.47,0.9,1],fox:[-0.27,-0.5,0.92,1],axo:[-0.26,-0.49,0.92,1],mecha:[-0.27,-0.47,0.9,1],venom:[-0.26,-0.48,0.9,1],samurai:[-0.28,-0.5,0.95],phoenix:[-0.27,-0.45,0.88,1],valkyrie:[-0.25,-0.46,0.88,1],king:[-0.25,-0.45,0.9,1],quasar:[-0.26,-0.46,0.9,1]};
const backOf=id=>BACK[id]||BACK._;

// ---- Probewelt ----
const TRY={slots:null,name:""};
const tryOn=()=>!!(playOpts&&playOpts.tryOut&&TRY.slots&&(state==="play"||state==="complete"||state==="over"));
for(const k of ["buddy","rocket","jet"]){ const p=COSM[k].cur; COSM[k].cur=()=>tryOn()&&TRY.slots[k]||p(); }
{ const p=curSkin; curSkin=function(){ return tryOn()&&TRY.slots.skin||p(); }; }
{ const p=curBlaster; curBlaster=function(){ return tryOn()&&TRY.slots.blaster||p(); }; }
const TRY_ROWS=(()=>{ const W=58, H=16, g=Array.from({length:H},()=>Array(W).fill(".")), put=(x,y,s)=>[...s].forEach((c,i)=>{ g[y][x+i]=c; });
  for(let x=0;x<W;x++) for(let y=12;y<H;y++) g[y][x]="#"; for(let y=0;y<12;y++){ g[y][0]="B"; g[y][W-1]="B"; }
  put(4,11,"S"); put(15,8,"K"); put(22,9,"-----"); put(29,6,"-----"); put(36,9,"-----"); put(51,11,"F"); return g.map(r=>r.join("")); })();
const TRY_DUMMY=[[10,12],[19,12],[31,6],[34,12],[43,12]];
function tryStart(slots,name){ if(MP.inGame||MP.wardBack) return; SFX.click(); goFull(); TRY.slots=slots; TRY.name=name; hideUI(); pointers.clear(); updateMoveFromPointers(); state="play"; startLevel({name:"",theme:"krater",rows:TRY_ROWS},{tryOut:true,test:true}); }
function tryLeave(){ pointers.clear(); updateMoveFromPointers(); paused=false; playOpts={}; TRY.slots=null; hideUI(); state="hangar"; HG.drag=null; }
{ const p=startLevel; startLevel=function(src,opts){ const r=p.apply(this,arguments); if(playOpts.tryOut){ L.world=1; const dy=L.H-TRY_ROWS.length; for(const [x,y] of TRY_DUMMY) ents.push({k:"enemy",type:"dummy",alive:true,x:x+0.5,y:y+dy,ox:x+0.5,oy:y+dy,sx:x+0.5,sy:y+dy,vx:0,vy:0,w:0.8,h:1.25,t:0,dir:-1,ground:true,wob:0,wv:0,hits:0,down:0}); } return r; }; }
/* Übungsfigur: steckt Treffer weg, kippt nach dem dritten um und steht wieder auf */
function dummyHit(e,stomp){ if(e.down>0||e.cool>0) return; e.cool=0.12; e.hits++; const d=stomp?0:P.x<e.x?1:-1; e.wv+=d*9+(stomp?2:0); e.sq=stomp?1:0.4; SFX.stomp(); sparkle(e.x,e.y-0.9,"#ffd45a",9); if(e.hits>=3){ e.hits=0; e.down=1.6; e.fall=d||1; } }
{ const p=updateEnt; updateEnt=function(e){ if(e.type!=="dummy") return p(e); e.ox=e.x; e.oy=e.y; e.t+=TICK; e.cool=Math.max(0,(e.cool||0)-TICK); e.sq=Math.max(0,(e.sq||0)-TICK*4); if(e.down>0){ e.down-=TICK; e.wob=lerp(e.wob,e.fall*1.45,0.16); e.wv=0; e.hidden=true; return; } e.hidden=false; e.wv+=(-e.wob*160-e.wv*7)*TICK; e.wob+=e.wv*TICK;
    if(!P.dead&&P.vy>0&&Math.abs(P.x-e.x)<(PW+e.w)/2&&P.y>e.y-e.h&&P.oy<=e.y-e.h+0.35){ dummyHit(e,true); P.airJumps=1; P.vy=-V_JUMP*0.72; P.y=e.y-e.h; P.sqT=0.88; if(readInput().jumpHeld||tick-P.lastPress<=BUFFER){ P.vy=-V_JUMP; P.lastPress=-999; } } }; }
{ const p=killEnemy; killEnemy=function(e,flip){ if(e.type==="dummy") return dummyHit(e,false); return p.apply(this,arguments); }; }
{ const p=drawEnemy; drawEnemy=function(e,sx,sy){ if(e.type!=="dummy") return p(e,sx,sy); const g=cx, T=TS, q=e.sq||0; sOval(g,sx,sy,T*0.36,T*0.07,"rgba(20,10,50,.28)"); g.save(); g.translate(sx,sy); g.scale(T,T);
    g.fillStyle=sL(g,-0.3,0,0.3,0,"#8f9ac8","#5a659a","#3c4576"); rr(g,-0.3,-0.14,0.6,0.14,0.05); g.fill(); g.rotate(clamp(e.wob,-1.5,1.5)); g.scale(1+q*0.12,1-q*0.16);
    /* Feder */ g.strokeStyle="#c9d2ee"; g.lineWidth=0.05; g.lineJoin="round"; g.beginPath(); for(let i=0;i<=6;i++) g.lineTo((i%2?1:-1)*0.09,-0.13-i*0.045); g.stroke();
    /* Zielscheibe mit Gesicht */ const R=0.42, y=-0.82; for(const [r,c] of [[R,"#ffffff"],[R*0.86,"#f0483a"],[R*0.62,"#ffffff"],[R*0.4,"#f0483a"]]) sOval(g,0,y,r,r,c); sOval(g,0.03,y+0.04,R*0.98,R*0.98,"rgba(60,10,60,.10)"); g.strokeStyle="#9a2030"; g.lineWidth=0.03; g.beginPath(); g.arc(0,y,R,0,7); g.stroke();
    const X=e.down>0||e.cool>0; g.strokeStyle=g.fillStyle="#2a1740"; g.lineWidth=0.05; g.lineCap="round"; for(const s of [-1,1]){ const ex=s*0.13, ey=y-0.06; if(X){ g.beginPath(); g.moveTo(ex-0.045,ey-0.045); g.lineTo(ex+0.045,ey+0.045); g.moveTo(ex+0.045,ey-0.045); g.lineTo(ex-0.045,ey+0.045); g.stroke(); } else sOval(g,ex,ey,0.042,0.06,"#2a1740"); } g.beginPath(); if(X) g.arc(0,y+0.17,0.05,0,7); else g.arc(0,y+0.08,0.1,0.35,2.8); g.stroke(); g.lineCap="butt"; g.restore(); }; }
/* Rakete gestartet: danach geht es von vorn los */
{ const p=drawComplete; drawComplete=function(){ if(playOpts.tryOut){ restartLevel(); return; } return p(); }; }
{ const p=edResume; edResume=function(){ if(playOpts.tryOut) return tryLeave(); return p(); }; }
{ const p=drawPencil; drawPencil=function(s){ if(state==="play"&&playOpts.tryOut){ cx.save(); cx.lineWidth=s*0.1; cx.lineCap=cx.lineJoin="round"; cx.beginPath(); cx.moveTo(s*0.08,-s*0.18); cx.lineTo(-s*0.1,0); cx.lineTo(s*0.08,s*0.18); cx.stroke(); cx.restore(); return; } return p.apply(this,arguments); }; }
/* Anzeige: nur Name und Knöpfe, keine Herzen, Münzen oder Sterne */
{ const p=drawHUD; drawHUD=function(){ if(!playOpts.tryOut) return p(); const di=cx.drawImage, S=SH; p(); const s=Math.min(SH*0.075,46*DPR), z=S*0.045; cx.save(); cx.font=font(z,900); const t="Trying: "+TRY.name, w=cx.measureText(t).width+S*0.06, x=SW/2-w/2, y=S*0.03+SAFE_T*DPR; cx.fillStyle="rgba(16,26,82,.78)"; hullPath(cx,x,y,w,S*0.08,S*0.02); cx.fill(); cx.restore(); hgText(t,SW/2,y+S*0.042,z,"#fff","center",900); }; }
/* Knopf im Shop, links neben dem Kaufen */
const tryOk=()=>!MP.inGame&&!MP.wardBack;
function tryBtn(px,pw,y,h,slots,name){ if(tryOk()) button("Try",px+pw*0.19,y,pw*0.24,h,()=>tryStart(slots,name)); }
