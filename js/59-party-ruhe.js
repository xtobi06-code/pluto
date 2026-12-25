// ================================================================
//  PLUTO PARTY, neunter Teil: ruhige Hand für die Roboter. Kein Zittern, klare Entscheidungen.
// ================================================================
/* Bumper Moon: aus der Mitte nach außen stoßen, sich nicht selbst an den Rand locken lassen */
ptG("bump").brain=function(S,T,b,id,v){ if(T<1.2) return {d:0}; const h=this.half(T+0.8), e=b.x-13, os=ptOthers(id).filter(o=>o.y<11.5); if(!b.ground&&b.y>10.05) return {d:-Math.sign(e),j:b.jumps>0&&b.vy>1}; if(Math.abs(e)>h-[1.335,1.665,1.84,1.9][v]) return {d:-Math.sign(e),j:b.ground&&Math.abs(e)>h-0.4}; if(T<(b.cd||0)) return {d:Math.abs(e)>0.6?-Math.sign(e):0};
  if(!b.bm||T>b.bm.t||T<b.bm.t-2){ let t=null, bs=1e9; for(const o of os){ const q=Math.abs(o.x-b.x)-(v>0&&Math.abs(o.x-13)>Math.abs(e)?2.5:0)-(b.bm&&b.bm.id===o.id?0.8:0); if(q<bs){ bs=q; t=o; } } b.bm={id:t&&t.id,t:T+[0.6875,0.4675,0.36,0.3][v],w:Math.random()<[0.26,0.0895,0.024,0][v]}; }
  const t=os.find(o=>o.id===b.bm.id); if(!t||b.bm.w) return {d:Math.abs(e)<0.8?0:-Math.sign(e)}; const dx=t.x-b.x, d=Math.sign(dx)||1, ad=Math.abs(dx), out=e*d, com=t.vx*d<-2; /* innen: angreifen. außen: über ihn zurück zur Mitte springen, statt mich hinausschieben zu lassen */ if(out>h*0.45&&v>0&&ad>1.2&&!com) return {d:-d}; if(v>1&&out<-0.5===false&&com&&ad<2.4&&out>1.2) return {d:-Math.sign(e),j:b.ground}; return {d}; };
/* Richtungswechsel brauchen einen Moment, sonst zittert die Figur auf der Stelle */
{ const p=ptThink; ptThink=function(S,T,b,id,G){ const r=p(S,T,b,id,G); if(!r||b.ov) return r; const d=r.d||0; if(b.ft2>T+1||b.fC!==PT.cur){ b.fC=PT.cur; b.fd=0; b.ft2=-9; } if(d&&b.fd&&d!==b.fd&&T-b.ft2<(G.last&&G.id!=="bump"||G.one?[0.3,0.2,0.1,0.07]:[0.34,0.28,0.24,0.22])[b.skill]) return Object.assign({},r,{d:0}); if(d&&d!==b.fd){ b.fd=d; b.ft2=T; } return r; }; }
/* Vorausplanung bleibt bei gleich guten Möglichkeiten bei der bisherigen Richtung */
{ const p=ptPlan; ptPlan=function(T,b,o){ if(o.pd==null&&b.in) o.pd=b.in.d||0; return p(T,b,o); }; }
