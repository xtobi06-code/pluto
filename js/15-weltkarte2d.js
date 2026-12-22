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
    const wob=Math.min(1,t*5); L.push([cx-w/2*flare+(m2F(t*5,seed)-0.5)*w*0.2*wob, y]); R.push([cx+w/2*flare+(m2F(t*5,seed+9)-0.5)*w*0.2*wob, y]); }
  const body=()=>{ g.beginPath(); g.moveTo(L[0][0],L[0][1]); L.forEach(p=>g.lineTo(p[0],p[1])); for(let i=R.length-1;i>=0;i--) g.lineTo(R[i][0],R[i][1]); g.closePath(); };
  // Bodenschatten
  g.save(); const sh=g.createRadialGradient(cx+w*0.25,groundY,0,cx+w*0.25,groundY,w*1.3); sh.addColorStop(0,"rgba(40,15,30,.45)"); sh.addColorStop(1,"rgba(40,15,30,0)");
  g.fillStyle=sh; g.beginPath(); g.ellipse(cx+w*0.25,groundY,w*1.3,w*0.28,0,0,7); g.fill(); g.restore();
  // Körper: Licht von links oben
  body(); g.fillStyle=m2Grad(g,cx-w*0.7,0,cx+w*0.7,0,[[0,P.rockL],[0.42,P.rockM],[1,P.rockD]]); g.fill();
  g.save(); body(); g.clip();
  g.fillStyle=m2Grad(g,0,topY,0,groundY,[[0,"rgba(255,230,210,.10)"],[0.6,"rgba(0,0,0,0)"],[1,"rgba(30,8,20,.35)"]]); g.fillRect(cx-w*2,topY,w*4,h);
  if(P.hex){ // Basalt: senkrechte Säulenkanten
    for(let k=-3;k<=3;k++){ const x0=cx+k*w*0.16+(rnd()-0.5)*u*0.1; g.strokeStyle="rgba(0,0,0,.35)"; g.lineWidth=Math.max(1,u*0.05); g.beginPath(); g.moveTo(x0,topY); g.lineTo(x0+(rnd()-0.5)*u*0.2,groundY); g.stroke();
      g.strokeStyle="rgba(255,190,150,.12)"; g.beginPath(); g.moveTo(x0+u*0.06,topY); g.lineTo(x0+u*0.06,groundY); g.stroke(); } }
  if(P.icy){ g.fillStyle="rgba(255,255,255,.22)"; g.beginPath(); g.moveTo(cx-w*0.32,topY); g.lineTo(cx-w*0.18,topY); g.lineTo(cx-w*0.1,groundY); g.lineTo(cx-w*0.3,groundY); g.closePath(); g.fill();
    g.fillStyle="rgba(255,255,255,.12)"; g.beginPath(); g.moveTo(cx+w*0.05,topY); g.lineTo(cx+w*0.12,topY); g.lineTo(cx+w*0.2,groundY); g.lineTo(cx+w*0.1,groundY); g.closePath(); g.fill(); }
  // Gesteinsschichten (gebogen, der Perspektive der Oberkante folgend)
  if(!P.hex) for(let k=1;k<6;k++){ const y=topY+h*(k/6)+(rnd()-0.5)*h*0.04; g.lineWidth=Math.max(1,u*0.045); g.strokeStyle="rgba(70,25,30,.28)";
    g.beginPath(); g.ellipse(cx,y-ry*0.6,w*0.9,ry,0,0.1*Math.PI,0.9*Math.PI); g.stroke();
    g.strokeStyle="rgba(255,220,200,.16)"; g.beginPath(); g.ellipse(cx,y-ry*0.6+u*0.06,w*0.9,ry,0,0.12*Math.PI,0.6*Math.PI); g.stroke(); }
  // Risse (in Lavawelten glühend)
  g.strokeStyle=P.glowCracks||"rgba(60,20,25,.45)"; g.lineWidth=Math.max(1,u*(P.glowCracks?0.05:0.035)); if(P.glowCracks){ g.shadowColor=P.glowCracks; g.shadowBlur=u*0.3; }
  for(let k=0;k<(P.glowCracks?6:4);k++){ let x=cx+(rnd()-0.5)*w*0.8, y=topY+h*(0.15+rnd()*0.6); g.beginPath(); g.moveTo(x,y); for(let j=0;j<4;j++){ x+=(rnd()-0.5)*u*0.25; y+=u*(0.15+rnd()*0.25); g.lineTo(x,y); } g.stroke(); }
  g.shadowBlur=0;
  // Sprenkel
  for(let k=0;k<26;k++){ g.fillStyle=rnd()<0.5?"rgba(255,225,205,.14)":"rgba(60,20,30,.16)"; g.beginPath(); g.arc(cx+(rnd()-0.5)*w,topY+rnd()*h,u*(0.03+rnd()*0.05),0,7); g.fill(); }
  g.restore();
  // Lichtkante links
  g.strokeStyle="rgba(255,220,205,.35)"; g.lineWidth=Math.max(1,u*0.05); g.beginPath(); L.slice(0,10).forEach((p,i)=>i?g.lineTo(p[0]+u*0.03,p[1]):g.moveTo(p[0]+u*0.03,p[1])); g.stroke();
  // sonnenbeschienene Felskuppe
  m2Top(g,u,cx,topY,w/2,ry,seed,P);
  if(P.crystals) m2Crystals(g,u,cx+w*0.28,topY-ry*0.2,seed,P);
}
function m2Top(g,u,cx,topY,rx,ry,seed,P){ const rnd=m2Rnd(seed*31+7);
  // Kante (Dicke der Felsplatte)
  g.fillStyle=P.rockM; g.beginPath(); g.ellipse(cx,topY+u*0.07,rx,ry,0,0,Math.PI); g.lineTo(cx-rx,topY); g.ellipse(cx,topY,rx,ry,0,Math.PI,0,true); g.closePath(); g.fill();
  // Oberfläche: Licht von links (Sonne)
  g.fillStyle=m2Grad(g,cx-rx,topY,cx+rx,topY,[[0,P.topL],[0.55,P.topM],[1,P.topD]]); g.beginPath(); g.ellipse(cx,topY,rx,ry,0,0,7); g.fill();
  g.save(); g.beginPath(); g.ellipse(cx,topY,rx,ry,0,0,7); g.clip();
  for(let k=0;k<7;k++){ const x=cx+(rnd()-0.5)*rx*1.5, y=topY+(rnd()-0.5)*ry*1.2, r=u*(0.05+rnd()*0.09); g.fillStyle="rgba(90,60,40,.28)"; g.beginPath(); g.ellipse(x+r*0.4,y+r*0.25,r,r*0.45,0,0,7); g.fill(); g.fillStyle=P.topL; g.beginPath(); g.ellipse(x,y,r*0.8,r*0.38,0,0,7); g.fill(); }
  g.strokeStyle="rgba(100,70,50,.25)"; g.lineWidth=Math.max(1,u*0.03); for(let k=0;k<2;k++){ let x=cx+(rnd()-0.5)*rx, y=topY+(rnd()-0.5)*ry*0.8; g.beginPath(); g.moveTo(x,y); for(let j=0;j<3;j++){ x+=(rnd()-0.3)*u*0.35; y+=(rnd()-0.5)*u*0.08; g.lineTo(x,y); } g.stroke(); }
  if(P.topGlow){ g.strokeStyle=P.topGlow; g.shadowColor=P.topGlow; g.shadowBlur=u*0.25; g.lineWidth=Math.max(1,u*0.045); for(let k=0;k<3;k++){ let x=cx+(rnd()-0.5)*rx*1.2, y=topY+(rnd()-0.5)*ry; g.beginPath(); g.moveTo(x,y); for(let j=0;j<4;j++){ x+=(rnd()-0.4)*u*0.3; y+=(rnd()-0.5)*u*0.1; g.lineTo(x,y); } g.stroke(); } g.shadowBlur=0; }
  g.restore();
  g.strokeStyle=P.topEdge||"rgba(255,245,225,.65)"; g.lineWidth=Math.max(1,u*0.04); g.beginPath(); g.ellipse(cx,topY,rx*0.98,ry*0.95,0,Math.PI*1.05,Math.PI*1.75); g.stroke(); }
