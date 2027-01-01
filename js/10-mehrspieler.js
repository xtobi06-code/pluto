// ---------- Mehrspieler -----------------------------------------
// Läuft über die room-Capability der Claude-Plattform: nur "presence" (jeder Spieler hält seinen eigenen Zustand aktuell).
// Kein Spieler steuert einen anderen – der Host (Ersteller) hält nur die Spiel-Einstellungen und entscheidet über den Ablauf.
const MP_COLORS=["#ff8a3d","#4fa8ff","#5ee07a","#ff6fd0","#ffd23f","#a77bff","#ff5050","#3ee0d0"];
/* Spielarten im Raum: „party“ trägt sich in 51-party.js ein; Trap Lab, Showdown und Comet Chase (70 bis 73) laufen im selben Raum */
const MP_MODES={};
const MP_CODE_CH="ABCDEFGHJKLMNPQRSTUVWXYZ";
const MP={api:null,apiState:"idle",apiP:null,room:null,code:"",fallback:false,myPeer:null,host:false,hcfg:null,cfg:null,
  remotes:new Map(),lastSeq:-1,inGame:false,countT:0,over:false,sendT:0,lobbySendT:0,lastPresJSON:"",ui:null,
  game:null,spec:null,
  name:"",color:0};
try{ const s=JSON.parse(localStorage.getItem("pluto_mp_v1")||"{}"); MP.name=(s.n||"").slice(0,14); MP.color=clamp(s.c|0,0,7); }catch(e){}
function mpSkinCol(id){ const i=SKINS.findIndex(s=>s.id===id); return i<0?0:i%8; }
function skinIconEl(id,px=30){ const c=document.createElement("canvas"), d=window.devicePixelRatio||1; c.width=c.height=Math.round(px*d); c.style.width=c.style.height=px+"px"; c.style.verticalAlign="middle"; c.style.position="static"; c.style.display="inline-block"; c.style.width=c.style.height=px+"px";
  const prev=cx; try{ cx=c.getContext("2d"); const k=c.height*0.92/(1.3*TS); cx.translate(c.width/2,c.height*0.98); cx.scale(k,k); drawAstronaut(0,0,{skin:id||"pluto",face:1,sqx:1,sqy:1,walk:0,air:false}); }catch(e){} cx=prev; return c; }
function mpSavePrefs(){ try{ localStorage.setItem("pluto_mp_v1",JSON.stringify({n:MP.name,c:MP.color})); }catch(e){} }
function mpSafeName(s){ return String(s||"").replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g,"").trim().slice(0,14); }
function mpMode(){ return MP.cfg?MP.cfg.m:"party"; }


