// ---------- Menüs ----------------------------------------------
let uiButtons=[];
function button(label,x,y,w,h,act,primary){ uiButtons.push({x:x-w/2,y:y-h/2,w,h,act});
  cx.save(); const gr=cx.createLinearGradient(0,y-h/2,0,y+h/2);
  if(primary){gr.addColorStop(0,"#ffb35c");gr.addColorStop(1,"#ff6a3d");} else {gr.addColorStop(0,"rgba(120,110,230,.9)");gr.addColorStop(1,"rgba(70,55,170,.9)");}
  cx.fillStyle="rgba(0,0,0,.35)";rr(cx,x-w/2,y-h/2+h*0.08,w,h,h*0.45);cx.fill();
  cx.fillStyle=gr;rr(cx,x-w/2,y-h/2,w,h,h*0.45);cx.fill();cx.fillStyle="rgba(255,255,255,.25)";rr(cx,x-w/2+h*0.2,y-h/2+h*0.08,w-h*0.4,h*0.25,h*0.12);cx.fill();
  cx.fillStyle="#fff";cx.font=font(h*0.44,900);cx.textAlign="center";cx.textBaseline="middle";cx.fillText(label,x,y+h*0.03);cx.restore(); }
function uiTap(x,y){ for(const b of uiButtons){ if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){ b.act(); return; } } }
function goFull(){ const d=document.documentElement; try{ if(!document.fullscreenElement&&d.requestFullscreen) d.requestFullscreen({navigationUI:"hide"}).catch(()=>{}); }catch(e){} }

let titleT=0;
function drawTitle(dt){
  titleT+=dt; ensureBG("krater"); drawBG(titleT*0.6);
  const R=SH*0.2; drawPlanet(SW*0.73,SH*0.42,R);
  // schwebender Pluto
  const ax=SW*0.73-R*0.15, ay=SH*0.42-R*1.05+Math.sin(titleT*1.5)*SH*0.02;
  cx.save();cx.translate(ax,ay);cx.rotate(Math.sin(titleT*0.8)*0.12);drawAstronaut(0,0,{skin:curSkin(),face:1,sqx:1.5,sqy:1.5,walk:0,air:true,blink:((titleT*60)|0)%200<6});cx.restore();
  // Titel
  cx.save();cx.textAlign="center";cx.textBaseline="middle";const tx=SW*0.32, ty=SH*0.3; cx.font=font(SH*0.22,900);
  cx.fillStyle="rgba(0,0,0,.35)";cx.fillText("PLUTO",tx+5*DPR,ty+6*DPR);
  const gr=cx.createLinearGradient(0,ty-SH*0.1,0,ty+SH*0.1);gr.addColorStop(0,"#ffffff");gr.addColorStop(1,"#c8b8ff");cx.fillStyle=gr;cx.fillText("PLUTO",tx,ty);
  cx.font=font(SH*0.045,600);cx.fillStyle="rgba(230,225,255,.8)";cx.fillText("Ein Abenteuer am Rand des Sonnensystems",tx,ty+SH*0.15);cx.restore();
  uiButtons=[]; const bw=SH*0.5,bh=SH*0.13;
  button("Spielen",SW*0.32,SH*0.55,bw*1.1,bh,()=>{audioInit();goSolar();},true);
  button("Mehrspieler",SW*0.32-bw*0.42,SH*0.7,bw*0.64,bh*0.9,()=>{audioInit();showMP();});
  button("Skins",SW*0.32+bw*0.17,SH*0.7,bw*0.42,bh*0.9,()=>{audioInit();showWardrobe();});
  button("Editor",SW*0.32+bw*0.64,SH*0.7,bw*0.42,bh*0.9,()=>{audioInit();showEdList();});
  { const [sn,sm]=starsTotal(), done=LEVELS.filter((l,i)=>lvDone(i)).length; if(done){ cx.save();cx.textAlign="center";cx.font=font(SH*0.04,700);cx.fillStyle="#e8e4ff";
    cx.fillText(`${done}/${LEVELS.length} Level geschafft · ${sn}/${sm} Sterne`,SW*0.32,SH*0.82);cx.restore(); } }
  cx.save();cx.textAlign="center";cx.font=font(SH*0.032,600);cx.fillStyle="rgba(230,225,255,.55)";
  cx.fillText("◀ ▶ laufen · rechts tippen = springen · PC: Pfeiltasten, Leertaste, X = schießen",SW*0.32,SH*0.91);cx.restore();
}
function fmtT(t){ if(t==null) return "–"; const m=Math.floor(t/60), s=t-m*60; return `${m}:${s.toFixed(1).padStart(4,"0")}`; }
function dim(a=0.55){cx.fillStyle=`rgba(7,7,28,${a})`;cx.fillRect(0,0,SW,SH);}
function drawPause(){ dim(); uiButtons=[]; cx.save();cx.textAlign="center";cx.fillStyle="#fff";cx.font=font(SH*0.1,900);cx.fillText("Pause",SW/2,SH*0.25);cx.restore();
  const bw=SH*0.55,bh=SH*0.12;
  button("Weiter",SW/2,SH*0.45,bw,bh,()=>{paused=false;},true);
  if(MP.inGame){ button("Raum verlassen",SW/2,SH*0.6,bw,bh,()=>{paused=false;mpLeaveRoom(false);}); return; }
  button("Neu starten",SW/2,SH*0.6,bw,bh,()=>restartLevel());
  if(playOpts.test) button("Zurück zum Editor",SW/2,SH*0.75,bw,bh,()=>edResume());
  else if(playOpts.idx>=0) button("Weltkarte",SW/2,SH*0.75,bw,bh,()=>{paused=false;goMap();});
  else button(playOpts.custom?"Levelliste":"Menü",SW/2,SH*0.75,bw,bh,()=>{paused=false; playOpts.custom?showEdList():toMenu();});
}
function drawComplete(){
  dim(0.65); uiButtons=[]; cx.save();cx.textAlign="center";cx.textBaseline="middle";
  const fin=L.name&&/^8-F/.test(L.name); cx.fillStyle="#fff";cx.font=font(SH*0.1,900);cx.fillText(fin?"Pluto ist zurück!":"Level geschafft!",SW/2,SH*0.18); if(fin){ cx.font=font(SH*0.045,700); cx.fillStyle="#bff3ff"; cx.fillText("Der Void Shepherd ist besiegt – das Sonnensystem ist gerettet. Danke fürs Spielen!",SW/2,SH*0.25); }
  for(let i=0;i<L.starTotal;i++){ const x=SW/2+(i-(L.starTotal-1)/2)*SH*0.17, y=SH*0.36, on=L.stars[i]; const r=SH*0.07*(i===1?1.2:1);
    starPath(cx,x,y,r,r*0.45);cx.fillStyle=on?"#ff8fda":"rgba(255,255,255,.12)";cx.fill();cx.lineWidth=3*DPR;cx.strokeStyle=on?"#fff":"rgba(255,255,255,.3)";cx.stroke(); }
  cx.font=font(SH*0.05,700);cx.fillStyle="#e8e4ff";
  cx.fillText(`Münzen ${L.coins}/${L.coinsTotal}   ·   Zeit ${fmtT(levelTime)}`,SW/2,SH*0.52);
  cx.restore();
  if(SKIN_NEW.length){ const s=SKINS.find(k=>k.id===SKIN_NEW[0]), w=SH*0.62, h=SH*0.13, x=SW/2-w/2, y=SH*0.565; cx.save(); cx.fillStyle="rgba(255,170,80,.22)"; rr(cx,x,y,w,h,h*0.3); cx.fill(); cx.strokeStyle="#ffb35c"; cx.lineWidth=2*DPR; cx.stroke();
    const k=h*0.8/(1.2*TS); cx.save(); cx.translate(x+h*0.55,y+h*0.92); cx.scale(k,k); drawAstronaut(0,0,{skin:s.id,face:1,sqx:1,sqy:1,walk:titleT*2,air:false}); cx.restore(); titleT+=1/60;
    cx.textAlign="left"; cx.textBaseline="middle"; cx.fillStyle="#fff"; cx.font=font(h*0.28,900); cx.fillText(`Neuer Skin: ${s.name}!`,x+h*1.1,y+h*0.38); cx.font=font(h*0.2,600); cx.fillStyle="#ffe0c0"; cx.fillText("Im Titelmenü unter „Skins“ anziehen",x+h*1.1,y+h*0.7); cx.restore(); }
  const bw=SH*0.5,bh=SH*0.12;
  button("Nochmal",SW/2-bw*0.55,SH*0.72,bw,bh,()=>restartLevel());
  if(playOpts.test) button("Editor",SW/2+bw*0.55,SH*0.72,bw,bh,()=>edResume(),true);
  else if(playOpts.idx>=0) button("Weiter",SW/2+bw*0.55,SH*0.72,bw,bh,()=>goMap(),true);
  else button(playOpts.custom?"Levelliste":"Menü",SW/2+bw*0.55,SH*0.72,bw,bh,()=>playOpts.custom?showEdList():toMenu(),true);
}

