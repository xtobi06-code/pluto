"""Eiswelten: Diamanten treffen nur, wo sie angekündigt sind, hinterlassen keine Blöcke, und kein Bodengegner zittert in einer Wand (alle Level)."""
from gemeinsam import *
async def main():
    bauen()
    async with Lauf() as L:
        g=await L.seite()
        r=await g.evaluate("""()=>{ DEV=false; const o={treffer:0,warn:[],bloecke:0,zittern:[],fest:[]}; for(let i=0;i<LEVELS.length;i++){ const id=LEVELS[i].id; startLevel(decodeLevel(LEVELS[i]),{idx:i}); P.wait=false; const mons=ents.filter(e=>e.k==="enemy"&&e.type!=="boss"&&e.vx!==undefined); const seen=new Map();
          for(const m of mons.filter(e=>["glorp","spiky","hopper","crab","mole","ram","toad"].includes(e.type))) seen.set(m,{d:m.dir,n:0,w:0});
          const rains=ents.filter(e=>e.k==="diarain"); for(let k=0;k<900;k++){ P.inv=99; P.dead=false; P.vy=0; const m=mons[(k/60|0)%Math.max(1,mons.length)]; P.x=P.ox=m?m.x+4:5; P.y=P.oy=3; cam.x=P.x-9; fr(); for(const [e,q] of seen){ if(e.dir!==q.d){ q.n++; q.d=e.dir; } if(k%60===59){ q.w=Math.max(q.w,q.n); q.n=0; } if(e.alive&&!e.gone&&k===899&&overlapSolid(e.x,e.y-0.05,e.w*0.6,e.h*0.5)) o.fest.push(id+" "+e.type+" "+e.x.toFixed(1)); } if(rains.length&&k%30===0){ let y=0; for(const c of L.grid) if(c===89) y++; o.bloecke+=y; } }
          for(const [e,q] of seen) if(q.w>7) o.zittern.push(id+" "+e.type+" "+e.x.toFixed(1)+" "+q.w); }
          /* stehen, wo es angekündigt ist, trifft; daneben nicht */ const i=LEVELS.findIndex(l=>l.id==="7-2"); startLevel(decodeLevel(LEVELS[i]),{idx:i}); P.wait=false; const e=ents.filter(e=>e.k==="diarain")[0]; ents=ents.filter(q=>q===e); let h=0; const p=hurt; hurt=()=>{ h++; }; for(const off of [0,1]){ h=0; for(let k=0;k<1200;k++){ const q=drNow(e); if(q.u<0.05||P.x!==P.x){ P.x=P.ox=q.x+off; P.y=P.oy=q.g; } P.vx=0; P.inv=0; fr(); } o.warn.push([off,h]); } hurt=p; return o; }""")
        print("Blöcke nach Einschlag",r["bloecke"]); print("Treffer im Kreis / daneben (20 s)",r["warn"]); print("Zittern",len(r["zittern"]),r["zittern"][:12]); print("in der Wand",r["fest"][:10]); print(L.fehler[:3])
asyncio.run(main())
