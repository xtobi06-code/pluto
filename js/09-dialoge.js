// ---------- HTML-Dialoge ----------------------------------------
const UI=document.getElementById("ui");
function hideUI(){ UI.style.display="none"; UI.innerHTML=""; }
function el(tag,props={},...kids){ const e=document.createElement(tag); for(const k in props){ if(k==="on") for(const ev in props.on) e.addEventListener(ev,props.on[ev]); else if(k==="class") e.className=props[k]; else e[k]=props[k]; }
  for(const c of kids) if(c!=null) e.append(c); return e; }
function openUI(...kids){ UI.innerHTML=""; UI.dataset.dismiss=""; const box=el("div",{class:"box"},...kids); UI.append(box); UI.style.display="flex"; return box; }
function showEdList(){
  state="edlist"; ED=null; const list=loadCustom();
  const items=list.length?list.map(lv=>{ let armed=false; const del=el("button",{textContent:"Delete",class:"ghost",on:{click:()=>{ if(!armed){armed=true;del.textContent="Sure?";del.classList.add("warn");return;}
      saveCustom(loadCustom().filter(l=>l.id!==lv.id)); showEdList(); }}});
    return el("div",{class:"row"}, el("div",{class:"meta"}, el("b",{textContent:lv.n||"Level"}), el("span",{textContent:`${lv.w}×${lv.h} · ${THEMES[lv.t]?THEMES[lv.t].name:"Krater"}`})),
      el("div",{class:"acts"}, el("button",{textContent:"Edit",class:"pri",on:{click:()=>edOpen(lv,lv.id)}}),
        el("button",{textContent:"Play",on:{click:()=>{hideUI();startLevel(decodeLevel(lv),{custom:true});}}}), del)); })
    : [el("p",{class:"muted",textContent:"No custom levels yet."})];
  openUI(el("h2",{textContent:"Level editor"}),
    el("div",{class:"bar"}, el("button",{textContent:"+ New level",class:"pri",on:{click:()=>edOpen(edBlank())}}),
      el("button",{textContent:"1-1 as template",on:{click:()=>{const o=Object.assign({},LEVELS[0],{n:"Copy of 1-1"}); edOpen(o);}}}),
      el("button",{textContent:"Import code",on:{click:()=>showImport()}})),
    el("div",{class:"list"},...items),
    el("div",{class:"bar end"}, el("button",{textContent:"Back",class:"ghost",on:{click:()=>toMenu()}})));
}
function showEdSettings(){
  const L2=ED.L; let w=L2.W, h=L2.H, theme=ED.theme;
  const name=el("input",{value:ED.name,maxLength:40,id:"ed-name"});
  const wv=el("b",{textContent:w}), hv=el("b",{textContent:h});
  const step=(o,d,min,max,vEl)=>el("button",{textContent:d>0?"+":"−",class:"sq",on:{click:()=>{ if(o==="w") w=clamp(w+d,30,400); else h=clamp(h+d,12,40); vEl.textContent=o==="w"?w:h; }}});
  const tBtns=Object.keys(THEMES).map(k=>el("button",{textContent:THEMES[k].name,class:k===theme?"pri":"",on:{click:e=>{theme=k; tBtns.forEach(b=>b.className=""); e.target.className="pri";}}}));
  openUI(el("h2",{textContent:"Level settings"}),
    el("label",{textContent:"Name"}), name,
    el("label",{textContent:"Background"}), el("div",{class:"bar"},...tBtns),
    el("label",{textContent:"Size (width × height in tiles)"}),
    el("div",{class:"bar"}, el("span",{textContent:"Width"}), step("w",-10,0,0,wv), wv, step("w",10,0,0,wv), el("span",{textContent:"  Height"}), step("h",-1,0,0,hv), hv, step("h",1,0,0,hv)),
    el("p",{class:"muted",textContent:"Height changes at the top, the ground stays at the bottom. Shrinking cuts off content."}),
    el("div",{class:"bar end"}, el("button",{textContent:"Cancel",class:"ghost",on:{click:()=>hideUI()}}),
      el("button",{textContent:"Apply",class:"pri",on:{click:()=>{ ED.name=name.value.trim()||"My level"; if(theme!==ED.theme){ED.theme=theme;ED.L.theme=theme;ensureBG(theme);}
        if(w!==L2.W||h!==L2.H) edResize(w,h); edSave(); hideUI(); }}})));
}
function levelCode(o){ const j=JSON.stringify({n:o.n,t:o.t,w:o.w,h:o.h,d:o.d}); return "PLUTO1:"+btoa(unescape(encodeURIComponent(j))); }
function parseCode(code){ try{ code=(String(code).match(/PLUTO1:[\w+\/=]+/)||[""])[0]; if(!code) return null; const o=JSON.parse(decodeURIComponent(escape(atob(code.slice(7)))));
  if(!(o.w>=10&&o.w<=1000&&o.h>=6&&o.h<=100&&typeof o.d==="string")) return null; if(rleDec(o.d).length!==o.w*o.h) return null; return o; }catch(e){ return null; } }
