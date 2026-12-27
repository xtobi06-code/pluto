// ================================================================
//  EINSTIEG: Wer zum ersten Mal spielt, landet direkt im ersten Level und bekommt dort kurze Hinweise,
//  jeweils erst, wenn man sie braucht. Wer es schon kann, sieht sie nicht: Jeder Hinweis verschwindet, sobald man es getan hat.
//  Gemerkt wird in save.tut (Kürzel der erledigten Hinweise).
// ================================================================
let TOUCHY=typeof matchMedia==="function"&&matchMedia("(pointer:coarse)").matches; addEventListener("touchstart",()=>{ TOUCHY=true; },{passive:true}); addEventListener("keydown",()=>{ TOUCHY=false; });
const isNewbie=()=>!Object.values(save.levels||{}).some(l=>l&&l.done);
const enemyNear=d=>ents.some(e=>e.k==="enemy"&&e.alive&&e.x-P.x>-0.5&&e.x-P.x<d&&Math.abs(e.y-P.y)<5);
/* k = Kürzel, on = wann zeigen, ok = wann erledigt, b = welche Taste blinkt, max = so lange höchstens */
const TUT=[
  {k:"run",t:"Hold to run",key:"Run with the arrow keys",b:"r",on:()=>banner<0.25,ok:()=>P.x>TUS.x0+3.5},
  {k:"jump",t:"Tap to jump, hold to go higher",key:"Space jumps, hold it to go higher",b:"j",on:()=>P.x>TUS.x0+3.5,ok:()=>TUS.j>=1},
  {k:"dbl",t:"Tap again in the air to jump twice",key:"Press Space again in the air",b:"j",on:()=>P.x>28&&P.x<60,ok:()=>TUS.d>=1},
  {k:"foe",t:"Jump on it or shoot it",key:"Jump on it or shoot it with X",b:"f",on:()=>P.x>62&&enemyNear(9),ok:()=>TUS.kills>0||P.x>82},
  {k:"star",t:"Every level hides three stars",b:"",max:4,on:()=>P.x>46&&ents.some(e=>e.k==="star"&&!e.taken&&Math.abs(e.x-P.x)<8),ok:()=>L.stars.some(Boolean)},
  {k:"goal",t:"Climb into the rocket to finish",b:"",on:()=>ents.some(e=>e.k==="rocket"&&e.x-P.x<13),ok:()=>P.win}];
const tutFoes=()=>ents.reduce((n,e)=>n+(e.k==="enemy"&&e.alive?1:0),0);
let TUS=null; /* laufender Stand im Level */
function tutTick(dt){ if(!TUS||TUS.nm!==L.name||levelTime<TUS.lt-0.5){ TUS={nm:L.name,lt:0,x0:P.x,j:0,d:0,kills:0,cur:null,t:0,a:0,vis:0,g:true,air:1,al:tutFoes()}; } TUS.lt=levelTime; if(P.dead) return; if(tutFoes()<TUS.al) TUS.kills++; const done=save.tut||(save.tut={}); let ch=false; for(const q of TUT) if(!done[q.k]&&(q===TUS.cur||q.k!=="run"&&q.k!=="jump"||q.on())&&q.ok()){ done[q.k]=1; ch=true; }
  if(TUS.cur){ TUS.t+=dt; if(done[TUS.cur.k]&&TUS.t>0.9||TUS.cur.max&&TUS.t>TUS.cur.max||TUS.t>14){ if(!done[TUS.cur.k]){ done[TUS.cur.k]=1; ch=true; } TUS.out=TUS.cur; TUS.cur=null; TUS.t=0; } } else { TUS.t+=dt; if(TUS.t>0.35){ const q=TUT.find(z=>!done[z.k]&&z.on()); if(q){ TUS.cur=q; TUS.out=null; TUS.t=0; } } } TUS.a+=((TUS.cur?1:0)-TUS.a)*Math.min(1,dt*9); if(ch) persist(); }
