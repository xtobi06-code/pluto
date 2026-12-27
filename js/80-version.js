// ================================================================
//  GLEICHE VERSION IM RAUM: Zwei verschiedene Fassungen rechnen Startplätze und Abläufe verschieden. Deshalb nennt jedes Gerät seine Version.
//  Wer die ältere hat, lädt die neue und kommt von selbst in denselben Raum zurück; der Gastgeber sieht, auf wen er noch wartet.
// ================================================================
const VR={t:0,busy:0}, vrCan=/github\.io$|^127\.|^localhost$/.test(location.hostname)&&!window.claude;
{ const p=mpBuildPresence; mpBuildPresence=function(){ const q=p(); q.ver=VERSION; return q; }; }
const vrOf=r=>r.pres&&r.pres.ver|0, vrAll=()=>[...MP.remotes.values()].filter(r=>!r.isBot&&!ptGone(r)&&r.pres&&r.pres.v===1);
const vrMax=()=>vrAll().reduce((m,r)=>Math.max(m,vrOf(r)),VERSION);
/* Mitspieler mit einer älteren Fassung */ const vrLate=()=>{ const m=vrMax(); return vrAll().filter(r=>vrOf(r)<m); };
async function vrPull(v){ const n=performance.now(); if(!vrCan||VR.busy||n-VR.t<4000) return; VR.busy=1; VR.t=n; try{ const t=await (await fetch("index.html?t="+Date.now(),{cache:"no-store"})).text(), m=/pluto-version" content="(\d+)/.exec(t); if(!m||+m[1]<v||!MP.room||!vrFree()) return; sessionStorage.setItem("pluto_re",JSON.stringify({c:MP.code,h:MP.host?1:0,t:Date.now(),co:coRoom()?1:0,s:[PT.mode,PT.board,PT.turns,PT.rounds]})); persist(); const q=new URLSearchParams(location.search); q.delete("join"); q.set("v",m[1]); location.replace(location.pathname+"?"+q); }catch(e){} finally{ VR.busy=0; } }
/* nie mitten in einer Partie; wer gerade erst dazukommt und nur zusieht, darf */ const vrFree=()=>!MP.inGame||!!PT.cur&&PT.cur.me.out===-1&&!MP.host;
{ const p=mpTick; mpTick=function(dt){ p(dt); if(!MP.room||PT.solo||performance.now()-(VR.c||0)<700) return; VR.c=performance.now(); const m=vrMax(); if(m>VERSION&&vrFree()) vrPull(m); }; }
/* zurück in den Raum nach dem Neuladen */
{ let q=null; try{ q=JSON.parse(sessionStorage.getItem("pluto_re")||"null"); sessionStorage.removeItem("pluto_re"); }catch(e){} if(q&&/^[A-Z]{4}$/.test(q.c)&&Date.now()-q.t<60000) setTimeout(()=>{ if(MP.room) return; const s=Array.isArray(q.s)?q.s:[]; if(q.co){ CO.want=q.h?1:0; goMap(); mpEnterRoom(q.c,!!q.h); return; } showParty(); if(s[0]) PT.mode=s[0]; PT.board=clamp(s[1]|0,0,PT_BOARDS.length-1); if(s[2]) PT.turns=s[2]; if(s[3]) PT.rounds=s[3]; mpEnterRoom(q.c,!!q.h); },500); }
/* Fußzeile im Raum */
{ const p=ptFoot; ptFoot=function(pw,by){ if(!ptRoom()||!MP.cfg&&!MP.host) return p(pw,by); const S=SH, me=vrMax()>VERSION, l=vrLate(); if(!me&&!l.length) return p(pw,by); if(me&&!vrCan){ p(pw,by); return; } const b0=uiButtons.length; p(pw,by); if(me){ /* gleich kommt die neue Fassung: nichts mehr starten lassen */ uiButtons=uiButtons.filter((b,i)=>i<b0||b.gu); } const t=me?"Getting the newest version. One moment.":l.length===1?ptName({pres:l[0].pres,r:l[0]})+(vrOf(l[0])?" is updating":" has an older version. Reload the game there"):l.length+" players are updating"; const z=S*0.04; cx.font=font(z,900); const w=Math.min(pw,cx.measureText(t).width+S*0.08), y=by-S*0.105; cx.fillStyle="rgba(120,60,10,.92)"; hullPath(cx,SW/2-w/2,y-S*0.032,w,S*0.064,S*0.014); cx.fill(); hgText(t,SW/2,y+S*0.002,z,"#ffe27a","center",900,w*0.94); }; }
/* solange nichts läuft, alle vier Minuten nachsehen */
setInterval(()=>{ if(!document.hidden) updateCheck(); },240000);
