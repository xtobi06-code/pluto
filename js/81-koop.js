// ================================================================
//  KAMPAGNE ZU ZWEIT
//  Beide Geräte rechnen dieselbe Welt im selben Takt: Schritt k gehört auf beiden zur selben Zeit der Server-Uhr. Gegner, Plattformen, Fallen und Bosse
//  sind deshalb gleichzeitig am selben Ort, ohne dass sie jemand verschicken muss. Übertragen wird nur, was die Spieler tun (Münze, Treffer, Flagge …).
//  Die eigene Figur reagiert sofort. Ob man getroffen wird, entscheidet das eigene Bild.
//  Beim Boss kennt jedes Gerät dieselben Zielpunkte und denselben Zufall. Treffer gelten auf beiden ab demselben, knapp in der Zukunft liegenden Schritt.
// ================================================================
const CO_H=4, CO_B=[0], coPlay=(w,k)=>k<6||CO_B.includes(w); /* gemeinsame Herzen; Festungen, die zu zweit spielbar sind (normale Level: alle) */
const CO={want:0,q:0,on:false,k:0,t0:0,lv:-1,log:[],got:0,buf:new Map(),at:[],ids:new Map(),tg:[],hist:new Map(),dv:0,fb:false,rx:0,ap:0};
const coRoom=()=>!!MP.room&&!PT.solo&&(MP.cfg?MP.cfg.m==="coop":!!CO.want);
MP_MODES.coop={n:"Co-op"};
const coMate=()=>{ for(const r of MP.remotes.values()) if(!r.isBot&&r.pres&&r.pres.v===1) return r; return null; };
/* wer kurz die Verbindung verliert, zählt noch mit; nach ein paar Sekunden geht es allein weiter */
const coAlone=()=>{ const r=coMate(); return !r||!!r.bye||!!r.away&&performance.now()-r.away>6000; };
const coName=()=>{ const r=coMate(); return r?ptName({pres:r.pres,r}):"your friend"; };
const coMateUp=()=>{ const r=coMate(), c=r&&r.cur; return !!c&&!coAlone()&&!(c.fl&6); };

// ---- Fortschritt: je Level ein Zeichen (8 = geschafft, dazu die Sterne) --------
function coProg(){ return LEVELS.map(l=>{ const s=save.levels[l.id]; return ((s&&s.done?8:0)+(s?(s.stars[0]?1:0)+(s.stars[1]?2:0)+(s.stars[2]?4:0):0)).toString(16); }).join(""); }
const coPg=()=>{ const r=coMate(), p=r&&r.pres.pg; return typeof p==="string"?p:""; };
const coDid=id=>(parseInt(coPg()[LV_BY_ID[id]]||"0",16)&8)>0;
/* gleiche Regel wie slotOpen, nur mit dem Stand des anderen */
function coHisOpen(w,k){ const r=coMate(); if(!r) return true; if(r.pres.dv) return true; for(let i=0;i<w;i++){ const l=WORLDS[i].ids; if(!coDid(l[l.length-1])) return false; } return k===0||coDid(WORLDS[w].ids[k-1]); }
const coOpen=(w,k)=>coPlay(w,k)&&slotOpen(w,k)&&coHisOpen(w,k);
function coStarsBoth(i){ const m=idStars(LEVELS[i].id), h=parseInt(coPg()[i]||"0",16); return [0,1,2].map(j=>!!m[j]&&(coAlone()||!!(h&(1<<j)))); }

// ---- Raum --------------------------------------------------------
{ const p=mpCleanCfg; mpCleanCfg=function(c){ const q=p(c), o=c.co; q.co=q.m==="coop"&&o&&typeof o==="object"?{w:clamp(o.w|0,0,WORLDS.length-1),s:clamp(o.s|0,0,6),id:typeof o.id==="string"&&LV_BY_ID[o.id]!==undefined?o.id:"",t0:+o.t0||0,gp:typeof o.gp==="string"?o.gp.slice(0,64):"",fb:o.fb?1:0}:null; return q; }; }
{ const p=mpBuildPresence; mpBuildPresence=function(){ const q=p(); if(!coRoom()) return q; q.pg=coProg(); q.dv=DEV?1:0; if(coOn()){ const n=performance.now(); if(!CO.cl||CO.cl[0]!==CO.q||n-CO.clT>900){ CO.clT=n; CO.cl=[CO.q,CO.log.length,coThin(CO.log),CO.got]; const r=coMate(), l=r&&r.pres.cl; /* er hat neu geladen und kennt seine eigenen Meldungen nicht mehr */ q.cr=CO.cr=l&&l[0]===CO.q&&l[1]<CO.got?[CO.q,coThin(CO.his)]:null; CO.cl=JSON.parse(JSON.stringify(CO.cl)); } q.cl=CO.cl; q.cr=CO.cr||null; } else { q.cl=null; q.cr=null; } return q; }; }
/* längst nachgewachsene Blöcke braucht niemand mehr: hält die Nachricht klein */ const coThin=l=>l.map(e=>e[0]===10&&CO.k-e[3]>1500||e[0]===19&&CO.k-e[2]>1500?[0]:e);
function coInvite(){ audioInit(); if(!MP.name&&ACC){ MP.name=mpSafeName(ACC.user); mpSavePrefs(); } if(!MP.room) CO.want=1; ptInviteCard(); }
/* im Raum: beide sehen dieselbe Karte, der Gastgeber wählt */
function coLobby(){ if(MP.inGame) return; if(state!=="map"){ CO.on=false; goMap(); } }
{ const p=ptLobby; ptLobby=function(){ if(coRoom()) return coLobby(); return p(); }; }
{ const p=mpLeaveRoom; mpLeaveRoom=async function(silent){ if(!coRoom()) return p(silent); CO.want=0; CO.on=false; const z=p(true); MP.ui=null; if(!silent&&(state!=="map")) goMap(); return z; }; }
{ const p=mpHostTick; mpHostTick=function(dt){ if(!MP.hcfg||MP.hcfg.m!=="coop") return p(dt); const o=MP.hcfg.co||{w:0,s:0,id:"",t0:0,gp:""}, r=coMate(); let n=o; if(state==="map"&&!MP.inGame&&(o.w!==MAP.w||o.s!==MAP.sel)) n=Object.assign({},n,{w:MAP.w,s:MAP.sel}); if(r&&!r.away&&o.gp!==r.peer&&(!o.gp||!MP.remotes.has(o.gp))) n=Object.assign({},n,{gp:r.peer}); if(n!==o||!MP.hcfg.co) mpHostSet({co:n}); }; }
/* Zwei spielen schon: Der Dritte geht wieder. Nach einem Gastgeberwechsel steht dort kurz noch der frühere Gast, deshalb erst nach einem Moment */
const coThird=()=>{ const o=MP.cfg&&MP.cfg.m==="coop"&&MP.cfg.co; return !!o&&!MP.host&&!!o.gp&&!!MP.myPeer&&o.gp!==MP.myPeer&&o.gp!==MP.hostPeer&&MP.remotes.has(o.gp); };
{ const p=mpCfgChanged; mpCfgChanged=function(old){ p(old); const c=MP.cfg; if(!c||c.m!=="coop") return; const o=c.co; if(coThird()) return;
  if(c.ph==="lobby"){ coLobby(); if(!MP.host&&o&&state==="map"&&!MAP.reveal&&(MAP.w!==o.w||MAP.sel!==o.s)){ if(MAP.w!==o.w){ MAP.w=o.w; MAP.travel=null; ensureBG(WORLDS[o.w].theme); MAP.cur=o.s; M3.camF=M3.camTarget=o.s; } else if(MAP.cur!==o.s) MAP.travel={to:o.s,seg:MAP.cur+(o.s>MAP.cur?0:-1),t:o.s>MAP.cur?0:1,dir:o.s>MAP.cur?1:-1}; MAP.sel=o.s; M3.follow=true; } } }; }