function showEdExport(){
  const w=edValidate(); const code=levelCode(edEncode());
  const ta=el("textarea",{value:code,readOnly:true,rows:4}); const st=el("span",{class:"muted"});
  openUI(el("h2",{textContent:"Export level"}),
    el("p",{class:"muted",textContent:"Copy this code to back up the level or send it to someone."}),
    w.length?el("p",{class:"warnt",textContent:"Note: "+w.join(", ")}):null, ta,
    el("div",{class:"bar end"}, st, el("button",{textContent:"Close",class:"ghost",on:{click:()=>hideUI()}}),
      el("button",{textContent:"Copy",class:"pri",on:{click:()=>{ navigator.clipboard.writeText(code).then(()=>st.textContent="Copied ✓",()=>{ta.select();st.textContent="Please copy manually";}); }}})));
}
function showImport(){
  const ta=el("textarea",{rows:4,placeholder:"PLUTO1:…"}); const st=el("p",{class:"warnt"});
  openUI(el("h2",{textContent:"Import code"}), ta, st,
    el("div",{class:"bar end"}, el("button",{textContent:"Back",class:"ghost",on:{click:()=>showEdList()}}),
      el("button",{textContent:"Import",class:"pri",on:{click:()=>{ const o=parseCode(ta.value); if(!o){ st.textContent="Invalid code."; return; } edOpen(o); }}})));
}

// ================================================================
//  WELTKARTE  (4 Welten × 6 Level + Festung)
// ================================================================
const WORLDS=[
  {name:"World 1 · Solar Canyon", theme:"krater", ids:["1-1","1-2","1-3","1-4","1-5","1-6","1-F"]},
  {name:"World 2 · Frost Peaks",    theme:"eis",    ids:["2-1","2-2","2-3","2-4","2-5","2-6","2-F"]},
  {name:"World 3 · Magma Core",      theme:"glut",   ids:["3-1","3-2","3-3","3-4","3-5","3-6","3-F"]},
  {name:"World 4 · Star Debris", theme:"nebel", ids:["4-1","4-2","4-3","4-4","4-5","4-6","4-F"]}];
const LV_BY_ID={}; LEVELS.forEach((l,i)=>LV_BY_ID[l.id]=i);
const THEME_COL={krater:["#f3d9c1","#a5715c"],eis:["#d9f4ff","#3f86c4"],glut:["#ffd08a","#c2412d"],nebel:["#f1c9ff","#7a3fa8"],hoehle:["#d8c2b0","#5a4636"],festung:["#d6dbe8","#4d5366"]};
const MAP={w:0,cur:0,sel:0,travel:null,reveal:null,t:0,walk:0,face:1};
// alte Speicherstände (L0…L3) übernehmen
(function migrate(){ const m={L0:"1-1",L1:"2-1",L2:"3-1",L3:"4-1"}; let ch=false; for(const k in m) if(save.levels[k]){ if(!save.levels[m[k]]) save.levels[m[k]]=save.levels[k]; delete save.levels[k]; ch=true; } if(save.map&&save.map.cur!==undefined&&save.map.w===undefined){ save.map={w:0,cur:0}; ch=true; } if(ch) persist(); })();
try{ if(save.map&&Number.isInteger(save.map.w)){ MAP.w=clamp(save.map.w,0,99); MAP.cur=MAP.sel=clamp(save.map.cur|0,0,6); } }catch(e){}
let mapPending=null;