// ---- Verbindung über den eigenen Pluto-Server (GitHub Pages) ------
// Bietet dieselben Funktionen wie die room-Capability von Claude: presence(), peers(), onPeers(), join(), leave().
const MP_SERVER=(()=>{ try{ const q=new URLSearchParams(location.search).get("server"); if(q&&/^ws:\/\/(localhost|127\.0\.0\.1):\d+$/.test(q)) return q; }catch(e){} return "wss://pluto.xtobi06.workers.dev"; })();
/* Geheimer Schlüssel dieses Geräts: Damit ist man nach App-Wechsel oder Neuladen wieder derselbe Spieler. Ein zweiter Tab bekommt einen eigenen */
const MP_KEY=(()=>{ const mk0=()=>{ const a=new Uint8Array(16); crypto.getRandomValues(a); return [...a].map(b=>b.toString(16).padStart(2,"0")).join(""); }; let k=null; try{ k=sessionStorage.getItem("pluto_key"); if(!k){ const q=JSON.parse(localStorage.getItem("pluto_key")||"null"); if(q&&/^[0-9a-f]{32}$/.test(q.k)&&Date.now()-q.t>2500) k=q.k; } if(!k) k=mk0(); sessionStorage.setItem("pluto_key",k); }catch(e){ k=k||mk0(); } return k; })();
function mpKeyBeat(){ try{ localStorage.setItem("pluto_key",JSON.stringify({k:MP_KEY,t:Date.now()})); if(MP.room&&MP.code&&!PT.solo) localStorage.setItem("pluto_room",JSON.stringify({c:MP.code,t:Date.now(),g:MP.inGame||coRoom()?1:0,co:coRoom()?1:0})); }catch(e){} }
function mpWsRoom(name){
  const R={my:{},myPeer:null,others:new Map(),arr:Object.freeze([]),handlers:new Set(),ws:null,open:false,closed:false,raf:0,beat:0,tries:0,bye:new Set(),lastIn:0};
  const rebuild=()=>{ const a=[]; if(R.myPeer) a.push(Object.freeze({peer:R.myPeer,sameTab:true,isMe:true,guest:false,presence:R.my}));
    for(const [p,v] of R.others) a.push(Object.freeze({peer:p,sameTab:false,isMe:false,guest:false,presence:v})); R.arr=Object.freeze(a);
    if(!R.raf) R.raf=requestAnimationFrame(()=>{ R.raf=0; for(const h of R.handlers) try{ h({peers:R.arr}); }catch(e){ console.error(e); } }); };
  const send=()=>{ if(R.open&&R.ws) try{ R.ws.send(JSON.stringify({t:"p",p:R.my})); }catch(e){} };
  const connect=()=>new Promise((res,rej)=>{ let ws; try{ ws=new WebSocket(MP_SERVER+"/room/"+name+"?k="+MP_KEY); }catch(e){ rej(e); return; } R.ws=ws; let settled=false;
    const to=setTimeout(()=>{ if(!settled){ settled=true; try{ws.close();}catch(e){} rej(new Error("timeout")); } },8000);
    ws.onmessage=ev=>{ if(R.ws!==ws) return; R.lastIn=performance.now(); let m; try{ m=JSON.parse(ev.data); }catch(e){ return; }
      if(m.t==="hello"){ if(typeof m.s==="number"&&(CLK.off==null||Math.abs(m.s-performance.now()-CLK.off)>900)){ CLK.s=[]; CLK.off=CLK.to=m.s-performance.now(); } MP.lastHostSeen=performance.now(); R.bye.clear(); R.feat=Array.isArray(m.f)?m.f:[]; if(R.feat.includes("clk")){ clearInterval(R.png); let k=0; const ping=()=>{ if(R.open) try{ R.ws.send(JSON.stringify({t:"ping",c:performance.now()})); }catch(e){} }; for(let i=0;i<6;i++) setTimeout(ping,60+i*140); R.png=setInterval(ping,2500); } R.myPeer=m.peer; R.others=new Map((m.peers||[]).filter(p=>p&&typeof p.peer==="string").map(p=>[p.peer,Object.freeze(p.p||{})])); R.open=true; R.tries=0; send(); rebuild(); if(!settled){ settled=true; clearTimeout(to); res(); } }
      else if(m.t==="u"&&typeof m.peer==="string"){ R.bye.delete(m.peer); R.others.set(m.peer,Object.freeze(m.p||{})); rebuild(); }
      else if(m.t==="m"&&typeof m.peer==="string"&&Array.isArray(m.m)){ if(R.onMove) R.onMove(m.peer,m.m); }
      else if(m.t==="pong"&&typeof m.s==="number") mpClockSample(+m.c||0,m.s);
      else if(m.t==="left"){ if(m.bye) R.bye.add(m.peer); R.others.delete(m.peer); rebuild(); } };
    ws.onclose=ev=>{ if(R.ws!==ws&&settled) return; R.open=false; if(ev&&ev.code===4000) R.closed=true; if(!settled){ settled=true; clearTimeout(to); rej(new Error("closed")); return; }
      if(!R.closed){ R.others.clear(); rebuild(); again(Math.min(5000,350*(++R.tries))); } };
  });
  const again=ms=>{ clearTimeout(R.rt); R.rt=setTimeout(()=>{ if(R.closed||R.open) return; connect().catch(()=>{ if(!R.closed) again(Math.min(5000,350*(++R.tries))); }); },ms); };
  /* zurück in der App: Uhr neu stellen, Leitung prüfen und notfalls sofort neu verbinden */ R.wake=()=>{ if(R.closed) return; CLK.s=[]; if(!R.open){ R.tries=0; again(0); return; } const t=performance.now(); try{ R.ws.send(JSON.stringify({t:"ping",c:t})); }catch(e){} setTimeout(()=>{ if(!R.closed&&R.lastIn<t){ const w=R.ws; R.open=false; R.ws=null; try{ w.close(4001); }catch(e){} R.others.clear(); rebuild(); again(0); } },1400); };
  document.addEventListener("visibilitychange",()=>{ if(!document.hidden) R.wake(); });
  R.beat=setInterval(send,4000); // Lebenszeichen: Server vergisst Zustände, wenn er schläft
  const api={ presence:async p=>{ const n=Object.assign({},R.my); for(const k in p){ if(p[k]===null) delete n[k]; else n[k]=p[k]; } R.my=Object.freeze(n); send(); rebuild(); },
    peers:()=>R.arr, canMove:()=>R.open&&!!R.feat&&R.feat.includes("m"), move:a=>{ if(R.open) try{ R.ws.send(JSON.stringify({t:"m",m:a})); }catch(e){} }, onMove:fn=>{ R.onMove=fn; }, onPeers:(fn,onErr)=>{ R.handlers.add(fn); setTimeout(()=>fn({peers:R.arr}),0); return ()=>R.handlers.delete(fn); },
    connected:()=>R.open, isBye:p=>R.bye.has(p), leave:async()=>{ R.closed=true; clearInterval(R.beat); clearInterval(R.png); try{ R.ws.close(1000); }catch(e){} },
    join:async n=>{ if(!/^[a-z0-9][a-z0-9_.-]{0,47}$/.test(n)) throw {code:"invalid_argument"}; const r=mpWsRoom(n); await r.ready; return r.api; } };
  return {api,ready:connect()};
}
// ---- Gemeinsame Uhr ----------------------------------------------
// Jedes Gerät misst Laufzeit und Abweichung zur Server-Uhr (Ping/Pong). Es gilt die Messung mit der kürzesten Laufzeit, sie ist die genaueste.
// Alles, was für alle gleichzeitig passieren soll (Start, Fallen, Meteore), hängt an mpClock() und muss deshalb nie verschickt werden.
const CLK={off:null,to:null,s:[],rtt:null};
function mpClockSample(c,srv){ const now=performance.now(), rtt=now-c; if(!(rtt>=0&&rtt<4000)) return; CLK.s.push([rtt,srv+rtt/2-now]); if(CLK.s.length>14) CLK.s.shift(); const b=CLK.s.reduce((a,q)=>q[0]<a[0]?q:a); CLK.rtt=b[0]; CLK.to=b[1]; if(CLK.off==null||Math.abs(CLK.to-CLK.off)>120) CLK.off=CLK.to; }
function mpClock(){ return CLK.off!=null?performance.now()+CLK.off:Date.now(); }
function mpClockTick(){ if(CLK.off!=null&&CLK.to!=null) CLK.off+=clamp(CLK.to-CLK.off,-0.5,0.5); }
// ---- Verbindung -------------------------------------------------
function mpApi(){
  if(MP.apiP) return MP.apiP;
  MP.apiState="wait"; MP.apiStart=performance.now();
  MP.apiP=(async()=>{
    try{ let r=null;
      if(window.claude&&typeof window.claude.use==="function"){ r=await window.claude.use("room"); MP.via="claude"; }
      else { const w=mpWsRoom("lobby"); await w.ready; r=w.api; MP.via="server"; }
      if(!r){ MP.apiState="none"; return null; }
      MP.api=r; MP.apiState="ok";
      r.onPeers(()=>mpLobbyChanged(),e=>{ MP.apiState="none"; mpRenderUI(); });
      return r;
    }catch(e){ MP.apiState="none"; return null; }
    finally{ mpRenderUI(); }
  })();
  return MP.apiP;
}
function mpLobbyChanged(){ if(MP.fallback) mpRoomChanged(); }

