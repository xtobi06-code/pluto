"use strict";
// ================================================================
//  TON UND BILD EINSTELLEN: drei Lautstärken (eigene Effekte, Musik, andere Spieler), Wackeln aus, Stromsparen. Gilt je Gerät.
//  Alle Töne laufen über AC.destination; an dessen Stelle steht hier je nach Quelle ein eigener Regler.
// ================================================================
const SB={fx:null,mu:null,ot:null,cur:null}, VOL_KEY="pluto_vol", VOL={fx:1,mu:musicOn?1:0,ot:1}; try{ const q=JSON.parse(localStorage.getItem(VOL_KEY)||"null"); if(q) for(const k of ["fx","mu","ot"]) if(Number.isFinite(q[k])) VOL[k]=clamp(q[k],0,1); }catch(e){}
const volG=v=>v<=0?0:Math.pow(v,1.7); /* das Ohr hört nicht gleichmäßig */ function volSet(k,v){ VOL[k]=clamp(v,0,1); if(SB[k]) SB[k].gain.setTargetAtTime(volG(VOL[k]),AC.currentTime,0.02); if(k==="mu"&&musicOn!==VOL.mu>0) setMusic(VOL.mu>0); try{ localStorage.setItem(VOL_KEY,JSON.stringify(VOL)); }catch(e){} }
function volInit(){ if(!AC||SB.fx) return; const real=AC.destination; for(const k of ["fx","mu","ot"]){ SB[k]=AC.createGain(); SB[k].gain.value=volG(VOL[k]); SB[k].connect(real); } Object.defineProperty(AC,"destination",{configurable:true,get:()=>SB.cur||SB.fx}); }
{ const p=audioInit; audioInit=function(){ p(); volInit(); }; } volInit();
const sndAs=(k,f)=>{ const c=SB.cur; SB.cur=SB[k]; try{ return f(); } finally{ SB.cur=c; } };
{ const p=musNodes; musNodes=function(){ return sndAs("mu",p); }; }
/* andere Spieler: Koop-Ereignisse, Signale, Party */
{ const p=coDo; coDo=function(e,mine){ return mine?p(e,mine):sndAs("ot",()=>p(e,mine)); }; } { const p=coFast; coFast=function(e){ return sndAs("ot",()=>p(e)); }; } { const p=sgGot; sgGot=function(n,i){ return sndAs("ot",()=>p(n,i)); }; }
for(const G of PT_GAMES) if(typeof G.on==="function"){ const p=G.on; G.on=function(S,who,e){ return who===ptMe()?p.call(this,S,who,e):sndAs("ot",()=>p.call(this,S,who,e)); }; }

// ---- Bild --------------------------------------------------------
const PIC=(()=>{ const o={calm:0,eco:0}; try{ Object.assign(o,JSON.parse(localStorage.getItem("pluto_bild")||"{}")); }catch(e){} return o; })();
function picSet(k,v){ PIC[k]=v?1:0; try{ localStorage.setItem("pluto_bild",JSON.stringify(PIC)); }catch(e){} if(k==="eco"){ PIC_MAX=v?1.35:2; resize(); } } if(PIC.eco){ PIC_MAX=1.35; resize(); }
{ const p=drawWorld; drawWorld=function(a){ if(PIC.calm) trauma=0; p(a); }; }
{ const p=updateParts; updateParts=function(){ if(PIC.eco&&parts.length>22) parts.splice(0,parts.length-22); p(); }; }
/* Stromsparen: gleichmäßig 30 Bilder je Sekunde, auch bei 120 Hz; die Spielzeit läuft trotzdem richtig weiter */ { const p=frameIn; let last0=0; frameIn=function(now){ if(PIC.eco&&now-last0<30) return; last0=now; p(now); }; }

// ---- Regler im Fenster -------------------------------------------
function volRow(k,name,test){ const pc=el("b",{textContent:Math.round(VOL[k]*100)+"%"}), r=el("input",{type:"range",min:0,max:100,step:5,value:Math.round(VOL[k]*100),"aria-label":name}), fill=()=>{ r.style.setProperty("--v",r.value+"%"); pc.textContent=+r.value?r.value+"%":"Off"; }; r.addEventListener("input",()=>{ if(muted&&+r.value) setSound(true); audioInit(); volSet(k,r.value/100); fill(); }); r.addEventListener("change",()=>{ audioInit(); if(+r.value&&test) test(); }); fill(); return el("label",{class:"vol"},el("span",{textContent:name}),r,pc); }
{ const st=document.createElement("style"); st.textContent=`#ui .vol{display:grid;grid-template-columns:118px 1fr 48px;align-items:center;gap:12px;background:rgba(12,20,76,.55);box-shadow:inset 0 0 0 1.5px rgba(150,180,255,.25);border-radius:9px;padding:0 14px;min-height:44px;margin:0!important;font-weight:800} #ui .vol b{text-align:right;color:#ffe27a;font-size:15px} #ui .vols{display:grid;gap:8px}
#ui .vol input{-webkit-appearance:none;appearance:none;width:100%;height:34px;background:transparent;margin:0;padding:0;border:0;touch-action:pan-y} #ui .vol input::-webkit-slider-runnable-track{height:10px;border-radius:5px;background:linear-gradient(90deg,#ff9a3c var(--v),#0f1750 var(--v))} #ui .vol input::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;margin-top:-8px;border-radius:50%;background:#fff;box-shadow:0 2px 0 #b8560c}
#ui .vol input::-moz-range-track{height:10px;border-radius:5px;background:linear-gradient(90deg,#ff9a3c var(--v),#0f1750 var(--v))} #ui .vol input::-moz-range-thumb{width:26px;height:26px;border:0;border-radius:50%;background:#fff}`; document.head.append(st); }
