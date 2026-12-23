// ================================================================
//  KLANG: weiche Töne für Tor und Bosse. Kein Rechteck- oder Sägezahnbrummen, sanfter Einsatz, Wärme durch Tiefpass,
//  und der Körper liegt zwischen 200 und 700 Hz, damit auch Handylautsprecher ihn sauber wiedergeben.
// ================================================================
const SND_LEAD=0.012; /* kleiner Vorlauf, sonst beginnt ein Ton mitten in seiner Einblendung und knackt */
function syn(f,d,{to=0,vol=0.1,type="sine",at=0.015,delay=0,lp=0,lpTo=0,hold=0,vib=0,vf=5.2}={}){ if(!AC||muted) return; sndAt=performance.now(); const t=AC.currentTime+SND_LEAD+delay, o=AC.createOscillator(), g=AC.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if(to) o.frequency.exponentialRampToValueAtTime(to,t+d); if(vib){ const v=AC.createOscillator(), vg=AC.createGain(); v.frequency.value=vf; vg.gain.value=f*vib; v.connect(vg).connect(o.frequency); v.start(t); v.stop(t+d); }
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+at); if(hold) g.gain.setValueAtTime(vol,t+at+hold); g.gain.exponentialRampToValueAtTime(0.0001,t+d); let n=o; if(lp){ const q=AC.createBiquadFilter(); q.type="lowpass"; q.Q.value=0.5; q.frequency.setValueAtTime(lp,t); if(lpTo) q.frequency.exponentialRampToValueAtTime(lpTo,t+d); o.connect(q); n=q; } n.connect(g).connect(AC.destination); o.start(t); o.stop(t+d+0.02); }
/* Rauschen liegt fertig bereit: hell (white) für Luft und Knistern, tief (brown) für Rollen und Poltern */
function noiseBuf(brown){ const k=brown?"nBrown":"nWhite"; if(!AC[k]){ const n=AC.sampleRate*3, b=AC.createBuffer(1,n,AC.sampleRate), c=b.getChannelData(0); let l=0; for(let i=0;i<n;i++){ const w=Math.random()*2-1; if(brown){ l=l*0.94+w*0.06; c[i]=l*4; } else c[i]=w; } AC[k]=b; } return AC[k]; }
function hiss(d,{vol=0.05,lp=900,mid=0,lpTo=400,hp=0,at=0.02,delay=0,hold=0,brown=false,trem=0}={}){ if(!AC||muted) return; sndAt=performance.now(); const b=noiseBuf(brown), t=AC.currentTime+SND_LEAD+delay, s=AC.createBufferSource(), q=AC.createBiquadFilter(), g=AC.createGain(); s.buffer=b; s.loop=true; q.type="lowpass"; q.Q.value=0.4; q.frequency.setValueAtTime(lp,t); if(mid) q.frequency.exponentialRampToValueAtTime(mid,t+d*0.4); q.frequency.exponentialRampToValueAtTime(lpTo,t+d); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+at); if(hold) g.gain.setValueAtTime(vol,t+at+hold); g.gain.exponentialRampToValueAtTime(0.0001,t+d); let n=s.connect(q); if(hp){ const h=AC.createBiquadFilter(); h.type="highpass"; h.frequency.value=hp; n=n.connect(h); } n=n.connect(g); if(trem){ const a=AC.createGain(), o=AC.createOscillator(), m=AC.createGain(); a.gain.value=0.6; m.gain.value=0.4; o.frequency.value=trem; o.connect(m).connect(a.gain); o.start(t); o.stop(t+d); n=n.connect(a); } n.connect(AC.destination); s.start(t,Math.random()*2); s.stop(t+d+0.02); }
const rumble=(d,{vol=0.12,lp=320,lpTo=140,at=0.06,delay=0}={})=>hiss(d,{vol,lp,lpTo,at,delay,brown:true});
/* Metall, Eis oder Stein angeschlagen: schiefe Obertöne statt einer Tonhöhe, klingt nach Material und nicht nach Trommel */
function clank(f,delay=0,vol=0.05,d=0.2,lp=1800){ [1,1.47,2.09,2.76].forEach((r,i)=>syn(f*r,d*(1-i*0.17),{vol:vol/(1+i*0.8),at:0.004,delay,lp})); }
/* Klangstab wie bei einer Marimba: Grundton und ein leiser, kurzer Oberton */
function mallet(f,delay=0,vol=0.09,d=0.42){ syn(f,d,{vol,delay,at:0.008}); syn(f*3.98,d*0.22,{vol:vol*0.16,delay,at:0.005}); }