// Gruppe = eigener benannter Raum; geht das nicht, läuft das Spiel im gemeinsamen Raum (Feld rm filtert)
async function mpEnterRoom(code,asHost){
  const api=await mpApi(); if(!api){ mpRenderUI(); return; }
  if(MP.room) await mpLeaveRoom(true);
  MP.code=code; MP.host=!!asHost; MP.he=0; MP.lastHostSeen=performance.now(); MP.lastSeq=-1; MP.remotes.clear(); MP.cfg=null; MP.myPeer=null; MP.hostPeer=null;
  MP.hcfg=asHost?{m:CO.want?"coop":"party",l:"A1",en:0,seq:0,ph:"lobby"}:null;
  let r=null;
  try{ r=await api.join("pluto-"+code.toLowerCase()); MP.fallback=false; }
  catch(e){ MP.fallback=true; r={presence:p=>api.presence({rm:code,gm:p}),peers:()=>api.peers().filter(p=>p.presence&&p.presence.rm===code).map(p=>({peer:p.peer,sameTab:p.sameTab,isMe:p.isMe,guest:p.guest,presence:p.presence.gm||{}})),
      onPeers:fn=>api.onPeers(()=>fn()),leave:()=>api.presence({rm:null,gm:null})}; }
  MP.room=r; if(r.onMove) r.onMove((peer,m)=>{ if(m[0]===9e9){ ptBotMoves(peer,m); return; } if(m[0]===8e9){ coGot(peer,m); return; } const q=MP.remotes.get(peer); /* noch aus dem vorigen Minispiel: gehört nicht in diese Arena */ if(m[8]&&ptOn()&&PT.cur&&m[8]!==PT.cur.s%1e6) return; if(q){ mpPush(q,m,true); const z=q.buf[q.buf.length-1]; if(z&&z.t===m[7]){ z.pl=m[9]>=0?m[9]:null; z.px=m[10]; z.xb=m.length>11?[+m[11]||0,+m[12]||0,+m[13]||0]:null; } } }); MP.unsub=r.onPeers(()=>mpRoomChanged(),()=>{ mpToast("Lost connection to the room"); });
  mpSendPresence(true); MP.ui="room"; mpRenderUI();
}
async function mpLeaveRoom(silent){
  try{ localStorage.removeItem("pluto_room"); }catch(e){}
  const r=MP.room; MP.room=null; MP.inGame=false; MP.over=false; MP.remotes.clear(); MP.cfg=null; MP.hcfg=null; MP.host=false; MP.spec=null;
  if(MP.unsub){ try{MP.unsub();}catch(e){} MP.unsub=null; }
  if(r){ try{ await r.leave(); }catch(e){} }
  if(MP.api){ try{ await MP.api.presence({g:null}); }catch(e){} }
  if(!silent){ MP.ui=null; const m=PT.mode; showParty(); PT.mode=m; }
}
function mpParticipants(){ // alle im Raum, ich eingeschlossen
  const out=[{peer:MP.myPeer||"me",me:true,pres:MP.lastPres||{}}];
  for(const r of MP.remotes.values()) out.push({peer:r.peer,me:false,pres:r.pres,r});
  return out; }
