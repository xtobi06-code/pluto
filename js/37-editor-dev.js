// ================================================================
//  LEVEL LIVE BEARBEITEN (nur Developer Mode)
//  Karte → „Edit“ öffnet das echte Level. Entwurf liegt auf dem Gerät, „Save“ gilt über den Server für alle.
//  Zugang per Passwort (Secret DEV_PASSWORD auf dem Server). Solange keins gesetzt ist, geht der Modus ohne, aber Speichern für alle nicht.
// ================================================================
const LIVE_KEY="pluto_live_v1", DRAFT_KEY="pluto_draft_v1", LV_PARTS=["n","t","w","h","d"];
const lvPick=o=>{ const r={}; for(const k of LV_PARTS) r[k]=o[k]; return r; };
const LV_ORIG=LEVELS.map(lvPick);
let LIVE={v:0,levels:{}}, liveAt=0;
function lvOk(o){ try{ if(!o||!THEMES[o.t]||!(o.w>=20&&o.w<=400&&o.h>=10&&o.h<=60)||typeof o.d!=="string"||o.d.length>30000||/\d{5}/.test(o.d)) return false; const s=rleDec(o.d); return s.length===o.w*o.h&&s.includes("S")&&s.includes("F"); }catch(e){ return false; } }
/* Fingerabdruck des eingebauten Levels. Wurde es seit dem Speichern im Spiel selbst erneuert (dann stecken die Änderungen schon darin), gilt wieder das eingebaute */
function lvPrint(o){ let h=2166136261; const s=o.w+"x"+o.h+":"+rleDec(o.d); for(let i=0;i<s.length;i++) h=Math.imul(h^s.charCodeAt(i),16777619)>>>0; return h.toString(36); }
function liveApply(j){ LIVE=j; LEVELS.forEach((l,i)=>{ const o=j.levels[l.id]; Object.assign(l,LV_ORIG[i],o&&lvOk(o)&&(!o.b||o.b===lvPrint(LV_ORIG[i]))?lvPick(o):{}); }); }
try{ const j=JSON.parse(localStorage.getItem(LIVE_KEY)); if(j&&j.levels) liveApply(j); }catch(e){}
async function liveFetch(){ if(!accAvailable()) return; liveAt=Date.now(); try{ const r=await fetch(ACC_URL+"/levels?v="+LIVE.v), j=await r.json(); if(j&&j.lock&&DEV&&!DEVKEY){ setDev(false); } if(j&&j.levels&&j.v!==LIVE.v){ liveApply(j); try{ localStorage.setItem(LIVE_KEY,JSON.stringify(j)); }catch(e){} } }catch(e){} }
setTimeout(liveFetch,300);
{ const p=goMap; goMap=function(){ if(Date.now()-liveAt>60000) liveFetch(); p(); }; }

// ---- Developer Mode: Passwort ----
async function devReq(op,body){ try{ const r=await fetch(ACC_URL+"/dev/"+op,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)}); return await r.json(); }catch(e){ return {err:"net"}; } }
function devStore(k){ DEVKEY=k||""; try{ if(k) localStorage.setItem("pluto_devkey",k); else localStorage.removeItem("pluto_devkey"); }catch(e){} }
const DEV_ERR={wrong_pass:"Wrong password.",locked:"Too many attempts – try again in 15 minutes.",net:"No connection to the server.",not_set:"No password is set on the server yet.",bad_key:"The password was changed. Please enter the new one.",bad_level:"The server didn’t accept this level."};
/* then = wohin nach dem Einschalten; force = auch fragen, wenn der Modus schon an ist (zum Speichern) */
async function devAsk(then,force){ if(!accAvailable()){ setDev(true); then(); return; }
  if(DEVKEY&&!force){ const r=await devReq("check",{key:DEVKEY}); if(r.ok||r.err==="net"){ setDev(true); then(); return; } devStore(""); }
  const p=el("input",{type:"password",maxLength:100,placeholder:"Password",autocomplete:"current-password"}), msg=el("p",{class:"muted",textContent:"Developer mode opens every level, multiplayer and the level editor. Levels you save there change for everyone."});
  const go=async()=>{ msg.textContent="…"; const r=await devReq("login",{pass:p.value}); if(r.ok){ devStore(r.key); setDev(true); then(); return; } if(r.err==="not_set"&&!force){ setDev(true); then(); return; } msg.textContent=DEV_ERR[r.err]||"Something went wrong."; };
  p.addEventListener("keydown",e=>{ if(e.key==="Enter") go(); }); openUI(el("h2",{textContent:"Developer mode"}),msg,p,el("div",{class:"bar end"},el("button",{class:"ghost",textContent:"Back",on:{click:()=>then(true)}}),el("button",{class:"pri",textContent:"Unlock",on:{click:go}}))); setTimeout(()=>p.focus(),50); }

