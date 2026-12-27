"""Wie lange dauert es, bis jemand nach dem Verlassen wieder mitspielt? python3 wiederkommen.py mix|board|lab|show|chase [Anzahl]
Braucht den Server lokal. Drei Geräte, abwechselnd geht jemand (auch der Gastgeber) und kommt nach kurzer Zeit wieder; gemessen wird die Zeit bis zur gemeinsamen Runde."""
import http.server, threading, functools, time, random
from gemeinsam import *
from leitung import netz
import chaos_teile as T
async def main():
    m=sys.argv[1]; N=int(sys.argv[2]) if len(sys.argv)>2 else 8; rz=random.Random(int(sys.argv[3]) if len(sys.argv)>3 else 3); bauen()
    async with Lauf(844,390) as L:
        G,code=await T.abend(L,m); ns=list(G)
        for i in range(N):
            await asyncio.sleep(rz.uniform(2,9)); n=ns[i%3]; g=G[n]; d=rz.choice([0.3,1.5,4,8]); st=await g.evaluate(T.STAND)
            await g.evaluate("([c,d])=>{ mpLeaveRoom(); setTimeout(()=>mpEnterRoom(c,false),d*1000); }",[code,d]); await asyncio.sleep(d); t=time.time(); ok=None
            while time.time()-t<40:
                s=dict(zip(ns,await asyncio.gather(*[q.evaluate(T.STAND) for q in G.values()]))); a=s[n]; o=s[ns[(i+1)%3]]
                if a["raum"] and a.get("s")==o.get("s") and (a["st"]==o["st"]) and (a.get("cs")==a.get("s") or a.get("bd")): ok=round(time.time()-t,1); break
                await asyncio.sleep(0.3)
            print(n+("*" if st["h"] else ""),"weg",d,"s  zurück nach",ok,"" if ok is not None and ok<8 else str(a)[:300]+" | "+str(o)[:300],flush=True)
            if any(q["v"]=="podium" for q in s.values()): break
        print("Fehler",list(dict.fromkeys(L.fehler))[:5])
asyncio.run(main())