/* der Gast kann auf der Karte nur zusehen */
{ const p=mapSelect; mapSelect=function(k){ if(coRoom()&&!MP.host) return; return p(k); }; const q=mapWorld; mapWorld=function(d){ if(coRoom()&&!MP.host) return; return q(d); }; }
function coStart(w,k){ if(!MP.host){ return; } if(w==null){ if(MAP.travel||MAP.reveal) return; w=MAP.w; k=MAP.cur; } const id=WORLDS[w].ids[k]; if(!coMate()||coAlone()||!coOpen(w,k)||!idBuilt(id)) return; goFull(); audioInit(); save.map={w,cur:k}; persist(); mpHostSet({seq:MP.hcfg.seq+1,ph:"play",back:0,co:Object.assign({},MP.hcfg.co,{w,s:k,id,t0:Math.round(mpClock()+1700),fb:!idDone(id)||!coDid(id)?1:0})}); }
{ const p=mpBeginGame; mpBeginGame=function(c,n){ if(c.m!=="coop") return p(c,n); if(!c.co||!c.co.id||coThird()) return; p(c,n); MP.game=null; coBegin(c); }; }

// ---- Levelstart --------------------------------------------------
function coBegin(c){ const i=LV_BY_ID[c.co.id]; Object.assign(CO,{q:c.seq%1e6,on:false,k:0,t0:c.co.t0,lv:i,log:[],got:0,his:[],buf:new Map(),at:[],tg:[],hist:new Map(),d:[0,0],zone:0,hz:0,zT:0,gM:0,gH:0,bw:0,rT:0,brT:0,ov:0,fb:!!c.co.fb,cl:null,cr:null,mt:0,tw:0,twT:0,hb:0,sil:0,ev:null});
  loadCo(i); coWorldStart(); CO.pop=null; CO.on=true; mpSendPresence(true); }
function loadCo(i){ startLevel(decodeLevel(LEVELS[i]),{idx:i,co:1}); L.lives=CO_H; CO.ids=new Map(); let n=0; for(const e of ents){ if(e.k==="star"){ e.id=9000+e.idx; } else e.id=n++; CO.ids.set(e.id,e); } tick=0; levelTime=0; acc=0; freeze=0; P.wait=false; P.inv=1.5; coSide(); const r=coMate(); if(r){ r.buf=[]; r.disp=r.cur=r.lc=null; } input.jumpEdge=input.fireEdge=false; }
const coNow=()=>Math.floor((mpClock()-CO.t0)/1000/TICK);
/* Takt halten: genau so viele Schritte, wie die gemeinsame Uhr verlangt */
{ const p=mpTick; mpTick=function(dt){ p(dt); if(coRoom()) coCare(); if(!coOn()||!CO.on||state!=="play") return; coRead(); coShow(dt); const b=(mpClock()-CO.t0)/1000/TICK-CO.k; if(b>40){ /* Gerät war weg: Die Welt läuft still nach, die Figur wartet geschützt */ const m=muted; muted=true; CO.sil=1; try{ for(let n=Math.min(500,Math.floor(b));n>0;n--){ coPre(); coWorld(); } } finally{ muted=m; CO.sil=0; } parts.length=0; pops.length=0; P.inv=Math.max(P.inv,1.5); acc=-dt; } else acc=clamp(b*TICK,0,0.7)-dt; }; }
function coCare(){ if(coThird()){ CO.dr=CO.dr||performance.now(); if(performance.now()-CO.dr>2000){ CO.dr=0; mpLeaveRoom(false); CO.msg=["This game already has two players",performance.now()]; } return; } if(CO.dr){ CO.dr=0; MP.lastSeq=-1; mpCfgChanged(MP.cfg); } if(!MP.inGame&&CO.had&&(!coMate()||coMate().bye)){ CO.had=0; CO.msg=["Your friend has left",performance.now()]; } else if(coMate()) CO.had=1; if(coOn()&&CO.on&&coAlone()&&!CO.bn){ CO.bn=1; CO.note=["Your friend is gone. You play on alone",performance.now()]; } else if(coOn()&&!coAlone()) CO.bn=0; }

// ---- Schritt -----------------------------------------------------
{ const p=step; step=function(){ if(!coOn()) return p(); if(!CO.on) return; coPre(); const nur=P.dead||P.win||!!FTR; p(); if(nur) coWorld(); tick=CO.k; levelTime=CO.k*TICK; coPost(); }; }
function coPre(){ CO.k++; const k=CO.k; tick=k-1; levelTime=(k-1)*TICK; freeze=0; if(CO.at.length){ const l=CO.at.filter(a=>a[0]<=k); if(l.length){ CO.at=CO.at.filter(a=>a[0]>k); l.sort((a,b)=>a[0]-b[0]); for(const a of l) a[1](k-a[0]); } }
  if(CO.bw&&k===CO.bw&&L.boss&&L.boss.alive){ L.boss.seen=true; SFX.bossIntro(); trauma=0.4; } }