// ---- Tore: Geräusch nach Material statt Melodie. w = Welt ----
const GATE_MAT=["metal","metal","ice","stone","tech","energy","stone","ice","energy"];
const GATE_UP={
 /* Kette rasselt, Gitter schleift */ metal(){ hiss(0.62,{vol:0.1,lp:300,lpTo:240,at:0.08,hold:0.35,brown:true}); for(let i=0;i<6;i++){ const t=0.03+i*0.092; clank(250+(i%2)*38,t,0.02,0.07,1500); hiss(0.045,{vol:0.045,lp:1500,lpTo:600,at:0.004,delay:t}); } clank(170,0.6,0.03,0.16,1000); },
 /* Eis knirscht auseinander */ ice(){ hiss(0.6,{vol:0.035,lp:1500,mid:2200,lpTo:900,hp:500,at:0.1,hold:0.2,trem:23}); hiss(0.6,{vol:0.09,lp:260,lpTo:200,at:0.1,brown:true}); for(let i=0;i<5;i++) hiss(0.03,{vol:0.05,lp:2600,lpTo:1200,at:0.003,delay:0.02+i*0.11+Math.random()*0.04}); },
 /* schwere Platte rollt langsam über Stein */ stone(){ hiss(1.0,{vol:0.24,lp:240,mid:330,lpTo:170,at:0.24,hold:0.4,brown:true,trem:7}); hiss(0.95,{vol:0.1,lp:170,lpTo:120,at:0.3,hold:0.3,brown:true}); },
 /* Druckluft und Motor, weich eingeblendet */ tech(){ hiss(0.5,{vol:0.028,lp:1300,lpTo:600,hp:250,at:0.14}); syn(110,0.72,{to:165,vol:0.05,type:"triangle",at:0.18,hold:0.3,lp:480}); hiss(0.7,{vol:0.08,lp:280,at:0.18,hold:0.25,brown:true}); clank(196,0.74,0.016,0.1,1000); },
 /* Feld fährt langsam herunter */ energy(){ syn(196,1.0,{to:73,vol:0.07,at:0.1,hold:0.2,lp:560,vib:0.014,vf:12}); syn(294,0.9,{to:110,vol:0.022,type:"triangle",at:0.12,hold:0.15,lp:700,vib:0.018,vf:15}); hiss(0.9,{vol:0.02,lp:1100,lpTo:260,at:0.12}); }};
/* Zufallen: erst hört man die Bewegung (SLAM_T Sekunden, so lange wie im Bild), dann das weiche Aufsetzen */
const SLAM_T=0.8;
const GATE_SLAM={
 metal(){ let t=0.02, d=0.13; while(t<SLAM_T-0.05){ clank(240-t*50,t,0.016,0.07,1300); hiss(0.045,{vol:0.036,lp:1300,lpTo:500,at:0.005,delay:t}); t+=d; d*=0.86; } hiss(SLAM_T,{vol:0.09,lp:260,at:0.2,hold:0.4,brown:true}); hiss(0.36,{vol:0.3,lp:380,lpTo:110,at:0.01,delay:SLAM_T,brown:true}); clank(110,SLAM_T,0.036,0.55,800); },
 ice(){ hiss(SLAM_T,{vol:0.028,lp:1300,mid:1900,lpTo:900,hp:450,at:0.2,hold:0.3,trem:16}); hiss(SLAM_T,{vol:0.08,lp:240,at:0.2,hold:0.35,brown:true}); hiss(0.34,{vol:0.3,lp:340,lpTo:110,at:0.01,delay:SLAM_T,brown:true}); for(let i=0;i<4;i++) hiss(0.035,{vol:0.022,lp:2300,lpTo:1100,at:0.003,delay:SLAM_T+0.03+i*0.05}); },
 stone(){ hiss(SLAM_T+0.05,{vol:0.2,lp:240,mid:320,lpTo:180,at:0.22,hold:0.35,brown:true,trem:7}); hiss(0.55,{vol:0.5,lp:260,lpTo:70,at:0.012,delay:SLAM_T,brown:true}); syn(58,0.4,{vol:0.14,at:0.012,delay:SLAM_T}); },
 tech(){ syn(165,SLAM_T,{to:110,vol:0.045,type:"triangle",at:0.15,hold:0.4,lp:480}); hiss(SLAM_T,{vol:0.07,lp:280,at:0.15,hold:0.4,brown:true}); hiss(0.2,{vol:0.22,lp:420,lpTo:140,at:0.008,delay:SLAM_T,brown:true}); clank(147,SLAM_T,0.02,0.16,900); hiss(0.4,{vol:0.02,lp:1400,lpTo:500,hp:300,at:0.09,delay:SLAM_T+0.06}); },
 energy(){ syn(73,SLAM_T+0.25,{to:165,vol:0.075,at:0.3,hold:0.35,lp:520,vib:0.014,vf:12}); syn(110,SLAM_T+0.25,{to:247,vol:0.022,type:"triangle",at:0.35,hold:0.3,lp:650,vib:0.018,vf:15}); hiss(0.4,{vol:0.2,lp:240,lpTo:90,at:0.03,delay:SLAM_T,brown:true}); }};
