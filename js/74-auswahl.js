// ================================================================
//  SPIELAUSWAHL: Campaign, Party, Trap Lab, Showdown und Comet Chase als große Karten
// ================================================================
const MODES=[
  {id:"camp",n:"Campaign",s:"Fly from planet to planet",go(){ if(ptRoom()) mpLeaveRoom(true); goSolar(); }},
  {id:"board",n:"Party",s:"Board game with 33 minigames",go(){ showParty(); if(PT.mode!=="mix"&&PT.mode!=="free") PT.mode="board"; }},
  {id:"lab",n:"Trap Lab",s:"Build the course, then survive it"},
  {id:"show",n:"Showdown",s:"Duel, pick a card, get stronger"},
  {id:"chase",n:"Comet Chase",s:"Race, fall behind and you are out"}];
const MD={t:0,at:0,fr:0};
function showModes(){ hideUI(); state="modes"; paused=false; MD.at=0; pointers.clear(); }
MUS_STATES.add("modes");
/* Karte: die Szene füllt sie ganz, das Namensschild liegt schräg darüber. Karten kommen nacheinander herein */
const MD_COL={camp:["#ff8a34","#d9541c","#ffd0a0"],board:["#22b88a","#0f7a68","#a8ffe0"],lab:["#f0589a","#a82a78","#ffd0e8"],show:["#8a5cf0","#5030b8","#dccbff"],chase:["#2f9af0","#1c5cc4","#c8ecff"]};
function mdCard(M,x,y,w,h,big,i){ const S=SH, C=MD_COL[M.id], th=big?S*0.158:S*0.118, e=1-(1-clamp((MD.at-i*0.055)/0.32,0,1))**3, sl=S*(big?0.035:0.026), hp=[x,y,w,h,S*0.03]; uiButtons.push({x,y,w,h,id:M.id,act:()=>{ audioInit(); (M.go||(()=>srOpen(M.id)))(); }}); if(e<=0) return; cx.save(); cx.globalAlpha=e; cx.translate(0,(1-e)*S*0.07); cx.fillStyle="rgba(6,10,34,.5)"; hullPath(cx,x,y+S*0.014,w,h,S*0.03); cx.fill(); cx.save(); hullPath(cx,...hp); cx.clip(); (M.id==="camp"?pvCampaign:M.id==="board"?pvParty:BIG[M.id].art)(x,y,w,h-th*0.96,MD.t+i*1.3);
  const y0=y+h-th; wPoly(cx,"rgba(255,255,255,.9)",[x,y0-sl*0.1,x+w,y0-sl,x+w,y+h,x,y+h]); cx.fillStyle=sL(cx,x,0,x+w,0,C[0],C[1]); cx.beginPath(); cx.moveTo(x,y0+S*0.006); cx.lineTo(x+w,y0-sl+S*0.006); cx.lineTo(x+w,y+h); cx.lineTo(x,y+h); cx.closePath(); cx.fill(); cx.restore();
  const tx=x+S*0.034, tw=w-S*0.068; hgText(M.n,tx,y+h-th*0.62,big?S*0.066:S*0.052,"#fff","left",900,big?tw-S*0.21:tw); hgText(M.s,tx,y+h-th*0.24,big?S*0.032:S*0.0295,C[2],"left",800,tw); if(big){ const [n,m]=starsTotal(), sx=x+w-S*0.034, z=S*0.04, q=n+"/"+m; cx.save(); cx.font=font(S*0.042,900); const l=cx.measureText(q).width; cx.restore(); hgText(q,sx,y+h-th*0.62,S*0.042,"#fff","right",900); icStar(cx,sx-l-z*0.85,y+h-th*0.64,z*0.62); }
  cx.strokeStyle=C[0]; cx.lineWidth=S*0.008; hullPath(cx,...hp); cx.stroke(); cx.strokeStyle="rgba(255,255,255,.45)"; cx.lineWidth=S*0.0025; hullPath(cx,...hp); cx.stroke(); cx.restore(); }
function drawModes(dt){ MD.t+=dt; MD.at+=dt; MD.fr++; titleT+=dt; drawMenuBG(titleT); uiButtons=[]; const S=SH, m=S*0.045+SAFE*DPR, my=S*0.035+SAFE_T*DPR, bs=Math.min(S*0.105,64*DPR), room=ptRoom(); if(room&&MP.host) ptShare();
  uiButtons.push({x:m,y:my,w:bs,h:bs,act:()=>room?showParty():toMenu()}); edIconBtn({x:m,y:my,w:bs,h:bs},q=>{ cx.beginPath(); cx.moveTo(q*0.12,-q*0.2); cx.lineTo(-q*0.12,0); cx.lineTo(q*0.12,q*0.2); cx.stroke(); }); hgText("Choose a game",m+bs+S*0.03,my+bs*0.53,S*0.062,"#fff","left",900,SW*0.4);
  const fw=S*0.42; button(room?"Leave friends":"Join a friend",SW-m-fw/2,my+bs/2,fw,bs*0.92,()=>{ audioInit(); if(room) mpLeaveRoom(true).then(()=>showModes()); else ptJoinCard(""); }); if(room) hgText(`${ptHumans().length} players · Code ${MP.code}`,SW-m-fw-S*0.03,my+bs*0.53,S*0.036,"#ffe27a","right",900,SW*0.25);
  const g=S*0.024, y=my+bs+S*0.03, H0=S-y-S*0.05-SAFE_B*DPR*0.5, W=Math.min(SW-2*m,H0*2.75), H=Math.min(H0,W*0.62), y0=y+(H0-H)/2, x0=(SW-W)/2, a=W*0.38, b=(W-a-2*g)/2, c=(H-g)/2; mdCard(MODES[0],x0,y0,a,H,true,0); for(let i=0;i<4;i++) mdCard(MODES[i+1],x0+a+g+(i%2)*(b+g),y0+((i/2)|0)*(c+g),b,c,false,i+1); }
/* Zurück führt aus allen Spielarten wieder zur Auswahl; der Gastgeber nimmt seine Freunde dabei mit */
ptBack=function(){ if(ptRoom()&&!MP.host) mpLeaveRoom(true).then(()=>showModes()); else showModes(); };