// ---- Boss-Tor: Spalte, die sich hinter dem Spieler schließt. Ohne gesetztes Tor sucht das Spiel wie bisher die nächste Wand links vom Boss ----
{ const p=mechDecode; mechDecode=function(ch,x,y){ if(ch==="("){ L.gate={x,y}; return "."; } return p(ch,x,y); }; }
{ const p=arenaLockFind; arenaLockFind=function(b){ const q=L.gate; if(!q||q.x>=Math.floor(b.sx??b.x)) return p(b); let top=q.y; while(top<L.H-1&&!SOLID.has(tch(q.x,top))) top++; return {x:q.x,top}; }; }
{ const p=golemArena; golemArena=function(e,gy){ const neu=e.ax0==null; p(e,gy); if(neu&&L.gate&&L.gate.x<e.x&&e.ax0<=L.gate.x) e.ax0=L.gate.x+1; }; }
{ const p=bossSetup; bossSetup=function(b){ const q=L&&L.gate; if(!q||q.x>=Math.floor(b.sx??b.x)) return p(b); /* während des Aufbaus steht das Tor als Wand, damit jeder Boss seinen Raum richtig ausmisst */
    arenaUnlock(); const c=[]; for(let y=0;y<L.H;y++) if(tch(q.x,y)==="."){ setTile(q.x,y,"B"); c.push(y); } p(b); for(const y of c) setTile(q.x,y,"."); L.lock=arenaLockFind(b); L.lock.on=false; }; }

// ---- Werkzeuge: vier Gruppen, dazu alle Bausteine aus Welten und Festungen ----
TOOLS.push({c:"(",n:"Boss gate (closes behind you)"},{c:"X",n:"Ice pillar"},{c:"W",n:"Ice wall (blaster melts it)"},{c:"D",n:"Crumbling sandstone"},{c:"O",n:"Thin ice (breaks)"},{c:">",n:"Conveyor →"},{c:"<",n:"Conveyor ←"},{c:"m",n:"Trampoline"},{c:"y",n:"Shadow platform (needs light)"},{c:"b",n:"Cloud platform"},{c:"Q",n:"Sinking basalt"},{c:"H",n:"Heating floor"},{c:"t",n:"Methane lake (swim)"},
 {c:"R",n:"Sunbeam"},{c:"J",n:"Steam jet (lifts you up)"},{c:"k",n:"Fire bar"},{c:"n",n:"Laser barrier"},{c:"z",n:"Lightning strike"},{c:"r",n:"Ring spinner"},{c:"d",n:"Diamond rain"},{c:"a",n:"Wind →"},{c:"e",n:"Wind ←"},{c:"w",n:"Turning wind"},{c:"l",n:"Low gravity"},{c:"h",n:"Gravity lift"},{c:"x",n:"Storm updraft"},{c:"p",n:"Teleporter (in pairs)"},{c:"Y",n:"Rising lava: trigger"},{c:"A",n:"Rising lava: upper limit"},{c:"c",n:"Light crystal"},{c:"G",n:"Shield generator slot"},{c:"q",n:"Cloud jelly"});
