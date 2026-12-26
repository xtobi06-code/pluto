// ---------- Sprites (vorgerendert pro Skalierung) ---------------
const SPR={};
// Safari zeichnet Canvas→Canvas langsam (Quelle wird pro Aufruf synchronisiert); fertige Grafiken daher als ImageBitmap (feste GPU-Textur)
const HAS_BMP=typeof createImageBitmap==="function";
function toBmp(obj,key){ const src=obj[key]; if(!HAS_BMP||!(src instanceof HTMLCanvasElement)||!src.width||!src.height) return; createImageBitmap(src).then(b=>{ if(obj[key]===src) obj[key]=b; else if(b.close) b.close(); }).catch(()=>{}); }
function bmpAll(){ for(const k in SPR){ const v=SPR[k]; if(Array.isArray(v)) v.forEach((_,i)=>toBmp(v,i)); else toBmp(SPR,k); } for(const k of ["sky","neb","s1","s2","h1","h2"]) toBmp(BG,k); }
function buildSprites(){ buildGround(); buildObjects(); }
function buildGround(){
  const T=TS, TH=THEMES[BG.theme||"krater"];
  // Boden: Varianten nach Nachbarn (oben frei / links frei / rechts frei)
  for(let m=0;m<8;m++){ // bit0 top, bit1 left, bit2 right
    for(let v=0;v<3;v++){
      const c=mk(T,T), g=c.getContext("2d"); const top=m&1,L=m&2,R=m&4;
      if(top){const grd=g.createLinearGradient(0,0,0,T); grd.addColorStop(0,TH.gBody[0]); grd.addColorStop(1,TH.gBody[1]); g.fillStyle=grd;} else g.fillStyle=TH.gBody[1];
      g.fillRect(0,0,T,T);
      // Krater / Sprenkel
      for(let i=0;i<4;i++){const hx=hash(v*7+i,m+3), hy=hash(i+11,v*5+m);
        const r=T*(0.06+0.09*hash(i,v+m*3)); g.fillStyle="rgba(60,40,38,.35)";
        g.beginPath();g.arc(hx*T,(top?0.35:0)*T+hy*T*(top?0.65:1),r,0,7);g.fill();
        g.fillStyle="rgba(255,230,210,.10)";g.beginPath();g.arc(hx*T-r*0.25,(top?0.35:0)*T+hy*T*(top?0.65:1)-r*0.25,r*0.55,0,7);g.fill();}
      if(top){ // eisige Kruste
        g.save(); g.beginPath(); g.moveTo(0,0); g.lineTo(T,0); g.lineTo(T,T*0.30);
        for(let k=6;k>=0;k--){g.lineTo(k*T/6, T*(0.30+0.07*Math.sin(k*2.1+v*1.7)));}
        g.closePath(); const ig=g.createLinearGradient(0,0,0,T*0.36); ig.addColorStop(0,TH.gCrust[0]); ig.addColorStop(1,TH.gCrust[1]);
        g.fillStyle=ig; g.fill(); g.restore();
        g.fillStyle=TH.gEdge; g.fillRect(0,0,T,Math.max(1,T*0.05));
      }
      if(L){g.fillStyle="rgba(0,0,0,.18)";g.fillRect(0,0,T*0.08,T);}
      if(R){g.fillStyle="rgba(0,0,0,.25)";g.fillRect(T*0.92,0,T*0.08,T);}
      // abgerundete Ecken
      if(top&&(L||R)){ g.globalCompositeOperation="destination-out"; const r=T*0.28;
        if(L){g.beginPath();g.moveTo(0,0);g.lineTo(r,0);g.arcTo(0,0,0,r,r);g.closePath();g.fill();}
        if(R){g.beginPath();g.moveTo(T,0);g.lineTo(T-r,0);g.arcTo(T,0,T,r,r);g.closePath();g.fill();}
        g.globalCompositeOperation="source-over";}
      SPR["g"+m+"_"+v]=c;
    }
  }
}
function buildObjects(){
  const T=TS;
  // Metallblock
  const blk=(col1,col2,edge,fn)=>{const c=mk(T,T),g=c.getContext("2d");const p=T*0.04;
    const gr=g.createLinearGradient(0,0,0,T);gr.addColorStop(0,col1);gr.addColorStop(1,col2);
    rr(g,p,p,T-2*p,T-2*p,T*0.14);g.fillStyle=gr;g.fill();g.lineWidth=Math.max(1,T*0.05);g.strokeStyle=edge;g.stroke();
    if(fn)fn(g);return c;};
  const rivets=g=>{g.fillStyle="rgba(255,255,255,.55)";[[.2,.2],[.8,.2],[.2,.8],[.8,.8]].forEach(([a,b])=>{g.beginPath();g.arc(a*T,b*T,T*0.045,0,7);g.fill();});
    g.strokeStyle="rgba(0,0,0,.2)";g.lineWidth=Math.max(1,T*0.04);g.beginPath();g.moveTo(T*.3,T*.5);g.lineTo(T*.7,T*.5);g.stroke();};
  { const bc=(THEMES[BG.theme]&&THEMES[BG.theme].blk)||["#8ea0c8","#56638d","#2d3456"]; SPR.B=blk(bc[0],bc[1],bc[2],rivets); }
  SPR.E=blk("#5d607a","#3d3f55","#26283a",rivets);
  SPR.Q=blk("#ffd45a","#ff9a2e","#9a4a12",g=>{g.fillStyle="#fff7d6";g.font=`900 ${Math.round(T*0.62)}px Pluto,system-ui`;
    g.textAlign="center";g.textBaseline="middle";g.fillStyle="rgba(120,50,0,.45)";g.fillText("?",T*0.53,T*0.56);g.fillStyle="#fff7d6";g.fillText("?",T*0.5,T*0.52);});
  // Schwebeplattform
  { const c=mk(T,T*0.5),g=c.getContext("2d");const h=T*0.32;
    const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,"#c9d3ff");gr.addColorStop(1,"#6a74b8");
    g.fillStyle=gr;rr(g,0,0,T,h,T*0.08);g.fill();g.fillStyle="rgba(255,255,255,.8)";g.fillRect(T*0.06,T*0.04,T*0.88,T*0.04);
    g.fillStyle="#2b2f5c";g.fillRect(T*0.15,h*0.55,T*0.7,h*0.18);
    const gl=g.createRadialGradient(T/2,h,0,T/2,h,T*0.45);gl.addColorStop(0,"rgba(120,220,255,.7)");gl.addColorStop(1,"rgba(120,220,255,0)");
    g.fillStyle=gl;g.fillRect(0,h,T,T*0.5-h); SPR.plat=c; }
  // Stacheln (Eiskristalle)
  { const c=mk(T,T),g=c.getContext("2d");
    for(let i=0;i<3;i++){const x0=i*T/3, w=T/3; const gr=g.createLinearGradient(x0,T*0.3,x0+w,T);
      gr.addColorStop(0,"#e6fbff");gr.addColorStop(1,"#4fb7e6");g.fillStyle=gr;
      g.beginPath();g.moveTo(x0+w*0.05,T);g.lineTo(x0+w/2,T*0.32);g.lineTo(x0+w*0.95,T);g.closePath();g.fill();
      g.fillStyle="rgba(255,255,255,.7)";g.beginPath();g.moveTo(x0+w*0.42,T*0.9);g.lineTo(x0+w/2,T*0.4);g.lineTo(x0+w*0.52,T*0.9);g.fill();}
    SPR.spike=c; }
  { const c=mk(T,T),g=c.getContext("2d"); g.fillStyle="#3d4356"; g.fillRect(0,0,T,T*0.14); g.fillStyle="rgba(255,255,255,.35)"; g.fillRect(0,T*0.02,T,T*0.03);
    for(let i=0;i<3;i++){ const x0=i*T/3, w=T/3; const gr=g.createLinearGradient(0,T*0.1,0,T*0.75); gr.addColorStop(0,"#d9e2f2"); gr.addColorStop(0.6,"#ff8a5a"); gr.addColorStop(1,"#ff3d55");
      g.fillStyle=gr; g.beginPath(); g.moveTo(x0+w*0.05,T*0.12); g.lineTo(x0+w/2,T*0.72); g.lineTo(x0+w*0.95,T*0.12); g.closePath(); g.fill();
      g.strokeStyle="rgba(90,10,20,.6)"; g.lineWidth=Math.max(1,T*0.025); g.stroke(); }
    SPR.spikeDown=c; }
  { const c=mk(T,T),g=c.getContext("2d"); const gr=g.createLinearGradient(0,0,T,T); gr.addColorStop(0,"#f2fcff"); gr.addColorStop(0.5,"#a9e2fb"); gr.addColorStop(1,"#5cb4e4");
    rr(g,T*0.02,T*0.02,T*0.96,T*0.96,T*0.12); g.fillStyle=gr; g.fill(); g.lineWidth=Math.max(1,T*0.04); g.strokeStyle="#3d8fc4"; g.stroke();
    g.strokeStyle="rgba(255,255,255,.85)"; g.lineWidth=T*0.06; g.lineCap="round"; g.beginPath(); g.moveTo(T*0.2,T*0.3); g.lineTo(T*0.45,T*0.18); g.moveTo(T*0.25,T*0.55); g.lineTo(T*0.6,T*0.36); g.stroke();
    g.fillStyle="rgba(255,255,255,.5)"; g.fillRect(T*0.1,T*0.06,T*0.8,T*0.05); SPR.I=c; }
  // Münze (Stern-Münze), 8 Rotationsframes
  SPR.coin=[]; for(let f=0;f<8;f++){const c=mk(T,T),g=c.getContext("2d");const sx=Math.max(0.12,Math.abs(Math.cos(f/8*Math.PI)));
    g.translate(T/2,T/2);g.scale(sx,1);g.beginPath();g.arc(0,0,T*0.3,0,7);
    const gr=g.createLinearGradient(0,-T*.3,0,T*.3);gr.addColorStop(0,"#fff2a8");gr.addColorStop(1,"#f2a51a");g.fillStyle=gr;g.fill();
    g.lineWidth=T*0.05;g.strokeStyle="#b86b06";g.stroke();starPath(g,0,0,T*0.17,T*0.075);g.fillStyle="#fffbe2";g.fill();SPR.coin.push(c);}
  // großer Stern
  { const c=mk(T*1.6,T*1.6),g=c.getContext("2d");const m=T*0.8;
    const gl=g.createRadialGradient(m,m,0,m,m,m);gl.addColorStop(0,"rgba(255,180,240,.75)");gl.addColorStop(1,"rgba(255,180,240,0)");
    g.fillStyle=gl;g.fillRect(0,0,T*1.6,T*1.6);starPath(g,m,m,T*0.46,T*0.2);
    const gr=g.createLinearGradient(0,m-T*.46,0,m+T*.46);gr.addColorStop(0,"#fff");gr.addColorStop(1,"#ff7ad1");g.fillStyle=gr;g.fill();
    g.lineWidth=T*0.05;g.strokeStyle="#b02f86";g.lineJoin="round";g.stroke();
    g.fillStyle="#3a1240";g.beginPath();g.ellipse(m-T*.09,m,T*.035,T*.06,0,0,7);g.ellipse(m+T*.09,m,T*.035,T*.06,0,0,7);g.fill(); SPR.star=c; }
}

