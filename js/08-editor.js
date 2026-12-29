// ---------- Editor-Daten ----------------------------------------
function edBlank(w=120,h=15){
  const g=new Array(w*h).fill(".");
  for(let y=h-3;y<h;y++) for(let x=0;x<w;x++) g[y*w+x]="#";
  g[(h-4)*w+6]="S"; g[(h-4)*w+(w-6)]="F";
  return {n:"My level",t:"krater",w,h,d:rleEnc(g.join(""))};
}
function edOpen(lv,id,off){
  const dec=decodeLevel(lv), W=dec.rows[0].length, H=dec.rows.length;
  const grid=new Uint8Array(W*H); for(let y=0;y<H;y++) for(let x=0;x<W;x++) grid[y*W+x]=dec.rows[y].charCodeAt(x);
  ED={id:id||("L"+Date.now()), lv:off||null, cat:0, name:dec.name, theme:dec.theme, z:0.62, tool:"#", undo:[], redo:[], view:null,
      stroke:null, msg:"", msgT:0, touches:new Map(), pan:null, mouse:null, L:{W,H,grid,bumps:new Map(),theme:dec.theme,world:off?parseInt(off)||1:1}};
  ED.x=-1; ED.y=H-edLayout().palTop/(TS*ED.z)+0.4;
  hideUI(); L=ED.L; ensureBG(ED.theme); state="editor"; if(!off) edSave();
}
function edResume(){ if(!ED){ toMenu(); return; } hideUI(); paused=false; pointers.clear(); updateMoveFromPointers(); for(const k in keys) keys[k]=false;
  L=ED.L; ensureBG(ED.theme); state="editor"; playOpts={}; }
function edEncode(){ const L2=ED.L; let s=""; for(let i=0;i<L2.grid.length;i++) s+=String.fromCharCode(L2.grid[i]); return {n:ED.name,t:ED.theme,w:L2.W,h:L2.H,d:rleEnc(s)}; }
function edSave(){ const list=loadCustom(); const o=Object.assign(edEncode(),{id:ED.id,u:Date.now()}); const i=list.findIndex(l=>l.id===ED.id);
  if(i>=0) list[i]=o; else list.unshift(o); if(!saveCustom(list)) edMsg("Can’t save (browser storage full or blocked)"); }
function edMsg(t){ ED.msg=t; ED.msgT=2.4; }
function edGet(x,y){ const L2=ED.L; if(x<0||y<0||x>=L2.W||y>=L2.H) return null; return String.fromCharCode(L2.grid[y*L2.W+x]); }
function edCount(c){ let n=0; const cc=c.charCodeAt(0); for(const v of ED.L.grid) if(v===cc) n++; return n; }
function edSet(x,y,c){ // ändert eine Zelle und merkt es sich im aktuellen Strich
  const L2=ED.L; if(x<0||y<0||x>=L2.W||y>=L2.H) return; const i=y*L2.W+x, from=String.fromCharCode(L2.grid[i]); if(from===c) return;
  if(c==="*"&&edCount("*")>=3){ edMsg("Max. 3 stars per level"); return; }
  if(c==="S"||c==="F"){ const cc=c.charCodeAt(0); for(let j=0;j<L2.grid.length;j++) if(L2.grid[j]===cc&&j!==i){ edRec(j,c,"."); L2.grid[j]=46; } }
  edRec(i,from,c); L2.grid[i]=c.charCodeAt(0);
}
function edRec(i,from,to){ if(ED.stroke) ED.stroke.ch.push([i,from,to]); }
function edPaintCell(x,y){ const s=ED.stroke; if(!s) return; const c=s.erase?".":ED.tool;
  if(s.last){ // Linie zwischen letzter und aktueller Zelle (Bresenham), damit schnelle Striche lückenlos sind
    let [x0,y0]=s.last; const dx=Math.abs(x-x0), dy=-Math.abs(y-y0), sx=x0<x?1:-1, sy=y0<y?1:-1; let err=dx+dy;
    while(true){ edSet(x0,y0,c); if(x0===x&&y0===y) break; const e2=2*err; if(e2>=dy){err+=dy;x0+=sx;} if(e2<=dx){err+=dx;y0+=sy;} }
  } else edSet(x,y,c);
  s.last=[x,y];
}
function edDrop(wx,wy){ // nächste Standfläche unter (wx,wy)
  const col=Math.floor(wx); for(let y=Math.max(0,Math.floor(wy));y<ED.L.H-1;y++){ const c=edGet(col,y), b=edGet(col,y+1);
    if(c!==null&&!SOLID.has(c)&&b!==null&&(SOLID.has(b)||b==="-")) return {x:col+0.5,y:y+1}; } return null; }