/* die Welt ohne den eigenen Spieler: Er ist gerade getroffen, geht durch ein Tor oder steigt in die Rakete */
const coNo=()=>({x:-99,y:-99,ox:-99,oy:-99,vx:0,vy:0,face:1,dead:true,win:false,ground:false,hidden:true,nova:0,inv:9,shoes:0,mega:0,airJumps:0,lastPress:-999,lastGround:-999,sqx:1,sqy:1,sqT:1,walk:0,boost:0,airT:0});
function coAs(q,fn){ const Q=P; P=q; try{ return fn(); } finally{ P=Q; } }
function coWorld(){ const k=CO.k; tick=k; levelTime=k*TICK; coAs(coNo(),()=>{ mechPre(); for(const e of ents) if(e.k==="plat") movePlat(e); for(const e of ents){ if(bossSleeps(e)){ e.ox=e.x; e.oy=e.y; continue; } updateEnt(e); } let n=0; for(const e of ents) if(!e.gone) ents[n++]=e; ents.length=n; }); }
function coPost(){ const k=CO.k, me=!P.dead&&!P.win&&!FTR;
  for(const q in L.crumb){ const o=L.crumb[q]; if(!o.co){ o.co=1; const [x,y]=q.split(",").map(Number); coSay(10,x,y,k,o.c.charCodeAt(0)); } } if(L.crumble) L.crumble.forEach((r,i)=>{ if(r.st==="shake"&&!r.co){ r.co=1; coSay(19,i,k); } else if(r.st==="solid") r.co=0; });
  /* Tor und Rakete öffnen sich erst, wenn beide davorstehen */ let z=0; const f=L.fort; if(me&&P.ground){ if(f&&L.boss&&L.boss.alive&&f.in.open>0.6&&Math.abs(P.x-f.in.x)<1.9&&Math.abs(P.y-f.in.y)<0.3) z=1; else for(const e of ents) if(e.k==="rocket"&&Math.abs(P.x-e.x)<2.6&&Math.abs(P.y-e.y)<0.6&&(!L.hasBoss||L.bossDead)) z=2; } if(z!==CO.zone){ CO.zone=z; coSay(14,z); }
  if(z&&!(CO.zT>k)&&(CO.hz===z||coAlone())){ const T=k+coLead(); coSay(15,z,T); coGo(z,T); }
  coWorlds(k); if(P.dead&&CO.bnk&&k%6===0) CO.bnk=0; coHost(k); if(k%30===0) coKeep(k); }
/* so viele Schritte Vorlauf braucht eine Verabredung, damit sie sicher rechtzeitig beim anderen ist */
const coLead=()=>{ const r=coMate(); return coAlone()?1:clamp(Math.ceil(((r.lag==null?0.09:r.lag)*1.25+0.045)/TICK),6,24); };
function coGo(z,T){ if(CO.zT>=T-1&&CO.zT) { if(CO.zT<=T) return; } CO.zT=T+(z===1?200:1e9); CO.at.push([T,late=>{ if(z===2){ const r=ents.find(e=>e.k==="rocket"); if(r&&!P.win){ if(P.dead){ coBack(); } P.hidden=false; if(Math.abs(P.x-r.x)>3.5){ P.x=P.ox=r.x-1.2; P.y=P.oy=r.y; } startWin(r); winT=late*TICK; } return; } const f=L.fort; if(!f) return; if(P.dead) coBack(true); f.in.open=1; if(Math.abs(P.x-f.in.x)>2.5||Math.abs(P.y-f.in.y)>0.4){ P.x=P.ox=f.in.x; P.y=P.oy=f.in.y; } FTR={t:late*TICK,e:f.in,x0:P.x,done:false}; P.vx=0; SFX.gateIn(); CO.bw=T+100; }]); }
const coSleeps=()=>!(CO.bw&&CO.k>=CO.bw);
/* läuft gerade der Bosskampf? */ const coBoss=()=>!!(CO.bw&&CO.k>=CO.bw-60&&L.boss&&L.boss.alive);

// ---- Meldungen ---------------------------------------------------
/* dauerhaft: nummeriert, geht sofort raus und steht zusätzlich im Zustand, damit nach einem Verbindungsabbruch nichts fehlt */
function coSay(...e){ if(CO.sil&&e[0]===10) return; CO.log.push(e); coSend([8e9,CO.q,CO.log.length-1,...e]); }
/* flüchtig: nur für den Moment */ const coSend=a=>{ if(MP.room&&MP.room.canMove&&MP.room.canMove()&&!coAlone()) MP.room.move(a); }, coQuick=(...e)=>coSend([8e9,CO.q,-1,...e]);
function coGot(peer,m){ const r=coMate(); if(!r||r.peer!==peer||!coOn()||m[1]!==CO.q||!CO.on) return; const i=m[2], e=m.slice(3); if(i<0){ coFast(e); return; } if(i<CO.got) return; CO.buf.set(i,e); coDrain(); }
function coDrain(){ while(CO.buf.has(CO.got)){ const e=CO.buf.get(CO.got); CO.buf.delete(CO.got); CO.got++; CO.his.push(e); coDo(e); } }
function coRead(){ const r=coMate(), a=r&&r.pres; if(!a) return; if(Array.isArray(a.cl)&&a.cl[0]===CO.q&&a.cl!==CO.rd&&Array.isArray(a.cl[2])){ CO.rd=a.cl; for(let i=CO.got;i<Math.min(2000,a.cl[2].length);i++) if(Array.isArray(a.cl[2][i])&&!CO.buf.has(i)) CO.buf.set(i,a.cl[2][i]); coDrain(); }
  /* nach dem Neuladen: eigene frühere Meldungen vom anderen zurückholen */ if(Array.isArray(a.cr)&&a.cr[0]===CO.q&&Array.isArray(a.cr[1])&&a.cr[1].length>CO.log.length&&CO.crD!==CO.q+"|"+a.cr[1].length){ CO.crD=CO.q+"|"+a.cr[1].length; const neu=a.cr[1].slice(CO.log.length); for(const e of neu) if(Array.isArray(e)){ CO.log.push(e); coDo(e,true); } } }