function mpRoomChanged(){
  if(!MP.room) return;
  const now=performance.now(), seen=new Set();
  for(const p of MP.room.peers()){
    if(p.sameTab){ MP.myPeer=p.peer; continue; }
    const pr=p.presence||{}; if(pr.v!==1) continue; seen.add(p.peer);
    let r=MP.remotes.get(p.peer); if(!r){ r={peer:p.peer,buf:[],off:null,lastT:null,pres:{},x:0,y:0,vis:false}; MP.remotes.set(p.peer,r); }
    if(pr!==r.pres){ r.pres=pr; mpSample(r,pr,now); }
  }
  const party=MP.inGame&&MP.cfg&&MP.cfg.m==="party"; for(const [k,r] of [...MP.remotes]){ if(r.isBot) continue; if(seen.has(k)){ r.away=0; r.bye=0; continue; } if(!r.away) r.away=now; if(MP.room.isBye&&MP.room.isBye(k)) r.bye=1; if(!party&&(r.bye||!MP.room.isBye||now-r.away>12000)) MP.remotes.delete(k); }
  mpElectHost();
}
/* Der Gastgeber hat sich verabschiedet oder ist als Gast zurück: Dann muss niemand vier Sekunden auf ihn warten */
function mpHostQuit(){ const h=MP.hostPeer, r=h&&MP.remotes.get(h); return !!(h&&h!==MP.myPeer&&MP.room&&(MP.room.isBye&&MP.room.isBye(h)||r&&!r.away&&r.pres.v&&r.pres.h!==1)); }
function mpElectHost(){
  if(MP.room&&MP.room.connected&&!MP.room.connected()) return; /* selbst gerade ohne Verbindung: nichts entscheiden */
  // Host = wer h:1 trägt; bei zwei Hosts gewinnt die höhere Host-Epoche (he), dann die kleinere Kennung.
  const cand=[...MP.remotes.values()].filter(r=>r.pres.h===1&&!r.away&&!r.isBot&&!(coRoom()&&coStill(r))).map(r=>({peer:r.peer,he:r.pres.he|0}));
  if(MP.host&&MP.myPeer) cand.push({peer:MP.myPeer,he:MP.he|0});
  cand.sort((a,b)=>b.he-a.he||(a.peer<b.peer?-1:a.peer>b.peer?1:0));
  let hp=cand.length?cand[0].peer:null; const now=performance.now();
  if(hp){ MP.lastHostSeen=now; }
  else if(now-(MP.lastHostSeen||0)>(mpHostQuit()?400:4000)){ // Host länger als 4 s weg (kurzes App-Wechseln zählt nicht) oder ausdrücklich gegangen → der kleinste übernimmt, der den Stand der Partie kennt. Wer gerade erst (wieder) hereinkommt, würde sonst mit einer leeren Runde weitermachen
    const kn=[...MP.remotes.values()].filter(r=>!r.away&&!r.isBot), all=kn.filter(r=>r.pres.k!==0).map(r=>r.peer); if(MP.myPeer&&MP.cfg) all.push(MP.myPeer); if(!all.length){ all.push(...kn.map(r=>r.peer)); if(MP.myPeer) all.push(MP.myPeer); } all.sort(); hp=all[0]||null;
    if(hp&&hp===MP.myPeer&&!MP.host){ MP.host=true; MP.he=((MP.cfg&&MP.cfg.he)|0)+1; MP.hcfg=Object.assign({m:CO.want?"coop":"party",l:"A1",en:0,seq:0,ph:"lobby"},MP.cfg||{},{he:MP.he}); MP.lastHostSeen=now; mpSendPresence(true); mpHostChanged(); } }
  else hp=MP.hostPeer&&!MP.remotes.has(MP.hostPeer)&&MP.hostPeer!==MP.myPeer?null:MP.hostPeer;
  if(MP.host&&hp&&hp!==MP.myPeer&&MP.myPeer){ MP.host=false; MP.hcfg=null; mpHostChanged(); }
  const old=MP.cfg;
  if(MP.host) MP.cfg=MP.hcfg; else { const r=hp&&MP.remotes.get(hp); if(r&&r.pres.cfg&&typeof r.pres.cfg==="object"&&r.pres.cfg!==MP.rawCfg){ const nc=mpCleanCfg(r.pres.cfg);
      if(!MP.cfg||mpCfgRank(nc)>=mpCfgRank(MP.cfg)||nc.seq<MP.cfg.seq-1||(nc.he|0)>(MP.cfg.he|0)){ MP.rawCfg=r.pres.cfg; MP.cfg=nc; } } }
  MP.hostPeer=hp;
  if(MP.cfg&&MP.cfg!==old) mpCfgChanged(old);
}
function mpHostChanged(){ if(MP.ui==="room") mpRenderRoom(); }
function mpCfgRank(c){ return c.seq*10+({lobby:0,count:1,play:2,end:3}[c.ph]||0)+(c.ph==='lobby'&&c.back?4:0); }
function mpCleanCfg(c){ return {m:MP_MODES[c.m]?c.m:"party",l:typeof c.l==="string"?c.l.slice(0,8):"A1",en:c.en?1:0,seq:c.seq|0,ph:["lobby","count","play","end"].includes(c.ph)?c.ph:"lobby",
  back:c.back?1:0,he:c.he|0,t0:typeof c.t0==="number"&&isFinite(c.t0)?c.t0:null,pa:typeof ptClean==="function"?ptClean(c.pa):null}; }
