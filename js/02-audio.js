// ---------- Audio (synthetisch) ---------------------------------
let AC=null, muted=false;
try{muted=localStorage.getItem("pluto_mute")==="1";}catch(e){}
let acTry=0;
function audioInit(){ if(AC){ if(!muted&&AC.state!=="running"&&performance.now()-acTry>600){ acTry=performance.now(); AC.resume().catch(()=>{}); } return; } if(muted) return;
  try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){} }
function tone(f,d,type="square",f2=null,vol=0.12,delay=0){
  if(!AC||muted) return; sndAt=performance.now(); const t=AC.currentTime+delay;
  const o=AC.createOscillator(), g=AC.createGain(); o.type=type; o.frequency.setValueAtTime(f,t);
  if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+d);
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+0.01);
  g.gain.exponentialRampToValueAtTime(0.0001,t+d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t+d+0.02);
}
function softPuff(){ // gedämpftes "Fwumpf" statt Zischen
  if(!AC||muted) return; const t=AC.currentTime, d=0.26;
  if(!AC.noise){ const nb=AC.createBuffer(1,AC.sampleRate,AC.sampleRate), c=nb.getChannelData(0); for(let i=0;i<c.length;i++) c[i]=Math.random()*2-1; AC.noise=nb; }
  const src=AC.createBufferSource(); src.buffer=AC.noise; const lp=AC.createBiquadFilter(); lp.type="lowpass"; lp.Q.value=0.5;
  lp.frequency.setValueAtTime(700,t); lp.frequency.exponentialRampToValueAtTime(220,t+d);
  const g=AC.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.22,t+0.03); g.gain.exponentialRampToValueAtTime(0.0001,t+d);
  src.connect(lp).connect(g).connect(AC.destination); src.start(t,Math.random()*0.5); src.stop(t+d);
  const o=AC.createOscillator(), og=AC.createGain(); o.type="sine"; o.frequency.setValueAtTime(110,t); o.frequency.exponentialRampToValueAtTime(60,t+0.16);
  og.gain.setValueAtTime(0.0001,t); og.gain.exponentialRampToValueAtTime(0.14,t+0.02); og.gain.exponentialRampToValueAtTime(0.0001,t+0.18);
  o.connect(og).connect(AC.destination); o.start(t); o.stop(t+0.2); }