/* Meldung des anderen anwenden (mine: eigene, nach dem Neuladen) */
function coDo(e,mine){ const [t,a,b,c,d]=e, k=CO.k, g=CO.ids.get(a), seh=(x,y,fn)=>{ const m=muted; if(!hear(x,y)||CO.sil) muted=true; try{ fn(); } finally{ muted=m; } }; CO.rx=1; try{ switch(t){
  case 1: if(g&&!g.gone&&g.k==="coin"){ g.gone=true; L.coins++; sparkle(g.x,g.y,"#ffd45a",4); } break;
  case 2: if(g&&!g.gone&&g.k==="star"){ g.gone=true; L.stars[g.idx]=true; SFX.star(); sparkle(g.x,g.y,"#ff9ee3",22); if(!mine) CO.note=[coName()+" found a star!",performance.now()]; } break;
  case 3: if(g&&g.alive&&!g.gone) seh(g.x,g.y,()=>killEnemy(g,!!b)); break;
  case 4: { const q=tch(a,b); if(q==="?"||ITEM_OF[q]) seh(a,b,()=>{ SFX.bump(); L.bumps.set(a+","+b,1); tcInval(a,b,0); setTile(a,b,"E"); if(q==="?") collectCoin(a+0.5,b-0.4,true); else { spawnItem(a,b,q); coFF(ents[ents.length-1],k-c); } }); break; }
  case 5: { const o=ents.find(o=>o.k==="item"&&o.iid===a+","+b); if(o){ o.gone=true; sparkle(o.x,o.y-0.4,"#8fe9ff",10); } break; }
  case 6: if(a===900){ if(mine) CO.gM=1; else CO.gH=1; } else if(g){ if(mine) g.mine=1; else g.his=1; coFlag(g,true); } break;
  case 7: CO.d[mine?0:1]++; coHearts(); if(!mine){ SFX.hurt(); CO.mt=k; } break;
  case 9: CO.at.push([a,()=>coHit(b/100,!!c,d)]); break;
  case 10: { const q=a+","+b, z=String.fromCharCode(d); if(tch(a,b)===(z==="b"?"-":z)&&!L.crumb[q]) L.crumb[q]={c:z,t:Math.max(0,(k-c)*TICK),gone:false,co:1}; break; }
  case 11: if(tch(a,b)==="W") seh(a,b,()=>meltHit(a,b)); break;
  case 13: if(g&&g.st==="hang"){ g.st="shake"; g.t=0; coFF(g,k-b); } break;
  case 14: if(!mine) CO.hz=a; break;
  case 15: coGo(a,b); break;
  case 18: coBossAgain(a); break; default: coDoW(e,mine); break;
  case 19: { const r=L.crumble&&L.crumble[a]; if(r&&r.st==="solid"){ r.st="shake"; r.co=1; r.t=Math.max(0,(k-b)*TICK); } break; } } } finally{ CO.rx=0; } }
function coFast(e){ const k=CO.k, r=coMate(); switch(e[0]){
  case 100: CO.tg.push([e[1],e[2],e[3]]); if(CO.tg.length>40) CO.tg.shift(); break;
  case 101: coBossCmp(e); break;
  case 102: coFoeCmp(e); break;
  case 103: if(MP.host) coAsk(e[1]); break; case 104: coFastW(e); break;
  case 112: { const n=clamp(k-e[1],0,30), x=e[2]+e[4]*TICK*n; ents.push({k:"shot",gh:1,gun:r&&r.pres.gn||"std",mo:0,x,y:e[3]+e[5]*TICK*n,ox:x,oy:e[3],vx:e[4],vy:e[5],life:0.85-n*TICK,pierce:!!e[6],hit:null}); if(hear(e[2],e[3])&&k-(CO.sT||0)>5){ CO.sT=k; SFX.blast(r&&r.pres.gn||"std",false); } break; } } }
/* ein einzelnes Ding n Schritte nachholen */
function coFF(e,n){ n=clamp(n|0,0,240); if(!n||!e) return; const m=muted, pl=parts.length; muted=true; try{ coAs(coNo(),()=>{ for(;n>0&&!e.gone;n--) updateEnt(e); }); } finally{ muted=m; parts.length=Math.min(parts.length,pl); } }

// ---- Was der eigene Spieler auslöst ------------------------------
const coRnd=s=>()=>{ s=(s+0x6D2B79F5)|0; let t=Math.imul(s^(s>>>15),1|s); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; };
{ const p=updateEnt; updateEnt=function(e){ if(!coOn()) return p(e); /* hat der andere schon geholt */ if(e.gone) return; if(e.gh) return coGhost(e); const gone=e.gone, st=e.st, own=!CO.rx&&P.x>-50; if(e.type==="boss"||e.temp||e.k==="gice"||e.k==="wdecoy"||e.k==="rod"||e.k==="disc"){ const R=Math.random, n=ents.length; Math.random=coRnd(CO.q*7919+CO.k*104729+(e.id||0)*13); try{ p(e); } finally{ Math.random=R; } /* wann der Boss was geworfen hat */ if(e.type==="boss") for(let i=n;i<ents.length;i++) ents[i].bs=CO.k; } else p(e);
  if(!gone&&e.gone&&e.id!=null&&own&&(e.k==="coin"||e.k==="star")) coSay(e.k==="coin"?1:2,e.id); if(e.type==="icicle"&&st==="hang"&&e.st==="shake"&&e.id!=null&&own) coSay(13,e.id,CO.k); }; }
function coGhost(e){ e.ox=e.x; e.oy=e.y; e.life-=TICK; e.x+=e.vx*TICK; e.y+=(e.vy||0)*TICK; if(e.life<=0||solidAt(Math.floor(e.x+Math.sign(e.vx)*0.15),Math.floor(e.y-0.18))){ e.gone=true; sparkle(e.x,e.y-0.2,"#ffb347",4); return; } if(!e.pierce) for(const o of ents) if(o.k==="enemy"&&o.alive&&!o.hidden&&!o.under&&Math.abs(o.x-e.x)<o.w/2+0.2&&e.y>o.y-o.h-0.1&&e.y-0.36<o.y){ e.gone=true; return; } }
{ const p=killEnemy; killEnemy=function(e,flip){ if(coOn()&&!CO.rx&&!CO.ap&&e.alive&&e.id!=null&&e.type!=="boss") coSay(3,e.id,flip?1:0); return p(e,flip); }; }
{ const p=bumpBlock; bumpBlock=function(x,y){ if(!coOn()||CO.rx) return p(x,y); const c=tch(x,y); if(c==="?"||ITEM_OF[c]) coSay(4,x,y,CO.k); return p(x,y); }; }
{ const p=givePower; givePower=function(t){ if(coOn()&&!CO.rx){ const e=ents.find(o=>o.k==="item"&&o.gone&&!o.co&&o.type===t&&o.iid); if(e){ e.co=1; const [x,y]=e.iid.split(",").map(Number); coSay(5,x,y); } } return p(t); }; }
{ const p=meltHit; meltHit=function(x,y){ if(coOn()&&!CO.rx) coSay(11,x,y); return p(x,y); }; }
{ const p=fire; fire=function(){ if(!coOn()) return p(); const n=ents.length; p(); for(let i=n;i<ents.length;i++){ const e=ents[i]; if(e.k==="shot"&&!e.gh) coQuick(112,CO.k,Math.round(e.x*100)/100,Math.round(e.y*100)/100,Math.round(e.vx*10)/10,e.vy,e.pierce?1:0); } }; }
/* Flagge: gilt erst, wenn beide sie berührt haben */
function coFlag(e,nur){ if(!nur&&!e.mine&&!P.dead&&Math.abs(P.x-e.x)<0.7&&P.y>e.y-2.5&&P.y<=e.y+0.2){ e.mine=1; coSay(6,e.id); if(!e.his&&!coAlone()){ SFX.click(); sparkle(e.x,e.y-2.2,"#ffe27a",8); } } if(!e.on&&e.mine&&(e.his||coAlone())){ e.on=true; L.check={x:e.x,y:e.y}; SFX.check(); sparkle(e.x,e.y-2.2,"#7affd4",16); } }
function coGate(){ const f=L.fort; if(!CO.gM&&!P.dead&&!P.win&&Math.abs(P.x-f.in.x)<1.6&&P.ground&&Math.abs(P.y-f.in.y)<0.3){ CO.gM=1; coSay(6,900); } return CO.gM&&(CO.gH||coAlone()); }
/* steht der andere auf dieser sinkenden Plattform? */
function coStands(e){ const r=coMate(); return !!r&&r.pl===e.id&&e.id!=null&&coMateUp(); }