function edViewAt(px,py){ const ts=TS*ED.z, wx=ED.x+px/ts, wy=ED.y+py/ts, d=edDrop(wx,wy-0.5); if(d){ d.face=ED.view?ED.view.face:1; if(ED.view&&Math.abs(wx-ED.view.x)>0.3) d.face=wx>ED.view.x?1:-1; ED.view=d; } }
function edTileAt(px,py){ const ts=TS*ED.z; return [Math.floor(ED.x+px/ts), Math.floor(ED.y+py/ts)]; }
function edStrokeStart(px,py){ const [x,y]=edTileAt(px,py); const cur=edGet(x,y);
  ED.stroke={ch:[],last:null,erase:ED.tool==="x"||(cur===(ED.tool===ED_X?"x":ED.tool))}; edPaintCell(x,y); }
function edStrokeMove(px,py){ if(!ED.stroke) return; const [x,y]=edTileAt(px,py); if(ED.stroke.last&&ED.stroke.last[0]===x&&ED.stroke.last[1]===y) return; edPaintCell(x,y); }
function edStrokeEnd(){ const s=ED.stroke; ED.stroke=null; if(s&&s.ch.length){ ED.undo.push(s.ch); if(ED.undo.length>200) ED.undo.shift(); ED.redo=[]; edSave(); } }
function edStrokeCancel(){ const s=ED.stroke; ED.stroke=null; if(!s) return; for(let k=s.ch.length-1;k>=0;k--){ const [i,from]=s.ch[k]; ED.L.grid[i]=from.charCodeAt(0); } }
function edUndo(){ const ch=ED.undo.pop(); if(!ch){ edMsg("Nothing to undo"); return; } for(let k=ch.length-1;k>=0;k--) ED.L.grid[ch[k][0]]=ch[k][1].charCodeAt(0); ED.redo.push(ch); edSave(); }
function edRedo(){ const ch=ED.redo.pop(); if(!ch) return; for(const [i,,to] of ch) ED.L.grid[i]=to.charCodeAt(0); ED.undo.push(ch); edSave(); }
function edResize(nw,nh){ // Höhe wächst/schrumpft oben, damit der Boden unten bleibt
  const o=ED.L, dy=nh-o.H, g=new Uint8Array(nw*nh).fill(46);
  for(let y=0;y<o.H;y++){ const ny=y+dy; if(ny<0||ny>=nh) continue; for(let x=0;x<Math.min(nw,o.W);x++) g[ny*nw+x]=o.grid[y*o.W+x]; }
  ED.L={W:nw,H:nh,grid:g,bumps:new Map(),theme:ED.theme}; L=ED.L; ED.y+=dy; ED.undo=[]; ED.redo=[]; edSave();
}
function edClampView(){ const ts=TS*ED.z, vw=SW/ts, vh=SH/ts, L2=ED.L;
  ED.x=clamp(ED.x,-vw*0.5,Math.max(-vw*0.5,L2.W-vw*0.5)); ED.y=clamp(ED.y,-vh*0.5,Math.max(-vh*0.5,L2.H-vh*0.5)); }
function edZoomAt(px,py,nz){ nz=clamp(nz,0.3,1.6); const ts=TS*ED.z, wx=ED.x+px/ts, wy=ED.y+py/ts; ED.z=nz; const ts2=TS*nz; ED.x=wx-px/ts2; ED.y=wy-py/ts2; edClampView(); }
function edValidate(){ const w=[]; if(!edCount("S")) w.push("No start"); if(!edCount("F")) w.push("No rocket (goal)"); return w; }
function edTest(here){
  let spawn=null;
  if(here){ const ts=TS*ED.z, mid=Math.floor(ED.x+SW/ts/2);
    outer: for(let d=0;d<12;d++) for(const col of [mid+d,mid-d]){ for(let y=0;y<ED.L.H-1;y++){ const c=edGet(col,y), b=edGet(col,y+1);
      if(c!==null&&!SOLID.has(c)&&c!=="^"&&b!==null&&(SOLID.has(b)||b==="-")){ spawn={x:col+0.5,y:y+1}; break outer; } } } }
  else if(!edCount("S")){ edMsg("Place a start (astronaut) first – or test with “Here”"); return; }
  if(here&&!spawn){ edMsg("There’s no ground to start on here"); return; }
  edSave(); startLevel(decodeLevel(edEncode()),{test:true,spawn,lvIdx:ED.lv?LV_BY_ID[ED.lv]:null});
}