function m2Crystals(g,u,x,y,seed,P){ const rnd=m2Rnd(seed*7+1); for(let k=0;k<3;k++){ const h=u*(0.5+rnd()*0.6), w=u*(0.14+rnd()*0.08), cx0=x+(k-1)*u*0.22, a=(k-1)*0.3;
    g.save(); g.translate(cx0,y); g.rotate(a); g.beginPath(); g.moveTo(-w,0); g.lineTo(-w*0.8,-h*0.7); g.lineTo(0,-h); g.lineTo(w*0.8,-h*0.7); g.lineTo(w,0); g.closePath();
    g.fillStyle=m2Grad(g,-w,0,w,0,[[0,P.cryL||"#e8fbff"],[0.5,P.cryM||"#8fdcff"],[1,P.cryD||"#2f7fc0"]]); g.fill(); g.strokeStyle="rgba(255,255,255,.6)"; g.lineWidth=Math.max(1,u*0.025); g.beginPath(); g.moveTo(0,-h); g.lineTo(-w*0.2,0); g.stroke(); g.restore(); } }
// schwebende Trittplatte (Sprite)
function m2Platform(u,seed,P){ const w=u*0.95, c=mk(w*1.6,u*1.6), g=c.getContext("2d"), cx=c.width/2, top=u*0.45, rnd=m2Rnd(seed);
  g.beginPath(); g.moveTo(cx-w/2,top); for(let i=0;i<=10;i++){ const t=i/10, x=cx-w/2+t*w, y=top+u*0.08+Math.pow(Math.sin(t*Math.PI),0.7)*u*(0.5+rnd()*0.25)*(t>0.35&&t<0.65?1.35:1); g.lineTo(x,y); } g.closePath();
  g.fillStyle=m2Grad(g,cx-w/2,0,cx+w/2,0,[[0,P.rockL],[0.45,P.rockM],[1,P.rockD]]); g.fill();
  m2Top(g,u,cx,top,w/2,w*0.14,seed,P); return c; }

