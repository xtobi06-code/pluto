"""Wie oft gewinnt eine Stufe gegen drei der nächstschwächeren? python3 siegquote.py bump,paint [Läufe] [zusätzliches JavaScript]
25 % hieße gleich stark. Gleichstand an der Spitze zählt anteilig."""
from gemeinsam import *
LAUF="""([id,n,off,stf])=>{ const o=[]; for(const v of stf){ let w=0; for(let k=0;k<n;k++){ const z=k%4, lv=[0,1,2,3].map(i=>i===z?v:Math.max(0,v-1)); PT.bl=lv.map(q=>ptNewBot(q)); PT.free=null; PT.mode='mix'; ptSoloStart(); const pa=ptNext(0,3,{},900+off+k*37); pa.g=PT_GAMES.findIndex(q=>q.id===id); pa.ps=['bot0','bot1','bot2','bot3']; pa.t0=ptClock()+200; mpHostSet({pa}); let q=0; while(!MP.cfg.pa.res&&q++<9000) fr(); const l=(MP.cfg.pa.res||[]).filter(r=>r[1]===0).map(r=>r[0]); if(l.includes('bot'+z)) w+=1/l.length; } o.push(Math.round(100*w/n)); } return o; }"""
STF=[int(q) for q in os.environ.get("STUFEN","1,2,3").split(",")]
async def main():
    bauen(); n=int(sys.argv[2]) if len(sys.argv)>2 else 24; js=sys.argv[3] if len(sys.argv)>3 else ""
    async with Lauf() as L:
        async def teile(pg,id,n,off): # in kleinen Stücken: ein sehr langer Lauf am Stück gibt keinen Speicher frei
            w=[0]*len(STF); d=0
            while d<n:
                m=min(12,n-d); r=[(await pg.evaluate(LAUF,[id,m,off+d*37,[v]]))[0] for v in STF]; await pg.wait_for_timeout(200); w=[x+y*m for x,y in zip(w,r)]; d+=m
            return [x/n for x in w]
        async def eins(id):
            a=[]
            for off in (0,5000):
                pg=await L.seite(); 
                if js: await pg.evaluate("j=>{ (0,eval)(j); }",js)
                a.append(teile(pg,id,n//2,off))
            r=await asyncio.gather(*a); print(id.ljust(8),"/".join(["Easy","Normal","Hard","Master"][q] for q in STF),"gewinnt gegen drei Schwächere:"," / ".join(f"{round((x+y)/2)} %" for x,y in zip(*r)),flush=True)
        for id in sys.argv[1].split(","): await eins(id)
        print(L.fehler[:3])
if __name__=="__main__": asyncio.run(main())
