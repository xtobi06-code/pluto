// ---------- Mehrspieler -----------------------------------------
// Läuft über die room-Capability der Claude-Plattform: nur "presence" (jeder Spieler hält seinen eigenen Zustand aktuell).
// Kein Spieler steuert einen anderen – der Host (Ersteller) hält nur die Spiel-Einstellungen und entscheidet Fänger/Ende.
const MP_COLORS=["#ff8a3d","#4fa8ff","#5ee07a","#ff6fd0","#ffd23f","#a77bff","#ff5050","#3ee0d0"];
const MP_COLOR_N=["Orange","Blue","Green","Pink","Yellow","Purple","Red","Teal"];
const MP_MODES={
  koop:{n:"Co-op",s:"Reach the goal together",d:"Play through the level together. Stars and checkpoints count for everyone; whoever dies respawns at a teammate. Jumping on heads gives extra height.",arena:false,en:1},
  race:{n:"Race",s:"The rocket is one seat short",d:"Everyone starts at once. The rocket has one seat fewer than there are players – whoever is too late has to take the escape pod.",arena:false,en:1},
  tag:{n:"Tag",s:"Don’t be “it”",d:"Whoever is “it” glows red, is a bit faster and has to touch the others. Doors at the edges take you to the other side: just run into the wall. Whoever was “it” the shortest wins.",arena:true,en:0,time:150}};
const MP_ARENAS=window.PLUTO_DATA.arenas;
const MP_CODE_CH="ABCDEFGHJKLMNPQRSTUVWXYZ";
const MP={api:null,apiState:"idle",apiP:null,room:null,code:"",fallback:false,myPeer:null,host:false,hcfg:null,cfg:null,
  remotes:new Map(),lastSeq:-1,inGame:false,countT:0,over:false,sendT:0,lobbySendT:0,lastPresJSON:"",ui:null,
  game:null,spec:null,lastTg:{},tagCd:0,tgN:0,tg:null,cc:[],flash:null,ek:[],bh:[0,0],lastBh:{},gh:[0,0],lastGh:{},itSince:0,bk:[],ic:[],icSeen:null,
  name:"",color:0};
try{ const s=JSON.parse(localStorage.getItem("pluto_mp_v1")||"{}"); MP.name=(s.n||"").slice(0,14); MP.color=clamp(s.c|0,0,7); }catch(e){}
function mpSkinCol(id){ const i=SKINS.findIndex(s=>s.id===id); return i<0?0:i%8; }
function skinIconEl(id,px=30){ const c=document.createElement("canvas"), d=window.devicePixelRatio||1; c.width=c.height=Math.round(px*d); c.style.width=c.style.height=px+"px"; c.style.verticalAlign="middle"; c.style.position="static"; c.style.display="inline-block"; c.style.width=c.style.height=px+"px";
  const prev=cx; try{ cx=c.getContext("2d"); const k=c.height*0.92/(1.3*TS); cx.translate(c.width/2,c.height*0.98); cx.scale(k,k); drawAstronaut(0,0,{skin:id||"pluto",face:1,sqx:1,sqy:1,walk:0,air:false}); }catch(e){} cx=prev; return c; }
/* gezeichnete Symbole für Spielarten, Gastgeber und Plätze */
function mpIc(k,px=20){ const c=document.createElement("canvas"), d=window.devicePixelRatio||1, R=Math.round(px*d); c.width=c.height=R; c.style.cssText=`position:static;display:inline-block;width:${px}px;height:${px}px;vertical-align:-0.22em`; const prev=cx, q=R/2; try{ cx=c.getContext("2d"); const g=cx; g.lineCap=g.lineJoin="round"; if(k[0]==="m"&&k.length===2){ ptMedal(+k[1],q,q,q*0.92); }
  else if(k==="party") icStar(g,q,q,q*0.92); else if(k==="koop") heartPath(g,q,q*0.98,q*0.62,true);
  else if(k==="race"){ g.strokeStyle="#dbe4ff"; g.lineWidth=R*0.1; g.beginPath(); g.moveTo(R*0.2,R*0.1); g.lineTo(R*0.2,R*0.92); g.stroke(); for(let i=0;i<4;i++) for(let j=0;j<3;j++){ g.fillStyle=(i+j)%2?"#fff6e0":"#ff8a2a"; g.fillRect(R*(0.27+i*0.16),R*(0.12+j*0.15),R*0.165,R*0.155); } }
  else if(k==="tag"){ for(const [r,f] of [[0.92,"#ff5a72"],[0.62,"#fff6e0"],[0.32,"#ff5a72"]]) sOval(g,q,q,q*r,q*r,f); }
  else if(k==="crown"){ wPoly(g,"#ffd45a",[R*0.1,R*0.78,R*0.06,R*0.26,R*0.32,R*0.5,R*0.5,R*0.14,R*0.68,R*0.5,R*0.94,R*0.26,R*0.9,R*0.78]); g.fillStyle="#e09a1c"; g.fillRect(R*0.12,R*0.7,R*0.76,R*0.12); } }catch(e){} cx=prev; return c; }
function mpSavePrefs(){ try{ localStorage.setItem("pluto_mp_v1",JSON.stringify({n:MP.name,c:MP.color})); }catch(e){} }
function mpSafeName(s){ return String(s||"").replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g,"").trim().slice(0,14); }
function mpMode(){ return MP.cfg?MP.cfg.m:"koop"; }
function mpLevelSrc(key){ if(key&&key[0]==="A"){ const a=MP_ARENAS.find(a=>a.id===key)||MP_ARENAS[0]; return {src:decodeLevel(a),idx:-1,name:a.n}; }
  const i=LV_BY_ID[key]; if(i==null) return {src:decodeLevel(LEVELS[0]),idx:0,name:LEVELS[0].n}; return {src:decodeLevel(LEVELS[i]),idx:i,name:LEVELS[i].n}; }
function mpLevelName(key){ if(!key) return ""; if(key[0]==="A"){ const a=MP_ARENAS.find(a=>a.id===key); return a?"Arena "+a.n:key; } const i=LV_BY_ID[key]; return i==null?key:LEVELS[i].n.replace(/\s+/," "); }


// ---- Verbindung über den eigenen Pluto-Server (GitHub Pages) ------
// Bietet dieselben Funktionen wie die room-Capability von Claude: presence(), peers(), onPeers(), join(), leave().
const MP_SERVER=(()=>{ try{ const q=new URLSearchParams(location.search).get("server"); if(q&&/^ws:\/\/(localhost|127\.0\.0\.1):\d+$/.test(q)) return q; }catch(e){} return "wss://pluto.xtobi06.workers.dev"; })();
/* Geheimer Schlüssel dieses Geräts: Damit ist man nach App-Wechsel oder Neuladen wieder derselbe Spieler. Ein zweiter Tab bekommt einen eigenen */
const MP_KEY=(()=>{ const mk0=()=>{ const a=new Uint8Array(16); crypto.getRandomValues(a); return [...a].map(b=>b.toString(16).padStart(2,"0")).join(""); }; let k=null; try{ k=sessionStorage.getItem("pluto_key"); if(!k){ const q=JSON.parse(localStorage.getItem("pluto_key")||"null"); if(q&&/^[0-9a-f]{32}$/.test(q.k)&&Date.now()-q.t>2500) k=q.k; } if(!k) k=mk0(); sessionStorage.setItem("pluto_key",k); }catch(e){ k=k||mk0(); } return k; })();
function mpKeyBeat(){ try{ localStorage.setItem("pluto_key",JSON.stringify({k:MP_KEY,t:Date.now()})); if(MP.room&&MP.code&&!PT.solo) localStorage.setItem("pluto_room",JSON.stringify({c:MP.code,t:Date.now(),g:MP.inGame?1:0})); }catch(e){} }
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
function mpOpenGames(){
  if(!MP.api) return [];
  const out=[]; for(const p of MP.api.peers()){ const g=p.presence&&p.presence.g; if(!g||p.sameTab||typeof g.c!=="string") continue; if(!/^[A-Z]{4}$/.test(g.c)) continue;
    out.push({code:g.c,m:MP_MODES[g.m]?g.m:"koop",l:String(g.l||"").slice(0,40),n:mpSafeName(g.n)||"Someone",k:clamp(g.k|0,1,99),ph:g.ph==="lobby"?"lobby":"play"}); }
  return out; }
function mpLobbyChanged(){ if(MP.ui==="menu") mpRenderGames(); if(MP.fallback) mpRoomChanged(); }

