// ================================================================
//  PLUTO PARTY, zehnter Teil: Roboter spielen wie Menschen.
//  1. Sie sehen die anderen mit Verzögerung und schätzen weiter, wohin die laufen. Haken und Finten wirken also.
//  2. Tasten bleiben wie bei einem Daumen einen Moment gedrückt, Wenden brauchen eine kleine Pause.
//  3. Reaktionszeiten streuen, niemand reagiert auf denselben Moment gleich schnell.
//  4. Jeder hat eine eigene Art: hektisch oder ruhig, hüpft gern oder kaum.
//  5. Kleine Fehler passieren da, wo sie auch Menschen passieren: zu spät abgesprungen, kurz überlegt.
// ================================================================
/* Eigenart aus dem Namen, damit derselbe Roboter immer gleich wirkt */
function ptArt(b,id){ const r=MP.remotes.get(id), n=(r&&r.pres&&r.pres.n||r&&r.name||"")+id; if(b.aN!==n){ b.aN=n; let h=11; for(const c of n) h=(h*131+c.charCodeAt(0))%99991; const z=()=>(h=(h*7919+37)%99991)/99991; b.art={tempo:0.85+z()*0.35,hop:z(),mut:z()*2-1}; } return b.art; }
/* Reaktionszeit: meist nah am Mittel, manchmal deutlich länger, nie unmenschlich schnell */
function ptRt(b,m){ return Math.max(0.17,m*(b.art?b.art.tempo:1)*Math.exp(clamp(ptGs(),-2,2.2)*0.24)); }
/* Anspannung: am Anfang passt jeder gut auf, im Gedränge am Ende häufen sich die Fehler */
function ptLd(b,T){ return clamp(0.12+T/30,0.12,1.35)*(b.form||1); }
/* Hin und her beim Abstandhalten: unregelmäßig statt im Takt */
function ptSway(b,T){ if(b.wC!==PT.cur||T>b.wT){ b.wC=PT.cur; b.wT=T+0.35+Math.random()*1.1; b.wD=Math.random()<0.24?0:Math.random()<0.7?-(b.wD||1):b.wD||1; } return b.wD; }

// ---- Sehen -------------------------------------------------------
/* Verlauf aller Figuren der letzten halben Sekunde */
function ptSeen(C){ const T=PT.T; if(C.hT===T) return; C.hT=T; const H=C.hi||(C.hi=new Map()), put=(id,x,y,vx,g)=>{ let l=H.get(id); if(!l) H.set(id,l=[]); if(l.length&&l[l.length-1][0]>T) l.length=0; l.push([T,x,y,vx,g]); if(l.length>44) l.shift(); }; if(ptIn(ptMe())&&!P.dead) put(ptMe(),P.x,P.y,P.vx+PT.kx,P.ground); for(const r of MP.remotes.values()){ if(!ptIn(r.peer)) continue; const b=r.bot, q=r.cur; if(b) put(r.peer,b.x,b.y,b.vx+b.kx,b.ground); else if(q) put(r.peer,q.x,q.y,ptVx(r),!!(q.fl&256)); } }
/* so sieht der Roboter die Figur: alter Stand, in Laufrichtung weitergedacht */
function ptLate(o){ const e=PT.eye, C=PT.cur, l=C&&C.hi&&C.hi.get(o.id); if(!l||!l.length) return o; const t=PT.T-e.dl; let q=l[0]; for(let i=l.length-1;i>=0;i--) if(l[i][0]<=t){ q=l[i]; break; } const dt=Math.min(0.5,PT.T-q[0]); if(Math.abs(q[1]-o.x)>6) return o; return Object.assign({},o,{x:clamp(q[1]+q[3]*dt*e.lk,0.4,L.W-0.4),y:q[4]?q[2]:q[2]+(o.y-q[2])*0.5,vx:q[3],g:q[4]}); }
{ const p=ptOthers; ptOthers=function(id){ const l=p(id); return PT.eye?l.map(ptLate):l; }; }
{ const p=ptBossAt; ptBossAt=function(o){ const q=p(o); return q&&PT.eye&&PT.eye.id!==o?ptLate(q):q; }; }
/* Ball: ein Schuss ändert die Bahn, das sehen sie erst nach einem Moment */
{ const G0=ptG("ball"), ai=G0.ai; G0.ai=function(S,T,b,id){ if(S.lv!==S.ev){ S.pv=S.lv; S.lv=S.ev; S.lt=T; } const e=PT.eye, late=e&&S.pv&&T-S.lt<e.dl&&S.pv.t<=T; if(!late) return ai.call(this,S,T,b,id); const ev=S.ev, s=S.s; S.ev=S.pv; S.s=null; try{ return ai.call(this,S,T,b,id); } finally{ S.ev=ev; S.s=s; } }; }

