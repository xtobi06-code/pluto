// ---------- Weltkarten als gemalte 2D-Landschaft ---------------------
// Mehrere Ebenen mit Parallaxe (Himmel, ferne Berge, Tafelberge, Ebene, Weg, Vordergrund).
// Statische Ebenen werden einmal vorgezeichnet; Pluto, Fahnen, Funkfeuer und Plattformen leben.
const M2={cache:null,key:"",parts:[]};
const m2Rnd=seed=>{ let s=seed>>>0||1; return ()=>{ s=(s*16807)%2147483647; return s/2147483647; }; };
const m2N=(x,s=0)=>{ const a=Math.floor(x), f=x-a, u=f*f*(3-2*f); return hash(a,s)*(1-u)+hash(a+1,s)*u; };       // 1D-Rauschen 0..1
const m2F=(x,s=0)=>m2N(x,s)*0.55+m2N(x*2.1+7,s)*0.28+m2N(x*4.7+3,s)*0.17;
function m2Grad(g,x0,y0,x1,y1,stops){ const gr=g.createLinearGradient(x0,y0,x1,y1); stops.forEach(([o,c])=>gr.addColorStop(o,c)); return gr; }
function m2Has(w){ return !!M2_WORLDS[w]; }

// ---------- Bausteine ----------
// Felssäule mit Schichten, Rissen und Frostkappe (oben bündig auf topY)
function m2Pillar(g,u,cx,topY,groundY,w,seed,P){ const h=groundY-topY, rnd=m2Rnd(seed*97+5), ry=w*0.16;
  const L=[], R=[]; const steps=14;
  for(let i=0;i<=steps;i++){ const t=i/steps, y=topY+t*h, flare=1+0.28*t*t+ (t>0.85?(t-0.85)*1.6:0);
    L.push([cx-w/2*flare+(m2F(t*5,seed)-0.5)*w*0.22, y]); R.push([cx+w/2*flare+(m2F(t*5,seed+9)-0.5)*w*0.22, y]); }
  const body=()=>{ g.beginPath(); g.moveTo(L[0][0],L[0][1]); L.forEach(p=>g.lineTo(p[0],p[1])); for(let i=R.length-1;i>=0;i--) g.lineTo(R[i][0],R[i][1]); g.closePath(); };
  // Bodenschatten
  g.save(); const sh=g.createRadialGradient(cx+w*0.25,groundY,0,cx+w*0.25,groundY,w*1.3); sh.addColorStop(0,"rgba(40,15,30,.45)"); sh.addColorStop(1,"rgba(40,15,30,0)");
  g.fillStyle=sh; g.beginPath(); g.ellipse(cx+w*0.25,groundY,w*1.3,w*0.28,0,0,7); g.fill(); g.restore();
  // Körper: Licht von links oben
  body(); g.fillStyle=m2Grad(g,cx-w*0.7,0,cx+w*0.7,0,[[0,P.rockL],[0.42,P.rockM],[1,P.rockD]]); g.fill();
  g.save(); body(); g.clip();
  g.fillStyle=m2Grad(g,0,topY,0,groundY,[[0,"rgba(255,230,210,.10)"],[0.6,"rgba(0,0,0,0)"],[1,"rgba(30,8,20,.35)"]]); g.fillRect(cx-w*2,topY,w*4,h);
  // Gesteinsschichten (gebogen, der Perspektive der Oberkante folgend)
  for(let k=1;k<6;k++){ const y=topY+h*(k/6)+(rnd()-0.5)*h*0.04; g.lineWidth=Math.max(1,u*0.045); g.strokeStyle="rgba(70,25,30,.28)";
    g.beginPath(); g.ellipse(cx,y-ry*0.6,w*0.9,ry,0,0.1*Math.PI,0.9*Math.PI); g.stroke();
    g.strokeStyle="rgba(255,220,200,.16)"; g.beginPath(); g.ellipse(cx,y-ry*0.6+u*0.06,w*0.9,ry,0,0.12*Math.PI,0.6*Math.PI); g.stroke(); }
  // Risse
  g.strokeStyle="rgba(60,20,25,.45)"; g.lineWidth=Math.max(1,u*0.035);
  for(let k=0;k<4;k++){ let x=cx+(rnd()-0.5)*w*0.8, y=topY+h*(0.15+rnd()*0.6); g.beginPath(); g.moveTo(x,y); for(let j=0;j<4;j++){ x+=(rnd()-0.5)*u*0.25; y+=u*(0.15+rnd()*0.25); g.lineTo(x,y); } g.stroke(); }
  // Sprenkel
  for(let k=0;k<26;k++){ g.fillStyle=rnd()<0.5?"rgba(255,225,205,.14)":"rgba(60,20,30,.16)"; g.beginPath(); g.arc(cx+(rnd()-0.5)*w,topY+rnd()*h,u*(0.03+rnd()*0.05),0,7); g.fill(); }
  g.restore();
  // Lichtkante links
  g.strokeStyle="rgba(255,220,205,.35)"; g.lineWidth=Math.max(1,u*0.05); g.beginPath(); L.slice(0,10).forEach((p,i)=>i?g.lineTo(p[0]+u*0.03,p[1]):g.moveTo(p[0]+u*0.03,p[1])); g.stroke();
  // Frostkappe mit Tropfen
  m2Frost(g,u,cx,topY,w*0.52,ry,seed,P);
}
function m2Frost(g,u,cx,topY,rx,ry,seed,P){ const rnd=m2Rnd(seed*31+7);
  g.save(); g.beginPath(); g.ellipse(cx,topY,rx*1.02,ry,0,Math.PI,0); // hintere Kante
  const n=9; for(let i=0;i<=n;i++){ const a=i/n, x=cx+rx*1.02*Math.cos(a*Math.PI), yE=topY+ry*Math.sin(a*Math.PI), d=(i%2?0.25:0.55)*u*(0.6+rnd()*0.9)*(1-Math.abs(a-0.5));
    g.quadraticCurveTo(x+u*0.05,yE+d*0.4, x,yE+(i===0||i===n?0:d)); }
  g.closePath(); g.fillStyle=m2Grad(g,cx-rx,topY-ry,cx+rx,topY+ry*2,[[0,P.frostL],[0.6,P.frostM],[1,P.frostD]]); g.fill();
  g.strokeStyle="rgba(120,100,170,.35)"; g.lineWidth=Math.max(1,u*0.03); g.stroke(); g.restore();
  // Oberfläche (heller, glänzend)
  g.fillStyle=m2Grad(g,cx-rx,topY-ry,cx+rx,topY+ry,[[0,"#ffffff"],[1,P.frostM]]); g.beginPath(); g.ellipse(cx,topY,rx*0.9,ry*0.78,0,0,7); g.fill();
  g.fillStyle="rgba(255,255,255,.7)"; g.beginPath(); g.ellipse(cx-rx*0.35,topY-ry*0.25,rx*0.28,ry*0.18,-0.1,0,7); g.fill(); }
