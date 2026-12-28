"use strict";
// ================================================================
//  GEISTER: Der eigene beste Lauf eines Levels läuft halb durchsichtig mit, oder der eines Freundes, der knapp schneller war.
//  Nur allein und nur in Leveln, die schon geschafft sind. Aufgenommen wird zehnmal je Sekunde; gespeichert zur Bestzeit (gleiche Regeln
//  wie 90-bestzeiten.js: je Fassung des Levels). Eigene Läufe liegen auf dem Gerät und im Konto, die der Freunde kommen vom Server.
// ================================================================
const GEI={on:1,rec:null,g:null,id:"",F:new Map(),t0:0,dl:null}, GH_STEP=6, GH_MAX=2400, GH_K="pluto_gh_"; try{ GEI.on=localStorage.getItem("pluto_geist")==="0"?0:1; }catch(e){}
/* Ein Punkt: Unterschied zum vorigen in Sechzehnteln als je ein Zeichen (Mitte = "N"), dazu die Lage; große Sprünge (Neubeginn, Teleport) als "~" und zwei Zahlen */
const ghCh=n=>String.fromCharCode(78+n), ghNo=c=>c.charCodeAt(0)-78;
function ghPack(l){ let o="", x=0, y=0; for(const [X,Y,f] of l){ const a=X-x, b=Y-y; o+=Math.abs(a)<42&&Math.abs(b)<42?ghCh(a)+ghCh(b):"~"+X+","+Y+";"; o+=String.fromCharCode(48+f); x=X; y=Y; } return o; }
function ghOpen(s){ const l=[]; let x=0, y=0, i=0; while(i<s.length&&l.length<GH_MAX){ if(s[i]==="~"){ const e=s.indexOf(";",i), q=s.slice(i+1,e).split(","); if(e<0||q.length!==2||!Number.isFinite(+q[0])||!Number.isFinite(+q[1])) return null; x=+q[0]; y=+q[1]; i=e+1; } else { x+=ghNo(s[i]); y+=ghNo(s[i+1]); i+=2; } const f=s.charCodeAt(i++)-48; if(!(f>=0&&f<16)) return null; l.push([x/16,y/16,f]); } return l.length>5?l:null; }
const ghSolo=()=>state==="play"&&bzReal()&&!MP.inGame;
/* Lage: 1 schaut nach links, 2 in der Luft, 4 tot, 8 weg (in der Rakete, in einer Tür) */
{ const p=step; step=function(){ p(); const R=GEI.rec; if(!R||!P||P.win||!ghSolo()) return; if(R.n++%GH_STEP) return; if(R.l.length>=GH_MAX){ GEI.rec=null; return; } R.l.push([Math.round(P.x*16),Math.round(P.y*16),(P.face<0?1:0)|(P.ground?0:2)|(P.dead?4:0)|(P.hidden?8:0)]); }; }

// ---- Auswahl, Speichern, Laden -----------------------------------
function ghLoad(id){ try{ const q=JSON.parse(localStorage.getItem(GH_K+id)||"null"); return q&&q.v===rbVer(id)&&q.d?q:null; }catch(e){ return null; } }
async function ghFetch(u,id){ const key=(u||"")+"|"+id, c=GEI.F.get(key), v=rbVer(id); if(c&&(c.w||c.v===v&&performance.now()-c.at<3e5)) return c.q||null; GEI.F.set(key,{w:1}); const r=await accReq("ghget",{user:ACC.user,token:ACC.token,f:u||"",id}); const q=r&&r.ok&&r.v===v&&typeof r.d==="string"?{v,t:+r.t,d:r.d}:null; GEI.F.set(key,{q,v,at:performance.now()}); return q; }
/* wen jagen? Den Freund, der am knappsten vor mir liegt, sonst mich selbst */
function ghRival(id){ const m=rbMine(id); if(!m) return null; const f=rbFriends().map(q=>[q,rbHis(q,id)]).filter(q=>q[1]&&q[1]<m).sort((a,b)=>b[1]-a[1])[0]; return f?{u:f[0].u,sk:f[0].sk,t:f[1]}:{me:1,sk:curSkin(),t:m}; }
function ghSet(q,w){ const l=q&&ghOpen(q.d); if(!l) return false; GEI.g={l,u:w.u||"",sk:w.sk,t:w.me?q.t:w.t,me:w.me}; GEI.t0=performance.now(); return true; }
function ghStart(){ GEI.rec=null; GEI.g=null; GEI.dl=null; if(!L||!playOpts||!bzReal()||MP.inGame) return; const id=LEVELS[lvlIdx].id; GEI.id=id; if(!L.fort) GEI.rec={l:[],n:0}; if(!GEI.on||L.fort||!save.levels[id]||!save.levels[id].done) return; const w=ghRival(id), own=ghLoad(id), me=L; if(!w) return; const selbst=()=>own&&ghSet(own,{me:1,sk:curSkin()});
  if(w.me){ if(!selbst()&&ACC) ghFetch("",id).then(q=>{ if(q&&L===me) ghSet(q,w); }); return; } selbst(); if(ACC) ghFetch(w.u,id).then(q=>{ if(q&&L===me&&levelTime<4) ghSet(q,w); }); }
{ const p=startLevel; startLevel=function(){ p.apply(this,arguments); ghStart(); }; }
/* neue Bestzeit: diesen Lauf behalten. Läuft nach dem Eintragen in 90-bestzeiten.js */
{ const p=startWin; startWin=function(r){ const R=GEI.rec, id=GEI.id, vor=R&&rbMine(id); p(r); GEI.rec=null; if(!R||!ghSolo()||LEVELS[lvlIdx].id!==id||R.l.length<20) return; const t=rbMine(id); if(!t||vor&&t>=vor&&ghLoad(id)) return; if(Math.abs(t-Math.round(L.endT*100)/100)>0.02) return; const q={v:rbVer(id),t,d:ghPack(R.l)}; try{ localStorage.setItem(GH_K+id,JSON.stringify(q)); }catch(e){} GEI.F.delete("|"+id); if(ACC&&accAvailable()) setTimeout(()=>accReq("ghput",{user:ACC&&ACC.user,token:ACC&&ACC.token,id,...q}),1200); }; }

