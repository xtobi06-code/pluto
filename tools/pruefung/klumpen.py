"""Stehen die Roboter übereinander? python3 klumpen.py [Spiele|alle] [Stufe]  Anteil der Zeit, in der zwei bzw. drei Figuren fast am selben Fleck sind, und wie lange einer im Schnitt reglos steht."""
from gemeinsam import *
async def main():
    bauen(); a=sys.argv[1:]; v=int(a[1]) if len(a)>1 else 2
    async with Lauf() as L:
        pg=await L.seite(); ids=await pg.evaluate("PT_GAMES.filter(g=>!g.nb&&!['clock','pump','count','quick','stack','brake','beat','flap','odd','cups'].includes(g.id)).map(g=>g.id)") if not a or a[0]=="alle" else a[0].split(",")
        for id in ids:
            r=await pg.evaluate("""([id,v])=>{ let n=0,z=0,d=0,st=0,sn=0; for(const sd of [4711,4712,4713,4714]){ PT.bl=[v,v,v,v].map(q=>ptNewBot(q)); PT.free=null; PT.mode='mix'; ptSoloStart(); const pa=ptNext(0,3,{},sd); pa.g=PT_GAMES.findIndex(q=>q.id===id); pa.ps=['bot0','bot1','bot2','bot3']; pa.t0=ptClock()+200; mpHostSet({pa}); let q=0; while(!MP.cfg.pa.res&&q++<5000){ fr(); if(PT.T>1.5&&q%6===0){ const l=[0,1,2,3].map(i=>MP.remotes.get('bot'+i).bot).filter(b=>b.out==null&&b.done==null&&!(b.re>0)); if(l.length<2) continue; n++; let m=0; for(const b of l) m=Math.max(m,l.filter(c=>Math.abs(c.x-b.x)<0.45&&Math.abs(c.y-b.y)<0.6).length); if(m>1) z++; if(m>2) d++; for(const b of l){ sn++; if(b.ground&&Math.abs(b.vx)<0.2) st++; } } } } return [z/n,d/n,st/sn].map(q=>Math.round(100*q)); }""",[id,v]); print(id.ljust(8),"zwei am selben Fleck",r[0],"% | drei",r[1],"% | reglos",r[2],"%",flush=True)
asyncio.run(main())