// ---------- Hintergrund ----------
function m2Sky(W,H,u,P,seed){ const c=mk(W,H), g=c.getContext("2d"), rnd=m2Rnd(seed);
  g.fillStyle=m2Grad(g,0,0,0,H,P.sky); g.fillRect(0,0,W,H);
  for(const [x,y,r,col] of P.nebula){ const gr=g.createRadialGradient(x*W,y*H,0,x*W,y*H,r*H); gr.addColorStop(0,col); gr.addColorStop(1,"rgba(0,0,0,0)"); g.fillStyle=gr; g.fillRect(0,0,W,H); }
  if(P.sun){ const [sx,sy,sr]=P.sun, X=sx*W, Y=sy*H, Rr=sr*H;
    let gr=g.createRadialGradient(X,Y,Rr*0.8,X,Y,Rr*4); gr.addColorStop(0,"rgba(255,170,90,.55)"); gr.addColorStop(0.4,"rgba(255,120,60,.18)"); gr.addColorStop(1,"rgba(255,90,40,0)"); g.fillStyle=gr; g.fillRect(0,0,W,H);
    g.save(); g.translate(X,Y); for(let k=0;k<18;k++){ g.rotate(Math.PI*2/18); g.fillStyle="rgba(255,200,130,.10)"; g.beginPath(); g.moveTo(-Rr*0.12,-Rr*1.02); g.lineTo(0,-Rr*(1.6+0.5*hash(k,4))); g.lineTo(Rr*0.12,-Rr*1.02); g.fill(); } g.restore();
    gr=g.createRadialGradient(X-Rr*0.25,Y-Rr*0.25,Rr*0.1,X,Y,Rr); gr.addColorStop(0,"#fffbe8"); gr.addColorStop(0.55,"#ffd27a"); gr.addColorStop(0.9,"#ff9a3c"); gr.addColorStop(1,"#f06a28"); g.fillStyle=gr; g.beginPath(); g.arc(X,Y,Rr,0,7); g.fill(); }
  for(let i=0;i<W*H/2600;i++){ const r=rnd(), xx=rnd()*W, yy=rnd()*H*0.62; if(P.sun&&Math.hypot(xx-P.sun[0]*W,yy-P.sun[1]*H)<P.sun[2]*H*1.6) continue; g.fillStyle=`rgba(255,${235+rnd()*20|0},255,${0.25+r*0.7})`; g.beginPath(); g.arc(xx,yy,(0.4+r*r*1.4)*DPR,0,7); g.fill(); }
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

// ---------- Welt 1 · Solar Canyon ----------
const M2_P1={ sky:[[0,"#05040c"],[0.42,"#1a1026"],[0.62,"#4a2420"],[0.8,"#b85a2a"],[0.9,"#e8893a"]], nebula:[[0.75,0.18,0.45,"rgba(120,80,160,.12)"]], sun:[0.2,0.5,0.24],
  rockL:"#dcc0a0", rockM:"#a68466", rockD:"#5c4536", topL:"#f6e7cc", topM:"#dcc4a2", topD:"#b2967a",
  ground:[[0,"#a88a70"],[0.5,"#86695a"],[1,"#4a3a32"]], rimL:"#ccb197", craterM:"#8a6f5c", craterD:"#5a473c", acc:"#ffb347", beam:"255,190,110",
  wallL:"#f5e3c6", wallM:"#dbc09b", wallD:"#9f8466", roofL:"#ea7444", roofM:"#b8402a", roofD:"#6c1e14", roofE:"#4a160e", glow:"#ffb347", winL:"#fff3cf", winD:"rgba(255,140,50,.6)", bars:"#ffc77a", flag:"#e2552c" };
// ---------- Allgemeiner Aufbau für Welten mit Boden (1–3) ----------
function m2BuildGround(Wd,u){ const P=Wd.P, L={}, Wpx=Math.ceil(Wd.worldW*u), H=SH, view=SW, range=Math.max(0,Wpx-view), G=Wd.groundY*u;
  const layer=(f,draw)=>{ const w=Math.ceil(range*f+view+u*2), c=mk(w,H), g=c.getContext("2d"); draw(g,w); return [c,f]; };
  L.sky=[m2Sky(view,H,u,P,3),0]; if(Wd.skyDeco){ const g=L.sky[0].getContext("2d"); Wd.skyDeco(g,view,H,u,P); }
  L.far=layer(0.12,(g,w)=>{ const f=Wd.far; const pts=m2Range(g,w,u,f.base*u,f.amp,11,f.cols,f.lit); if(Wd.farDeco) Wd.farDeco(g,w,u,pts); m2Haze(g,w,(f.base-1.3)*u,(f.base+0.5)*u,f.haze); });
  L.mid=layer(0.3,(g,w)=>{ const f=Wd.mid; m2Range(g,w,u,f.base*u,f.amp,23,f.cols,f.lit); m2Haze(g,w,(f.base-1)*u,(f.base+0.4)*u,f.haze); });
  L.mesa=layer(0.55,(g,w)=>{ const f=Wd.mesa, rnd=m2Rnd(31); for(let i=0;i<10;i++){ const x=u*2+i*(w/10)+rnd()*u*2, ww=u*(2+rnd()*3.5), top=u*(4.6+rnd()*0.9);
      m2Mesa(g,u,x,ww,top,6.6*u,i*7+3,f.cols,f.top); } m2Haze(g,w,5.2*u,6.6*u,f.haze); });
  L.plain=layer(0.8,(g,w)=>{ const rnd=m2Rnd(41); g.fillStyle=m2Grad(g,0,6.1*u,0,H,Wd.plain);
    g.beginPath(); g.moveTo(0,6.35*u); for(let x=0;x<=w;x+=u*0.5) g.lineTo(x,6.3*u+Math.sin(x/u*0.7)*u*0.06); g.lineTo(w,H); g.lineTo(0,H); g.closePath(); g.fill(); Wd.plainDeco(g,w,u,rnd,P); });
  L.path=layer(1,(g,w)=>{ const rnd=m2Rnd(51);
    g.fillStyle=m2Grad(g,0,G-u*0.6,0,H,P.ground); g.beginPath(); g.moveTo(0,G-u*0.25); for(let x=0;x<=w;x+=u*0.4) g.lineTo(x,G-u*0.3+m2F(x/u*0.4,3)*u*0.35); g.lineTo(w,H); g.lineTo(0,H); g.closePath(); g.fill();
    Wd.pathDeco(g,w,u,rnd,P,G);
    m2Base(g,u,2.6*u,G,P);
    Wd.nodes.forEach(([x,y],k)=>{ if(k<6) m2Pillar(g,u,x*u,y*u,G+u*0.3,u*2.1,k+1+Wd.seed,P); });
    m2Castle(g,u,Wd.nodes[6][0]*u,Wd.nodes[6][1]*u,G,P); });
  L.fore=layer(1.35,(g,w)=>{ const rnd=m2Rnd(61); for(let i=0;i<12;i++){ const x=rnd()*w, s=u*(0.8+rnd()*1.4); g.fillStyle=Wd.fore[0];
      g.beginPath(); g.moveTo(x-s,SH+2); g.lineTo(x-s*0.6,SH-s*0.55); g.lineTo(x-s*0.1,SH-s*0.75); g.lineTo(x+s*0.5,SH-s*0.45); g.lineTo(x+s,SH+2); g.closePath(); g.fill();
      g.fillStyle=Wd.fore[1]; g.beginPath(); g.moveTo(x-s*0.6,SH-s*0.55); g.lineTo(x-s*0.1,SH-s*0.75); g.lineTo(x-s*0.2,SH-s*0.62); g.closePath(); g.fill(); } });
  return L; }
const M2_NODES=[[6.5,5.95],[12.9,5.45],[19.3,5.05],[25.7,5.35],[32.1,4.85],[38.5,4.6],[46.4,5.7]];
function m2Rocks(g,w,u,rnd,G,cols,n=34){ for(let i=0;i<n;i++){ const x=rnd()*w, y=G+u*(0.1+rnd()*2); g.fillStyle="rgba(0,0,0,.3)"; g.beginPath(); g.ellipse(x+u*0.1,y+u*0.06,u*(0.2+rnd()*0.3),u*0.06,0,0,7); g.fill(); g.fillStyle=rnd()<0.5?cols[0]:cols[1]; g.beginPath(); g.ellipse(x,y,u*(0.12+rnd()*0.2),u*(0.08+rnd()*0.1),0,Math.PI,0); g.fill(); } }

// Welt 2 · Frost Peaks
const M2_P2={ sky:[[0,"#020815"],[0.45,"#0a2140"],[0.75,"#1c5878"],[0.9,"#6aaecb"]], nebula:[[0.7,0.2,0.4,"rgba(80,200,220,.12)"]],
  rockL:"#eaf8ff", rockM:"#9cccec", rockD:"#3c74a4", topL:"#ffffff", topM:"#e6f3fb", topD:"#b4d2e8", topEdge:"rgba(255,255,255,.9)", icy:true, crystals:true,
  ground:[[0,"#eef8ff"],[0.5,"#bcdcf2"],[1,"#5f8fb8"]], acc:"#7fdcff", beam:"140,220,255",
  wallL:"#f4fcff", wallM:"#c6e4f6", wallD:"#7aaed2", roofL:"#c8f6ff", roofM:"#62c8ee", roofD:"#2a6ca6", roofE:"#1f4f80", glow:"#7fdcff", winL:"#effcff", winD:"rgba(70,190,255,.55)", bars:"#a8ecff", flag:"#3fa8e8", brick:"rgba(90,140,180,.25)",
  castle:{roof:"crystal",emblem:"snow",ban:["#6fc4f0","#1f5f9a","#effcff"],orb:["#ffffff","#bff3ff","#3fa8e8"],gateBg:"#10324e"} };
// Welt 3 · Magma Core
const M2_P3={ sky:[[0,"#070203"],[0.4,"#1e0606"],[0.7,"#5c1408"],[0.88,"#c43a10"]], nebula:[[0.5,0.25,0.5,"rgba(255,90,30,.10)"]],
  rockL:"#6e4c44", rockM:"#3e2622", rockD:"#1a0c0a", topL:"#7e5c52", topM:"#4e3430", topD:"#2a1814", topEdge:"rgba(255,150,90,.5)", hex:true, glowCracks:"#ff7a2a", topGlow:"#ff8a3a",
  ground:[[0,"#4a2a24"],[0.5,"#2a1612"],[1,"#120606"]], acc:"#ff8a3a", beam:"255,140,60",
  wallL:"#6e544c", wallM:"#4a3430", wallD:"#261816", roofL:"#5a1c14", roofM:"#360e0a", roofD:"#180604", roofE:"#ff5a1a", glow:"#ff6a20", winL:"#ffd890", winD:"rgba(255,90,20,.75)", bars:"#ff9a4a", flag:"#ff4a1a", brick:"rgba(0,0,0,.3)",
  castle:{roof:"spike",emblem:"flame",ban:["#c22a10","#4a0804","#ffb347"],orb:["#fff3c0","#ff9a3a","#c2280a"],gateBg:"#1a0604"} };

const M2_WORLDS=[
 { P:M2_P1, worldW:54, groundY:7.5, seed:0, nodes:M2_NODES,
   far:{base:4.9,amp:2.2,cols:["#6e4e4a","#2e2026","rgba(25,12,15,.45)"],lit:"rgba(255,190,130,.35)",haze:"rgba(210,110,60,.5)"},
   mid:{base:5.6,amp:1.4,cols:["#8c6656","#4a3230","rgba(35,15,15,.4)"],lit:"rgba(255,215,170,.3)",haze:"rgba(200,120,80,.48)"},
   mesa:{cols:["#b8957a","#8c6a58","#5a4238"],top:"rgba(255,230,190,.75)",haze:"rgba(190,125,90,.5)"},
   plain:[[0,"#b39780"],[0.35,"#9a7d68"],[1,"#5c4840"]],
   plainDeco(g,w,u,rnd,P){ for(let i=0;i<26;i++){ const y=u*(6.55+rnd()*1.2), s=(y/u-6.2)/1.4; m2Crater(g,u,rnd()*w,y,u*(0.4+rnd()*0.9)*(0.6+s*0.6),P); }
     g.fillStyle="rgba(70,50,40,.35)"; g.beginPath(); g.moveTo(0,6.75*u); for(let x=0;x<=w;x+=u*0.6) g.lineTo(x,6.75*u+Math.sin(x/u*0.35)*u*0.12); for(let x=w;x>=0;x-=u*0.6) g.lineTo(x,6.85*u+Math.sin(x/u*0.35)*u*0.12+u*0.08); g.closePath(); g.fill(); },
   pathDeco(g,w,u,rnd,P,G){ m2Rocks(g,w,u,rnd,G,[P.rockM,P.rockD]); },
   fore:["rgba(38,24,20,.95)","rgba(255,200,140,.25)"],
   build(u){ return m2BuildGround(this,u); } },
 { P:M2_P2, worldW:54, groundY:7.5, seed:20, nodes:M2_NODES,
   far:{base:4.9,amp:2.4,cols:["#5f86b0","#1d3a5c","rgba(10,25,50,.45)"],lit:"rgba(245,252,255,.95)",haze:"rgba(120,180,220,.45)"},
   mid:{base:5.6,amp:1.5,cols:["#8fb8d8","#3f6a92","rgba(20,50,80,.35)"],lit:"rgba(250,255,255,.85)",haze:"rgba(140,195,230,.45)"},
   mesa:{cols:["#e4f4ff","#a8d0ee","#5c8fbc"],top:"rgba(255,255,255,.95)",haze:"rgba(150,200,232,.45)"},
   plain:[[0,"#a9d4ee"],[0.4,"#6fa6cf"],[1,"#2f5f8a"]],
   skyDeco(g,W,H,u){ g.save(); g.globalCompositeOperation="lighter"; for(let b=0;b<3;b++){ for(let x=0;x<W;x+=3){ const y0=H*(0.1+b*0.06)+Math.sin(x*0.0045+b*2)*H*0.05+Math.sin(x*0.013+b)*H*0.015, len=H*(0.16+0.05*Math.sin(x*0.01+b));
       const gr=g.createLinearGradient(0,y0,0,y0+len); const c=b===1?"120,200,255":"110,255,190"; gr.addColorStop(0,`rgba(${c},0)`); gr.addColorStop(0.7,`rgba(${c},${0.10-b*0.02})`); gr.addColorStop(1,`rgba(${c},0)`); g.fillStyle=gr; g.fillRect(x,y0,3,len); } } g.restore();
     const X=W*0.78, Y=H*0.2, r=H*0.12; let gr=g.createRadialGradient(X-r*0.3,Y-r*0.3,r*0.1,X,Y,r); gr.addColorStop(0,"#d8f2ff"); gr.addColorStop(0.7,"#5a9ccc"); gr.addColorStop(1,"#1f4a7a"); g.fillStyle=gr; g.beginPath(); g.arc(X,Y,r,0,7); g.fill();
     g.save(); g.beginPath(); g.arc(X,Y,r,0,7); g.clip(); for(let k=0;k<5;k++){ g.fillStyle=k%2?"rgba(255,255,255,.12)":"rgba(20,60,110,.15)"; g.fillRect(X-r,Y-r*0.7+k*r*0.32,r*2,r*0.14); } g.restore(); },
   plainDeco(g,w,u,rnd,P){ g.strokeStyle="rgba(255,255,255,.45)"; g.lineWidth=Math.max(1,u*0.02); for(let i=0;i<40;i++){ let x=rnd()*w, y=u*(6.5+rnd()*1.4); g.beginPath(); g.moveTo(x,y); for(let k=0;k<4;k++){ x+=(rnd()-0.3)*u*0.8; y+=(rnd()-0.5)*u*0.12; g.lineTo(x,y); } g.stroke(); }
     for(let i=0;i<30;i++){ const x=rnd()*w, y=u*(6.4+rnd()*1.4); g.fillStyle="rgba(255,255,255,.18)"; g.fillRect(x,y,u*(0.6+rnd()*1.6),Math.max(1,u*0.03)); }
     for(let i=0;i<14;i++){ const x=rnd()*w, y=u*(6.5+rnd()*1.2); g.fillStyle="rgba(245,252,255,.9)"; g.beginPath(); g.ellipse(x,y,u*(0.4+rnd()*0.7),u*(0.08+rnd()*0.06),0,Math.PI,0); g.fill(); } },
   pathDeco(g,w,u,rnd,P,G){ for(let i=0;i<20;i++){ const x=rnd()*w, y=G+u*(0.1+rnd()*1.8); g.fillStyle="rgba(255,255,255,.85)"; g.beginPath(); g.ellipse(x,y,u*(0.4+rnd()*0.6),u*(0.12+rnd()*0.08),0,Math.PI,0); g.fill(); }
     for(let i=0;i<10;i++) m2Crystals(g,u,rnd()*w,G+u*(0.3+rnd()*1.5),i+3,P); },
   fore:["rgba(12,32,58,.95)","rgba(200,240,255,.35)"],
   live(t,u,cam){ cx.fillStyle="rgba(255,255,255,.8)"; for(let i=0;i<70;i++){ const sp=0.3+hash(i,2)*0.5, x=((hash(i,1)*SW*1.2-cam*0.3*sp+Math.sin(t*0.8+i)*u*0.3)%(SW*1.2)+SW*1.2)%(SW*1.2)-SW*0.1, y=((hash(i,5)+t*0.05*sp)%1)*SH; cx.beginPath(); cx.arc(x,y,(0.8+hash(i,7)*1.6)*DPR,0,7); cx.fill(); } },
   build(u){ return m2BuildGround(this,u); } },
 { P:M2_P3, worldW:54, groundY:7.5, seed:40, nodes:M2_NODES,
   far:{base:5.0,amp:2.8,cols:["#3a1a16","#120606","rgba(0,0,0,.45)"],lit:"rgba(255,120,60,.22)",haze:"rgba(200,60,20,.45)"},
   mid:{base:5.7,amp:1.5,cols:["#4a2018","#1c0a08","rgba(0,0,0,.35)"],lit:"rgba(255,140,70,.18)",haze:"rgba(180,50,20,.42)"},
   mesa:{cols:["#5a3028","#3a1c18","#1c0c0a"],top:"rgba(255,120,50,.6)",haze:"rgba(170,45,15,.45)"},
   plain:[[0,"#ff9a3a"],[0.3,"#e0501a"],[1,"#6a1406"]],
   skyDeco(g,W,H,u){ for(let i=0;i<9;i++){ const x=hash(i,3)*W, y=H*(0.08+hash(i,5)*0.3), r=H*(0.08+hash(i,7)*0.1); const gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,"rgba(30,10,8,.55)"); gr.addColorStop(1,"rgba(30,10,8,0)"); g.fillStyle=gr; g.fillRect(x-r,y-r,r*2,r*2); } },
   farDeco(g,w,u,pts){ const peaks=pts.map((p,i)=>[p,i]).filter(([p,i])=>i>0&&i<pts.length-1&&p[1]<pts[i-1][1]&&p[1]<=pts[i+1][1]).sort((a,b)=>a[0][1]-b[0][1]).slice(0,Math.ceil(w/(u*9)));
     for(const [[x,y]] of peaks){ const gr=g.createRadialGradient(x,y,0,x,y,u*1.2); gr.addColorStop(0,"rgba(255,170,60,.9)"); gr.addColorStop(0.4,"rgba(255,90,20,.45)"); gr.addColorStop(1,"rgba(255,60,10,0)"); g.fillStyle=gr; g.fillRect(x-u*1.2,y-u*1.2,u*2.4,u*2.4);
       g.strokeStyle="rgba(255,110,40,.45)"; g.lineWidth=Math.max(1,u*0.035); for(let k=0;k<3;k++){ let px=x+(hash(k,x|0)-0.5)*u*0.3, py=y+u*0.05; g.beginPath(); g.moveTo(px,py); for(let j=0;j<5;j++){ px+=(hash(j,k+(x|0))-0.45)*u*0.35; py+=u*(0.2+hash(k,j)*0.2); g.lineTo(px,py); } g.stroke(); } } },
   plainDeco(g,w,u,rnd,P){ for(let i=0;i<46;i++){ const x=rnd()*w, y=u*(6.45+rnd()*1.4), r=u*(0.3+rnd()*0.8); g.fillStyle="#2a120c"; g.beginPath(); for(let k=0;k<7;k++){ const a=k/7*Math.PI*2, rr=r*(0.7+rnd()*0.4); g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr*0.3); } g.closePath(); g.fill(); g.strokeStyle="rgba(255,200,90,.55)"; g.lineWidth=Math.max(1,u*0.03); g.stroke(); }
     for(let i=0;i<16;i++){ const x=rnd()*w, y=u*(6.5+rnd()*1.3); const gr=g.createRadialGradient(x,y,0,x,y,u*0.6); gr.addColorStop(0,"rgba(255,230,140,.7)"); gr.addColorStop(1,"rgba(255,140,40,0)"); g.fillStyle=gr; g.fillRect(x-u*0.6,y-u*0.6,u*1.2,u*1.2); } },
   pathDeco(g,w,u,rnd,P,G){ g.strokeStyle="#ff7a2a"; g.shadowColor="#ff7a2a"; g.shadowBlur=u*0.25; g.lineWidth=Math.max(1,u*0.05); for(let i=0;i<22;i++){ let x=rnd()*w, y=G+u*(0.2+rnd()*1.8); g.beginPath(); g.moveTo(x,y); for(let k=0;k<4;k++){ x+=(rnd()-0.4)*u*0.5; y+=(rnd()-0.5)*u*0.12; g.lineTo(x,y); } g.stroke(); } g.shadowBlur=0;
     m2Rocks(g,w,u,rnd,G,[P.rockM,P.rockD],26); },
   fore:["rgba(14,5,4,.97)","rgba(255,110,40,.4)"],
   live(t,u,cam){ for(let i=0;i<46;i++){ const sp=0.4+hash(i,2)*0.6, f=((hash(i,5)+t*0.07*sp)%1), x=((hash(i,1)*SW*1.2-cam*0.5+Math.sin(t+i)*u*0.4)%(SW*1.2)+SW*1.2)%(SW*1.2)-SW*0.1, y=SH*(1-f);
       cx.fillStyle=`rgba(255,${150+hash(i,9)*80|0},60,${0.25+0.6*f})`; cx.beginPath(); cx.arc(x,y,(0.8+hash(i,7)*1.8)*DPR,0,7); cx.fill(); } },
   build(u){ return m2BuildGround(this,u); } },
 { P:null, worldW:54, groundY:5.6, seed:60, space:true, nodes:[[6.5,5.4],[12.9,4.7],[19.3,5.2],[25.7,4.5],[32.1,5.1],[38.5,4.4],[46.4,4.9]], build(u){ return m2BuildSpace(this,u); } } ];