// ---------- Hintergrund (Parallax) ------------------------------
const THEMES={
  krater:{name:"Crater",sky:["#07071c","#1b1145","#3a1f62"],h1:["#4b2f7a","#2a1a4e","#7b5bb0"],h2:["#3a2560","#1c1238","#6a4c98"],neb:["rgba(255,90,200,.10)","rgba(90,140,255,.12)","rgba(160,90,255,.10)"],
    hills:"round",back:"earth",gBody:["#a3836f","#86665a"],gCrust:["#f2d6a8","#c99a6a"],gEdge:"rgba(255,226,170,.9)"},
  eis:{name:"Ice",sky:["#01060f","#0a2140","#2a6a8f"],h1:["#3b7cab","#173a5a","#bfe8ff"],h2:["#27597f","#0c2238","#8cc6e8"],neb:["rgba(80,255,200,.13)","rgba(120,160,255,.12)","rgba(90,220,255,.10)"],
    hills:"peaks",back:"comet",gBody:["#7d9fc0","#5f80a3"],gCrust:["#ffffff","#a9dcff"],gEdge:"rgba(220,245,255,.95)",aurora:true,snow:true},
  nebel:{name:"Nebula",sky:["#0a0418","#2a0f3d","#62215f"],h1:["#3a1f55","#1a0d2c","#c07ad8"],h2:["#2a1440","#12081e","#9a58c0"],neb:["rgba(255,80,200,.17)","rgba(120,90,255,.15)","rgba(255,150,120,.11)"],
    hills:"round",back:"asteroids",gBody:["#706583","#544a69"],gCrust:["#f8dcff","#c995e6"],gEdge:"rgba(255,235,255,.95)"},
  hoehle:{name:"Cave",sky:["#030204","#110b12","#21161e"],h1:["#2a1f24","#120c10","#5a4048"],h2:["#3a2a2a","#160f10","#8a6a5a"],neb:["rgba(120,220,255,.06)","rgba(255,160,90,.05)","rgba(160,120,255,.05)"],
    hills:"cave",back:"none",gBody:["#8a6e60","#6a5248"],gCrust:["#c8b6a6","#9a8274"],gEdge:"rgba(230,215,200,.9)"},
  festung:{name:"Fortress",sky:["#04050a","#11141f","#232838"],h1:["#2a2f40","#141722","#5a6380"],h2:["#1d2130","#0b0d14","#3d4560"],neb:["rgba(255,60,80,.07)","rgba(90,120,255,.06)","rgba(255,200,80,.04)"],
    hills:"blocks",back:"none",gBody:["#6b7286","#4d5366"],gCrust:["#d0d7ea","#8d97b3"],gEdge:"rgba(255,206,84,.95)"},
  glut:{name:"Ember",sky:["#0c0204","#3d0c12","#8a2a1a"],h1:["#5e1f1c","#2a0a0a","#ff7a3d"],h2:["#3e1412","#1a0606","#c2412d"],neb:["rgba(255,140,60,.14)","rgba(255,70,90,.10)","rgba(255,200,90,.08)"],
    hills:"volcano",back:"magma",gBody:["#5a3a36","#43292a"],gCrust:["#ffb15c","#d9452b"],gEdge:"rgba(255,225,150,.95)",embers:true},
  /* eigene Festungs-Optik je Welt */
  sonnenburg:{name:"Sun Castle",fort:true,sky:["#140804","#4a1c0c","#b0522a"],h1:["#6a3a22","#3a1c10","#e0a060"],h2:["#4a2818","#24100a","#c07840"],neb:["rgba(255,180,80,.14)","rgba(255,120,60,.10)","rgba(255,220,120,.08)"],
    hills:"blocks",back:"sun",gBody:["#c8925a","#9a6a3a"],gCrust:["#f4d49a","#d8a868"],gEdge:"rgba(255,230,170,.95)",blk:["#f0c88a","#b8844a","#6a3e1a"]},
  eispalast:{name:"Ice Palace",fort:true,sky:["#020812","#0c2848","#3a7aa8"],h1:["#3a6a98","#183858","#cfeeff"],h2:["#2a5078","#0c2034","#9ad0f0"],neb:["rgba(120,255,230,.12)","rgba(140,180,255,.12)","rgba(200,240,255,.08)"],
    hills:"blocks",back:"comet",gBody:["#8aaed0","#6a8eb0"],gCrust:["#ffffff","#bfe8ff"],gEdge:"rgba(230,248,255,.95)",aurora:true,snow:true,blk:["#e4f6ff","#8cc4ea","#3a6e9a"]},
  vulkanfeste:{name:"Magma Forge",fort:true,sky:["#0a0204","#2a0808","#6a1a10"],h1:["#3a1612","#1a0606","#c84a2a"],h2:["#2a0e0c","#120404","#8a2a1a"],neb:["rgba(255,120,50,.16)","rgba(255,60,60,.10)","rgba(255,180,80,.08)"],
    hills:"volcano",back:"magma",gBody:["#4a2e2a","#341e1c"],gCrust:["#ff9a4a","#c8381e"],gEdge:"rgba(255,200,120,.95)",embers:true,blk:["#5a3e38","#2e1a18","#ff6a2a"]},
  sternenstation:{name:"Star Station",fort:true,sky:["#04030c","#140c2a","#2c1a50"],h1:["#2a2048","#120c24","#8a6ad8"],h2:["#1e1638","#0a0618","#5a46a0"],neb:["rgba(255,90,220,.12)","rgba(90,200,255,.12)","rgba(160,120,255,.10)"],
    hills:"blocks",back:"asteroids",gBody:["#5a5478","#3e3a58"],gCrust:["#d8d0ff","#9a8ad8"],gEdge:"rgba(150,230,255,.95)",blk:["#b8b0e0","#6a60a0","#2a2050"]},
};
const BG={theme:null};
function ensureBG(t){ t=THEMES[t]?t:"krater"; if(BG.theme!==t){ const ob=(THEMES[BG.theme]||{}).blk, nb=THEMES[t].blk; BG.theme=t; const old=bgAll(); buildBackground(); buildGround(); if(ob!==nb) buildObjects(); const cur=bgAll(); bmpAll(); bgFree(old,cur); } }
/* große Hintergrundbilder sofort freigeben statt auf den Aufräumer zu warten: iPhones haben wenig Grafikspeicher und ruckeln sonst */
const BG_K=["sky","neb","s1","s2","h0","h1","h2"];
/* alles, was gerade an Bildern in Gebrauch ist: Kulisse, Himmelskörper, Boden und Blöcke */
function bgAll(){ return [...BG_K.map(k=>BG[k]),BG.body&&BG.body.c,...Object.values(SPR).flat()]; }
function bgFree(old,cur){ const drop=v=>{ if(!v||bgAll().includes(v)) return; if(v.close) v.close(); else if(v instanceof HTMLCanvasElement) v.width=v.height=0; }; setTimeout(()=>old.forEach(drop),700); setTimeout(()=>cur.forEach(drop),2600); }
function buildBackground(){
  const w=Math.ceil(SW*1.5), h=SH, TH=THEMES[BG.theme||"krater"];
  // Sky
  const sky=mk(4,h),g=sky.getContext("2d");const gr=g.createLinearGradient(0,0,0,h);
  gr.addColorStop(0,TH.sky[0]);gr.addColorStop(0.55,TH.sky[1]);gr.addColorStop(1,TH.sky[2]);g.fillStyle=gr;g.fillRect(0,0,4,h);BG.sky=sky;
  // Sternfelder
  const stars=(n,maxR,seed)=>{const c=mk(w,h),g=c.getContext("2d");
    for(let i=0;i<n;i++){const x=hash(i,seed)*w,y=hash(seed,i*3+1)*h*0.85,r=(0.4+hash(i*7,seed)*maxR)*DPR;
      g.fillStyle=`rgba(${220+hash(i,2)*35|0},${215+hash(i,5)*40|0},255,${0.35+hash(seed,i)*0.65})`;for(const d of [-w,0,w]){g.beginPath();g.arc(x+d,y,r,0,7);g.fill();}}
    return c;};
  BG.s1=stars(Math.round(w*h/9000),0.9,11); BG.s2=stars(Math.round(w*h/26000),1.6,29);
  // Nebel
  const neb=mk(w,h),ng=neb.getContext("2d");
  [[.2,.25,TH.neb[0]],[.55,.18,TH.neb[1]],[.85,.35,TH.neb[2]]].forEach(([x,y,col],i)=>{
    const R=h*(0.45+i*0.08);for(const d of [-w,0,w]){const rg=ng.createRadialGradient(x*w+d,y*h,0,x*w+d,y*h,R);rg.addColorStop(0,col);rg.addColorStop(1,"rgba(0,0,0,0)");ng.fillStyle=rg;ng.fillRect(0,0,w,h);}});
  if(TH.aurora){ for(let k=0;k<3;k++){ ng.beginPath(); for(let j=0;j<=240;j++){ const x=j/240*w, y=h*(0.16+k*0.07)+Math.sin(x/w*Math.PI*2*(2+k)+k)*h*0.05; j?ng.lineTo(x,y):ng.moveTo(x,y); }
      ng.lineWidth=h*(0.05-k*0.01); ng.strokeStyle=["rgba(90,255,190,.16)","rgba(90,220,255,.13)","rgba(170,120,255,.10)"][k]; ng.stroke(); } }
  BG.neb=neb;
  // Berge (kachelbar über Sinus mit ganzzahligen Perioden)
  const hills=(base,amp,cols,k,seed)=>{const c=mk(w,h),g=c.getContext("2d");g.beginPath();g.moveTo(0,h);
    if(TH.hills==="blocks"){ const ws=[]; let sum=0; for(let i=0;sum<w;i++){ const bw=h*(0.06+hash(i,seed)*0.1); ws.push(bw); sum+=bw; } const sc=w/sum; let x=0; ws.forEach((bw,i)=>{ const bh=h*amp*(1+hash(seed,i)*3.2); g.lineTo(x,h*base-bh); x+=bw*sc; g.lineTo(i===ws.length-1?w:x,h*base-bh); }); }
    else if(TH.hills==="cave"&&base<0.7){ g.moveTo(0,0); { const ws=[]; let sum=0; for(let i=0;sum<w;i++){ const sw2=h*(0.04+hash(i,seed)*0.07); ws.push(sw2); sum+=sw2; } const sc=w/sum; let x=0; ws.forEach((sw2,i)=>{ sw2*=sc; const dep=h*(0.08+hash(seed,i)*0.28); g.lineTo(x,0); g.lineTo(x+sw2/2,dep); g.lineTo(x+sw2,0); x+=sw2; }); } g.lineTo(w,0); }
    else if(TH.hills==="peaks"){ const N=k*8; for(let i=0;i<=N;i++){ const x=i/N*w, hh=hash(i%N,seed*13), y=h*base-(i%2? -0.4 : 0.6+hh*1.4)*amp*h; g.lineTo(x,y); } }
    else for(let j=0,J=Math.ceil(w/4);j<=J;j++){const x=j/J*w;let y=0;for(let i=1;i<=3;i++){y+=Math.sin(x/w*Math.PI*2*(k*i)+seed*i)/(i*1.3);} g.lineTo(x,h*base-y*amp*h);}
    if(!(TH.hills==="cave"&&base<0.7)) g.lineTo(w,h); g.closePath();const gg=g.createLinearGradient(0,h*(base-amp*1.5),0,h);gg.addColorStop(0,cols[0]);gg.addColorStop(1,cols[1]);g.fillStyle=gg;g.fill();
    // Krater-Lichtkante
    g.save();g.clip();g.globalAlpha=0.25;for(let i=0;i<k*6;i++){const xx=hash(i,seed*9)*w,yy=h*(base+0.05+hash(seed,i)*0.3);
      g.fillStyle=cols[2];for(const d of [-w,0,w]){g.beginPath();g.ellipse(xx+d,yy,h*0.05,h*0.016,0,0,7);g.fill();}}g.restore();
    if(TH.hills==="volcano"){ for(let i=0;i<k;i++){ const vx=(i+0.3+hash(i,seed)*0.4)/k*w, vh=h*amp*(2.2+hash(seed,i)), vb=h*base+amp*h*0.6, tw=h*0.05, bw=h*0.22;
        g.beginPath(); g.moveTo(vx-bw,vb); g.lineTo(vx-tw,vb-vh); g.lineTo(vx+tw,vb-vh); g.lineTo(vx+bw,vb); g.closePath(); const vg=g.createLinearGradient(0,vb-vh,0,vb); vg.addColorStop(0,cols[0]); vg.addColorStop(1,cols[1]); g.fillStyle=vg; g.fill();
        const cg=g.createRadialGradient(vx,vb-vh,0,vx,vb-vh,h*0.12); cg.addColorStop(0,"rgba(255,170,70,.9)"); cg.addColorStop(1,"rgba(255,90,40,0)"); g.fillStyle=cg; g.fillRect(vx-h*0.12,vb-vh-h*0.12,h*0.24,h*0.24);
        g.strokeStyle="rgba(255,140,60,.7)"; g.lineWidth=h*0.006; g.beginPath(); g.moveTo(vx-tw*0.3,vb-vh); g.quadraticCurveTo(vx-tw,vb-vh*0.5,vx-bw*0.4,vb-vh*0.15); g.stroke(); } }
    return c;};
  BG.h1=hills(0.66,0.07,TH.h1,2,1.3);
  BG.h2=hills(0.80,0.06,TH.h2,3,4.1);
}
let bgT=0;
function drawPlanet(x,y,R,noShade){ // Kraterplanet
  const g=cx;g.save();const gr=g.createRadialGradient(x-R*.35,y-R*.35,R*.1,x,y,R);gr.addColorStop(0,"#f3d9c1");gr.addColorStop(1,"#a5715c");
  g.fillStyle=gr;g.beginPath();g.arc(x,y,R,0,7);g.fill();g.clip();
  [[-.5,-.2,.18],[-.2,-.55,.1],[.55,-.3,.08],[.2,.3,.22],[-.35,.45,.11],[.6,.35,.07]].forEach(([a,b,r])=>{ g.fillStyle="rgba(90,50,40,.25)"; g.beginPath();g.arc(x+a*R,y+b*R,r*R,0,7);g.fill();
    g.strokeStyle="rgba(255,240,225,.28)"; g.lineWidth=r*R*0.18; g.beginPath(); g.arc(x+a*R,y+b*R,r*R,Math.PI*0.6,Math.PI*1.6); g.stroke(); });
  if(!noShade){const sh=g.createRadialGradient(x+R*.6,y+R*.6,R*.2,x+R*.3,y+R*.3,R*1.4);sh.addColorStop(0,"rgba(10,5,30,.55)");sh.addColorStop(.6,"rgba(10,5,30,0)");g.fillStyle=sh;g.fillRect(x-R,y-R,2*R,2*R);}
  g.restore();
}
function drawBG(camX){
  cx.drawImage(BG.sky,0,0,SW,SH);
  const layer=(img,f,oy=0)=>{const w=img.width;let o=-((camX*TS*f)%w);if(o>0)o-=w;for(let x=o;x<SW;x+=w)cx.drawImage(img,Math.round(x),oy);};
  layer(BG.neb,0.02); layer(BG.s1,0.04);
  // Charon & Ringplanet in der Ferne
  const px=SW*0.78-camX*TS*0.03;
  const bx=((px%(SW*1.6))+SW*1.6)%(SW*1.6)-SW*0.2, TH=THEMES[BG.theme||"krater"], tt=performance.now()/1000;
  if(TH.back==="ringed") drawRinged(bx, SH*0.22, SH*0.07);
  else if(TH.back==="neptune") drawNeptune(bx, SH*0.24, SH*0.13);
  else if(TH.back==="sun") drawSun(bx, SH*0.34, SH*0.24);
  else if(TH.back==="asteroids") drawAsteroids(camX,tt);
  else if(TH.back==="pluto") drawPlutoHome(bx, SH*0.24, SH*0.11);
  else if(TH.back==="earth") drawEarth(bx, SH*0.22, SH*0.075);
  else if(TH.back==="comet") drawComet(bx, SH*0.2, SH*0.035);
  else if(TH.back==="magma") drawMagmaPlanet(bx, SH*0.26, SH*0.12);
  else if(TH.back==="moons") drawJoviMoons(bx, SH*0.24, SH*0.05);
  else if(TH.back==="saturn") drawSaturnClose(bx, SH*0.3, SH*0.2);
  if(TH.embers||TH.snow){ cx.save(); for(let i=0;i<40;i++){ const sp=0.03+hash(i,3)*0.05, ph=hash(i,7);
      let x=((hash(i,1)*SW*1.3 - camX*TS*(0.1+sp) + Math.sin(tt*0.7+i)*SH*0.03)%(SW*1.3)+SW*1.3)%(SW*1.3)-SW*0.15;
      let fy=((ph+tt*sp*(TH.embers?-1.2:0.8))%1+1)%1, y=fy*SH, r=(1+hash(i,9)*2.2)*DPR;
      cx.globalAlpha=TH.embers?(0.25+0.55*fy):0.5+0.4*hash(i,4); cx.fillStyle=TH.embers?(i%3?"#ffb347":"#ff6a3d"):"#ffffff";
      cx.beginPath(); cx.arc(x,y,r,0,7); cx.fill(); } cx.restore(); }
  layer(BG.s2,0.08);
  layer(BG.h1,0.18); layer(BG.h2,0.32);
}
function drawAsteroids(camX,t){ const g=cx;
  for(let i=0;i<9;i++){ const f=0.04+hash(i,2)*0.1, R=SH*(0.025+hash(i,5)*0.06), span=SW*1.6;
    const x=((hash(i,1)*span - camX*TS*f + t*SH*0.01*(1+i%3))%span+span)%span-SW*0.3, y=SH*(0.08+hash(i,9)*0.5)+Math.sin(t*0.4+i)*SH*0.01;
    g.save(); g.translate(x,y); g.rotate(t*0.1*(i%2?1:-1)+i); g.globalAlpha=0.55+f*3;
    g.beginPath(); for(let k=0;k<9;k++){ const a=k/9*Math.PI*2, r=R*(0.75+0.35*hash(i*9+k,3)); k?g.lineTo(Math.cos(a)*r,Math.sin(a)*r):g.moveTo(Math.cos(a)*r,Math.sin(a)*r); } g.closePath();
    const gr=g.createLinearGradient(-R,-R,R,R); gr.addColorStop(0,"#b8a2cf"); gr.addColorStop(1,"#4a3a63"); g.fillStyle=gr; g.fill();
    g.fillStyle="rgba(40,25,60,.45)"; g.beginPath(); g.arc(R*0.25,-R*0.1,R*0.22,0,7); g.arc(-R*0.3,R*0.3,R*0.14,0,7); g.fill(); g.restore(); } }
