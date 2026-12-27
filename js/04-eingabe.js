// ---------- Eingabe ---------------------------------------------
const input={left:false,right:false,jump:false,jumpEdge:false};
const keys={};
addEventListener("keydown",e=>{ if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if(state==="editor"){ edKey(e); return; } if(e.repeat){return;} keys[e.code]=true; if(["ArrowLeft","KeyA"].includes(e.code)) input.kd=-1; if(["ArrowRight","KeyD"].includes(e.code)) input.kd=1; audioInit();
  if(["Space","ArrowUp","KeyW"].includes(e.code)) input.jumpEdge=true;
  if(["KeyX","KeyJ","ShiftLeft","ShiftRight"].includes(e.code)) input.fireEdge=true;
  if(e.code==="Escape"||e.code==="KeyP") togglePause();
  if(state==="map"){ if(e.code==="ArrowRight"||e.code==="KeyD") mapSelect(MAP.sel+1); if(e.code==="ArrowLeft"||e.code==="KeyA") mapSelect(MAP.sel-1); if(e.code==="PageDown"||e.code==="KeyE") mapWorld(1); if(e.code==="PageUp"||e.code==="KeyQ") mapWorld(-1); if(e.code==="Enter"||e.code==="Space") mapStart(); if(e.code==="Escape") toMenu(); return; }
  if(state==="solar"){ solKey(e.code); return; }
  if(e.code==="Enter"){ if(state==="title") showModes(); else if(state==="complete") restartLevel(); else if(state==="over"){ if(OVER.t>1.2) overAgain(); } else if(paused) paused=false; }
});
addEventListener("keyup",e=>{keys[e.code]=false;});
const pointers=new Map(); // id -> {x,y,role}
function ctrlGeom(){const r=Math.min(SH*0.088,SW*0.058);const m=r*0.45+(cssSafe()*DPR), mv=r*0.4+(6+SAFE_B*0.5)*DPR;
  const jx=SW-m-r*1.25, jy=SH-r*1.25-mv, jr=r*1.25; const mr=r*1.2; const ml=(4+SAFE*0.3)*DPR; // Lauftasten ganz an den linken Rand
  return {r, mr, lx:ml+mr, rx:ml+mr*3.75, y:SH-mr-mv, jx, jy, jr, fx:jx-jr*1.85, fy:jy-jr*0.35, fr:r*0.85};}