function mpSample(r,pr,now){
  r.n=mpSafeName(pr.n)||"Player"; r.c=clamp(pr.c|0,0,7);
  const s=pr.s; if(!Array.isArray(s)||typeof pr.t!=="number"||pr.t===r.lastT) return; r.lastT=pr.t;
  const off=now-pr.t; r.off=(r.off==null||off<r.off)?off:r.off+(off-r.off)*0.02;
  mpPush(r,[...s.slice(0,7),pr.t],false);
  // Münzen anderer Spieler (Münzjagd)
}
/* ein Bewegungspunkt; abs: Zeit in der gemeinsamen Uhr, dann ist die Laufzeit genau bekannt */
function mpPush(r,s,abs){ const b=r.buf, l=b[b.length-1], q={t:+s[7]||0,abs,x:+s[0]||0,y:+s[1]||0,f:s[2]<0?-1:1,fl:s[3]|0,w:+s[4]||0,vx:clamp(+s[5]||0,-40,40),vy:clamp(+s[6]||0,-40,40)}; if(l&&l.abs===abs&&q.t<l.t) return; b.push(q); if(b.length>44) b.shift(); if(abs){ /* wie alt Nachrichten dieses Spielers hier ankommen */ const a=clamp((mpClock()-q.t)/1000,0,1); r.lag=r.lag==null?a:r.lag+(a-r.lag)*(a>r.lag?0.25:0.02); } }
/* wo die Figur ohne das neue Paket jetzt stünde */
function mpAhead(d,r,dt){ const l=r.lc; return l?[d.x+l.vx*dt/1000,d.y]:[d.x,d.y]; }
/* Wo steht die Figur s Sekunden nach dem letzten Paket? Gerechnet wird Schritt für Schritt mit der Physik des Spiels. Mit bloßer Geschwindigkeit mal Zeit fiel sie bei
   Verzögerung durch schwebende Plattformen und sprang danach mehrere Felder zurück */
