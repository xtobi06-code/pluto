"""Alle vier Stufen gegeneinander: python3 stufen.py dash,coins [Läufe] [JS]  Zeigt je Stufe Mittelwerte: Rang, Ergebnis, Tode und Spanne."""
from gemeinsam import *
JS="""([id,n,off])=>{ const o=[0,1,2,3].map(()=>({rk:[],v:[],dn:[],x:[]})); for(let k=0;k<n;k++){ const lv=[0,1,2,3].map(i=>(i+k)%4); PT.bl=lv.map(q=>ptNewBot(q)); PT.free=null; PT.mode='mix'; ptSoloStart(); const pa=ptNext(0,3,{},900+off+k*37); pa.g=PT_GAMES.findIndex(q=>q.id===id); pa.ps=['bot0','bot1','bot2','bot3']; pa.t0=ptClock()+200; mpHostSet({pa}); let q=0; const dn=[0,0,0,0], lt=[0,0,0,0]; while(!MP.cfg.pa.res&&q++<9000){ fr(); for(let i=0;i<4;i++){ const b=MP.remotes.get('bot'+i).bot; if(b.re>0&&!(lt[i]>0)) dn[i]++; lt[i]=b.re; } } for(const r of MP.cfg.pa.res||[]){ const i=+r[0].slice(3), z=o[lv[i]]; z.rk.push(r[1]+1); z.v.push(r[3]>9000?1e4-r[3]:r[3]); z.dn.push(dn[i]); } } return o; }"""
async def main():
    bauen(); n=int(sys.argv[2]) if len(sys.argv)>2 else 40; js=sys.argv[3] if len(sys.argv)>3 else ""
    async with Lauf() as L:
        for id in sys.argv[1].split(","):
            S=[{k:[] for k in ("rk","v","dn")} for _ in range(4)]; pg=await L.seite()
            if js: await pg.evaluate("j=>{ (0,eval)(j); }",js)
            for off in range(0,n,10):
                r=await pg.evaluate(JS,[id,10,off*37]); [S[i][k].extend(r[i][k]) for i in range(4) for k in S[i]]; await pg.wait_for_timeout(100)
            m=lambda l: sum(l)/max(1,len(l)); print(id); [print("  ",("Easy","Normal","Hard","Master")[i].ljust(7),"Rang",f"{m(z['rk']):.2f}","Wert",f"{m(z['v']):.2f}","kleinster/größter",f"{min(z['v']):.1f}/{max(z['v']):.1f}","Tode",f"{m(z['dn']):.2f}","Siege",sum(q==1 for q in z['rk'])) for i,z in enumerate(S)]
asyncio.run(main())
