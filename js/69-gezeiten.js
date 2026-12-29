// ================================================================
//  WELT 11 · Bausteine: Ebbe und Flut (æ), Strömung im Wasser (ð → · þ ← · ø ↑), treibende Blasen (ñ → · ç ←)
// ================================================================
// ---- Ebbe und Flut ----
/* æ = Bereich, den die Flut füllt; Wasser darunter (t) bleibt immer. Wer in der Flut schwimmt, treibt nach oben */
const TIDE={low:2.6,up:1.7,high:3.0,dn:1.7}, TIDE_P=TIDE.low+TIDE.up+TIDE.high+TIDE.dn;
function tideK(){ const u=levelTime%TIDE_P, s=q=>q*q*(3-2*q); return u<TIDE.low?0:u<TIDE.low+TIDE.up?s((u-TIDE.low)/TIDE.up):u<TIDE_P-TIDE.dn?1:1-s((u-TIDE_P+TIDE.dn)/TIDE.dn); }
const tideY=b=>lerp(b.low+0.12,b.top,tideK());
/* Strömung: Richtung je Feld */
const WC={"ð":[1,0],"þ":[-1,0],"ø":[0,-1]};
{ const p=mechDecode; mechDecode=function(ch,x,y){ if(ch==="æ"){ (L.zone||(L.zone={}))[x+","+y]="æ"; return "."; }
    if(WC[ch]){ (L.zone||(L.zone={}))[x+","+y]="t"; (L.wcur||(L.wcur={}))[x+","+y]=WC[ch]; return "."; }
    if(ch==="ñ"||ch==="ç"){ (L.vents||(L.vents=[])).push({x:x+0.5,y:y+1,ph:(x*0.31)%1,h:BUB.h,dx:ch==="ñ"?1:-1}); return "."; }
    return p(ch,x,y); }; }
{ const p=zoneAt; zoneAt=function(x,y){ const z=p(x,y); if(z!=="æ") return z; const b=L.tideB&&L.tideB[Math.floor(x)+","+Math.floor(y)]; return b&&y>tideY(b)+0.1?"t":undefined; }; }
{ const p=mechInit; mechInit=function(){ p(); L.tideB=null; const Z=L.zone; if(!Z) return; const N=[[-1,0],[1,0],[0,-1],[0,1]], ks=(x,y)=>x+","+y;
    /* unter Wasser gibt es keine Luftlöcher: Was frei unter einem Wasserfeld liegt, ist auch Wasser */ const id=(playOpts&&LEVELS[playOpts.idx]||{}).id||""; if(id.startsWith("11-")) for(let y=1;y<L.H;y++) for(let x=0;x<L.W;x++){ const k=ks(x,y), o=Z[ks(x,y-1)]; if(Z[k]||SOLID.has(tch(x,y))||tch(x,y)==="^"||o!=="t"&&o!=="æ") continue; let a=x, b=x; const fr=q=>q>=0&&q<L.W&&!Z[ks(q,y)]&&!SOLID.has(tch(q,y)); while(fr(a)) a--; while(fr(b)) b++; Z[k]=o==="t"||Z[ks(a,y)]==="t"||Z[ks(b,y)]==="t"?"t":"æ"; }
    /* Felder mit Münzen, Sternen, Gegnern gehören dazu */ for(let go=0;go<3;go++){ const add=[]; for(let y=0;y<L.H;y++) for(let x=0;x<L.W;x++){ const k=ks(x,y); if(SOLID.has(tch(x,y))) continue; const n=N.map(([a,b])=>Z[ks(x+a,y+b)]), c=n.filter(q=>q==="æ").length;
        if(!Z[k]&&c>=2) add.push([k,"æ"]); if(L.wcur&&!L.wcur[k]&&(!Z[k]||Z[k]==="t")){ const f=N.map(([a,b])=>L.wcur[ks(x+a,y+b)]).filter(Boolean); if(f.length>=3) add.push([k,"t",f[0]]); } }
      if(!add.length) break; for(const [k,z,f] of add){ Z[k]=z; if(f) L.wcur[k]=f; } }
    if(Object.values(Z).includes("æ")){ L.tideB={}; const seen=new Set(); for(const k0 in Z){ if(Z[k0]!=="æ"||seen.has(k0)) continue; const b={top:1e9,low:-1,x0:1e9,x1:-1}, st=[k0]; seen.add(k0); while(st.length){ const k=st.pop(), [x,y]=k.split(",").map(Number); L.tideB[k]=b; if(Z[k]==="æ"){ b.top=Math.min(b.top,y); b.low=Math.max(b.low,y+1); b.x0=Math.min(b.x0,x); b.x1=Math.max(b.x1,x+1); } for(const [a,c] of N){ const q=ks(x+a,y+c); if(!seen.has(q)&&(Z[q]==="æ"||Z[q]==="t")){ seen.add(q); st.push(q); } } } (L.tides||(L.tides=[])).push(b); } }
    if(L.wcur){ /* Bänder zum Zeichnen: waagrecht je Reihe, senkrecht je Spalte */ const F=[], C=L.wcur; for(const k in C){ const [x,y]=k.split(",").map(Number), d=C[k], h=d[0]!==0, pv=C[h?ks(x-1,y):ks(x,y-1)]; if(pv&&pv[0]===d[0]&&pv[1]===d[1]) continue; let n=1; for(;;){ const q=C[h?ks(x+n,y):ks(x,y+n)]; if(!q||q[0]!==d[0]||q[1]!==d[1]) break; n++; } F.push({x,y,n,d,h}); } L.wcurF=F; } }; }