// Gruppe = eigener benannter Raum; geht das nicht, läuft das Spiel im gemeinsamen Raum (Feld rm filtert)
async function mpEnterRoom(code,asHost){
  const api=await mpApi(); if(!api){ mpRenderUI(); return; }
  if(MP.room) await mpLeaveRoom(true);
  MP.code=code; MP.host=!!asHost; MP.he=0; MP.lastHostSeen=performance.now(); MP.lastSeq=-1; MP.remotes.clear(); MP.cfg=null; MP.myPeer=null; MP.lastTg={};
  MP.hcfg=asHost?{m:"koop",l:"1-1",en:1,seq:0,ph:"lobby",it:null,its:0,tl:null,res:null}:null;
  let r=null;
  try{ r=await api.join("pluto-"+code.toLowerCase()); MP.fallback=false; }
  catch(e){ MP.fallback=true; r={presence:p=>api.presence({rm:code,gm:p}),peers:()=>api.peers().filter(p=>p.presence&&p.presence.rm===code).map(p=>({peer:p.peer,sameTab:p.sameTab,isMe:p.isMe,guest:p.guest,presence:p.presence.gm||{}})),
      onPeers:fn=>api.onPeers(()=>fn()),leave:()=>api.presence({rm:null,gm:null})}; }
  MP.room=r; if(r.onMove) r.onMove((peer,m)=>{ if(m[0]===9e9){ ptBotMoves(peer,m); return; } const q=MP.remotes.get(peer); if(q) mpPush(q,m,true); }); MP.unsub=r.onPeers(()=>mpRoomChanged(),()=>{ mpToast("Lost connection to the room"); });
  mpSendPresence(true); MP.ui="room"; mpRenderUI(); state="mp";
}
async function mpLeaveRoom(silent){
  try{ localStorage.removeItem("pluto_room"); }catch(e){}
  const r=MP.room; MP.room=null; MP.inGame=false; MP.over=false; MP.remotes.clear(); MP.cfg=null; MP.hcfg=null; MP.host=false; MP.spec=null;
  if(MP.unsub){ try{MP.unsub();}catch(e){} MP.unsub=null; }
  if(r){ try{ await r.leave(); }catch(e){} }
  if(MP.api){ try{ await MP.api.presence({g:null}); }catch(e){} }
  if(!silent){ mpShowMenu(); }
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
  if(MP.ui==="room") mpRenderRoomDyn();
}
function mpElectHost(){
  if(MP.room&&MP.room.connected&&!MP.room.connected()) return; /* selbst gerade ohne Verbindung: nichts entscheiden */
  // Host = wer h:1 trägt; bei zwei Hosts gewinnt die höhere Host-Epoche (he), dann die kleinere Kennung.
  const cand=[...MP.remotes.values()].filter(r=>r.pres.h===1&&!r.away&&!r.isBot).map(r=>({peer:r.peer,he:r.pres.he|0}));
  if(MP.host&&MP.myPeer) cand.push({peer:MP.myPeer,he:MP.he|0});
  cand.sort((a,b)=>b.he-a.he||(a.peer<b.peer?-1:a.peer>b.peer?1:0));
  let hp=cand.length?cand[0].peer:null; const now=performance.now();
  if(hp){ MP.lastHostSeen=now; }
  else if(now-(MP.lastHostSeen||0)>4000){ // Host länger als 4 s weg (kurzes App-Wechseln zählt nicht) → der kleinste übernimmt
    const all=[...MP.remotes.values()].filter(r=>!r.away&&!r.isBot).map(r=>r.peer); if(MP.myPeer) all.push(MP.myPeer); all.sort(); hp=all[0]||null;
    if(hp&&hp===MP.myPeer&&!MP.host){ MP.host=true; MP.he=((MP.cfg&&MP.cfg.he)|0)+1; MP.hcfg=Object.assign({m:"koop",l:"1-1",en:1,seq:0,ph:"lobby",it:null,its:0,tl:null,res:null},MP.cfg||{},{he:MP.he}); MP.lastHostSeen=now; mpSendPresence(true); mpHostChanged(); } }
  else hp=MP.hostPeer&&!MP.remotes.has(MP.hostPeer)&&MP.hostPeer!==MP.myPeer?null:MP.hostPeer;
  if(MP.host&&hp&&hp!==MP.myPeer&&MP.myPeer){ MP.host=false; MP.hcfg=null; mpHostChanged(); }
  const old=MP.cfg;
  if(MP.host) MP.cfg=MP.hcfg; else { const r=hp&&MP.remotes.get(hp); if(r&&r.pres.cfg&&typeof r.pres.cfg==="object"&&r.pres.cfg!==MP.rawCfg){ const nc=mpCleanCfg(r.pres.cfg);
      if(!MP.cfg||mpCfgRank(nc)>=mpCfgRank(MP.cfg)||nc.seq<MP.cfg.seq-1||(nc.he|0)>(MP.cfg.he|0)){ MP.rawCfg=r.pres.cfg; MP.cfg=nc; } } }
  MP.hostPeer=hp;
  if(MP.cfg&&MP.cfg!==old) mpCfgChanged(old);
}
function mpHostChanged(){ if(MP.ui==="results") mpShowResults(); else if(MP.ui==="room") mpRenderRoomDyn(true); }
function mpCfgRank(c){ return c.seq*10+({lobby:0,count:1,play:2,end:3}[c.ph]||0)+(c.ph==='lobby'&&c.back?4:0); }
function mpCleanCfg(c){ return {m:MP_MODES[c.m]?c.m:"koop",l:typeof c.l==="string"?c.l.slice(0,8):"1-1",en:c.en?1:0,seq:c.seq|0,ph:["lobby","count","play","end"].includes(c.ph)?c.ph:"lobby",
  it:typeof c.it==="string"?c.it:null,its:c.its|0,back:c.back?1:0,he:c.he|0,seats:clamp(c.seats|0,1,16),tl:typeof c.tl==="number"?c.tl:null,t0:typeof c.t0==="number"&&isFinite(c.t0)?c.t0:null,pa:typeof ptClean==="function"?ptClean(c.pa):null,res:Array.isArray(c.res)?c.res.slice(0,12):null}; }
function mpSample(r,pr,now){
  r.n=mpSafeName(pr.n)||"Player"; r.c=clamp(pr.c|0,0,7);
  const s=pr.s; if(!Array.isArray(s)||typeof pr.t!=="number"||pr.t===r.lastT) return; r.lastT=pr.t;
  const off=now-pr.t; r.off=(r.off==null||off<r.off)?off:r.off+(off-r.off)*0.02;
  mpPush(r,[...s.slice(0,7),pr.t],false);
  // Münzen anderer Spieler (Münzjagd)
  if(MP.inGame){ mpApplyKills(pr.ek); mpApplyBlocks(pr); }
  if(Array.isArray(pr.cc)&&MP.inGame&&mpMode()==="coins") for(const c of pr.cc){ if(Array.isArray(c)) mpCoinTaken(c[0]|0,c[1]|0,false); }
}
/* ein Bewegungspunkt; abs: Zeit in der gemeinsamen Uhr, dann ist die Laufzeit genau bekannt */
function mpPush(r,s,abs){ const b=r.buf, l=b[b.length-1], q={t:+s[7]||0,abs,x:+s[0]||0,y:+s[1]||0,f:s[2]<0?-1:1,fl:s[3]|0,w:+s[4]||0,vx:clamp(+s[5]||0,-40,40),vy:clamp(+s[6]||0,-40,40)}; if(l&&l.abs===abs&&q.t<l.t) return; b.push(q); if(b.length>8) b.shift(); }
/* wo die Figur ohne das neue Paket jetzt stünde */
function mpAhead(d,r,dt){ const l=r.lc; return l?[d.x+l.vx*dt/1000,d.y]:[d.x,d.y]; }
function mpRemotePos(r,now){
  // Vorausschätzung: letzte Position + Geschwindigkeit × Alter (max. 0,15 s), weich nachgeführt → Mitspieler erscheinen fast dort, wo sie wirklich sind
  const b=r.buf; if(!b.length) return null; const c=b[b.length-1];
  const age=c.abs?clamp((mpClock()-c.t)/1000,0,0.2):clamp((now-r.off-c.t)/1000+0.04,0,0.15), air=!(c.fl&256);
  let tx=c.x+c.vx*age, ty=c.y+(air?c.vy*age+0.5*(c.vy>0?G_FALL:G_RISE)*age*age:0);
  if(Math.abs(c.vx)>0.01&&overlapSolid(tx,c.y-0.05,PW*0.9,PH*0.9)) tx=c.x; if(air&&overlapSolid(c.x,ty,PW*0.9,PH*0.9)) ty=c.y;
  /* Vorhergesagte Stelle plus Restfehler, der nach jedem neuen Paket schnell ausklingt: kein Nachhinken bei gleichmäßiger Bewegung, kein Ruckeln bei Korrekturen */
  const d=r.disp, dt=clamp(now-(r.dt0||now),0,100); r.dt0=now; if(!d||Math.abs(d.x-tx)>4||Math.abs(d.y-ty)>4){ r.ex=r.ey=0; } else if(c!==r.lc){ const a=mpAhead(d,r,dt); r.ex=a[0]-tx; r.ey=a[1]-ty; if(c.fl&256&&!(r.lfl&256)) r.ey*=0.5; } r.lc=c; r.lfl=c.fl; const k=Math.exp(-dt/45); r.ex=(r.ex||0)*k; r.ey=(r.ey||0)*k;
  r.pv=[tx,ty]; r.disp={x:tx+r.ex,y:ty+r.ey};
  return {x:r.disp.x,y:r.disp.y,f:c.f,fl:c.fl,w:c.w}; }
