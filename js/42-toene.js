// ================================================================
//  TÖNE DER AUSRÜSTUNG: jeder Blaster, jedes Jetpack und jede Rakete klingt nach ihrem Aussehen.  PREISE stehen am Ende an einer Stelle.
//  Blaster und Jetpack hört man ständig: kurz, leise, weich und jedes Mal minimal anders.
// ================================================================
const sJit=()=>0.975+Math.random()*0.05;
/* Luftiger Schub */ const puff=(d,vol,lp,lpTo)=>rumble(d,{vol,lp,lpTo,at:0.025});
const BLAST_SND={
 std:k=>{ syn(640*k,0.11,{to:300,vol:0.055,type:"triangle",at:0.006,lp:2200}); syn(320*k,0.09,{to:170,vol:0.04}); },
 frost:k=>{ syn(1319*k,0.15,{to:1568*k,vol:0.026,at:0.005}); syn(1976*k,0.11,{vol:0.014,at:0.004,delay:0.03}); syn(520*k,0.08,{to:700,vol:0.03}); },
 slime:k=>{ syn(210*k,0.12,{to:520*k,vol:0.07,at:0.01}); syn(330*k,0.09,{to:180*k,vol:0.045,delay:0.07}); },
 retro:k=>{ syn(698*k,0.17,{to:196*k,vol:0.06,at:0.008,lp:1500,lpTo:600}); syn(349*k,0.12,{to:131*k,vol:0.03,at:0.008}); },
 magma:k=>{ syn(230*k,0.18,{to:95*k,vol:0.1,at:0.008}); rumble(0.2,{vol:0.09,lp:900,lpTo:260,at:0.01}); },
 storm:k=>{ [880,1175,740].forEach((f,i)=>syn(f*k,0.05,{to:f*0.75*k,vol:0.032,type:"triangle",at:0.004,delay:i*0.028,lp:2400})); syn(260*k,0.1,{to:160,vol:0.04}); },
 saturn:k=>{ syn(587*k,0.3,{vol:0.038,at:0.006,vib:0.012}); syn(880*k,0.24,{vol:0.02,at:0.006,vib:0.012}); syn(294*k,0.1,{to:220,vol:0.04}); },
 banana:k=>{ syn(300*k,0.09,{to:560*k,vol:0.06,type:"triangle",at:0.008,lp:1600}); syn(560*k,0.13,{to:290*k,vol:0.05,type:"triangle",at:0.01,delay:0.075,lp:1600}); },
 void:k=>{ syn(130*k,0.24,{to:330*k,vol:0.075,at:0.11}); syn(196*k,0.24,{to:490*k,vol:0.035,at:0.12}); },
 photon:k=>{ syn(784*k,0.16,{to:1568*k,vol:0.032,at:0.008}); syn(1175*k,0.13,{to:1760*k,vol:0.016,at:0.01,delay:0.02}); syn(392*k,0.1,{vol:0.03}); },
 /* satter Druck, runder Doppelstrahl, leises Echo */ quasar:k=>{ syn(110*k,0.14,{vol:0.12,at:0.006}); for(const [q,v] of [[1,0.036],[1.01,0.032]]) syn(622*k*q,0.18,{to:123*k*q,vol:v,type:"triangle",at:0.008,lp:1150,lpTo:380}); syn(311*k,0.15,{to:92*k,vol:0.045,at:0.008}); syn(330*k,0.14,{to:92*k,vol:0.018,at:0.012,delay:0.12}); },
 eclipse:k=>{ syn(165*k,0.24,{to:73*k,vol:0.12,at:0.008}); syn(330*k,0.22,{to:247*k,vol:0.04,type:"triangle",at:0.02,lp:900}); rumble(0.22,{vol:0.05,lp:420,at:0.02}); }};