function noiseBurst(d,f1,f2,vol){
  if(!AC||muted) return; const t=AC.currentTime;
  if(!AC.noise){ const nb=AC.createBuffer(1,AC.sampleRate,AC.sampleRate), c=nb.getChannelData(0); for(let i=0;i<c.length;i++) c[i]=Math.random()*2-1; AC.noise=nb; }
  const buf=AC.noise;
  const src=AC.createBufferSource(); src.buffer=buf; const bp=AC.createBiquadFilter(); bp.type="bandpass"; bp.Q.value=1.2;
  bp.frequency.setValueAtTime(f1,t); bp.frequency.exponentialRampToValueAtTime(f2,t+d*0.6);
  const g=AC.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+0.03); g.gain.exponentialRampToValueAtTime(0.0001,t+d);
  src.connect(bp).connect(g).connect(AC.destination); src.start(t,Math.random()*0.5); src.stop(t+d);
}
function launchSound(){
  if(!AC||muted) return; const t=AC.currentTime, d=2.4;
  const len=AC.sampleRate*d|0, buf=AC.createBuffer(1,len,AC.sampleRate), ch=buf.getChannelData(0);
  let last=0; for(let i=0;i<len;i++){ last=last*0.6+(Math.random()*2-1)*0.4; ch[i]=last; }
  const src=AC.createBufferSource(); src.buffer=buf;
  const lp=AC.createBiquadFilter(); lp.type="lowpass"; lp.Q.value=0.8;
  lp.frequency.setValueAtTime(180,t); lp.frequency.exponentialRampToValueAtTime(1400,t+0.9); lp.frequency.exponentialRampToValueAtTime(500,t+d);
  const g=AC.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.5,t+0.35); g.gain.setValueAtTime(0.5,t+1.0); g.gain.exponentialRampToValueAtTime(0.0001,t+d);
  src.connect(lp).connect(g).connect(AC.destination); src.start(t); src.stop(t+d);
  const o=AC.createOscillator(), og=AC.createGain(); o.type="sine"; o.frequency.setValueAtTime(48,t); o.frequency.exponentialRampToValueAtTime(90,t+1.5);
  og.gain.setValueAtTime(0.0001,t); og.gain.exponentialRampToValueAtTime(0.25,t+0.2); og.gain.exponentialRampToValueAtTime(0.0001,t+d*0.9);
  o.connect(og).connect(AC.destination); o.start(t); o.stop(t+d);
}
/* Knopfdruck: kurzes, weiches „Tock“. Nur, wenn die Aktion nicht schon selbst einen Ton gemacht hat */
let sndAt=-1e9;
function uiClick(){ if(performance.now()-sndAt>45) SFX.click(); }
function uiAct(b){ b.act(); uiClick(); }
document.addEventListener("click",e=>{ const b=e.target&&e.target.closest&&e.target.closest("button"); if(b&&!b.disabled){ audioInit(); uiClick(); } });
const SFX={
  click:()=>{ tone(430,0.07,"triangle",250,0.1); tone(1250,0.025,"sine",800,0.035); },
  crack:()=>tone(1400,0.08,"square",900,0.03),
  shatter:()=>{tone(1800,0.12,"triangle",600,0.05);tone(2400,0.08,"triangle",1200,0.03,0.03);},
  splash:()=>tone(180,0.15,"sine",420,0.05),
  jump:()=>tone(250,0.11,"triangle",470,0.055),
  air:()=>softPuff(),
  coin:()=>{tone(1046,0.05,"sine",null,0.045);tone(1568,0.13,"sine",null,0.04,0.045);},
  stomp:()=>{tone(260,0.12,"triangle",90,0.18);},
  bump:()=>tone(140,0.08,"triangle",100,0.15),
  power:()=>[523,659,784,1047].forEach((f,i)=>tone(f,0.1,"triangle",null,0.12,i*0.06)),
  hurt:()=>tone(400,0.25,"sawtooth",120,0.08),
  die:()=>[660,520,400,280].forEach((f,i)=>tone(f,0.16,"triangle",null,0.14,i*0.12)),
  check:()=>[523,784,1047].forEach((f,i)=>tone(f,0.12,"triangle",null,0.12,i*0.08)),
  star:()=>[784,988,1175,1568].forEach((f,i)=>tone(f,0.12,"sine",null,0.14,i*0.07)),
  win:()=>[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,0.18,"triangle",null,0.13,i*0.11)),
  launch:()=>launchSound(),
  shot:()=>tone(620,0.09,"triangle",300,0.05),
  slam:()=>{ tone(90,0.35,"sine",40,0.3); noiseBurst(0.3,300,120,0.25); },
  spit:()=>tone(300,0.15,"sine",160,0.1),
  bossHurt:()=>{ tone(220,0.18,"square",110,0.07); tone(160,0.22,"triangle",80,0.1,0.05); },
  bossRoar:()=>{ tone(70,0.6,"sawtooth",55,0.06); tone(110,0.5,"square",70,0.03,0.05); },
};
// ---- Audio robuster machen (iPhone: Stummschalter, unterbrochener AudioContext) ----
let SILENT_EL=null;
function audioUnlock(){ let hasSession=false; try{ if(navigator.audioSession){ hasSession=true; if(navigator.audioSession.type!=="playback") navigator.audioSession.type="playback"; } }catch(e){}
  if(!hasSession&&!SILENT_EL){ try{ const sr=8000,n=4000,b=new Uint8Array(44+n*2), v=new DataView(b.buffer), w=(o,s)=>{ for(let i=0;i<s.length;i++) b[o+i]=s.charCodeAt(i); };
      w(0,"RIFF"); v.setUint32(4,36+n*2,true); w(8,"WAVEfmt "); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true); v.setUint32(24,sr,true); v.setUint32(28,sr*2,true); v.setUint16(32,2,true); v.setUint16(34,16,true); w(36,"data"); v.setUint32(40,n*2,true);
      let s=""; for(let i=0;i<b.length;i++) s+=String.fromCharCode(b[i]); SILENT_EL=document.createElement("audio"); SILENT_EL.src="data:audio/wav;base64,"+btoa(s); SILENT_EL.loop=false; SILENT_EL.setAttribute("playsinline",""); SILENT_EL.preload="auto"; }catch(e){ SILENT_EL={play(){return Promise.resolve();},paused:false}; } }
  if(!hasSession&&!muted&&SILENT_EL&&!SILENT_EL.done){ SILENT_EL.done=true; const p=SILENT_EL.play(); if(p&&p.catch) p.catch(()=>{}); /* nur einmal kurz, damit keine Mediensteuerung erscheint */ }
  if(AC&&(AC.state==="closed")) AC=null;
  if(AC&&AC.state!=="running"){ AC.resume().catch(()=>{}); if(AC.state==="interrupted"&&performance.now()-acTry>3000){ try{ AC.close(); }catch(e){} AC=null; MUS.nodes=null; } }
  audioInit(); }