function drawNeptune(x,y,R){ const g=cx; g.save();
  const gl=g.createRadialGradient(x,y,R*0.8,x,y,R*1.6); gl.addColorStop(0,"rgba(120,200,255,.25)"); gl.addColorStop(1,"rgba(120,200,255,0)"); g.fillStyle=gl; g.fillRect(x-R*2,y-R*2,R*4,R*4);
  const gr=g.createRadialGradient(x-R*.4,y-R*.4,R*.1,x,y,R); gr.addColorStop(0,"#bfeaff"); gr.addColorStop(0.5,"#4f9be0"); gr.addColorStop(1,"#1c3f8f");
  g.fillStyle=gr; g.beginPath(); g.arc(x,y,R,0,7); g.fill(); g.clip();
  g.fillStyle="rgba(255,255,255,.18)"; [-.45,-.1,.3,.55].forEach((b,i)=>{ g.beginPath(); g.ellipse(x,y+b*R,R*1.1,R*(0.05+0.03*i),0,0,7); g.fill(); });
  g.fillStyle="rgba(20,40,110,.45)"; g.beginPath(); g.ellipse(x+R*.25,y+R*.1,R*.18,R*.09,0,0,7); g.fill();
  const sh=g.createRadialGradient(x+R*.7,y+R*.6,R*.2,x+R*.4,y+R*.3,R*1.4); sh.addColorStop(0,"rgba(0,5,25,.6)"); sh.addColorStop(.6,"rgba(0,5,25,0)"); g.fillStyle=sh; g.fillRect(x-R,y-R,2*R,2*R);
  g.restore(); }
