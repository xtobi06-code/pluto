"""Kommen Roboter jeder Stufe voran? python3 haenger.py [Spiele|alle] [Karten]
Meldet Stellen, an denen ein Roboter lange im selben kleinen Bereich hin und her springt, obwohl er weiter müsste (Wettläufe: kein Fortschritt über 4 s)."""
from gemeinsam import *
async def main():
    bauen(); a=sys.argv[1:]; n=int(a[1]) if len(a)>1 else 10; ges=0
    async with Lauf() as L:
        pg=await L.seite(); ids=["lava","dash"] if not a or a[0]=="alle" else a[0].split(",")
        for id in ids:
            for v in (1,2,3):
                z=[]
                for k in range(n):
                    z+=await pg.evaluate("""([id,v,sd])=>{ PT.bl=[v,v,v].map(q=>ptNewBot(q)); PT.free=null; PT.mode='mix'; ptSoloStart(); const pa=ptNext(0,3,{},sd); pa.g=PT_GAMES.findIndex(q=>q.id===id); pa.ps=['bot0','bot1','bot2']; pa.t0=ptClock()+200; mpHostSet({pa}); const best={}, seit={}, o=[]; let q=0; while(!MP.cfg.pa.res&&q++<4200){ fr(); if(PT.T<0.5) continue; for(let i=0;i<3;i++){ const b=MP.remotes.get('bot'+i).bot; if(b.out!=null||b.done!=null) continue; const w=id==='lava'?-b.y:b.x; if(best[i]==null||w>best[i]+0.5){ best[i]=w; seit[i]=PT.T; } else if(PT.T-seit[i]>4){ o.push([sd,Math.round(PT.T),Math.round(b.x*10)/10,Math.round(b.y*10)/10]); seit[i]=PT.T+99; } } } return o; }""",[id,v,300+k*17])
                ges+=len(z); print(id.ljust(6),["Easy","Normal","Hard","Master"][v],"Hänger",len(z),"in",3*n,"Läufen",z[:6],flush=True)
asyncio.run(main())