// schwebende Trittplatte (Sprite)
function m2Platform(u,seed,P){ const w=u*0.95, c=mk(w*1.6,u*1.6), g=c.getContext("2d"), cx=c.width/2, top=u*0.45, rnd=m2Rnd(seed);
  g.beginPath(); g.moveTo(cx-w/2,top); for(let i=0;i<=10;i++){ const t=i/10, x=cx-w/2+t*w, y=top+u*0.08+Math.pow(Math.sin(t*Math.PI),0.7)*u*(0.5+rnd()*0.25)*(t>0.35&&t<0.65?1.35:1); g.lineTo(x,y); } g.closePath();
  g.fillStyle=m2Grad(g,cx-w/2,0,cx+w/2,0,[[0,P.rockL],[0.45,P.rockM],[1,P.rockD]]); g.fill();
  m2Frost(g,u,cx,top,w*0.52,w*0.14,seed,P); return c; }

// ---------- Hintergrund ----------
function m2Sky(W,H,u,P,seed){ const c=mk(W,H), g=c.getContext("2d"), rnd=m2Rnd(seed);
  g.fillStyle=m2Grad(g,0,0,0,H,P.sky); g.fillRect(0,0,W,H);
  for(const [x,y,r,col] of P.nebula){ const gr=g.createRadialGradient(x*W,y*H,0,x*W,y*H,r*H); gr.addColorStop(0,col); gr.addColorStop(1,"rgba(0,0,0,0)"); g.fillStyle=gr; g.fillRect(0,0,W,H); }
  for(let i=0;i<W*H/2600;i++){ const r=rnd(); g.fillStyle=`rgba(255,${235+rnd()*20|0},255,${0.25+r*0.7})`; g.beginPath(); g.arc(rnd()*W,rnd()*H*0.62,(0.4+r*r*1.4)*DPR,0,7); g.fill(); }
  return c; }
// Bergkette mit Licht- und Schattenflanken
function m2Range(g,W,u,baseY,amp,seed,cols,snow){ const rnd=m2Rnd(seed), pts=[]; const step=u*0.35;
  for(let x=-u;x<=W+u;x+=step){ const r=m2F(x/u*0.09,seed), p=1-Math.abs(2*m2N(x/u*0.23,seed+5)-1); pts.push([x, baseY-amp*u*(0.35+r*0.75+p*0.45)]); }
  g.beginPath(); g.moveTo(-u,baseY+u*4); pts.forEach(p=>g.lineTo(p[0],p[1])); g.lineTo(W+u,baseY+u*4); g.closePath(); g.fillStyle=m2Grad(g,0,baseY-amp*u*1.6,0,baseY+u,[[0,cols[0]],[1,cols[1]]]); g.fill();
  // Schattenflanken: von jedem Gipfel nach rechts unten
  g.save(); g.clip(); g.fillStyle=cols[2];
  for(let i=1;i<pts.length-1;i++){ if(pts[i][1]<pts[i-1][1]&&pts[i][1]<=pts[i+1][1]){ let j=i+1; while(j<pts.length-1&&pts[j+1][1]>=pts[j][1]) j++;
      g.beginPath(); g.moveTo(pts[i][0],pts[i][1]); for(let k=i;k<=j;k++) g.lineTo(pts[k][0],pts[k][1]); g.lineTo(pts[i][0]+(pts[j][0]-pts[i][0])*0.25,baseY+u*4); g.closePath(); g.fill(); } }
  // Schneekappen
  if(snow){ for(let i=1;i<pts.length-1;i++){ if(pts[i][1]<pts[i-1][1]&&pts[i][1]<=pts[i+1][1]&&pts[i][1]<baseY-amp*u*0.85){ const [px,py]=pts[i], d=(baseY-amp*u*0.85-py)*0.7+u*0.2;
        g.beginPath(); g.moveTo(px,py); let k=i; while(k>0&&pts[k][1]<py+d) k--; for(let q=k;q<=i;q++) g.lineTo(pts[q][0],Math.min(pts[q][1],py+d)); let m=i; while(m<pts.length-1&&pts[m][1]<py+d) m++;
        for(let q=i;q<=m;q++) g.lineTo(pts[q][0],Math.min(pts[q][1],py+d)); for(let q=m;q>=k;q--){ const x=pts[q][0]; g.lineTo(x,py+d*(0.75+0.25*Math.sin(q*2.3))); } g.closePath();
        g.fillStyle=snow; g.fill(); } } }
  g.restore(); return pts; }