// ================================================================
//  LEVEL-EDITOR
// ================================================================
const TOOLS=[
  {c:"x",n:"Radierer"},{c:"#",n:"Boden"},{c:"B",n:"Block"},{c:"?",n:"?-Block (Münze)"},{c:"P",n:"?-Block (Schild)"},
  {c:"-",n:"Schwebeplattform"},{c:"^",n:"Stacheln"},{c:"v",n:"Deckenstacheln"},{c:"o",n:"Münze"},{c:"*",n:"Stern (max. 3)"},{c:"g",n:"Glorp"},
  {c:"K",n:"?-Block (Blaster)"},{c:"N",n:"?-Block (Supernova)"},{c:"U",n:"?-Block (Antigrav-Schuhe)"},
  {c:"s",n:"Stachler (nicht draufspringen!)"},{c:"Z",n:"Boss (Rakete erst danach)"},
  {c:"I",n:"Eis (rutschig)"},{c:"L",n:"Lava"},{c:"M",n:"Plattform ↔"},{c:"V",n:"Plattform ↕"},{c:"|",n:"Wende-Marker für Plattformen"},
  {c:"j",n:"Hüpfer"},{c:"i",n:"Eiszapfen (an die Decke)"},{c:"f",n:"Lavaspringer (in Lava)"},{c:"u",n:"Flugdrohne"},{c:"T",n:"Teleport-Tür (an den Rand)"},{c:"C",n:"Checkpoint"},{c:"F",n:"Rakete (Ziel)"},{c:"S",n:"Start"}];
const ENT_CH=new Set(["o","*","g","j","C","F","S","M","V","s","Z","i","f","u","T"]);
const CUSTOM_KEY="pluto_custom_v1";
let ED=null;

function toMenu(){ hideUI(); state="title"; paused=false; }
function loadCustom(){ try{ const a=JSON.parse(localStorage.getItem(CUSTOM_KEY)); return Array.isArray(a)?a:[]; }catch(e){ return []; } }
function saveCustom(list){ try{ localStorage.setItem(CUSTOM_KEY,JSON.stringify(list)); return true; }catch(e){ return false; } }