// Welt 4 · Star Debris: schwebende Asteroiden im Nebel, Raumstation als Festung
const M2_P4={ sky:[[0,"#04020c"],[0.45,"#140a30"],[0.75,"#2c1450"],[1,"#401a5c"]], nebula:[[0.25,0.3,0.6,"rgba(190,80,220,.22)"],[0.7,0.55,0.5,"rgba(70,120,240,.18)"],[0.5,0.85,0.5,"rgba(240,90,170,.14)"]],
  rockL:"#b6a6c8", rockM:"#76668e", rockD:"#352a4a", topL:"#e0d6ea", topM:"#b8a8cc", topD:"#8a7aa2", topEdge:"rgba(255,240,255,.7)", acc:"#ff7ae0", beam:"255,140,230",
  ground:[[0,"#000"],[1,"#000"]], flag:"#ff5fd8", glow:"#ff7ae0" };
M2_WORLDS[3].P=M2_P4;
function m2Asteroid(g,u,cx,topY,w,seed,P,depth=1){ const rnd=m2Rnd(seed*41+3), ry=w*0.16, d=w*0.75*depth, pts=[];
  for(let i=0;i<=16;i++){ const t=i/16, a=Math.PI*t; pts.push([cx-Math.cos(a)*w/2*(0.92+rnd()*0.16), topY+Math.sin(a)*d*(0.75+rnd()*0.35)]); }
  const glow=g.createRadialGradient(cx,topY+d*0.6,0,cx,topY+d*0.6,w*0.9); glow.addColorStop(0,"rgba(200,120,255,.25)"); glow.addColorStop(1,"rgba(200,120,255,0)"); g.fillStyle=glow; g.fillRect(cx-w,topY-w*0.2,w*2,d+w*0.6);
  g.beginPath(); g.moveTo(cx-w/2,topY); pts.forEach(p=>g.lineTo(p[0],p[1])); g.closePath(); g.fillStyle=m2Grad(g,cx-w/2,0,cx+w/2,0,[[0,P.rockL],[0.45,P.rockM],[1,P.rockD]]); g.fill();
  g.save(); g.clip(); g.fillStyle=m2Grad(g,0,topY,0,topY+d,[[0,"rgba(0,0,0,0)"],[1,"rgba(10,0,25,.5)"]]); g.fillRect(cx-w,topY,w*2,d+u);
  for(let k=0;k<5;k++){ const x=cx+(rnd()-0.5)*w*0.8, y=topY+d*(0.2+rnd()*0.6), r=u*(0.12+rnd()*0.2); g.fillStyle="rgba(20,10,40,.4)"; g.beginPath(); g.ellipse(x,y,r,r*0.8,0,0,7); g.fill(); g.strokeStyle="rgba(255,240,255,.25)"; g.lineWidth=Math.max(1,u*0.03); g.beginPath(); g.arc(x,y,r,Math.PI*0.7,Math.PI*1.6); g.stroke(); }
  g.restore(); m2Top(g,u,cx,topY,w/2,ry,seed,P); }