const gateMat=()=>GATE_MAT[(L&&L.world)||1]||"metal";
SFX.gateUp=m=>GATE_UP[m||gateMat()]();
SFX.gateSlam=m=>GATE_SLAM[m||gateMat()]();
/* leise Schritte im Gang */ SFX.gateIn=()=>{ for(let i=0;i<3;i++) hiss(0.07,{vol:0.075-i*0.018,lp:420,lpTo:160,at:0.006,delay:0.04+i*0.15,brown:true}); };
SFX.gateOpen=()=>[392,494,587,784].forEach((f,i)=>mallet(f,i*0.14,0.05,0.7));
// ---- Bosse ----
/* Aufprall ganz ohne Tonrutsch und ohne Höhen; die leisen Obertöne von 55 Hz lassen ihn auch auf dem Handy tief wirken */ SFX.slam=()=>{ hiss(0.7,{vol:0.55,lp:140,lpTo:55,at:0.014,brown:true}); [[55,0.3,0.6],[82,0.13,0.5],[110,0.11,0.42],[165,0.03,0.26]].forEach(([f,v,d])=>syn(f,d,{vol:v,at:0.014})); };
/* Angriff kündigt sich an: jeder Boss auf seine Art */
const BOSS_CALL=[null,
 /* Sonnenritter: Klinge wird gezogen */ ()=>{ hiss(0.34,{vol:0.06,lp:900,mid:2600,lpTo:1500,hp:500,at:0.2}); clank(330,0.24,0.028,0.3,2000); },
 /* Frostgolem: Eis knackt, tiefes Schnauben */ ()=>{ hiss(0.42,{vol:0.26,lp:260,mid:420,lpTo:160,at:0.16,brown:true}); for(let i=0;i<3;i++) hiss(0.03,{vol:0.045,lp:2200,lpTo:900,at:0.003,delay:0.06+i*0.09}); },
 /* Lavawurm: es brodelt */ ()=>{ hiss(0.5,{vol:0.24,lp:240,mid:480,lpTo:180,at:0.2,brown:true,trem:13}); [120,95,140].forEach((f,i)=>syn(f,0.12,{to:f*1.8,vol:0.05,delay:i*0.1})); },
 /* Mutterschiff: Antrieb zieht hoch */ ()=>{ syn(147,0.44,{to:294,vol:0.06,at:0.12,hold:0.12,vib:0.03,vf:9}); syn(220,0.44,{to:440,vol:0.02,at:0.14,vib:0.03,vf:9}); },
 /* Sturmauge: Windstoß mit fernem Grollen */ ()=>{ hiss(0.55,{vol:0.05,lp:300,mid:1300,lpTo:350,at:0.24}); hiss(0.5,{vol:0.18,lp:220,lpTo:120,at:0.2,brown:true}); },
 /* Ringritter: Ring schwirrt */ ()=>{ syn(233,0.44,{to:311,vol:0.05,at:0.14,vib:0.05,vf:15}); hiss(0.4,{vol:0.028,lp:700,mid:1600,lpTo:600,at:0.16,trem:15}); },
 /* Krake: dumpfes Gurgeln */ ()=>{ [98,131,87,117].forEach((f,i)=>syn(f,0.15,{to:f*1.45,vol:0.08,at:0.03,delay:i*0.085})); hiss(0.45,{vol:0.13,lp:260,lpTo:160,at:0.12,brown:true}); },
 /* Void-Lord: Sog, der abreißt */ ()=>{ syn(65,0.5,{to:196,vol:0.09,at:0.4}); syn(98,0.5,{to:294,vol:0.04,at:0.4}); hiss(0.5,{vol:0.03,lp:200,lpTo:1200,at:0.42}); }];
