// ---------- Menüs ----------------------------------------------
let uiButtons=[];
let button; /* 29-grafik-neu.js */
function uiTap(x,y){ for(const b of uiButtons){ if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){ b.act(); return; } } }
function goFull(){ const d=document.documentElement; try{ if(!document.fullscreenElement&&d.requestFullscreen) d.requestFullscreen({navigationUI:"hide"}).catch(()=>{}); }catch(e){} }

let titleT=0;
let drawTitle; /* 29-grafik-neu.js */
function fmtT(t){ if(t==null) return "–"; const m=Math.floor(t/60), s=t-m*60; return `${m}:${s.toFixed(1).padStart(4,"0")}`; }
function dim(a=0.55){cx.fillStyle=`rgba(12,14,56,${a})`;cx.fillRect(0,0,SW,SH);}
function drawPause(){ dim(); uiButtons=[]; cx.save();cx.textAlign="center";cx.fillStyle="#fff";cx.font=font(SH*0.1,900);cx.fillText("Pause",SW/2,SH*0.25);cx.restore();
  const bw=SH*0.55,bh=SH*0.12;
  button("Resume",SW/2,SH*0.45,bw,bh,()=>{paused=false;},true);
  if(MP.inGame){ button("Leave room",SW/2,SH*0.6,bw,bh,()=>{paused=false;mpLeaveRoom(false);}); return; }
  button("Restart",SW/2,SH*0.6,bw,bh,()=>restartLevel());
  if(playOpts.test) button("Back to editor",SW/2,SH*0.75,bw,bh,()=>edResume());
  else if(playOpts.idx>=0) button("World map",SW/2,SH*0.75,bw,bh,()=>{paused=false;goMap();});
  else button(playOpts.custom?"Level list":"Menu",SW/2,SH*0.75,bw,bh,()=>{paused=false; playOpts.custom?showEdList():toMenu();});
}
function drawComplete(){
  dim(0.65); uiButtons=[]; cx.save();cx.textAlign="center";cx.textBaseline="middle";
  const fin=L.name&&/^8-F/.test(L.name); cx.fillStyle="#fff";cx.font=font(SH*0.1,900);cx.fillText(fin?"To be continued …":"Level complete!",SW/2,SH*0.18); 
  for(let i=0;i<L.starTotal;i++){ const x=SW/2+(i-(L.starTotal-1)/2)*SH*0.17, y=SH*0.36, on=L.stars[i]; const r=SH*0.07*(i===1?1.2:1);
    starPath(cx,x,y,r,r*0.45);cx.fillStyle=on?"#ff8fda":"rgba(255,255,255,.12)";cx.fill();cx.lineWidth=3*DPR;cx.strokeStyle=on?"#fff":"rgba(255,255,255,.3)";cx.stroke(); }
  cx.font=font(SH*0.05,700);cx.fillStyle="#fff6e0";
  cx.fillText(`Coins ${L.coins}/${L.coinsTotal}${playOpts.idx>=0?`   ·   Balance ${balance()}`:""}   ·   Time ${fmtT(levelTime)}`,SW/2,SH*0.52);
  cx.restore();
  if(SKIN_NEW.length){ const s=SKINS.find(k=>k.id===SKIN_NEW[0]), w=SH*0.62, h=SH*0.13, x=SW/2-w/2, y=SH*0.565; cx.save(); cx.fillStyle="rgba(255,170,80,.22)"; rr(cx,x,y,w,h,h*0.3); cx.fill(); cx.strokeStyle="#ffb35c"; cx.lineWidth=2*DPR; cx.stroke();
    const k=h*0.8/(1.2*TS); cx.save(); cx.translate(x+h*0.55,y+h*0.92); cx.scale(k,k); drawAstronaut(0,0,{skin:s.id,face:1,sqx:1,sqy:1,walk:titleT*2,air:false}); cx.restore(); titleT+=1/60;
    cx.textAlign="left"; cx.textBaseline="middle"; cx.fillStyle="#fff"; cx.font=font(h*0.28,900); cx.fillText(`New skin: ${s.name}!`,x+h*1.1,y+h*0.38); cx.font=font(h*0.2,600); cx.fillStyle="#ffe0c0"; cx.fillText("Wear it in the Hangar",x+h*1.1,y+h*0.7); cx.restore(); }
  const bw=SH*0.5,bh=SH*0.12, by=SKIN_NEW.length?SH*0.8:SH*0.72;
  button("Again",SW/2-bw*0.55,by,bw,bh,()=>restartLevel());
  if(playOpts.test) button("Editor",SW/2+bw*0.55,by,bw,bh,()=>edResume(),true);
  else if(playOpts.idx>=0) button("Continue",SW/2+bw*0.55,by,bw,bh,()=>goMap(),true);
  else button(playOpts.custom?"Level list":"Menu",SW/2+bw*0.55,by,bw,bh,()=>playOpts.custom?showEdList():toMenu(),true);
}

// ================================================================
//  LEVEL-EDITOR
// ================================================================
const TOOLS=[
  {c:"x",n:"Eraser"},{c:"#",n:"Ground"},{c:"B",n:"Block"},{c:"?",n:"?-Block (coin)"},{c:"P",n:"?-Block (shield)"},
  {c:"-",n:"Floating platform"},{c:"^",n:"Spikes"},{c:"v",n:"Ceiling spikes"},{c:"o",n:"Coin"},{c:"*",n:"Star (max. 3)"},{c:"g",n:"Glorp"},
  {c:"K",n:"?-Block (Blaster)"},{c:"N",n:"?-Block (Supernova)"},{c:"U",n:"?-Block (antigrav boots)"},
  {c:"s",n:"Spiky (don’t stomp!)"},{c:"Z",n:"Boss (rocket only after)"},
  {c:"I",n:"Ice (slippery)"},{c:"L",n:"Lava"},{c:"M",n:"Platform ↔"},{c:"V",n:"Platform ↕"},{c:"|",n:"Platform turn marker"},
  {c:"j",n:"Hopper"},{c:"i",n:"Icicle (on ceiling)"},{c:"f",n:"Lava jumper (in lava)"},{c:"u",n:"Drone"},{c:"$",n:"Drill Mole"},{c:"%",n:"Frost Ram"},{c:"&",n:"Lava Toad"},{c:"+",n:"Blinker"},{c:"=",n:"Storm Puff"},{c:"~",n:"Moonling"},{c:"@",n:"Shard Crab"},{c:"!",n:"Night Swooper"},{c:"T",n:"Teleport door (at the edge)"},{c:"C",n:"Checkpoint"},{c:"F",n:"Rocket (goal)"},{c:"S",n:"Start"}];
const ENT_CH=new Set(["o","*","g","j","C","F","S","M","V","s","Z","i","f","u","T","$","%","&","+","=","~","@","!"]);
const CUSTOM_KEY="pluto_custom_v1";
let ED=null;

function toMenu(){ hideUI(); state="title"; paused=false; }
function loadCustom(){ try{ const a=JSON.parse(localStorage.getItem(CUSTOM_KEY)); return Array.isArray(a)?a:[]; }catch(e){ return []; } }
function saveCustom(list){ try{ localStorage.setItem(CUSTOM_KEY,JSON.stringify(list)); return true; }catch(e){ return false; } }