function m2Haze(g,W,y0,y1,col){ g.fillStyle=m2Grad(g,0,y0,0,y1,[[0,"rgba(0,0,0,0)"],[1,col]]); g.fillRect(0,y0,W,y1-y0); }
// Tafelberg-Silhouette
function m2Mesa(g,u,x,w,topY,baseY,seed,cols,frost){ const rnd=m2Rnd(seed); g.beginPath(); g.moveTo(x-w/2-u*0.8,baseY);
  const L=[], R=[]; for(let i=0;i<=8;i++){ const t=i/8; L.push([x-w/2-t*u*0.9+(rnd()-0.5)*u*0.25, topY+t*(baseY-topY)]); R.push([x+w/2+t*u*0.9+(rnd()-0.5)*u*0.25, topY+t*(baseY-topY)]); }
  for(let i=L.length-1;i>=0;i--) g.lineTo(L[i][0],L[i][1]); R.forEach(p=>g.lineTo(p[0],p[1])); g.closePath();
  g.fillStyle=m2Grad(g,x-w/2,0,x+w/2,0,[[0,cols[0]],[0.55,cols[1]],[1,cols[2]]]); g.fill();
  if(frost){ g.fillStyle=frost; g.beginPath(); g.moveTo(L[0][0],L[0][1]); g.lineTo(R[0][0],R[0][1]); for(let i=0;i<=6;i++){ const t=i/6; g.lineTo(R[0][0]-t*(R[0][0]-L[0][0]), topY+u*(0.12+((i%2)?0.22:0.05)*(1+rnd()))); } g.closePath(); g.fill(); } }
// Krater in perspektivischer Ebene
function m2Crater(g,u,x,y,r,P){ const ry=r*0.32;
  g.fillStyle=P.rimL; g.beginPath(); g.ellipse(x,y,r*1.15,ry*1.25,0,0,7); g.fill();
  const gr=g.createLinearGradient(0,y-ry,0,y+ry); gr.addColorStop(0,P.craterD); gr.addColorStop(1,P.craterM); g.fillStyle=gr; g.beginPath(); g.ellipse(x,y+ry*0.08,r,ry,0,0,7); g.fill();
  g.strokeStyle="rgba(255,235,220,.35)"; g.lineWidth=Math.max(1,u*0.05); g.beginPath(); g.ellipse(x,y+ry*0.08,r,ry,0,0.05,Math.PI-0.05); g.stroke(); }

// ---------- Welt 1 · Plutos Krater ----------
const M2_P1={ sky:[[0,"#0b0720"],[0.45,"#22143f"],[0.72,"#5a2c5c"],[0.86,"#9a5a72"]], nebula:[[0.2,0.2,0.5,"rgba(150,80,200,.18)"],[0.75,0.15,0.45,"rgba(240,120,170,.12)"]],
  rockL:"#e1a690", rockM:"#b56f5d", rockD:"#6c3a36", frostL:"#ffffff", frostM:"#efe3f4", frostD:"#c9b6dd",
  ground:[[0,"#c48d7c"],[0.5,"#a86f62"],[1,"#6e4041"]], rimL:"#d7a493", craterM:"#9c6559", craterD:"#6a3e3c", acc:"#b47cff",
  wallL:"#f2e1da", wallM:"#d6bdb4", wallD:"#9d7f7a", roofL:"#a978f0", roofD:"#4d2a90", glow:"#c58bff" };