// ---------- Editor-Layout ---------------------------------------
function edLayout(){
  const m=SAFE*DPR+SH*0.02, my=SAFE_T*DPR+SH*0.02, mb=SAFE_B*0.5*DPR+SH*0.02, top=Math.min(SH*0.13,64*DPR), bs=top*0.82, pal=Math.min(SH*0.17,84*DPR);
  const btns=[]; let x=SW-m-bs;
  const add=(id,w=bs)=>{ btns.push({id,x:x-(w-bs),y:my,w,h:bs}); x-=w+bs*0.18; };
  if(ED&&ED.lv) add("code",bs*2.1); add("test",bs*1.5); add("here",bs*1.5); if(ED&&ED.lv&&/F$/.test(ED.lv)) add("boss",bs*1.5); if(!(ED&&ED.lv)) add("export"); add("settings"); add("frame"); add("redo"); add("undo");
  btns.push({id:"back",x:m,y:my,w:bs,h:bs});
  const TL=edTools(), n=TL.length, pw=SW-2*m, gap=pal*0.06, it=Math.min(pal*0.86,Math.max((pw-gap*(n-1))/n,46*DPR));
  const tw=n*it+(n-1)*gap, scroll=tw>pw, maxX=Math.max(0,tw-pw); if(ED) ED.palX=clamp(ED.palX||0,0,maxX);
  const tx0=scroll?m-(ED?ED.palX:0):(SW-tw)/2, py=SH-mb-it;
  const th=SH*0.075, tabW=Math.min(SH*0.26,(pw-gap*3)/4), tabY=py-m*0.5-th; ED_CATS.forEach((q,i)=>btns.push({id:"cat"+i,x:SW/2-(tabW*4+gap*3)/2+i*(tabW+gap),y:tabY,w:tabW,h:th}));
  if(ED&&ED.lv&&ED.dirty){ const x0=SW/2+(tabW*4+gap*3)/2+gap*3, w=Math.min(tabW*1.5,SW-m-x0); btns.push({id:"orig",x:SW-m-w,y:tabY,w,h:th}); }
  const tools=TL.map((t,i)=>({c:t.c,x:tx0+i*(it+gap),y:py,w:it,h:it}));
  return {m,top:my+bs+m*0.5,bs,btns,tools,palTop:tabY-m*0.4,nameX:m+bs*1.3,nameMax:x+bs-m-bs*1.3,scroll,maxX,palL:m,palR:SW-m};
}
function edHit(px,py){ const Lo=edLayout(); const inR=r=>px>=r.x&&px<=r.x+r.w&&py>=r.y&&py<=r.y+r.h;
  for(const b of Lo.btns) if(inR(b)) return {btn:b.id};
  if(py>Lo.palTop){ for(const t of Lo.tools) if(inR(t)) return {tool:t.c,pal:true}; return {bar:true,pal:true}; }
  if(py<Lo.top&&px>Lo.nameX&&px<Lo.nameX+Lo.nameMax) return {btn:"settings"};
  if(py<Lo.top||py>Lo.palTop) return {bar:true};
  return null; }
function edAction(id){
  switch(id){
    case "back": edSave(); ED=null; showEdList(); break;
    case "undo": edUndo(); break; case "redo": edRedo(); break;
    case "frame": if(ED.view){ ED.view=null; edMsg("View frame off"); }
      else { const ts=TS*ED.z; ED.view=edDrop(ED.x+SW/ts/2, ED.y+SH/ts/2)||{x:ED.x+SW/ts/2,y:ED.y+SH/ts/2}; ED.view.face=1; edMsg("Tap or drag to place Pluto"); } break;
    case "settings": showEdSettings(); break; case "export": showEdExport(); break;
    case "test": { const w=edValidate(); if(w.length&&edCount("S")) edMsg("Note: "+w.join(", ")); edTest(false); break; }
    case "here": edTest(true); break;
  }
}