// ---- Getroffen und zurück ----------------------------------------
function coHearts(){ if(!L) return; L.lives=Math.max(0,CO_H-CO.d[0]-CO.d[1]); if(L.lives<=0&&!CO.ov){ CO.ov=CO.k+75; CO.at.push([CO.ov,()=>{ if(!P.win){ overStart(); CO.ovT=performance.now(); } }]); } }
{ const p=die; die=function(fell,lava){ if(!coOn()) return p(fell,lava); if(P.dead||P.win||P.coB) return; p(fell,lava); freeze=0; CO.d[0]++; coSay(7); coHearts(); CO.bnk=1; const r=coMate(), fight=coDanger(), hin=!coMateUp(); CO.rT=CO.k+(coBoss()?420:fight?200:130); if(fight&&(hin||coAlone())&&L.lives>0){ const T=CO.k+110; coSay(18,T); coBossAgain(T); } }; }
{ const p=hurt; hurt=function(){ if(coOn()&&P.coB) return; return p(); }; }
/* beide am Boden: Der Kampf beginnt für beide im selben Augenblick von vorn */
function coBossAgain(T){ if(CO.brT&&Math.abs(CO.brT-T)<200) return; CO.brT=T; CO.rT=Math.max(CO.rT,T); CO.at.push([T,()=>{ const fl=coFlood(); coLavaOff(); if(!coBoss()&&fl){ if(P.dead) coBack(); return; } ents=ents.filter(e=>!["goo","ember","wave","boulder","laser","dia"].includes(e.k)&&!e.sun&&!e.temp&&e.type!=="krak"); CO.bw=0; CO.zT=0; CO.tg=[]; CO.hist.clear(); CO.hb=0; if(L.fort){ L.fort.in.open=0; L.fort.back=0; L.fort.hold=false; } bossRestart(); if(P.dead||L.fort&&fortZone(P.x)==="hall") coBack(); }]); }
function coDead(){ P.ox=P.x; P.oy=P.y; deadT+=TICK; if(deadT<1){ P.vy+=G_RISE*0.9*TICK; P.y+=P.vy*TICK; } else { P.hidden=true; /* bis es weitergeht, dem anderen zusehen */ const c=coMateUp()&&coMate().cur; MP.spec=c?{x:c.x,y:c.y,face:c.f,ground:!!(c.fl&256),vy:0}:null; if(c) updateCam(); } updateParts(); input.jumpEdge=input.fireEdge=false; if(CO.k>=CO.rT&&!CO.ov&&!(CO.brT>CO.k)) coBack(); }
/* zurück ins Spiel: an der letzten gemeinsamen Flagge, im Bosskampf in einer Blase neben dem anderen */
function coBack(still){ const b=L.boss, c=coMateUp()&&coMate().cur; MP.spec=null; if(coDanger()&&c&&!still){ const B=coBoss()&&b||{}, a=(B.ax0??c.x-6)+1.2, z=(B.ax1??c.x+6)-1.2, x=coSpot(clamp(c.x+(c.x>(a+z)/2?-2.5:2.5),a,z),c.y); let y=Math.floor(c.y)-1, n=0; while(n<7&&y>2&&!overlapSolid(x,y-1,PW,PH+0.2)){ y--; n++; } spawnPlayer({x,y}); P.coB=2.6; P.inv=0; P.ground=false; }
  else { spawnPlayer(L.check||L.start); coSide(); P.inv=1.5; IRIS={t:0}; } P.wait=false; P.hidden=false; input.jumpEdge=input.fireEdge=false; if(CO.gone) CO.gone=0; mpSendMove(true); }
/* nebeneinander statt ineinander */ function coSide(){ if(MP.host||coAlone()) return; for(const d of [1.1,-1.1]){ const x=P.x+d, j=Math.floor(P.y+0.1); if(SOLID.has(tch(Math.floor(x),j))&&!overlapSolid(x,P.y-0.02,PW,PH)){ P.x=P.ox=x; return; } } }
/* über festem Boden, nicht über Lava oder Stacheln */
function coSpot(x,y){ const gut=q=>{ for(let j=Math.floor(y)-1;j<L.H;j++){ const c=tch(Math.floor(q),j); if(c==="^"||c==="L") return false; if(SOLID.has(c)||c==="-") return true; } return false; }; for(let d=0;d<8;d+=0.5) for(const s of [1,-1]) if(gut(x+s*d)&&!overlapSolid(x+s*d,y-1,PW,PH)) return x+s*d; return x; }
/* Blase: schwebt herab, lässt sich lenken und platzt bei Sprung oder Bodenkontakt */
{ const p=mechMaxFall; mechMaxFall=function(m){ return coOn()&&P.coB>0?2.2:p(m); }; }
{ const p=stepRest; stepRest=function(inp){ if(coOn()&&P.coB>0){ P.coB-=TICK; if(P.ground||P.vy<-2||P.coB<=0){ P.coB=0; P.inv=1.6; sparkle(P.x,P.y-0.6,"#c8f4ff",14); SFX.bump(); } } return p(inp); }; }