function mpFore(c,s){ if(!L||c.fl&6||s<=0) return [c.x,c.y]; const v=Math.abs(c.vx), d=v>0.3?Math.sign(c.vx):0, q={x:c.x,y:c.y,vx:c.vx,vy:c.vy,ground:!!(c.fl&256),jumps:0}; for(let t=s;t>1e-4;t-=TICK){ ptSim(q,d,false,Math.min(TICK,t),d?v:RUN); /* wer läuft, bleibt oben: An der Kante springen fast alle ab, ein vorhergesagter Sturz müsste gleich wieder zurückgenommen werden */ if(c.fl&256){ q.y=c.y; q.vy=0; q.ground=true; } } return [q.x,q.y]; }
/* Schneller als hier kann sich im Spiel niemand bewegen. Jede Korrektur bleibt darunter und ist deshalb höchstens ein zügiges Gleiten, nie ein Sprung */
function mpGlide(a,q,dt){ if(!a) return q; const m=0.027*Math.max(4,dt), x=q.x-a.x, y=q.y-a.y, w=Math.hypot(x,y); if(w>m){ q.x=a.x+x*m/w; q.y=a.y+y*m/w; } return q; }
function mpRemotePos(r,now){
  // Vorausschätzung aus dem letzten Paket, weich nachgeführt → Mitspieler erscheinen fast dort, wo sie wirklich sind
  const b=r.buf; if(!b.length) return null; const c=b[b.length-1];
  const age=c.abs?clamp((mpClock()-c.t)/1000+0.02,0,0.27):clamp((now-r.off-c.t)/1000+0.04,0,0.15), [tx,ty]=mpFore(c,age);
  /* Vorhergesagte Stelle plus Restfehler, der nach jedem neuen Paket schnell ausklingt: kein Nachhinken bei gleichmäßiger Bewegung, kein Ruckeln bei Korrekturen */
  const d=r.disp, dt=clamp(now-(r.dt0||now),0,100); r.dt0=now; /* nur beim Ausscheiden und Wiedereinsteigen darf die Figur den Ort sofort wechseln */ const neu=!d||(c.fl^(r.lfl||0))&6; if(neu){ r.ex=r.ey=0; } else if(c!==r.lc){ const a=mpAhead(d,r,dt); r.ex=a[0]-tx; r.ey=a[1]-ty; if(c.fl&256&&!(r.lfl&256)) r.ey*=0.5; } r.lc=c; r.lfl=c.fl; /* große Abweichungen gleiten etwas länger, statt in einem Bild zu springen */ const k=Math.exp(-dt/(45+28*Math.min(2.5,Math.hypot(r.ex||0,r.ey||0)))); r.ex=(r.ex||0)*k; r.ey=(r.ey||0)*k;
  r.pv=[tx,ty]; r.disp=mpGlide(neu?null:d,{x:tx+r.ex,y:ty+r.ey},dt); r.ex=r.disp.x-tx; r.ey=r.disp.y-ty;
  return {x:r.disp.x,y:r.disp.y,f:c.f,fl:c.fl,w:c.w}; }
// ---- eigene Presence --------------------------------------------
function mpBuildPresence(){
  const p={v:1,n:MP.name||"Player",c:mpSkinCol(curSkin()),h:MP.host?1:0,he:MP.host?(MP.he|0):null,k:MP.cfg?1:0,st:"lobby",cfg:MP.host?MP.hcfg:null,s:null,t:null,sk:curSkin(),gn:curBlaster(),bu:COSM.buddy.cur(),jt:COSM.jet.cur(),rk:COSM.rocket.cur()};
  if(MP.inGame&&P&&L){
    p.st=P.win?"done":"play";
    const fl=(!P.ground&&!P.dead?1:0)|(P.dead?2:0)|(P.hidden||P.win&&!coOn()?4:0)|(P.shield?8:0)|(P.blaster?16:0)|(P.nova>0?32:0)|(P.shoes>0?64:0)|(P.boost>0||P.jetT>0&&COSM.jet.cur()!=="std"?128:0)|(P.ground?256:0)|(P.mega>0?512:0);
    p.s=[Math.round(P.x*100)/100,Math.round(P.y*100)/100,P.face,fl,Math.round(P.walk*100)/100,Math.round(P.vx*10)/10,Math.round(P.vy*10)/10]; p.t=Math.round(performance.now());
    
  }
  return p; }
function mpSendPresence(force){
  if(!MP.room) return; const now=performance.now();
  if(!force&&now-MP.sendT<(MP.inGame?50:400)) return; MP.sendT=now;
  const p=mpBuildPresence(); MP.lastPres=p; if(MP.inGame&&MP.room.canMove&&MP.room.canMove()&&CLK.off!=null){ if(p.s) mpSendMove(true); p.s=null; p.t=null; } const j=JSON.stringify(p); if(!force&&j===MP.lastPresJSON) return; MP.lastPresJSON=j;
  MP.room.presence(p).catch(()=>{});
}