// ---------- Eingabe im Editor -----------------------------------
function edPickTool(c){ uiClick(); ED.tool=c; ED.view=null; edMsg(TOOLS.find(q=>q.c===c).n); }
function edTouch(e){
  for(const t of e.changedTouches){ const id=t.identifier, x=t.clientX*DPR, y=t.clientY*DPR;
    if(e.type==="touchstart"){
      if(ED.touches.size===0){ const h=edHit(x,y);
        if(h){ if(h.pal){ ED.palDrag={id,x0:x,p0:ED.palX||0,moved:false,tool:h.tool}; } else if(h.btn){ edAction(h.btn); uiClick(); if(!ED) return; }; ED.uiTouch=id; continue; } }
      if(ED.uiTouch!=null&&ED.touches.size===0&&id===ED.uiTouch) continue;
      ED.touches.set(id,{x,y});
      if(ED.touches.size===1&&!ED.pan){ if(ED.view) edViewAt(x,y); else edStrokeStart(x,y); }
      else if(ED.touches.size===2){ edStrokeCancel(); edPanStart(); }
    } else if(e.type==="touchmove"){
      if(ED.palDrag&&ED.palDrag.id===id){ const d=x-ED.palDrag.x0; if(Math.abs(d)>8*DPR) ED.palDrag.moved=true; ED.palX=ED.palDrag.p0-d; edLayout(); continue; }
      const p=ED.touches.get(id); if(!p) continue; p.x=x; p.y=y;
    } else { if(id===ED.uiTouch){ ED.uiTouch=null; if(ED.palDrag&&ED.palDrag.id===id){ if(!ED.palDrag.moved&&ED.palDrag.tool&&e.type==="touchend") edPickTool(ED.palDrag.tool); ED.palDrag=null; } continue; } ED.touches.delete(id); }
  }
  if(e.type==="touchmove"){ if(ED.pan&&ED.touches.size>=2) edPanMove(); else if(ED.view&&!ED.pan&&ED.touches.size===1){ const p=[...ED.touches.values()][0]; edViewAt(p.x,p.y); } else if(ED.stroke&&ED.touches.size===1){ const p=[...ED.touches.values()][0]; edStrokeMove(p.x,p.y); } }
  if(ED.touches.size===0){ if(ED.stroke) edStrokeEnd(); ED.pan=null; }
  else if(ED.touches.size===1&&ED.pan) ED.pan.single=true; // nach Pinch nicht weitermalen
}
function edPanStart(){ const p=[...ED.touches.values()].slice(0,2); ED.pan={cx:(p[0].x+p[1].x)/2,cy:(p[0].y+p[1].y)/2,d:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y),z:ED.z}; }
function edPanMove(){ const p=[...ED.touches.values()].slice(0,2), cx2=(p[0].x+p[1].x)/2, cy2=(p[0].y+p[1].y)/2, d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);
  const ts=TS*ED.z; ED.x-=(cx2-ED.pan.cx)/ts; ED.y-=(cy2-ED.pan.cy)/ts; ED.pan.cx=cx2; ED.pan.cy=cy2;
  if(ED.pan.d>10) edZoomAt(cx2,cy2,ED.pan.z*d/ED.pan.d); edClampView(); }
