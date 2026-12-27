// ================================================================
//  BEREIT UND BELOHNT: Ready-Knopf auf den Erklärkarten und Münzen nach jeder Runde einer Mix-Party.
// ================================================================
/* bereit gemeldet für die Runde mit diesem Startwert */
PT.rd=0;
{ const p=mpBuildPresence; mpBuildPresence=function(){ const q=p(); q.rd=ptOn()&&PT.rd||null; return q; }; }
/* Auf wen wird gewartet? Auf alle Menschen, die gleich spielen; schauen alle nur zu, dann auf alle Zuschauer */
function rdWho(){ const l=mpParticipants().filter(p=>p.me||p.r&&!p.r.isBot&&!ptGone(p.r)), a=l.filter(p=>ptIn(p.peer)); return a.length?a:l; }
const rdIs=(p,s)=>p.me?PT.rd===s:p.pres&&p.pres.rd===s;
/* Karte offen? Bei den großen Modi nur vor der ersten Runde, da beginnt nach der Erklärung sofort die Vorbereitung */
function rdOpen(){ const pa=ptOn()&&MP.cfg.pa, C=PT.cur; if(!pa||!C||C.s!==pa.s||pa.res||paused) return false; return srOn()?pa.r===0&&PT.T<-1:PT.T<-3.2; }
function rdPress(){ const pa=MP.cfg&&MP.cfg.pa; if(!pa||!rdOpen()||PT.rd===pa.s) return; PT.rd=pa.s; SFX.click(); if(PT.solo||MP.host) rdHost(); if(!PT.solo) mpSendPresence(true); }
/* Gastgeber: sind alle bereit, rückt der Beginn vor. Das Spiel ist schon geladen, nur die Startzeit ändert sich */
function rdHost(){ const c=MP.hcfg, pa=c&&c.pa; if(!pa||!rdOpen()||!rdWho().every(p=>rdIs(p,pa.s))) return; mpHostSet({pa:Object.assign({},pa,{t0:Math.round(ptClock()+(srOn()?600:3050))})}); }
{ const p=mpHostTick; mpHostTick=function(dt){ if(ptOn()&&MP.hcfg&&MP.hcfg.pa) rdHost(); p(dt); }; }
{ const p=ptSync; ptSync=function(){ const pa=MP.cfg&&MP.cfg.pa, C=PT.cur; if(pa&&C&&C.s===pa.s&&C.t0!==pa.t0&&pa.t0&&PT.T<0&&!pa.res){ C.t0=pa.t0; PT.T=(ptClock()-pa.t0)/1000; return; } p(); }; }
/* Zeile unter der Erklärung: Balken mit der Lesezeit, Sekunden, Knopf */
let RDB=null;
function ptReadRow(x,y,w,u,sec){ const S=SH, h=S*0.084, bw=S*0.3, pa=MP.cfg&&MP.cfg.pa, who=rdWho(), me=who.some(p=>p.me), on=PT.rd===(pa&&pa.s); ptReadBar(x,y,me?w-bw-S*0.03:w,u,sec); RDB=null; if(!me||!rdOpen()) return; const q={x:x+w-bw,y:y-h/2,w:bw,h}, n=who.filter(p=>rdIs(p,pa.s)).length; cx.fillStyle=on?"#1f7a4a":"#a8701a"; hullPath(cx,q.x,q.y+h*0.07,q.w,q.h,h*0.18); cx.fill(); cx.fillStyle=on?"#2fb866":PAL.accent; hullPath(cx,q.x,q.y,q.w,q.h,h*0.18); cx.fill(); hgText(on&&who.length>1?`${n} of ${who.length} ready`:"Ready",q.x+q.w/2,q.y+q.h*0.53,S*0.042,on?"#fff":PAL.tint,"center",900,q.w*0.88); if(!on) RDB=q; }
{ const p=hudTap; hudTap=function(x,y){ if(p(x,y)) return true; const q=RDB, m=SH*0.025; if(q&&rdOpen()&&x>q.x-m&&x<q.x+q.w+m&&y>q.y-m&&y<q.y+q.h+m){ rdPress(); return true; } return false; }; }
addEventListener("keydown",e=>{ if((e.code==="Enter"||e.code==="Space")&&!e.repeat&&ptOn()&&state==="play"&&rdOpen()&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) rdPress(); });

// ---- Münzen nach jeder Runde (Mix-Party) -------------------------
const MIXC=[3,2,1]; /* Platz 1 bis 3; nur wer mitspielt und nicht allein ist */
function rdPay(){ const pa=MP.cfg&&MP.cfg.pa; if(!pa||!pa.res||pa.k!=="mix"||PT.paid===pa.s) return; PT.paid=pa.s; if(pa.r===0) PT.earn=0; const q=pa.res.find(z=>z[0]===ptMe()), n=q&&pa.res.length>1?MIXC[q[1]]||0:0; PT.last=n; PT.earn=(PT.earn||0)+n; if(n){ save.coins=wallet()+n; persist(); } }
{ const p=mpTick; mpTick=function(dt){ p(dt); if(ptOn()&&PT.cur) rdPay(); }; }
{ const p=ptResult; ptResult=function(pa,ps){ p(pa,ps); if(pa.k!=="mix"||PT.paid!==pa.s||!PT.last) return; const S=SH, e=(ptClock()-(pa.te-5200))/1000, a=clamp((e-0.9)/0.3,0,1); if(a<=0) return; const n=Math.min(pa.res.length,8), qh=S*0.17+Math.min(S*0.098,S*0.58/n)*n+S*0.03, y=S*0.53+qh/2+S*0.055, z=S*0.055; cx.save(); cx.globalAlpha=a; cx.font=font(z,900); const t="You earn "+PT.last, w=cx.measureText(t).width; cx.fillStyle="rgba(19,49,60,.85)"; hullPath(cx,SW/2-w/2-z*1.15,y-z*0.78,w+z*2.5,z*1.56,z*0.28); cx.fill(); hgText(t,SW/2-z*0.5,y,z,"#ffe27a","center",900); cx.drawImage(SPR.coin[0],SW/2+w/2-z*0.35,y-z*0.55,z*1.1,z*1.1); cx.restore(); }; }
/* am Ende wird bei Mix-Partys nichts mehr obendrauf gezahlt, nur die Summe gezeigt */
{ const p=ptPodium; ptPodium=function(){ const c=MP.cfg, mix=c&&c.pa&&c.pa.k==="mix"&&!c.bd&&!c.sr; if(!mix) return p(); const w=wallet(); p(); if(save.coins!==w){ save.coins=w; persist(); } PT.gain=PT.earn||0; }; }
