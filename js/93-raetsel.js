"use strict";
// ================================================================
//  TÄGLICHE AUFGABEN, Teil 1: Regeln und Löser, reine Rechnung ohne Anzeige, läuft auch in Node (tools/pruefung/raetsel.js).
//  Jeden Tag gibt es drei: ein schweres Level (0), Drift (1) und Beam (2). Alle sind vorab gebaut, von einem Testspieler geprüft und liegen in
//  93-tagesvorrat.js, der Reihe nach ab DQ_START. ACHTUNG: Der Vorrat wird nur hinten verlängert, sonst werden aus geschafften Tagen andere.
//  Montag und Dienstag sind mittel, Mittwoch bis Freitag schwer, das Wochenende extrem. Bauen: tools/tagesvorrat/
// ================================================================
const DQ_START=20261101;
const dqNum=k=>Math.round(Date.UTC(Math.floor(k/10000),Math.floor(k/100)%100-1,k%100)/864e5), dqKey=n=>{ const d=new Date(n*864e5); return d.getUTCFullYear()*10000+(d.getUTCMonth()+1)*100+d.getUTCDate(); };
const dqToday=()=>{ const d=new Date(); return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate(); }, dqWeek=k=>(dqNum(k)+3)%7; /* 0 = Montag */
const dqHard=k=>[0,0,1,1,1,2,2][dqWeek(k)];

// ---- Drift: Pluto schwebt, bis ihn etwas aufhält -----------------
/* Zeichen: # Brocken, o schwarzes Loch, P Portal, * Stern, X Rakete, S Start, b rissiger Brocken (hält einmal auf, dann zerfällt er), > v < ^ Strömung (lenkt um) */
const DQ_DX=[1,0,-1,0], DQ_DY=[0,1,0,-1], DQ_W=10, DQ_H=8;
function drRead(s){ const q={w:DQ_W,h:DQ_H,t:[...s],s:[],b:[],o:[],p:0,x:0}; q.t.forEach((c,i)=>{ if(c==="*") q.s.push(i); else if(c==="b") q.b.push(i); else if(c==="P") q.o.push(i); else if(c==="S") q.p=i; else if(c==="X") q.x=i; }); q.full=(1<<q.s.length)-1; return q; }
/* m: Bits der Sterne, darüber die der zerfallenen Brocken. Liefert neuen Stand und Weg, null = geht nicht */
function drSlide(q,p,m,d){ const W=q.w, path=[p], m0=m, d0=d; let x=p%W, y=(p/W)|0, n=0, hit=-1; for(;;){ if(++n>120) return {loop:1}; const X=x+DQ_DX[d], Y=y+DQ_DY[d]; if(X<0||Y<0||X>=W||Y>=q.h) break; const c=Y*W+X, t=q.t[c]; if(t==="#") break; if(t==="b"){ const i=q.b.indexOf(c)+q.s.length; if(!(m>>i&1)){ m|=1<<i; hit=c; break; } } if(c===q.x){ if((m&q.full)!==q.full) break; path.push(c); return {p:c,m,path,win:1,d}; } x=X; y=Y; p=c; path.push(c); if(t==="o") return {p:c,m:m0,path,dead:1,d}; if(t==="*") m|=1<<q.s.indexOf(c); else if(t==="P"){ const o=q.o[0]===c?q.o[1]:q.o[0]; path.push(-1,o); p=o; x=o%W; y=(o/W)|0; } else { const k=">v<^".indexOf(t); if(k>=0) d=k; } } return path.length>1||m!==m0?{p,m,path,hit,d}:null; }

