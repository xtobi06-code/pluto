"""Lösungssuche für Kampagne 2 mit der echten Physik und dem Gerät: python3 k2.py [K-zeit-1 … | zeit | alle] [--lim s] [--schwach 0.97]
Alle 6 Schritte (10 mal je Sekunde) wird neu entschieden: links/nichts/rechts, dazu Sprung oder Gerät. Gegner sind weggelassen.
Meldet: schnellster Weg zur Rakete, je Stern ob er geht und ob man von dort ans Ziel kommt, Stellen ohne Ausweg, unerreichte Münzen. Schreibt den Weg nach /tmp/k2_<id>.json."""
import json, sys
from gemeinsam import *
JS=r"""([id,LIM,SCH,W,SEG])=>{ const T0=performance.now(); window.requestAnimationFrame=()=>0; for(const k in SFX) SFX[k]=()=>{}; sparkle=()=>{}; dust=()=>{}; jetEmit=()=>{}; jetPuff=()=>{}; k2Mix=()=>{}; updateParts=()=>{ parts.length=0; pops.length=0; }; tcInval=()=>{}; persist=()=>{}; startWin=()=>{}; updateCam=()=>{}; save.levels={};
 let dead=false; die=()=>{ dead=true; }; hurt=()=>{ dead=true; }; save.levels={}; loadLevel(LV_BY_ID[id]); const G=L.gd, off=L.H-LEVELS[LV_BY_ID[id]].h, stars=ents.filter(e=>e.k==='star').map(e=>[e.x,e.y]), coins=ents.filter(e=>e.k==='coin').map(e=>[e.x,e.y]), F=ents.find(e=>e.k==='rocket');
 const CP=ents.filter(e=>e.k==='check').sort((a,b)=>a.x-b.x), PT0=[{x:L.start.x,y:L.start.y},...CP.map(e=>({x:e.x,y:e.y})),F], Fz=PT0[SEG+1]; if(!Fz) return null; const F2=F; if(SEG>0) spawnPlayer({x:PT0[SEG].x,y:PT0[SEG].y}); const LO=PT0[SEG].x-(SEG?14:9), HI=Fz.x+(SEG+2<PT0.length?6:9);
 ents=ents.filter(e=>!['enemy','coin','star','check','rocket'].includes(e.k)); P.wait=false; banner=0;
 const cl=o=>{ const q={}; for(const k in o){ const v=o[k]; q[k]=k==='bm'&&v?v.map(b=>Object.assign({},b)):v&&typeof v==='object'&&!Array.isArray(v)&&(k==='tr'||k==='on'||k==='st'||k==='ds'||k==='hk'||k==='rw'||k==='bo'||k==='dg'||k==='bo')?Object.assign({},v):v; } return q; };
 const snap=()=>({P:cl(P),k2:cl(L.k2),g:L.grid.slice(),E:ents.map(e=>[e,Object.assign({},e)]),t:levelTime,tick,w:L.k2w,big:!!P.big}); const rest=s=>{ P=cl(s.P); L.k2=cl(s.k2); L.grid=s.g.slice(); ents=s.E.map(([e,c])=>{ for(const k in e) if(!(k in c)) delete e[k]; return Object.assign(e,c); }); if(P.plat) P.plat=ents.includes(P.plat)?P.plat:null; levelTime=s.t; tick=s.tick; freeze=0; dead=false; k2Size(s.big); if(L.kst){ uhrStell(); for(const o of L.kst) if(o.k==='stamp') o.ly=o.y; } input.jumpEdge=input.fireEdge=false; };
 let gh=0; const gkey=()=>{ let h=0; const g=L.grid; for(let i=0;i<g.length;i+=1) if(g[i]!==G0[i]&&(G!=='size'||G0[i]!==94&&G0[i]!==KT.F)) h=(h*31+i)|0; return h; }, G0=L.grid.slice();
 const Z=()=>{ const e=ents.find(e=>e.k==='plat'&&e.type==='zeit'&&!e.gone); let s=e?(G==='zeit'?Math.round(e.x/1.4)+'_'+Math.round(e.fy/1.2):Math.round(e.x)+'_'+Math.round(e.fy)):''; if(G==='zeit'){ const z=zeitZiel(); s+=z?'|':''; } return s; };
 const key=()=>G==='zeit'||G==='bomb'?Math.floor(P.x/0.9)+','+Math.round(P.y)+(P.ground?'g':'')+gkey()+Z():Math.round(P.x*(G==='blink'||G==='bomb'?0.8:1.6))+','+(P.ground?'g'+Math.round(P.y):Math.round(P.y*1.6)+'v'+Math.round(P.vy/4)+(P.airJumps?'j':''))+','+Math.round(P.vx/5)+(P.gv<0?'^':'')+(P.gfl===0?'f':'')+(P.big?'B':'')+(P.ph||0)+(P.dn===0?'d':'')+(P.ds?'D':'')+(P.hk?'H'+P.hk.i:'')+(P.rk>1.2?'r':'')+(G==='size'||G==='bomb'?'t'+gkey():L.kpl||L.k2.nk?gkey()+Z():'')+(P.bo?'b'+Math.round(P.bo.x/2.5)+'_'+Math.round(P.bo.y/2.5)+(P.bo.st?'s':''):P.bn===0?'n':'')+(P.dg?'D'+Math.round(Math.atan2(P.dg.dy,P.dg.dx)*2):'')+(P.da>0?'a':'')+(P.gl?'G':'')+(L.k2.bm&&L.k2.bm.length?'m'+L.k2.bm.map(b=>Math.round((b.x-P.x)*0.5)+'_'+Math.round((b.y-P.y)*0.5)+'_'+Math.floor((k2K()-b.k)/12)).join('|'):P.bbc>0?'w':'')+(P.tn!=null?'t'+Math.ceil(P.tn/2):'')+(P.ch>0?'c'+Math.round(P.ch*5):'')+(P.ke!=null?'k'+Math.round(P.ke*4)+(P.kr||''):'')+(L.kst?'u'+Math.floor(L.k2.uhr%4/0.25)+(L.k2.fz>0?'F'+Math.round(L.k2.fz*2):P.fc>0?'c'+Math.round(P.fc):''):'');
 const got={}, cG=new Set(), nodes=new Map(), heap=[]; const push=n=>{ n.p=W===2?n.c+45*(n.dr||0):W?n.c*0.3+7*Math.abs(Fz.x-n.x):G==='zeit'?n.c*0.6+5*Math.abs(Fz.x-n.x):n.c; let i=heap.length; heap.push(n); while(i>0){ const p=(i-1)>>1; if(heap[p].p<=heap[i].p) break; [heap[p],heap[i]]=[heap[i],heap[p]]; i=p; } }, pop=()=>{ const r=heap[0], e=heap.pop(); if(heap.length){ heap[0]=e; let i=0; for(;;){ let a=2*i+1; if(a>=heap.length) break; if(a+1<heap.length&&heap[a+1].p<heap[a].p) a++; if(heap[a].p>=heap[i].p) break; [heap[a],heap[i]]=[heap[i],heap[a]]; i=a; } } return r; };
 for(let i=0;i<20;i++) step(); if(SCH) window.__schwach=SCH;
 const s0={k:key(),c:0,s:snap(),x:P.x,y:P.y,e:[],par:null,g:P.ground}; nodes.set(s0.k,s0); push(s0); let fin=null, cnt=0, maxX=0; const A=[]; for(const d of [1,0,-1]) for(const b of [0,1,2]) A.push([d,b]); if(G==='zeit'){ A.length=0; A.push([1,0],[-1,0],[0,2],[0,0]); for(const d of [1,-1]) for(const h of [99,14]) for(const j2 of [0,14,22,30]) for(const z of [0,10,18,24,32,44]) if(!z||z>j2) A.push([d,1,h,j2,z]); for(const d of [1,-1]) for(const z of [16,26,36]) A.push([d,0,99,0,z]); }
 if(G==='bomb'){ A.length=0; A.push([1,0],[-1,0],[0,0]); for(const d of [1,-1]) for(const h of [99,14]) for(const j2 of [0,14,22,30]) A.push([d,1,h,j2,0]); for(const d of [1,0,-1]) for(const [e,m] of [[0,0],[1,4],[-1,4],[1,9],[-1,9],[1,40],[-1,40]]) for(const j of [62,74,88]) for(const v of [0,22]) A.push([d,3,e,m,j,v]); }
 while(heap.length&&performance.now()-T0<LIM){ const n=pop(); if(n.done) continue; n.done=1; cnt++; if((W===1||W===true||G==='zeit')&&fin&&stars.every((q,i)=>got[i]||q[0]<LO||q[0]>HI)) break;
  for(const a of A){ rest(n.s); const [d,b]=a; keys.ArrowRight=d>0; keys.ArrowLeft=d<0; keys.Space=keys.ArrowUp=false; if(b===1) input.jumpEdge=true; input.gdHeld=b===2&&!!K2[G].halten; keys.Space=keys.ArrowUp=b===1&&(G==='dig'); if(b===2) input.fireEdge=true; let ok=true, hit=null, nn=G==='zeit'||G==='bomb'?b===3?210:a.length>2?130:12:6;
   for(let i=0;i<nn;i++){ P.inv=0; if(b===3){ const V=a[5]; if(i===0){ if(V) input.jumpEdge=true; else input.fireEdge=true; } if(V&&i===6) input.fireEdge=true; const q=i<a[3]?a[2]:i>50+(V?6:0)?d:0; keys.ArrowRight=q>0; keys.ArrowLeft=q<0; if(i===a[4]+(V?6:0)) input.jumpEdge=true; } else if(a.length>2&&i){ if(i===a[2]) keys.ArrowRight=keys.ArrowLeft=false; if(i===a[3]) input.jumpEdge=true; if(i===a[4]) input.fireEdge=true; if(P.rw){ keys.ArrowRight=keys.ArrowLeft=false; } } step(); input.jumpEdge=input.fireEdge=false; if(dead||P.y>L.H+1||P.x<LO||P.x>HI){ ok=false; break; } for(let j=0;j<stars.length;j++) if(Math.abs(P.x-stars[j][0])<0.8&&Math.abs(P.y-PH/2-stars[j][1])<0.9){ const c=n.c+i; (got[j]||(got[j]=[])).length<400&&got[j].push([c,n.k,a]); } for(let j=0;j<coins.length;j++) if(!cG.has(j)&&Math.abs(P.x-coins[j][0])<0.7&&Math.abs(P.y-PH/2-coins[j][1])<0.8) cG.add(j); if(!hit&&!(P.gv<0)&&P.ground&&Math.abs(P.x-Fz.x)<1.2&&Math.abs(P.y-Fz.y)<0.6) hit=i+1; if(P.rw&&i===nn-1&&nn<200) nn++; if(a.length>2&&i>4&&P.ground&&!P.rw&&i>=(b===3?60:a[4])) nn=i+1; }
   if(!ok) continue; if(P.x>maxX) maxX=P.x; if(hit){ const c=n.c+hit; n.f=hit; if(!fin||(W===2?c+45*(n.dr||0)<fin.c+45*(fin.n.dr||0):c<fin.c)) fin={c,n,a}; continue; } const k=key(), c=n.c+nn; if(k===n.k&&!(a[0]===0&&a[1]===0)) continue; n.e.push(k); if(nodes.has(k)) continue; const q={k,c,dr:(n.dr||0)+(b===2?1:0),s:snap(),x:P.x,y:P.y,e:[],par:n,a,g:P.ground}; nodes.set(k,q); push(q); } if(n!==s0) n.s2=1, n.s=null; }
 const rev=new Map(), R=new Set(), Q=[]; for(const n of nodes.values()){ for(const k of n.e){ let r=rev.get(k); if(!r) rev.set(k,r=[]); r.push(n.k); } if(n.f!=null){ R.add(n.k); Q.push(n.k); } } while(Q.length){ const k=Q.pop(); for(const p of rev.get(k)||[]) if(!R.has(p)){ R.add(p); Q.push(p); } }
 const weg=n=>{ const o=[]; while(n&&n.par){ o.push(n.a); n=n.par; } return o.reverse(); }, ort=n=>{ const o=[]; while(n){ o.push([+n.x.toFixed(1),+(n.y-off).toFixed(1),n.a?n.a[1]:0]); n=n.par; } return o.reverse(); };
 const out={id,seg:SEG,sek:Math.round((performance.now()-T0)/1000),n:nodes.size,offen:heap.length,maxX:+maxX.toFixed(1),ziel:fin?+(fin.c/60).toFixed(1):null}; if(fin){ out.weg=weg(fin.n).concat([fin.a]); out.ort=ort(fin.n); out.geraet=out.weg.filter(a=>a[1]===2).length; }
 out.sterne=stars.map((s,i)=>{ if(s[0]<LO||s[0]>HI) return null; const g=(got[i]||[]).filter(q=>G==='zeit'||W&&W!==2||R.has(q[1])), a=got[i]; return [Math.floor(s[0]),Math.floor(s[1]-off),a?+(a[0][0]/60).toFixed(1):null,g.length?'ok':a?(heap.length?'?':'kein Rückweg'):'nie']; }); out.sternwege={}; stars.forEach((s,i)=>{ const g=(got[i]||[]).find(q=>R.has(q[1])); if(g){ const n=nodes.get(g[1]); out.sternwege[i]=weg(n).concat([g[2]]); } });
 out.muenzen=coins.filter((c,i)=>!cG.has(i)&&c[0]>PT0[SEG].x&&c[0]<Fz.x).map(c=>[Math.floor(c[0]),Math.floor(c[1]-off)]); const st=new Map(); if(fin&&!heap.length) for(const n of nodes.values()) if(n.g&&!R.has(n.k)&&n.done){ const k=Math.floor(n.x/3)*3+','+Math.round(n.y-off); st.set(k,(st.get(k)||0)+1); } out.fallen=[...st].sort((a,b)=>b[1]-a[1]).slice(0,10); if(!fin){ const far=[...nodes.values()].filter(n=>n.g).sort((a,b)=>b.x-a.x).slice(0,1); out.weiteste=far.map(n=>ort(n).slice(-6)); } return out; }"""