const ED_CATS=[["Basics","xSFC#B?PKNUo*-^v"],["Blocks","xILMV|XWDO><mybQHtT"],["Effects","xRJknzrdaewlhxpYAcG"],["Monsters","xZ(gsjifuq$%&+=~@!"]];
/* „x“ ist zugleich Radierer und Sturmwirbel: im Editor heißt der Radierer weiter x, der Wirbel wird als „)“ gewählt und als x gespeichert */
const ED_X=")"; { const i=TOOLS.findIndex(t=>t.n==="Storm updraft"); TOOLS[i].c=ED_X; ED_CATS[2][1]="xRJknzrdaewlh"+ED_X+"pYAcG"; }
const edTools=()=>{ const s=ED_CATS[ED?ED.cat||0:0][1]; return [...s].map(c=>TOOLS.find(t=>t.c===c)).filter(Boolean); };
for(const c of "(RJknzrdaewlhpYAcGqbQHt") ENT_CH.add(c); ENT_CH.add("x");
const ED_ZONE={a:["#8fe0ff",0],e:["#8fe0ff",2],w:["#5fd0e8",9],l:["#c79bff",8],h:["#c79bff",3],x:["#ffb0d0",3],t:["#3fd0c8",8]}, ED_LAB={R:["Ray","#ffb52a"],J:["Steam","#a6e4f4"],k:["Fire","#ff5a2a"],n:["Laser","#ff4a7a"],z:["Bolt","#ffd23a"],r:["Rings","#d8b878"],d:["Rain","#6fd8ff"],p:["Tele","#a07aff"],Y:["Lava ▲","#ff5a2a"],A:["Lava –","#ff8a5a"],c:["Light","#8ff0ff"],G:["Gen","#5fd98a"],q:["Jelly","#ff9ad0"],b:["Cloud","#e8eeff"],Q:["Sink","#a07a5a"],H:["Heat","#ff6a2a"],"(":["Gate","#ff9230"]};
{ const p=drawEntIcon; drawEntIcon=function(c,sx,sy,t){ if(c===ED_X) c="x"; const T=TS, z=ED_ZONE[c], b=ED_LAB[c]; if(!z&&!b) return p(c,sx,sy,t);
    if(z){ cx.save(); cx.fillStyle=z[0]+"55"; cx.fillRect(sx-T/2,sy-T,T,T); if(z[1]<8||z[1]===9){ cx.translate(sx,sy-T/2); cx.fillStyle=z[0]; const ar=a=>{ cx.save(); cx.rotate(a); cx.beginPath(); cx.moveTo(T*0.32,0); cx.lineTo(T*0.02,-T*0.2); cx.lineTo(T*0.02,T*0.2); cx.fill(); cx.restore(); }; if(z[1]===9){ ar(0); ar(Math.PI); } else ar(z[1]*Math.PI/2); } else { cx.fillStyle=z[0]; cx.font=font(T*0.3,800); cx.textAlign="center"; cx.textBaseline="middle"; cx.fillText(c==="l"?"low g":"~~",sx,sy-T/2); } cx.restore(); return; }
    if("Jknr".includes(c)) cx.drawImage(SPR.B,sx-T/2,sy-T); if(c==="H") cx.drawImage(SPR.g7_0,sx-T/2,sy-T);
    cx.save(); cx.fillStyle="#101a52e0"; hullPath(cx,sx-T*0.47,sy-T*0.74,T*0.94,T*0.48,T*0.1); cx.fill(); cx.strokeStyle=b[1]; cx.lineWidth=T*0.05; cx.stroke(); cx.fillStyle=b[1]; let f=T*0.3; cx.font=font(f,900); const w=cx.measureText(b[0]).width; if(w>T*0.8) cx.font=font(f*T*0.8/w,900); cx.textAlign="center"; cx.textBaseline="middle"; cx.fillText(b[0],sx,sy-T*0.49); cx.restore(); }; }
{ const p=drawToolIcon; drawToolIcon=function(c,x,y,s,t){ if(!"XWDO><my".includes(c)) return p(c,x,y,s,t); /* echte Kacheln */ cx.save(); cx.beginPath(); cx.rect(x,y,s,s); cx.clip(); const k=s/(TS*1.15); cx.translate(x+s/2,y+s/2); cx.scale(k,k); drawTile(c,-9,-9,-TS/2,-TS/2,t); cx.restore(); }; }