function drawSun(x,y,R){ const g=cx; g.save(); const t=performance.now()/1000, p=1+0.03*Math.sin(t*1.3);
  const gl=g.createRadialGradient(x,y,R*0.6,x,y,R*2.4*p); gl.addColorStop(0,"rgba(255,140,60,.55)"); gl.addColorStop(0.4,"rgba(255,80,40,.18)"); gl.addColorStop(1,"rgba(255,60,30,0)");
  g.fillStyle=gl; g.fillRect(x-R*2.6,y-R*2.6,R*5.2,R*5.2);
  const gr=g.createRadialGradient(x-R*.3,y-R*.3,R*.1,x,y,R); gr.addColorStop(0,"#fff4c8"); gr.addColorStop(0.45,"#ffb04a"); gr.addColorStop(1,"#e0442a");
  g.fillStyle=gr; g.beginPath(); g.arc(x,y,R,0,7); g.fill(); g.clip();
  g.fillStyle="rgba(180,40,20,.25)"; for(let i=0;i<7;i++){ g.beginPath(); g.arc(x+(hash(i,2)-.5)*R*1.6,y+(hash(i,5)-.5)*R*1.6,R*(0.08+hash(i,8)*0.12),0,7); g.fill(); }
  g.restore(); }
function drawRinged(x,y,R){const g=cx;g.save();
  g.strokeStyle="rgba(255,210,150,.55)";g.lineWidth=R*0.18;g.beginPath();g.ellipse(x,y,R*1.9,R*0.45,-0.3,Math.PI,2*Math.PI);g.stroke();
  const gr=g.createRadialGradient(x-R*.4,y-R*.4,R*.1,x,y,R);gr.addColorStop(0,"#ffd9a0");gr.addColorStop(1,"#c0603e");g.fillStyle=gr;g.beginPath();g.arc(x,y,R,0,7);g.fill();
  g.fillStyle="rgba(120,40,30,.25)";g.fillRect(x-R,y-R*.25,R*2,R*.18);g.fillRect(x-R,y+R*.15,R*2,R*.12);
  g.beginPath();g.ellipse(x,y,R*1.9,R*0.45,-0.3,0,Math.PI);g.stroke();g.restore();}