// ---- Boss: gleiches Ziel, gleicher Zufall, gleicher Schritt --------
function coTg(){ if(coAlone()){ if(!P.dead&&P.x>-50) CO.lt={x:P.x,y:P.y}; if(CO.lt) return CO.lt; } const l=CO.tg, k=CO.k; let a=null, z=null; for(const q of l){ if(q[0]<=k&&(!a||q[0]>a[0])) a=q; if(q[0]>k&&(!z||q[0]<z[0])) z=q; } if(!a) return {x:(L.lock?L.lock.x:0)+4,y:L.boss.sy??L.boss.y}; if(!z||z[0]-a[0]>14||Math.abs(z[1]-a[1])>4) return {x:a[1],y:a[2]}; const u=(k-a[0])/(z[0]-a[0]); return {x:a[1]+(z[1]-a[1])*u,y:a[2]+(z[2]-a[2])*u}; }
/* Der Gastgeber sagt an, auf wen der Boss zielt: abwechselnd auf beide, und nie auf jemanden, der gerade aussetzt */
function coHost(k){ /* beide fast zugleich getroffen: auch dann beginnt der Kampf neu */ if((MP.host||coAlone())&&k%10===0&&P.dead&&deadT>0.4&&!coMateUp()&&coDanger()&&L.lives>0&&!(CO.brT>k)){ const T=k+90; coSay(18,T); coBossAgain(T); } if(!MP.host||coAlone()) return; if(CO.bw&&k>=CO.bw-30&&L.boss&&L.boss.alive&&k%6===0){ const c=coMateUp()?coMate().cur:null, me=!P.dead&&!P.coB; if(k-CO.twT>270){ CO.twT=k; CO.tw^=1; } let q=CO.tw&&c&&!(c.fl&1024)?c:me?P:c||CO.lq; if(q){ CO.lq=q; const e=[k+clamp(coLead(),12,24),Math.round(q.x*100)/100,Math.round(q.y*100)/100]; CO.tg.push(e); if(CO.tg.length>40) CO.tg.shift(); coQuick(100,...e); } } if(k%30===0&&CO.bw&&k>CO.bw&&L.boss&&L.boss.alive) coQuick(101,k,...coPack(L.boss)); if(k%60===15) coFoes(k); }
/* Treffer: kurz verabredet, damit er auf beiden Geräten im selben Schritt zählt */
{ const p=hitBoss; hitBoss=function(e,dmg,shot){ if(!coOn()||CO.ap||e.type!=="boss") return p(e,dmg,shot); if(!e.alive||coSleeps()||e.binv>0||CO.hb>CO.k) return; if(!coWould(p,e,dmg,shot)) return p(e,dmg,shot); const T=CO.k+coLead(), x=Math.round(P.x*100)/100; CO.hb=T+(shot?0:2); if(!shot){ SFX.stomp(); sparkle(e.x,e.y-e.h,"#ffe27a",10); trauma=Math.min(1,trauma+0.2); } else sparkle(e.x,e.y-e.h*0.6,"#ffe27a",3); coSay(9,T,Math.round(dmg*100),shot?1:0,x); CO.at.push([T,()=>coHit(dmg,shot,x)]); };
  /* Probe an einer Kopie: Würde der Treffer jetzt zählen? */ function coWould(f,e,dmg,shot){ const c=Object.assign({},e,{hp:Math.max(e.hp,dmg+0.05)}), h=c.hp, m=muted, n=ents.length, pl=parts.length, tr=trauma, fr=freeze, bd=L.bossDead, l=ents.slice(); muted=true; CO.ap=1; try{ f(c,dmg,shot); } finally{ muted=m; CO.ap=0; ents=l; ents.length=n; parts.length=Math.min(parts.length,pl); trauma=tr; freeze=fr; L.bossDead=bd; } return c.hp<h-1e-6; }
  CO.hit=p; }
function coHit(dmg,shot,x){ const e=L.boss; if(!e||!e.alive) return; const q=Object.assign(coNo(),{x,y:P.y}), R=Math.random; Math.random=coRnd(CO.q*31+CO.k*7); CO.ap=1; try{ coAs(q,()=>CO.hit(e,dmg,shot)); } finally{ CO.ap=0; Math.random=R; freeze=0; } if(!e.alive){ CO.tg=[]; CO.brT=0; if(P.dead) CO.rT=Math.min(CO.rT,CO.k+60); } }
{ const p=bossVulnerable; bossVulnerable=function(e){ return coOn()&&CO.ap===1&&e===L.boss?true:p(e); }; }

// ---- Gegenprobe: stimmen beide Welten noch überein? ----------------
const coKeys=e=>Object.keys(e).filter(k=>!["id","ox","oy","sx","sy","gone","worth","co","upK","shoveT","binv","k","type"].includes(k)&&(e[k]===null||["number","string","boolean"].includes(typeof e[k]))).sort();
const coH32=s=>{ let h=7; for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))|0; return h>>>0; }, CO_AZ=" abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_", coS2=s=>[0,8].map(o=>{ let n=0; for(let i=0;i<8;i++) n=n*64+Math.max(0,CO_AZ.indexOf(s[o+i]||" ")); return n; }), coS3=(a,b)=>[a,b].map(n=>{ let s=""; for(let i=0;i<8;i++){ s=CO_AZ[n%64]+s; n=Math.floor(n/64); } return s; }).join("").trimEnd();
function coPack(e){ const o=[]; for(const k of coKeys(e)){ const v=e[k], h=coH32(k); if(o.length>108) break; if(typeof v==="number"&&isFinite(v)) o.push(h,0,Math.round(v*1e4)/1e4); else if(typeof v==="boolean") o.push(h,1,v?1:0); else if(typeof v==="string") o.push(h,2,...coS2(v)); else o.push(h,3); } return o; }
function coUnpack(a,e){ const N=new Map(coKeys(e).map(k=>[coH32(k),k])), o={}; for(let i=0;i<a.length;){ const k=N.get(a[i]), t=a[i+1]; let v; if(t===2){ v=coS3(a[i+2],a[i+3]); i+=4; } else if(t===3){ v=null; i+=2; } else { v=t===1?!!a[i+2]:a[i+2]; i+=3; } if(k) o[k]=v; } return o; }
function coKeep(k){ const o={b:L.boss&&L.boss.alive?Object.assign({},L.boss):null,f:null}; CO.hist.set(k,o); for(const q of CO.hist.keys()) if(q<k-300) CO.hist.delete(q); }
function coBossCmp(e){ const k=e[1], h=CO.hist.get(k), b=L.boss; if(MP.host||!h||!h.b||!b||!b.alive) return; const o=coUnpack(e.slice(2),b), q=h.b; if(o.st===q.st&&Math.abs(o.x-q.x)<0.12&&Math.abs(o.y-q.y)<0.12&&Math.abs(o.hp-q.hp)<0.01) return; CO.dv++; /* übernehmen und die Schritte seither nachholen */ const K=CO.k, T=tick, lt=levelTime, m=muted, pl=parts.length; muted=true; ents=ents.filter(e=>!(e.bs>k)); const n=ents.length; try{ Object.assign(b,o); for(let i=k+1;i<=K;i++){ CO.k=i; tick=i; levelTime=i*TICK; coAs(coNo(),()=>{ updateEnt(b); for(let j=n;j<ents.length;j++) if(!ents[j].gone) updateEnt(ents[j]); }); } } finally{ muted=m; CO.k=K; tick=T; levelTime=lt; parts.length=Math.min(parts.length,pl); ents=ents.filter(e=>!e.gone); } CO.hist.clear(); }
/* Gegner in der Nähe eines Spielers, alle Sekunde; die hier laufen nur nach der Uhr und brauchen keinen Vergleich */ const CO_TAKT=new Set(["boss","icicle","fireball","blink","echo","zoomer"]);
function coFoes(k){ const c=coMate()&&coMate().cur, a=[102,k]; for(const e of ents) if(e.k==="enemy"&&e.alive&&e.id!=null&&!CO_TAKT.has(e.type)&&(Math.abs(e.x-P.x)<16||c&&Math.abs(e.x-c.x)<16)){ a.push(e.id,Math.round(e.x*1e3)/1e3,Math.round(e.y*1e3)/1e3,Math.round(e.vy*1e3)/1e3,e.dir,Math.round(e.t*1e4)/1e4); if(a.length>100) break; } if(a.length>2) coQuick(...a); }
function coFoeCmp(e){ if(MP.host) return; const n=CO.k-e[1]; if(n<0||n>200) return; for(let i=2;i+5<e.length;i+=6){ const g=CO.ids.get(e[i]); if(!g||!g.alive||g.gone) continue; const c=Object.assign({},g,{x:e[i+1],y:e[i+2],vy:e[i+3],dir:e[i+4],t:e[i+5]}); coFF(c,n); CO.fn=(CO.fn||0)+1; if(!c.gone&&c.alive&&(Math.abs(c.x-g.x)>0.2||Math.abs(c.y-g.y)>0.3)){ CO.fd=(CO.fd||0)+1; Object.assign(g,{x:c.x,y:c.y,ox:c.x,oy:c.y,vx:c.vx,vy:c.vy,dir:c.dir,t:c.t,ground:c.ground}); } } }

