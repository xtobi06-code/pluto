"""Wie teuer ist ein Bild? python3 bildzeit.py [Drosselung, 4]  Misst reine Rechenzeit fürs Zeichnen (Mitte, 95 %, größtes) in jedem Minispiel und jedem Level, in iPhone-Auflösung."""
from gemeinsam import *
MESS="""(n)=>{ const l=[]; for(let i=0;i<n;i++){ fr(); if(typeof spielIch==='function'&&PT.cur&&state==='play') try{ spielIch(2); }catch(e){} const t=performance.now(); frameIn(last+16.7); cx.getImageData(0,0,1,1); l.push(performance.now()-t); } l.sort((a,b)=>a-b); return [l[n>>1],l[Math.floor(n*0.95)],l[n-1]].map(q=>+q.toFixed(1)); }"""
async def main():
    bauen(); k=float(sys.argv[1]) if len(sys.argv)>1 else 4; o=[]
    async with Lauf(844,390) as L:
        ctx=await L.b.new_context(viewport={"width":844,"height":390},device_scale_factor=2); pg=await ctx.new_page(); await pg.goto("file://"+SEITE); await pg.wait_for_timeout(900); await pg.evaluate(VOR); c=await ctx.new_cdp_session(pg); await c.send("Emulation.setCPUThrottlingRate",{"rate":k})
        for id in await pg.evaluate("PT_GAMES.map(g=>g.id)"):
            await pg.evaluate("i=>{ go(i,[2,2,2],null,4711); for(let k=0;k<400;k++){ fr(); } }",id); o.append((id,await pg.evaluate(MESS,60)))
        for id in await pg.evaluate("LEVELS.map(l=>l.id)"):
            await pg.evaluate("""i=>{ PT.cur=null; MP.cfg=null; MP.inGame=false; startLevel(decodeLevel(LEVELS[LV_BY_ID[i]]),{idx:LV_BY_ID[i]}); state='play'; banner=0; P.wait=false; hurt=()=>{}; die=()=>{}; P.x=P.ox=L.W*0.45; P.y=P.oy=5; for(let k=0;k<50;k++) fr(); }""",id); o.append((id,await pg.evaluate(MESS,40)))
    o.sort(key=lambda z:-z[1][1]); print("teuerste (Mitte, 95 %, größtes in ms):"); [print("  ",i.ljust(9),v) for i,v in o[:16]]; m=sorted(v[0] for i,v in o); print("Mitte über alles",m[len(m)//2],"ms")
asyncio.run(main())