/* Bewegung läuft getrennt vom übrigen Zustand: 30-mal je Sekunde, bei Sprung, Landung oder Richtungswechsel sofort */
function mpSendMove(force){ if(!MP.inGame||!P||!L||!MP.room||!MP.room.canMove||!MP.room.canMove()||CLK.off==null) return; const now=performance.now(), key=(P.ground?1:0)|(P.dead?2:0)|(P.hidden?4:0)|(P.vx>0.5?8:P.vx<-0.5?16:0)|(P.vy<-1?32:0)|(P.airJumps?64:0)|(P.face>0?128:0), gap=now-(MP.moveT||0); if(!force&&gap<(key!==MP.moveKey?14:33)) return; if(force&&gap<14) return;
  const r2=v=>Math.round(v*100)/100, fl=(!P.ground&&!P.dead?1:0)|(P.dead?2:0)|(P.hidden||P.win&&!coOn()?4:0)|(P.shield?8:0)|(P.blaster?16:0)|(P.nova>0?32:0)|(P.shoes>0?64:0)|(P.boost>0||P.jetT>0&&COSM.jet.cur()!=="std"?128:0)|(P.ground?256:0)|(P.mega>0?512:0); const m=[r2(P.x),r2(P.y),P.face,fl,r2(P.walk),r2(P.vx+(PT.kx||0)),r2(P.vy)];
  /* wer still steht, meldet sich nur noch als Lebenszeichen: Beim Lesen und Warten liefen sonst 30 gleiche Nachrichten je Sekunde über den Server */ const still=!m[5]&&!m[6]&&MP.moveL&&MP.moveR===MP.room&&m.every((v,i)=>v===MP.moveL[i]); if(still&&gap<300) return;
  MP.moveT=now; MP.moveKey=key; MP.moveL=m; MP.moveR=MP.room; MP.room.move([...m,Math.round(mpClock()),ptOn()&&PT.cur?PT.cur.s%1e6:0,...(coOn()?[...(P.plat&&P.ground&&P.plat.id!=null?[P.plat.id,Math.round((P.x-P.plat.x)*100)/100]:[-1,0]),...coZst()]:[])]); }
// ---- Host -------------------------------------------------------
function mpHostSet(patch){ if(!MP.host) return; const old=MP.hcfg; MP.hcfg=Object.assign({},MP.hcfg,patch); MP.cfg=MP.hcfg; mpCfgChanged(old); mpSendPresence(true); }
/* Start und Leitung übernehmen die Spielarten (51-party.js, 70-modi.js) */
function mpHostStart(){}
function mpHostTick(dt){}

// ---- Spielablauf (alle) ----------------------------------------
function mpCfgChanged(old){
  const c=MP.cfg; if(!c) return;
  if(c.ph==="play"&&c.seq!==MP.lastSeq){ MP.lastSeq=c.seq; mpBeginGame(c,false); }
  else if(c.ph==="lobby"&&MP.inGame){ MP.inGame=false; MP.over=false; MP.ui="room"; mpRenderUI(); }
}
function mpBeginGame(c,count){}
/* Kampagne zu zweit (81-koop.js). mpA: Mehrspieler in einer Arena, also ohne die Regeln der Kampagne */
function coOn(){ return MP.inGame&&!!MP.cfg&&MP.cfg.m==="coop"; }
function mpA(){ return MP.inGame&&!coOn(); }
// pro Bild
function mpTick(dt){
  mpClockTick(); if(!MP.room) return; if(!MP.host&&performance.now()-(MP.elT||0)>1000){ MP.elT=performance.now(); if(MP.cfg&&MP.myPeer&&!MP.fallback) mpElectHost(); } if(performance.now()-(MP.kbT||0)>1000){ MP.kbT=performance.now(); mpKeyBeat(); if(!(MP.inGame&&mpMode()==="party")) for(const [k,r] of [...MP.remotes]) if(!r.isBot&&r.away&&performance.now()-r.away>12000) MP.remotes.delete(k); }
  const now=performance.now();
  for(const r of MP.remotes.values()) r.cur=MP.inGame?mpRemotePos(r,now):null;
  if(MP.inGame){
    MP.spec=null;
  }
  if(MP.host) mpHostTick(dt);
  mpSendMove(false); mpSendPresence(false);
}
function mpRunK(){ return 1; }
// ---- Reste, die das Spiel an vielen Stellen fragt ---------------
/* Levels werden nur allein gespielt; im Raum laufen eigene Arenen ohne Gegner und Bosse */
function mpRemoteFeet(){ const a=[]; if(MP.inGame) for(const r of MP.remotes.values()){ const q=r.cur; if(q&&!(q.fl&(2|4))) a.push({x:q.x,y:q.y,ground:!!(q.fl&256)}); } return a; }
function mpCanStep(){ return !MP.inGame||(MP.countT<=0&&!MP.over&&MP.cfg&&MP.cfg.ph!=="end"); }

