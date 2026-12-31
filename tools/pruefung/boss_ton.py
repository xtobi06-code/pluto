"""Wie laut klingt jeder Boss am Handy-Lautsprecher? python3 boss_ton.py 1-F 2-F:1 …  (:1 = mit wenig Leben). Je Zustand: Dauer / lauteste 50 ms / Anteil hörbar. Zum Vergleich: Münze 14."""
import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bosskampf as BK, json
from gemeinsam import *
JS=r"""async ([id,sek,hp])=>{ let T=0; const P0=performance.now(); performance.now=()=>P0+T*1000; muted=false; const A=new OfflineAudioContext(1,24000*(sek+3),24000); Object.defineProperty(A,'currentTime',{configurable:true,get:()=>T+0.05}); AC=A; audioInit=()=>{}; if(typeof recLade==='function') await recLade();
 const h1=A.createBiquadFilter(), h2=A.createBiquadFilter(), D=A.destination; for(const h of [h1,h2]){ h.type='highpass'; h.frequency.value=400; h.Q.value=0.6; } h1.connect(h2).connect(D); Object.defineProperty(A,'destination',{configurable:true,get:()=>h1});
 startLevel(decodeLevel(LEVELS[LV_BY_ID[id]]),{idx:LV_BY_ID[id]}); state='play'; P.wait=false; banner=0; fortGo(false); const b=L.boss, w=+id.split('-')[0], m={}, S=[]; if(hp) b.hp=hp; let tot=0; const h0=hurt; hurt=()=>{};
 const boden=x=>{ for(let y=Math.max(2,Math.round(b.sy??b.y)-9);y<L.H;y++) if((solidAt(x,y)||tch(x,y)==='-')&&!solidAt(x,y-1)&&!solidAt(x,y-2)&&tch(x,y-1)!=='L') return y; return null; }; const nimm=()=>{ const c=b.x; for(let d=3;d<16;d+=0.5) for(const s of [1,-1]){ const x=Math.floor(c+s*d); if(x<(L.fort?L.fort.h0+2:2)||x>(L.fort?L.fort.h1-3:L.W-3)) continue; const y=boden(x); if(y!=null&&tch(x,y)!=='L'){ P.x=P.ox=x+0.5; P.y=P.oy=y; P.vy=0; return; } } }; let ruhe=0;
 for(let i=0;i<sek*60;i++){ T=i/60; if(i===70||P.dead){ P.dead=false; P.hidden=false; nimm(); } if(!(P.x===P.x)) nimm(); if(!b.alive||L.bossDead) break; P.inv=1; L.lives=9; if(i%3===0){ let r={d:0}; if(!b.seen) r.d=Math.sign(b.x-P.x); else if(TAKT[w]&&w!==5) r=TAKT[w](b,m)||r; else if(w===3||w===5||w===7){ if(i%240===0) nimm(); } else { const d=P.x-b.x; r.d=Math.abs(d)<5?(d<0?-1:1):Math.abs(d)>9?-Math.sign(d):0; if(P.x<(b.ax0||0)+1.5) r.d=1; if(P.x>(b.ax1||1e9)-1.5) r.d=-1; } input.left=r.d<0; input.right=r.d>0; if(r.j) input.jumpEdge=true; input.jumpHeld=!!(r.j||r.h); if(r.f) input.fireEdge=true; } step(); if(i%3===0) S.push(b.st); }
 hurt=h0; const B=(await A.startRendering()).getChannelData(0), o={}; S.forEach((s,k)=>{ let q=0; for(let j=k*1200;j<k*1200+1200;j++) q+=B[j]*B[j]; const v=Math.sqrt(q/1200)*1000, z=o[s]||(o[s]={n:0,max:0,l:0,a:0}); z.n++; z.max=Math.max(z.max,v); if(v>1.5) z.l++; }); const r={}; for(const s in o) r[s]=[+(o[s].n/20).toFixed(1),+o[s].max.toFixed(1),Math.round(100*o[s].l/o[s].n)]; return {id,ende:[b.alive,+b.hp],r}; }"""
async def main():
    bauen()
    async with Lauf(844,390) as L:
        for id in sys.argv[1:]:
            i,_,hp=id.partition(':'); g=await L.seite(vor=False); await g.evaluate("()=>{ DEV=true; window.requestAnimationFrame=()=>0; }"); await g.evaluate(BK.KOPF)
            try: r=await g.evaluate(JS,[i,45,float(hp) if hp else 0]); print(id,r['ende'],' '.join(f"{k}:{v[0]}s/{v[1]}/{v[2]}%" for k,v in r['r'].items()),flush=True)
            except Exception as e: print(id,str(e)[:200])
            await g.close()
        print(L.fehler[:3])
asyncio.run(main())
