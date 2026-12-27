"""Sieht man, was man sehen muss? python3 sicht.py [Spiele|alle] [Breite] [Höhe]
Misst je Minispiel, wie oft andere aktive Figuren ganz oder halb außerhalb des Bildes sind und ob Figuren unter den Knöpfen verschwinden. Einmal als einer der Vielen, bei „einer gegen alle“ auch als der eine."""
from gemeinsam import *
async def main():
    bauen(); a=sys.argv[1:]; w=int(a[1]) if len(a)>1 else 844; h=int(a[2]) if len(a)>2 else 390
    async with Lauf(w,h) as L:
        pg=await L.seite(); alle=await pg.evaluate("PT_GAMES.map(g=>g.id)"); ids=alle if not a or a[0]=="alle" else a[0].split(",")
        for id in ids:
            r=await pg.evaluate("""id=>{ const o={}; for(const sd of [4711,4712,4713]){ go(id,[2,2,2],null,sd); let i=0; while(!MP.cfg.pa.res&&i++<4200){ spielIch(2); fr(); if(PT.T>1.5&&i%6===0&&!P.dead){ const rolle=PT.cur.G.one?(typeof ptIsB==='function'&&ptIsB(ptMe())?'einer':'viele'):'alle', q=o[rolle]||(o[rolle]=[0,0,0,0]); for(const z of ptOthers('')){ if(z.id===ptMe()) continue; const x=z.x-cam.x, y=z.y-cam.y; q[0]++; if(x<-0.4||x>VIEW_W+0.4||y<0.1||y-PH>VIEW_H) q[1]++; else if(y>VIEW_H+0.15||y-PH<-0.3) q[2]++; } const y=P.y-cam.y, x=P.x-cam.x; if(y>VIEW_H+0.1||y-PH<-0.2||x<0||x>VIEW_W) q[3]++; } } } return Object.entries(o).map(([k,q])=>k+': andere weg '+Math.round(100*q[1]/Math.max(1,q[0]))+' %, halb '+Math.round(100*q[2]/Math.max(1,q[0]))+' %, ich '+q[3]); }""",id); print(id.ljust(8)," | ".join(r),flush=True)
        print(L.fehler[:3])
asyncio.run(main())