function tutDraw(){ const q=TUS.cur||TUS.out; if(!q||TUS.a<0.02) return; const S=SH, g=ctrlGeom(), t=performance.now()/1000, s=TOUCHY||!q.key?q.t:q.key, z=S*0.052, ok=(save.tut||{})[q.k]&&TUS.cur&&q.b, ic=TOUCHY&&q.b||q.k==="star"||q.k==="goal"; cx.save(); cx.globalAlpha=TUS.a; cx.font=font(z,800); const tw=cx.measureText(s).width, w=tw+z*(ic||ok?3.1:1.9), h=z*2.05, x=SW/2-w/2, y=S*0.2-(1-TUS.a)*S*0.03; cx.fillStyle="rgba(8,12,44,.4)"; hullPath(cx,x,y+S*0.008,w,h,h*0.2); cx.fill(); cx.fillStyle=ok?"rgba(30,140,96,.95)":"rgba(24,38,124,.93)"; hullPath(cx,x,y,w,h,h*0.2); cx.fill(); cx.strokeStyle=ok?"#8fe8b0":"rgba(170,196,255,.7)"; cx.lineWidth=S*0.004; cx.stroke();
  const ix=x+z*1.25, iy=y+h/2; if(ok){ cx.strokeStyle="#fff"; cx.lineWidth=z*0.2; cx.lineCap=cx.lineJoin="round"; cx.beginPath(); cx.moveTo(ix-z*0.36,iy); cx.lineTo(ix-z*0.08,iy+z*0.28); cx.lineTo(ix+z*0.42,iy-z*0.32); cx.stroke(); } else if(q.k==="star") icStar(cx,ix,iy,z*0.6); else if(q.k==="goal") hgRocket("std",ix,iy+z*0.75,z*1.5); else if(ic){ cx.fillStyle="#ff9a3c"; cx.beginPath(); cx.arc(ix,iy,z*0.68,0,7); cx.fill(); cx.save(); cx.translate(ix,iy); if(q.b==="f"){ cx.scale(z*0.68/g.fr,z*0.68/g.fr); drawItem("blaster",0,0,0); } else { cx.rotate(q.b==="j"?-Math.PI/2:0); cx.fillStyle="#fff"; cx.beginPath(); cx.moveTo(z*0.36,0); cx.lineTo(-z*0.22,-z*0.34); cx.lineTo(-z*0.22,z*0.34); cx.closePath(); cx.fill(); } cx.restore(); }
  hgText(s,x+w/2+(ic||ok?z*0.62:0),iy+z*0.04,z,"#ffffff","center",800); /* Ring um die passende Taste */ if(TOUCHY&&q.b&&!ok){ const [bx,by,r]=q.b==="r"?[g.rx,g.y,g.mr]:q.b==="j"?[g.jx,g.jy,g.jr]:[g.fx,g.fy,g.fr]; for(const o of [0,0.5]){ const v=(t*0.9+o)%1; cx.globalAlpha=TUS.a*(1-v)*0.9; cx.strokeStyle="#ffc46a"; cx.lineWidth=S*0.012*(1-v*0.5); cx.beginPath(); cx.arc(bx,by,r*(1+v*0.55),0,7); cx.stroke(); } } cx.restore(); }
const tutOn=()=>state==="play"&&playOpts.idx===LV_BY_ID["1-1"]&&!MP.inGame&&!(save.tut&&TUT.every(q=>save.tut[q.k]))&&(isNewbie()||TUS&&TUS.nm===L.name);
{ const p=drawHUD; let at=0; drawHUD=function(){ p(); if(!tutOn()){ return; } const n=performance.now(), dt=clamp((n-at)/1000,0,0.05); at=n; if(!paused) tutTick(dt); tutDraw(); }; }
/* der erste Druck auf Campaign startet gleich das erste Level statt erst durch Sonnensystem und Karte zu führen */
{ const m=MODES.find(q=>q.id==="camp"), p=m.go; m.go=function(){ if(isNewbie()&&!DEV&&!ptRoom()&&!(save.tut&&save.tut.go)){ (save.tut||(save.tut={})).go=1; persist(); MAP.w=0; MAP.cur=MAP.sel=0; ensureBG(WORLDS[0].theme); goFull(); loadLevel(LV_BY_ID["1-1"]); return; } p(); }; }
/* Sprünge im Spieltakt zählen, nicht im Bildtakt */
{ const p=step; step=function(){ const g=P&&P.ground, a=P?P.airJumps:0; p(); if(TUS&&P&&TUS.nm===L.name){ if(g&&!P.ground&&P.vy<-3) TUS.j++; if(P.airJumps<a) TUS.d++; } }; }
