// ---------- Blaster-Skins (Entwürfe) ----------
/* Einheit = r, Ursprung = Griff. gun(g,mg,t): Blaster, mg = Mega-Ausbau. shot(g,mg,t): Schuss, Mitte 0/0, Radius ~1, fliegt nach +x. Mündung immer bei (1,-0.15). */
const bP=(g,p)=>{ g.beginPath(); p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y)); g.closePath(); };
/* Kein dunkler Umriss: gefüllte Teile bekommen nur einen feinen Rand im eigenen Farbton, wie Blöcke und Figuren im Spiel. */
const bMix=(a,b,k)=>{ const h=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)), x=h(a), y=h(b); return "rgb("+x.map((v,i)=>Math.round(v+(y[i]-v)*k)).join()+")"; };
const bEdge=(f,s)=>{ const c=typeof f==="string"?f:f.mid; return c&&/^#[0-9a-f]{6}$/i.test(c)&&/^#[0-9a-f]{6}$/i.test(s)?bMix(c,s,0.3):null; };
const bF=(g,f,s,w=0.08)=>{ if(f){ g.fillStyle=f; g.fill(); if(s){ s=bEdge(f,s); w*=0.65; } } if(s){ g.strokeStyle=s; g.lineWidth=w; g.lineJoin="round"; g.stroke(); } };
const bR=(g,x,y,w,h,q,f,s,l)=>{ rr(g,x,y,w,h,q); bF(g,f,s,l); };
const bC=(g,x,y,q,f,s,l)=>{ g.beginPath(); g.arc(x,y,q,0,7); bF(g,f,s,l); };
const bE=(g,x,y,a,b,rot,f,s,l,a0=0,a1=7)=>{ g.beginPath(); g.ellipse(x,y,a,b,rot,a0,a1); bF(g,f,s,l); };
const bL=(g,y0,y1,...c)=>{ const q=g.createLinearGradient(0,y0,0,y1); c.forEach((k,i)=>q.addColorStop(i/(c.length-1),k)); q.mid=c[c.length>>1]; return q; };
const bGlow=(g,x,y,q,c,c2)=>{ const k=g.createRadialGradient(x,y,0,x,y,q); k.addColorStop(0,c); k.addColorStop(1,c2||"rgba(0,0,0,0)"); g.fillStyle=k; g.beginPath(); g.arc(x,y,q,0,7); g.fill(); };
const bGrip=(g,f,s)=>{ bP(g,[[-0.6,0],[-0.12,0],[-0.27,0.95],[-0.75,0.9]]); bF(g,f,s,0.08); };
const bBolt=(g,x,y,k,f,s)=>{ bP(g,[[x-0.1*k,y-0.5*k],[x+0.28*k,y-0.5*k],[x+0.08*k,y-0.1*k],[x+0.32*k,y-0.1*k],[x-0.18*k,y+0.55*k],[x-0.02*k,y+0.08*k],[x-0.28*k,y+0.08*k]]); bF(g,f,s,0.07); };
const BLASTERS=[
 {id:"std",name:"Pluto Blaster",price:0,
  gun(g,mg,t){ bGrip(g,"#7d88b8","#39406e"); bP(g,[[-0.53,0.3],[-0.2,0.3],[-0.24,0.52],[-0.57,0.5]]); bF(g,"#ff8a3d");
    g.strokeStyle="#565f92"; g.lineWidth=0.08; g.beginPath(); g.arc(0.02,0.14,0.18,-0.2,2.7); g.stroke();
    if(mg) for(const y of [-0.72,0.2]){ bR(g,-0.2,y,0.95,0.26,0.12,"#ffd0f4","#8a2a78",0.07); bC(g,0.76,y+0.13,0.13,"#ff7ae0","#8a2a78",0.06); }
    else bP(g,[[-0.72,-0.42],[-1.02,-0.78],[-0.32,-0.5]]), bF(g,"#ff8a3d","#a8431a",0.07);
    bR(g,0.3,-0.3,0.6,0.3,0.06,bL(g,-0.3,0,"#eef2ff","#98a4c8"),"#1c2147",0.07);
    bR(g,-0.95,-0.5,1.4,0.68,0.32,bL(g,-0.5,0.18,"#ffffff","#eef1ff","#b9c2e4"),"#1c2147",0.08);
    g.save(); rr(g,-0.91,-0.46,1.32,0.6,0.28); g.clip(); g.fillStyle="#ff8a3d"; g.fillRect(0.16,-0.6,0.16,0.9); g.fillRect(-1,-0.02,1.16,0.08); g.restore();
    const c=mg?"#ff7ae0":"#5fd2ff"; bGlow(g,-0.35,-0.2,0.36,mg?"rgba(255,122,224,.55)":"rgba(95,210,255,.55)",mg?"rgba(255,122,224,0)":"rgba(95,210,255,0)"); bC(g,-0.35,-0.2,0.19,c,"#1c2147",0.07); bC(g,-0.41,-0.27,0.06,"#ffffff");
    bP(g,[[0.8,-0.38],[1.02,-0.44],[1.02,0.14],[0.8,0.08]]); bF(g,mg?"#ff7ae0":"#ff8a3d",mg?"#8a2a78":"#a8431a",0.07); bE(g,1.02,-0.15,0.06,0.2,0,"#fff6c0"); },
  shot(g,mg,t){ const f=0.2*Math.sin(t*24), c=mg?["rgba(255,120,225,.8)","rgba(255,90,210,0)","#ff7ae0"]:["rgba(255,160,70,.8)","rgba(255,100,40,0)","#ff8a3d"]; bGlow(g,0,0,2,c[0],c[1]); g.beginPath(); g.moveTo(-1.9-f,0); g.quadraticCurveTo(-0.7,-0.8,0.1,-0.75); g.arc(0.1,0,0.75,-Math.PI/2,Math.PI/2); g.quadraticCurveTo(-0.7,0.8,-1.9-f,0); bF(g,c[2]); bE(g,0.05,0,0.62,0.45,0,"#fff6c0"); }},
 {id:"frost",name:"Frost Ray",price:80,
  gun(g,mg){ bGrip(g,"#2b5c8f","#173a63");
    if(mg) for(const s of [-1,1]){ bP(g,[[0.05,-0.15+s*0.28],[0.2,-0.15+s*0.5],[0.78,-0.15+s*0.44],[0.42,-0.15+s*0.24]]); bF(g,"#8fe6ff","#2b7fb8",0.06); }
    bP(g,[[-0.95,-0.2],[-0.6,-0.5],[0.25,-0.5],[0.5,-0.32],[0.5,0.02],[0.2,0.18],[-0.7,0.18]]); bF(g,bL(g,-0.5,0.2,"#ffffff","#a9e4ff","#5bb4e8"),"#1f5f96",0.08);
    for(const [x,h] of [[-0.62,0.35],[-0.32,mg?0.62:0.52],[0,0.35]]){ bP(g,[[x-0.13,-0.46],[x-0.04,-0.46-h],[x+0.13,-0.46]]); bF(g,"#d8f6ff","#3f93c9",0.05); }
    bP(g,[[0.42,-0.36],[1.08,-0.15],[0.42,0.06]]); bF(g,"#c9f3ff","#2b7fb8",0.06);
    g.strokeStyle="rgba(255,255,255,.95)"; g.lineWidth=0.07; g.beginPath(); g.moveTo(-0.6,-0.32); g.lineTo(0.15,-0.32); g.stroke(); },
  shot(g,mg,t){ bGlow(g,0,0,2,"rgba(130,225,255,.75)","rgba(130,225,255,0)"); g.rotate(t*4); g.lineCap="round"; for(const [w,c] of [[0.42,"#2b8fd0"],[0.2,"#ffffff"]]){ g.strokeStyle=c; g.lineWidth=w; for(let i=0;i<3;i++){ g.rotate(Math.PI/3); g.beginPath(); g.moveTo(-1,0); g.lineTo(1,0); for(const s of [-1,1]){ g.moveTo(s*0.55,0); g.lineTo(s*0.85,0.35); g.moveTo(s*0.55,0); g.lineTo(s*0.85,-0.35); } g.stroke(); } } }},
 {id:"slime",name:"Slime Shooter",price:80,
  gun(g,mg,t){ bGrip(g,"#6b4a8f","#3d2657");
    bR(g,-0.9,-0.32,1.35,0.5,0.2,"#8f68bd","#3d2657",0.08);
    const dome=(x,q)=>{ g.beginPath(); g.arc(x,-0.32,q,Math.PI,0); g.closePath(); bF(g,"rgba(220,255,225,.45)"); g.save(); g.clip(); g.fillStyle="#7be04a"; g.beginPath(); g.moveTo(x-q,-0.3); g.lineTo(x-q,-0.32-q*0.5); g.quadraticCurveTo(x-q*0.5,-0.32-q*(0.75+0.1*Math.sin(t*4)),x,-0.32-q*0.5); g.quadraticCurveTo(x+q*0.5,-0.32-q*0.25,x+q,-0.32-q*0.55); g.lineTo(x+q,-0.3); g.fill(); bC(g,x-q*0.35,-0.32-q*0.25,q*0.12,"#dcffb8"); bC(g,x+q*0.3,-0.32-q*0.18,q*0.09,"#dcffb8"); g.restore(); g.beginPath(); g.arc(x,-0.32,q,Math.PI,0); g.closePath(); bF(g,null,"#e9fff0",0.07); };
    if(mg){ dome(-0.52,0.4); dome(0.16,0.33); } else dome(-0.3,0.46);
    bP(g,[[0.42,-0.26],[0.78,-0.4-(mg?0.12:0)],[1.02,-0.4-(mg?0.12:0)],[1.02,0.1+(mg?0.12:0)],[0.78,0.1+(mg?0.12:0)],[0.42,-0.04]]); bF(g,"#ffd45a","#8a5a12",0.07);
    g.fillStyle="#7be04a"; g.beginPath(); g.ellipse(1.02,-0.15,0.1,0.2+(mg?0.1:0),0,0,7); g.fill(); bE(g,1.0,0.22+(mg?0.12:0),0.07,0.13,0,"#7be04a"); },
  shot(g,mg,t){ const w=Math.sin(t*14)*0.1; bGlow(g,0,0,1.9,"rgba(130,240,80,.55)","rgba(130,240,80,0)"); bE(g,-1.25,0.1,0.28,0.24,0,"#7be04a","#2f7d1c",0.12); bE(g,0,0,1+w,0.85-w,0,"#7be04a","#2f7d1c",0.16); bE(g,-0.3,-0.35,0.28,0.17,-0.4,"rgba(255,255,255,.85)"); bC(g,0.22,-0.02,0.13,"#1f4a12"); bC(g,0.62,-0.02,0.13,"#1f4a12"); }},
 {id:"retro",name:"Retro Ray",price:300,
  gun(g,mg,t){ bGrip(g,"#e0483e","#7a1b1b");
    bP(g,[[-0.75,-0.35],[-1.12,-0.85],[-0.25,-0.45]]); bF(g,"#e0483e","#7a1b1b",0.06);
    bE(g,-0.25,-0.16,0.72,0.4,0,bL(g,-0.56,0.24,"#c8fff2","#37c9b0","#12806f"),"#0c5a4f",0.08);
    bC(g,-0.3,-0.17,0.17,"#ffd45a","#7a5210",0.06);
    g.fillStyle="#e6eef5"; g.fillRect(0.4,-0.22,0.55,0.14);
    (mg?[[0.5,0.52],[0.68,0.42],[0.86,0.32]]:[[0.52,0.34],[0.7,0.26],[0.86,0.18]]).forEach(([x,h],i)=>{ bE(g,x,-0.15,0.06,h,0,mg&&Math.floor(t*10)%3===i?"#fff2a8":"#ff6b5e","#7a1b1b",0.05); });
    if(mg) bGlow(g,1.03,-0.15,0.45,"rgba(255,240,140,.9)","rgba(255,240,140,0)"); bC(g,1.03,-0.15,0.14,"#fff2a8","#c98a1a",0.05); },
  shot(g,mg,t){ bGlow(g,0,0,2,"rgba(80,240,210,.5)","rgba(80,240,210,0)"); [[-0.8,0.5,"#ff6b5e"],[-0.15,0.8,"#ffd45a"],[0.6,1.1,"#5ff0d6"]].forEach(([x,h,c])=>{ bE(g,x,0,h*0.36,h,0,null,"rgba(255,255,255,.25)",0.36); bE(g,x,0,h*0.36,h,0,null,c,0.24); }); }},
 {id:"magma",name:"Magma Cannon",price:120,
  gun(g,mg,t){ const gl=0.75+0.25*Math.sin(t*5); bGrip(g,"#6b5054","#2c1f22");
    if(mg) for(const y of [-0.92,0.3]){ bR(g,-0.35,y,1.2,0.32,0.1,"#8a6264","#3a2a2e",0.07); bE(g,0.85,y+0.16,0.07,0.14,0,"#ffd45a","#ff6a1a",0.06); bR(g,-0.12,y<0?-0.66:0.08,0.24,0.3,0.04,"#3a2a2e","#1c1216",0.05); }
    bP(g,[[-0.95,-0.3],[-0.7,-0.58],[-0.2,-0.5],[0.1,-0.6],[0.5,-0.42],[0.55,0.1],[0.1,0.22],[-0.4,0.16],[-0.85,0.12]]); bF(g,"#6e4b50","#2c1f22",0.09);
    bP(g,[[0.45,-0.42],[0.95,-0.5],[1.05,-0.15],[0.95,0.2],[0.45,0.1]]); bF(g,"#5a4146","#2c1f22",0.08); bE(g,0.98,-0.15,0.1,0.23,0,"#ffd45a","#ff6a1a",0.07);
    g.globalAlpha=gl; g.lineCap="round"; for(const [w,c] of [[0.17,"#ff5a1a"],[0.07,"#ffe08a"]]){ g.strokeStyle=c; g.lineWidth=w; g.beginPath(); g.moveTo(-0.8,-0.2); g.lineTo(-0.55,-0.32); g.lineTo(-0.38,-0.08); g.lineTo(-0.1,-0.25); g.lineTo(0.08,0.02); g.lineTo(0.35,-0.2); g.moveTo(-0.38,-0.08); g.lineTo(-0.45,0.08); g.moveTo(-0.1,-0.25); g.lineTo(-0.05,-0.45); g.stroke(); } g.globalAlpha=1; },
  shot(g,mg,t){ const f=0.2*Math.sin(t*22); bGlow(g,0,0,2.1,"rgba(255,120,30,.75)","rgba(255,80,20,0)"); g.beginPath(); g.moveTo(-2.1-f,0.05); g.quadraticCurveTo(-0.9,-0.35,-0.5,-0.85); g.arc(0,0,0.95,-2.1,2.1); g.quadraticCurveTo(-0.9,0.35,-2.1-f,0.05); bF(g,"#ff6a1a"); bC(g,0.05,0,0.75,"#4a2a28"); g.strokeStyle="#ffd45a"; g.lineWidth=0.16; g.lineCap="round"; g.beginPath(); g.moveTo(-0.5,-0.2); g.lineTo(-0.05,0.05); g.lineTo(0.15,-0.4); g.moveTo(-0.05,0.05); g.lineTo(0.15,0.5); g.moveTo(-0.05,0.05); g.lineTo(0.6,0.12); g.stroke(); }},
 {id:"storm",name:"Storm Coil",price:180,
  gun(g,mg,t){ bGrip(g,"#5560a8","#2a2f5c");
    bR(g,-0.9,-0.42,1.1,0.58,0.16,bL(g,-0.42,0.16,"#7a86d6","#3a4391"),"#14173a",0.08); bBolt(g,-0.38,-0.13,0.5,"#ffe45a","#7a5a08");
    if(mg) for(const y of [-0.6,0.3]){ g.strokeStyle="#c9d1e6"; g.lineWidth=0.1; g.beginPath(); g.moveTo(0,y<0?-0.38:0.12); g.lineTo(0.25,y); g.lineTo(0.85,y); g.stroke(); bC(g,0.9,y,0.12,"#8ff0ff","#2a6fa0",0.05); }
    g.fillStyle="#aab4dc"; g.fillRect(0.18,-0.21,0.7,0.12); for(const x of [0.28,0.44,0.6,0.76]) bR(g,x-0.05,-0.38,0.1,0.46,0.05,"#ff9a4a","#7a3b12",0.04);
    bC(g,0.98,-0.15,0.17,"#e8fdff","#2a6fa0",0.06);
    g.strokeStyle="#8ff0ff"; g.lineWidth=0.06; g.lineCap="round"; const z=Math.floor(t*14); const arc=(x0,y0,x1,y1,s)=>{ g.beginPath(); g.moveTo(x0,y0); for(let i=1;i<4;i++) g.lineTo(lerp(x0,x1,i/4)+(hash(z+i,s)-0.5)*0.22,lerp(y0,y1,i/4)+(hash(z+i,s+3)-0.5)*0.22); g.lineTo(x1,y1); g.stroke(); };
    if(mg){ arc(0.98,-0.3,0.9,-0.6,1); arc(0.98,0,0.9,0.3,2); } else { arc(0.98,-0.3,0.6,-0.38,1); arc(0.98,0,0.6,0.08,2); } },
  shot(g,mg,t){ bGlow(g,0,0,2,"rgba(120,230,255,.7)","rgba(120,230,255,0)"); g.rotate(-Math.PI/2+0.25); if(Math.floor(t*16)%2) g.scale(-1,1); bBolt(g,0,0,2.6,"#fff27a","#2a6fa0"); }},
 {id:"saturn",name:"Ring Blaster",price:180,
  gun(g,mg,t){ bGrip(g,"#5a3f7a","#2e1d45"); if(mg) for(const y of [-0.66,0.18]){ bR(g,-0.1,y,0.85,0.2,0.08,"#b9a6e0","#4a3568",0.06); bC(g,0.82,y+0.1,0.15,"#ff9ae0","#7a2a66",0.06); } bR(g,0.1,-0.29,0.78,0.28,0.1,"#d9cdf0","#4a3568",0.07); bP(g,[[0.78,-0.4],[1.04,-0.32],[1.04,0.02],[0.78,0.1]]); bF(g,"#ffd98a","#7a5210",0.06);
    const ring=(a0,a1)=>{ for(const [a,c,w] of mg?[[0.92,"#ff9ae0",0.12],[0.74,"#fff0c0",0.13]]:[[0.8,"#fff0c0",0.15]]){ bE(g,-0.33,-0.2,a,a*0.3,-0.35,null,"#d9a860",w+0.04,a0,a1); bE(g,-0.33,-0.2,a,a*0.3,-0.35,null,c,w,a0,a1); } };
    ring(Math.PI,Math.PI*2); bC(g,-0.33,-0.2,0.46,bL(g,-0.66,0.26,"#ffe2a0","#f0a84a","#b8662a"),"#5a3010",0.07); g.save(); g.beginPath(); g.arc(-0.33,-0.2,0.43,0,7); g.clip(); g.strokeStyle="rgba(255,245,210,.55)"; g.lineWidth=0.09; for(const y of [-0.4,-0.14,0.08]){ g.beginPath(); g.moveTo(-0.9,y+0.12); g.lineTo(0.2,y-0.12); g.stroke(); } g.restore(); ring(0,Math.PI); },
  shot(g,mg,t){ bGlow(g,0,0,2,"rgba(255,200,110,.6)","rgba(255,200,110,0)"); g.rotate(-0.35); const R=(a,b)=>{ bE(g,0,0,1.45,0.42,0,null,"#d9a860",0.34,a,b); bE(g,0,0,1.45,0.42,0,null,"#fff0c0",0.24,a,b); }; R(Math.PI,Math.PI*2); bC(g,0,0,0.78,bL(g,-0.8,0.8,"#ffe2a0","#e8954a"),"#6a3a10",0.12); R(0,Math.PI); }},
 {id:"banana",name:"Banana Blaster",price:250,
  gun(g,mg){ const ban=(k,dy)=>{ g.save(); g.translate(0,dy); g.scale(1,k); g.beginPath(); g.moveTo(-0.72,0.82); g.quadraticCurveTo(-0.98,-0.42,0.2,-0.48); g.quadraticCurveTo(0.7,-0.48,0.98,-0.3); g.lineTo(1.0,-0.02); g.quadraticCurveTo(0.5,-0.08,0.15,-0.02); g.quadraticCurveTo(-0.32,0.1,-0.36,0.82); g.closePath(); bF(g,bL(g,-0.5,0.85,"#fff08a","#ffd52e","#eda814"),"#7a5208",0.08); g.strokeStyle="rgba(150,95,10,.55)"; g.lineWidth=0.06; g.beginPath(); g.moveTo(-0.56,0.72); g.quadraticCurveTo(-0.66,-0.2,0.2,-0.27); g.quadraticCurveTo(0.6,-0.28,0.9,-0.18); g.stroke(); bP(g,[[0.92,-0.34],[1.1,-0.3],[1.1,0.02],[0.92,0.02]]); bF(g,"#6b4a1a","#3a2408",0.05); g.restore(); };
    if(mg){ g.save(); g.translate(0.02,-0.36); g.rotate(-0.16); g.scale(0.92,0.7); ban(1,0); g.restore(); g.save(); g.translate(0.05,0.3); g.rotate(0.14); g.scale(0.9,0.62); ban(1,0); g.restore(); }
    ban(1,0); bE(g,-0.55,0.84,0.2,0.08,0,"#6b4a1a"); bE(g,0.1,-0.24,0.15,0.11,0,"#3f86e0","#fff",0.04);
    g.strokeStyle="#8a90a8"; g.lineWidth=0.08; g.beginPath(); g.arc(-0.12,0.16,0.17,-1.2,2.6); g.stroke(); },
  shot(g,mg,t){ bGlow(g,0,0,1.8,"rgba(255,225,80,.55)","rgba(255,225,80,0)"); g.rotate(t*12); g.beginPath(); g.moveTo(-1.05,-0.35); g.quadraticCurveTo(0,1.35,1.05,-0.35); g.quadraticCurveTo(0,0.45,-1.05,-0.35); g.closePath(); bF(g,"#ffd52e","#7a5208",0.16); bC(g,-1.02,-0.36,0.16,"#5a3a10"); bC(g,1.02,-0.36,0.16,"#5a3a10"); }},
 {id:"void",name:"Void Blaster",price:400,
  gun(g,mg,t){ bGrip(g,"#5a42a0","#2a1f4d"); const k=mg?1:0.66, m=-0.15;
    for(const s of [-1,1]){ const Y=v=>m+s*v*k; bP(g,[[-0.05,m+s*0.2],[0.12,Y(0.62)],[0.3,Y(0.6)],[0.36,Y(0.95)],[0.62,Y(0.78)],[0.9,Y(0.72)],[1.24,Y(0.4)],[0.86,Y(0.5)],[0.66,Y(0.42)],[0.5,m+s*0.18]]); bF(g,"#8a62e0","#3a2870",0.06); }
    bP(g,[[-1.2,-0.6],[-0.72,-0.46],[-0.92,-0.86],[-0.42,-0.5],[-0.52,-0.92],[0.02,-0.48],[0.62,-0.42],[0.42,-0.15],[0.62,0.12],[0.12,0.14],[-0.1,0.34],[-0.2,0.15],[-0.78,0.15],[-1.12,0.26],[-0.92,-0.1]]); bF(g,bL(g,-0.9,0.25,"#a884f5","#6a4cc0","#3f2c80"),"#2a1f4d",0.07);
    g.save(); g.translate(-0.25,-0.17); g.rotate(t*2); for(const [a,c] of [[0,"#ff8af0"],[2.1,"#8ff0ff"],[4.2,"#e0c0ff"]]){ g.beginPath(); g.arc(0,0,0.25,a,a+1.5); bF(g,null,c,0.09); } g.restore(); bC(g,-0.25,-0.17,0.16,"#05030c");
    bGlow(g,0.84,m,mg?0.5:0.36,"rgba(215,150,255,.95)","rgba(200,130,255,0)"); bC(g,0.86,m,mg?0.19:0.14,"#05030c"); bC(g,0.86,m,mg?0.2:0.15,null,"#ffd0ff",0.05); },
  shot(g,mg,t){ bGlow(g,0,0,2.2,"rgba(170,90,255,.85)","rgba(120,50,220,0)"); g.save(); g.rotate(t*7); bP(g,Array.from({length:16},(_,i)=>{ const a=i*Math.PI/8, q=i%2?0.8:(i%4?1.2:1.6); return [Math.cos(a)*q,Math.sin(a)*q]; })); bF(g,"#a070ff"); g.restore(); g.save(); g.rotate(-t*9); for(const [a,c] of [[0,"#ff8af0"],[2.1,"#8ff0ff"],[4.2,"#ffffff"]]){ g.beginPath(); g.arc(0,0,0.78,a,a+1.45); bF(g,null,c,0.18); } g.restore(); bC(g,0,0,0.66,"#05030c"); }},
];
/* ---------- Münzkonto-Guthaben und Besitz ----------
   save.coins = alle je eingenommenen Münzen, save.shop = {id: bezahlter Preis}. Guthaben = Einnahmen - Ausgaben, dadurch überlebt ein Kauf auch das Zusammenführen in der Cloud. */
const blasterById=id=>BLASTERS.find(b=>b.id===id)||BLASTERS[0];
function balance(){ return Math.max(0,wallet()-Object.values(save.shop||{}).reduce((n,v)=>n+(+v||0),0)); }
function blasterBought(id){ return id==="std"||!!(save.shop&&save.shop[id]!=null); }
function blasterOwned(id){ return blasterBought(id)||DEV; }
function curBlaster(){ const id=save.blaster||"std"; return BLASTERS.some(b=>b.id===id)&&blasterOwned(id)?id:"std"; }
function buyBlaster(b){ if(blasterBought(b.id)||balance()<b.price) return false; const left=balance()-b.price; wallet(); save.shop=Object.assign({},save.shop,{[b.id]:b.price}); save.blaster=b.id; persist(); return left===balance(); }
// ---------- Shop ----------
let SHOP={sel:"std",shake:0,armed:false,flash:0};
function showShop(){ hideUI(); state="shop"; SHOP={sel:curBlaster(),shake:0,armed:false,flash:0}; }
function drawShop(dt){ titleT+=dt; ensureBG("krater"); drawBG(titleT*0.6); dim(0.45); uiButtons=[];
  const m=SH*0.04+SAFE*DPR, my=SH*0.04+SAFE_T*DPR, bs=Math.min(SH*0.11,64*DPR), t=titleT;
  if(SHOP.shake>0) SHOP.shake-=dt; if(SHOP.flash>0) SHOP.flash-=dt;
  uiButtons.push({x:m,y:my,w:bs,h:bs,act:()=>toMenu()}); edIconBtn({x:m,y:my,w:bs,h:bs},q=>{cx.beginPath();cx.moveTo(q*0.12,-q*0.2);cx.lineTo(-q*0.12,0);cx.lineTo(q*0.12,q*0.2);cx.stroke();});
  const coins=(n,x,y,s,col)=>{ const tx=String(n); cx.save(); cx.font=font(s,900); cx.textAlign="left"; cx.textBaseline="middle"; const w=cx.measureText(tx).width+s*1.25, x0=x-w; cx.drawImage(SPR.coin[0],x0,y-s*0.55,s*1.05,s*1.05); cx.fillStyle=col||"#fff"; cx.fillText(tx,x0+s*1.25,y+s*0.04); cx.restore(); return w; };
  cx.save(); cx.textAlign="center"; cx.textBaseline="middle"; cx.fillStyle="#fff"; cx.font=font(SH*0.07,900); cx.fillText("Shop",SW/2,my+bs/2); cx.restore(); coins(balance(),SW-m,my+bs/2,SH*0.06);
  const gap=SH*0.02, top=my+bs+gap*1.2, H=SH-top-SH*0.03, W=SW-2*m, gw=Math.min(W*0.58,SH*1.25), cw=(gw-2*gap)/3, ch=(H-2*gap)/3, pw=Math.min(W-gw-gap*1.5,SH*0.85), ox=(SW-(gw+gap*1.5+pw))/2, cur=curBlaster();
  BLASTERS.forEach((b,i)=>{ const x=ox+(i%3)*(cw+gap), y=top+((i/3)|0)*(ch+gap), on=SHOP.sel===b.id, own=blasterOwned(b.id);
    cx.save(); cx.fillStyle=on?"rgba(255,170,80,.28)":"rgba(255,255,255,.08)"; rr(cx,x,y,cw,ch,ch*0.14); cx.fill(); cx.lineWidth=(on?3:1.5)*DPR; cx.strokeStyle=on?"#ffb35c":"rgba(255,255,255,.25)"; cx.stroke();
    const k=Math.min(ch*0.27,cw*0.24); cx.save(); cx.translate(x+cw*0.5,y+ch*0.44); cx.scale(k,k); b.gun(cx,false,t); cx.restore();
    cx.textAlign="center"; cx.textBaseline="middle"; cx.fillStyle="#fff"; cx.font=font(Math.min(ch*0.13,cw*0.1),800); cx.fillText(b.name,x+cw/2,y+ch*0.87);
    if(cur===b.id){ cx.fillStyle="#6fe08a"; cx.font=font(ch*0.17,900); cx.textAlign="right"; cx.fillText("✓",x+cw-ch*0.08,y+ch*0.15); }
    cx.restore(); if(!own) coins(b.price,x+cw-ch*0.08,y+ch*0.14,ch*0.13,"#ffd45a");
    uiButtons.push({x,y,w:cw,h:ch,act:()=>{ SHOP.sel=b.id; SHOP.armed=false; SFX.bump(); if(blasterOwned(b.id)&&curBlaster()!==b.id){ save.blaster=b.id; persist(); SFX.coin(); } }}); });
  // Vorschau rechts: Pluto schießt, abwechselnd normal und Mega
  const b=blasterById(SHOP.sel), px=ox+gw+gap*1.5, mega=Math.floor(t/2.4)%2===1, ty=T=>top+H*T; cx.save(); cx.fillStyle="rgba(255,255,255,.08)"; rr(cx,px,top,pw,H,SH*0.04); cx.fill(); rr(cx,px,top,pw,H,SH*0.04); cx.clip();
  cx.textAlign="center"; cx.textBaseline="middle"; cx.fillStyle="#fff"; cx.font=font(Math.min(H*0.085,pw*0.1),900); cx.fillText(b.name,px+pw/2,ty(0.09)); cx.font=font(H*0.05,700); cx.fillStyle=mega?"#ff9ae8":"rgba(230,225,255,.7)"; cx.fillText(mega?"with Mega-Blaster":"Normal",px+pw/2,ty(0.175));
  const k=Math.min(H*0.36,pw*0.42)/(1.2*TS), T=TS*k, gx=px+pw*0.27, gy=ty(0.68);
  cx.save(); cx.translate(gx,gy); cx.scale(k,k); drawAstronaut(0,0,{skin:curSkin(),face:1,sqx:1,sqy:1,walk:0,air:false,blaster:true,mega,gun:b.id,blink:((t*60)|0)%200<6}); cx.restore();
  { const tip=GUN_TIP||[gx+T*0.7,gy-T*0.53], x0=tip[0]+T*0.12, sy=tip[1], len=px+pw+T*0.3-x0, sp=T*1.35, ph=(t*T*3.2)%sp; for(let d=ph;d<len;d+=sp) for(const v of mega?[-0.23,0,0.23]:[0]){ cx.save(); cx.translate(x0+d,sy+d*v+Math.sign(v)*T*0.3); if(v) cx.rotate(Math.atan(v)); cx.scale(T*0.17,T*0.17); cx.globalAlpha=Math.min(1,d/(T*0.2)); b.shot(cx,mega,t); cx.restore(); } }
  cx.restore();
  const own=blasterOwned(b.id), can=balance()>=b.price, bx=px+pw/2+(SHOP.shake>0?Math.sin(SHOP.shake*60)*SH*0.01:0), bw=pw*0.86, bh=Math.min(H*0.15,SH*0.12), by=ty(0.88);
  if(own){ cx.save(); cx.textAlign="center"; cx.textBaseline="middle"; cx.font=font(bh*0.42,900); cx.fillStyle="#6fe08a"; cx.fillText(SHOP.flash>0?"Bought! ✓":"Equipped ✓",px+pw/2,by); cx.restore(); }
  else button(!can?`${b.price-balance()} coins missing`:SHOP.armed?"Tap again to buy":`Buy for ${b.price}`,bx,by,bw,bh,()=>{ if(!can){ SHOP.shake=0.35; SFX.bump(); } else if(!SHOP.armed){ SHOP.armed=true; SFX.bump(); } else { SHOP.armed=false; if(buyBlaster(b)){ SHOP.flash=2; SFX.power(); } } },can); }