// ---- eigene Presence --------------------------------------------
function mpBuildPresence(){
  const g=MP.game, p={v:1,n:MP.name||"Player",c:mpSkinCol(curSkin()),h:MP.host?1:0,he:MP.host?(MP.he|0):null,st:"lobby",cfg:MP.host?MP.hcfg:null,s:null,t:null,sc:null,fin:null,ks:null,ck:null,bd:null,cc:null,ft:null,tg:null,tgc:null,ek:null,bk:null,ic:null,bo:null,bp:null,bh:null,gh:null,sk:curSkin(),gn:curBlaster(),bu:COSM.buddy.cur(),jt:COSM.jet.cur(),rk:COSM.rocket.cur()};
  if(MP.inGame&&P&&L){
    p.st=P.win?"done":"play";
    const fl=(!P.ground&&!P.dead?1:0)|(P.dead?2:0)|(P.hidden||P.win?4:0)|(P.shield?8:0)|(P.blaster?16:0)|(P.nova>0?32:0)|(P.shoes>0?64:0)|(P.boost>0||P.jetT>0&&COSM.jet.cur()!=="std"?128:0)|(P.ground?256:0)|(P.mega>0?512:0);
    p.s=[Math.round(P.x*100)/100,Math.round(P.y*100)/100,P.face,fl,Math.round(P.walk*100)/100,Math.round(P.vx*10)/10,Math.round(P.vy*10)/10]; p.t=Math.round(performance.now());
    p.sc=L.coins; p.fin=g&&g.fin!=null?Math.round(g.fin*100)/100:null;
    if(mpMode()==="koop"){ p.ks=L.stars.reduce((a,s,i)=>a|(s?1<<i:0),0); p.ck=L.check?Math.round(L.check.x*10)/10:null; }
    p.bd=L.bossDead?1:0; if(MP.ek.length) p.ek=MP.ek.slice(-80); if(MP.bk&&MP.bk.length) p.bk=MP.bk.slice(); if(MP.ic&&MP.ic.length) p.ic=MP.ic.slice(); if(MP.bh[0]) p.bh=MP.bh.slice(); if(MP.gh[0]) p.gh=MP.gh.slice();
    if(MP.host&&L.rise&&mpMode()==="koop") p.rl=[L.rise.on?1:0,Math.round(L.rise.y*100)/100];
    if(MP.host){ const r2=v=>Math.round(v*100)/100, pl=ents.filter(o=>o.k==="plat"&&o.type!=="krak").slice(0,40); if(pl.length) p.pl=pl.map(o=>[r2(o.x),r2(o.y),o.dir<0?-1:1]); }
    if(MP.host&&mpSharedBoss()&&L.boss&&L.boss.alive){ const b=L.boss, r2=v=>Math.round(v*100)/100;
      p.bo=[r2(b.x),r2(b.y),r2(b.vx||0),r2(b.vy||0),Math.max(0,BOSS_ST.indexOf(b.st)),r2(b.hp),b.dir<0?-1:1,r2(b.squash||0),b.binv>0.2?1:0,b.seen?1:0,r2(bossExtra(b))];
      const IC=["shake","fall","broken"];
      p.bp=ents.filter(o=>o.k==="goo"||o.k==="wave"||o.k==="laser"||o.k==="boulder"||(o.temp&&o.alive&&IC.includes(o.st))||(o.boss&&o.alive&&o.eid!=null)).slice(0,32).map(o=>o.k==="goo"?[0,r2(o.x),r2(o.y),r2(o.vx),r2(o.vy)]
        :o.k==="laser"?[2,r2(o.x),r2(o.y0),r2(o.t),r2(o.warn),r2(o.fire)]
        :o.k==="boulder"?[3,r2(o.x),r2(o.y),r2(o.vx),r2(o.vy),r2(o.r),r2(o.bnc??0.3),r2(o.life)]
        :o.temp?[4,r2(o.x),r2(o.y),r2(o.sy),r2(o.gy||0),IC.indexOf(o.st),r2(o.t),r2(o.vy||0)]
        :o.boss?[5,o.eid,r2(o.sx),r2(o.sy),r2(o.t),o.dir]
        :[1,r2(o.x),r2(o.y),o.dir,r2(o.life),r2(o.delay||0)]); }
    if(mpMode()==="coins") p.cc=MP.cc.slice(-40);
    if(mpMode()==="tag"){ p.ft=Math.round((g?g.ft:0)*10)/10; p.tg=MP.tg; p.tgc=MP.tgc; }
  }
  return p; }
function mpSendPresence(force){
  if(!MP.room) return; const now=performance.now();
  if(!force&&now-MP.sendT<(MP.inGame?50:400)) return; MP.sendT=now;
  const p=mpBuildPresence(); MP.lastPres=p; if(MP.inGame&&MP.room.canMove&&MP.room.canMove()&&CLK.off!=null){ if(p.s) mpSendMove(true); p.s=null; p.t=null; } const j=JSON.stringify(p); if(!force&&j===MP.lastPresJSON) return; MP.lastPresJSON=j;
  MP.room.presence(p).catch(()=>{});
  if(MP.host&&MP.api&&now-MP.lobbySendT>1000){ MP.lobbySendT=now; const c=MP.cfg||{}; MP.api.presence({v:1,g:{c:MP.code,m:c.m||"koop",l:mpLevelName(c.l),n:MP.name||"Player",k:MP.remotes.size+1,ph:c.ph==="lobby"?"lobby":"play"}}).catch(()=>{}); }
}

/* Bewegung läuft getrennt vom übrigen Zustand: 30-mal je Sekunde, bei Sprung, Landung oder Richtungswechsel sofort */
function mpSendMove(force){ if(!MP.inGame||!P||!L||!MP.room||!MP.room.canMove||!MP.room.canMove()||CLK.off==null) return; const now=performance.now(), key=(P.ground?1:0)|(P.dead?2:0)|(P.hidden?4:0)|(P.vx>0.5?8:P.vx<-0.5?16:0)|(P.vy<-1?32:0)|(P.airJumps?64:0)|(P.face>0?128:0), gap=now-(MP.moveT||0); if(!force&&gap<(key!==MP.moveKey?14:33)) return; if(force&&gap<14) return; MP.moveT=now; MP.moveKey=key;
  const r2=v=>Math.round(v*100)/100, fl=(!P.ground&&!P.dead?1:0)|(P.dead?2:0)|(P.hidden||P.win?4:0)|(P.shield?8:0)|(P.blaster?16:0)|(P.nova>0?32:0)|(P.shoes>0?64:0)|(P.boost>0||P.jetT>0&&COSM.jet.cur()!=="std"?128:0)|(P.ground?256:0)|(P.mega>0?512:0); MP.room.move([r2(P.x),r2(P.y),P.face,fl,r2(P.walk),r2(P.vx),r2(P.vy),Math.round(mpClock())]); }
// ---- Host -------------------------------------------------------
function mpHostSet(patch){ if(!MP.host) return; const old=MP.hcfg; MP.hcfg=Object.assign({},MP.hcfg,patch); MP.cfg=MP.hcfg; mpCfgChanged(old); mpSendPresence(true); if(MP.ui==="room") mpRenderRoomDyn(); }
function mpHostStart(){ const c=MP.hcfg, mode=MP_MODES[c.m]; let l=c.l;
  if(mode.arena&&(!l||l[0]!=="A")) l="A1"; if(!mode.arena&&(!l||l[0]==="A")) l="1-1";
  const ids=mpParticipants().map(p=>p.peer); const it=ids[(Math.random()*ids.length)|0];
  MP.hostT=0; mpHostSet({l,seq:c.seq+1,ph:"count",back:0,seats:Math.max(1,ids.length-1),it:c.m==="tag"?it:null,its:0,tl:mode.time||null,res:null,raceEnd:null,t0:Math.round(mpClock()+3300)}); }
function mpHostTick(dt){
  const c=MP.hcfg; if(!c||!MP.inGame) return;
  if(c.ph==="count"){ MP.hostT=(MP.hostT||0)+dt; if(MP.hostT>=3.2){ MP.hostT=0; mpHostSet({ph:"play"}); } return; }
  if(c.ph!=="play") return;
  MP.hostT=(MP.hostT||0)+dt;
  const ps=mpParticipants().filter(p=>p.me||p.pres.st==="play"||p.pres.st==="done");
  const allDone=ps.length>0&&ps.every(p=>p.me?(P&&P.win):p.pres.st==="done");
  let tl=c.tl;
  if(c.m==="race"){ const nd=ps.filter(p=>p.me?(P&&P.win):p.pres.st==="done").length; if(c.raceEnd==null&&ps.length>1&&nd>=(c.seats||1)) { mpHostSet({raceEnd:MP.hostT+30}); return; }
    if(c.raceEnd!=null) tl=Math.max(0,Math.ceil(c.raceEnd-MP.hostT)); }
  else if(MP_MODES[c.m].time) tl=Math.max(0,Math.ceil(MP_MODES[c.m].time-MP.hostT));
  if(tl!==c.tl) mpHostSet({tl});
  if(L.boss&&L.boss.alive&&mpSharedBoss()) for(const p of ps){ if(p.me) continue; const bh=p.pres.bh; if(!Array.isArray(bh)) continue; const last=MP.lastBh[p.peer]||[0,0];
    if((bh[0]|0)>last[0]){ const dmg=Math.max(0,(+bh[1]||0)-last[1]); MP.lastBh[p.peer]=[bh[0]|0,+bh[1]||0]; if(dmg>0) hitBoss(L.boss,dmg>=1?1:dmg,dmg<1); } }
  if(L.boss&&L.boss.alive) for(const p of ps){ if(p.me) continue; const gh=p.pres.gh; if(!Array.isArray(gh)) continue; const last=MP.lastGh[p.peer]||0;
    if((gh[0]|0)>last){ MP.lastGh[p.peer]=gh[0]|0; const g=ents.find(o=>o.k==="gen"&&o.idx===(gh[1]|0)); if(g&&g.alive) genBoom(g); } }
  // Fangen: Meldungen „ich wurde erwischt“ übernehmen
  if(c.m==="tag"){ for(const p of ps){ const tg=p.me?MP.tg:p.pres.tg; if(!Array.isArray(tg)||p.peer===c.it||tg[0]!==c.it) continue; const n=tg[1]|0;
      if(n>(MP.lastTg[p.peer]||0)){ MP.lastTg[p.peer]=n; mpHostSet({it:p.peer,its:c.its+1}); return; } }
    // Fänger meldet einen klaren Treffer
    const itp=ps.find(p=>p.peer===c.it), tc=itp&&(itp.me?MP.tgc:itp.pres.tgc);
    if(Array.isArray(tc)&&(tc[1]|0)>(MP.lastTgc||0)){ MP.lastTgc=tc[1]|0; if(tc[0]!==c.it&&ps.some(q=>q.peer===tc[0])) mpHostSet({it:tc[0],its:c.its+1}); } }
  const end=(c.m==="koop"&&allDone)||(c.m==="race"&&(allDone||(c.raceEnd!=null&&tl<=0)))||((c.m==="coins"||c.m==="tag")&&tl<=0);
  if(end) mpHostSet({ph:"end",res:mpResults(ps)});
}
function mpResults(ps){
  const m=MP.hcfg.m, mine=mpBuildPresence(); const rows=ps.map(p=>{ const pr=p.me?mine:p.pres; return {p:p.peer,n:(pr&&mpSafeName(pr.n))||"Player",c:clamp((pr&&pr.c)|0,0,7),sk:pr&&typeof pr.sk==="string"?pr.sk:"pluto",
    fin:pr&&typeof pr.fin==="number"?pr.fin:null,sc:(pr&&pr.sc)|0,ft:pr&&typeof pr.ft==="number"?pr.ft:0,x:p.me?P.x:p.r&&p.r.cur?p.r.cur.x:pr&&Array.isArray(pr.s)?pr.s[0]:0}; });
  if(m==="race"||m==="koop") rows.sort((a,b)=>(a.fin==null)-(b.fin==null)||(a.fin??0)-(b.fin??0)||b.x-a.x);
  else if(m==="coins") rows.sort((a,b)=>b.sc-a.sc); else rows.sort((a,b)=>a.ft-b.ft);
  return rows; }