/* Münzkonto: alle je eingenommenen Münzen. Startguthaben = bisherige Bestwerte. */
/* Guthaben = Grundstock + was jedes Gerät seitdem verdient hat. So geht beim Spielen auf zwei Geräten ohne Netz keine Münze verloren */
function earn(n){ wallet(); if(n) bzAdd("cg",n); }
function wallet(){ if(typeof save.coins!=="number") save.coins=Object.values(save.levels||{}).reduce((n,l)=>n+(l.bestCoins||0),0); return save.coins+bzSum("cg"); }
function idDone(id){ const s=save.levels[id]; return !!(s&&s.done); }
function idStars(id){ const s=save.levels[id]; return s?s.stars:[false,false,false]; }
function idBuilt(id){ return LV_BY_ID[id]!==undefined; }
function worldDone(w){ return idDone(WORLDS[w].ids[6]); }
let DEV=false, DEVKEY=""; try{ DEV=localStorage.getItem("pluto_dev")==="1"; DEVKEY=localStorage.getItem("pluto_devkey")||""; }catch(e){}
function setDev(v){ DEV=!!v; try{ localStorage.setItem("pluto_dev",DEV?"1":"0"); }catch(e){} }
function showSettings(){ const box=openUI(el("h2",{textContent:"Settings"})); UI.dataset.dismiss="1"; if(!UI.dataset.dl){ UI.dataset.dl="1"; UI.addEventListener("pointerdown",ev=>{ if(ev.target===UI&&UI.dataset.dismiss==="1") hideUI(); }); }
  const tog=el("button",{class:DEV?"pri":"ghost",style:"font-size:12px;padding:6px 12px;min-height:0",textContent:"Dev",on:{click:()=>{ if(DEV){ setDev(false); showSettings(); } else devAsk(showSettings); }}});
  /* Schalter: ganze Zeile antippbar */ const sw=(t,on,fn)=>{ const b=el("button",{class:"sw"+(on?" on":""),role:"switch",on:{click:()=>{ const v=!b.classList.contains("on"); b.classList.toggle("on",v); b.setAttribute("aria-checked",v); fn(v); }}},el("span",{textContent:t}),el("i",{})); b.setAttribute("aria-checked",!!on); return b; };
  const go=(t,s,fn)=>{ const b=el("button",{class:"sw",on:{click:fn}},el("span",{},el("div",{textContent:t}),el("div",{textContent:s,style:"font-size:12px;font-weight:700;color:#b9c6ff"})),el("span",{textContent:"›",style:"font-size:24px;line-height:1"})); return b; };
  const vols=el("div",{class:"vols"},volRow("fx","Effects",()=>SFX.coin()),volRow("mu","Menu music"),volRow("ot","Other players",()=>sndAs("ot",()=>SFX.star()))), pic=(t,s,k)=>{ const b=sw(t,PIC[k],v=>picSet(k,v)); b.firstChild.replaceWith(el("span",{},el("div",{textContent:t}),el("div",{textContent:s,style:"font-size:12px;font-weight:700;color:#b9c6ff"}))); return b; };
  box.append(el("h3",{textContent:"Sound"}), ...(muted?[el("p",{class:"muted",textContent:"Sound is off right now. Move a slider to turn it on."})]:[]), vols, el("h3",{textContent:"Picture"}), el("div",{class:"sws"},pic("Calm picture","No screen shake","calm"),pic("Battery saver","Fewer frames and effects","eco")), el("h3",{textContent:"Game"}), el("div",{class:"sws"},(b=>{ b.firstChild.replaceWith(el("span",{},el("div",{textContent:"Ghost runs"}),el("div",{textContent:"Race your own best run",style:"font-size:12px;font-weight:700;color:#b9c6ff"}))); return b; })(sw("Ghost runs",GEI.on,v=>ghToggle(v))),go("Touch controls","Move and resize the buttons",()=>showControls()),go("Offline play",offlLine(),()=>showOffline())), el("h3",{textContent:"Account"}), accSection(), el("div",{class:"bar",style:"justify-content:space-between;margin-top:14px"}, el("div",{class:"bar",style:"margin:0"},tog,el("span",{class:"ver",textContent:VERSION?"Version "+VERSION:""})), el("button",{textContent:"Close",on:{click:()=>hideUI()}}))); }