const M2_WORLDS=[{
  P:M2_P1, worldW:54, groundY:7.5,
  nodes:[[6.5,5.95],[12.9,5.45],[19.3,5.05],[25.7,5.35],[32.1,4.85],[38.5,4.6],[46.4,5.7]],
  build(cv,u,P){ /* Ebenen: [canvas, faktor] */ const L={}, Wpx=Math.ceil(this.worldW*u), H=SH, view=SW, range=Math.max(0,Wpx-view);
    const layer=(f,draw)=>{ const w=Math.ceil(range*f+view+u*2), c=mk(w,H), g=c.getContext("2d"); draw(g,w); return [c,f]; };
    L.sky=[m2Sky(view,H,u,P,3),0];
    L.far=layer(0.12,(g,w)=>{ m2Range(g,w,u,4.9*u,2.2,11,["#6a4f9a","#2e2250","rgba(30,18,60,.45)"],"rgba(235,225,255,.85)"); m2Haze(g,w,3.6*u,5.4*u,"rgba(150,80,130,.55)");
      // Charon groß am Himmel
    });
    L.mid=layer(0.3,(g,w)=>{ m2Range(g,w,u,5.6*u,1.4,23,["#8a5a7c","#4a2c4e","rgba(40,15,40,.4)"],"rgba(250,235,250,.75)"); m2Haze(g,w,4.6*u,6.0*u,"rgba(160,90,120,.5)"); });
    L.mesa=layer(0.55,(g,w)=>{ const rnd=m2Rnd(31); for(let i=0;i<10;i++){ const x=u*2+i*(w/10)+rnd()*u*2, ww=u*(2+rnd()*3.5), top=u*(4.6+rnd()*0.9);
        m2Mesa(g,u,x,ww,top,6.6*u,i*7+3,["#b0767a","#8a5263","#5a3448"],"rgba(240,225,240,.9)"); }
      m2Haze(g,w,5.2*u,6.6*u,"rgba(170,105,120,.55)"); });
    L.plain=layer(0.8,(g,w)=>{ const rnd=m2Rnd(41); g.fillStyle=m2Grad(g,0,6.1*u,0,H,[[0,"#b98276"],[0.35,"#a26c62"],[1,"#6a3f40"]]);
      g.beginPath(); g.moveTo(0,6.35*u); for(let x=0;x<=w;x+=u*0.5) g.lineTo(x,6.3*u+Math.sin(x/u*0.7)*u*0.06); g.lineTo(w,H); g.lineTo(0,H); g.closePath(); g.fill();
      m2Haze(g,w,6.2*u,6.6*u,"rgba(0,0,0,0)");
      for(let i=0;i<26;i++){ const y=u*(6.55+rnd()*1.2), s=(y/u-6.2)/1.4; m2Crater(g,u,rnd()*w,y,u*(0.4+rnd()*0.9)*(0.6+s*0.6),P); }
      // Herz-Eisebene (Tombaugh Regio) flach in der Ebene
      const hx=w*0.42, hy=6.95*u, s=u*1.6; g.save(); g.translate(hx,hy); g.scale(1,0.32);
      const heart=()=>{ g.beginPath(); g.moveTo(0,s*0.9); g.bezierCurveTo(-s*1.3,s*0.1,-s*0.8,-s*0.9,0,-s*0.35); g.bezierCurveTo(s*0.8,-s*0.9,s*1.3,s*0.1,0,s*0.9); };
      g.shadowColor="rgba(255,240,250,.8)"; g.shadowBlur=u*0.4; heart(); g.fillStyle="#f7eef6"; g.fill(); g.shadowBlur=0; g.restore(); });
    L.path=layer(1,(g,w)=>{ const G=this.groundY*u, rnd=m2Rnd(51);
      // nahe Ebene
      g.fillStyle=m2Grad(g,0,G-u*0.6,0,H,P.ground); g.beginPath(); g.moveTo(0,G-u*0.25); for(let x=0;x<=w;x+=u*0.4) g.lineTo(x,G-u*0.3+m2F(x/u*0.4,3)*u*0.35); g.lineTo(w,H); g.lineTo(0,H); g.closePath(); g.fill();
      for(let i=0;i<34;i++){ const x=rnd()*w, y=G+u*(0.1+rnd()*2); g.fillStyle="rgba(70,30,35,.35)"; g.beginPath(); g.ellipse(x+u*0.1,y+u*0.06,u*(0.2+rnd()*0.3),u*0.06,0,0,7); g.fill(); g.fillStyle=rnd()<0.5?P.rockM:P.rockD; g.beginPath(); g.ellipse(x,y,u*(0.12+rnd()*0.2),u*(0.08+rnd()*0.1),0,Math.PI,0); g.fill(); }
      // Plutos Station am Start
      m2Base(g,u,2.6*u,G,P);
      // Stationen
      this.nodes.forEach(([x,y],k)=>{ if(k<6) m2Pillar(g,u,x*u,y*u,G+u*0.3,u*2.1,k+1,P); });
      // Festung
      m2Castle(g,u,this.nodes[6][0]*u,this.nodes[6][1]*u,G,P);
    });
    L.fore=layer(1.35,(g,w)=>{ const rnd=m2Rnd(61); for(let i=0;i<12;i++){ const x=rnd()*w, s=u*(0.8+rnd()*1.4); g.fillStyle="rgba(42,18,30,.95)";
        g.beginPath(); g.moveTo(x-s,SH+2); g.lineTo(x-s*0.6,SH-s*0.55); g.lineTo(x-s*0.1,SH-s*0.75); g.lineTo(x+s*0.5,SH-s*0.45); g.lineTo(x+s,SH+2); g.closePath(); g.fill();
        g.fillStyle="rgba(255,230,240,.25)"; g.beginPath(); g.moveTo(x-s*0.6,SH-s*0.55); g.lineTo(x-s*0.1,SH-s*0.75); g.lineTo(x-s*0.2,SH-s*0.62); g.closePath(); g.fill(); } });
    return L; } }];