// ---- Spielablauf (alle) ----------------------------------------
function mpCfgChanged(old){
  const c=MP.cfg; if(!c) return;
  if((c.ph==="count"||c.ph==="play")&&c.seq!==MP.lastSeq){ MP.lastSeq=c.seq; mpBeginGame(c, c.ph==="count"); }
  else if(c.ph==="end"&&MP.inGame&&!MP.over){ MP.over=true; mpShowResults(); }
  else if(c.ph==="lobby"&&(MP.inGame||MP.ui==="results")){ MP.inGame=false; MP.over=false; MP.ui="room"; state="mp"; mpRenderUI(); }
  if(c.m==="tag"&&(!old||old.it!==c.it)) MP.itSince=performance.now();
  if(c.m==="tag"&&old&&old.it!==c.it&&MP.inGame){ if(c.it===MP.myPeer){ MP.tagCd=2; MP.flash={t:1.6,txt:"You’re it!"}; } else if(old.it===MP.myPeer){ MP.flash={t:1.2,txt:"Tagged someone – you’re free!"}; } SFX.stomp(); }
}
function mpBeginGame(c,count){
  hideUI(); MP.ui=null; MP.over=false; MP.inGame=true; MP.spec=null; MP.cc=[]; MP.tg=null; MP.tgN=0; MP.tagCd=0; MP.flash=null;
  const lv=mpLevelSrc(c.l);
  const opts={mp:true,idx:c.m==="koop"?lv.idx:-1,lvIdx:lv.idx};
  startLevel(lv.src,opts); banner=0;
  if(!c.en){ ents=ents.filter(e=>e.k!=="enemy"); L.hasBoss=false; L.boss=null; }
  MP.game={fin:null,ft:0,spawnIdx:0,t0:null,et:0}; MP.ek=[]; MP.bh=[0,0]; MP.lastBh={}; MP.gh=[0,0]; MP.lastGh={}; MP.lastBo=null; MP.tgc=null; MP.lastTgc=0; MP.bk=[]; MP.ic=[]; MP.icSeen=new Set();
  MP.enemyById=new Map(); { let i=0; for(const e of ents) if(e.k==="enemy"){ e.eid=i++; MP.enemyById.set(e.eid,e); } }
  if(MP_MODES[c.m].arena) spawnPlayer(mpArenaSpawn()); else { const order=mpOrder(); spawnPlayer({x:L.start.x+order*0.35,y:L.start.y}); }
  if(c.m==="coins"){ let i=0; for(const e of ents) if(e.k==="coin"){ e.cid=i++; e.gen=0; } }
  MP.countT=count?3.2:0; if(!count) MP.game.t0=performance.now(); state="play"; paused=false;
  mpSendPresence(true);
}
function mpOrder(){ const ids=mpParticipants().map(p=>p.peer).sort(); return Math.max(0,ids.indexOf(MP.myPeer||"me")); }
function mpArenaSpawn(rnd){ // gut verteilte Standplätze am Boden
  const n=Math.max(2,mpParticipants().length), k=rnd?((Math.random()*8)|0)%n:mpOrder()%n; const x0=Math.floor(L.W*(k+0.5)/n);
  for(let d=0;d<L.W;d++) for(const s of [1,-1]){ const x=x0+d*s; if(x<1||x>=L.W-1) continue;
    for(let y=L.H-2;y>1;y--){ const c=tch(x,y), b=tch(x,y+1); if(c==="."&&tch(x,y-1)==="."&&(SOLID.has(b)||b==="-")){ return {x:x+0.5,y:y+1}; } } }
  return L.start; }
function mpCoinTaken(cid,gen,mine){
  for(const e of ents) if(e.k==="coin"&&e.cid===cid){ if(e.taken||e.gen!==gen) return false; e.taken=true; e.reT=10; if(!mine) sparkle(e.x,e.y,"#ffd45a",4); return true; }
  return false; }
function mpUpdateCoin(e){ // Münzjagd: Münzen verschwinden für alle und kommen nach 10 s zurück
  if(e.taken){ e.reT-=TICK; if(e.reT<=0){ e.taken=false; e.gen++; sparkle(e.x,e.y,"#fff3b0",5); } return; }
  if(Math.abs(P.x-e.x)<0.65&&Math.abs((P.y-PH/2)-e.y)<0.75&&!P.dead){ if(mpCoinTaken(e.cid,e.gen,true)){ MP.cc.push([e.cid,e.gen-0]); if(MP.cc.length>60) MP.cc.splice(0,MP.cc.length-60); collectCoin(e.x,e.y); } } }
function mpOnDie(){ if(!MP.inGame) return; if(mpMode()==="coins"&&L.coins>0){ const lose=Math.min(L.coins,Math.max(3,Math.floor(L.coins*0.25))); L.coins-=lose; MP.flash={t:1.3,txt:`−${lose} coins`}; } }
function mpRespawnPoint(){
  if(!MP.inGame) return null; const m=mpMode();
  if(m==="coins"||m==="tag") return mpArenaSpawn(true);
  if(m==="koop"){ const now=performance.now(); let best=null;
    for(const r of MP.remotes.values()){ const q=mpRemotePos(r,now); if(!q||(q.fl&(2|4))||!(q.fl&256)) continue;
      if(overlapSolid(q.x,q.y,PW,PH)) continue; if(!best||q.x>best.x) best=q; }
    if(best) return {x:best.x,y:best.y}; }
  return null; }