function m2BuildSpace(Wd,u){ const P=Wd.P, L={}, Wpx=Math.ceil(Wd.worldW*u), H=SH, view=SW, range=Math.max(0,Wpx-view), G=Wd.groundY*u;
  const layer=(f,draw)=>{ const w=Math.ceil(range*f+view+u*2), c=mk(w,H), g=c.getContext("2d"); draw(g,w); return [c,f]; };
  L.sky=[m2Sky(view,H,u,P,9),0]; { const g=L.sky[0].getContext("2d"), X=view*0.8, Y=H*0.28, r=H*0.16;
    let gr=g.createRadialGradient(X-r*0.3,Y-r*0.3,r*0.1,X,Y,r); gr.addColorStop(0,"#ffd6f0"); gr.addColorStop(0.7,"#b85aa8"); gr.addColorStop(1,"#4a1a5a"); g.save(); g.translate(X,Y); g.rotate(-0.35);
    g.strokeStyle="rgba(240,200,255,.45)"; g.lineWidth=r*0.12; g.beginPath(); g.ellipse(0,0,r*1.9,r*0.42,0,Math.PI,0); g.stroke(); g.rotate(0.35); g.translate(-X,-Y); g.fillStyle=gr; g.beginPath(); g.arc(X,Y,r,0,7); g.fill();
    g.translate(X,Y); g.rotate(-0.35); g.beginPath(); g.ellipse(0,0,r*1.9,r*0.42,0,0,Math.PI); g.stroke(); g.restore(); }
  const field=(f,n,smin,smax,alpha,seed,y0,y1)=>layer(f,(g,w)=>{ const rnd=m2Rnd(seed); for(let i=0;i<n;i++){ const x=rnd()*w, y=H*(y0+rnd()*(y1-y0)), s=u*(smin+rnd()*(smax-smin));
      g.globalAlpha=alpha; g.fillStyle=m2Grad(g,x-s,0,x+s,0,[[0,P.rockL],[0.5,P.rockM],[1,P.rockD]]); g.beginPath(); for(let k=0;k<9;k++){ const a=k/9*Math.PI*2, r=s*(0.75+rnd()*0.35); g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r*0.8); } g.closePath(); g.fill(); g.globalAlpha=1; } });
  L.far=field(0.12,90,0.06,0.18,0.55,11,0.1,0.9); L.mid=field(0.3,40,0.18,0.45,0.7,23,0.15,0.95);
  L.mesa=field(0.55,16,0.35,0.8,0.55,31,0.2,0.95); { const g=L.mesa[0].getContext("2d"); g.fillStyle=m2Grad(g,0,H*0.45,0,H,[[0,"rgba(180,110,230,0)"],[0.5,"rgba(180,110,230,.10)"],[1,"rgba(180,110,230,0)"]]); g.fillRect(0,H*0.45,L.mesa[0].width,H*0.55); }
  L.plain=layer(0.8,(g,w)=>{});
  L.path=layer(1,(g,w)=>{ m2Asteroid(g,u,2.4*u,G,u*5.4,5,P,0.7); m2Base(g,u,2.6*u,G,P);
    Wd.nodes.forEach(([x,y],k)=>{ if(k<6) m2Asteroid(g,u,x*u,y*u,u*2.3,k+61,P); });
    const F=Wd.nodes[6]; m2Asteroid(g,u,F[0]*u,F[1]*u,u*8.2,99,P,0.65); m2Station(g,u,F[0]*u,F[1]*u,P); });
  L.fore=layer(1.35,(g,w)=>{ const rnd=m2Rnd(61); for(let i=0;i<9;i++){ const x=rnd()*w, y=rnd()<0.5?-u*0.3:H+u*0.3, s=u*(1+rnd()*1.6); g.fillStyle="rgba(14,8,26,.96)"; g.beginPath(); for(let k=0;k<9;k++){ const a=k/9*Math.PI*2, r=s*(0.7+rnd()*0.4); g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r); } g.closePath(); g.fill(); } });
  return L; }