// ---- Öffnen, Entwurf, Speichern ----
const draftAll=()=>{ try{ return JSON.parse(localStorage.getItem(DRAFT_KEY))||{}; }catch(e){ return {}; } };
function draftSet(id,o){ const d=draftAll(); if(o) d[id]=o; else delete d[id]; try{ localStorage.setItem(DRAFT_KEY,JSON.stringify(d)); return true; }catch(e){ return false; } }
/* Was unterscheidet zwei Fassungen?  ch = einzelne Felder (für Rückgängig), txt = in Worten */
function edDiff(a,b){ const txt=[], ch=[]; if(a.n!==b.n) txt.push("Name: “"+a.n+"” → “"+b.n+"”"); if(a.t!==b.t) txt.push("Background: "+THEMES[a.t].name+" → "+THEMES[b.t].name);
  if(a.w!==b.w||a.h!==b.h){ txt.push("Size: "+a.w+" × "+a.h+" → "+b.w+" × "+b.h); return {txt,ch:null}; }
  const p=rleDec(a.d), q=rleDec(b.d), pos={}, n={}; for(let i=0;i<p.length;i++) if(p[i]!==q[i]){ ch.push([i,p[i],q[i]]); (n[p[i]]=n[p[i]]||[0,0])[1]++; (n[q[i]]=n[q[i]]||[0,0])[0]++; }
  const nm=c=>c==="S"?"Pluto’s start":c==="F"?"Rocket":c==="x"?"Storm updraft":(TOOLS.find(t=>t.c===c)||{n:c}).n;
  for(const c in n){ if(c===".") continue; const [add,rem]=n[c]; if(add===1&&rem===1){ const i=p.indexOf(c), k=q.indexOf(c), one=p.lastIndexOf(c)===i&&q.lastIndexOf(c)===k; if(one){ const dx=k%a.w-i%a.w, dy=Math.floor(k/a.w)-Math.floor(i/a.w), bl=v=>Math.abs(v)+(Math.abs(v)===1?" block ":" blocks "); txt.push(nm(c)+" moved "+[dx?bl(dx)+(dx>0?"right":"left"):"",dy?bl(dy)+(dy>0?"down":"up"):""].filter(Boolean).join(", ")); continue; } }
    txt.push(nm(c)+": "+[add?add+" added":"",rem?rem+" removed":""].filter(Boolean).join(", ")); }
  return {txt,ch}; }
const edDiffList=d=>{ const t=d.txt.slice(0,5); if(d.txt.length>5) t.push("… and "+(d.txt.length-5)+" more"); return t.map(x=>el("p",{class:"muted",style:"margin:4px 0",textContent:"• "+x})); };
/* Offener Entwurf: erst zeigen, was anders ist, dann weitermachen oder verwerfen. Rückgängig nimmt den ganzen alten Entwurf als einen Schritt zurück */
function edOpenLevel(id,quiet){ const i=LV_BY_ID[id]; if(i==null) return; const cur=lvPick(LEVELS[i]), dr=draftAll()[id], had=dr&&lvOk(dr), d=had?edDiff(cur,lvPick(dr)):null; if(d&&!d.txt.length){ draftSet(id,null); return edOpenLevel(id,quiet); }
  edOpen(had?dr:cur,"lv-"+id,id); if(!had) return; ED.dirty=true; if(d.ch&&d.ch.length){ ED.undo.push(d.ch); const c=d.ch.find(q=>q[2]!==".")||d.ch[0]; ED.x=c[0]%dr.w-SW/(TS*ED.z)/2; edClampView(); } if(quiet) return;
  openUI(el("h2",{textContent:"Unsaved changes in "+id}),el("p",{textContent:"You changed this level earlier without saving it:"}),...edDiffList(d),el("div",{class:"bar end"},el("button",{class:"warn",textContent:"Discard changes",on:{click:()=>{ draftSet(id,null); ED=null; edOpenLevel(id); edMsg("Back to the saved level"); }}}),el("button",{class:"pri",textContent:"Keep editing",on:{click:()=>hideUI()}}))); }