// Plutos Forschungsstation (Kuppel, Rakete, Solarpaneele, Antenne)
function m2Base(g,u,x,G,P){ // Landeplatz
  g.fillStyle="rgba(40,15,25,.35)"; g.beginPath(); g.ellipse(x+u*0.3,G+u*0.12,u*2.6,u*0.4,0,0,7); g.fill();
  g.fillStyle=m2Grad(g,x-u*2.4,0,x+u*2.4,0,[[0,"#c9c7d6"],[1,"#6e6c80"]]); g.beginPath(); g.ellipse(x,G,u*2.3,u*0.36,0,0,7); g.fill();
  g.strokeStyle="#ffb347"; g.lineWidth=u*0.06; g.setLineDash([u*0.2,u*0.15]); g.beginPath(); g.ellipse(x,G,u*1.9,u*0.28,0,0,7); g.stroke(); g.setLineDash([]);
  // Solarpaneele
  for(let i=0;i<2;i++){ const px=x+u*(1.2+i*0.95), py=G-u*0.05; g.fillStyle="#8a8aa0"; g.fillRect(px-u*0.04,py-u*0.55,u*0.08,u*0.55);
    g.save(); g.translate(px,py-u*0.55); g.transform(1,0,-0.5,0.55,0,0); g.fillStyle=m2Grad(g,-u*0.4,-u*0.4,u*0.4,u*0.4,[[0,"#7fb5ff"],[1,"#22357a"]]); g.fillRect(-u*0.45,-u*0.5,u*0.9,u*0.9);
    g.strokeStyle="rgba(200,230,255,.6)"; g.lineWidth=u*0.025; for(let k=1;k<4;k++){ g.beginPath(); g.moveTo(-u*0.45+k*u*0.225,-u*0.5); g.lineTo(-u*0.45+k*u*0.225,u*0.4); g.stroke(); g.beginPath(); g.moveTo(-u*0.45,-u*0.5+k*u*0.225); g.lineTo(u*0.45,-u*0.5+k*u*0.225); g.stroke(); } g.restore(); }
  // Kuppel
  const dx=x-u*0.9, dr=u*1.05; g.fillStyle=m2Grad(g,dx-dr,0,dx+dr,0,[[0,"#e9e6f2"],[1,"#8f8ba6"]]); g.fillRect(dx-dr,G-u*0.35,dr*2,u*0.35);
  const dg=g.createRadialGradient(dx-dr*0.35,G-u*0.35-dr*0.6,dr*0.1,dx,G-u*0.35,dr); dg.addColorStop(0,"rgba(220,245,255,.95)"); dg.addColorStop(0.6,"rgba(120,190,230,.75)"); dg.addColorStop(1,"rgba(60,90,150,.85)");
  g.fillStyle=dg; g.beginPath(); g.arc(dx,G-u*0.35,dr,Math.PI,0); g.fill(); g.strokeStyle="rgba(240,245,255,.8)"; g.lineWidth=u*0.04;
  for(let k=1;k<4;k++){ g.beginPath(); g.ellipse(dx,G-u*0.35,dr*k/4,dr,0,Math.PI,0); g.stroke(); } g.beginPath(); g.ellipse(dx,G-u*0.35-dr*0.5,dr*0.87,dr*0.12,0,Math.PI,0); g.stroke();
  g.fillStyle="rgba(255,210,140,.85)"; g.beginPath(); g.ellipse(dx,G-u*0.36,dr*0.35,u*0.08,0,0,7); g.fill();
  // Rakete
  const rx=x+u*0.25, rb=G-u*0.05, rh=u*2.1; g.fillStyle="#ff8a3d"; [[-1],[1]].forEach(([d])=>{ g.beginPath(); g.moveTo(rx+d*u*0.22,rb-rh*0.3); g.lineTo(rx+d*u*0.5,rb); g.lineTo(rx+d*u*0.2,rb-u*0.05); g.closePath(); g.fill(); });
  g.fillStyle=m2Grad(g,rx-u*0.25,0,rx+u*0.25,0,[[0,"#ffffff"],[1,"#b9b6cc"]]); g.beginPath(); g.moveTo(rx-u*0.24,rb); g.lineTo(rx-u*0.26,rb-rh*0.6); g.quadraticCurveTo(rx-u*0.2,rb-rh*0.92,rx,rb-rh); g.quadraticCurveTo(rx+u*0.2,rb-rh*0.92,rx+u*0.26,rb-rh*0.6); g.lineTo(rx+u*0.24,rb); g.closePath(); g.fill();
  g.fillStyle="#ff8a3d"; g.fillRect(rx-u*0.26,rb-rh*0.42,u*0.52,u*0.12); g.fillStyle=m2Grad(g,rx-u*0.1,rb-rh*0.7,rx+u*0.1,rb-rh*0.6,[[0,"#bff3ff"],[1,"#3a6ab0"]]); g.beginPath(); g.arc(rx,rb-rh*0.66,u*0.12,0,7); g.fill();
  // Antenne
  const ax=x-u*2.1; g.strokeStyle="#9a98ae"; g.lineWidth=u*0.06; g.beginPath(); g.moveTo(ax,G-u*0.1); g.lineTo(ax,G-u*1.6); g.stroke();
  g.fillStyle="#dcdbe8"; g.beginPath(); g.ellipse(ax+u*0.1,G-u*1.6,u*0.32,u*0.18,-0.6,0,Math.PI); g.fill(); }