// ---- Der andere im Bild ------------------------------------------
/* Zu zweit rempelt man sich nicht an. Deshalb zeigt das Bild den echten Weg des anderen, um seine Leitungszeit versetzt, statt vorauszuraten: weich, ohne Korrekturen, nie durch eine Wand.
   Wer auf einer Plattform fährt, steht bei beiden genau darauf */
function coShow(dt){ const r=coMate(); if(!r) return; const b=r.buf, n=b.length; if(!n||!b[n-1].abs){ r.pl=null; return; } const z=clamp((r.lag==null?0.1:r.lag)+0.035,0.06,0.7); CO.dl=CO.dl==null?z:CO.dl+clamp(z-CO.dl,-0.12*dt,0.25*dt); const t=mpClock()-CO.dl*1000, l=b[n-1]; let q, sp=false; if(t>=l.t){ const f=mpFore(l,Math.min(0.2,(t-l.t)/1000)); q={x:f[0],y:f[1],f:l.f,fl:l.fl,w:l.w,vx:l.vx,pl:l.pl,px:l.px+(l.vx||0)*0}; } else { let i=n-1; while(i>0&&b[i].t>t) i--; const a=b[i], c=b[i+1]; /* Teleporter, Tür, Rückkehr: springt, statt durchs Bild zu gleiten */ sp=!!c&&Math.hypot(c.x-a.x,c.y-a.y)>2.5; q=sp?{x:a.x,y:a.y,f:a.f,fl:a.fl,w:a.w}:Object.assign({},ptAtTime(b,t)); q.vx=a.vx; q.pl=a.pl; q.px=a.px; if(c&&a.pl!=null&&c.pl===a.pl) q.px=lerp(a.px,c.px,clamp((t-a.t)/Math.max(1,c.t-a.t),0,1)); else if(c&&a.pl!=null) q.pl=null; }
  r.pl=q.fl&256?q.pl:null; if(r.pl!=null){ const e=CO.ids.get(r.pl); if(e&&e.k==="plat"&&!e.gone){ q.x=e.x+q.px; q.y=e.y; } } const o=r.cur; if(o&&Math.hypot(q.x-o.x,q.y-o.y)>2.5) r.disp=null; r.cur=q; }
{ const p=mpDrawRemotes; mpDrawRemotes=function(ox,oy){ p(ox,oy); if(!coOn()) return; const r=coMate(), c=r&&r.cur; const bl=(x,y)=>{ const X=(x-ox)*TS, Y=(y-0.62-oy)*TS, q=TS*(0.95+0.03*Math.sin(tick*0.1)); cx.fillStyle=sR(cx,X,Y,q,"rgba(200,244,255,.05)","rgba(170,226,255,.16)","rgba(214,246,255,.5)"); cx.beginPath(); cx.arc(X,Y,q,0,7); cx.fill(); cx.strokeStyle="rgba(255,255,255,.75)"; cx.lineWidth=TS*0.035; cx.stroke(); sOval(cx,X-q*0.4,Y-q*0.5,q*0.22,q*0.1,"rgba(255,255,255,.85)",-0.7); }; if(c&&c.fl&1024) bl(c.x,c.y); if(P.coB>0) bl(P.x,P.y);
  /* halbe Flagge: zeigt, wer noch fehlt */ if(!coAlone()) for(const e of ents) if(e.k==="check"&&!e.on&&(e.mine||e.his)){ const X=(e.x-ox)*TS, Y=(e.y-2.75-oy)*TS; if(X>-TS&&X<SW+TS) coTag(X,Y,"1/2"); } }; }
function coTag(x,y,t){ cx.save(); cx.font=font(TS*0.34,900); const w=cx.measureText(t).width+TS*0.36; cx.fillStyle="rgba(16,26,82,.82)"; hullPath(cx,x-w/2,y-TS*0.26,w,TS*0.52,TS*0.1); cx.fill(); hgText(t,x,y+TS*0.02,TS*0.34,"#ffe27a","center",900); cx.restore(); }
{ const p=mpDrawHUD; mpDrawHUD=function(){ p(); if(!coOn()||!CO.on||state!=="play") return; const S=SH, r=coMate(), c=r&&r.cur, al=coAlone(), now=performance.now();
  /* wo ist der andere, wenn er nicht im Bild ist */ if(c&&!al&&!(c.fl&6)&&!P.win){ const x=(c.x-cam.x)*TS, y=(c.y-0.6-cam.y)*TS, m=S*0.085+SAFE*DPR; if(x<-TS*0.4||x>SW+TS*0.4||y<-TS*0.4||y>SH+TS*0.4){ const X=clamp(x,m,SW-m), Y=clamp(y,S*0.3,S*0.66), a=Math.atan2(y-Y,x-X), q=S*0.055; cx.save(); cx.globalAlpha=0.92; cx.fillStyle="#2a3a9c"; cx.beginPath(); cx.moveTo(X+Math.cos(a)*q*1.55,Y+Math.sin(a)*q*1.55); cx.arc(X,Y,q,a+0.62,a-0.62+Math.PI*2); cx.closePath(); cx.fill(); cx.strokeStyle="#cfdcff"; cx.lineWidth=S*0.005; cx.stroke(); cx.beginPath(); cx.arc(X,Y,q*0.86,0,7); cx.fillStyle="#141d52"; cx.fill(); ptHead(r.pres.sk||"pluto",X,Y+q*0.66,q*1.35); cx.restore(); } }
  let t=""; if(P.dead&&!CO.ov){ const s=Math.max(0,Math.ceil(((CO.brT>CO.k?CO.brT:CO.rT)-CO.k)*TICK)); if(deadT>0.8) t=CO.brT>CO.k?"The fight starts over":`Back in ${Math.max(1,s)}`; } else if(!al&&!P.win&&!FTR){ if(CO.zone&&CO.hz!==CO.zone) t=`Waiting for ${coName()}`; else if(CO.hz&&!CO.zone) t=CO.hz===2?`${coName()} is at the rocket`:`${coName()} is at the gate`; } if(!t&&CO.note&&now-CO.note[1]<2600) t=CO.note[0]; if(!t&&r&&r.away&&!al&&now-r.away>900) t=`${coName()} lost connection`;
  if(t){ const z=S*0.05; cx.save(); cx.font=font(z,900); const w=Math.min(SW*0.6,cx.measureText(t).width+S*0.09), y=S*(L.boss&&L.boss.alive&&L.boss.seen?0.27:0.17); cx.fillStyle="rgba(16,26,82,.78)"; hullPath(cx,SW/2-w/2,y-S*0.045,w,S*0.09,S*0.018); cx.fill(); hgText(t,SW/2,y+S*0.003,z,"#fff","center",900,w*0.92); cx.restore(); } }; }