/* Verlassen mit Änderungen: abbrechen, verwerfen, behalten oder speichern */
function edLeave(){ edSave(); const out=()=>{ hideUI(); ED=null; goMap(); }; if(!ED.dirty) return out(); const id=ED.lv, d=edDiff(lvPick(LEVELS[LV_BY_ID[id]]),lvPick(edEncode()));
  openUI(el("h2",{textContent:"Save your changes?"}),...edDiffList(d),el("div",{class:"bar end"},el("button",{class:"ghost",textContent:"Cancel",on:{click:()=>hideUI()}}),el("button",{class:"warn",textContent:"Discard",on:{click:()=>{ draftSet(id,null); out(); }}}),el("button",{class:"ghost",textContent:"Keep as draft",on:{click:out}}),el("button",{class:"pri",textContent:"Save for everyone",on:{click:()=>{ hideUI(); edSaveTap(true); }}}))); }
const edWorld=()=>ED&&ED.lv?parseInt(ED.lv)||1:1;
{ const p=edSave; edSave=function(){ if(!ED.lv) return p(); const o=lvPick(edEncode()), cur=lvPick(LEVELS[LV_BY_ID[ED.lv]]); ED.dirty=JSON.stringify(o)!==JSON.stringify(cur); if(!draftSet(ED.lv,ED.dirty?o:null)) edMsg("Can’t keep the draft (browser storage full or blocked)"); }; }
/* Boss, Tor und Kampfraum so ausmessen, wie es das Spiel beim Start tut */
function edArena(){ const o=ED.L; let zi=-1, gi=-1; for(let i=0;i<o.grid.length;i++){ if(o.grid[i]===90) zi=i; else if(o.grid[i]===40) gi=i; } if(zi<0) return null; const solid={H:35,J:66,k:66,n:66,r:66}, g=Uint8Array.from(o.grid,v=>solid[String.fromCharCode(v)]||(v===40?46:v)), keep=L;
  const b={x:zi%o.W+0.5,y:Math.floor(zi/o.W)+1,ax0:null}; L={W:o.W,H:o.H,grid:g,bumps:o.bumps,theme:o.theme,world:edWorld()}; if(gi>=0) L.gate={x:gi%o.W,y:Math.floor(gi/o.W)};
  try{ const k=arenaLockFind(b); golemArena(b,Math.max(0,b.y-4)); return {b,k,x0:k?k.x+1:b.ax0,x1:b.ax1,placed:gi>=0}; } finally{ L=keep; } }
function edChecks(){ const hard=[], soft=[], fort=/F$/.test(ED.lv||""); if(!edCount("S")) hard.push("The start is missing."); if(!edCount("F")) hard.push("The rocket is missing.");
  if(fort){ if(!edCount("Z")) hard.push("The boss is missing."); else { const a=edArena(); if(!a.k) hard.push("The boss room can’t close: place a Boss gate or a wall at least 3 blocks high left of the boss."); if(a.x1>=ED.L.W) soft.push("There is no wall on the right side of the boss room."); if(a.x1-a.x0<12) soft.push("The boss room is very narrow ("+(a.x1-a.x0)+" blocks)."); }
    const o=rleDec(LV_ORIG[LV_BY_ID[ED.lv]].d); for(const c of "XGctQ") if(o.includes(c)&&!edCount(c)) soft.push("The boss fight needs: "+TOOLS.find(t=>t.c===c).n+"."); }
  if(edCount("p")%2) soft.push("Teleporters only work in pairs."); if(edCount("*")!==3) soft.push("The level has "+edCount("*")+" of 3 stars."); return {hard,soft}; }
