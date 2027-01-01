"""Was bleibt im Level dauerhaft verändert, wenn einer vorbeigekommen ist? python3 verbraucht.py [ids oder Welten]
Zufallsspiel an allen Stellen, danach 45 s Ruhe weit weg: Felder, Platten und Geräte, die dann nicht wieder wie am Anfang sind, könnten dem Zweiten fehlen."""
import json
from gemeinsam import *
T=r"""id=>{ let s=id.length*977; for(const c of id) s=(s*31+c.charCodeAt(0))>>>0; const rnd=()=>{ s=(s+0x6D2B79F5)|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
 loadLevel(LV_BY_ID[id]); state='play'; banner=0; P.wait=false; for(let i=0;i<5;i++) step(); const G0=L.grid.slice(), ob=e=>e.k==='plat'||e.m3, E0=ents.filter(ob).map(e=>[e,e.sx??e.x,e.y,e.type||e.k]); hurt=()=>{}; const orte=ents.filter(e=>ob(e)&&e.x>0||['coin','star','check'].includes(e.k)).map(e=>[e.x+(e.w||0)/2,e.y]); const d0=die; die=()=>{}; let dir=1;
 for(let n=0;n<150/TICK&&state==='play';n++){ if(n%170===0){ const o=orte[Math.floor(rnd()*orte.length)]; for(const q of ['vine','bub','baN','pgn','pte']) if(P[q]) P[q]=0; P.x=P.ox=clamp(o[0],1,L.W-9); P.y=P.oy=o[1]-0.1; P.vx=P.vy=0; P.plat=null; } if(n%24===0){ const r=rnd(); dir=r<0.2?-dir:r<0.4?0:dir||1; keys.ArrowRight=dir>0; keys.ArrowLeft=dir<0; } if(n%11===0){ if(rnd()<0.16){ input.jumpEdge=true; keys.Space=true; } else keys.Space=false; if(rnd()<0.08) input.fireEdge=true; } if(P.y>L.H+3) P.y=2; P.inv=2; if(ents.some(e=>e.k==='rocket'&&Math.abs(e.x-P.x)<3)) P.x-=8; step(); if(P.win) return 'Ziel'; }
 for(const k in keys) keys[k]=false; const st=L.start; for(let n=0;n<45/TICK;n++){ P.x=P.ox=st.x; P.y=P.oy=st.y; P.vx=P.vy=0; P.plat=null; for(const q of ['vine','bub','baN','pgn','pte']) if(P[q]) P[q]=0; P.dead=false; step(); }
 const f={}; for(let i=0;i<G0.length;i++) if(G0[i]!==L.grid[i]){ const q=String.fromCharCode(G0[i])+'>'+String.fromCharCode(L.grid[i]); (f[q]=f[q]||[]).push([i%L.W,Math.floor(i/L.W)]); } const g={}; const da=new Set(ents); for(const [e,x,y,t] of E0) if(!da.has(e)||e.gone) (g[t+' weg']=g[t+' weg']||[]).push([Math.round(x),Math.round(y)]); const o=[]; for(const q in f) if(!/^[?KNPU]>E/.test(q)) o.push([q,f[q].length,f[q].slice(0,4)]); for(const q in g) o.push([q,g[q].length,g[q].slice(0,4)]); return o; }"""
async def main():
    bauen(); wahl=sys.argv[1:]
    async with Lauf(640,300) as L:
        g=await L.seite(); ids=[i for i in await g.evaluate("()=>Object.keys(LV_BY_ID)") if i[0].isdigit() and (not wahl or i in wahl or i.split("-")[0] in wahl)]
        for id in ids:
            try: r=await asyncio.wait_for(g.evaluate(T,id),60)
            except Exception as e: r=str(e)[:200]
            await g.close(); g=await L.seite()
            if r: print(id,json.dumps(r,ensure_ascii=False)[:420],flush=True)
        print("Fehler",L.fehler[:3])
asyncio.run(main())
