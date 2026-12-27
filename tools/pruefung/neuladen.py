"""Seite mitten im Spiel neu geladen (Safari räumt Tabs auf): kommt jeder zurück, auch der Gastgeber? Danach wechselt der Raum nacheinander die Modi. python3 neuladen.py   (Server lokal nötig)"""
import time
from gemeinsam import *
from chaos_teile import *
async def main():
    bauen()
    async with Lauf(844,390) as L:
        G,code=await abend(L,"mix"); ns=list(G)
        for i in range(5):
            await asyncio.sleep(5); n=ns[i%3]; g=G[n]; h=(await g.evaluate(STAND))["h"]; await g.reload(); t=time.time(); ok=None; await g.wait_for_timeout(300)
            await g.evaluate(VOR.replace("window.requestAnimationFrame=()=>0;","")); await g.evaluate(SPIELER)
            while time.time()-t<25:
                s=dict(zip(ns,await asyncio.gather(*[q.evaluate(STAND) for q in G.values()]))); a=s[n]; o=s[ns[(i+1)%3]]
                if a["raum"] and a.get("s") and a.get("s")==o.get("s") and a.get("cs")==a.get("s"): ok=round(time.time()-t,1); break
                await asyncio.sleep(0.3)
            print("Neu geladen:",n+("*" if h else ""),"zurück nach",ok,"" if ok else str(a)[:300]+" | "+str(o)[:300],flush=True)
        for m in ("lab","board","show","chase","mix"):
            st=dict(zip(ns,await asyncio.gather(*[q.evaluate(STAND) for q in G.values()]))); w=[n for n in ns if st[n]["h"]]; 
            if len(w)!=1: print("Gastgeber?",w); break
            await G[w[0]].evaluate("()=>mpHostSet({ph:'lobby',back:1,pa:null,sr:null,bd:null,res:null})"); await asyncio.sleep(2.5); a=[(n,s["st"],s["v"],s["raum"]) for n,s in zip(ns,await asyncio.gather(*[q.evaluate(STAND) for q in G.values()]))]
            await G[w[0]].evaluate("([m])=>{ if(BIG[m]){ srOpen(m); } else { showParty(); PT.mode=m; PT.board=1; } ptPlay(); }",[m]); await asyncio.sleep(7); b=[(n,s["st"],s.get("g") or s.get("bd")) for n,s in zip(ns,await asyncio.gather(*[q.evaluate(STAND) for q in G.values()]))]; print("Wechsel nach",m,a,"->",b,flush=True)
        print("Fehler",list(dict.fromkeys(L.fehler))[:5])
asyncio.run(main())
