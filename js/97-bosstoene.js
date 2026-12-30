// ================================================================
//  BOSS-TÖNE: Einschläge nach Boss (Tentakel, Blitz, Laser), nie mehrfach übereinander, und Geräusche für Bewegungen, die vorher stumm waren.
//  Weich und nach Material, keine Melodien. Das Wichtige liegt über 400 Hz, darunter gibt ein Handy-Lautsprecher kaum etwas wieder.
// ================================================================
/* Vier Einschläge im selben Moment sind EIN Schlag: sonst addieren sie sich und knallen */
const BT_LAST={}; function btOnce(k,f,ms=70){ const n=performance.now(); if(n-(BT_LAST[k]??-1e9)<ms) return; BT_LAST[k]=n; f(); }
/* Luft, die an etwas Großem vorbeizieht */
const btAir=(d,v,a=600,b=1900,c=500,o={})=>hiss(d,{vol:v,lp:a,mid:b,lpTo:c,hp:320,at:d*0.38,...o});
/* Blasen, die aufsteigen */
const btBub=(n,v,f0=380,f1=620,len=0.5)=>{ for(let i=0;i<n;i++){ const f=f0+Math.random()*(f1-f0); syn(f,0.09,{to:f*1.5,vol:v,at:0.012,delay:i*len/n+Math.random()*0.03}); } };
Object.assign(SFX,{
 /* Tentakel klatscht aufs Wasser: nasser Schlag, dann Gischt */ tentakel:()=>{ hiss(0.16,{vol:0.2,lp:1500,lpTo:420,hp:220,at:0.005}); hiss(0.5,{vol:0.07,lp:2600,lpTo:800,hp:600,at:0.05,delay:0.03}); syn(130,0.2,{to:62,vol:0.16,at:0.006}); },
 /* etwas steigt unter der Oberfläche auf */ wasserHoch:()=>{ hiss(0.75,{vol:0.055,lp:420,mid:1100,lpTo:1500,hp:260,at:0.55}); btBub(7,0.016,360,640,0.65); },
 /* Blitz schlägt ein: trockener Riss, kurzes Prasseln, Grollen */ donner:()=>{ hiss(0.07,{vol:0.1716,lp:4200,lpTo:1500,hp:500,at:0.002}); spark(16,0.24,0.08,0.8); hiss(0.75,{vol:0.312,lp:360,lpTo:90,at:0.02,brown:true}); hiss(0.4,{vol:0.039,lp:1400,lpTo:400,hp:300,at:0.03}); },
 /* Wolke lädt sich auf */ laden:()=>{ for(let i=0;i<14;i++){ const u=i/14; tick1(1500+Math.random()*1800,0.004+Math.random()*0.006,0.035+0.06*u,u*0.85+Math.random()*0.04,1.2); } hiss(0.95,{vol:0.035,lp:500,mid:1500,lpTo:1900,hp:350,at:0.8}); },
 /* langer Windstoß */ boe:()=>{ hiss(2.4,{vol:0.075,lp:500,mid:1700,lpTo:450,hp:300,at:0.6,hold:0.9,trem:3}); },
});
/* welcher Einschlag klingt wie */
function btImpact(e){ if(e.kr) btOnce("tent",SFX.tentakel); else if(e.storm) btOnce("blitz",SFX.donner); else btOnce("laser",()=>SFX2.laser()); }
/* Geräusch beim Wechsel in einen Zustand, je Welt */
const BT_ST={
 1:{kwind:()=>{ hiss(0.34,{vol:0.05,lp:1000,mid:3000,lpTo:1700,hp:600,at:0.22}); clank(520,0.2,0.014,0.24,2600); },kleap:()=>btAir(0.42,0.085)},
 2:{throwWind:()=>{ for(let i=0;i<4;i++) hiss(0.035,{vol:0.05,lp:2400,lpTo:1000,hp:400,at:0.003,delay:0.05+i*0.08}); }},
 3:{warn:()=>{ btBub(9,0.02,330,560,0.7); hiss(0.8,{vol:0.04,lp:400,mid:900,lpTo:600,hp:260,at:0.5,trem:11}); },dive:()=>{ hiss(0.5,{vol:0.075,lp:1300,lpTo:380,hp:260,at:0.03}); btBub(5,0.018,320,520,0.45); }},
 5:{bolts:()=>SFX.laden(),gust:()=>SFX.boe(),dive:()=>btAir(0.85,0.08,400,1500,1900,{at:0.7}),slam:()=>hiss(0.34,{vol:0.13,lp:1900,lpTo:420,hp:260,at:0.006}),rise:()=>btAir(0.9,0.05,450,1300,500)},
 6:{rise:()=>{ btAir(0.8,0.04,500,1500,700,{trem:14}); syn(466,0.7,{to:622,vol:0.012,at:0.25,vib:0.04,vf:14}); },slam:()=>hiss(0.26,{vol:0.09,lp:1700,lpTo:420,hp:260,at:0.005})},
 7:{tent:()=>SFX.wasserHoch(),head:()=>{ hiss(0.5,{vol:0.08,lp:700,mid:2200,lpTo:900,hp:350,at:0.14}); btBub(6,0.018,340,600,0.4); }},
 8:{swoop:()=>btAir(0.55,0.08,450,1500,380)},
 9:{lunge:()=>{ btAir(0.24,0.11,900,2600,700); hiss(0.05,{vol:0.1,lp:2200,lpTo:800,hp:400,at:0.003,delay:0.2}); },back:()=>hiss(0.7,{vol:0.05,lp:900,mid:1500,lpTo:500,hp:400,at:0.2,trem:16})},
 10:{throwW:()=>{ for(let i=0;i<5;i++) clank(430+(i%2)*60,i*0.07,0.02,0.07,2200); },jumpW:()=>{ hiss(0.45,{vol:0.05,lp:1200,mid:2600,lpTo:1400,hp:600,at:0.32}); for(let i=0;i<3;i++) clank(390,0.05+i*0.11,0.018,0.08,1800); },jump:()=>{ hiss(0.5,{vol:0.1,lp:3000,lpTo:700,hp:500,at:0.01}); }},
 11:{aim:()=>{ hiss(0.55,{vol:0.04,lp:500,mid:1300,lpTo:1600,hp:350,at:0.42}); }},
 13:{wende:()=>{ hiss(0.35,{vol:0.06,lp:2600,lpTo:700,hp:500,at:0.02}); },kaefig:()=>btAir(0.55,0.07,600,1800,600),wandz:()=>{ hiss(0.5,{vol:0.05,lp:700,mid:1900,lpTo:1100,hp:380,at:0.3,trem:24}); },flieh:()=>{ for(let i=0;i<7;i++) clank(340+(i%2)*50,i*0.085,0.016,0.06,1800); },anlauf:()=>{ for(let i=0;i<5;i++) clank(340+(i%2)*50,i*0.11,0.013,0.06,1700); },wand:()=>{ for(let i=0;i<6;i++) clank(360+(i%2)*50,i*0.075,0.02,0.06,2000); },decke:()=>{ for(let i=0;i<8;i++) clank(330+(i%2)*45,i*0.13,0.014,0.07,1700); },ziel:()=>{ hiss(0.5,{vol:0.05,lp:700,mid:1900,lpTo:1100,hp:380,at:0.3,trem:24}); },hopw:()=>{ hiss(0.4,{vol:0.05,lp:700,mid:1700,lpTo:1000,hp:380,at:0.25,trem:24}); },sprung:()=>btAir(0.34,0.1,800,2400,600),hop:()=>btAir(0.5,0.085,700,2000,600),lauf:()=>{ hiss(0.5,{vol:0.045,lp:600,mid:1500,lpTo:900,hp:350,at:0.3,trem:18}); }},
 14:{sink:()=>btAir(0.5,0.075,1500,900,300,{at:0.05}),dip:()=>btAir(0.36,0.06,1300,800,320,{at:0.04})}};
{ const p=step; let B=null, s0=null; step=function(){ p.apply(this,arguments); const b=L&&L.boss; if(b!==B){ B=b; s0=b?b.st:null; } if(!b||!b.alive||!b.seen||state!=="play"||b.st===s0) return; s0=b.st; const f=(BT_ST[bossW(b)]||{})[b.st]; if(f) btOnce("st",f,30); }; }
