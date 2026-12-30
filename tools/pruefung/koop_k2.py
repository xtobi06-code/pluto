"""Kampagne 2 zu zweit auf zwei echten Geräten: python3 koop_k2.py [K-zeit-1 …] [Dauer]. Server lokal nötig wie bei koop.py.
Zwei Zufallsspieler drücken auch das Gerät. Verglichen werden Felder, Abdrücke, Platten/Tore und der angezeigte Zustand des anderen."""
from koop import *
MEHR="""()=>{ const k0=window.KI; window.KI=()=>{ k0(); if(!P.dead&&!P.win&&Math.random()<0.035) input.fireEdge=true; if(P.ds||P.hk) return; if(CO.k%400===399&&P.ground&&window.WEIT) { const c=ents.filter(e=>e.k==='check').sort((a,b)=>a.x-b.x).find(e=>e.x>P.x+3); if(c){ P.x=P.ox=c.x; P.y=P.oy=c.y-0.01; } } };
 window.K2R=[]; const s=step; step=function(){ s(); if(!coOn()||!CO.on||!L.gd||CO.k%10) return; const S=L.k2, e=ents.filter(q=>q.k==='plat'&&q.type==='zeit'&&!q.gone).map(q=>[+q.x.toFixed(2),+q.y.toFixed(2)]).sort().join('|'); const kist=(L.kst||[]).map(q=>q.x.toFixed(1)+'_'+q.y.toFixed(1)).join('|'); K2R.push([CO.k,[...L.grid].reduce((h,v)=>(h*31+v)|0,7),e,[0,1,2].map(g=>S.on['d'+g]?1:0).join(''),kist+(S.uhr!=null?S.uhr.toFixed(2):''),[P.gv||1,P.big?1:0,P.ph||0,P.gl?1:0].join(','),(q=>q?[q.gv||1,q.big?1:0,q.ph||0,q.gl?1:0].join(','):'')(K2REM)]); }; }"""
async def lauf2(A,B,L,id,d):
    await A.evaluate("id=>k2Go(id)",id)
    for _ in range(40):
        await A.wait_for_timeout(100)
        if await B.evaluate("()=>coOn()&&CO.on&&!!L.gd"): break
    await asyncio.gather(*[g.evaluate("()=>{ window.WEIT=1; REC.clear(); K2R.length=0; POS.length=0; SEH.length=0; coHearts=()=>{ L.lives=4; }; }") for g in (A,B)]); t0=time.time(); bild=0
    while time.time()-t0<d:
        await A.wait_for_timeout(500)
        if not bild and time.time()-t0>d*0.6: bild=1; await A.screenshot(path=f"/tmp/kk_{id}_A.png"); await B.screenshot(path=f"/tmp/kk_{id}_B.png")
    a,b=[json.loads(await g.evaluate("()=>JSON.stringify([K2R,[...REC],POS,SEH,CO.k,state,window.KF||'',P.x,CLK.rtt])")) for g in (A,B)]
    da={r[0]:r for r in a[0]}; n=0; f={"Felder":0,"Abdruck":0,"Tore":0,"Kisten":0,"ZustandA":0,"ZustandB":0}; erst={}
    for r in b[0]:
        q=da.get(r[0])
        if not q: continue
        n+=1
        for i,k in ((1,"Felder"),(2,"Abdruck"),(3,"Tore"),(4,"Kisten")):
            if q[i]!=r[i]: f[k]+=1; erst.setdefault(k,(r[0],q[i],r[i]))
        if q[5]!=r[6]: f["ZustandA"]+=1
        if r[5]!=q[6]: f["ZustandB"]+=1
    v=vergleich(dict((str(k),x) for k,x in a[1]),dict((str(k),x) for k,x in b[1])); print(id,"Vergleiche",n,f,erst,"| Gegner/Plattformen",sorted(v[1].values(),reverse=True)[:3],"| Figur daneben",abstand(a[2],b[3]),abstand(b[2],a[3]),a[4:],b[4:],flush=True)
    await A.evaluate("()=>mpHostSet({ph:'lobby',back:1})"); await A.wait_for_timeout(900); print("   danach:",await asyncio.gather(*[g.evaluate("()=>state") for g in (A,B)]))
if __name__=="__main__":
    async def main():
        a=sys.argv[1:]; d=int(a.pop()) if a and a[-1].isdigit() else 25; bauen()
        async with Lauf(640,300) as L:
            A,B,code=await zwei(L); [await g.evaluate(SPION) for g in (A,B)]; [await g.evaluate(MEHR) for g in (A,B)]; ids=a or await A.evaluate("()=>K2L.map(l=>l.id)")
            for id in ids: await lauf2(A,B,L,id,d)
            print("Fehler",list(dict.fromkeys(L.fehler))[:6])
    asyncio.run(main())
