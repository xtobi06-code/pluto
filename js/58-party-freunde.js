// ================================================================
//  PLUTO PARTY, achter Teil: Freunde einladen (für alle, auch ohne den übrigen Mehrspieler) und Minispiele abschalten.
// ================================================================
PT.xo=new Set(); try{ for(const k of JSON.parse(localStorage.getItem("pluto_mgoff")||"[]")) if(PT_GAMES.some(g=>g.id===k)) PT.xo.add(k); }catch(e){}
if(PT_GAMES.length-PT.xo.size<3) PT.xo.clear();
function ptSaveOff(){ try{ localStorage.setItem("pluto_mgoff",JSON.stringify([...PT.xo])); }catch(e){} }
function ptToggle(id){ if(PT.xo.has(id)) PT.xo.delete(id); else if(PT_GAMES.length-PT.xo.size>3) PT.xo.add(id); else { PT.xm=performance.now()+2200; return false; } ptSaveOff(); return true; }
/* eingeschaltete Spiele für n Spieler; bleibt keins übrig, zählen alle passenden */
function ptUse(n){ const f=PT_GAMES.map((_,i)=>i).filter(i=>!(PT_GAMES[i].team&&n<3)), a=f.filter(i=>!PT.xo.has(PT_GAMES[i].id)); return a.length?a:f; }

// ---- Einladen ----------------------------------------------------
const PT_URL=/github\.io$/.test(location.hostname)?location.origin+location.pathname:"https://xtobi06-code.github.io/pluto/";
function ptFriends(code){ MP.po=1; PT.jc=code||""; showMP(); }
function ptFriendsMenu(q){ q.create.textContent="Create party"; if(PT.jc) q.codeIn.value=PT.jc; const inv=!!PT.jc;
  const me=el("div",{},el("label",{textContent:"Name"}),q.nameIn,el("label",{textContent:"Skin"}),el("div",{class:"bar"},skinIconEl(curSkin(),40),el("span",{textContent:" "+((SKINS.find(s=>s.id===curSkin())||{}).name||"Pluto")}),el("button",{class:"ghost",textContent:"Change",on:{click:()=>{ MP.ui=null; hideUI(); MP.wardBack=true; showHangar("equip"); }}})));
  const b=openUI(el("h2",{textContent:inv?"You’re invited to a party":"Party with friends"}),q.status,el("div",{class:"mpg"},me,el("div",{},inv?null:el("label",{textContent:"Start a new party"}),inv?null:el("div",{class:"bar"},q.create),el("label",{textContent:inv?"Party code":"Or join with a code"}),el("div",{class:"bar"},q.codeIn,q.join))),
    el("p",{class:"muted",textContent:inv?"Enter your name and join.":"Create a party, then send the invite to your friends. Robots can fill empty places."}),
    el("div",{class:"bar end"},el("button",{class:"ghost",textContent:"Back",on:{click:()=>{ MP.ui=null; MP.po=0; PT.jc=""; showParty(); }}})));
  b.classList.add("wide"); q.codeIn.style.width="10em"; q.codeIn.style.flex="0 0 auto"; if(inv) q.join.className="pri"; }
function ptInvite(btn){ const url=PT_URL+"?join="+MP.code, say=t=>{ btn.textContent=t; setTimeout(()=>{ if(btn.isConnected) btn.textContent="Invite friends"; },1800); }; const copy=()=>{ try{ navigator.clipboard.writeText(url).then(()=>say("Link copied"),()=>say("Code: "+MP.code)); }catch(e){ say("Code: "+MP.code); } }; if(navigator.share) navigator.share({title:"Pluto Party",text:"Play Pluto Party with me! Code: "+MP.code,url}).catch(e=>{ if(e&&e.name!=="AbortError") copy(); }); else copy(); }
/* Minispiele auch im Raum abschalten */
function ptGameEditor(){ const box=el("details",{}), sm=el("summary",{}), l=el("div",{class:"chips"}); sm.style.cssText="cursor:pointer;margin:.7em 0 .4em;font-weight:800"; const t=()=>{ sm.textContent=`Minigames (${PT_GAMES.length-PT.xo.size} of ${PT_GAMES.length} on)`; }; t(); for(const G of PT_GAMES){ const b=el("button",{class:"ghost",textContent:G.n,on:{click:()=>{ ptToggle(G.id); st(); t(); }}}); const st=()=>{ const on=!PT.xo.has(G.id); b.style.opacity=on?1:0.4; b.style.textDecoration=on?"none":"line-through"; }; b.style.cssText="padding:.35em .6em;margin:.15em;font-size:13px"; st(); l.append(b); } box.append(sm,l); return box; }
{ const p=mpRenderRoomDyn; mpRenderRoomDyn=function(full){ p(full); const E=MP.roomEls; if(!E||!E.players.isConnected||!MP.cfg||MP.cfg.m!=="party") return;
  /* reine Party: keine anderen Spielarten anbieten */ const only=MP.po||!(DEV||MP_SHOWN), lb=E.modes.previousElementSibling; E.modes.style.display=only?"none":""; if(lb) lb.textContent=only?"Settings":"Game mode";
  if(MP.via==="server"&&!(E.inv&&E.inv.isConnected)){ E.inv=el("div",{class:"bar"},el("button",{class:"pri",textContent:"Invite friends",on:{click:ev=>ptInvite(ev.currentTarget)}})); E.players.parentElement.insertBefore(E.inv,E.players.previousElementSibling); }
  if(MP.host&&!(E.mg&&E.mg.isConnected)){ E.mg=ptGameEditor(); E.hostBox.append(E.mg); } }; }
/* wer aus der reinen Party kommt, landet wieder im Party-Menü */
{ const p=mpLeaveRoom; mpLeaveRoom=async function(silent){ const po=MP.po&&!PT.solo; PT.jc=""; const r=await p(silent); if(po&&!silent&&(state==="mp"||state==="title")){ MP.ui=null; showParty(); } return r; }; }
/* Einladungslink ?join=CODE */
{ const m=/[?&]join=([A-Za-z]{4})\b/.exec(location.search); if(m&&!window.claude) setTimeout(()=>{ try{ history.replaceState(null,"",location.pathname+location.search.replace(/([?&])join=[A-Za-z]{4}&?/,"$1").replace(/[?&]$/,"")); }catch(e){} if((state==="title"||state==="load")&&!MP.room) ptFriends(m[1].toUpperCase()); },700); }