function worldOpen(w){ return DEV||w===0||worldDone(w-1); }
function slotOpen(w,k){ const id=WORLDS[w].ids[k]; if(!idBuilt(id)||!worldOpen(w)) return false; return DEV||k===0||idDone(WORLDS[w].ids[k-1]); }
/* Sterne je Level nur einmal zählen: Hangar, Shop, Sonnensystem und Weltkarte fragen in jedem Bild danach */
const LV_STARS=new Map(); function lvStarCount(id){ const i=LV_BY_ID[id]; if(i===undefined) return 0; const d=LEVELS[i].d, c=LV_STARS.get(id); if(c&&c[0]===d) return c[1]; const n=(rleDec(d).match(/\*/g)||[]).length; LV_STARS.set(id,[d,n]); return n; }
function starsTotal(){ let n=0,m=0; LEVELS.forEach(l=>{ const c=lvStarCount(l.id); m+=c; n+=idStars(l.id).slice(0,c).filter(Boolean).length; }); return [n,m]; }

function goMap(){
  if(!(MAP.w<WORLDS.length)) MAP.w=WORLDS.length-1;
  hideUI(); state="map"; paused=false; MAP.travel=null;
  if(mapPending){ const p=mapPending; mapPending=null; MAP.w=p.w; MAP.cur=MAP.sel=p.k;
    if(p.unlock&&p.k<6&&idBuilt(WORLDS[p.w].ids[p.k+1])) MAP.reveal={seg:p.k,t:0};
    else if(p.unlock&&p.k===6&&p.w<WORLDS.length-1) MAP.newWorld=3; }
  ensureBG(WORLDS[MAP.w].theme); M3.camF=M3.camTarget=MAP.cur; M3.follow=true; M3.drag=null;
}
function mapWorld(d){ const nw=MAP.w+d; if(nw<0||nw>=WORLDS.length||!worldOpen(nw)||MAP.reveal) return; MAP.w=nw; MAP.cur=MAP.sel=0; MAP.travel=null; M3.camF=M3.camTarget=0; M3.follow=true; ensureBG(WORLDS[nw].theme); save.map={w:MAP.w,cur:0}; persist(); }
function mapSelect(k){
  if(k<0||k>6||!slotOpen(MAP.w,k)||MAP.reveal) return; uiClick();
  if(k===MAP.sel&&!MAP.travel){ mapStart(); return; }
  MAP.sel=k; M3.follow=true; const tr=MAP.travel;
  if(tr){ // schon unterwegs: sanft umlenken statt neu zu starten
    const pos=tr.seg+tr.t; if(Math.abs(k-pos)<1e-3) return; tr.to=k; tr.dir=k>pos?1:-1; return; }
  if(k===MAP.cur) return;
  MAP.travel={to:k,seg:MAP.cur+(k>MAP.cur?0:-1),t:k>MAP.cur?0:1,dir:k>MAP.cur?1:-1};
}
function mapNext(){ const w=MAP.w+1; uiClick(); goSolar(); if(w===SOL_N) solGo(SOL_GATE[0]); else if(sysOf(w)!==sysOf(w-1)) goGalaxy(sysOf(w)); else solGo(w); }
function mapStart(){ if(coRoom()){ coStart(); return; } if(MAP.travel||MAP.reveal||!slotOpen(MAP.w,MAP.cur)) return; const id=WORLDS[MAP.w].ids[MAP.cur]; if(!idBuilt(id)) return; save.map={w:MAP.w,cur:MAP.cur}; persist(); goFull(); loadLevel(LV_BY_ID[id]); }
function updateMap(dt){
  MAP.t+=dt; if(MAP.newWorld>0) MAP.newWorld-=dt;
  if(MAP.reveal){ MAP.reveal.t+=dt*0.9; if(MAP.reveal.t>=1.25){ const nx=MAP.reveal.seg+1; MAP.reveal=null; MAP.sel=nx; MAP.travel={to:nx,seg:MAP.cur,t:0,dir:1}; SFX.check(); } }
  const tr=MAP.travel; if(tr){ tr.t+=tr.dir*dt*(m2Active()?0.85:1.5); MAP.walk+=dt*6; MAP.face=tr.dir;
    if(tr.dir>0&&tr.t>=1){ MAP.cur=tr.seg+1; if(MAP.cur>=tr.to||tr.seg+1>5){ MAP.cur=Math.min(MAP.cur,6); MAP.travel=null; } else { tr.seg++; tr.t=0; } }
    else if(tr.dir<0&&tr.t<=0){ MAP.cur=tr.seg; if(MAP.cur<=tr.to||tr.seg<=0){ MAP.travel=null; } else { tr.seg--; tr.t=1; } }
    if(!MAP.travel){ save.map={w:MAP.w,cur:MAP.cur}; persist(); } }
}
function drawMap(dt){
  updateMap(dt); m2Draw(dt); const W=WORLDS[MAP.w];
  uiButtons=[]; const m=SH*0.04+SAFE*DPR, my=SH*0.04+SAFE_T*DPR, bs=Math.min(SH*0.11,64*DPR);
  uiButtons.push({x:m,y:my,w:bs,h:bs,act:()=>goSolar()});
  edIconBtn({x:m,y:my,w:bs,h:bs},q=>{cx.beginPath();cx.moveTo(q*0.12,-q*0.2);cx.lineTo(-q*0.12,0);cx.lineTo(q*0.12,q*0.2);cx.stroke();});
  cx.save(); cx.textAlign="center"; cx.textBaseline="middle"; cx.font=font(SH*0.058,900); cx.fillStyle="#fff"; cx.fillText(W.name,SW/2,my+bs/2);
  const tw=cx.measureText(W.name).width/2+bs*0.9;
  const arrow=(d,on)=>{ const b={x:SW/2+d*tw-bs*0.4,y:my+bs*0.1,w:bs*0.8,h:bs*0.8}; if(!on) cx.globalAlpha=0.25; edIconBtn(b,q=>{cx.beginPath();cx.moveTo(-d*q*0.12,-q*0.2);cx.lineTo(d*q*0.12,0);cx.lineTo(-d*q*0.12,q*0.2);cx.stroke();}); cx.globalAlpha=1; if(on) uiButtons.push({...b,act:()=>mapWorld(d)}); };

  const [sn,sm]=starsTotal(); cx.font=font(SH*0.05,800); cx.textAlign="right"; icStar(cx,SW-m-cx.measureText(`${sn}/${sm}`).width-SH*0.05,my+bs/2,SH*0.034);
  cx.fillStyle="#fff"; cx.fillText(`${sn}/${sm}`,SW-m,my+bs/2);
  { const t=String(balance()), y=my+bs*1.15, s=SH*0.108 /* Münze füllt nur 62 % ihrer Kachel: so ist sie sichtbar so groß wie der Stern darüber */; cx.fillText(t,SW-m,y); cx.drawImage(SPR.coin[0],SW-m-cx.measureText(t).width-SH*0.05-s/2,y-s/2,s,s); }
  cx.restore();
  if(!worldOpen(MAP.w)){ const pw=Math.min(SW*0.62,SH*1.5), ph=SH*0.16, px=SW/2-pw/2, py=SH-ph-SH*0.04; cx.save(); cx.fillStyle="rgba(20,32,92,.85)"; hullPath(cx,px,py,pw,ph,ph*0.17); cx.fill();
    cx.textAlign="center"; cx.textBaseline="middle"; cx.fillStyle="#fff"; cx.font=font(ph*0.3,900); cx.fillText(`Beat the fortress of World ${MAP.w} first`,SW/2,py+ph/2); cx.restore(); }
  else if(!MAP.reveal){ const id=W.ids[MAP.sel], built=idBuilt(id), lv=built?LEVELS[LV_BY_ID[id]]:null, sv=save.levels[id], pw=Math.min(SW*0.62,SH*1.5), ph=Math.min(SH*0.2,pw*0.155), px=SW/2-pw/2, py=SH-ph-SH*0.04;
    cx.save(); cx.fillStyle="rgba(20,32,92,.85)"; hullPath(cx,px,py,pw,ph,ph*0.17); cx.fill(); 
    cx.textAlign="left"; cx.textBaseline="middle"; cx.fillStyle="#fff"; cx.font=font(ph*0.27,900); cx.fillText(lv?lv.n.replace(/\s+/," "):id,px+ph*0.35,py+ph*0.36);
    cx.font=font(ph*0.19,600); cx.fillStyle="#cfdcff"; const nS=lvStarCount(id);
    const dr=mapDraft(id); if(dr) cx.fillStyle="#ffb070"; cx.fillText(dr?(lvOk(dr)?"Your draft, only on this device":"Your draft: start or rocket is missing"):sv&&sv.done?`Cleared · Best ${fmtT(sv.bestTime)} · Stars ${sv.stars.slice(0,nS).filter(Boolean).length}/${nS}`:"Not cleared yet",px+ph*0.35,py+ph*0.7,pw*0.63); cx.restore();
    const bw=ph*1.5, bh=ph*0.62; if(coRoom()) coMapGo(px+pw-bw/2-ph*0.2,py+ph/2,bw,bh,ph); else { const nx=MAP.sel===6&&MAP.cur===6&&!MAP.travel&&sv&&sv.done&&MAP.w<WORLDS.length-1&&worldOpen(MAP.w+1); button("Go!",px+pw-bw/2-ph*0.2,py+ph/2,bw,bh,()=>mapStart(),!nx); /* nach der Festung direkt weiter zum nächsten Planeten */ if(nx){ const x1=px+pw+SH*0.03, w1=Math.min(SH*0.5,SW-SH*0.03-x1); button("Next world",x1+w1/2,py+ph/2,w1,bh,()=>mapNext(),true); } mapEditBtn(px,py,pw,ph); } }
  else { cx.save(); cx.textAlign="center"; cx.font=font(SH*0.06,900); cx.fillStyle="#ffd45a"; cx.globalAlpha=Math.min(1,MAP.reveal.t*3); cx.fillText("New level unlocked!",SW/2,SH*0.9); cx.restore(); }
  if(MAP.fadeIn>0){ MAP.fadeIn-=dt*2.5; cx.save(); cx.globalAlpha=clamp(MAP.fadeIn,0,1); cx.fillStyle="#1c0f4a"; cx.fillRect(0,0,SW,SH); cx.restore(); }
  if(MAP.newWorld>0){ const S=SH, a=clamp(MAP.newWorld*2,0,1)*clamp((3-MAP.newWorld)*4,0,1), t=MAP.w===SOL_N-1?"The wormhole is open!":sysOf(MAP.w+1)!==sysOf(MAP.w)?"A new star system is calling!":"New world unlocked!", w=S*0.86, y=my+bs*1.2, h=S*0.11; cx.save(); cx.globalAlpha=a; cx.fillStyle="rgba(20,32,92,.88)"; hullPath(cx,SW/2-w/2,y,w,h,h*0.2); cx.fill(); hgText(t,SW/2,y+h*0.53,S*0.056,"#ffe27a","center",900,w*0.92); cx.restore(); }
}
function mapTap(x,y){ if(MAP.reveal) return; for(const b of uiButtons){ if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){ uiAct(b); return; } }
  if(m2Active()&&M2.cache){ let best=-1,bd=1e9; for(let k=0;k<7;k++){ const s=m2NodeScreen(k), dd=Math.hypot(x-s.x,y-(s.y+s.u*0.3)); if(dd<s.u*1.5&&dd<bd){ bd=dd; best=k; } } if(best>=0) mapSelect(best); return; } }
/* Neue Version? Beim Start und beim Zurückkehren nachsehen, nur in Menüs neu laden (nie mitten im Spiel). */
const VERSION=+((document.querySelector('meta[name="pluto-version"]')||{}).content||0);
const updOk=()=>(["title","solar","map","hangar","modes"].includes(state)||state==="party"&&PT.view==="menu"||state==="daily"&&DQ.view==="cal")&&UI.style.display!=="flex"&&!MP.inGame&&!MP.room;
async function updateCheck(){ try{ if(!/github\.io$|^127\.|^localhost$/.test(location.hostname)||!updOk()) return; const t=await (await fetch("index.html?t="+Date.now(),{cache:"no-store"})).text(), m=/pluto-version" content="(\d+)/.exec(t); if(!m||+m[1]<=VERSION||!updOk()) return; if(sessionStorage.getItem("pluto_upd")===m[1]) return; sessionStorage.setItem("pluto_upd",m[1]); persist(); location.replace(location.pathname+"?v="+m[1]); }catch(e){} }
setTimeout(updateCheck,1500); document.addEventListener("visibilitychange",()=>{ if(!document.hidden) setTimeout(updateCheck,400); });