SFX.bossRoar=w=>(BOSS_CALL[w||(L&&L.world)||1]||BOSS_CALL[1])();
/* Auftritt: ein einziger Ton, der langsam aus der Tiefe wächst und lange ausklingt */
SFX.bossIntro=()=>{ syn(73.5,2.9,{vol:0.11,at:0.7,hold:0.6}); for(const q of [1,1.006]) syn(147*q,2.8,{vol:0.06,type:"triangle",at:0.95,hold:0.55,lp:420,lpTo:300,vib:0.004,vf:4.2}); syn(220,2.6,{vol:0.028,type:"triangle",at:1.15,hold:0.45,lp:700,lpTo:300,vib:0.005,vf:4.2}); syn(294,2.4,{vol:0.012,type:"triangle",at:1.3,hold:0.3,lp:800,lpTo:300}); hiss(2.6,{vol:0.13,lp:110,mid:300,lpTo:90,at:0.95,hold:0.3,brown:true}); };
/* neue Phase: nur ein leises, tiefes Anschwellen */
SFX.bossPhase=()=>{ syn(110,0.6,{to:131,vol:0.075,at:0.22}); syn(165,0.55,{to:196,vol:0.03,at:0.24}); hiss(0.5,{vol:0.08,lp:260,at:0.2,brown:true}); };
/* Treffer: weicher, runder Schlag */
SFX.bossHurt=()=>{ const k=0.95+Math.random()*0.1; syn(208*k,0.15,{to:147*k,vol:0.13,at:0.008}); syn(312*k,0.09,{to:220*k,vol:0.03,at:0.008}); hiss(0.11,{vol:0.16,lp:480,lpTo:170,at:0.004,brown:true}); };
SFX.spit=()=>{ hiss(0.13,{vol:0.05,lp:1100,lpTo:350,at:0.012}); syn(247,0.14,{to:131,vol:0.07,at:0.01}); };
SFX2.laserWarn=()=>{ for(const d of [0,0.13]) syn(392,0.1,{vol:0.045,at:0.02,delay:d}); };
SFX2.laser=()=>{ syn(740,0.34,{to:185,vol:0.05,type:"triangle",at:0.01,lp:1300,lpTo:420}); syn(370,0.36,{to:92,vol:0.07,at:0.01}); syn(746,0.34,{to:188,vol:0.03,type:"triangle",at:0.01,lp:1300,lpTo:420}); };
/* hält so lange wie der Strahl selbst */ SFX2.beam=()=>{ syn(165,2.35,{to:330,vol:0.055,at:0.2,hold:1.6,vib:0.03,vf:6}); syn(247,2.35,{to:494,vol:0.018,at:0.3,hold:1.4,vib:0.03,vf:6}); };
SFX2.zap=()=>{ for(const [d,k,v] of [[0,1,0.05],[0.075,0.84,0.034],[0.135,1.1,0.018]]) syn(880*k,0.095,{to:247*k,vol:v,type:"triangle",at:0.004,delay:d,lp:1500,lpTo:500,vib:0.07,vf:55}); syn(440,0.24,{to:147,vol:0.05,at:0.008,delay:0.02}); };
// ---- Pluto und Spielwelt ----
SFX.hurt=()=>{ syn(262,0.2,{to:165,vol:0.1,type:"triangle",at:0.01,lp:750,lpTo:350}); syn(131,0.18,{to:98,vol:0.08,at:0.01}); };
SFX.crack=()=>{ for(const [d,v] of [[0,0.07],[0.038,0.045]]) hiss(0.045,{vol:v,lp:1100,lpTo:420,at:0.003,delay:d}); hiss(0.08,{vol:0.13,lp:420,lpTo:180,at:0.004,brown:true}); };
SFX.shatter=()=>{ hiss(0.1,{vol:0.035,lp:2000,lpTo:900,at:0.003}); for(let i=0;i<5;i++) syn(900+Math.random()*900,0.13,{vol:0.012,at:0.004,delay:0.01+i*0.024}); };
/* tiefes, sattes „Tock“ */ SFX.click=()=>{ syn(175,0.1,{to:156,vol:0.13,at:0.004}); syn(350,0.05,{vol:0.045,at:0.003}); hiss(0.022,{vol:0.03,lp:900,lpTo:400,at:0.002}); };