// Kraterburg auf einem großen Tafelberg
function m2Castle(g,u,x,gateY,G,P){ const top=gateY;
  m2Pillar(g,u,x+u*0.4,top,G+u*0.35,u*7.8,77,P);
  const S=(c,x0,y0,w,h)=>{ g.fillStyle=m2Grad(g,x0,0,x0+w,0,[[0,P.wallL],[0.55,P.wallM],[1,P.wallD]]); g.fillRect(x0,y0,w,h);
    g.strokeStyle="rgba(120,85,85,.22)"; g.lineWidth=Math.max(1,u*0.025); for(let r=0,yy=y0+u*0.3;yy<y0+h;yy+=u*0.3,r++){ g.beginPath(); g.moveTo(x0,yy); g.lineTo(x0+w,yy); g.stroke(); for(let xx=x0+(r%2?u*0.25:u*0.5);xx<x0+w;xx+=u*0.5){ g.beginPath(); g.moveTo(xx,yy-u*0.3); g.lineTo(xx,yy); g.stroke(); } } };
  const merl=(x0,y0,w)=>{ for(let xx=x0;xx<x0+w-u*0.05;xx+=u*0.42){ S(0,xx,y0-u*0.32,u*0.26,u*0.34); } };
  const roof=(cx,base,w,h)=>{ g.beginPath(); g.moveTo(cx-w/2,base); g.quadraticCurveTo(cx-w*0.18,base-h*0.55,cx,base-h); g.quadraticCurveTo(cx+w*0.18,base-h*0.55,cx+w/2,base); g.closePath();
    g.fillStyle=m2Grad(g,cx-w/2,0,cx+w/2,0,[[0,P.roofL],[0.5,"#7a4cc9"],[1,P.roofD]]); g.fill();
    g.strokeStyle="rgba(40,10,80,.25)"; g.lineWidth=Math.max(1,u*0.03); for(let k=1;k<5;k++){ const yy=base-h*k/5.5, ww=w*(1-k/5.5)*0.95; g.beginPath(); g.moveTo(cx-ww/2,yy); g.quadraticCurveTo(cx,yy+u*0.12,cx+ww/2,yy); g.stroke(); }
    g.fillStyle="#3a1c6a"; g.fillRect(cx-w/2-u*0.05,base-u*0.06,w+u*0.1,u*0.12); };
  const win=(cx,cy,w,h)=>{ g.save(); g.shadowColor=P.glow; g.shadowBlur=u*0.35; g.fillStyle="#f3e2ff"; g.beginPath(); g.moveTo(cx-w/2,cy+h/2); g.lineTo(cx-w/2,cy-h/2+w/2); g.arc(cx,cy-h/2+w/2,w/2,Math.PI,0); g.lineTo(cx+w/2,cy+h/2); g.closePath(); g.fill(); g.restore();
    g.fillStyle="rgba(150,90,230,.55)"; g.fillRect(cx-w/2,cy,w,h/2); };
  const roundTower=(cx,base,r,h,rh)=>{ M2.flags.push([cx,base-h-u*0.3-rh+u*0.05]); g.fillStyle=m2Grad(g,cx-r,0,cx+r,0,[[0,P.wallL],[0.45,P.wallM],[1,P.wallD]]); g.fillRect(cx-r,base-h,r*2,h); g.beginPath(); g.ellipse(cx,base,r,r*0.25,0,0,Math.PI); g.fill();
    g.strokeStyle="rgba(120,85,85,.2)"; g.lineWidth=Math.max(1,u*0.025); for(let yy=base-u*0.3;yy>base-h;yy-=u*0.3){ g.beginPath(); g.ellipse(cx,yy,r,r*0.22,0,0,Math.PI); g.stroke(); }
    g.fillStyle=m2Grad(g,cx-r*1.15,0,cx+r*1.15,0,[[0,P.wallL],[1,P.wallD]]); g.fillRect(cx-r*1.15,base-h-u*0.3,r*2.3,u*0.32); for(let k=0;k<4;k++) g.fillRect(cx-r*1.15+k*r*0.62,base-h-u*0.6,r*0.32,u*0.3);
    roof(cx,base-h-u*0.3,r*2.5,rh); win(cx,base-h*0.55,u*0.26,u*0.5); };
  // hinten: Bergfried
  const kx=x+u*0.2, kw=u*2.1, kTop=top-u*3.15; S(0,kx-kw/2,kTop,kw,u*2.2); merl(kx-kw/2,kTop,kw); roof(kx,kTop-u*0.1,kw*1.25,u*1.55);
  win(kx-u*0.45,kTop+u*0.75,u*0.28,u*0.55); win(kx+u*0.45,kTop+u*0.75,u*0.28,u*0.55);
  // Kristall an der Spitze
  g.save(); g.shadowColor=P.glow; g.shadowBlur=u*0.8; g.fillStyle=m2Grad(g,kx-u*0.25,0,kx+u*0.25,0,[[0,"#f6ebff"],[1,"#9f6cf0"]]); g.beginPath(); g.moveTo(kx,kTop-u*2.55); g.lineTo(kx+u*0.2,kTop-u*2.1); g.lineTo(kx,kTop-u*1.72); g.lineTo(kx-u*0.2,kTop-u*2.1); g.closePath(); g.fill(); g.restore();
  // Seitentürme hinten
  roundTower(x-u*2.6,top-u*1.0,u*0.58,u*1.75,u*1.25); roundTower(x+u*3.1,top-u*1.0,u*0.58,u*1.95,u*1.3);
  // Ringmauer vorne mit Tor
  const wx=x-u*3.3, ww=u*7.2, wh=u*1.25; S(0,wx,top-wh,ww,wh); merl(wx,top-wh,ww);
  g.fillStyle="rgba(60,30,50,.25)"; g.fillRect(wx,top-u*0.25,ww,u*0.25);
  const gx=x+u*0.2, gw=u*0.95, gh=u*1.1; g.fillStyle="#2a1638"; g.beginPath(); g.moveTo(gx-gw/2,top); g.lineTo(gx-gw/2,top-gh+gw/2); g.arc(gx,top-gh+gw/2,gw/2,Math.PI,0); g.lineTo(gx+gw/2,top); g.closePath(); g.fill();
  g.save(); g.clip(); g.shadowColor=P.glow; g.shadowBlur=u*0.4; g.strokeStyle="#c89bff"; g.lineWidth=u*0.07; for(let k=-2;k<=2;k++){ g.beginPath(); g.moveTo(gx+k*gw*0.2,top-gh); g.lineTo(gx+k*gw*0.2,top); g.stroke(); } for(let k=1;k<4;k++){ g.beginPath(); g.moveTo(gx-gw/2,top-gh*k/4); g.lineTo(gx+gw/2,top-gh*k/4); g.stroke(); } g.restore();
  g.strokeStyle=P.wallD; g.lineWidth=u*0.1; g.beginPath(); g.arc(gx,top-gh+gw/2,gw/2+u*0.05,Math.PI,0); g.stroke();
  // Herz über dem Tor
  g.save(); g.translate(gx,top-gh-u*0.15); g.shadowColor="rgba(220,240,255,.9)"; g.shadowBlur=u*0.25; const s=u*0.3; g.beginPath(); g.moveTo(0,s*0.9); g.bezierCurveTo(-s*1.3,s*0.1,-s*0.8,-s*0.9,0,-s*0.35); g.bezierCurveTo(s*0.8,-s*0.9,s*1.3,s*0.1,0,s*0.9); g.fillStyle="#f6fbff"; g.fill(); g.restore();
  // Banner
  for(const bx of [wx+u*1.2,wx+ww-u*1.6]){ g.fillStyle=m2Grad(g,bx,0,bx+u*0.45,0,[[0,"#a374ea"],[1,"#5a2e9a"]]); g.beginPath(); g.moveTo(bx,top-wh+u*0.15); g.lineTo(bx+u*0.45,top-wh+u*0.15); g.lineTo(bx+u*0.45,top-u*0.4); g.lineTo(bx+u*0.225,top-u*0.6); g.lineTo(bx,top-u*0.4); g.closePath(); g.fill();
    g.fillStyle="rgba(255,240,255,.85)"; g.beginPath(); g.arc(bx+u*0.225,top-wh+u*0.65,u*0.09,0,7); g.fill(); }
  // vorne: zwei runde Ecktürme
  roundTower(wx,top+u*0.05,u*0.64,u*1.75,u*1.25); roundTower(wx+ww,top+u*0.05,u*0.64,u*1.75,u*1.25); }