function edMouse(e,ph){ const x=e.clientX*DPR, y=e.clientY*DPR;
  if(ph==="down"){ const h=edHit(x,y); if(h){ if(h.btn){ edAction(h.btn); uiClick(); } else if(h.tool) edPickTool(h.tool); return; }
    if(e.button===0&&ED.view){ ED.mouse={view:true}; edViewAt(x,y); } else if(e.button===0) { ED.mouse={paint:true}; edStrokeStart(x,y); } else ED.mouse={pan:true,x,y}; }
  else if(ph==="move"&&ED.mouse){ if(ED.mouse.view) edViewAt(x,y); else if(ED.mouse.paint) edStrokeMove(x,y); else { const ts=TS*ED.z; ED.x-=(x-ED.mouse.x)/ts; ED.y-=(y-ED.mouse.y)/ts; ED.mouse.x=x; ED.mouse.y=y; edClampView(); } }
  else if(ph==="up"){ if(ED.mouse&&ED.mouse.paint) edStrokeEnd(); ED.mouse=null; }
}
cv.addEventListener("wheel",e=>{ if(state!=="editor") return; e.preventDefault(); if(e.clientY*DPR>edLayout().palTop){ ED.palX=(ED.palX||0)+(e.deltaX||e.deltaY); edLayout(); return; } edZoomAt(e.clientX*DPR,e.clientY*DPR,ED.z*Math.exp(-e.deltaY*0.0015)); },{passive:false});
function edKey(e){ const k=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&k==="z"){ e.preventDefault(); e.shiftKey?edRedo():edUndo(); return; }
  if((e.ctrlKey||e.metaKey)&&k==="y"){ e.preventDefault(); edRedo(); return; }
  const ts=TS*ED.z, st=4; if(e.key==="ArrowLeft") ED.x-=st; if(e.key==="ArrowRight") ED.x+=st; if(e.key==="ArrowUp") ED.y-=st; if(e.key==="ArrowDown") ED.y+=st; edClampView(); }