async function edPublish(reset){ const id=ED.lv, o=reset?null:lvPick(edEncode()); if(o) o.b=lvPrint(LV_ORIG[LV_BY_ID[id]]); edMsg("Saving …"); ED.msgT=20; const r=await devReq("level",{key:DEVKEY,id,level:o}); if(r.err==="bad_key"||r.err==="wrong_pass") devStore("");
  if(!r.ok){ openUI(el("h2",{textContent:"Not saved"}),el("p",{textContent:(DEV_ERR[r.err]||"Something went wrong.")+" Your draft stays on this device."}),el("div",{class:"bar end"},el("button",{class:"pri",textContent:"OK",on:{click:()=>hideUI()}}))); if(ED) ED.msgT=0; return; }
  const j={v:r.v,levels:{...LIVE.levels}}; if(o) j.levels[id]=o; else delete j.levels[id]; liveApply(j); try{ localStorage.setItem(LIVE_KEY,JSON.stringify(j)); }catch(e){} draftSet(id,null);
  if(ED&&ED.lv===id){ if(!reset&&ED.leave){ ED=null; goMap(); return; } if(reset) edOpenLevel(id); else edSave(); edMsg(reset?"Original restored for everyone ✓":"Saved for everyone ✓"); } }
function edSaveTap(leave){ edSave(); ED.leave=leave===true; if(!ED.dirty){ edMsg("Nothing changed"); return; } const c=edChecks(), back=el("button",{class:"ghost",textContent:"Back",on:{click:()=>hideUI()}});
  if(c.hard.length){ openUI(el("h2",{textContent:"Can’t save yet"}),...c.hard.map(t=>el("p",{textContent:t})),el("div",{class:"bar end"},el("button",{class:"pri",textContent:"OK",on:{click:()=>hideUI()}}))); return; }
  if(!accAvailable()){ openUI(el("h2",{textContent:"Can’t save here"}),el("p",{textContent:"Saving for everyone works at xtobi06-code.github.io/pluto. Your draft stays on this device."}),el("div",{class:"bar end"},back)); return; }
  if(!DEVKEY){ devAsk(q=>{ hideUI(); if(!q) edSaveTap(leave); },true); return; }
  if(c.soft.length){ openUI(el("h2",{textContent:"Save anyway?"}),...c.soft.map(t=>el("p",{textContent:t})),el("div",{class:"bar end"},back,el("button",{class:"pri",textContent:"Save for everyone",on:{click:()=>{ hideUI(); edPublish(); }}}))); return; }
  edPublish(); }