// Sternenstation: Kuppel-Zentrale mit Ring, Modulen, Antennen und Andocktor
function m2Station(g,u,x,top,P){ M2.lights=[];
  const metal=(x0,y0,w,h)=>{ g.fillStyle=m2Grad(g,x0,0,x0+w,0,[[0,"#eef0f8"],[0.5,"#b8bccc"],[1,"#6a6e84"]]); g.fillRect(x0,y0,w,h); };
  // Antennen
  for(const [ax,h] of [[-2.6,2.8],[2.8,2.2]]){ g.strokeStyle="#9a9eb4"; g.lineWidth=u*0.06; g.beginPath(); g.moveTo(x+ax*u,top); g.lineTo(x+ax*u,top-h*u); g.stroke(); M2.lights.push([x+ax*u,top-h*u]); }
  // Seitenmodule
  for(const d of [-1,1]){ metal(x+d*u*2.6-u*0.9,top-u*1.2,u*1.8,u*1.2); g.fillStyle="#2a2e44"; g.fillRect(x+d*u*2.6-u*0.9,top-u*0.32,u*1.8,u*0.1);
    for(let k=0;k<3;k++){ g.fillStyle="#bff3ff"; g.fillRect(x+d*u*2.6-u*0.65+k*u*0.5,top-u*0.95,u*0.26,u*0.18); } }
  // Solarflügel
  for(const d of [-1,1]){ const sx=x+d*u*4.3; g.strokeStyle="#8a8ea4"; g.lineWidth=u*0.06; g.beginPath(); g.moveTo(x+d*u*3.5,top-u*0.7); g.lineTo(sx,top-u*0.7); g.stroke();
    g.fillStyle=m2Grad(g,sx-u*0.6,top-u*1.5,sx+u*0.6,top+u*0.1,[[0,"#7fb5ff"],[1,"#22357a"]]); g.fillRect(sx-u*0.55,top-u*1.6,u*1.1,u*1.8); g.strokeStyle="rgba(200,230,255,.5)"; g.lineWidth=u*0.02; for(let k=1;k<4;k++){ g.beginPath(); g.moveTo(sx-u*0.55,top-u*1.6+k*u*0.45); g.lineTo(sx+u*0.55,top-u*1.6+k*u*0.45); g.stroke(); } }
  // Zentrale + Ring hinten
  g.strokeStyle="#9a9eb4"; g.lineWidth=u*0.22; g.beginPath(); g.ellipse(x,top-u*2.2,u*3.1,u*0.7,0,Math.PI,0); g.stroke();
  metal(x-u*1.5,top-u*2.6,u*3.0,u*2.6); g.fillStyle="#2a2e44"; for(let k=0;k<4;k++) g.fillRect(x-u*1.5,top-u*2.4+k*u*0.6,u*3.0,u*0.05);
  const dg=g.createRadialGradient(x-u*0.4,top-u*3.3,u*0.1,x,top-u*2.6,u*1.4); dg.addColorStop(0,"rgba(255,230,250,.95)"); dg.addColorStop(0.6,"rgba(240,130,220,.8)"); dg.addColorStop(1,"rgba(120,40,140,.9)");
  g.fillStyle=dg; g.beginPath(); g.arc(x,top-u*2.6,u*1.4,Math.PI,0); g.fill(); g.strokeStyle="rgba(255,240,255,.7)"; g.lineWidth=u*0.04; for(let k=1;k<4;k++){ g.beginPath(); g.ellipse(x,top-u*2.6,u*1.4*k/4,u*1.4,0,Math.PI,0); g.stroke(); }
  // Ring vorne
  g.strokeStyle=m2Grad(g,x-u*3,0,x+u*3,0,[[0,"#eef0f8"],[1,"#6a6e84"]]); g.lineWidth=u*0.22; g.beginPath(); g.ellipse(x,top-u*2.2,u*3.1,u*0.7,0,0,Math.PI); g.stroke();
  for(let k=0;k<6;k++){ const a=k/6*Math.PI; M2.lights.push([x+Math.cos(a)*u*3.1,top-u*2.2+Math.sin(a)*u*0.7]); }
  // Andocktor (Pluto steht davor)
  g.save(); g.shadowColor=P.glow; g.shadowBlur=u*0.5; g.fillStyle="#ffd6f6"; g.beginPath(); g.moveTo(x-u*0.55,top); g.lineTo(x-u*0.55,top-u*0.8); g.arc(x,top-u*0.8,u*0.55,Math.PI,0); g.lineTo(x+u*0.55,top); g.closePath(); g.fill(); g.restore();
  g.fillStyle="rgba(200,80,190,.6)"; g.fillRect(x-u*0.55,top-u*0.6,u*1.1,u*0.6); }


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
  const ax=x-u*2.1; g.fillStyle="#8d8ba3"; g.fillRect(ax-u*0.18,G-u*0.12,u*0.36,u*0.12); g.strokeStyle="#9a98ae"; g.lineWidth=u*0.07; g.beginPath(); g.moveTo(ax,G-u*0.1); g.lineTo(ax,G-u*1.5); g.stroke();
  g.save(); g.translate(ax,G-u*1.55); g.rotate(-0.55);
  g.fillStyle=m2Grad(g,-u*0.45,0,u*0.45,u*0.45,[[0,"#d9d8e6"],[1,"#86849c"]]); g.beginPath(); g.ellipse(0,0,u*0.48,u*0.42,0,0,Math.PI); g.fill();
  g.fillStyle=m2Grad(g,-u*0.48,0,u*0.48,0,[[0,"#ffffff"],[1,"#c9c7d8"]]); g.beginPath(); g.ellipse(0,0,u*0.48,u*0.13,0,0,7); g.fill(); g.strokeStyle="#8d8ba3"; g.lineWidth=u*0.03; g.stroke();
  g.strokeStyle="#9a98ae"; g.lineWidth=u*0.03; g.beginPath(); g.moveTo(-u*0.32,u*0.02); g.lineTo(0,-u*0.45); g.lineTo(u*0.32,u*0.02); g.stroke(); g.restore(); }