// ---- weitere Hintergrund-Himmelskörper (je Welt eigener) ----
function bgShade(g,x,y,R){ const sh=g.createRadialGradient(x+R*.7,y+R*.6,R*.2,x+R*.4,y+R*.3,R*1.4); sh.addColorStop(0,"rgba(0,3,15,.65)"); sh.addColorStop(.6,"rgba(0,3,15,0)"); g.fillStyle=sh; g.fillRect(x-R,y-R,2*R,2*R); }
function drawEarth(x,y,R){ const g=cx; g.save();
  const gl=g.createRadialGradient(x,y,R*0.9,x,y,R*1.45); gl.addColorStop(0,"rgba(120,190,255,.35)"); gl.addColorStop(1,"rgba(120,190,255,0)"); g.fillStyle=gl; g.fillRect(x-R*2,y-R*2,R*4,R*4);
  const gr=g.createRadialGradient(x-R*.4,y-R*.4,R*.1,x,y,R); gr.addColorStop(0,"#8fd0ff"); gr.addColorStop(1,"#1f5fb8"); g.fillStyle=gr; g.beginPath(); g.arc(x,y,R,0,7); g.fill(); g.clip();
  g.fillStyle="#4fae5a"; for(const [dx,dy,rx,ry,a] of [[-.35,-.2,.38,.28,.4],[.3,.25,.3,.42,-.3],[.45,-.45,.2,.14,0]]){ g.beginPath(); g.ellipse(x+dx*R,y+dy*R,rx*R,ry*R,a,0,7); g.fill(); }
  g.fillStyle="rgba(255,255,255,.75)"; for(const [dx,dy,rx] of [[-.1,-.55,.45],[.2,.05,.35],[-.45,.45,.3]]){ g.beginPath(); g.ellipse(x+dx*R,y+dy*R,rx*R,R*.07,-.2,0,7); g.fill(); }
  bgShade(g,x,y,R); g.restore(); }
