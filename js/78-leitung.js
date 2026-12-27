// ================================================================
//  LEITUNG: Was andere tun, kommt über das Netz immer einen Moment später an.
//  Wer spielt, sieht die anderen vorhergesagt (mpFore), damit Rempeln und Ausweichen stimmen.
//  Wer zuschaut, sieht alles um einen festen Moment später: Figuren und Gefahren stammen dann aus demselben Augenblick,
//  und niemand läuft mehr scheinbar durch einen Laser, dem er in Wirklichkeit ausgewichen ist.
// ================================================================
PT.dl=0;
/* wer nicht mitspielt, hat in der Arena keine Figur. Gilt an der Quelle, also für jedes Spiel und jedes Gerät */
{ const p=mpRemotePos; mpRemotePos=function(r,now){ if(ptOn()&&PT.cur&&!ptIn(r.peer)) return null; return p(r,now); }; }
/* so viele Sekunden zeigt dieses Gerät die Ereignisse eines Mitspielers verspätet, damit sie beim Zeichnen schon alle da sind */
const ptNeed=r=>clamp((r.lag==null?0.12:r.lag)*1.1+0.09,0.1,0.9);
function ptBeh(id){ if(PT.solo||id===ptMe()) return 0; const r=MP.remotes.get(id); return !r||r.bot?0:Math.max(0,ptNeed(r)-PT.dl); }
/* Böden, die der Gastgeber für seine Roboter braucht, können nicht nachlaufen */
const PT_FLOOR=new Set(["ice","color","sums","bump"]);
function ptDelay(dt){ let z=0; const C=PT.cur; if(!PT.solo&&C&&state==="play"&&ptPhase()==="play"&&C.me.out!=null&&!(MP.host&&PT_FLOOR.has(C.G.id))) for(const r of MP.remotes.values()) if(!r.bot&&ptIn(r.peer)&&!r.away) z=Math.max(z,ptNeed(r)); /* sanft: die Zeit läuft kurz langsamer, statt zu springen */ PT.dl+=clamp(z-PT.dl,-0.6*dt,0.35*dt); }
{ const p=ptLoad; ptLoad=function(pa){ PT.dl=0; p(pa); }; }
/* Spur der eigenen Roboter, damit auch der Gastgeber beim Zuschauen alles aus einem Guss sieht */
{ const p=ptBot; ptBot=function(r,T){ p(r,T); if(PT.solo) return; const b=r.bot, h=r.hist||(r.hist=[]), c=b&&mpRemotePos(r,0); if(!c) return; if(h.length&&h[h.length-1].t>T) h.length=0; h.push({t:T,x:b.x,y:b.y,f:c.f,fl:c.fl,w:c.w}); if(h.length>64) h.shift(); }; }
/* Stelle zu einem Zeitpunkt aus einer Liste von Punkten; ein Wiedereinstieg wird nicht überblendet */
function ptAtTime(l,t){ let i=l.length-1; while(i>0&&l[i].t>t) i--; const a=l[i], z=l[i+1]; if(!z||t<=a.t) return a; const k=(t-a.t)/(z.t-a.t); if(Math.abs(z.x-a.x)+Math.abs(z.y-a.y)>3) return k<0.5?a:z; return {x:lerp(a.x,z.x,k),y:lerp(a.y,z.y,k),f:k<0.5?a.f:z.f,fl:k<0.5?a.fl:z.fl,w:Math.abs(z.w-a.w)<3?lerp(a.w,z.w,k):z.w}; }
function ptSeenAt(r){ const c=r.cur; if(!c) return null; if(PT.dl<0.004) return c; if(r.bot) return r.hist&&r.hist.length?ptAtTime(r.hist,PT.T-PT.dl):c; const b=r.buf, n=b.length; if(!n||!b[n-1].abs) return c; const l=b[n-1], t=mpClock()-PT.dl*1000; if(t>=l.t){ const q=mpFore(l,Math.min(0.25,(t-l.t)/1000)); return {x:q[0],y:q[1],f:l.f,fl:l.fl,w:l.w}; } return ptAtTime(b,t); }
/* Am gemeinsamen Startpunkt stehen die anderen nur im Bild nebeneinander; nach dem Start rücken sie auf ihren wirklichen Platz */
function ptFan(){ const C=PT.cur, G=C.G; if(G.same==null||C.fanD) return 0; const u=PT.T-(srOn()?srGo():0); if(u>0.8){ C.fanD=1; return 0; } const k=clamp(1-u/0.8,0,1); return k*k*(3-2*k); }
{ const p=mpTick; mpTick=function(dt){ p(dt); if(!ptOn()||!PT.cur){ PT.dl=0; return; } ptDelay(dt); const k=ptFan(), G=PT.cur.G; let j=0; const ids=PT.cur.ids.filter(q=>q!==ptMe()), me=ptIn(ptMe())?1:0; for(const r of MP.remotes.values()){ let q=ptSeenAt(r); if(q&&k){ const i=ids.indexOf(r.peer)+me, d=G.line?-i*Math.min(1.1,G.line/Math.max(1,PT.cur.ids.length-1))*(G.id==="chase"?JD:1):(i%2?-1:1)*Math.ceil(i/2)*Math.min(1.1,(G.wide||6)/PT.cur.ids.length); q=Object.assign({},q,{x:q.x+d*k}); } if(q&&G.dodge&&!r.bot&&PT.dl<0.004&&PT.T>0.5&&!(q.fl&6)){ const y=G.dodge(PT.cur.S,PT.T,q); if(y!==q.y) q=Object.assign({},q,{y}); } if(q){ /* auch der Übergang vom Spielen zum Zuschauen gleitet */ const a=r.vw; if(a&&a.C===PT.cur&&!((a.fl^q.fl)&6)){ const z=mpGlide(a,{x:q.x,y:q.y},clamp(dt*1000,0,100)); q=Object.assign({},q,z); } else q=Object.assign({},q); q.C=PT.cur; } r.vw=q; } }; }
ptG("dash").line=4; BIG.chase.line=8; BIG.lab.wide=3.4;
/* Beam Hop: Der Absprung der anderen kommt später an als der Strahl, den alle zur selben Zeit sehen. Wer noch nicht als getroffen gemeldet ist, hat ihn geschafft, also hüpft er auch im Bild rechtzeitig darüber */
ptG("beam").dodge=function(S,T,q){ let y=q.y; for(const m of S.m){ if(T<m.t-0.2||T>m.t+28/m.v) continue; const u=(q.x-this.x(m,T))*m.d/m.v; if(u<-0.33/m.v-0.05||u>0.1+0.33/m.v) continue; if(m.h){ if(y-0.85<PT_F-1.45&&y>PT_F-3.35) y=Math.max(y,PT_F-0.55); } else y=Math.min(y,PT_F-0.8); } return y; };
/* Alles Gezeichnete benutzt diese Stellen und diese Zeit, alles Gerechnete die echten */
function ptShown(fn){ if(!ptOn()||!PT.cur||PT.dl<0.004&&!ptFan()&&!(PT.cur.G.dodge&&!PT.solo)) return fn(); const T=PT.T, l=[]; for(const r of MP.remotes.values()){ l.push([r,r.cur]); r.cur=r.vw||null; } PT.T=T-PT.dl; try{ return fn(); } finally{ PT.T=T; for(const [r,c] of l) r.cur=c; } }
{ const p=drawWorld; drawWorld=function(a){ TAGS=[]; return ptShown(()=>p(a)); }; }
/* Namensschilder dicht stehender Figuren rücken übereinander, statt sich zu verdecken */
let TAGS=[];
{ const p=mpNameTag; mpNameTag=function(x,y,n,col,extra){ if(!ptOn()||!PT.cur||PT.cur.G.nb||state!=="play") return p(x,y,n,col,extra); cx.font=font(TS*0.3,800); const w=cx.measureText(n).width+TS*0.36, h=TS*0.42; for(let i=0;i<8;i++){ const q=TAGS.find(z=>Math.abs(z[0]-x)<(z[2]+w)/2+TS*0.04&&Math.abs(z[1]-y)<h-0.5); if(!q) break; y=q[1]-h; } TAGS.push([x,y,w]); p(x,y,n,col,extra); }; }
{ const p=drawHUD; drawHUD=function(){ return ptShown(p); }; }
/* Böden, die verschwinden, laufen beim Zuschauen mit derselben Uhr */
for(const id of PT_FLOOR){ const G=ptG(id), p=G.tick; G.tick=function(S,T){ return p.call(this,S,PT.cur.me.out!=null&&!MP.host?T-PT.dl:T); }; }