for(const ev of ["touchend","pointerup","click","keydown"]) addEventListener(ev,()=>audioUnlock(),{passive:true,capture:true});
document.addEventListener("visibilitychange",()=>{ if(document.hidden){ if(AC&&AC.state==="running") AC.suspend().catch(()=>{}); } });

// ---- Hintergrundmusik in den Menüs (ruhig, synthetisch, abschaltbar) ----
let musicOn=true; try{ musicOn=localStorage.getItem("pluto_music")!=="0"; }catch(e){}
function setMusic(v){ musicOn=!!v; try{ localStorage.setItem("pluto_music",musicOn?"1":"0"); }catch(e){} }
function setSound(v){ muted=!v; try{ localStorage.setItem("pluto_mute",muted?"1":"0"); }catch(e){} if(!muted) audioUnlock(); }
const MUS={ nodes:null, next:0, step:0, playing:false };
const MUS_CH=[[48,55,59,64],[45,52,55,60],[41,48,52,57],[43,50,55,59]]; /* Cmaj7, Am7, Fmaj7, G */
const mf=n=>440*Math.pow(2,(n-69)/12);
function musNodes(){ if(MUS.nodes||!AC) return MUS.nodes; const out=AC.createGain(); out.gain.value=0.0001; const lp=AC.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=2400;
  const dl=AC.createDelay(1.0); dl.delayTime.value=0.43; const fb=AC.createGain(); fb.gain.value=0.38; const wet=AC.createGain(); wet.gain.value=0.35;
  lp.connect(out); lp.connect(dl); dl.connect(fb).connect(dl); dl.connect(wet).connect(out); out.connect(AC.destination); MUS.nodes={out,lp}; return MUS.nodes; }
function musNote(f,t,d,type,vol,att=0.02){ const n=MUS.nodes; const o=AC.createOscillator(), g=AC.createGain(); o.type=type; o.frequency.value=f; g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+att); g.gain.exponentialRampToValueAtTime(0.0001,t+d); o.connect(g).connect(n.lp); o.start(t); o.stop(t+d+0.05); }
function musSchedule(){ const beat=60/76/2; while(MUS.next<AC.currentTime+0.6){ const t=MUS.next, s=MUS.step, bar=Math.floor(s/16)%4, ch=MUS_CH[bar], i=s%16;
    if(i===0){ for(const n of ch){ musNote(mf(n),t,beat*16+0.3,"sine",0.045,0.9); musNote(mf(n)*1.003,t,beat*16+0.3,"triangle",0.02,1.2); } musNote(mf(ch[0]-12),t,beat*15,"sine",0.06,0.3); }
    const pat=[0,2,1,3,2,1,3,2]; if(i%2===0){ const n=ch[pat[(i/2)%8]]+12+(i===14&&bar===3?2:0); musNote(mf(n),t,beat*2.2,"sine",i%4===0?0.05:0.032,0.01); }
    if(i===8&&Math.floor(s/64)%2===1) musNote(mf(ch[3]+24),t,beat*4,"triangle",0.018,0.02);
    MUS.next+=beat; MUS.step++; } }
const MUS_STATES=new Set(["title","solar","map","hangar","mp","edlist"]);
setInterval(()=>{ if(!AC||AC.state!=="running") return; const want=musicOn&&!muted&&MUS_STATES.has(typeof state!=="undefined"?state:"")&&!(typeof MP!=="undefined"&&MP.inGame);
  if(want&&!MUS.playing){ const n=musNodes(); if(!n) return; MUS.playing=true; MUS.next=Math.max(MUS.next,AC.currentTime+0.05); n.out.gain.cancelScheduledValues(AC.currentTime); n.out.gain.setValueAtTime(Math.max(0.0001,n.out.gain.value),AC.currentTime); n.out.gain.exponentialRampToValueAtTime(0.9,AC.currentTime+1.5); }
  if(!want&&MUS.playing){ MUS.playing=false; const n=MUS.nodes; n.out.gain.cancelScheduledValues(AC.currentTime); n.out.gain.setValueAtTime(Math.max(0.0001,n.out.gain.value),AC.currentTime); n.out.gain.exponentialRampToValueAtTime(0.0001,AC.currentTime+0.8); }
  if(MUS.playing) musSchedule(); },150);