// Kraterburg auf einem großen Tafelberg
function m2Castle(g,u,x,gateY,G,P){ const top=gateY;
  m2Pillar(g,u,x,top,G+u*0.35,u*8.6,77,P);
  const S=(c,x0,y0,w,h)=>{ g.fillStyle=m2Grad(g,x0,0,x0+w,0,[[0,P.wallL],[0.55,P.wallM],[1,P.wallD]]); g.fillRect(x0,y0,w,h);
    g.strokeStyle=P.brick||"rgba(120,85,85,.22)"; g.lineWidth=Math.max(1,u*0.025); for(let r=0,yy=y0+u*0.3;yy<y0+h;yy+=u*0.3,r++){ g.beginPath(); g.moveTo(x0,yy); g.lineTo(x0+w,yy); g.stroke(); for(let xx=x0+(r%2?u*0.25:u*0.5);xx<x0+w;xx+=u*0.5){ g.beginPath(); g.moveTo(xx,yy-u*0.3); g.lineTo(xx,yy); g.stroke(); } } };
  const merl=(x0,y0,w)=>{ for(let xx=x0;xx<x0+w-u*0.05;xx+=u*0.42){ S(0,xx,y0-u*0.32,u*0.26,u*0.34); } };
  const C=P.castle||{}; const roof=(cx,base,w,h)=>{ if(C.roof==="crystal"){ // Eiskristall-Spitze
      g.beginPath(); g.moveTo(cx-w*0.45,base); g.lineTo(cx-w*0.3,base-h*0.55); g.lineTo(cx,base-h*1.15); g.lineTo(cx+w*0.3,base-h*0.55); g.lineTo(cx+w*0.45,base); g.closePath();
      g.fillStyle=m2Grad(g,cx-w/2,0,cx+w/2,0,[[0,P.roofL],[0.5,P.roofM],[0.501,P.roofD],[1,P.roofD]]); g.fill(); g.strokeStyle="rgba(255,255,255,.7)"; g.lineWidth=Math.max(1,u*0.03); g.beginPath(); g.moveTo(cx,base-h*1.15); g.lineTo(cx,base); g.moveTo(cx-w*0.3,base-h*0.55); g.lineTo(cx-w*0.12,base); g.stroke();
      g.fillStyle=P.roofE; g.fillRect(cx-w/2-u*0.05,base-u*0.06,w+u*0.1,u*0.12); return; }
    if(C.roof==="spike"){ g.beginPath(); g.moveTo(cx-w/2,base); g.quadraticCurveTo(cx-w*0.1,base-h*0.5,cx,base-h*1.25); g.quadraticCurveTo(cx+w*0.1,base-h*0.5,cx+w/2,base); g.closePath();
      g.fillStyle=m2Grad(g,cx-w/2,0,cx+w/2,0,[[0,P.roofL],[0.5,P.roofM],[1,P.roofD]]); g.fill(); g.save(); g.shadowColor=P.glow; g.shadowBlur=u*0.3; g.strokeStyle=P.roofE; g.lineWidth=u*0.05; g.stroke(); g.restore();
      for(const d of [-1,1]){ g.fillStyle=P.roofD; g.beginPath(); g.moveTo(cx+d*w*0.38,base-h*0.15); g.lineTo(cx+d*w*0.7,base-h*0.55); g.lineTo(cx+d*w*0.3,base-h*0.35); g.closePath(); g.fill(); } return; }
    g.beginPath(); g.moveTo(cx-w/2,base); g.quadraticCurveTo(cx-w*0.18,base-h*0.55,cx,base-h); g.quadraticCurveTo(cx+w*0.18,base-h*0.55,cx+w/2,base); g.closePath();
    g.fillStyle=m2Grad(g,cx-w/2,0,cx+w/2,0,[[0,P.roofL],[0.5,P.roofM],[1,P.roofD]]); g.fill();
    g.strokeStyle="rgba(60,10,5,.28)"; g.lineWidth=Math.max(1,u*0.03); for(let k=1;k<5;k++){ const yy=base-h*k/5.5, ww=w*(1-k/5.5)*0.95; g.beginPath(); g.moveTo(cx-ww/2,yy); g.quadraticCurveTo(cx,yy+u*0.12,cx+ww/2,yy); g.stroke(); }
    g.fillStyle=P.roofE; g.fillRect(cx-w/2-u*0.05,base-u*0.06,w+u*0.1,u*0.12); };
  const win=(cx,cy,w,h)=>{ g.save(); g.shadowColor=P.glow; g.shadowBlur=u*0.35; g.fillStyle=P.winL; g.beginPath(); g.moveTo(cx-w/2,cy+h/2); g.lineTo(cx-w/2,cy-h/2+w/2); g.arc(cx,cy-h/2+w/2,w/2,Math.PI,0); g.lineTo(cx+w/2,cy+h/2); g.closePath(); g.fill(); g.restore();
    g.fillStyle=P.winD; g.fillRect(cx-w/2,cy,w,h/2); };
  const roundTower=(cx,base,r,h,rh)=>{ M2.flags.push([cx,base-h-u*0.3-rh+u*0.05]); g.fillStyle=m2Grad(g,cx-r,0,cx+r,0,[[0,P.wallL],[0.45,P.wallM],[1,P.wallD]]); g.fillRect(cx-r,base-h,r*2,h); g.beginPath(); g.ellipse(cx,base,r,r*0.25,0,0,Math.PI); g.fill();
    g.strokeStyle="rgba(120,85,85,.2)"; g.lineWidth=Math.max(1,u*0.025); for(let yy=base-u*0.3;yy>base-h;yy-=u*0.3){ g.beginPath(); g.ellipse(cx,yy,r,r*0.22,0,0,Math.PI); g.stroke(); }
    g.fillStyle=m2Grad(g,cx-r*1.15,0,cx+r*1.15,0,[[0,P.wallL],[1,P.wallD]]); g.fillRect(cx-r*1.15,base-h-u*0.3,r*2.3,u*0.32); for(let k=0;k<4;k++) g.fillRect(cx-r*1.15+k*r*0.62,base-h-u*0.6,r*0.32,u*0.3);
    roof(cx,base-h-u*0.3,r*2.5,rh); win(cx,base-h*0.55,u*0.26,u*0.5); };
  // hinten: Bergfried
  const kx=x, kw=u*2.1, kTop=top-u*3.15; S(0,kx-kw/2,kTop,kw,u*2.2); merl(kx-kw/2,kTop,kw); roof(kx,kTop-u*0.1,kw*1.25,u*1.55);
  win(kx-u*0.45,kTop+u*0.75,u*0.28,u*0.55); win(kx+u*0.45,kTop+u*0.75,u*0.28,u*0.55);
  // Kristall an der Spitze
  // leuchtende Kugel an der Spitze
  const ob=C.orb||["#fffbe8","#ffc65a","#f07a2a"]; g.save(); g.shadowColor=P.glow; g.shadowBlur=u*0.9; const og=g.createRadialGradient(kx-u*0.06,kTop-u*(C.roof==="crystal"?2.15:2.0),u*0.02,kx,kTop-u*1.95,u*0.24); og.addColorStop(0,ob[0]); og.addColorStop(0.6,ob[1]); og.addColorStop(1,ob[2]); g.fillStyle=og; g.beginPath(); g.arc(kx,kTop-u*1.95,u*0.22,0,7); g.fill(); g.restore();
  // Seitentürme hinten
  roundTower(x-u*2.2,top-u*1.0,u*0.58,u*1.75,u*1.25); roundTower(x+u*2.3,top-u*1.0,u*0.58,u*1.95,u*1.3);
  // Ringmauer vorne mit Tor
  const wx=x-u*3.0, ww=u*6.0, wh=u*1.25; S(0,wx,top-wh,ww,wh); merl(wx,top-wh,ww);
  g.fillStyle="rgba(0,0,0,.2)"; g.fillRect(wx,top-u*0.25,ww,u*0.25);
  const gx=x, gw=u*0.95, gh=u*1.1; g.fillStyle=C.gateBg||"#2e1a12"; g.beginPath(); g.moveTo(gx-gw/2,top); g.lineTo(gx-gw/2,top-gh+gw/2); g.arc(gx,top-gh+gw/2,gw/2,Math.PI,0); g.lineTo(gx+gw/2,top); g.closePath(); g.fill();
  g.save(); g.clip(); g.shadowColor=P.glow; g.shadowBlur=u*0.4; g.strokeStyle=P.bars; g.lineWidth=u*0.07; for(let k=-2;k<=2;k++){ g.beginPath(); g.moveTo(gx+k*gw*0.2,top-gh); g.lineTo(gx+k*gw*0.2,top); g.stroke(); } for(let k=1;k<4;k++){ g.beginPath(); g.moveTo(gx-gw/2,top-gh*k/4); g.lineTo(gx+gw/2,top-gh*k/4); g.stroke(); } g.restore();
  g.strokeStyle=P.wallD; g.lineWidth=u*0.1; g.beginPath(); g.arc(gx,top-gh+gw/2,gw/2+u*0.05,Math.PI,0); g.stroke();
  // Emblem über dem Tor
  g.save(); g.translate(gx,top-gh-u*0.2); g.shadowColor=P.glow; g.shadowBlur=u*0.3;
  if(C.emblem==="snow"){ g.strokeStyle="#f2fcff"; g.lineWidth=u*0.05; g.lineCap="round"; for(let k=0;k<6;k++){ g.rotate(Math.PI/3); g.beginPath(); g.moveTo(0,0); g.lineTo(0,-u*0.28); g.moveTo(0,-u*0.17); g.lineTo(-u*0.08,-u*0.24); g.moveTo(0,-u*0.17); g.lineTo(u*0.08,-u*0.24); g.stroke(); } }
  else if(C.emblem==="flame"){ g.fillStyle="#ffb347"; g.beginPath(); g.moveTo(0,u*0.18); g.bezierCurveTo(-u*0.2,u*0.12,-u*0.18,-u*0.1,-u*0.02,-u*0.32); g.bezierCurveTo(u*0.02,-u*0.14,u*0.22,-u*0.06,u*0.14,u*0.1); g.closePath(); g.fill(); g.fillStyle="#fff0b0"; g.beginPath(); g.ellipse(0,u*0.07,u*0.06,u*0.1,0,0,7); g.fill(); }
  else { g.fillStyle="#ffc65a"; for(let k=0;k<12;k++){ g.rotate(Math.PI/6); g.beginPath(); g.moveTo(-u*0.04,-u*0.16); g.lineTo(0,-u*0.3); g.lineTo(u*0.04,-u*0.16); g.fill(); } g.fillStyle="#fff0c0"; g.beginPath(); g.arc(0,0,u*0.15,0,7); g.fill(); }
  g.restore();
  // Banner
  const bn=C.ban||["#ef6a3a","#8a2414","#ffd27a"]; for(const bx of [wx+u*1.0,wx+ww-u*1.45]){ g.fillStyle=m2Grad(g,bx,0,bx+u*0.45,0,[[0,bn[0]],[1,bn[1]]]); g.beginPath(); g.moveTo(bx,top-wh+u*0.15); g.lineTo(bx+u*0.45,top-wh+u*0.15); g.lineTo(bx+u*0.45,top-u*0.4); g.lineTo(bx+u*0.225,top-u*0.6); g.lineTo(bx,top-u*0.4); g.closePath(); g.fill();
    g.fillStyle=bn[2]; g.beginPath(); g.arc(bx+u*0.225,top-wh+u*0.65,u*0.1,0,7); g.fill(); }
  // vorne: zwei runde Ecktürme
  roundTower(wx,top+u*0.05,u*0.64,u*1.75,u*1.25); roundTower(wx+ww,top+u*0.05,u*0.64,u*1.75,u*1.25); }