// ---- Zeichnen ---------------------------------------------------
function mpDrawRemotes(ox,oy){
  if(!MP.inGame) return; const t=performance.now()/1000, c=MP.cfg;
  for(const r of MP.remotes.values()){ const q=r.cur; if(!q||(q.fl&4)) continue;
    const sx=(q.x-ox)*TS, sy=(q.y-oy)*TS; r.vis=sx>-TS&&sx<SW+TS&&sy>-TS*0.2&&sy<SH+TS*1.2; if(!r.vis) continue;
    const it=c&&c.m==="tag"&&c.it===r.peer&&performance.now()-MP.itSince>2000;
    if(it){ const gl=cx.createRadialGradient(sx,sy-TS*0.66,0,sx,sy-TS*0.66,TS*1.05); gl.addColorStop(0,"rgba(255,60,60,.55)"); gl.addColorStop(1,"rgba(255,60,60,0)"); cx.fillStyle=gl; cx.beginPath(); cx.arc(sx,sy-TS*0.66,TS*1.05,0,7); cx.fill(); }
    if(r.pres){ if(!(q.sy<0.6)) drawBuddyWorld(r.pres.bu,r.bud||(r.bud={}),q.x,q.y,q.f,!!(q.fl&2),ox,oy); if(q.fl&128&&r.pres.jt) jetEmit(r.pres.jt,q.x,q.y,q.f,1,r.peer); }
    cx.save(); if(q.fl&2){ cx.globalAlpha=0.5; cx.translate(sx,sy-TS*0.5); cx.rotate(t*6); cx.translate(-sx,-(sy-TS*0.5)); }
    drawAstronaut(sx,sy,{skin:r.pres&&r.pres.sk,jet:r.pres&&r.pres.jt,big:true,face:q.f,sqx:q.sx||1,sqy:q.sy||1,walk:q.w,air:!!(q.fl&1),boost:q.fl&128?0.8:0,blink:((t*60+r.peer.length*37)|0)%220<6,blaster:!!(q.fl&16),gun:r.pres&&r.pres.gn,mega:!!(q.fl&512),shoes:!!(q.fl&64),nova:!!(q.fl&32),acc:mpTagCol(r)});
    cx.restore();
    if(q.fl&8){ const R=TS*0.86, gl=cx.createRadialGradient(sx,sy-TS*0.66,R*0.6,sx,sy-TS*0.66,R); gl.addColorStop(0,"rgba(143,233,255,0)"); gl.addColorStop(0.85,"rgba(143,233,255,.35)"); gl.addColorStop(1,"rgba(200,250,255,.7)"); cx.fillStyle=gl; cx.beginPath(); cx.arc(sx,sy-TS*0.66,TS*0.86,0,7); cx.fill(); }
    if(!q.sx||q.fx) mpNameTag(sx,sy-TS*1.42,r.n,mpTagCol(r),it?"IT":null);
  }
  if(c&&c.m==="tag"&&c.it===MP.myPeer&&P&&!P.hidden){ const ix=lerp(P.ox,P.x,1), sx=(ix-ox)*TS, sy=(P.y-oy)*TS; cx.strokeStyle=`rgba(255,70,70,${0.6+0.3*Math.sin(t*8)})`; cx.lineWidth=TS*0.07; cx.beginPath(); cx.arc(sx,sy-TS*0.66,TS*0.92,0,7); cx.stroke(); }
}
/* Punkt im Namensschild: in der Party die Spielerfarbe, in Teamspielen die Farbe der Mannschaft */
function mpTagCol(r){ if(!ptOn()||!PT.cur) return MP_COLORS[(r?r.c:MP.color)||0]; const id=r?r.peer:ptMe(); return PT.cur.G.team?PT_TEAM[ptTeam(id)]:ptCol(id); }
function mpNameTag(x,y,n,col,extra){ cx.save(); cx.font=font(TS*0.3,800); cx.textAlign="center"; cx.textBaseline="middle"; const w=cx.measureText(n).width+TS*0.36;
  cx.fillStyle="rgba(16,26,82,.62)"; rr(cx,x-w/2,y-TS*0.2,w,TS*0.4,TS*0.2); cx.fill(); cx.fillStyle=col; cx.beginPath(); cx.arc(x-w/2+TS*0.17,y,TS*0.07,0,7); cx.fill();
  cx.fillStyle="#fff"; cx.fillText(n,x+TS*0.06,y+TS*0.01);
  if(extra){ cx.font=font(TS*0.24,900); cx.fillStyle="#ff6060"; cx.fillText(extra,x,y-TS*0.36); } cx.restore(); }
function mpDrawHUD(){}

// ---- Menüs ------------------------------------------------------
function mpToast(t){ MP.toast=t; }
function mpRenderUI(){ if(MP.ui==="room") mpRenderRoom(); }
/* ein Raum hat keine eigene Seite: Freunde stehen im Menü der gewählten Spielart (58-party-freunde.js) */
function mpRenderRoom(){ if(UI.style.display==="flex"&&state==="party") return; ptLobby(); }
