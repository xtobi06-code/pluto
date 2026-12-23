// ================================================================
//  DÄCHER: jede Festung hat oben ihr eigenes Dach, gebaut aus denselben Türmen, Kristallen und Schloten wie ihre Außenansicht (FORT in 34-bosse-neu.js).
//  Einheit u wie bei der Festung, x=0 linker Rand des Dachs, y=0 Boden. RH Ausgang, aus dem Pluto kommt, RK Rakete, RW rechter Rand.
//  Über der Rakete bleibt der Himmel frei; links oben bleibt Platz für die Anzeige.
// ================================================================
const RH=4.5/CASTLE_U, RK=ROOF_L/CASTLE_U, RW=(ROOF_L+ROOF_R)/CASTLE_U, RFA=-1.2, RFE=RW+1.4;
const roofRow=(a,b,s,f)=>{ for(let x=a,i=0;x<b;x+=s,i++) f(x,i); };
const ROOFS={
 /* Zinnen und Zwiebeltürme aus Gold, über dem Ausgang die Sonnenscheibe */
 sonnenburg:(g,u)=>(K,{sun,tower,C,B})=>{ const at=(x,y,k,f)=>{ g.save(); g.translate(x*u,y*u); g.scale(k,k); f(); g.restore(); };
   tower(5.35,-0.2,0.36,1.25,0.9); tower(11.05,-0.2,0.36,1.15,0.9);
   K.wall(RFA,-0.62,RFE-RFA,0.7,B,16); roofRow(RFA,RFE,3.4,x=>K.crenel(x,-0.6,3.0,C,6)); K.R(RFA,-0.46,RFE-RFA,0.09,"#ffe07a");
   roofRow(4.4,RFE,1.55,(x,i)=>{ if(Math.abs(x-RK)<0.6) return; K.P(K.V(-0.4,0.1,"#f0483a","#a01c40"),x-0.17,-0.37,x+0.17,-0.37,x+0.17,-0.02,x,0.08,x-0.17,-0.02); K.E(x,-0.2,0.08,0.08,"#ffe07a"); });
   at(RH,-0.35,0.62,sun); K.wall(RH-1.12,-1.95,2.24,1.98,C,6); K.crenel(RH-1.12,-2.05,2.24,C,5); K.R(RH-1.24,-2.12,2.48,0.2,K.G(RH-1.2,RH+1.2,...B),0.05);
   tower(0.25,0.03,0.5,2.0,1.15); tower(12.75,0.03,0.52,2.1,1.2); },
 /* keine Mauer aus Stein: Eisplatten und Kristallfächer */
 eispalast:(g,u)=>(K,{spire})=>{ const fan=(x,q)=>{ for(const [dx,w,h,r] of q) spire(x+dx,0.1,w,h,r); };
   K.H(RH,-1.8,2.3,"150,225,255",0.35); fan(5.2,[[-0.25,0.24,1.5,-0.22],[0.3,0.26,1.25,0.25],[0.02,0.3,1.95,0.02]]); fan(7.0,[[-0.15,0.2,1.05,-0.2],[0.15,0.22,1.3,0.12]]); fan(10.75,[[-0.3,0.24,1.35,-0.25],[0.28,0.26,1.6,0.2],[0,0.28,2.0,-0.03]]);
   roofRow(RFA,RFE,0.65,(x,i)=>{ const h=0.62+0.2*(i%2)+0.14*hash(i,4); K.P(K.V(-h,0,"#f4fdff","#b4e6ff","#74b4f4"),x,0.05,x,-h+0.14,x+0.32,-h,x+0.65,-h+0.14,x+0.65,0.05); K.P("rgba(70,120,220,.35)",x+0.4,0.05,x+0.4,-h+0.05,x+0.65,-h+0.14,x+0.65,0.05); K.P("rgba(255,255,255,.8)",x+0.05,-h+0.18,x+0.3,-h+0.05,x+0.3,-h+0.12,x+0.05,-h+0.25); });
   fan(RH,[[-0.95,0.4,2.7,-0.32],[0.95,0.4,2.6,0.32],[-0.5,0.42,3.3,-0.13],[0.55,0.42,3.15,0.14],[0,0.6,3.75,0]]); K.P(K.V(-2.35,0,"#ffffff","#9cdcff"),RH-1.08,0.03,RH-1.08,-1.2,RH,-2.3,RH+1.08,-1.2,RH+1.08,0.03); g.save(); g.translate(RH*u,-1.86*u); g.strokeStyle="#4a86ec"; g.lineWidth=0.05*u; g.lineCap="round"; for(let i=0;i<3;i++){ g.rotate(Math.PI/3); g.beginPath(); g.moveTo(-0.15*u,0); g.lineTo(0.15*u,0); g.stroke(); } g.restore();
   fan(0.1,[[-0.35,0.42,2.3,-0.18],[0.55,0.34,1.7,0.24],[0.12,0.46,2.95,0.03]]); fan(12.9,[[-0.65,0.36,1.9,-0.26],[0.5,0.46,2.7,0.16],[-0.08,0.5,3.4,-0.04]]);
   roofRow(RFA,RFE,0.62,(x,i)=>K.E(x,0.05,0.36+0.14*hash(i,8),0.1+0.05*hash(i,3),"#ffffff")); },
 /* Schlote mit Feuer, eiserne Stacheln und glühende Schlitze */
 vulkanfeste:(g,u)=>(K,{stack,C,D,M})=>{ stack(5.3,0,0.3,1.75); stack(6.15,0,0.24,1.2); stack(11.1,0,0.3,1.9);
   K.wall(RFA,-0.62,RFE-RFA,0.7,D,12); roofRow(RFA+0.2,RFE,0.45,x=>K.P(K.G(x-0.2,x+0.2,...C),x-0.19,-0.6,x,-0.98,x+0.19,-0.6)); K.R(RFA,-0.64,RFE-RFA,0.12,K.G(RFA,RFE,...M)); roofRow(4.6,RFE,1.05,x=>{ K.H(x,-0.24,0.4,"255,130,40",0.6); K.R(x-0.2,-0.32,0.4,0.1,"#ffb83a",0.03); K.R(x-0.2,-0.17,0.4,0.1,"#ff7a2a",0.03); });
   K.H(RH,-1,2,"255,130,40",0.4); K.wall(RH-1.2,-1.95,2.4,1.98,C,6); K.P(K.G(RH-1.4,RH+1.4,...D),RH-1.45,-1.92,RH-0.85,-2.65,RH+0.85,-2.65,RH+1.45,-1.92); K.R(RH-1.5,-1.98,3.0,0.18,K.G(RH-1.4,RH+1.4,...M),0.05); for(let i=0;i<6;i++) K.E(RH-1.2+i*0.48,-1.89,0.045,0.045,"#5a1c30"); K.R(RH-0.6,-2.82,1.2,0.2,K.G(RH-0.6,RH+0.6,...M),0.05); K.H(RH,-2.85,0.8,"255,130,40",0.8); K.E(RH,-2.82,0.48,0.08,"#ffc23a");
   stack(0.2,0.03,0.46,2.55); stack(12.6,0.03,0.5,2.75); stack(13.6,0.03,0.38,2.0); },
 /* Kuppel, Antennen, Schüsseln und Solarflügel, Geländer statt Zinnen */
 sternenstation:(g,u)=>(K,{M})=>{ const mast=(x,h)=>{ K.R(x-0.035,-h,0.07,h,"#d8f4f0"); for(const y of [0.35,0.65]) K.R(x-0.2+y*0.1,-h+y,0.4-y*0.2,0.05,"#8fd0d0"); K.H(x,-h,0.3,"255,150,120",0.8); K.E(x,-h,0.06,0.06,"#ff7a6a"); };
   const dish=(x,y,r,k)=>{ g.save(); g.translate(x*u,y*u); K.R(-0.05*k,-0.5*k,0.1*k,0.52*k,"#8fc8cc"); g.translate(0,-0.6*k*u); g.rotate(r); g.fillStyle=sL(g,-0.5*k*u,0,0.5*k*u,0,"#ffffff","#7ec8c8"); g.beginPath(); g.ellipse(0,0,0.52*k*u,0.42*k*u,0,0,Math.PI); g.fill(); K.E(0,0,0.52*k,0.13*k,"#d8f4f0"); K.R(-0.02*k,-0.32*k,0.04*k,0.32*k,"#4f96a8"); K.E(0,-0.34*k,0.06*k,0.06*k,"#ff8a2a"); g.restore(); };
   const pod=(x,w,h)=>{ K.R(x-w,-h,w*2,h+0.05,K.G(x-w,x+w,...M),0.26); K.R(x-w,-h*0.68,w*2,0.15,"#ff8a2a"); for(const q of [-0.32,0.06]) K.R(x+q,-h*0.44,0.26,0.28,"#fff2a8",0.06); };
   const dome=(x,y,r)=>{ g.fillStyle=sR(g,(x-r*0.3)*u,(y-r*0.3)*u,r*1.2*u,"#eafffb","#5ce8d8","#1f98b8","#125a88"); g.beginPath(); g.arc(x*u,y*u,r*u,Math.PI,0); g.fill(); g.strokeStyle="rgba(255,255,255,.55)"; g.lineWidth=0.045*u; for(const k of [0.35,0.72]){ g.beginPath(); g.ellipse(x*u,y*u,r*k*u,r*u,0,Math.PI,0); g.stroke(); } g.beginPath(); g.moveTo((x-r*0.89)*u,(y-r*0.45)*u); g.lineTo((x+r*0.89)*u,(y-r*0.45)*u); g.stroke(); K.E(x-r*0.45,y-r*0.6,r*0.24,r*0.08,"rgba(255,255,255,.8)",-0.75); };
   const wing=(x,s)=>{ K.R(x-0.05,-1.35,0.1,1.4,"#d8f4f0"); K.P(sL(g,x*u,-1.7*u,(x+s*1.5)*u,0,"#7ab8ff","#2f5ce0","#1c2f9a"),x+s*0.1,-1.75,x+s*1.45,-1.55,x+s*1.45,-0.6,x+s*0.1,-0.75); g.strokeStyle="rgba(190,225,255,.6)"; g.lineWidth=0.025*u; for(const k of [0.33,0.66]){ g.beginPath(); g.moveTo((x+s*0.1)*u,(-1.75+k)*u); g.lineTo((x+s*1.45)*u,(-1.55+k*0.95)*u); g.stroke(); g.beginPath(); g.moveTo((x+s*(0.1+1.35*k))*u,(-1.75+0.2*k)*u); g.lineTo((x+s*(0.1+1.35*k))*u,(-0.75+0.15*k)*u); g.stroke(); } };
   mast(4.45,2.9); wing(5.2,1); mast(10.85,2.5); dish(7.15,-0.3,-0.45,0.85); 
   K.R(RFA,-0.42,RFE-RFA,0.5,K.V(-0.42,0.05,"#8fd6d4","#3f8ea2")); K.R(RFA,-0.42,RFE-RFA,0.06,"#eafcf8"); roofRow(RFA,RFE,0.8,x=>{ K.R(x,-0.8,0.07,0.4,"#c8ecea"); K.R(x-0.02,-0.86,0.11,0.08,"#ffb45a",0.02); }); K.R(RFA,-0.76,RFE-RFA,0.055,"#f4fffc"); K.R(RFA,-0.6,RFE-RFA,0.035,"#9fdcda"); roofRow(4.6,RFE,1.2,(x,i)=>K.R(x,-0.26,0.62,0.18,i%3?"#175a7c":"#fff2a8",0.05));
   K.H(RH,-2,2.4,"110,240,220",0.35); K.R(RH-1.2,-1.95,2.4,1.98,K.G(RH-1.2,RH+1.2,...M),0.12); dome(RH,-1.95,1.2); K.R(RH-1.34,-2.06,2.68,0.24,K.G(RH-1.3,RH+1.3,"#ffc06a","#ff8a2a","#c0501e"),0.08);
   pod(0.1,0.66,1.5); dish(0.1,-1.45,-0.5,1); pod(12.1,0.62,1.35); dish(12.1,-1.3,0.5,1); wing(13.05,1); },
 /* Spulentürme und Blitzfänger, Wolken hinter der Brüstung */
 sturmburg:(g,u)=>(K,{tw,C})=>{ const cloud=(x,y,k)=>{ for(const [a,b,r] of [[-0.55,0.06,0.34],[0,-0.1,0.46],[0.55,0.05,0.36]]) K.E(x+a*k,y+(b+0.07)*k,r*1.2*k,r*0.72*k,"#ffcfa8"); for(const [a,b,r] of [[-0.55,0.06,0.32],[0,-0.1,0.44],[0.55,0.05,0.34]]) K.E(x+a*k,y+b*k,r*1.12*k,r*0.64*k,"#fff6e8"); };
   tw(5.25,-0.1,0.3,1.2,1.05); cloud(6.5,-0.95,1.1); cloud(4.3,-0.85,0.8); cloud(10.3,-0.9,0.9);
   /* Lichtbogen */ for(const x of [10.7,11.75]){ K.R(x-0.05,-2.35,0.1,2.3,"#8c3270"); K.H(x,-2.4,0.45,"255,240,130",0.8); K.E(x,-2.4,0.14,0.14,sR(g,x*u,-2.4*u,0.15*u,"#ffffff","#fff0a0","#ffc23a")); }
   K.wall(RFA,-0.62,RFE-RFA,0.7,C,16); roofRow(RFA,RFE,3.4,x=>K.crenel(x,-0.6,3.0,C,6)); roofRow(4.75,RFE,1.55,x=>{ if(Math.abs(x-RK)>0.6) K.P("#ffd83a",x+0.07,-0.5,x-0.13,-0.24,x-0.02,-0.24,x-0.08,0,x+0.14,-0.3,x+0.03,-0.3); });
   K.wall(RH-1.15,-1.95,2.3,1.98,C,6); K.crenel(RH-1.27,-2.05,2.54,C,6); K.R(RH-1.27,-2.12,2.54,0.2,K.G(RH-1.2,RH+1.2,...C),0.05); K.R(RH-1.15,-1.82,2.3,0.09,"#ffe05a"); tw(RH,-2.1,0.34,0.42,1.15);
   tw(0.2,0.03,0.46,1.95,1.45); tw(12.85,0.03,0.5,2.1,1.5); cloud(13.9,-0.05,0.9); cloud(-0.4,0,0.8); },
 /* Planetenkuppel mit Ring über dem Ausgang, beringte Türme */
 ringburg:(g,u)=>(K,{ring,tw,C})=>{ tw(5.35,-0.1,0.32,1.45,0.95); tw(11.05,-0.1,0.32,1.45,0.95);
   K.wall(RFA,-0.62,RFE-RFA,0.7,C,16); roofRow(RFA,RFE,3.4,x=>K.crenel(x,-0.6,3.0,C,6)); K.R(RFA,-0.46,RFE-RFA,0.08,"#b060e4"); roofRow(4.6,RFE,1.55,x=>{ if(Math.abs(x-RK)<0.6) return; const half=(a,c)=>{ g.strokeStyle=c; g.lineWidth=0.05*u; g.beginPath(); g.ellipse(x*u,-0.18*u,0.23*u,0.07*u,-0.35,a,a+Math.PI); g.stroke(); }; half(Math.PI,"#b8702c"); K.E(x,-0.18,0.125,0.125,sR(g,x*u,-0.18*u,0.13*u,"#e8b0ff","#b060e4","#6c2cac")); half(0,"#ffd45a"); });
   const py=-2.65; ring(RH,py+0.1,1.6,0.24,false); K.wall(RH-1.15,-1.95,2.3,1.98,C,6); K.R(RH-1.28,-2.08,2.56,0.2,K.G(RH-1.2,RH+1.2,...C),0.05); K.E(RH,py,0.8,0.8,sR(g,RH*u,py*u,0.8*u,"#f6c8ff","#b060e4","#7434b4","#3c1670")); g.save(); g.beginPath(); g.arc(RH*u,py*u,0.8*u,0,7); g.clip(); for(const [y,h,c] of [[-0.42,0.11,"rgba(255,225,255,.35)"],[-0.16,0.18,"rgba(60,16,110,.25)"],[0.3,0.13,"rgba(255,225,255,.22)"]]) K.R(RH-1,py+y,2,h,c); g.restore(); K.E(RH-0.3,py-0.36,0.18,0.09,"rgba(255,255,255,.7)",-0.6); ring(RH,py+0.1,1.6,0.24,true); K.E(RH,py-0.85,0.08,0.08,"#ffd45a");
   tw(0.15,0.03,0.46,2.1,1.2); tw(12.8,0.03,0.5,2.25,1.3); },
 /* geschliffene Pfeiler, gefaltete Brüstung mit Lichtkante */
 diamantburg:(g,u)=>(K,{pillar,lin})=>{ pillar(5.25,0,0.32,1.45,0.6); pillar(6.05,0,0.24,0.95,0.45); pillar(11.0,0,0.32,1.6,0.62);
   const col=["#7ca4ff","#4a72f0","#6a94ff","#3c60e4"], top=[]; roofRow(RFA,RFE,0.8,(x,i)=>{ const a=i%2?-0.62:-0.86, b=i%2?-0.86:-0.62, c=col[i%4]; K.P(K.V(-0.86,0,c,wMix(c,"#12145c",0.4)),x,0.05,x,a,x+0.8,b,x+0.8,0.05); K.P("rgba(255,255,255,.2)",x,a,x+0.8,b,x+0.4,-0.24); K.P("rgba(10,30,110,.2)",x,0.05,x+0.4,-0.24,x+0.8,0.05); lin(x,a,x,0.05,0.022,"rgba(225,250,255,.45)"); top.push([x,a]); if(i%2===0&&i%4===0&&x>4.4&&Math.abs(x-RK)>0.6){ K.H(x,-0.34,0.28,"150,245,255",0.6); K.P("#e4fdff",x,-0.54,x+0.07,-0.44,x+0.07,-0.24,x,-0.14,x-0.07,-0.24,x-0.07,-0.44); } }); g.strokeStyle="rgba(235,255,255,.95)"; g.lineWidth=0.05*u; g.lineJoin="round"; g.beginPath(); top.forEach(q=>g.lineTo(q[0]*u,q[1]*u)); g.stroke();
   K.H(RH,-2,2.2,"120,220,255",0.4); pillar(RH-0.85,0,0.32,2.35,0.7); pillar(RH+0.85,0,0.32,2.35,0.7); pillar(RH,0,0.62,2.75,0.95,true);
   const F=[[-1.35,0.03],[-1.12,-1.35],[-0.6,-1.95],[0.6,-1.95],[1.12,-1.35],[1.35,0.03]], fc=["#7ca4ff","#5a84f4","#3c60e4","#2a44bc","#1c2888"]; for(let i=0;i<5;i++){ const a=F[i], b=F[i+1]; K.P(fc[i],RH+a[0],a[1],RH+b[0],b[1],RH,-0.8); } g.beginPath(); F.forEach(q=>g.lineTo((RH+q[0])*u,q[1]*u)); g.stroke();
   pillar(0.15,0.03,0.46,2.35,0.95); pillar(12.45,0.03,0.4,1.85,0.75); pillar(13.3,0.03,0.52,2.75,1.0); },
 /* gebrochene Bogensteine, Obelisken und schwebende Brocken */
 voidburg:(g,u)=>(K,{C,D})=>{ const ob=(x,b,w,h,q)=>{ K.P(K.G(x-w,x+w,...q),x-w,b,x-w*0.72,b-h*0.86,x,b-h,x+w*0.72,b-h*0.86,x+w,b); K.P("rgba(255,255,255,.28)",x-w,b,x-w*0.72,b-h*0.86,x,b-h,x-w*0.3,b-h*0.84,x-w*0.45,b); for(let i=0;i<3;i++){ const y=b-h*(0.25+i*0.2); K.H(x,y,0.22,"150,240,255",0.6); K.P("#c8fbff",x,y-0.13,x+0.07,y,x,y+0.13,x-0.07,y); } };
   const rock=(x,y,s,r)=>{ g.save(); g.translate(x*u,y*u); g.rotate(r); K.P(K.G(-s,s,...C),-s,s*0.7,-s*0.8,-s*0.6,s*0.3,-s,s,-s*0.1,s*0.5,s*0.8); g.restore(); };
   ob(5.3,0,0.34,1.7,D); ob(11.05,0,0.34,1.9,D); for(const q of [[6.4,-1.55,0.16,0.5],[6.9,-1.15,0.1,-0.4],[4.35,-2.6,0.18,-0.3],[10.35,-1.7,0.13,0.7],[11.9,-2.7,0.2,0.3],[12.1,-3.3,0.11,0.9]]) rock(...q);
   /* Brüstung aus Blöcken, stellenweise herausgebrochen */ K.R(RFA,-0.3,RFE-RFA,0.36,K.V(-0.3,0.05,"#6a50d8","#2c1a80")); K.R(RFA,-0.3,RFE-RFA,0.05,"#b49cff"); roofRow(RFA,RFE,0.62,(x,i)=>{ const z=hash(i,11), h=z<0.22?0:0.28+0.42*hash(i,5); if(!h) return; K.P(K.G(x,x+0.56,...(i%2?C:D)),x,-0.3,x+0.02,-0.3-h,x+0.2,-0.3-h*(0.8+0.3*hash(i,6)),x+0.38,-0.3-h*(0.75+0.2*hash(i,7)),x+0.54,-0.3-h*(0.85+0.2*hash(i,8)),x+0.56,-0.3); if(i%3===1) K.P("#9af4ff",x+0.28,-0.42,x+0.34,-0.32,x+0.28,-0.2,x+0.22,-0.32); });
   /* Bogen um den Ausgang */ const cy=-0.64; K.H(RH,cy,2.5,"140,90,255",0.55); for(let i=0;i<11;i++){ if(i===5) continue; const a=Math.PI*0.94+(i/10)*Math.PI*1.12, x=RH+Math.cos(a)*1.2, y=cy-0.05+Math.sin(a)*1.25; g.save(); g.translate(x*u,y*u); g.rotate(a+Math.PI/2+(i===4||i===6?(i-5)*0.14:0)); K.P(K.G(-0.24,0.24,...C),-0.23,0.27,-0.2,-0.27,0.2,-0.27,0.23,0.27); K.P("rgba(255,255,255,.35)",-0.2,-0.27,0.2,-0.27,0.17,-0.19,-0.17,-0.19); if(i%2===0) K.P("#9af4ff",0,-0.1,0.07,0,0,0.12,-0.07,0); g.restore(); } rock(RH-0.05,-2.35,0.2,0.4); rock(RH+0.42,-2.6,0.13,-0.3); rock(RH-0.4,-2.7,0.1,0.8);
   ob(0.1,0.03,0.46,3.0,C); ob(12.75,0.03,0.48,3.2,C); ob(13.6,0.03,0.4,2.1,D); }};