// ---- Karte -------------------------------------------------------
{ const p=drawMap; drawMap=function(dt){ p(dt); const S=SH, m=S*0.04+SAFE*DPR, my=S*0.04+SAFE_T*DPR, bs=Math.min(S*0.11,64*DPR), now=performance.now(), row=my+bs+S*0.028, h=S*0.095; if(coRoom()){ if(!MP.host) uiButtons=uiButtons.filter(b=>b.co||b.x===m&&b.y===my); uiButtons[0]&&(uiButtons[0].act=()=>{ if(MP.host&&coMate()&&!coAlone()) coLeaveCard(); else mpLeaveRoom(true); });
    const r=coMate(), l=[[curSkin(),"You"]]; if(r) l.push([r.pres.sk||"pluto",coName()]); let x=m; for(const [sk,n] of l){ cx.save(); cx.font=font(S*0.036,900); const w=Math.min(S*0.42,cx.measureText(n).width+S*0.13); cx.fillStyle="rgba(16,26,82,.82)"; hullPath(cx,x,row,w,h,S*0.018); cx.fill(); ptHead(sk,x+S*0.045,row+h*0.88,h*0.78); hgText(n,x+S*0.09,row+h*0.53,S*0.036,"#fff","left",900,w-S*0.1); cx.restore(); x+=w+S*0.014; } if(!r){ const w=S*0.34; coBtn(x,row,w,h,"Invite",()=>coInvite()); } }
  else if(!MAP.reveal&&!MP.room&&worldOpen(MAP.w)) coBtn(m,row,S*0.3,h,"Co-op",()=>coInvite(),1);
  if(CO.msg&&now-CO.msg[1]<3200){ const z=S*0.048; cx.save(); cx.font=font(z,900); const w=cx.measureText(CO.msg[0]).width+S*0.1; cx.fillStyle="rgba(16,26,82,.9)"; hullPath(cx,SW/2-w/2,S*0.2,w,S*0.1,S*0.02); cx.fill(); hgText(CO.msg[0],SW/2,S*0.253,z,"#ffe27a","center",900); cx.restore(); } }; }
function coBtn(x,y,w,h,t,act,two){ cx.save(); cx.fillStyle="#167a42"; hullPath(cx,x,y+h*0.07,w,h,h*0.18); cx.fill(); cx.fillStyle="#2fa866"; hullPath(cx,x,y,w,h,h*0.18); cx.fill(); let o=0; if(two){ o=h*0.42; for(const [d,k] of [[0,1],[h*0.36,0.86]]){ const X=x+h*0.4+d, Y=y+h*0.38; sOval(cx,X,Y,h*0.14*k,h*0.14*k,"#fff"); cx.fillStyle="#fff"; cx.beginPath(); cx.arc(X,Y+h*0.4,h*0.23*k,Math.PI,0); cx.fill(); } } hgText(t,x+w/2+o,y+h*0.53,h*0.42,"#fff","center",900,w*0.62); cx.restore(); uiButtons.push({x,y,w,h,act,co:1}); }
function coMapGo(x,y,w,h,ph){ const S=SH, r=coMate(), my=slotOpen(MAP.w,MAP.sel), ok=coOpen(MAP.w,MAP.sel); let t=""; if(!coPlay(MAP.w,MAP.sel)) t="Not ready for co-op yet"; else if(!r) t="Invite a friend"; else if(!my) t="Not unlocked yet"; else if(!ok) t=`Locked for ${coName()}`; else if(!MP.host) t=`${coName()} picks the level`; if(!t){ button("Go!",x,y,w,h,()=>coStart(),true); return; } hgText(t,x+w/2,y+S*0.004,ph*0.2,"#ffe27a","right",900,SW*0.24); }
function coLeaveCard(){ openUI(el("h2",{textContent:"Stop playing together?"}),el("p",{class:"muted",textContent:"Your friend goes back to playing alone."}),el("div",{class:"bar end"},el("button",{class:"ghost",textContent:"Keep playing",on:{click:()=>hideUI()}}),el("button",{class:"pri",textContent:"Leave",on:{click:()=>{ hideUI(); mpLeaveRoom(true); }}}))); }
/* nach dem Level: jeder darf weiterklicken, ausgeführt wird es beim Gastgeber */
function coNext(){ const o=MP.cfg&&MP.cfg.co; if(!o) return null; const w=o.w, k=o.s+1; return k<=6&&coOpen(w,k)&&idBuilt(WORLDS[w].ids[k])?[w,k]:null; }
function coAsk(v){ if(!coOn()) return; if(!MP.host){ coQuick(103,v); return; } if(state==="play") return; const o=MP.hcfg.co; if(v===1&&!coAlone()) coStart(o.w,o.s); else if(v===2&&coNext()&&!coAlone()) coStart(...coNext()); else mpHostSet({ph:"lobby",back:1}); }
function coBtns(x1,y1,x2,y2,w,h,won){ const al=coAlone(), nx=won&&!al&&coNext(); if(won){ if(nx) button("Next level",x1,y1,w,h,()=>coAsk(2),true); else button("World map",x1,y1,w,h,()=>coAsk(3),true); button(nx?"World map":"Again",x2,y2,w,h,()=>coAsk(nx?3:1)); } else { if(al) button("World map",x1,y1,w,h,()=>coAsk(3),true); else { button("Try again",x1,y1,w,h,()=>coAsk(1),true); button("World map",x2,y2,w,h,()=>coAsk(3)); } } }