function drawComet(x,y,R){ const g=cx; g.save(); const t=performance.now()/1000;
  g.translate(x,y); g.rotate(0.45);
  for(const [w,c] of [[1,"rgba(170,230,255,.22)"],[0.55,"rgba(220,245,255,.35)"]]){ const gr=g.createLinearGradient(0,0,R*9,0); gr.addColorStop(0,c); gr.addColorStop(1,"rgba(170,230,255,0)");
    g.fillStyle=gr; g.beginPath(); g.moveTo(0,-R*0.5*w); g.quadraticCurveTo(R*4,-R*1.3*w,R*9,-R*1.6*w+Math.sin(t*0.6)*R*0.2); g.lineTo(R*9,R*1.0*w); g.quadraticCurveTo(R*4,R*0.9*w,0,R*0.5*w); g.closePath(); g.fill(); }
  const gl=g.createRadialGradient(0,0,0,0,0,R*1.6); gl.addColorStop(0,"rgba(255,255,255,.95)"); gl.addColorStop(0.35,"rgba(190,240,255,.6)"); gl.addColorStop(1,"rgba(150,220,255,0)"); g.fillStyle=gl; g.beginPath(); g.arc(0,0,R*1.6,0,7); g.fill();
  g.restore(); }
function drawMagmaPlanet(x,y,R){ const g=cx; g.save(); const t=performance.now()/1000;
  const gl=g.createRadialGradient(x,y,R*0.85,x,y,R*1.6); gl.addColorStop(0,`rgba(255,90,30,${0.3+0.06*Math.sin(t*1.5)})`); gl.addColorStop(1,"rgba(255,60,20,0)"); g.fillStyle=gl; g.fillRect(x-R*2,y-R*2,R*4,R*4);
  const gr=g.createRadialGradient(x-R*.4,y-R*.4,R*.1,x,y,R); gr.addColorStop(0,"#6a3a30"); gr.addColorStop(1,"#1e0c0c"); g.fillStyle=gr; g.beginPath(); g.arc(x,y,R,0,7); g.fill(); g.clip();
  g.strokeStyle=`rgba(255,${140+Math.round(40*Math.sin(t*2))},50,.9)`; g.lineWidth=R*0.05; g.lineCap="round";
  for(let i=0;i<6;i++){ let px=x+(hash(i,1)-.5)*R*1.4, py=y+(hash(i,2)-.5)*R*1.4; g.beginPath(); g.moveTo(px,py); for(let k=0;k<4;k++){ px+=(hash(i,k+3)-.5)*R*0.7; py+=(hash(i,k+9)-.5)*R*0.7; g.lineTo(px,py); } g.stroke(); }
  bgShade(g,x,y,R); g.restore(); }