SFX.blast=(id,mega)=>{ const k=sJit()*(mega?0.88:1); (BLAST_SND[id]||BLAST_SND.std)(k); if(mega) syn(196*k,0.16,{to:110,vol:0.05}); };
const JET_SND={
 std:()=>softPuff(),
 stardust:k=>{ puff(0.2,0.09,700,300); [1047,1319,1568].forEach((f,i)=>syn(f*k,0.16,{vol:0.018,at:0.006,delay:i*0.045})); },
 bubbles:k=>{ [340,430,560].forEach((f,i)=>syn(f*k,0.075,{to:f*1.6*k,vol:0.05,at:0.008,delay:i*0.055})); },
 confetti:k=>{ syn(520*k,0.06,{to:190,vol:0.08,at:0.004}); puff(0.14,0.08,1300,500); [784,988,880].forEach((f,i)=>syn(f*k,0.09,{vol:0.02,at:0.005,delay:0.06+i*0.04})); },
 hearts:k=>{ puff(0.18,0.06,600,280); syn(523*k,0.2,{vol:0.045,at:0.015}); syn(659*k,0.26,{vol:0.045,at:0.015,delay:0.09}); },
 pixel:k=>{ syn(392*k,0.055,{vol:0.04,type:"triangle",at:0.005,hold:0.025,lp:1300}); syn(587*k,0.08,{vol:0.036,type:"triangle",at:0.005,hold:0.03,delay:0.055,lp:1300}); },
 frost:k=>{ puff(0.26,0.08,1500,700); syn(1568*k,0.2,{to:1319*k,vol:0.016,at:0.01}); },
 rainbow:k=>{ puff(0.18,0.05,700,300); [523,587,659,784,1047].forEach((f,i)=>syn(f*k,0.11,{vol:0.032,at:0.008,delay:i*0.035})); },
 /* erst knistert der Blitz, dann grollt es */ thunder:k=>{ for(const [d,v] of [[0,0.1],[0.03,0.06],[0.052,0.085],[0.09,0.04]]) hiss(0.028,{vol:v,lp:3600,lpTo:1300,hp:350,at:0.002,delay:d}); syn(740*k,0.1,{to:165,vol:0.03,type:"triangle",at:0.003,lp:2000}); hiss(0.5,{vol:0.3,lp:420,lpTo:110,at:0.05,delay:0.05,brown:true,trem:11}); },
 void:k=>{ syn(330*k,0.3,{to:98*k,vol:0.08,at:0.05}); syn(247*k,0.3,{to:73*k,vol:0.05,at:0.05}); },
 feather:k=>{ puff(0.3,0.1,900,420); syn(880*k,0.24,{to:1175*k,vol:0.014,at:0.07}); },
 galaxy:k=>{ syn(392*k,0.34,{to:659*k,vol:0.045,at:0.05,vib:0.03}); syn(587*k,0.3,{to:988*k,vol:0.022,at:0.08,vib:0.03}); puff(0.22,0.05,600,300); },
 quasar:k=>{ syn(220*k,0.24,{to:659*k,vol:0.05,type:"triangle",at:0.02,lp:1500}); syn(224*k,0.24,{to:671*k,vol:0.04,type:"triangle",at:0.02,lp:1500}); puff(0.2,0.07,700,280); },
 /* Sonneneruption: Flamme faucht auf, warmer Akkord glüht nach */ eclipse:k=>{ hiss(0.42,{vol:0.075,lp:300,mid:1900,lpTo:350,at:0.09}); hiss(0.4,{vol:0.2,lp:380,lpTo:160,at:0.04,brown:true}); [147,220,294].forEach((f,i)=>syn(f*k,0.46,{to:f*1.12*k,vol:0.045-i*0.01,type:"triangle",at:0.09+i*0.02,hold:0.08,lp:1000,lpTo:400})); }};
SFX.jet=id=>(JET_SND[id]||JET_SND.std)(sJit());

// ---- Raketen: Schub plus eigener Klang. q=1 Start (2,4 s), q<1 kurzer Flug zwischen den Planeten ----
function thrust(q,{vol=0.42,lo=180,hi=1400,sub=48,subTo=90,subVol=0.22,trem=0}={}){ if(!AC||muted) return; sndAt=performance.now(); const b=noiseBuf(false), t=AC.currentTime+0.03, d=2.4*q, v=(q<1?0.62:1)*0.5, s=AC.createBufferSource(), p=AC.createBiquadFilter(), f=AC.createBiquadFilter(), g=AC.createGain(); s.buffer=b; p.type="lowpass"; p.frequency.value=3200; f.type="lowpass"; f.Q.value=0.7; f.frequency.setValueAtTime(lo,t); f.frequency.exponentialRampToValueAtTime(hi,t+d*0.38); f.frequency.exponentialRampToValueAtTime(Math.max(120,hi*0.36),t+d);
  /* zweistufig einblenden: ganz leise beginnen, dann anschwellen */ g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol*v*0.12,t+d*0.05); g.gain.linearRampToValueAtTime(vol*v,t+d*0.2); g.gain.setValueAtTime(vol*v,t+d*0.4); g.gain.exponentialRampToValueAtTime(0.0001,t+d); s.connect(p).connect(f).connect(g);
  let out=g; if(trem){ const a=AC.createGain(), o=AC.createOscillator(), m=AC.createGain(); a.gain.value=0.65; o.frequency.setValueAtTime(trem,t); o.frequency.linearRampToValueAtTime(trem*2.4,t+d*0.6); m.gain.value=0.35; o.connect(m).connect(a.gain); o.start(t); o.stop(t+d); g.connect(a); out=a; } out.connect(AC.destination); s.start(t,Math.random()*0.5); s.stop(t+d); syn(sub,d*0.9,{to:subTo,vol:subVol*(q<1?0.62:1),at:d*0.16}); }