let SAFE=0, SAFE_T=0, SAFE_B=0;
function cssSafe(){return 8+SAFE;}
function roleFor(x,y){ if(ctMove(x)) return "move"; const g=ctrlGeom(); if(P&&P.blaster&&Math.hypot(x-g.fx,y-g.fy)<g.fr*1.25) return "fire"; return "jump"; }
function updateMoveFromPointers(){
  input.left=false; input.right=false; let jumpHeld=false; const g=ctrlGeom(); const mid=(g.lx+g.rx)/2;
  for(const p of pointers.values()){ if(p.role==="move"){ /* genau auf der Grenze soll die Richtung nicht hin und her springen; bei zwei Daumen links gilt der letzte */ const e=p.x-mid; if(!p.d||Math.abs(e)>g.r*0.14) p.d=e<0?-1:1; input.left=p.d<0; input.right=p.d>0; } if(p.role==="jump") jumpHeld=true; }
  input.touchJump=jumpHeld;
}
cv.addEventListener("pointerdown",e=>{ if(e.pointerType==="touch") return; e.preventDefault(); audioInit(); const x=e.clientX*DPR,y=e.clientY*DPR;
  try{cv.setPointerCapture(e.pointerId);}catch(_){}
  if(state==="editor"){ edMouse(e,"down"); return; }
  if(state==="map"){ mapDown(x,y,"m"); return; }
  if(state==="solar"){ solDown(x,y,"m"); return; }
  if(state==="hangar"){ hgDown(x,y,"m"); return; }
  if(state!=="play"||paused){ uiTap(x,y); return; }
  if(hudTap(x,y)) return;
  const role=roleFor(x,y); pointers.set(e.pointerId,{x,y,role}); if(role==="jump") input.jumpEdge=true; if(role==="fire") input.fireEdge=true; updateMoveFromPointers();
},{passive:false});
cv.addEventListener("pointermove",e=>{if(e.pointerType==="touch")return;if(state==="editor"){edMouse(e,"move");return;}if(state==="solar"){solMove(e.clientX*DPR,e.clientY*DPR,"m");return;}if(state==="map"){mapMove(e.clientX*DPR,e.clientY*DPR,"m");return;}if(state==="hangar"){hgMove(e.clientX*DPR,e.clientY*DPR,"m");return;}const p=pointers.get(e.pointerId);if(!p)return;p.x=e.clientX*DPR;p.y=e.clientY*DPR;updateMoveFromPointers();},{passive:true});
const endP=e=>{if(e.pointerType==="touch")return;if(state==="editor"){edMouse(e,"up");return;}if(state==="solar"){solUp(e.clientX*DPR,e.clientY*DPR,"m");return;}if(state==="map"){mapUp(e.clientX*DPR,e.clientY*DPR,"m");return;}if(state==="hangar"){hgUp(e.clientX*DPR,e.clientY*DPR,"m");return;}pointers.delete(e.pointerId);updateMoveFromPointers();};
cv.addEventListener("pointerup",endP);
function onTouch(e){ const t0=performance.now(); try{ onTouchInner(e); } finally{ const d=performance.now()-t0; if(d>DIAG.tMax) DIAG.tMax=d; } }
function onTouchInner(e){ if(e.type==="touchcancel") DIAG.cancel++; if(e.type==="touchstart"){ DIAG.touch++; DIAG.tAt=performance.now(); audioInit(); } if(state==="editor"){ edTouch(e); return; }
  for(const t of e.changedTouches){ const x=t.clientX*DPR, y=t.clientY*DPR, id="t"+t.identifier;
    if(e.type==="touchstart"){
      if(state==="map"){ mapDown(x,y,id); continue; }
      if(state==="solar"){ solDown(x,y,id); continue; }
      if(state==="hangar"){ hgDown(x,y,id); continue; }
      if(state!=="play"||paused){ uiTap(x,y); continue; }
      if(hudTap(x,y)){ input.hud=id; continue; }
      const role=roleFor(x,y); pointers.set(id,{x,y,role}); if(role==="jump") input.jumpEdge=true; if(role==="fire") input.fireEdge=true;
    } else if(state==="solar"){ if(e.type==="touchmove") solMove(x,y,id); else solUp(x,y,id); }
    else if(state==="map"){ if(e.type==="touchmove") mapMove(x,y,id); else mapUp(x,y,id); }
    else if(state==="hangar"){ if(e.type==="touchmove") hgMove(x,y,id); else if(e.type==="touchend") hgUp(x,y,id); else HG.drag=null; }
    else if(e.type==="touchmove"){ const p=pointers.get(id); if(p){p.x=x;p.y=y;} else if(state==="play"&&!paused&&input.hud!==id&&ctMove(x)&&y>SH*0.3) pointers.set(id,{x,y,role:"move"}); /* Daumen lag schon vor dem Start oder nach der Pause auf dem Glas */ }
    else{ pointers.delete(id); if(input.hud===id) input.hud=null; }
  }
  // verwaiste Finger entfernen (iOS verschluckt manchmal touchend)
  const live=new Set([...e.touches].map(t=>"t"+t.identifier)); for(const k of [...pointers.keys()]) if(k[0]==="t"&&!live.has(k)) pointers.delete(k);
  updateMoveFromPointers();
}
// passiv: iOS muss dann nicht auf das Skript warten, bevor es weiterzeichnet (Scrollen/Zoom sperrt touch-action:none)
cv.addEventListener('touchstart',e=>{ if(e.cancelable) e.preventDefault(); onTouch(e); },{passive:false}); // verhindert die iOS-Lupe bei langem Drücken
['touchmove','touchend','touchcancel'].forEach(t=>cv.addEventListener(t,onTouch,{passive:true}));
['contextmenu','selectstart'].forEach(t=>cv.addEventListener(t,e=>e.preventDefault())); ['gesturestart','gesturechange','gestureend','dblclick'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));
if(window.visualViewport){ visualViewport.addEventListener('resize',()=>DIAG.vv++); visualViewport.addEventListener('scroll',()=>DIAG.vv++); } cv.addEventListener("pointercancel",endP);
addEventListener("blur",()=>{ if(ED){ if(ED.stroke) edStrokeEnd(); ED.touches.clear(); ED.pan=null; ED.mouse=null; } pointers.clear();for(const k in keys)keys[k]=false;updateMoveFromPointers(); if(state==="play")paused=true;});
document.addEventListener("visibilitychange",()=>{ if(document.hidden&&state==="play") paused=true; if(!document.hidden) acTry=0; });
function readInput(){
  const kl=keys.ArrowLeft||keys.KeyA, kr=keys.ArrowRight||keys.KeyD, kj=keys.Space||keys.ArrowUp||keys.KeyW;
  const b=kl&&kr; return {left:input.left||kl&&!(b&&input.kd>0), right:input.right||kr&&!(b&&input.kd<0), jumpHeld:input.touchJump||kj};
}