// ---------- Aufbau, Kamera, Zeichnen ----------
function m2Unit(){ return SH/10; }
function m2Get(w){ const key=w+"|"+SW+"|"+SH; if(M2.key===key&&M2.cache) return M2.cache; const Wd=M2_WORLDS[w], u=m2Unit();
  M2.flags=[]; const L=Wd.build(null,u,Wd.P); M2.cache={L,u,Wd,flags:M2.flags,plat:[0,1,2].map(i=>m2Platform(u,i*13+5,Wd.P))}; M2.key=key; return M2.cache; }
function m2NodeX(Wd,F){ F=clamp(F,0,6); const i=Math.min(5,Math.floor(F)), f=F-i; return Wd.nodes[i][0]+(Wd.nodes[i+1][0]-Wd.nodes[i][0])*f; }
function m2Cam(C){ const view=SW/C.u, x=m2NodeX(C.Wd,M3.camF)-view*0.42; return clamp(x,0,Math.max(0,C.Wd.worldW-view)); }
function m2NodeScreen(k){ const C=M2.cache; if(!C) return {x:-1e9,y:-1e9,R:0,u:0}; const cam=m2Cam(C), [x,y]=C.Wd.nodes[k]; return {x:(x-cam)*C.u,y:y*C.u,R:C.u*1.2,u:C.u}; }
function m2Active(){ return state==="map"&&m2Has(MAP.w); }
function m2SegPt(Wd,i,f){ const a=Wd.nodes[i], b=Wd.nodes[i+1]; return [a[0]+(b[0]-a[0])*f, a[1]+(b[1]-a[1])*f-Math.sin(f*Math.PI)*1.6]; }
function m2Draw(dt){ const C=m2Get(MAP.w), u=C.u, Wd=C.Wd, P=Wd.P, W=WORLDS[MAP.w], t=MAP.t;
  if(!M3.drag){ if(MAP.travel||M3.follow) M3.camF+=(m3PlutoF()-M3.camF)*Math.min(1,dt*3.5); else M3.camF+=(M3.camTarget-M3.camF)*Math.min(1,dt*5); }
  const cam=m2Cam(C)*u;
  cx.drawImage(C.L.sky[0],0,0);
  for(const k of ["far","mid","mesa","plain","path"]){ const [c,f]=C.L[k]; cx.drawImage(c,-Math.round(cam*f),0); }
  // funkelnde Sterne
  for(let i=0;i<14;i++){ const a=0.5+0.5*Math.sin(t*2+i*1.7); cx.fillStyle=`rgba(255,250,255,${a*0.9})`; cx.beginPath(); cx.arc(hash(i,3)*SW,hash(i,8)*SH*0.45,(0.8+a)*DPR,0,7); cx.fill(); }
  // Trittplatten (schwebend, bauen sich beim Freischalten auf)
  for(let i=0;i<6;i++){ const done=idDone(W.ids[i])&&idBuilt(W.ids[i+1]); let v=done?1:0; if(MAP.reveal&&MAP.reveal.seg===i) v=clamp(MAP.reveal.t,0,1); if(v<=0) continue;
    for(let k=1;k<=3;k++){ const e=clamp(v*3-(k-1),0,1); if(e<=0) continue; const [px,py]=m2SegPt(Wd,i,k/4), img=C.plat[(i+k)%3], s=e<1?e*e*(3-2*e):1, bob=Math.sin(t*1.4+i*2+k)*u*0.07;
      cx.save(); cx.translate((px)*u-cam,(py+0.55)*u+bob); cx.scale(s,s); cx.drawImage(img,-img.width/2,-u*0.45); cx.restore(); } }
  // Fähnchen an den Stationen, Funkfeuer am aktuellen Level
  const here=MAP.travel?-1:MAP.cur;
  Wd.nodes.forEach(([x,y],k)=>{ if(k===6) return; const sx=x*u-cam, sy=y*u, un=slotOpen(MAP.w,k), dn=idDone(W.ids[k]);
    if(un){ const fx=sx+u*0.7, fy=sy-u*0.05; cx.strokeStyle="#e8e2f0"; cx.lineWidth=u*0.05; cx.beginPath(); cx.moveTo(fx,fy); cx.lineTo(fx,fy-u*1.0); cx.stroke();
      cx.fillStyle=dn?"#ffd45a":P.acc; cx.beginPath(); cx.moveTo(fx,fy-u*1.0); for(let j=0;j<=6;j++){ const q=j/6; cx.lineTo(fx+q*u*0.55,fy-u*1.0+Math.sin(t*5+q*4+k)*u*0.05*q+q*u*0.12); } cx.lineTo(fx,fy-u*0.65); cx.closePath(); cx.fill(); }
    if(k===here&&worldOpen(MAP.w)){ cx.save(); cx.globalCompositeOperation="lighter"; const a=0.55+0.15*Math.sin(t*3);
      cx.fillStyle=m2Grad(cx,sx-u*0.6,0,sx+u*0.6,0,[[0,"rgba(180,120,255,0)"],[0.5,`rgba(210,170,255,${a*0.7})`],[1,"rgba(180,120,255,0)"]]); cx.fillRect(sx-u*0.6,0,u*1.2,sy);
      const gl=cx.createRadialGradient(sx,sy,0,sx,sy,u*1.4); gl.addColorStop(0,`rgba(220,180,255,${a})`); gl.addColorStop(1,"rgba(180,120,255,0)"); cx.fillStyle=gl; cx.beginPath(); cx.ellipse(sx,sy,u*1.4,u*0.5,0,0,7); cx.fill(); cx.restore(); } });
  // wehende Fahnen auf der Burg
  for(const [fx0,fy] of C.flags){ const fx=fx0-cam; cx.strokeStyle="#5b4a6a"; cx.lineWidth=u*0.05; cx.beginPath(); cx.moveTo(fx,fy); cx.lineTo(fx,fy-u*0.9); cx.stroke();
    cx.fillStyle="#b47cff"; cx.beginPath(); cx.moveTo(fx,fy-u*0.9); for(let j=0;j<=6;j++){ const q=j/6; cx.lineTo(fx+q*u*0.6,fy-u*0.9+Math.sin(t*5+q*4+fx0)*u*0.06*q); } for(let j=6;j>=0;j--){ const q=j/6; cx.lineTo(fx+q*u*0.6,fy-u*0.55+Math.sin(t*5+q*4+fx0)*u*0.06*q); } cx.closePath(); cx.fill(); }
  // Antennen-Licht
  if(Math.sin(t*3)>0.3){ cx.fillStyle="#ff6a6a"; cx.beginPath(); cx.arc(2.6*u-u*2.1-cam,Wd.groundY*u-u*1.62,u*0.07,0,7); cx.fill(); }
  // Beschriftung
  W.ids.forEach((id,k)=>{ const [x,y]=Wd.nodes[k], sx=x*u-cam; if(sx<-u*3||sx>SW+u*3) return; const built=idBuilt(id), un=slotOpen(MAP.w,k)&&!(MAP.reveal&&MAP.reveal.seg===k-1), fort=k===6;
    const fs=u*0.36, ly=fort?y*u+u*0.55:y*u+u*0.95, label=fort?"Festung":(built?id:"…"); cx.save(); cx.textAlign="center"; cx.textBaseline="middle"; cx.font=font(fs,900);
    const tw=cx.measureText(label).width+fs*1.0; cx.fillStyle="rgba(20,10,35,.72)"; rr(cx,sx-tw/2,ly-fs*0.7,tw,fs*1.4,fs*0.55); cx.fill();
    cx.fillStyle=un?"#fff":"rgba(255,255,255,.55)"; cx.fillText(label,sx,ly+fs*0.04);
    if(!un&&built){ const q=fs*0.55, lx=sx-tw/2-q*1.2; cx.fillStyle="rgba(255,255,255,.9)"; rr(cx,lx-q*0.5,ly-q*0.2,q,q*0.8,q*0.15); cx.fill(); cx.strokeStyle="rgba(255,255,255,.9)"; cx.lineWidth=q*0.16; cx.beginPath(); cx.arc(lx,ly-q*0.22,q*0.32,Math.PI,0); cx.stroke(); }
    if(built){ const nS=lvStarCount(id), st=idStars(id); for(let q=0;q<nS;q++){ const qx=sx+(q-(nS-1)/2)*fs*0.9, qy=ly+fs*1.2; starPath(cx,qx,qy,fs*0.36,fs*0.16); cx.fillStyle=st[q]?"#ff8fda":"rgba(255,255,255,.3)"; cx.fill(); } }
    cx.restore(); });
  // Pluto
  if(worldOpen(MAP.w)){ const tr=MAP.travel; let px,py; if(tr){ [px,py]=m2SegPt(Wd,tr.seg,clamp(tr.t,0,1)); } else [px,py]=Wd.nodes[MAP.cur];
    if(!tr&&MAP.cur===6) py+=0.05; const k=u*1.05/(1.17*TS), bob=tr?0:Math.sin(t*2)*u*0.03;
    cx.save(); cx.translate(px*u-cam,py*u-bob); cx.scale(k,k); drawAstronaut(0,0,{face:tr?MAP.face:1,sqx:1,sqy:1,walk:0,air:!!tr,boost:tr?0.75+0.25*Math.sin(t*30):0,blink:((t*60)|0)%200<6}); cx.restore(); }
  // Vordergrund
  { const [c,f]=C.L.fore; cx.drawImage(c,-Math.round(cam*f),0); }
  // oben abdunkeln, damit die Kopfzeile lesbar bleibt
  cx.fillStyle=m2Grad(cx,0,0,0,SH*0.2,[[0,"rgba(7,5,20,.55)"],[1,"rgba(7,5,20,0)"]]); cx.fillRect(0,0,SW,SH*0.2); }
