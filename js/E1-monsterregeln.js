// ================================================================
//  WAS SCHÜSSE BEI DEN MONSTERN AB WELT 17 TUN
//  Regel: Kein Monster mit eigener Idee fällt einfach auf einen Schuss von vorn. Jedes hat seinen Moment oder seine Seite.
//   Pollenhummel   erster Schuss sprengt nur den Pollen ab (er fällt herunter und wird Dornbusch), der zweite trifft sie
//   Stelzenreiher  wehrt von vorn mit dem Schnabel ab: unter ihm durch und von hinten, oder draufspringen
//   Draisinenduo   Puffer aus Stahl: nur draufspringen
//   Papiermaul     flach gleitet alles ab und er klappt auf; offen ist er zu treffen
//   Robbe          fängt mit dem Ball ab, solange er auf der Nase liegt; geworfen ist sie frei
//   Schachtelteufel  die Kiste hält, springt aber auf; der Kopf ist zu treffen
//   Wachkauz       offene Augen sehen den Schuss kommen; treffen kann man ihn blinzelnd, schlafend oder benommen
//   Fizzle         ein Schuss zündet seine Lunte, und er rennt auf einen zu
//   Diskuswerfer   hält die Scheibe als Schild; hinten oder solange sie fliegt ist er frei
//  Rückgabe: 0 = getroffen, 1 = prallt ab, 2 = löst etwas aus (monRuf, damit es zu zweit auf beiden Geräten gleich geschieht)
// ================================================================
const MON_HART={
  hummel:(e,s)=>e.nackt?0:2,
  reiher:(e,s)=>s.vx*(e.dir||1)<0?1:0,
  draisine:()=>1,
  popup:e=>e.pz===2?0:e.pz?1:2,
  robbe:(e,s)=>e.pz?0:s.vx*(e.dir||1)<0?1:0,
  jack:e=>e.pz>=2?0:e.pz?1:2,
  eule:e=>e.st==="zielt"||e.st==="stoss"||e.st==="sitzt"&&euK(e)===2?1:0,
  knaller:e=>e.lu>=0?1:2,
  diskus:(e,s)=>s.vx*(e.dir||1)<0&&!(e.ph!=null&&dwFl(dwU(e)))?1:0 };
const MON_SCHUSS={ hummel:(e,s)=>monRuf(e,1), popup:(e,s)=>monRuf(e,s.vx>0?-1:1), jack:(e,s)=>monRuf(e,1), knaller:(e,s)=>monRuf(e,s.vx>0?-1:1) };
/* erster Treffer: der Pollen platzt ab, drei Körner fallen */
MON_RUF.hummel=e=>{ if(e.nackt) return; e.nackt=1; for(const d of [-0.9,0,0.9]) ents.push({k:"pollen",m3:1,temp:1,x:e.x+d,y:e.y+0.2,ox:e.x+d,oy:e.y,g:shY(e.x+d,e.y),t:0}); if(monNear(e)){ SFX.pollen(); for(let i=0;i<12;i++) parts.push({x:e.x+(Math.random()-.5),y:e.y-0.4+(Math.random()-.5)*0.6,vx:(Math.random()-.5)*6,vy:-1-Math.random()*3,t:0,life:0.6,c:i%2?"#ffe45c":"#fff6b8",r:0.08,g:10}); } };
SFX.prall=()=>{ hiss(0.07,{vol:0.06,lp:2400,lpTo:900,hp:600,at:0.002}); syn(494,0.07,{to:415,vol:0.018,at:0.003,lp:1800}); };
/* s = Schuss; true, wenn er abprallt */
function monWehrt(o,s){ const f=MON_HART[o.type]; if(!f) return false; const r=f(o,s); if(!r) return false; if(r===2&&!s.gh) MON_SCHUSS[o.type](o,s); if(hear(s.x,s.y)){ SFX.prall(); for(let i=0;i<6;i++) parts.push({x:s.x,y:s.y-0.18,vx:-Math.sign(s.vx)*(1+Math.random()*4),vy:-2-Math.random()*3,t:0,life:0.32,c:i%2?"#ffffff":"#ffcf7a",r:0.06,g:16}); } return true; }
