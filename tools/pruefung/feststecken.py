"""Scheitert ein Roboter immer wieder an derselben Stelle? python3 feststecken.py [Läufe je Stufe]
Spielt Rocket Dash auf vielen zufälligen Strecken und zählt, wie oft jeder Roboter an derselben Stelle nacheinander stirbt. Mehr als viermal gilt als Schleife."""
from gemeinsam import *
async def main():
    n=int(sys.argv[1]) if len(sys.argv)>1 else 12; bauen()
    async with Lauf() as L:
        pg=await L.seite()
        for v in range(4):
            r=await pg.evaluate("""([v,n])=>{ const o={max:0,schleifen:0,fertig:0,bots:0,zeit:[],tot:0,wo:[]}; for(let s=0;s<n;s++){ go('dash',[v,v,v],null,1000+s*977+v*31); const l=new Map(); for(let i=0;i<60*64&&!(MP.cfg.pa&&MP.cfg.pa.res);i++){ fr(); for(const q of MP.remotes.values()){ const b=q.bot; if(!b) continue; const k=l.get(q.peer)||{n:0,x:-9,c:0}; l.set(q.peer,k); if((b.dn||0)>k.n){ k.n=b.dn; o.tot++; if(Math.abs(b.dx-k.x)<2){ k.c++; } else k.c=1; k.x=b.dx; k.m=Math.max(k.m||0,k.c); } } } for(const q of MP.remotes.values()){ const b=q.bot, k=l.get(q.peer); o.bots++; if(b.done!=null){ o.fertig++; o.zeit.push(b.done); } if((k.m||0)>4){ o.schleifen++; o.wo.push([1000+s*977+v*31,Math.round(k.x),k.m]); } o.max=Math.max(o.max,k.m||0); b.dn=0; } } o.zeit.sort((a,b)=>a-b); o.zeit=o.zeit.length?o.zeit[o.zeit.length>>1].toFixed(1):null; return o; }""",[v,n])
            print("Stufe",v,"| Roboter",r["bots"],"| im Ziel",r["fertig"],"| Zeit Mitte",r["zeit"],"s | Stürze",r["tot"],"| höchstens nacheinander an einer Stelle",r["max"],"| Schleifen",r["schleifen"],r["wo"][:5])
        print("Fehler",L.fehler[:3])
if __name__=="__main__": asyncio.run(main())