// ---- Zeigen ------------------------------------------------------
function ghAt(l,t){ const u=t/(GH_STEP*TICK), i=Math.floor(u); if(i<0||i>=l.length) return null; const a=l[i], b=l[Math.min(i+1,l.length-1)], k=u-i, w=Math.abs(b[0]-a[0])+Math.abs(b[1]-a[1])>5; return {x:w?a[0]:lerp(a[0],b[0],k),y:w?a[1]:lerp(a[1],b[1],k),f:a[2],v:w?0:(b[0]-a[0])/(GH_STEP*TICK)}; }
{ const p=mpDrawRemotes; mpDrawRemotes=function(ox,oy){ p(ox,oy); const G=GEI.g; if(!G||!GEI.on||!P||P.win||!(state==="play"||state==="over")||MP.inGame) return; const q=ghAt(G.l,levelTime); if(!q||q.f&12) return; const sx=(q.x-ox)*TS, sy=(q.y-oy)*TS; if(sx<-TS||sx>SW+TS||sy<-TS||sy>SH+TS*1.5) return; const d=Math.hypot(q.x-P.x,q.y-P.y), a=0.42*clamp((d-0.3)/1.6,0.25,1)*Math.min(1,levelTime*2); G.w=(G.w||0)+Math.abs(q.v)*0.05; cx.save(); cx.globalAlpha=a; drawAstronaut(sx,sy,{skin:G.sk,big:true,face:q.f&1?-1:1,sqx:1,sqy:1,walk:Math.abs(q.v)>0.6?q.x*2.1:0,air:!!(q.f&2),blink:false}); cx.restore(); if(d>1.5){ cx.save(); cx.globalAlpha=0.75; mpNameTag(sx,sy-TS*1.42,G.me?"Your best":G.u,"#bcd0ff"); cx.restore(); } }; }
/* Abstand an jeder Zwischenflagge und am Anfang, wen man jagt */
function ghPass(x){ const G=GEI.g; if(!G) return null; for(let i=0;i<G.l.length;i++) if(G.l[i][0]>=x) return i*GH_STEP*TICK; return null; }
{ const p=updateEnt; updateEnt=function(e){ const v=e.k==="check"&&e.on; p(e); if(e.k==="check"&&e.on&&!v&&GEI.g&&ghSolo()){ const t=ghPass(e.x); if(t!=null) GEI.dl={d:levelTime-t,t:performance.now()}; } }; }
{ const p=drawHUD; drawHUD=function(){ p(); const G=GEI.g; if(!G||!GEI.on||state!=="play"||P.win||MP.inGame) return; const S=SH, n=performance.now(), D=GEI.dl, chip=(s,y,c,a)=>{ if(a<=0) return; cx.save(); cx.globalAlpha=a; const z=S*0.042; cx.font=font(z,900); const w=cx.measureText(s).width+S*0.06; cx.fillStyle="rgba(16,26,82,.8)"; hullPath(cx,SW/2-w/2,y-S*0.036,w,S*0.072,S*0.014); cx.fill(); hgText(s,SW/2,y+S*0.003,z,c,"center",900); cx.restore(); };
  if(D){ const u=(n-D.t)/1000; if(u<2.2) chip(`${D.d<0?"−":"+"}${Math.abs(D.d).toFixed(2)} s`,S*0.09+SAFE_T*DPR,D.d<0?"#8dffb0":"#ffb49a",Math.min(1,u*6,(2.2-u)*3)); } else { const u=(n-GEI.t0)/1000; if(u<3.6&&levelTime<8) chip(G.me?`Your best: ${rbT(G.t)}`:`Race ${G.u}: ${rbT(G.t)}`,S*0.09+SAFE_T*DPR,"#fff",Math.min(1,u*5,(3.6-u)*2.5)); } }; }
function ghToggle(v){ GEI.on=v?1:0; if(!v) GEI.g=null; try{ localStorage.setItem("pluto_geist",v?"1":"0"); }catch(e){} }