function drawJoviMoons(x,y,R){ const g=cx; g.save();
  const moon=(mx,my,r,c1,c2,spots)=>{ const gr=g.createRadialGradient(mx-r*.4,my-r*.4,r*.1,mx,my,r); gr.addColorStop(0,c1); gr.addColorStop(1,c2); g.fillStyle=gr; g.beginPath(); g.arc(mx,my,r,0,7); g.fill();
    g.save(); g.clip(); g.fillStyle=spots; for(let i=0;i<5;i++){ g.beginPath(); g.arc(mx+(hash(i,r|0)-.5)*r*1.4,my+(hash(i,7)-.5)*r*1.4,r*(0.1+hash(i,3)*0.12),0,7); g.fill(); } bgShade(g,mx,my,r); g.restore(); };
  moon(x,y,R,"#fff2a0","#c89a30","rgba(200,90,30,.5)");              // Io
  moon(x-R*3.2,y+R*1.4,R*0.75,"#f4f0e8","#a89a88","rgba(150,100,70,.35)"); // Europa
  moon(x+R*2.6,y-R*0.9,R*0.55,"#d8d0c8","#6a625a","rgba(60,50,45,.4)");   // Ganymed
  g.restore(); }
function drawSaturnClose(x,y,R){ const g=cx; g.save();
  const gr=g.createRadialGradient(x-R*.3,y-R*.4,R*.1,x,y,R); gr.addColorStop(0,"#ffe6b8"); gr.addColorStop(1,"#b07a48"); g.fillStyle=gr;
  g.beginPath(); g.arc(x,y,R,Math.PI*1.05,Math.PI*2.25); g.lineTo(x,y); g.closePath(); g.beginPath(); g.arc(x,y,R,0,7); g.fill();
  g.save(); g.beginPath(); g.arc(x,y,R,0,7); g.clip(); g.fillStyle="rgba(140,80,40,.22)"; for(let i=-3;i<=3;i++) g.fillRect(x-R,y+i*R*0.24,R*2,R*0.08); bgShade(g,x,y,R); g.restore();
  for(const [k,w,c] of [[1.45,0.16,"rgba(240,215,170,.55)"],[1.75,0.1,"rgba(220,190,150,.45)"],[2.05,0.06,"rgba(200,170,140,.35)"]]){ g.strokeStyle=c; g.lineWidth=R*w; g.beginPath(); g.ellipse(x,y,R*k,R*k*0.22,-0.18,0,7); g.stroke(); }
  g.fillStyle="rgba(0,0,0,0)"; g.restore(); }