// pro Simulationsschritt (nach der Spielerbewegung)
function mpStep(feetBefore){
  if(!MP.inGame||P.dead||P.win) return; const m=mpMode(), now=performance.now(), c=MP.cfg;
  if(m==="tag"&&c&&c.ph==="play"){ const me=c.it===MP.myPeer; if(me) MP.game.ft+=TICK; if(MP.tagCd>0) MP.tagCd-=TICK;
    if(me&&MP.tagCd<=0&&performance.now()-MP.itSince>2000) for(const r of MP.remotes.values()){ const q=r.cur; if(!q||(q.fl&(2|4))) continue;
      if(Math.abs(q.x-P.x)<TAG_RX&&Math.abs(q.y-P.y)<TAG_RY){ MP.tgc=[r.peer,++MP.tgN]; MP.tagCd=1.0; sparkle((q.x+P.x)/2,P.y-0.5,"#ff5050",14); mpSendPresence(true); break; } }
    // Erwischt wird nur, wer auf dem EIGENEN Bildschirm vom Fänger berührt wird – wer drüberspringt, ist sicher
    const itR=!me&&MP.remotes.get(c.it), q=itR&&itR.cur;
    if(q&&!(q.fl&(2|4))&&MP.tagCd<=0&&performance.now()-MP.itSince>2000&&Math.abs(q.x-P.x)<TAG_RX&&Math.abs(q.y-P.y)<TAG_RY){
      MP.tg=[c.it,++MP.tgN]; MP.tagCd=1.0; sparkle((q.x+P.x)/2,P.y-0.5,"#ff5050",14); mpSendPresence(true); } }
  // auf Köpfe springen (alle Modi außer Fangen)
  if(m!=="tag"&&m!=="party"&&P.vy>=0) for(const r of MP.remotes.values()){ const q=r.cur; if(!q||(q.fl&(2|4))) continue; const top=q.y-PH*1.15; // Figuren werden 15 % größer gezeichnet: auf dem Helm landen, nicht darin
    if(Math.abs(q.x-P.x)<PW*0.9&&feetBefore<=top+0.12&&P.y>=top-0.02){ P.y=top; P.vy=-V_JUMP*(readInput().jumpHeld?1.12:0.8); P.airJumps=1; P.ground=false; P.sqT=0.88; SFX.stomp(); dust(P.x,P.y,5); break; } }
  if(mpSharedBoss()) for(const r of MP.remotes.values()) if(r.pres.bd===1&&L.boss&&L.boss.alive&&!L.bossDead){ L.boss.hp=0.001; L.boss.binv=0; L.boss.remoteDeath=true; hitBoss(L.boss,1,true); MP.flash={t:1.6,txt:"Boss defeated!"}; }
  // Koop: geteilte Sterne und Checkpoints
  if(m==="koop") for(const r of MP.remotes.values()){ const pr=r.pres;
    if(pr.ks) for(let i=0;i<L.starTotal;i++) if((pr.ks>>i)&1&&!L.stars[i]){ L.stars[i]=true; for(const e of ents) if(e.k==="star"&&e.idx===i){ e.gone=true; sparkle(e.x,e.y,"#ff9ee3",14); } }
    if(typeof pr.ck==="number"&&(!L.check||pr.ck>L.check.x+0.01)) for(const e of ents) if(e.k==="check"&&Math.abs(e.x-pr.ck)<0.2){ e.on=true; L.check={x:e.x,y:e.y}; } }
}
// pro Bild
function mpTick(dt){
  mpClockTick(); if(!MP.room) return; if(!MP.host&&performance.now()-(MP.elT||0)>1000){ MP.elT=performance.now(); if(MP.cfg&&MP.myPeer&&!MP.fallback) mpElectHost(); } if(performance.now()-(MP.kbT||0)>1000){ MP.kbT=performance.now(); mpKeyBeat(); if(!(MP.inGame&&mpMode()==="party")) for(const [k,r] of [...MP.remotes]) if(!r.isBot&&r.away&&performance.now()-r.away>12000) MP.remotes.delete(k); }
  const now=performance.now();
  for(const r of MP.remotes.values()) r.cur=MP.inGame?mpRemotePos(r,now):null;
  if(MP.inGame){
    if(MP.countT>0){ const g0=MP.cfg&&MP.cfg.t0?(MP.cfg.t0-mpClock())/1000:null, ok=g0!=null&&g0<4&&g0>-4; MP.countT=ok?Math.max(0,g0):Math.max(0,MP.countT-dt); if(MP.countT<=0&&MP.game) MP.game.t0=ok?now+g0*1000:now; }
    if(MP.game&&MP.game.t0!=null&&!MP.over&&state==="play") mpAdvanceEnemies(now);
    if(MP.flash){ MP.flash.t-=dt; if(MP.flash.t<=0) MP.flash=null; }
    if(P&&P.win&&MP.game&&MP.game.fin==null){ MP.game.seat=!mpRaceFull(); MP.game.fin=levelTime; }
    if(MP.game&&!MP.game.fullShown&&!(P&&P.win)&&mpRaceFull()){ MP.game.fullShown=true; MP.flash={t:2.6,txt:"Rocket full – run to the escape pod!"}; }
    MP.spec=null; if(P&&P.win&&winT>3.2){ for(const r of MP.remotes.values()){ const q=r.cur; if(q&&!(q.fl&4)){ MP.spec={x:q.x,y:q.y,face:q.f,ground:!!(q.fl&256)}; break; } } }
  }
  if(MP.host) mpHostTick(dt);
  mpSendMove(false); mpSendPresence(false);
}
function mpRaceDoneCount(){ let n=0; for(const r of MP.remotes.values()) if(typeof r.pres.fin==="number") n++; return n; }
function mpRaceFull(){ const c=MP.cfg; if(!c||c.m!=="race"||mpParticipants().length<2) return false; const mine=MP.game&&MP.game.fin!=null&&MP.game.seat; return mpRaceDoneCount()+(mine?1:0)>=(c.seats||1); }
const TAG_RX=PW*1.6, TAG_RY=PH*1.3; // Fangreichweite: etwa eine halbe Figur Luft rundherum
function mpRunK(){ return MP.inGame&&MP.cfg&&MP.cfg.m==="tag"&&MP.cfg.it===MP.myPeer?1.1:1; }
// ---- gemeinsame Gegner -----------------------------------------
const MP_DET=new Set(["glorp","hopper","spiky","drone","fireball"]);
function mpDet(e){ return e.k==="enemy"&&MP_DET.has(e.type); }
function mpReportKill(e){ MP.ek.push(e.eid); if(MP.ek.length>80) MP.ek.splice(0,MP.ek.length-80); }
function mpApplyKills(list){ if(!Array.isArray(list)) return; for(const id of list){ const e=MP.enemyById&&MP.enemyById.get(id|0); if(e&&e.alive&&e.type!=="boss"){ e.remoteKill=true; e.alive=false; e.squash=0; e.flip=true; e.vy=-6; sparkle(e.x,e.y-0.3,"#b6ff7a",8); } } }
function mpAdvanceEnemies(now){ // alle Geräte rechnen dieselben Gegner auf derselben Uhr (Ticks seit Spielstart)
  const g=MP.game; if(!g||g.t0==null) return; const want=Math.floor((now-g.t0)/(TICK*1000)); let n=0;
  if(want-g.et>1800) g.et=want-1800; // nach langer Pause nicht ewig nachrechnen
  while(g.et<want&&n<900){ for(const e of ents) if(mpDet(e)&&!e.gone) updateEnt(e); g.et++; n++; }
}
// ---- gemeinsamer Boss: der Host rechnet, alle anderen folgen ------
const BOSS_ST=["walk","jumpWind","jump","spitWind","land","hurt","chargeWind","charge","stun","throwWind","hidden","warn","rise","spit","rest","dive","hover","beam","laser","drop","down","up","beam2","orbit","gust","bolts","dazed","sub","tent","head","slam","reel","burn","swoop","snuff","zap","spray","howl","lift","crash","wreck","kwind","kleap","kstuck","kthrow","kdash","held","eclipse"];
function mpRiseFromHost(){ const r=MP.remotes.get(MP.hostPeer), rl=r&&r.pres.rl; return Array.isArray(rl)?[rl[0]|0,+rl[1]||0]:null; }
function mpRemoteFeet(){ const a=[]; if(MP.inGame) for(const r of MP.remotes.values()){ const q=r.cur; if(q&&!(q.fl&(2|4))) a.push({x:q.x,y:q.y,ground:!!(q.fl&256)}); } return a; }
function mpSharedBoss(){ return mpMode()!=="race"; }
function mpIsBossFollower(){ return MP.inGame&&!MP.host&&mpSharedBoss()&&!!L&&!!L.boss&&!!MP.hostPeer; }
function mpBossTarget(e){ let best={x:P.x,y:P.y,d:(P.dead||P.win)?1e9:Math.abs(P.x-e.x)};
  for(const r of MP.remotes.values()){ const q=r.cur; if(!q||(q.fl&(2|4))) continue; const d=Math.abs(q.x-e.x); if(d<best.d) best={x:q.x,y:q.y,d}; } return best; }