/* Der See-Zeichner kennt nur feste Seen: Flutbecken bekommen ihre Oberkante erst beim Zeichnen */
{ const p=poolBuild; poolBuild=function(){ if(!L.tideB) return p(); const Z=L.zone, M={}; for(const k in Z) M[k]=Z[k]==="æ"?"t":Z[k]; L.zone=M; p(); L.zone=Z; for(const r of L.pools||[]){ for(let i=0;i<r.b.length&&!r.td;i++) for(let y=r.y0;y<r.b[i]&&!r.td;y++) r.td=L.tideB[(r.x0+i)+","+y]; if(r.td){ r.f=r.y0; r.fs=r.s; r.fb=r.b; r.b=r.fb.slice(); } } }; }
function tidePools(){ for(const r of L.pools) if(r.td){ const y=tideY(r.td); r.y0=Math.max(r.f,y); r.s=r.fs?true:y>=r.f; r.top=y; for(let i=0;i<r.b.length;i++) r.b[i]=Math.max(r.fb[i],r.y0); } }
{ const p=drawPools; drawPools=function(ox,oy,t){ if(L.tides) tidePools(); p(ox,oy,t); }; }
{ const p=mechGravity; mechGravity=function(g){ return P.flt?g*0.03:p(g); }; }
{ const p=mechPre; mechPre=function(){ p(); if(!L) return; P.flt=false; if(P.dead||!P.swim) return; const kx=Math.floor(P.x), ky=Math.floor(P.y-0.45);
    if(L.tideB){ const b=L.tideB[kx+","+ky]||L.tideB[kx+","+Math.floor(P.y-0.05)]; if(b&&tideK()>0.12){ const d=P.y-tideY(b); if(d>0.5){ P.flt=true; P.vy=lerp(P.vy,-Math.min(4.2,1.2+d*1.1),P.vy<-4?0.03:0.1); } else if(d>0.2&&P.vy>-2){ P.flt=true; P.vy=lerp(P.vy,(0.42-d)*5,0.2); } } }
    if(L.wcur){ const c=L.wcur[kx+","+ky]; if(c){ if(c[0]){ const ox=P.x; P.x+=c[0]*4.6*TICK; if(overlapSolid(P.x,P.y,PW,PH)) P.x=ox; } else P.vy=Math.max(P.vy-1.05,-7.6); if(tick%4===0) parts.push({x:P.x+(Math.random()-.5)*1.6,y:P.y-0.45+(Math.random()-.5)*1.2,vx:c[0]*7,vy:c[1]*7,t:0,life:0.4,c:"rgba(224,255,255,.8)",r:0.05}); } } }; }
/* Rauschen, wenn das Wasser kippt */
SFX.tide=up=>hiss(1.5,{vol:0.03,lp:up?420:900,mid:1500,lpTo:up?900:380,hp:220,at:0.7});
{ let last=-1; const q=mechPre; mechPre=function(){ q(); if(!L||!L.tides||P.dead) return; const u=levelTime%TIDE_P, s=u>=TIDE.low&&u<TIDE.low+TIDE.up?1:u>=TIDE_P-TIDE.dn?2:0; if(s!==last){ last=s; if(s&&L.tides.some(b=>P.x>b.x0-9&&P.x<b.x1+9)) SFX.tide(s===1); } }; }

// ---- Treibende Blasen ----
/* steigen kurz auf und treiben dann waagrecht davon, bis sie irgendwo anstoßen */
const DRB={up:3.6,v:3.0,life:8.6};
{ const p=bubPos; bubPos=function(v,b){ if(!v.dx) return p(v,b); if(v.life==null){ v.life=DRB.life; for(let a=0.6;a<DRB.life;a+=0.05){ const [x,y]=drbPos(v,a); if(overlapSolid(x,y+0.5,PW,PH)){ v.life=a-0.05; break; } } } return b.age>v.life?[v.x,-99]:drbPos(v,b.age); }; }
function drbPos(v,a){ const s=a-0.7; return [v.x+v.dx*DRB.v*(s<=0?0:s<1?s*s/2:s-0.5),v.y-0.5-DRB.up*(1-Math.exp(-a/0.75))+Math.sin(a*1.9+v.ph*9)*0.16*Math.min(1,a)]; }
{ const p=ventTop; ventTop=function(v){ return v.dx?-50:p(v); }; }
/* ein Lichtband zeigt, wohin sie treiben */
{ const p=drawMechUnder; drawMechUnder=function(ox,oy,t){ if(L.vents) for(const v of L.vents) if(v.dx){ if(v.life==null) bubPos(v,{age:0}); const g=cx, T=TS, n=26, q=[]; for(let i=0;i<=n;i++) q.push(drbPos(v,0.3+(v.life-0.3)*i/n)); if(Math.max(q[0][0],q[n][0])<ox-1||Math.min(q[0][0],q[n][0])>ox+VIEW_W+1) continue; g.save(); g.lineCap="round"; for(const [w,a,ds] of [[1.0,0.07,0],[0.05,0.4,1]]){ g.strokeStyle=`rgba(190,255,250,${a})`; g.lineWidth=T*w; if(ds){ g.setLineDash([T*0.5,T*0.9]); g.lineDashOffset=-t*T*DRB.v; } g.beginPath(); for(const [x,y] of q) g.lineTo((x-ox)*T,(y-oy)*T); g.stroke(); } g.restore(); }
    p(ox,oy,t); if(L.wcurF) drawCurrents(ox,oy,t); }; }
