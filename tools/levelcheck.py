#!/usr/bin/env python3
"""Level-Check mit der echten Spielphysik.
Aufruf: python3 tools/levelcheck.py [pluto.html] [ids, z. B. 1-1,2-3 | welt 3] [--json datei] [--lim sekunden]
1. Sucht alle erreichbaren Standflächen (ohne Gegner, Fallen sind tödlich) und den schnellsten Weg zu Sternen und Rakete.
2. Meldet: Unerreichbares, Sackgassen ohne Rückweg, Umwege für Sterne, unerreichbare Münzen.
3. „Durchrennen“: läuft den schnellsten Weg mit Gegnern und Fallen stur ab und zählt Treffer (Mittel aus 8 Startzeiten)."""
import asyncio, sys, json
from playwright.async_api import async_playwright
JS=r"""(id)=>{ window.requestAnimationFrame=()=>0; window.__tinte=true; const T0=performance.now(); for(const k in SFX) SFX[k]=()=>{}; if(typeof SFX2!=='undefined') for(const k in SFX2) SFX2[k]=()=>{}; tone=()=>{}; sparkle=()=>{}; dust=()=>{}; startWin=()=>{}; updateParts=()=>{ parts.length=0; pops.length=0; }; tcInval=()=>{}; { const u=updateEnt; updateEnt=e=>{ if((e.k==='diarain'||e.k==='dia'||e.k==='gate'||e.k==='firebar'||e.k==='geyser'||e.k==='bolt')&&Math.abs(e.x-P.x)>11&&window.__nah) return; return u(e); }; window.__nah=true; }
 let dead=false, care=true, hurtN=0; const H0=()=>{ if(care) dead=true; }; hurt=H0; die=function(f,l){ dead=true; }; persist=()=>{};
 save.levels={}; const load=(foes)=>{ loadLevel(LV_BY_ID[id]); P.wait=false; banner=0; freeze=0; if(!foes){ ents=ents.filter(e=>!['enemy','coin','star','check','rocket'].includes(e.k)||e.type==='kister'); L.boss=null; L.hasBoss=false; L.lock=null; L.crumble=null; if(L.fort){ window.__direkt=true; L.bossDead=true; L.fort.ex.open=1; } } for(let i=0;i<L.grid.length;i++) if(L.grid[i]===87) L.grid[i]=46; };
 loadLevel(LV_BY_ID[id]); const stars=ents.filter(e=>e.k==='star').map(e=>[e.x,e.y]), coins=ents.filter(e=>e.k==='coin').map(e=>[e.x,e.y]), F=ents.find(e=>e.k==='rocket'), CH=ents.filter(e=>e.k==='check').map(e=>[e.x,e.y]); const off=L.H-LEVELS[LV_BY_ID[id]].h;
 load(false); const timed=ents.some(e=>['plat','sbeam','geyser','firebar','gate','bolt','diarain'].includes(e.k))||!!(L.zone&&Object.values(L.zone).includes('w')), per=ents.some(e=>e.k==='plat')?6:4;
 const lk=['crumb','melt','rise','cloudT','cl'];
 const snap=()=>{ const l={}; for(const k in L){ const v=L[k]; if(v&&typeof v==='object'){ if(v instanceof Uint8Array) l[k]=v.slice(); else if(!Array.isArray(v)&&!(v instanceof Map)&&k!=='zone'&&k!=='cloud'&&k!=='boss'&&k!=='start'){ try{ l[k]=structuredClone(v); }catch(e){ l[k]=v; } } } else l[k]=v; } return {P:{...P},E:ents.map(e=>[e,FN(e)?null:{...e}]),l,t:levelTime,tick}; };
 const FN=e=>e.k==='plat'&&(e.type==='zug'||e.type==='pg'||e.type==='lh'||e.type==='dm'||e.type==='tk'||e.type==='lb'||e.type==='rk'||e.type==='ds'||e.type==='sb'); /* hängen nur an der Zeit und an L */
 const rest=s=>{ P={...s.P}; levelTime=s.t; for(const k in s.l) if(!(s.l[k]&&typeof s.l[k]==='object')) L[k]=s.l[k]; if(s.l.pgS) L.pgS=structuredClone(s.l.pgS); if(s.l.domS) L.domS=structuredClone(s.l.domS); if(s.l.tkS) L.tkS=structuredClone(s.l.tkS); if(s.l.lbS) L.lbS=structuredClone(s.l.lbS); if(s.l.rkS) L.rkS=structuredClone(s.l.rkS); if(s.l.sbS) L.sbS=structuredClone(s.l.sbS); ents=s.E.map(([e,c])=>{ if(!c){ e.x=-99; movePlat(e); return e; } for(const k in e) if(!(k in c)) delete e[k]; return Object.assign(e,c); }); for(const k in s.l){ const v=s.l[k]; L[k]=v instanceof Uint8Array?v.slice():(v&&typeof v==='object'?structuredClone(v):v); } levelTime=s.t; tick=s.tick; freeze=0; dead=false; input.jumpEdge=false; };
 const mk=()=>typeof mechKey==='function'?mechKey():'', held=(q,z=levelTime)=>q.vine||q.bub||q.pgn||q.baN||q.nbC>0.1||q.wlT!=null&&Math.abs(z-q.wlT)<0.012; const nl=()=>{ let n=0; for(const e of L.lanterns||[]) if(e.on) n++; return n; };
 const TK=new Set(['plat','sbeam','geyser','firebar','gate','bolt','diarain']); let TE=[];
 const phase=()=>{ let b=null, bd=8; for(const e of TE){ const ex=e.k==='plat'?(e.type==='o'?e.cx:e.x+e.w/2):(e.x0??e.x), ey=e.k==='plat'?(e.type==='o'?e.cy:e.y):P.y, d=Math.abs(P.x-ex)+Math.abs(P.y-ey)*0.4-(e.k==='plat'?1.5:0); if(d<bd){ bd=d; b=e; } } if(!b) return L.zone&&timed?'':''; if(b.k==='plat'){ if(b.type==='o') return 'r'+Math.floor((levelTime%2.094)/0.42); if(b.type==='s') return 's'+Math.floor(b.y-b.sy); return 'm'+Math.floor(b.x/1.5)+'_'+Math.floor(b.y/1.5)+'_'+b.dir; } return b.k==='sbeam'?'b'+Math.floor((levelTime%5.56)/0.5):'h'+Math.floor((levelTime%3.4)/0.5); };
 const key=()=>{ const g=P.ground?(P.plat?'p'+(P.plat.type==='o'?Math.round(P.plat.cx)+'_'+Math.round((Math.atan2(P.plat.y-P.plat.cy,P.plat.x+P.plat.w/2-P.plat.cx)+3.2)*1.6):ents.indexOf(P.plat)):'g'):'a'; return Math.floor(P.x)+','+(P.ground?Math.round(P.y):Math.floor(P.y))+','+g+(Math.abs(P.vx)>5?Math.sign(P.vx):0)+(TE.length?phase():'')+(L.lanterns?'l'+nl():'')+mk(); };
 const got={}, cGot=new Set(), blk=new Set(); let nTicks=0;
 const M=[]; for(const d of [1,-1]){ M.push({d,run:12}); for(const j2 of [0,10,18,26,34]) for(const h of [99,12,24]) M.push({d,j:1,j2,h}); M.push({d,j:1,j2:16,h:99,wait:8}); } M.push({d:0,run:12,warte:1}); M.push({d:0,j:1,j2:16,h:99}); for(const d of [1,-1]) M.push({d,j:1,j2:20,h:20,back:1});
 const sim=(m,cb)=>{ let k=0; const k0=m.warte?key():''; if(m.warte&&!mk()&&!P.plat&&!phase()&&!TE.some(e=>e.k==='plat'&&(e.type==='h'||e.type==='v')&&Math.abs(e.x-P.x)<28)) return -1; for(;k<(m.warte?900:110);k++){ let d=m.d; if(m.wait&&k<m.wait) d=0; if(m.j&&k>m.h) d=m.back?-m.d:0; keys.ArrowRight=d>0; keys.ArrowLeft=d<0; if(m.j&&(k===0||(m.j2&&k===m.j2))) input.jumpEdge=true; P.inv=0; P.shield=false; step(); nTicks++; if(cb) cb(k); if(dead||P.y>L.H+1) return -1;
     if(m.warte){ if(k>=11&&(!TE.length&&!mk()||key()!==k0)) return k+1; continue; } if(m.run&&k>=m.run-1) return k+1; if(!m.run&&k>3&&(P.ground||held(P))) return k+1; if(!m.run&&k>=44&&!P.ground&&(P.swim||P.lift||P.vortex||P.lowG||P.pus>0)) return k+1; } return k; };
 const near=(q,dx,dy)=>Math.abs(P.x-q[0])<dx&&Math.abs(P.y-PH/2-q[1])<dy, cur={};
 const search=(careful,limit)=>{ care=careful; load(false); const nodes=new Map(), heap=[], est=n=>careful?n.c:n.c+1.25*60*(Math.abs(n.x-F.x)+(Math.abs(n.y-F.y)>18?Math.abs(n.y-F.y):0)*0.7)/7.2; const push=(n)=>{ n.p=est(n); let i=heap.length; heap.push(n); while(i>0){ const p=(i-1)>>1; if(heap[p].p<=heap[i].p) break; [heap[p],heap[i]]=[heap[i],heap[p]]; i=p; } }, pop=()=>{ const r=heap[0], e=heap.pop(); if(heap.length){ heap[0]=e; let i=0; for(;;){ let a=2*i+1; if(a>=heap.length) break; if(a+1<heap.length&&heap[a+1].p<heap[a].p) a++; if(heap[a].p>=heap[i].p) break; [heap[a],heap[i]]=[heap[i],heap[a]]; i=a; } } return r; };
   TE=ents.filter(e=>TK.has(e.k)&&e.type!=='zug'&&e.type!=='dm'&&e.type!=='tk'&&e.type!=='lb'&&e.type!=='rk'&&e.type!=='ds'&&e.type!=='sb'&&(careful||e.k==='plat')); for(let i=0;i<20;i++) step(); const s={k:key(),c:0,s:snap(),x:P.x,y:P.y,e:[],par:null,g:P.ground}; nodes.set(s.k,s); push(s); let fin=null, cnt=0;
   while(heap.length&&performance.now()-T0<limit){ const n=pop(); if(n.done) continue; n.done=true; cnt++;
     for(const m of M){ if(!n.g&&!m.run&&!(held(n.s.P,n.s.t)||n.s.P.swim||n.s.P.lift||n.s.P.vortex||n.s.P.lowG||n.s.P.pus>0||m.j2===10)) continue; rest(n.s); let st=0, hit=null; const r=sim(m,k=>{ if(careful){ for(let i=0;i<stars.length;i++) if(near(stars[i],0.8,0.9)){ const c=n.c+k; if(!got['*'+i]||c<got['*'+i].c) got['*'+i]={c,n:n.k}; } for(let i=0;i<coins.length;i++) if(!cGot.has(i)&&near(coins[i],0.65,0.75)) cGot.add(i); if(P.hitHead){ const y=P.hitHead.ty; blk.add(Math.floor(P.x)+','+y); blk.add(P.hitHead.tx+','+y); } }
         if(!hit&&Math.abs(P.x-F.x)<1&&P.y>F.y-2.6&&P.y<F.y+0.6) hit=k; });
       if(hit!=null){ const c=n.c+hit; if(n.f==null||hit<n.f) n.f=hit; if(!fin||c<fin.c) fin={c,n,m,k:hit}; if(!careful) { nodes.fin=fin; return {nodes,fin,cnt}; } }
       if(r<0) continue; const k=key(), c=n.c+r; if(k!==n.k) n.e.push([k,r]); let q=nodes.get(k); if(q){ if(c<q.c-0.5&&!q.done){ q.c=c; q.s=snap(); q.par=n; q.m=m; push({...q,ref:q}); nodes.set(k,heap.find(z=>z.ref===q)||q); } continue; }
       q={k,c,s:snap(),x:P.x,y:P.y,e:[],par:n,m,g:P.ground}; nodes.set(k,q); push(q); } }
   return {nodes,fin,cnt,open:heap.length}; };
 const LIM=window.__lim||170000; const A=search(true,LIM), N=A.nodes; const out={id,ms:0,nodes:N.size,open:A.open,fin:A.fin&&+(A.fin.c/60).toFixed(1)};
 /* Zeit bis zur Rakete von jeder Stelle: rückwärts */ const rev=new Map(), dF=new Map(), Q=[]; for(const n of N.values()){ for(const [k,c] of n.e){ if(!rev.has(k)) rev.set(k,[]); rev.get(k).push([n.k,c]); } if(n.f!=null){ dF.set(n.k,n.f); Q.push(n.k); } }
 { let B=new Map(); const add=(k,v)=>{ const i=v>>3; let l=B.get(i); if(!l) B.set(i,l=[]); l.push(k); }; for(const k of Q) add(k,dF.get(k)); let i=0, mx=0; while(B.size&&i<40000){ const l=B.get(i); if(!l){ i++; continue; } B.delete(i); for(const k of l){ const d=dF.get(k); if((d>>3)<i) continue; for(const [p,c] of rev.get(k)||[]){ const v=d+c; if(!dF.has(p)||v<dF.get(p)-0.5){ dF.set(p,v); add(p,v); } } } if(!B.has(i)) i++; } }
 if(A.fin){ const pf=[]; let n=A.fin.n; while(n){ pf.push([+n.x.toFixed(1),+(n.y-off).toFixed(1),n.g?1:0,n.m||null]); n=n.par; } out.pfad=pf.reverse(); }
 out.stars=stars.map((s,i)=>{ const g=got['*'+i], b=g&&dF.get(g.n); return {x:+s[0].toFixed(0),y:+(s[1]-off).toFixed(0),t:g?+(g.c/60).toFixed(1):null,umweg:g&&b!=null&&A.fin?+((g.c+b-A.fin.c)/60).toFixed(1):null}; });
 /* Umweg: Stellen, die weit neben dem Hauptweg liegen */ const far=[]; if(A.fin) for(const n of N.values()) if(n.g&&dF.has(n.k)){ const u=(n.c+dF.get(n.k)-A.fin.c)/60; if(u>12) far.push([Math.round(u),Math.floor(n.x),Math.round(n.y)-off]); } far.sort((a,b)=>b[0]-a[0]); out.weit=far.slice(0,1).concat(far.length>1?[[far.length]]:[]); 
 const stuck=[]; if(A.fin) for(const n of N.values()) if(n.done&&n.g&&!dF.has(n.k)) stuck.push([Math.floor(n.x),Math.round(n.y)-off]); out.falle=[...new Set(stuck.map(String))].slice(0,12);
 /* Standflächen, die nie erreicht wurden */ const R=new Set(); for(const n of N.values()) if(n.g){ for(const d of [-1,0,1]) R.add((Math.floor(n.x)+d)+','+Math.round(n.y)); } load(false); const un=[]; const solid=(x,y)=>solidAt(x,y)||tch(x,y)==='-'; for(let y=2;y<L.H;y++){ let a=-1; for(let x=0;x<=L.W;x++){ const ok=x<L.W&&solid(x,y)&&!solid(x,y-1)&&!solidAt(x,y-2)&&!'^L'.includes(tch(x,y-1))&&!R.has(x+','+y); if(ok&&a<0) a=x; if(!ok&&a>=0){ if(x-a>=2) un.push([a,x-1,y-off]); a=-1; } } } out.unerreicht=un;
 out.muenzen=[cGot.size,coins.length,coins.filter((c,i)=>!cGot.has(i)).slice(0,8).map(c=>[Math.floor(c[0]),Math.floor(c[1])-off])]; const bl=[]; for(let i=0;i<L.grid.length;i++){ const c=String.fromCharCode(L.grid[i]); if('?PKNU'.includes(c)&&!blk.has(i%L.W+','+Math.floor(i/L.W))) bl.push([i%L.W,Math.floor(i/L.W)-off]); } out.bloecke=bl.slice(0,8);
 /* Durchrennen */ window.__nah=false; let B=search(false,LIM+50000); if(!B.fin&&A.fin){ B=A; out.ersatz=1; } if(B.fin){ const path=[]; let n=B.fin.n; const seq=[]; while(n){ seq.push(n); n=n.par; } seq.reverse(); care=false; const S=seq[0].s; rest(S); const rec=()=>path.push([P.x,P.y,P.vx,P.vy,P.ground]); for(let i=1;i<seq.length;i++){ rest(seq[i-1].s); sim(seq[i].m,rec); } rest(B.fin.n.s); let kk=0; { const m=B.fin.m; sim(m,k=>{ if(k<=B.fin.k) rec(); }); }
   out.lauf=+(path.length/60).toFixed(1); out.spur=path.filter((q,i)=>i%5===0).map(q=>[+q[0].toFixed(1),+(q[1]-off).toFixed(1),q[4]?1:0]); const res=[], where={}; care=false; for(let r=0;r<8;r++){ load(true); if(L.boss){ ents=ents.filter(e=>e!==L.boss); L.boss=null; L.hasBoss=false; L.lock=null; L.crumble=null; } dead=false; let h=0, inv=0, tv=0; hurt=()=>{ if(inv<=0){ h++; inv=60; const b=Math.floor(P.x/10)*10; where[b]=(where[b]||0)+1; } }; for(let i=0;i<20+r*37;i++) step(); keys.ArrowLeft=keys.ArrowRight=false; for(const q of path){ inv--; P.ox=P.x; P.oy=P.y; P.x=q[0]; P.y=q[1]; P.vx=q[2]; P.vy=q[3]; P.ground=q[4]; P.inv=0; P.nova=0; P.shield=false; P.dead=false; dead=false; const px=P.x, py=P.y; const pp=P.plat; P.plat=null; levelTime+=0; 
         { const g0=P.oy; tick++; levelTime+=TICK; P.x=px; P.y=py; P.oy=g0; updateCam(); for(const e of ents) if(e.k==='plat') movePlat(e); const x0=Math.floor(P.x-PW/2+0.1),x1=Math.floor(P.x+PW/2-0.1),y0=Math.floor(P.y-PH),y1=Math.floor(P.y-0.01); for(let ty=y0;ty<=y1;ty++) for(let tx=x0;tx<=x1;tx++){ const c=tch(tx,ty); if(c==='^'&&P.y>ty+0.45) hurt(); else if(c==='v'&&P.y-PH<ty+0.6) hurt(); } for(const e of ents){ if(e.k==='item'||e.k==='rocket'||e.k==='check'||e.k==='coin'||e.k==='star') continue; const vy=P.vy; updateEnt(e); P.vy=vy; P.x=px; P.y=py; } { let n=0; for(const e of ents) if(!e.gone) ents[n++]=e; ents.length=n; } parts.length=0; } } res.push(h); } out.treffer=+(res.reduce((a,b)=>a+b,0)/res.length).toFixed(1); out.streu=res; out.wo=where; hurt=H0; }
 out.ms=Math.round(performance.now()-T0); out.ticks=nTicks; return out; }"""