function mpBossHitReq(e,dmg,shot){ MP.bh[0]++; MP.bh[1]=Math.round((MP.bh[1]+dmg)*100)/100; e.binv=shot?0.12:1.1; SFX.stomp(); sparkle(e.x,e.y-1,BOSS_SPK[(bossW(e)||1)-1],shot?5:16); if(!shot){ trauma=Math.min(1,trauma+0.35); } mpSendPresence(true); }
function mpBossFollow(e){
  const r=MP.remotes.get(MP.hostPeer), bo=r&&r.pres.bo; e.ox=e.x; e.oy=e.y;
  if(Array.isArray(bo)){
    if(bo!==MP.lastBo){ MP.lastBo=bo; MP.boAge=0;
      const st=BOSS_ST[bo[4]|0]||"walk"; if(st!==e.st){ if(st==="jump") SFX.jump(); if(e.st==="jump"&&st==="land"){ SFX.slam(); trauma=Math.min(1,trauma+0.5); dust(e.x-0.8,e.y,6); dust(e.x+0.8,e.y,6); } if(st==="land"&&e.st==="spitWind") SFX.spit(); if(st==="chargeWind") SFX.bossRoar(); if(st==="stun"&&e.st==="charge") golemCrash(e,{x:P.x,y:P.y}); if(e.st==="charge"&&st==="chargeWind"&&bossW(e)===2) golemCrash(e,{x:P.x,y:P.y},true); if(e.st==="throwWind"&&st!=="throwWind") golemThrow(e); if(e.st==="jump"&&st==="land"&&bossW(e)===2) golemIcicles(e,P.x,2); }
      const nhp=+bo[5]; if(nhp<e.hp-0.01) bossSplit(e,e.hp,nhp); if(nhp<e.hp-0.01&&(e.binv||0)<0.3){ SFX.stomp(); sparkle(e.x,e.y-1,BOSS_SPK[(bossW(e)||1)-1],nhp<e.hp-0.5?16:5); if(nhp<e.hp-0.5) trauma=Math.min(1,trauma+0.3); }
      if(bo[8]) e.binv=Math.max(e.binv||0,0.5);
      if(st!==e.st) e.t=0; bossExtraApply(e,+bo[10]); e.st=st; e.hp=nhp; e.dir=bo[6]<0?-1:1; e.squash=+bo[7]||0; e.bflash=bo[8]?0.15:0; if(bo[9]&&!e.seen){ e.seen=true; SFX.bossIntro(); trauma=0.4; }
      e.tx=+bo[0]; e.ty=+bo[1]; e.tvx=+bo[2]; e.tvy=+bo[3];
      // Geschosse vom Host übernehmen
      if(Array.isArray(r.pres.bp)){ ents=ents.filter(o=>o.k!=="goo"&&o.k!=="wave"&&o.k!=="laser"&&o.k!=="boulder"&&!o.temp);
        for(const q of r.pres.bp.slice(0,32)){ if(!Array.isArray(q)) continue;
          if(q[0]===0) ents.push({k:"goo",x:+q[1],y:+q[2],vx:+q[3],vy:+q[4],ox:+q[1],oy:+q[2]});
          else if(q[0]===3) ents.push({k:"boulder",x:+q[1],y:+q[2],ox:+q[1],oy:+q[2],vx:+q[3],vy:+q[4],r:+q[5],bnc:+q[6],life:+q[7],rot:0});
          else if(q[0]===4){ const c=mkEnemy("icicle",0,0); Object.assign(c,{x:+q[1],y:+q[2],ox:+q[1],oy:+q[2],sx:+q[1],sy:+q[3],gy:+q[4],st:["shake","fall","broken"][q[5]|0]||"fall",t:+q[6],vy:+q[7],temp:true,hidden:(q[5]|0)===2}); ents.push(c); }
          else if(q[0]===5){ const id=q[1]|0; if(MP.enemyById&&!MP.enemyById.has(id)){ const d=mkEnemy("drone",0,0); Object.assign(d,{x:+q[2],y:+q[3],ox:+q[2],oy:+q[3],sx:+q[2],sy:+q[3],t:+q[4],dir:q[5]<0?-1:1,eid:id,boss:true}); MP.enemyById.set(id,d); ents.push(d); } }
          else if(q[0]===2) ents.push({k:"laser",x:+q[1],y0:+q[2],t:+q[3],warn:+q[4],fire:+q[5],fired:+q[3]>+q[4],ox:+q[1],oy:+q[2]});
          else ents.push({k:"wave",x:+q[1],y:+q[2],dir:q[3]<0?-1:1,life:+q[4],delay:+q[5]||0,ox:+q[1],oy:+q[2]}); } } }
    MP.boAge+=TICK; e.t=(e.t||0)+TICK; const age=Math.min(MP.boAge,0.15);
    const gx=e.tx+e.tvx*age, gy=e.ty+(e.st==="jump"?e.tvy*age:0);
    const gy2=e.ty+e.tvy*age; e.x+=(gx-e.x)*0.5; e.y+=((e.st==="jump"?gy2:gy)-e.y)*0.5;
    if(e.bflash>0) e.bflash-=TICK; e.binv=Math.max(0,(e.binv||0)-TICK);
  }
  bossContact(e);
}
// ---- gemeinsame ?-Blöcke und Items ----------------------------
function mpReportBlock(tx,ty){ MP.bk.push([tx,ty]); if(MP.bk.length>60) MP.bk.splice(0,MP.bk.length-60); mpSendPresence(true); }
function mpReportItem(id){ MP.ic.push(id); if(MP.ic.length>40) MP.ic.splice(0,MP.ic.length-40); mpSendPresence(true); }
function mpApplyBlocks(pr){
  if(Array.isArray(pr.bk)) for(const b of pr.bk){ if(!Array.isArray(b)) continue; const tx=b[0]|0, ty=b[1]|0, c=tch(tx,ty);
    if(c==="?"||ITEM_OF[c]){ setTile(tx,ty,"E"); L.bumps.set(tx+","+ty,1); tcInval(tx,ty,0); if(ITEM_OF[c]&&!(MP.icSeen&&MP.icSeen.has(tx+","+ty))) spawnItem(tx,ty,c); } }
  if(Array.isArray(pr.ic)) for(const id of pr.ic){ if(typeof id!=="string") continue; (MP.icSeen||(MP.icSeen=new Set())).add(id);
    for(const e of ents) if(e.k==="item"&&e.iid===id&&!e.gone){ e.gone=true; sparkle(e.x,e.y-0.3,"#fff3b0",8); } } }
function mpCanStep(){ return !MP.inGame||(MP.countT<=0&&!MP.over&&MP.cfg&&MP.cfg.ph!=="end"); }

// ---- Zeichnen ---------------------------------------------------
function mpDrawRemotes(ox,oy){
  if(!MP.inGame) return; const t=performance.now()/1000, c=MP.cfg;
  for(const r of MP.remotes.values()){ const q=r.cur; if(!q||(q.fl&4)) continue;
    const sx=(q.x-ox)*TS, sy=(q.y-oy)*TS; r.vis=sx>-TS&&sx<SW+TS&&sy>-TS*0.2&&sy<SH+TS*1.2; if(!r.vis) continue;
    const it=c&&c.m==="tag"&&c.it===r.peer&&performance.now()-MP.itSince>2000;
    if(it){ const gl=cx.createRadialGradient(sx,sy-TS*0.66,0,sx,sy-TS*0.66,TS*1.05); gl.addColorStop(0,"rgba(255,60,60,.55)"); gl.addColorStop(1,"rgba(255,60,60,0)"); cx.fillStyle=gl; cx.beginPath(); cx.arc(sx,sy-TS*0.66,TS*1.05,0,7); cx.fill(); }
    if(r.pres){ drawBuddyWorld(r.pres.bu,r.bud||(r.bud={}),q.x,q.y,q.f,!!(q.fl&2),ox,oy); if(q.fl&128&&r.pres.jt) jetEmit(r.pres.jt,q.x,q.y,q.f,1,r.peer); }
    cx.save(); if(q.fl&2){ cx.globalAlpha=0.5; cx.translate(sx,sy-TS*0.5); cx.rotate(t*6); cx.translate(-sx,-(sy-TS*0.5)); }
    drawAstronaut(sx,sy,{skin:r.pres&&r.pres.sk,jet:r.pres&&r.pres.jt,big:true,face:q.f,sqx:1,sqy:1,walk:q.w,air:!!(q.fl&1),boost:q.fl&128?0.8:0,blink:((t*60+r.peer.length*37)|0)%220<6,blaster:!!(q.fl&16),gun:r.pres&&r.pres.gn,mega:!!(q.fl&512),shoes:!!(q.fl&64),nova:!!(q.fl&32),acc:mpTagCol(r)});
    cx.restore();
    if(q.fl&8){ cx.fillStyle="rgba(143,233,255,.25)"; cx.beginPath(); cx.arc(sx,sy-TS*0.66,TS*0.86,0,7); cx.fill(); }
    mpNameTag(sx,sy-TS*1.42,r.n,mpTagCol(r),it?"IT":null);
  }
  if(c&&c.m==="tag"&&c.it===MP.myPeer&&P&&!P.hidden){ const ix=lerp(P.ox,P.x,1), sx=(ix-ox)*TS, sy=(P.y-oy)*TS; cx.strokeStyle=`rgba(255,70,70,${0.6+0.3*Math.sin(t*8)})`; cx.lineWidth=TS*0.07; cx.beginPath(); cx.arc(sx,sy-TS*0.66,TS*0.92,0,7); cx.stroke(); }
}
/* Punkt im Namensschild: in der Party die Spielerfarbe, in Teamspielen die Farbe der Mannschaft */
function mpTagCol(r){ if(!ptOn()||!PT.cur) return MP_COLORS[(r?r.c:MP.color)||0]; const id=r?r.peer:ptMe(); return PT.cur.G.team?PT_TEAM[ptTeam(id)]:ptCol(id); }
function mpNameTag(x,y,n,col,extra){ cx.save(); cx.font=font(TS*0.3,800); cx.textAlign="center"; cx.textBaseline="middle"; const w=cx.measureText(n).width+TS*0.36;
  cx.fillStyle="rgba(16,26,82,.62)"; rr(cx,x-w/2,y-TS*0.2,w,TS*0.4,TS*0.2); cx.fill(); cx.fillStyle=col; cx.beginPath(); cx.arc(x-w/2+TS*0.17,y,TS*0.07,0,7); cx.fill();
  cx.fillStyle="#fff"; cx.fillText(n,x+TS*0.06,y+TS*0.01);
  if(extra){ cx.font=font(TS*0.24,900); cx.fillStyle="#ff6060"; cx.fillText(extra,x,y-TS*0.36); } cx.restore(); }
