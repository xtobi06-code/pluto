// ---------- Audio (synthetisch) ---------------------------------
let AC=null, muted=false;
try{muted=localStorage.getItem("pluto_mute")==="1";}catch(e){}
let acTry=0;
function audioInit(){ if(AC){ if(!muted&&AC.state==="suspended"&&performance.now()-acTry>1500){ acTry=performance.now(); AC.resume().catch(()=>{}); } return; } if(muted) return;
  try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){} }
function tone(f,d,type="square",f2=null,vol=0.12,delay=0){
  if(!AC||muted) return; const t=AC.currentTime+delay;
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
const SFX={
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
