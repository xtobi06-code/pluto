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

function goSolar(){ hideUI(); state="solar"; paused=false; SOL.pos=SOL.target=MAP.w; SOL.sys=sysOf(MAP.w); SOL.gal=null; SOL.warp=null; SOL.vel=0; SOL.lp=null; SOL.zoom=null; SOL.enter=0; SOL.drag=null; ensureBG("krater"); }
function solSelect(i){ solGo(clamp(i,0,solCount()-1)); }
function solEnter(i){ if(i>=WORLDS.length){ SOL.shake=0.4; SFX.bump(); return; } uiClick(); /* gesperrte Welten darf man ansehen */ if(MAP.w!==i){ MAP.w=i; MAP.cur=MAP.sel=0; save.map={w:i,cur:0}; persist(); }
  SOL.zoom={i,t:0}; }

function updateSolar(dt){
  SOL.t+=dt; if(SOL.shake>0) SOL.shake-=dt;
  if(!SOL.drag||!SOL.drag.moved){ /* ein Tipp hält den Flug nicht an, erst echtes Wischen */ const w=13, d=SOL.pos-SOL.target, v=SOL.vel*60, h=Math.min(dt,0.05), e=Math.exp(-w*h), c=v+w*d; /* zügig hin, ohne Nachfedern (kritisch gedämpft, exakt gerechnet) */
    let p=SOL.target+(d+c*h)*e; SOL.vel=(v-w*c*h)*e/60; if((p-SOL.target)*d<0){ p=SOL.target; SOL.vel=0; } { const st=solLim(); SOL.pos=clamp(p,st[0]-0.3,st[1]+0.3); } }
  if(SOL.zoom){ SOL.zoom.t+=dt*1.6; if(SOL.zoom.t>=1){ const i=SOL.zoom.i; SOL.zoom=null; goMap(); MAP.w=i; ensureBG(WORLDS[i].theme); MAP.fadeIn=1; } }
}

// Eingabe: Wischen mit Schwung, Tippen wählt bzw. betritt
function solDown(x,y,id){ if(SOL.zoom||SOL.warp) return; SOL.drag={id,x0:x,y0:y,x,pos0:SOL.pos,lastX:x,lastT:performance.now(),v:0,moved:false}; }
function solMove(x,y,id){ const d=SOL.drag; if(!d||d.id!==id) return; const now=performance.now(), sp=solSpacing();
  if(!d.moved){ if(Math.abs(x-d.x0)<=8*DPR) return; d.moved=true; d.x0=d.lastX=x; d.lastT=now; d.pos0=SOL.pos; d.v=0; SOL.vel=0; }
  { const st=solLim(); SOL.pos=clamp(d.pos0-(x-d.x0)/sp,st[0]-0.4,st[1]+0.4); } const dtm=Math.max(1,now-d.lastT); d.v=d.v*0.6+(-(x-d.lastX)/sp/dtm*16)*0.4; d.lastX=x; d.lastT=now; }
function solUp(x,y,id){ const d=SOL.drag; if(!d||d.id!==id) return; SOL.drag=null; d.v=clamp(d.v,-0.3,0.3);
  if(!d.moved){ solTap(x,y); return; }
  const proj=SOL.pos+d.v*6; { const a=solNear(d.pos0), b=solNear(proj); SOL.target=a===b&&Math.abs(proj-a)>0.14&&Math.sign(proj-a)===Math.sign(proj-d.pos0)?solNext(a,Math.sign(proj-a)):b; } SOL.vel=d.v; }
function solTap(x,y){ for(const b of uiButtons){ if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){ uiAct(b); return; } }
  /* unterwegs zählt nur die Seite: schnelles Tippen blättert zuverlässig weiter */ if(Math.abs(SOL.target-SOL.pos)>0.12){ if(x>SW*0.58) solStep(1); else if(x<SW*0.42) solStep(-1); return; }
  if(SOL.gh&&Math.hypot(x-SOL.gh.x,y-SOL.gh.y)<SOL.gh.R*1.2){ if(solAtGate()) solDive(); else solGo(SOL_GATE[SOL.sys]); return; }
  const hs=(SOL.hits||[]).slice().reverse(); for(const h of hs){ if(Math.hypot(x-h.x,y-h.y)<h.R*1.2){ if(h.i===SOL.target&&Math.abs(SOL.pos-h.i)<0.3) solEnter(h.i); else solSelect(h.i); return; } }
  // Tipp links/rechts außerhalb der Planeten blättert
  if(x<SW*0.3) solStep(-1); else if(x>SW*0.7) solStep(1); }
function solKey(code){ if(SOL.warp) return; if((code==="Enter"||code==="Space")&&solAtGate()){ solDive(); return; } if(code==="ArrowRight"||code==="KeyD") solStep(1); else if(code==="ArrowLeft"||code==="KeyA") solStep(-1);
  else if(code==="Enter"||code==="Space") solEnter(SOL.target); else if(code==="Escape") showModes(); }