function mpDrawHUD(){
  if(!MP.inGame) return; const c=MP.cfg||{}, s=Math.min(SH*0.075,46*DPR), m=s*0.5+SAFE*DPR, my=s*0.45+SAFE_T*DPR, now=performance.now();
  // Randpfeile zu Mitspielern außerhalb des Bildes
  const ox=cam.x, oy=cam.y;
  for(const r of MP.remotes.values()){ const q=r.cur; if(!q||r.vis||(q.fl&4)) continue; const sx=(q.x-ox)*TS, sy=(q.y-oy-0.5)*TS;
    const ax=clamp(sx,s*0.8,SW-s*0.8), ay=clamp(sy,SH*0.2,SH-s*0.8), ang=Math.atan2(sy-ay,sx-ax);
    cx.save(); cx.translate(ax,ay); cx.rotate(ang); cx.fillStyle=mpTagCol(r); cx.globalAlpha=0.9; cx.beginPath(); cx.moveTo(s*0.42,0); cx.lineTo(-s*0.22,-s*0.28); cx.lineTo(-s*0.22,s*0.28); cx.closePath(); cx.fill(); cx.restore();
    cx.save(); cx.font=font(s*0.3,800); cx.textAlign="center"; cx.fillStyle="#fff"; cx.fillText(r.n,ax,ay+(ay>SH*0.5?-s*0.55:s*0.62)); cx.restore(); }
  // Mitte oben: Modus + Zeit/Platz
  const md=MP_MODES[c.m]||MP_MODES.koop; let info=md.n;
  if(c.tl!=null) info+=` · ${Math.floor(c.tl/60)}:${String(c.tl%60).padStart(2,"0")}`;
  if(c.m==="race"){ const ps=mpParticipants(); const my=P.win?MP.game.fin:null; const arr=ps.map(p=>({me:p.me,fin:p.me?my:(typeof p.pres.fin==="number"?p.pres.fin:null),x:p.me?P.x:(p.r&&p.r.cur?p.r.cur.x:0)}));
    arr.sort((a,b)=>(a.fin==null)-(b.fin==null)||(a.fin??0)-(b.fin??0)||b.x-a.x); info+=` · Place ${arr.findIndex(a=>a.me)+1}/${arr.length}`; }
  if(c.m==="tag"){ const itR=MP.remotes.get(c.it), lock=Math.ceil((2000-(performance.now()-MP.itSince))/1000); info+=c.it===MP.myPeer?(lock>0?` · You’re it – in ${lock} s`:" · YOU are it!"):` · It: ${itR?itR.n:"…"}${lock>0?` (startet in ${lock} s)`:""}`; }
  cx.save(); cx.font=font(s*0.5,900); cx.textAlign="center"; cx.textBaseline="middle"; const w=cx.measureText(info).width+s; const y=my+s*0.5;
  cx.fillStyle=c.m==="tag"&&c.it===MP.myPeer?"rgba(140,20,30,.8)":"rgba(16,26,82,.6)"; rr(cx,SW/2-w/2,y-s*0.42,w,s*0.84,s*0.42); cx.fill(); cx.fillStyle="#fff"; cx.fillText(info,SW/2,y); cx.restore();
  // Rangliste links (Münzen / Fänger-Zeit)
  if(c.m==="coins"||c.m==="tag"||c.m==="koop"){ const ps=mpParticipants().map(p=>{ const pr=p.me?MP.lastPres||{}:p.pres; return {n:p.me?(MP.name||"You"):(mpSafeName(pr.n)||"Player"),c:p.me?MP.color:clamp(pr.c|0,0,7),sk:p.me?curSkin():pr.sk,me:p.me,
      v:c.m==="coins"?(p.me?L.coins:(pr.sc|0)):c.m==="tag"?(p.me?MP.game.ft:(pr.ft||0)):(p.me?(P.win?"✓":P.dead?"✗":""):(pr.st==="done"?"✓":((p.r&&p.r.cur?p.r.cur.fl:pr.s?pr.s[3]:0)&2)?"✗":""))}; });
    if(c.m==="coins") ps.sort((a,b)=>b.v-a.v); if(c.m==="tag") ps.sort((a,b)=>a.v-b.v);
    cx.save(); cx.font=font(s*0.36,800); cx.textBaseline="middle"; let yy=my+s*1.75;
    for(const p of ps.slice(0,8)){ const txt=c.m==="tag"?`${p.v.toFixed(0)} s`:String(p.v); cx.fillStyle="rgba(16,26,82,.5)"; rr(cx,m-s*0.1,yy-s*0.26,s*4.4,s*0.52,s*0.2); cx.fill();
      { const k=s*0.5/(1.3*TS); cx.save(); cx.translate(m+s*0.15,yy+s*0.24); cx.scale(k,k); drawAstronaut(0,0,{skin:p.sk||"pluto",face:1,sqx:1,sqy:1,walk:0,air:false}); cx.restore(); } cx.fillStyle=p.me?"#ffe9a8":"#fff"; cx.textAlign="left"; cx.fillText(p.n,m+s*0.38,yy);
      cx.textAlign="right"; cx.fillText(txt,m+s*4.15,yy); yy+=s*0.6; } cx.restore(); }
  // Countdown / Meldungen
  if(MP.countT>0){ const n=Math.ceil(MP.countT-0.2); dim(0.25); cx.save(); cx.textAlign="center"; cx.textBaseline="middle"; cx.font=font(SH*0.28,900); cx.fillStyle="#fff"; cx.fillText(n>0?String(n):"Go!",SW/2,SH*0.48); cx.restore(); }
  else if(MP.cfg&&MP.cfg.ph==="count"){ cx.save(); cx.textAlign="center"; cx.font=font(SH*0.2,900); cx.fillStyle="#fff"; cx.fillText("Go!",SW/2,SH*0.48); cx.restore(); }
  if(MP.flash){ cx.save(); cx.globalAlpha=Math.min(1,MP.flash.t*2); cx.textAlign="center"; cx.font=font(SH*0.08,900); cx.fillStyle="#ffd45a"; cx.fillText(MP.flash.txt,SW/2,SH*0.32); cx.restore(); }
  if(P&&P.win&&!MP.over){ cx.save(); cx.textAlign="center"; cx.font=font(SH*0.06,900); cx.fillStyle="#fff"; cx.fillText(c.m==="race"?`${MP.game.seat?"On board":"In the pod"}! ${fmtT(MP.game.fin)} – waiting for the others…`:"Done! Waiting for the others…",SW/2,SH*0.2); cx.restore(); }
}

// ---- Menüs ------------------------------------------------------
function mpToast(t){ MP.toast=t; if(MP.ui) mpRenderUI(); }
function showMP(){ state="mp"; MP.ui="menu"; if(MP.apiState==="none"&&MP.via!=="claude"&&!window.claude){ MP.apiP=null; } mpApi(); mpRenderUI(); }
function mpShowMenu(){ state="mp"; MP.ui="menu"; mpRenderUI(); }
function mpColorPicker(onPick){ const wrap=el("div",{class:"bar"}); MP_COLORS.forEach((c,i)=>{ const b=el("button",{class:"sq",title:MP_COLOR_N[i],on:{click:()=>{ MP.color=i; mpSavePrefs(); onPick(); }}});
  b.style.background=c; if(i===MP.color) b.style.outline="3px solid #fff"; wrap.append(b); }); return wrap; }
function mpRenderUI(){
  if(MP.ui==="menu") return mpRenderMenu(); if(MP.ui==="room") return mpRenderRoom(); }
function mpRenderMenu(){
  const nameIn=el("input",{value:MP.name,maxLength:14,placeholder:"Your name",on:{input:()=>{ MP.name=mpSafeName(nameIn.value); mpSavePrefs(); }}});
  const codeIn=el("input",{maxLength:4,placeholder:"Code, e.g. KMPX",autocapitalize:"characters",on:{input:()=>{ codeIn.value=codeIn.value.toUpperCase().replace(/[^A-Z]/g,""); }}});
  const st=MP.apiState;
  const status=st==="ok"?null:el("p",{class:st==="none"?"warnt":"muted",textContent:st==="none"
    ?(window.claude?"Multiplayer isn’t available here. In the Claude app it only works when signed in, and other players must be invited via “Share”. Without this restriction it works at xtobi06-code.github.io/pluto.":"No connection to the Pluto server. Check your internet connection and try again in a moment.")
    :(performance.now()-(MP.apiStart||0)>10000?"Connecting is taking unusually long … Multiplayer only works when Pluto is open in the Claude app or on claude.ai and you’re signed in.":"Connecting to the multiplayer server …")});
  if(st==="wait"&&!MP.waitTimer) MP.waitTimer=setTimeout(()=>{ MP.waitTimer=null; if(MP.ui==="menu"&&MP.apiState==="wait") mpRenderMenu(); },10500);
  const needName=()=>{ if(!MP.name){ nameIn.focus(); nameIn.style.borderColor="#ff6a3d"; return true; } return false; };
  const create=el("button",{class:"pri",textContent:"Create game",disabled:st!=="ok",on:{click:()=>{ if(needName()) return; let code=""; for(let i=0;i<4;i++) code+=MP_CODE_CH[(Math.random()*MP_CODE_CH.length)|0]; mpEnterRoom(code,true); }}});
  const join=el("button",{textContent:"Join",disabled:st!=="ok",on:{click:()=>{ if(needName()) return; const c=codeIn.value.toUpperCase(); if(!/^[A-Z]{4}$/.test(c)){ codeIn.focus(); return; } mpEnterRoom(c,false); }}});
  MP.gamesBox=el("div",{class:"list"});
  const box=openUI(el("h2",{textContent:"Multiplayer"}), status,
    el("div",{class:"mpg"},
      el("div",{}, el("label",{textContent:"Name"}), nameIn, el("label",{textContent:"Skin"}), el("div",{class:"bar"}, skinIconEl(curSkin(),40), el("span",{textContent:" "+((SKINS.find(s=>s.id===curSkin())||{}).name||"Pluto")}), el("button",{class:"ghost",textContent:"Change",on:{click:()=>{ MP.ui=null; hideUI(); MP.wardBack=true; showHangar("equip"); }}})), el("div",{class:"bar"}, create)),
      el("div",{}, el("label",{textContent:"Join with code"}), el("div",{class:"bar"}, codeIn, join), el("label",{textContent:"Open games"}), MP.gamesBox)),
    el("p",{class:"muted",textContent:MP.via==="server"?"Your friends open xtobi06-code.github.io/pluto on their device and join with your code.":"Your friends open Pluto on their own device and join with your code. You can invite them via “Share”."}),
    el("div",{class:"bar end"}, el("button",{class:"ghost",textContent:"Back",on:{click:()=>{ MP.ui=null; hideUI(); toMenu(); }}})));
  box.classList.add("wide");
  codeIn.style.width="10em"; codeIn.style.flex="0 0 auto";
  mpRenderGames();
}
function mpRenderGames(){ const box=MP.gamesBox; if(!box||!box.isConnected) return; box.innerHTML="";
  const gs=mpOpenGames(); if(!gs.length){ box.append(el("p",{class:"muted",textContent:MP.apiState==="ok"?"No open games right now.":"–"})); return; }
  for(const g of gs) box.append(el("div",{class:"row"}, el("div",{class:"meta"}, el("b",{},mpIc(g.m)," ",`${MP_MODES[g.m].n} · ${g.n}`), el("span",{textContent:`${g.l} · ${g.k} players · ${g.ph==="lobby"?"waiting":"running"} · Code ${g.code}`})),
    el("div",{class:"acts"}, el("button",{class:"pri",textContent:"Join",on:{click:()=>{ if(!MP.name){ MP.name="Player"+((Math.random()*90+10)|0); mpSavePrefs(); } mpEnterRoom(g.code,false); }}})))); }