// ---- Beam: Spiegel drehen, bis der Strahl alle Kristalle trifft --
/* Zeichen: # Brocken, * Kristall, x Alien (darf nicht getroffen werden), y z feste Glasplatte / und \ (teilt den Strahl), a-n Spiegel; gleiche Buchstaben drehen sich zusammen. k: Stellung je Buchstabe als Bits, e: Reihe des Blasters */
const DQ_REF=[[3,2,1,0],[1,0,3,2]];
function bmRead(s,k,e){ const q={w:DQ_W,h:DQ_H,t:[...s],s:[],x:[],m:[],g:[],n:0,k,e}; q.t.forEach((c,i)=>{ if(c==="*") q.s.push(i); else if(c==="x") q.x.push(i); else if(c>="a"&&c<="n"){ const g=c.charCodeAt(0)-97; q.m.push(i); q.g[i]=g; q.n=Math.max(q.n,g+1); } }); return q; }
function bmRun(q,c,want){ const W=q.w, N=W*q.h, E=q.e*W, lit=new Uint8Array(N), seen=new Uint8Array(N*4), Q=[[E,0]], seg=want?[]:null; let hit=0; while(Q.length){ let [p,d]=Q.pop(), a=p; for(;;){ const X=p%W+DQ_DX[d], Y=((p/W)|0)+DQ_DY[d]; if(X<0||Y<0||X>=W||Y>=q.h){ if(seg) seg.push([a,p,d,1]); break; } const n=Y*W+X, t=q.t[n]; if(t==="#"||n===E){ if(seg) seg.push([a,p,d,2]); break; } if(seen[n*4+d]){ if(seg) seg.push([a,n,d,0]); break; } seen[n*4+d]=1; lit[n]=1; p=n; const g=q.g[n]; if(g!==undefined){ hit|=1<<g; if(seg) seg.push([a,p,d,0]); a=p; d=DQ_REF[c>>g&1][d]; } else if(t==="y"||t==="z"){ if(seg) seg.push([a,p,d,0]); a=p; Q.push([p,DQ_REF[t==="y"?0:1][d]]); } } } return {lit,seg,hit}; }

const dqBits=n=>{ let c=0; while(n){ n&=n-1; c++; } return c; };

// ---- Löser für den Hinweis ---------------------------------------
/* kürzester Weg ab einem Stand: Liste der Richtungen oder null */
function drSolve(q,p,m){ const K=1<<(q.s.length+q.b.length), from=new Map([[p*K+m,null]]), Q=[[p,m]]; for(let i=0;i<Q.length;i++){ const [a,b]=Q[i], z=a*K+b; for(let d=0;d<4;d++){ const r=drSlide(q,a,b,d); if(!r||r.dead||r.loop) continue; if(r.win){ const l=[d]; let c=from.get(z); while(c){ l.unshift(c[1]); c=from.get(c[0]); } return l; } const k=r.p*K+r.m; if(!from.has(k)){ from.set(k,[z,d]); Q.push([r.p,r.m]); } } } return null; }
const bmOk=(q,r)=>q.s.every(n=>r.lit[n])&&!q.x.some(n=>r.lit[n]);
/* alle Stellungen, in denen jeder Kristall leuchtet und kein Alien getroffen wird */
function bmAll(q){ const l=[]; for(let c=0;c<1<<q.n;c++) if(bmOk(q,bmRun(q,c))) l.push(c); return l; }
/* wenigste Drehungen ab Stellung c: [Anzahl, Bits der Buchstaben] */
function bmSolve(q,c){ if(!q.all) q.all=bmAll(q); let b=null; for(const s of q.all){ const n=dqBits(s^c); if(!b||n<b[0]) b=[n,s^c]; } return b; }

// ---- Vorrat ------------------------------------------------------
const dqRle=d=>{ let o="", n=""; for(const c of d) if(c>="0"&&c<="9") n+=c; else { o+=c.repeat(n?+n:1); n=""; } return o; };
/* Nummer im Vorrat; nach dem Ende geht es wochenweise wieder von vorn los, damit der Wochentag passt */ const dqAt=(l,n)=>n<l.length?n:n%(l.length-l.length%7);
const DQ_C=new Map();
function dqGet(k,i){ const key=k*10+i; let q=DQ_C.get(key); if(q) return q; const L=[TAG_RUN,TAG_DRIFT,TAG_BEAM][i], a=L[dqAt(L,dqNum(k)-dqNum(DQ_START))].split("|"), z=a.splice(0,[2,1,3][i]), d=dqRle(a.join("|")); /* "|" kommt auch in den Feldern vor (Umkehrpunkt für Lifte) */ q={k,i,kind:DQ_K[i],hard:dqHard(k)};
  if(i===0){ q.w=+z[0]; const W=+z[1]; q.rows=[]; for(let y=0;y<d.length/W;y++) q.rows.push(d.substr(y*W,W)); } else { q.par=+z[0]; q.p=i===1?drRead(d):bmRead(d,+z[1],+z[2]); } DQ_C.set(key,q); if(DQ_C.size>60) DQ_C.delete(DQ_C.keys().next().value); return q; }
const DQ_K=["run","drift","beam"];