// ---------- Aufbau, Kamera, Zeichnen ----------
function m2Unit(){ return SH/10; }
function m2Get(w){ const key=w+"|"+SW+"|"+SH; if(M2.key===key&&M2.cache) return M2.cache; const Wd=M2_WORLDS[w], u=m2Unit();
  M2.flags=[]; M2.lights=[]; const L=Wd.build(u); M2.cache={L,u,Wd,flags:M2.flags,lights:M2.lights,plat:[0,1,2].map(i=>m2Platform(u,i*13+5+Wd.seed,Wd.P))}; M2.key=key; return M2.cache; }
function m2NodeX(Wd,F){ F=clamp(F,0,6); const i=Math.min(5,Math.floor(F)), f=F-i; return Wd.nodes[i][0]+(Wd.nodes[i+1][0]-Wd.nodes[i][0])*f; }
function m2Cam(C){ const view=SW/C.u, x=m2NodeX(C.Wd,M3.camF)-view*0.42; return clamp(x,0,Math.max(0,C.Wd.worldW-view)); }
function m2NodeScreen(k){ const C=M2.cache; if(!C) return {x:-1e9,y:-1e9,R:0,u:0}; const cam=m2Cam(C), [x,y]=C.Wd.nodes[k]; return {x:(x-cam)*C.u,y:y*C.u,R:C.u*1.2,u:C.u}; }
function m2Active(){ return state==="map"&&m2Has(MAP.w); }
// Hüpfen über die Trittsteine: Station → 3 Steine → Station, je ein kurzer Sprung
function m2HopPt(Wd,i,f){ const P=k=>{ if(k<=0) return Wd.nodes[i]; if(k>=4) return Wd.nodes[i+1]; const p=m2SegPt(Wd,i,k/4); return [p[0],p[1]+0.55]; };
  const q=clamp(f,0,1)*4, h=Math.min(3,Math.floor(q)), s=q-h, a=P(h), b=P(h+1), e=s*s*(3-2*s)*0.35+s*0.65;
  return [a[0]+(b[0]-a[0])*e, a[1]+(b[1]-a[1])*s-Math.sin(s*Math.PI)*0.85, s]; }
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
      cx.fillStyle=m2Grad(cx,sx-u*0.6,0,sx+u*0.6,0,[[0,`rgba(${P.beam},0)`],[0.5,`rgba(${P.beam},${a*0.7})`],[1,`rgba(${P.beam},0)`]]); cx.fillRect(sx-u*0.6,0,u*1.2,sy);
      const gl=cx.createRadialGradient(sx,sy,0,sx,sy,u*1.4); gl.addColorStop(0,`rgba(${P.beam},${a})`); gl.addColorStop(1,`rgba(${P.beam},0)`); cx.fillStyle=gl; cx.beginPath(); cx.ellipse(sx,sy,u*1.4,u*0.5,0,0,7); cx.fill(); cx.restore(); } });
  // wehende Fahnen auf der Burg
  for(const [fx0,fy] of C.flags){ const fx=fx0-cam; cx.strokeStyle="#5b4a6a"; cx.lineWidth=u*0.05; cx.beginPath(); cx.moveTo(fx,fy); cx.lineTo(fx,fy-u*0.9); cx.stroke();
    cx.fillStyle=P.flag; cx.beginPath(); cx.moveTo(fx,fy-u*0.9); for(let j=0;j<=6;j++){ const q=j/6; cx.lineTo(fx+q*u*0.6,fy-u*0.9+Math.sin(t*5+q*4+fx0)*u*0.06*q); } for(let j=6;j>=0;j--){ const q=j/6; cx.lineTo(fx+q*u*0.6,fy-u*0.55+Math.sin(t*5+q*4+fx0)*u*0.06*q); } cx.closePath(); cx.fill(); }
  // Lichter der Raumstation
  for(const [lx,ly] of C.lights){ if(((t*2+lx*0.01)%1)<0.5){ cx.fillStyle=P.flag; cx.beginPath(); cx.arc(lx-cam,ly,u*0.08,0,7); cx.fill(); } }
  // Antennen-Licht
  if(Math.sin(t*3)>0.3){ cx.fillStyle="#ff6a6a"; cx.beginPath(); cx.arc((2.6-2.1-0.235)*u-cam,Wd.groundY*u-u*1.935,u*0.07,0,7); cx.fill(); }
  // Beschriftung
  W.ids.forEach((id,k)=>{ const [x,y]=Wd.nodes[k], sx=x*u-cam; if(sx<-u*3||sx>SW+u*3) return; const built=idBuilt(id), un=slotOpen(MAP.w,k)&&!(MAP.reveal&&MAP.reveal.seg===k-1), fort=k===6;
    const fs=u*0.36, ly=fort?y*u+u*0.55:y*u+u*0.95, label=fort?"Fortress":(built?id:"…"); cx.save(); cx.textAlign="center"; cx.textBaseline="middle"; cx.font=font(fs,900);
    const tw=cx.measureText(label).width+fs*1.0; cx.fillStyle="rgba(20,10,35,.72)"; rr(cx,sx-tw/2,ly-fs*0.7,tw,fs*1.4,fs*0.55); cx.fill();
    cx.fillStyle=un?"#fff":"rgba(255,255,255,.55)"; cx.fillText(label,sx,ly+fs*0.04);
    if(!un&&built){ const q=fs*0.55, lx=sx-tw/2-q*1.2; cx.fillStyle="rgba(255,255,255,.9)"; rr(cx,lx-q*0.5,ly-q*0.2,q,q*0.8,q*0.15); cx.fill(); cx.strokeStyle="rgba(255,255,255,.9)"; cx.lineWidth=q*0.16; cx.beginPath(); cx.arc(lx,ly-q*0.22,q*0.32,Math.PI,0); cx.stroke(); }
    if(built){ const nS=lvStarCount(id), st=idStars(id); for(let q=0;q<nS;q++){ const qx=sx+(q-(nS-1)/2)*fs*0.9, qy=ly+fs*1.2; starPath(cx,qx,qy,fs*0.36,fs*0.16); cx.fillStyle=st[q]?"#ff8fda":"rgba(255,255,255,.3)"; cx.fill(); } }
    cx.restore(); });
  // Pluto
  if(worldOpen(MAP.w)){ const tr=MAP.travel; let px,py; let hs=-1; if(tr){ [px,py,hs]=m2HopPt(Wd,tr.seg,clamp(tr.t,0,1)); } else [px,py]=Wd.nodes[MAP.cur];
    if(!tr&&MAP.cur===6) py+=0.05; const k=u*1.35/(1.17*TS), bob=tr?0:Math.sin(t*2)*u*0.03, air=hs>0.08&&hs<0.92, land=hs>=0&&!air, sqy=land?0.86:1, up=tr&&((hs<0.5)===(tr.dir>0));
    cx.save(); cx.translate(px*u-cam,py*u-bob); cx.scale(k,k); drawAstronaut(0,0,{skin:curSkin(),jet:COSM.jet.cur(),face:tr?MAP.face:1,sqx:2-sqy,sqy,walk:0,air,boost:air&&up?0.55+0.25*Math.sin(t*30):0,blink:((t*60)|0)%200<6}); cx.restore(); }
  if(Wd.live) Wd.live(t,u,cam);
  // Vordergrund
  { const [c,f]=C.L.fore; cx.drawImage(c,-Math.round(cam*f),0); }
  // oben abdunkeln, damit die Kopfzeile lesbar bleibt
  cx.fillStyle=m2Grad(cx,0,0,0,SH*0.2,[[0,"rgba(7,5,20,.55)"],[1,"rgba(7,5,20,0)"]]); cx.fillRect(0,0,SW,SH*0.2); }