async def main():
    a=sys.argv[1:]; lim=90; sch=0; w="--gierig" in a
    if w: a.remove("--gierig")
    if "--sparsam" in a: a.remove("--sparsam"); w=2
    if "--lim" in a: i=a.index("--lim"); lim=float(a[i+1]); del a[i:i+2]
    seg=None
    if "--seg" in a: i=a.index("--seg"); seg=int(a[i+1]); del a[i:i+2]
    if "--schwach" in a: i=a.index("--schwach"); sch=float(a[i+1]); del a[i:i+2]
    bauen()
    if sch:
        s=open(SEITE).read(); assert s.count("V_JUMP = 2*JUMP_H/APEX_T;")==1; open(SEITE,"w").write(s.replace("V_JUMP = 2*JUMP_H/APEX_T;",f"V_JUMP = {sch}*2*JUMP_H/APEX_T;"))
    async with Lauf(640,300) as L:
        p=await L.seite(); alle=await p.evaluate("()=>K2L.map(l=>l.id)"); await p.close(); ids=[i for i in alle if not a or "alle" in a or i in a or i.split("-")[1] in a]
        sem=asyncio.Semaphore(int(os.environ.get("K2N","2")))
        async def ein(i):
            async with sem:
                R=[]
                for g in range(9):
                    if seg is not None and g!=seg: continue
                    p=await L.seite()
                    try: r=await p.evaluate(JS,[i,lim*1000,sch,w,g])
                    except Exception as e: print(i,"FEHLER",str(e)[:600]); await p.close(); return
                    await p.close()
                    if not r: break
                    R.append(r)
                if seg is None: json.dump(R,open(f"/tmp/k2_{i}{'_s' if sch else ''}.json","w"))
                n=len(R[0]["sterne"]); st=[]
                for k in range(n):
                    a=[r["sterne"][k] for r in R if r["sterne"][k]]; b=[q for q in a if q[3]=="ok"] or [q for q in a if q[2]] or a; st.append(b[0] if b else None)
                print(i,"OK " if all(r["ziel"] for r in R) and all(q and q[3]=="ok" for q in st) else "!! ","Abschnitte",[(r["ziel"],r.get("geraet"),r["sek"],r["offen"]) for r in R],"Sterne",st,"Münzen fehlen",sum([r["muenzen"] for r in R],[]),"Fallen",[(r["seg"],r["fallen"][:5]) for r in R if r["fallen"]],flush=True)
                for r in R:
                    if not r["ziel"]: print("    hängt in",r["seg"],"weit",r["maxX"],r["weiteste"],flush=True)
        await asyncio.gather(*[ein(i) for i in ids])
        if L.fehler: print("FEHLER",L.fehler[:4])
if __name__=="__main__": asyncio.run(main())