/* Strömung: weiche Lichtstreifen, die mitziehen */
function drawCurrents(ox,oy,t){ const T=TS, g=cx; g.save(); g.lineCap="round"; g.lineJoin="round"; for(const f of L.wcurF){ const x0=f.x-ox, y0=f.y-oy; if(x0>VIEW_W+1||x0+(f.h?f.n:1)<-1||y0*T>SH+T||(y0+(f.h?1:f.n))*T<-T) continue;
    const dir=f.h?f.d[0]:f.d[1], pt=(u,o)=>f.h?[(x0+u)*T,(y0+o)*T]:[(x0+o)*T,(y0+u)*T];
    const st=3.1, off=((t*4.4+hash(f.x,f.y)*st)%st); for(let k=-1;k<f.n/st+1;k++){ let u=k*st+off; if(dir<0) u=f.n-u; const a=Math.min(1,Math.min(u,f.n-u)/1.1); if(a<=0) continue; const o=0.3+0.4*hash(k-Math.floor((t*4.4)/st)+99,f.y+f.x*7), L1=1.15*dir; g.strokeStyle=`rgba(214,255,252,${(0.5*a).toFixed(2)})`; g.lineWidth=T*0.055; g.beginPath(); g.moveTo(...pt(u-L1,o)); g.quadraticCurveTo(...pt(u-L1*0.5,o+0.09),...pt(u,o)); g.stroke(); g.beginPath(); g.moveTo(...pt(u-0.2*dir,o-0.15)); g.lineTo(...pt(u+0.04*dir,o)); g.lineTo(...pt(u-0.2*dir,o+0.15)); g.stroke(); } }
  g.restore(); }

// ---- Nacht im Riff (11-6) ----
{ const p=drawMechOver; drawMechOver=function(ox,oy,t){ if(L&&L.night&&P){ const T=TS, X=(P.x-ox)*T, Y=(P.y-0.5-oy)*T, q=cx.createRadialGradient(X,Y,T*2.6,X,Y,T*11); q.addColorStop(0,"rgba(6,8,44,0)"); q.addColorStop(0.5,"rgba(6,8,44,.34)"); q.addColorStop(1,"rgba(4,4,34,.62)"); cx.fillStyle=q; cx.fillRect(-2,-2,SW+4,SH+4); } p(ox,oy,t); }; }
{ const p=mechInit; mechInit=function(){ p(); const l=playOpts&&LEVELS[playOpts.idx]; L.night=!!(l&&l.id==="11-6"); }; }

// ---- Level-Check und Editor ----
{ const p=mechKey; mechKey=function(){ let s=p(); if(L.tides&&L.tides.some(b=>P.x>b.x0-5&&P.x<b.x1+3)) s+="g"+Math.floor((levelTime%TIDE_P)/0.9); if(L.vents&&!P.bub&&L.vents.some(v=>v.dx&&(P.x-v.x)*v.dx>-4&&(P.x-v.x)*v.dx<24&&Math.abs(P.x-v.x)>=4)) s+="d"+Math.floor(levelTime%BUB.per/0.65); return s; }; }
TOOLS.push({c:"æ",n:"Tide water (rises and falls)"},{c:"ð",n:"Water current →"},{c:"þ",n:"Water current ←"},{c:"ø",n:"Water current ↑"},{c:"ñ",n:"Drifting bubble vent →"},{c:"ç",n:"Drifting bubble vent ←"});
ED_CATS[ED_CATS.findIndex(q=>q[0]==="Effects")][1]+="æðþøñç"; for(const q of "ñç") ENT_CH.add(q); Object.assign(ED_LAB,{"ñ":["Drift →","#8ff0ff"],"ç":["Drift ←","#8ff0ff"]}); Object.assign(ED_ZONE,{"æ":["#5fe0d8",9],"ð":["#8fe0ff",0],"þ":["#8fe0ff",2],"ø":["#8fe0ff",3]});