// ---------- Editor zeichnen -------------------------------------
function drawPencil(s){ cx.save(); cx.rotate(-Math.PI/4); cx.fillRect(-s*0.07,-s*0.24,s*0.14,s*0.36); cx.beginPath(); cx.moveTo(-s*0.07,s*0.14); cx.lineTo(s*0.07,s*0.14); cx.lineTo(0,s*0.27); cx.fill(); cx.restore(); }
function drawEntIcon(c,sx,sy,t){ // sx,sy = Zellmitte unten (Füße), Pixel im aktuellen Koordinatensystem
  switch(c){
    case "o": cx.drawImage(SPR.coin[((t*8)|0)%8],sx-TS/2,sy-TS); break;
    case "*": cx.drawImage(SPR.star,sx-TS*0.8,sy-TS*1.3); break;
    case "g": drawEnemy({type:"glorp",alive:true,t,dir:-1,ground:true},sx,sy); break;
    case "s": drawEnemy({type:"spiky",alive:true,t,dir:-1,ground:true},sx,sy); break;
    case "Z": drawEnemy({type:"boss",alive:true,t,dir:-1,ground:true,hp:3},sx,sy); break;
    case "j": drawEnemy({type:"hopper",alive:true,t,dir:-1,ground:true},sx,sy); break;
    case "i": drawEnemy({type:"icicle",alive:true,t,st:"hang"},sx,sy-TS*0.08); break;
    case "f": cx.fillStyle="#e0442a"; cx.fillRect(sx-TS/2,sy-TS,TS,TS); drawEnemy({type:"fireball",alive:true,t,vy:-1},sx,sy-TS*0.1); break;
    case "u": drawEnemy({type:"drone",alive:true,t,dir:-1},sx,sy-TS*0.15); break;
    case "T": drawDoor({x:0},sx,sy,t); break;
    case "C": drawFlag({on:false},sx,sy,t); break;
    case "F": drawRocket({fly:0},sx,sy); break;
    case "S": drawAstronaut(sx,sy,{face:1,sqx:1,sqy:1,walk:0,air:false}); break;
    case "M": drawPlatform(sx-TS/2,sy-TS,PLAT_W,"h",t); break;
    case "V": drawPlatform(sx-TS/2,sy-TS,PLAT_W,"v",t); break;
  }
}
function drawToolIcon(c,x,y,s,t){ // Kachel/Objekt in ein Quadrat (x,y,s) zeichnen
  cx.save(); cx.beginPath(); cx.rect(x,y,s,s); cx.clip();
  if(c==="x"){ cx.strokeStyle="#ff8fa3"; cx.lineWidth=s*0.1; cx.lineCap="round"; cx.beginPath(); cx.moveTo(x+s*0.3,y+s*0.3); cx.lineTo(x+s*0.7,y+s*0.7); cx.moveTo(x+s*0.7,y+s*0.3); cx.lineTo(x+s*0.3,y+s*0.7); cx.stroke(); cx.restore(); return; }
  const big=(c==="F"||c==="C")?2.9:(c==="*"?1.3:c==="S"?1.45:c==="Z"?2.2:1.08), k=s/(TS*big); cx.translate(x+s/2,y+s*(c==="F"||c==="C"?0.98:0.5)); cx.scale(k,k);
  if(c==="#") cx.drawImage(SPR.g7_0,-TS/2,-TS/2); else if(c==="B") cx.drawImage(SPR.B,-TS/2,-TS/2);
  else if(c==="?"||ITEM_OF[c]){ cx.drawImage(SPR.Q,-TS/2,-TS/2); if(ITEM_OF[c]){ cx.save(); cx.translate(TS*0.28,TS*0.28); cx.scale(0.6,0.6); drawItem(ITEM_OF[c],0,0,t); cx.restore(); } }
  else if(c==="-") cx.drawImage(SPR.plat,-TS/2,-TS*0.16);
  else if(c==="^") cx.drawImage(SPR.spike,-TS/2,-TS/2);
  else if(c==="I") cx.drawImage(SPR.I,-TS/2,-TS/2);
  else if(c==="v") cx.drawImage(SPR.spikeDown,-TS/2,-TS/2);
  else if(c==="L"){ const g=cx.createLinearGradient(0,-TS*0.2,0,TS/2); g.addColorStop(0,"#ffe08a"); g.addColorStop(0.4,"#ff7a2a"); g.addColorStop(1,"#c2301a"); cx.fillStyle=g;
    cx.beginPath(); cx.moveTo(-TS/2,TS/2); for(let i=0;i<=4;i++) cx.lineTo(-TS/2+i*TS/4,-TS*0.2+TS*0.06*Math.sin(t*3+i)); cx.lineTo(TS/2,TS/2); cx.closePath(); cx.fill(); }
  else if(c==="|"){ cx.strokeStyle="#ff7a8c"; cx.lineWidth=TS*0.08; cx.setLineDash([TS*0.15,TS*0.12]); cx.beginPath(); cx.moveTo(0,-TS/2); cx.lineTo(0,TS/2); cx.stroke(); cx.setLineDash([]);
    cx.fillStyle="#ff7a8c"; cx.beginPath(); cx.moveTo(-TS*0.38,0); cx.lineTo(-TS*0.15,-TS*0.16); cx.lineTo(-TS*0.15,TS*0.16); cx.fill(); cx.beginPath(); cx.moveTo(TS*0.38,0); cx.lineTo(TS*0.15,-TS*0.16); cx.lineTo(TS*0.15,TS*0.16); cx.fill(); }
  else if(c==="M"||c==="V"){ cx.save(); cx.scale(0.36,0.36); drawPlatform(-TS*1.5,TS*0.4,3,c==="M"?"h":"v",t); cx.restore();
    cx.fillStyle="#fff"; cx.font=font(TS*0.62,900); cx.textAlign="center"; cx.textBaseline="middle"; cx.fillText(c==="M"?"↔\uFE0E":"↕\uFE0E",0,-TS*0.12); }
  else if(c==="F"||c==="C") drawEntIcon(c,0,0,t);
  else drawEntIcon(c,0,TS*(c==="*"?0.65:c==="S"?0.66:0.5),t);
  cx.restore();
}
function edIconBtn(b,draw,on){ cx.save(); plateBtn(cx,b.x,b.y,b.w,b.h,b.h*0.2,on,b.h*0.06); cx.translate(b.x+b.w/2,b.y+b.h/2); cx.fillStyle="#fff"; cx.strokeStyle="#fff"; cx.lineWidth=b.h*0.08; cx.lineCap="round"; cx.lineJoin="round"; draw(b.h); cx.restore(); }
function drawEditor(dt){
  const t=performance.now()/1000, z=ED.z, ts=TS*z, vw=SW/ts, vh=SH/ts, L2=ED.L;
  if(ED.msgT>0) ED.msgT-=dt;
  drawBG(ED.x);
  cx.save(); cx.scale(z,z);
  const ox=ED.x, oy=ED.y;
  // außerhalb des Levels abdunkeln
  cx.fillStyle="rgba(0,0,0,.5)"; cx.beginPath(); cx.rect(-TS,-TS,SW/z+2*TS,SH/z+2*TS); cx.rect((0-ox)*TS,(0-oy)*TS,L2.W*TS,L2.H*TS); cx.fill("evenodd");
  drawTiles(ox,oy,vw,vh);
  // Raster
  cx.strokeStyle="rgba(255,255,255,.07)"; cx.lineWidth=1/z; cx.beginPath();
  const x0=Math.max(0,Math.floor(ox)), x1=Math.min(L2.W,Math.ceil(ox+vw)), y0=Math.max(0,Math.floor(oy)), y1=Math.min(L2.H,Math.ceil(oy+vh));
  for(let x=x0;x<=x1;x++){ cx.moveTo((x-ox)*TS,(y0-oy)*TS); cx.lineTo((x-ox)*TS,(y1-oy)*TS); }
  for(let y=y0;y<=y1;y++){ cx.moveTo((x0-ox)*TS,(y-oy)*TS); cx.lineTo((x1-ox)*TS,(y-oy)*TS); }
  cx.stroke();
  // Objekte
  for(let y=y0;y<y1;y++) for(let x=x0;x<x1;x++){ const c=String.fromCharCode(L2.grid[y*L2.W+x]); if(ENT_CH.has(c)) drawEntIcon(c,(x+0.5-ox)*TS,(y+1-oy)*TS,t); }
  if(ED.lv||edCount("Z")) edDrawArena(ox,oy,t);
  // Levelrand
  cx.strokeStyle="rgba(255,255,255,.55)"; cx.lineWidth=2/z; cx.setLineDash([8/z,6/z]); cx.strokeRect((0-ox)*TS,(0-oy)*TS,L2.W*TS,L2.H*TS); cx.setLineDash([]);
  // Sichtfeld-Vorschau: was die Spielkamera zeigt, wenn Pluto hier steht
  if(ED.view){ const v=camView(ED.view.x,ED.view.y,ED.view.face), fx=(v.x-ox)*TS, fy=(v.y-oy)*TS, fw=VIEW_W*TS, fh=VIEW_H*TS;
    cx.fillStyle="rgba(5,4,20,.62)"; cx.beginPath(); cx.rect(-TS,-TS,SW/z+2*TS,SH/z+2*TS); cx.rect(fx,fy,fw,fh); cx.fill("evenodd");
    cx.strokeStyle="rgba(143,233,255,.95)"; cx.lineWidth=3/z; cx.strokeRect(fx,fy,fw,fh);
    cx.save(); cx.globalAlpha=0.95; drawAstronaut((ED.view.x-ox)*TS,(ED.view.y-oy)*TS,{face:ED.view.face,sqx:1,sqy:1,walk:0,air:false}); cx.restore();
    cx.fillStyle="rgba(143,233,255,.95)"; cx.font=font(TS*0.45,800); cx.textAlign="left"; cx.textBaseline="bottom"; cx.fillText("In-game view",fx+TS*0.3,fy-TS*0.1); }
  cx.restore();
  // Leisten
  const Lo=edLayout();
  cx.fillStyle="rgba(16,26,82,.72)"; cx.fillRect(0,0,SW,Lo.top); cx.fillRect(0,Lo.palTop,SW,SH-Lo.palTop);
  const B=id=>Lo.btns.find(b=>b.id===id);
  edIconBtn(B("back"),s=>{cx.beginPath();cx.moveTo(s*0.12,-s*0.2);cx.lineTo(-s*0.12,0);cx.lineTo(s*0.12,s*0.2);cx.stroke();});
  edIconBtn(B("undo"),s=>{cx.beginPath();cx.arc(s*0.02,s*0.04,s*0.18,Math.PI*1.1,Math.PI*0.4,false);cx.stroke();cx.beginPath();cx.moveTo(-s*0.24,-s*0.12);cx.lineTo(-s*0.17,s*0.02);cx.lineTo(-s*0.04,-s*0.07);cx.stroke();});
  edIconBtn(B("redo"),s=>{cx.scale(-1,1);cx.beginPath();cx.arc(s*0.02,s*0.04,s*0.18,Math.PI*1.1,Math.PI*0.4,false);cx.stroke();cx.beginPath();cx.moveTo(-s*0.24,-s*0.12);cx.lineTo(-s*0.17,s*0.02);cx.lineTo(-s*0.04,-s*0.07);cx.stroke();});
  edIconBtn(B("frame"),s=>{cx.lineWidth=s*0.06;cx.beginPath();cx.ellipse(0,0,s*0.26,s*0.15,0,0,7);cx.stroke();cx.beginPath();cx.arc(0,0,s*0.08,0,7);cx.fill();},!!ED.view);
  edIconBtn(B("settings"),s=>{cx.lineWidth=s*0.07;cx.beginPath();cx.arc(0,0,s*0.12,0,7);cx.stroke();for(let i=0;i<8;i++){const a=i*Math.PI/4;cx.beginPath();cx.moveTo(Math.cos(a)*s*0.17,Math.sin(a)*s*0.17);cx.lineTo(Math.cos(a)*s*0.25,Math.sin(a)*s*0.25);cx.stroke();}});
  if(B("export")) edIconBtn(B("export"),s=>{cx.beginPath();cx.moveTo(0,s*0.12);cx.lineTo(0,-s*0.2);cx.moveTo(-s*0.11,-s*0.09);cx.lineTo(0,-s*0.2);cx.lineTo(s*0.11,-s*0.09);cx.moveTo(-s*0.2,s*0.02);cx.lineTo(-s*0.2,s*0.2);cx.lineTo(s*0.2,s*0.2);cx.lineTo(s*0.2,s*0.02);cx.stroke();});
  const lbl=(b,txt,pri)=>{ edIconBtn(b,s=>{},pri); cx.save(); cx.fillStyle="#fff"; let z=b.h*0.36; cx.font=font(z,800); const tw=cx.measureText(txt).width, mx=b.w*0.84; if(tw>mx) cx.font=font(z*mx/tw,800); cx.textAlign="center"; cx.textBaseline="middle"; cx.fillText(txt,b.x+b.w/2,b.y+b.h/2); cx.restore(); };
  lbl(B("here"),"▶\uFE0E Here"); lbl(B("test"),"▶\uFE0E Start",!ED.lv); if(B("boss")) lbl(B("boss"),"▶\uFE0E Boss"); if(B("code")) lbl(B("code"),"Copy code",!!ED.dirty); if(B("orig")) lbl(B("orig"),"Back to original"); ED_CATS.forEach((q,i)=>lbl(B("cat"+i),q[0],(ED.cat||0)===i));
  cx.save(); cx.fillStyle="#fff"; cx.font=font(Lo.bs*0.4,800); cx.textAlign="left"; cx.textBaseline="middle";
  let nm=ED.name; while(nm.length>3&&cx.measureText(nm+" ✎").width>Lo.nameMax) nm=nm.slice(0,-2)+"…";
  cx.fillText(nm+" ✎",Lo.nameX,Lo.m+Lo.bs/2); cx.restore();
  /* die Leiste läuft bis zum Bildrand durch, auch neben der Aussparung: kein abgeschnittener Streifen */
  for(const tl of Lo.tools){ if(tl.x+tl.w<0||tl.x>SW) continue; const on=ED.tool===tl.c; cx.save(); cx.fillStyle=on?"rgba(255,150,80,.9)":"rgba(255,255,255,.08)"; rr(cx,tl.x,tl.y,tl.w,tl.h,tl.w*0.18); cx.fill();
    if(on){ cx.strokeStyle="#fff"; cx.lineWidth=2*DPR; cx.stroke(); } cx.restore(); drawToolIcon(tl.c,tl.x+tl.w*0.1,tl.y+tl.h*0.1,tl.w*0.8,t); }
  if(Lo.scroll){ const fw=Lo.bs*0.6; for(const [x0,dir,show] of [[Lo.palL,1,ED.palX>2],[Lo.palR,-1,ED.palX<Lo.maxX-2]]){ if(!show) continue; 
    cx.fillStyle="#fff"; cx.beginPath(); const yy=Lo.tools[0].y-fw*0.42; cx.moveTo(x0+dir*fw*0.15,yy); cx.lineTo(x0+dir*fw*0.45,yy-fw*0.25); cx.lineTo(x0+dir*fw*0.45,yy+fw*0.25); cx.fill(); } }
  if(ED.msgT>0){ cx.save(); cx.globalAlpha=Math.min(1,ED.msgT*2); cx.font=font(SH*0.045,700); const w=cx.measureText(ED.msg).width+SH*0.08, y=Lo.top+SH*0.03;
    cx.fillStyle="rgba(16,26,82,.85)"; rr(cx,SW/2-w/2,y,w,SH*0.08,SH*0.04); cx.fill(); cx.fillStyle="#fff"; cx.textAlign="center"; cx.textBaseline="middle"; cx.fillText(ED.msg,SW/2,y+SH*0.04); cx.restore(); }
}