let ROOFC=null;
function roofGet(){ const th=BG.theme; if(ROOFC&&ROOFC.th===th&&ROOFC.ts===TS) return ROOFC; const u=CASTLE_U*TS, k=Math.min(1,4000/((RFE-RFA)*u)), U=u*k, w=Math.ceil((RFE-RFA)*U), h=Math.ceil(4.9*U), c=mk(w,h), g=c.getContext("2d"), fl=[]; g.translate(-RFA*U,4.65*U);
  FORT[FORT_IN[th]](g,U,{roof:ROOFS[th](g,U),flag:(a,b)=>fl.push([a,b]),light(){}}); return ROOFC={th,ts:TS,c,k,fl}; }
function roofBG(camX){ const W=WORLD_LOOK[BG.theme], f=L.fort, T=TS, u=CASTLE_U*T, gy=(f.ry-(CAMY_NOW??cam.y))*T, x0=(f.r0-camX)*T, tt=performance.now()/1000; cx.drawImage(BG.sky,0,0,SW,SH); bgLayer(BG.s1,camX,0.03,0,W.stars); if(BG.body){ const c=BG.body.c; cx.drawImage(c,Math.round(SW*0.5-c.width/2),Math.round(SH*(BG.body.y+0.02)-c.height/2)); }
  bgLayer(BG.h0,camX,0.05,SH*0.16); bgLayer(BG.h1,camX,0.09,SH*0.2); const I=roofGet(); cx.drawImage(I.c,Math.round(x0+RFA*u),Math.round(gy-4.65*u),I.c.width/I.k,I.c.height/I.k);
  for(const [a,b] of I.fl) flagDraw(x0+a*u,gy+b*u,u*0.8,a,tt); if(BG.theme==="sturmburg"){ /* Lichtbogen zwischen den Masten */ const n=Math.floor(tt*11), y=gy-2.4*u; cx.save(); cx.lineJoin="round"; for(const [w,c] of [[0.17,"rgba(255,240,130,.35)"],[0.07,"#ffe45a"],[0.03,"#ffffff"]]){ cx.strokeStyle=c; cx.lineWidth=w*u; cx.beginPath(); for(let i=0;i<=6;i++) cx.lineTo(x0+(10.7+i*0.175)*u,y+(i%6?(hash(n+i,5)-0.5)*0.42*u:0)); cx.stroke(); } cx.restore(); }
  gateDraw((f.r0+4.5-camX)*T,gy,1,false); }
/* oben ist die Finsternis der letzten Festung gebrochen */
{ const p=fortGo; fortGo=function(out){ p(out); if(out&&L.dark&&!MP.inGame) L.dark*=0.3; }; }
/* steht das Spiel (Ende, Pause), klingt ein Beben aus oder ruht, statt endlos zu wackeln */
{ const p=drawWorld; drawWorld=function(alpha){ if(state==="play"&&!paused) return p(alpha); const k=trauma; if(state==="play") trauma=0; else trauma=k*0.85; p(alpha); if(state==="play") trauma=k; }; }