async def main():
    a=[x for x in sys.argv[1:] if not x.startswith("--")]; js=None
    if "--json" in sys.argv: js=sys.argv[sys.argv.index("--json")+1]; a.remove(js)
    lim=0
    if "--lim" in sys.argv: lim=int(sys.argv[sys.argv.index("--lim")+1]); a.remove(str(lim))
    f=a[0] if a and a[0].endswith(".html") else "/home/claude/pluto/pluto.html"; a=[x for x in a if not x.endswith(".html")]
    ids=[]
    for t in ",".join(a).split(","):
        if not t: continue
        ids+= [f"{t}-{k}" for k in "123456F"] if t.isdigit() else [t]
    if not ids: ids=[f"{w}-{k}" for w in range(1,13) for k in "123456F"]
    res={}
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); q=list(ids)
        async def work():
            while q:
                i=q.pop(0); pg=await b.new_page(viewport={"width":844,"height":390}); pg.set_default_timeout(0); er=[]; pg.on("pageerror",lambda e:er.append(str(e)))
                await pg.goto("file://"+f); await pg.wait_for_timeout(500)
                if lim: await pg.evaluate(f"window.__lim={lim*1000}")
                try: r=await pg.evaluate(JS,i)
                except Exception as e: r={"id":i,"fehler":str(e)[:300]}
                r["er"]=er[:2]; res[i]=r; await pg.close()
                if js: json.dump(res,open(js,"w"))
                print(json.dumps({k:v for k,v in r.items() if k not in("ticks","er","streu","pfad","spur") and v not in (None,[],{})},ensure_ascii=False),flush=True)
        await asyncio.gather(work(),work()); await b.close()
if __name__=="__main__": asyncio.run(main())