function edTestBoss(){ const a=edArena(); if(!a){ edMsg("Place a boss first"); return; } const S=c=>c!==null&&(SOLID.has(c)||c==="H"||c==="J"||c==="k"||c==="n"), free=c=>c!==null&&!S(c)&&c!=="^"&&c!=="L"; let sp=null; for(const [lo,hi] of [[a.b.y-1,a.b.y+1],[a.b.y-9,a.b.y+1]]) for(let x=a.x0+1;x<a.x1-1&&!sp;x++) for(let y=hi;y>lo;y--) if(free(edGet(x,y-1))&&free(edGet(x,y-2))&&(S(edGet(x,y))||edGet(x,y)==="-")){ sp={x:x+0.5,y}; break; }
  if(!sp){ edMsg("No ground to stand on in the boss room"); return; } edSave(); startLevel(decodeLevel(edEncode()),{test:true,spawn:sp,lvIdx:LV_BY_ID[ED.lv]}); }
{ const p=edAction; edAction=function(id){ if(/^cat\d/.test(id)){ ED.cat=+id[3]; ED.palX=0; return; } if(id==="save") return edSaveTap(); if(id==="boss") return edTestBoss(); if(id==="back"&&ED.lv) return edLeave(); return p(id); }; }
{ const p=edSet; edSet=function(x,y,c){ if(c===ED_X) c="x"; if(c==="Z"||c==="("){ const L2=ED.L, cc=c.charCodeAt(0), i=y*L2.W+x; if(x>=0&&y>=0&&x<L2.W&&y<L2.H) for(let j=0;j<L2.grid.length;j++) if(L2.grid[j]===cc&&j!==i){ edRec(j,c,"."); L2.grid[j]=46; } } return p(x,y,c); }; }
{ const p=edResize; edResize=function(w,h){ p(w,h); ED.L.world=edWorld(); }; }
{ const p=showEdSettings; showEdSettings=function(){ p(); if(!ED.lv) return; const box=UI.querySelector(".box"), two=(txt,fn)=>{ let a=false; const b=el("button",{class:"ghost",textContent:txt,on:{click:()=>{ if(!a){ a=true; b.textContent="Sure?"; b.className="warn"; return; } hideUI(); fn(); }}}); return b; };
    box.append(el("label",{textContent:"This level"}),el("div",{class:"bar"},two("Discard changes",()=>{ const id=ED.lv; draftSet(id,null); ED=null; edOpenLevel(id); edMsg("Back to the saved level"); }),LIVE.levels[ED.lv]&&DEVKEY&&accAvailable()?two("Restore original for everyone",()=>edPublish(true)):null,el("button",{class:"ghost",textContent:"Copy code",on:{click:()=>showEdExport()}}))); }; }

// ---- Vorschau von Tor und Kampfraum im Editor ----
function edDrawArena(ox,oy,t){ if((ED.arT=(ED.arT||0)-1)<=0){ ED.arT=12; ED.ar=edArena(); } const a=ED.ar; if(!a) return; const T=TS, gy=a.b.y; cx.save(); cx.fillStyle="rgba(255,150,60,.10)"; cx.fillRect((a.x0-ox)*T,(-oy)*T,(a.x1-a.x0)*T,gy*T); cx.strokeStyle="rgba(255,170,90,.8)"; cx.lineWidth=T*0.06; cx.setLineDash([T*0.3,T*0.2]); cx.strokeRect((a.x0-ox)*T,-oy*T,(a.x1-a.x0)*T,gy*T); cx.setLineDash([]);
  if(a.k){ const x=(a.k.x-ox)*T, y0=-oy*T, h=a.k.top*T; cx.beginPath(); cx.rect(x,y0,T,h); cx.save(); cx.clip(); cx.fillStyle="rgba(255,146,48,.28)"; cx.fillRect(x,y0,T,h); cx.strokeStyle="rgba(255,190,110,.75)"; cx.lineWidth=T*0.13; for(let y=-1;y<a.k.top+1;y++){ cx.beginPath(); cx.moveTo(x-T*0.1,y0+(y+1)*T); cx.lineTo(x+T*1.1,y0+y*T); cx.stroke(); } cx.restore(); const ly=Math.max((a.k.top-2.6)*T+y0,y0+T); cx.font=font(Math.min(T*1.1,T*0.34/ED.z),900); cx.textAlign="center"; cx.textBaseline="middle"; cx.fillStyle="#fff"; cx.fillText(a.placed?"Gate":"Gate (auto)",x+T/2,ly); } cx.restore(); }

// ---- „Edit“ auf der Weltkarte: neben „Go!“ ----
function mapEditBtn(px,py,pw,ph){ if(!DEV||MAP.travel) return; const id=WORLDS[MAP.w].ids[MAP.sel]; if(!idBuilt(id)) return; const bw=ph*1.25, bh=ph*0.62; button("Edit",px+pw-ph*0.2-ph*1.5-ph*0.14-bw/2,py+ph/2,bw,bh,()=>{ save.map={w:MAP.w,cur:MAP.cur}; persist(); goFull(); edOpenLevel(id); }); }
