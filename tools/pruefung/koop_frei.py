"""Sind alle Level und Festungen zu zweit startbar? python3 koop_frei.py [Bilddatei]
Startet jede Festung über den echten Weg (Karte, Go!) ohne irgendeine Freigabe von Hand; dazu die Meldung auf der Karte."""
from koop import *
VOLL="()=>{ for(const l of LEVELS) save.levels[l.id]={stars:[false,false,false],done:true,bestTime:60,bestCoins:0}; mpSendPresence(true); }"
async def main():
    bauen(); bild=sys.argv[1] if len(sys.argv)>1 else None
    async with Lauf(844,390) as L:
        A,B,code=await zwei(L); G=(A,B)
        for g in G: await g.evaluate(VOLL)
        await A.wait_for_timeout(1500)
        zu=await A.evaluate("()=>WORLDS.flatMap((w,i)=>[0,1,2,3,4,5,6].filter(k=>!coOpen(i,k)).map(k=>w.ids[k]))")
        print("0 gesperrt:",zu,"| Welten",await A.evaluate("()=>WORLDS.length"),flush=True)
        n=await A.evaluate("()=>WORLDS.length"); schlecht=[]
        if bild:
            for g in G: await g.evaluate("()=>{ MAP.w=14; MAP.cur=MAP.sel=6; MAP.travel=null; MAP.reveal=null; if(M3){ M3.camF=M3.camTarget=6; } }")
            await A.wait_for_timeout(2500); await A.screenshot(path=bild)
        for w in range(n):
            await A.evaluate("w=>{ MAP.w=w; MAP.cur=MAP.sel=6; MAP.travel=null; MAP.reveal=null; coStart(); }",w); ok=False
            for _ in range(80):
                await A.wait_for_timeout(100)
                r=[await g.evaluate("w=>coOn()&&CO.on&&CO.k>5&&MP.cfg.co.id===WORLDS[w].ids[6]",w) for g in G]
                if all(r): ok=True; break
            if not ok: schlecht.append(w+1)
        print("1 Festungen gestartet:",n-len(schlecht),"von",n,"nicht:",schlecht,"Fehler",L.fehler[:3])
asyncio.run(main())
