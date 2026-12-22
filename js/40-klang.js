// ================================================================
//  KLANG: weiche Töne für Tor und Bosse. Kein Rechteck- oder Sägezahnbrummen, sanfter Einsatz, Wärme durch Tiefpass,
//  und der Körper liegt zwischen 200 und 700 Hz, damit auch Handylautsprecher ihn sauber wiedergeben.
// ================================================================
function syn(f,d,{to=0,vol=0.1,type="sine",at=0.015,delay=0,lp=0,lpTo=0,hold=0,vib=0}={}){ if(!AC||muted) return; sndAt=performance.now(); const t=AC.currentTime+delay, o=AC.createOscillator(), g=AC.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if(to) o.frequency.exponentialRampToValueAtTime(to,t+d); if(vib){ const v=AC.createOscillator(), vg=AC.createGain(); v.frequency.value=5.2; vg.gain.value=f*vib; v.connect(vg).connect(o.frequency); v.start(t); v.stop(t+d); }
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+at); if(hold) g.gain.setValueAtTime(vol,t+at+hold); g.gain.exponentialRampToValueAtTime(0.0001,t+d); let n=o; if(lp){ const q=AC.createBiquadFilter(); q.type="lowpass"; q.Q.value=0.5; q.frequency.setValueAtTime(lp,t); if(lpTo) q.frequency.exponentialRampToValueAtTime(lpTo,t+d); o.connect(q); n=q; } n.connect(g).connect(AC.destination); o.start(t); o.stop(t+d+0.02); }
/* dumpfes Rollen oder Poltern: tiefes Rauschen ohne Zischen */
function rumble(d,{vol=0.12,lp=320,lpTo=140,at=0.06,delay=0}={}){ if(!AC||muted) return; sndAt=performance.now(); const t=AC.currentTime+delay, n=Math.ceil(AC.sampleRate*d), b=AC.createBuffer(1,n,AC.sampleRate), c=b.getChannelData(0); let l=0; for(let i=0;i<n;i++){ l=l*0.94+(Math.random()*2-1)*0.06; c[i]=l*4; } const s=AC.createBufferSource(), q=AC.createBiquadFilter(), g=AC.createGain(); s.buffer=b; q.type="lowpass"; q.Q.value=0.4; q.frequency.setValueAtTime(lp,t); q.frequency.exponentialRampToValueAtTime(lpTo,t+d); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+at); g.gain.exponentialRampToValueAtTime(0.0001,t+d); s.connect(q).connect(g).connect(AC.destination); s.start(t); s.stop(t+d); }
/* Klangstab wie bei einer Marimba: Grundton und ein leiser, kurzer Oberton */
function mallet(f,delay=0,vol=0.09,d=0.42){ syn(f,d,{vol,delay,at:0.008}); syn(f*3.98,d*0.22,{vol:vol*0.16,delay,at:0.005}); }

// ---- Tor ----
SFX.gateUp=()=>{ rumble(0.62,{vol:0.1,lp:420,lpTo:260,at:0.12}); [262,330,392].forEach((f,i)=>mallet(f,0.06+i*0.13,0.045,0.38)); };
SFX.gateIn=()=>{ syn(294,0.36,{to:220,vol:0.06,at:0.05}); rumble(0.4,{vol:0.05,lp:360}); };
SFX.gateSlam=()=>{ syn(185,0.26,{to:82,vol:0.2,at:0.006}); rumble(0.42,{vol:0.2,lp:520,lpTo:130,at:0.008}); mallet(196,0.03,0.05,0.5); };
SFX.gateOpen=()=>{ rumble(0.95,{vol:0.11,lp:420,lpTo:240,at:0.2}); [392,494,587,784].forEach((f,i)=>mallet(f,0.3+i*0.14,0.055,0.6)); };
// ---- Bosse ----
SFX.slam=()=>{ syn(170,0.3,{to:62,vol:0.24,at:0.007}); rumble(0.32,{vol:0.2,lp:460,lpTo:120,at:0.01}); };
/* Angriff kündigt sich an: kurzes, weiches Anschwellen */
SFX.bossRoar=()=>{ syn(196,0.46,{to:247,vol:0.07,type:"triangle",at:0.16,lp:700,lpTo:420}); syn(98,0.46,{to:123,vol:0.08,at:0.14}); };
/* Auftritt: warmer, tiefer Hornklang in zwei Tönen */
SFX.bossIntro=()=>{ for(const [f,dl,d] of [[147,0,0.62],[196,0.34,1.0]]){ syn(f,d,{vol:0.09,type:"triangle",at:0.09,hold:d*0.3,delay:dl,lp:900,lpTo:380,vib:0.006}); syn(f*1.5,d,{vol:0.045,type:"triangle",at:0.11,hold:d*0.3,delay:dl,lp:900,lpTo:380}); syn(f/2,d,{vol:0.08,at:0.09,delay:dl}); } rumble(0.9,{vol:0.07,lp:260,at:0.3}); };
/* neue Phase: drei Klangstäbe aufwärts über einer weichen Pauke */
SFX.bossPhase=()=>{ syn(147,0.5,{to:98,vol:0.16,at:0.01}); rumble(0.5,{vol:0.08,lp:300,at:0.02}); [294,349,440].forEach((f,i)=>{ mallet(f,0.08+i*0.12,0.08,0.55); syn(f/2,0.5,{vol:0.04,type:"triangle",delay:0.08+i*0.12,at:0.03,lp:700}); }); };
/* Treffer: rundes „Bonk“, jedes Mal minimal anders */
SFX.bossHurt=()=>{ const k=0.96+Math.random()*0.08; syn(392*k,0.17,{to:233*k,vol:0.11,type:"triangle",at:0.006,lp:1500,lpTo:600}); syn(196*k,0.22,{to:131*k,vol:0.12,at:0.008}); };