const ROCKET_SND={
 std:q=>thrust(q),
 retro:q=>{ thrust(q,{trem:11,hi:1000}); syn(196,1.6*q,{to:392,vol:0.03,type:"triangle",at:0.3*q,lp:900}); },
 /* Eiswind mit einem Hauch Glas und einzelnen Splittern */ ice:q=>{ thrust(q,{vol:0.36,hi:1500,subVol:0.18}); hiss(2.0*q,{vol:0.024,lp:1500,mid:2800,lpTo:1200,hp:700,at:0.5*q,hold:0.4*q}); syn(587,1.7*q,{vol:0.012,at:0.6*q,hold:0.2*q}); for(let i=0;i<6;i++) syn(1100+Math.random()*700,0.1,{vol:0.007+0.004*Math.random(),at:0.004,delay:(0.8+Math.random()*1.0)*q}); },
 saucer:q=>{ thrust(q,{vol:0.1,hi:700,subVol:0.1}); syn(262,2.0*q,{to:784,vol:0.075,at:0.2*q,hold:0.8*q,vib:0.045}); syn(131,2.0*q,{to:392,vol:0.05,at:0.2*q,vib:0.045}); },
 banana:q=>{ thrust(q,{vol:0.2,hi:900,subVol:0.12}); syn(262,1.15*q,{to:1175,vol:0.06,at:0.05,hold:0.7*q}); syn(523,0.16,{to:300,vol:0.05,type:"triangle",delay:0.0,lp:1500}); },
 /* warmer Akkord, der einmal aufgeht und glitzert */ gold:q=>{ thrust(q,{vol:0.32,hi:1200}); [196,294,392,494].forEach((f,i)=>syn(f,1.9*q,{vol:0.036-i*0.005,type:"triangle",at:0.5*q,hold:0.45*q,lp:1500,lpTo:600,vib:0.004})); for(let i=0;i<7;i++) syn([1175,1568,1976][i%3],0.25,{vol:0.006,at:0.01,delay:(0.5+i*0.13)*q}); },
 seraph:q=>{ thrust(q,{vol:0.18,hi:1100,subVol:0.12}); [262,330,392,523].forEach((f,i)=>syn(f,2.0*q,{vol:0.036,type:"triangle",at:0.45*q,hold:0.6*q,delay:i*0.08*q,lp:1300,vib:0.005})); },
 quasar:q=>{ thrust(q,{vol:0.26,hi:1500,trem:7}); for(const f of [110,110.9]) syn(f,1.7*q,{to:f*5,vol:0.05,type:"triangle",at:0.25*q,hold:0.6*q,lp:1300}); },
 eclipse:q=>{ thrust(q,{vol:0.46,lo:140,hi:800,sub:40,subTo:66,subVol:0.28}); for(const f of [147,220,294]) syn(f,2.1*q,{to:f*0.94,vol:0.045,type:"triangle",at:0.5*q,hold:0.5*q,lp:600}); }};
const rocketSnd=(id,q)=>(ROCKET_SND[id]||ROCKET_SND.std)(q);
SFX.launch=()=>rocketSnd(COSM.rocket.cur(),1);
/* Flug zwischen den Planeten: bei jeder Rakete nur das Rauschen des Schubs, ohne Ton */ SFX.flight=()=>{ thrust(0.38,{subVol:0.0002}); hiss(0.85,{vol:0.16,lp:260,mid:420,lpTo:140,at:0.16,brown:true}); };
/* Im Hangar und Shop hört man beim Auswählen gleich, wie es klingt */
SFX.preview=(kind,id)=>{ if(kind==="blaster"){ SFX.blast(id); setTimeout(()=>SFX.blast(id),240); } else if(kind==="jet") SFX.jet(id); else if(kind==="rocket") rocketSnd(id,0.45); else SFX.click(); };

// ---- Preise: was man ständig sieht, kostet mehr. Buddy und Blaster sind immer im Bild, die Rakete nur am Levelende und auf den Karten ----
const PRICES={
 skin:{frog:150,ninja:200,panda:250,axo:300,gold:400,fox:500,samurai:700,mecha:950,venom:1150,phoenix:1500,valkyrie:1900,king:2400,quasar:2800},
 buddy:{duck:160,orbit:200,pup:280,bunny:320,guardian:550,serpent:700,quasar:900,raven:1050},
 blaster:{frost:120,slime:120,magma:160,storm:220,banana:260,retro:300,void:450,photon:600,quasar:800,eclipse:950},
 rocket:{retro:120,saucer:200,banana:200,seraph:450,quasar:650,eclipse:800},
 jet:{bubbles:80,confetti:80,hearts:100,pixel:180,rainbow:200,thunder:220,void:320,feather:380,galaxy:420,quasar:550,eclipse:650}};
for(const k in PRICES) for(const s of COSM[k].list()) if(PRICES[k][s.id]!=null) s[k==="skin"?"coins":"price"]=PRICES[k][s.id];
/* Paketpreise je Teil, rund 17 % günstiger als einzeln */
{ const C={quasar:[2350,650,550,750,450],valkyrie:[1580,500,370,450,300]}; for(const P of PACKS) P.items.forEach((q,i)=>{ q[2]=C[P.id][i]; }); }