/* Wo etwas herunterkommt oder heranfliegt, darf der Wächter gegen Gedränge nicht blind loslaufen: dort weicht jeder selbst aus */
const PT_OWN=new Set(["meteor","beam","cross","ice","rocks","color","sums"]);
{ const p=ptUnstick; ptUnstick=function(b,T,G){ if(!PT_OWN.has(G.id)) p(b,T,G); }; }

// ---- Hände -------------------------------------------------------
const PT_FID=new Set(["color","sums","bump","order"]), PT_NAVG=new Set(["coins","paint","targets","zap","star","order","heist","hunt","king","lava"]);
{ const p=ptThink; ptThink=function(S,T,b,id,G){ const C=PT.cur, v=b.skill, A=ptArt(b,id); ptSeen(C); if(b.mC!==C||b.mt&&b.mt.t>T+0.5){ b.mC=C; b.form=0.9+Math.random()*0.25; b.dl=[0.324,0.247,0.2,0.17][v]*A.tempo*b.form; b.lk=[0.64,0.8325,0.94,1][v]; b.mt={d:0,t:-9,u:-9,mn:0.1}; b.sl=0; b.jw=0; b.fi=T+0.6+Math.random()*2; b.pa2=0; b.gk=null; }
  PT.eye={id,dl:b.dl,lk:b.lk}; let r; try{ r=p(S,T,b,id,G); } finally{ PT.eye=null; } if(!r) return r; if(b.ov) return r; r=Object.assign({},r); const m=b.mt, danger=!!G.last||!!G.qk||G.id==="bump"||PT_OWN.has(G.id);
  /* neues Ziel gefasst: manchmal kurz überlegen */ if(G.id==="coins"||G.id==="paint"){ const k=G.id==="coins"?b.tk:b.pt; if(k!==b.gk){ const pp=G.id==="paint"; if(b.gk!=null&&b.ground&&Math.random()<(pp?[0.85,0.6,0.3,0.04]:[0.346,0.225,0.148,0.1])[v]) b.pa2=T+(0.1+Math.random()*(pp?[1.1,0.6,0.35,0.1][v]:0.22))*A.tempo; b.gk=k; } if(T<b.pa2&&b.ground){ r.d=Math.random()<0.02?0:m.d; r.j=false; } }
  /* steht einer im Weg, nicht dagegen drücken */ if((b.blk||0)>[19.3,13.8,10.8,9][v]&&PT_OWN.has(G.id)&&G.id!=="ice"&&G.id!=="meteor"&&G.id!=="color"&&G.id!=="sums") b.nb=T+0.35+Math.random()*0.5; if(T<b.nb&&b.nb-T<1&&r.d===m.ld&&!r.j) r.d=0;
  /* steht schon auf dem richtigen Feld: nicht um den letzten halben Meter drängeln */ if((G.id==="color"||G.id==="sums")&&(b.blk||0)>2&&r.d&&(b.tx==null||T<b.rt||Math.abs(b.tx-b.x)<(G.id==="sums"?1.4:0.9))){ r.d=0; r.j=false; b.nb=T+0.45+Math.random()*0.5; }
  /* Sicherung für alle Spiele: Wer eine halbe Sekunde drückt und nicht vom Fleck kommt, springt; hilft das nicht, lässt er los und sucht neu */ if(r.d&&b.ground&&!r.j&&overlapSolid(b.x+r.d*0.35,b.y-0.03,PW*0.96,PH*0.9)&&G.id!=="dash") r.j=true; if(r.d&&b.ground&&Math.abs(b.x-(m.px??-99))<0.18&&r.d===m.pd){ if(T-m.pt>0.45){ m.pn=(m.pn||0)+1; m.pt=T; if(Math.random()<0.6&&!["beam","cross","rocks"].includes(G.id)) r.j=true; else { b.nb=T+0.3+Math.random()*0.35; b.go=b.pt=b.tk=null; } } } else { if(Math.abs(b.x-(m.px??-99))>0.18) m.pn=0; m.px=b.x; m.pt=T; m.pd=r.d; }
  if(T<b.nb&&b.nb-T<1&&!r.j) r.d=0; if(b.x<0.5&&r.d<0||b.x>L.W-0.5&&r.d>0) r.d=0;
  if(G.id==="ice"&&r.d&&b.ground&&(b.blk||0)>[11.75,7.35,5.2,4][v]) r.j=true;
  /* zwei laufen aufeinander zu: nur einer springt, der andere bleibt unten, sonst hüpfen beide im Gleichtakt */ if(["color","sums","meteor","ice"].includes(G.id)&&r.j&&(b.blk||0)>0&&b.bw&&String(id)>String(b.bw)){ const z=MP.remotes.get(b.bw), q=z&&z.bot; if(q&&q.in&&(q.in.d||0)*r.d<0) r.j=false; }
  /* in der Luft aneinander hängen geblieben: einer nimmt den zweiten Sprung und kommt drüber */ if(PT_OWN.has(G.id)&&G.id!=="beam"&&G.id!=="cross"&&!b.ground&&r.d&&(b.blk||0)>5&&b.jumps>0&&b.vy>-3&&String(id)<String(b.bw||"z")) r.j=true;
  /* Absprung verpasst: der Daumen kommt einen Moment zu spät */ if(r.j&&b.ground&&!G.snap){ if(!b.jw){ b.jw=1; b.sl=PT_NAVG.has(G.id)&&Math.random()<[0.206,0.1015,0.054,0.03][v]?T+0.05+Math.random()*0.1:0; } if(T<b.sl){ r.j=false; b.hold=1; } } else if(!b.ground) b.jw=0;
  /* eine gedrückte Taste bleibt kurz gedrückt, und zwischen links und rechts liegt eine kleine Lücke */ let d=r.d||0; if(d!==m.d){ const held=T-m.t; if(m.d&&held<(b.ground?m.mn:m.mn*0.6)&&!r.j) d=m.d; else if(m.d&&d&&!danger&&T-m.u>0.4){ m.u=T; m.w=T+0.03+Math.random()*0.05; d=0; } else if(!m.d&&d&&T<m.w&&m.w-T<0.2) d=0; else if(!m.d&&d&&held<0.05&&!danger) d=0; }
  /* wer wartet, steht nicht wie eine Statue */ if(!d&&!r.j&&!r.f&&b.ground&&T>0.4){ if(T>b.fi&&PT_FID.has(G.id)&&(G.id!=="bump"||T<1.1)&&(G.id!=="order"||T<0.1)){ b.fi=T+(0.7+Math.random()*2.6)*(1.5-A.hop); if(Math.random()<0.35+A.hop*0.5) r.j=true; } } else if(b.fi<T+0.35) b.fi=T+0.35+Math.random()*0.8;
  if(d) m.ld=d; if(d!==m.d){ m.d=d; m.t=T; m.mn=danger?0.05+Math.random()*0.03:0.095+Math.random()*0.05; } r.d=d; if(m.t===T||m.w>T) b.hold=Math.min(b.hold||1,3); return r; }; }
