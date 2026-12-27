"""Was kosten die Roboter an Rechenzeit? python3 robzeit.py [Spiele|alle] [Stufe] [Anzahl]  ms je Bild (60 je Sekunde, Grenze 16) (Mitte, 95 %, Spitze) ohne Zeichnen, mit Drossel 4 (etwa ein älteres Handy)."""
from gemeinsam import *
async def main():
    bauen(); a=sys.argv[1:]; v=int(a[1]) if len(a)>1 else 3; k=int(a[2]) if len(a)>2 else 3; o=[]
    async with Lauf() as L:
        pg=await L.seite(); cdp=await pg.context.new_cdp_session(pg); await cdp.send("Emulation.setCPUThrottlingRate",{"rate":4})
        ids=await pg.evaluate("PT_GAMES.filter(g=>!g.nb).map(g=>g.id)") if not a or a[0]=="alle" else a[0].split(",")
        for id in ids:
            r=await pg.evaluate("""([id,v,k])=>{ PT.bl=Array(k).fill(v).map(q=>ptNewBot(q)); PT.free=null; PT.mode='mix'; ptSoloStart(); const pa=ptNext(0,3,{},4711); pa.g=PT_GAMES.findIndex(q=>q.id===id); pa.ps=['me',...Array(k).fill(0).map((_,i)=>'bot'+i)]; pa.t0=ptClock()+200; mpHostSet({pa}); const z=[]; let q=0; const T0=performance.now(); while(!MP.cfg.pa.res&&q++<700&&performance.now()-T0<9000){ const t=performance.now(); fr(); const u=performance.now()-t; if(PT.T>0.5&&PT.T<9) z.push(u); } z.sort((a,b)=>a-b); return [z[z.length>>1],z[Math.floor(z.length*0.95)],z[z.length-1],z.length]; }""",[id,v,k]); o.append((r[1] or 0,id,r)); 
        for _,id,r in sorted(o,reverse=True): print(id.ljust(8),"Mitte",round(r[0] or 0,1),"95 %",round(r[1] or 0,1),"Spitze",round(r[2] or 0,1),"n",r[3])
asyncio.run(main())