function mpLevelOptions(mode){ const out=[]; if(MP_MODES[mode].arena) MP_ARENAS.forEach(a=>out.push([a.id,"Arena: "+a.n]));
  else LEVELS.forEach(l=>out.push([l.id,l.n.replace(/\s+/," ")])); return out; }
function mpRenderRoom(){
  const c=MP.cfg||{m:"koop",l:"1-1",en:1};
  MP.roomEls={players:el("div",{class:"list"}),info:el("p",{class:"muted"}),modes:el("div",{class:"list"}),hostBox:el("div"),foot:el("div",{class:"bar end sticky"})};
  MP.roomEls.players.className="chips"; MP.roomEls.modes.className="modes";
  const box=openUI(el("h2",{},"Room ",el("span",{textContent:MP.code,style:"letter-spacing:.18em;color:#ffd45a"})),
    el("div",{class:"mpg"},
      el("div",{}, el("p",{class:"muted",textContent:`Friends join with the code ${MP.code}.`}), el("label",{textContent:"Players"}), MP.roomEls.players, MP.roomEls.info),
      el("div",{}, el("label",{textContent:"Game mode"}), MP.roomEls.modes, MP.roomEls.hostBox)),
    MP.roomEls.foot);
  box.classList.add("wide");
  mpRenderRoomDyn(true);
}
function mpRenderRoomDyn(full){
  const E=MP.roomEls; if(!E||!E.players.isConnected) return; const c=MP.cfg||{m:"koop",l:"1-1",en:1,ph:"lobby"};
  E.players.innerHTML="";
  for(const p of mpParticipants()){ const pr=p.me?{n:MP.name,c:MP.color,sk:curSkin()}:p.pres; const isHost=p.me?MP.host:p.peer===MP.hostPeer;
    const dot=skinIconEl(pr&&pr.sk,28);
    E.players.append(el("span",{class:"chip"},dot," ",(p.me?(MP.name||"You")+" (you)":(mpSafeName(pr.n)||"Player"))+(!p.me&&pr.st&&pr.st!=="lobby"?" · in game":""),isHost?mpIc("crown"):null)); }
  // Modi
  const modeKey=c.m+"|"+MP.host; if(full||E.modeKey!==modeKey){ E.modeKey=modeKey; E.modes.innerHTML="";
    for(const k in MP_MODES){ const md=MP_MODES[k], on=k===c.m;
      const row=el("div",{class:"mode"+(on?" on":"")+(MP.host&&!on?" pick":"")}, el("b",{},mpIc(k)," ",md.n), md.s);
      if(MP.host&&!on){ row.addEventListener("click",()=>{ const ar=MP_MODES[k].arena; mpHostSet({m:k,en:MP_MODES[k].en,l:ar?"A1":(c.l&&c.l[0]!=="A"?c.l:"1-1")}); }); }
      E.modes.append(row); } }
  // Host-Einstellungen
  const hk=[MP.host,c.m,c.l,c.en,c.ph].join("|"); if(full||E.hk!==hk){ E.hk=hk; E.hostBox.innerHTML="";
    const dsc=el("p",{class:"muted",textContent:MP_MODES[c.m].d}); dsc.style.fontSize="13px"; E.hostBox.append(dsc);
    E.foot.innerHTML=""; E.foot.append(el("button",{class:"ghost",textContent:"Leave room",on:{click:()=>mpLeaveRoom(false)}}));
    if(MP.host) E.foot.append(el("button",{class:"pri",textContent:"Start game",on:{click:()=>mpHostStart()}}));
    if(MP.host){ const sel=el("select",{on:{change:()=>mpHostSet({l:sel.value})}});
      for(const [v,n] of mpLevelOptions(c.m)){ const o=el("option",{value:v,textContent:n}); if(v===c.l) o.selected=true; sel.append(o); }
      const en=el("input",{type:"checkbox",checked:!!c.en,on:{change:()=>mpHostSet({en:en.checked?1:0})}}); en.style.width="auto";
      E.hostBox.append(el("label",{textContent:MP_MODES[c.m].arena?"Arena":"Level"}), sel, el("div",{class:"bar"}, en, el("span",{textContent:"Enemies in level"}))); }
    else E.hostBox.append(el("p",{class:"muted",textContent:`${mpLevelName(c.l)} · Enemies ${c.en?"on":"off"}`})); }
  E.info.textContent=MP.host?(MP.remotes.size?"":"You’re alone in the room – wait for others or start to try it out."):(c.ph==="lobby"?"Waiting for the host to start the game …":"The game is running – you’ll join in a moment.");
}
function mpShowResults(){
  MP.ui="results"; const c=MP.cfg||{}, rows=c.res||[], m=c.m;
  const medal=i=>i<3?mpIc("m"+i,24):`${i+1}.`;
  const list=el("div",{class:"list"});
  rows.forEach((r,i)=>{ const dot=skinIconEl(r.sk,26);
    const val=m==="coins"?`${r.sc|0} coins`:m==="tag"?`${(+r.ft||0).toFixed(1)} s as it`:(typeof r.fin==="number"?(m==="race"?(i<(c.seats||1)?"":"Pod · "):"")+fmtT(r.fin):"didn’t finish");
    list.append(el("div",{class:"row"}, el("b",{},medal(i)," ",dot," ",mpSafeName(r.n)||"Player",r.p===MP.myPeer?" (you)":""), el("span",{textContent:val}))); });
  const title=m==="koop"?"Level complete!":rows.length&&rows[0].p===MP.myPeer?"You won!":rows.length?`${mpSafeName(rows[0].n)||"Someone"} wins!`:"The end";
  openUI(el("h2",{textContent:title}), el("p",{class:"muted",textContent:`${MP_MODES[m]?MP_MODES[m].n:""} · ${mpLevelName(c.l)}`+(m==="race"&&rows.length>1?` · Rocket seats: ${c.seats||1}`:"")}), list,
    el("div",{class:"bar end"}, el("button",{class:"ghost",textContent:"Leave room",on:{click:()=>mpLeaveRoom(false)}}),
      MP.host?el("button",{textContent:"To lobby",on:{click:()=>mpHostSet({ph:"lobby",back:1})}}):null,
      MP.host?el("button",{class:"pri",textContent:"Again",on:{click:()=>mpHostStart()}}):el("span",{class:"muted",textContent:"The host decides what happens next."})));
  SFX.win();
}
// ---- Bewegliche Plattformen: Mitspieler übernehmen die Positionen des Hosts (weich nachgeführt) ----
{ const prevPre=mechPre; mechPre=function(){ prevPre(); if(!MP.inGame||MP.host||!L) return; const r=MP.remotes.get(MP.hostPeer), pl=r&&r.pres&&r.pres.pl;
    const plats=ents.filter(o=>o.k==="plat"&&o.type!=="krak"); if(Array.isArray(pl)&&pl!==MP.lastPl){ MP.lastPl=pl;
      for(let i=0;i<Math.min(pl.length,plats.length);i++){ const q=pl[i], o=plats[i]; if(!Array.isArray(q)) continue; const hx=+q[0], hy=+q[1]; if(!isFinite(hx)||!isFinite(hy)) continue;
        if(o.type==="s") continue; if(o.type==="o"){ const ha=Math.atan2(hy-o.cy,hx+o.w/2-o.cx), la=o.a0+levelTime*o.spd; let d=((ha-la)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI; o.a0+=d*0.5; continue; }
        const ex=hx-o.x, ey=hy-o.y; if(Math.abs(ex)>3||Math.abs(ey)>3){ o.x+=ex; o.y+=ey; o.mcx=0; o.mcy=0; } else { o.mcx=ex; o.mcy=ey; } o.dir=q[2]<0?-1:1; } }
    for(const o of plats){ if(!o.mcx&&!o.mcy) continue; const dx=(o.mcx||0)*0.2, dy=(o.mcy||0)*0.2; o.x+=dx; o.y+=dy; o.mcx-=dx; o.mcy-=dy;
      if(P.plat===o){ P.x+=dx; } if(Math.abs(o.mcx)<0.01) o.mcx=0; if(Math.abs(o.mcy)<0.01) o.mcy=0; } }; }
