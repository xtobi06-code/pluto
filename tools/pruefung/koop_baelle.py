"""Zirkusbälle zu zweit mit Leitungsverzögerung: python3 koop_baelle.py [ms] [--bild] (Server lokal nötig)"""
from koop import *
VOLL="()=>{ for(const l of LEVELS) save.levels[l.id]={stars:[false,false,false],done:true,bestTime:60,bestCoins:0}; mpSendPresence(true); }"
LEIT="""ms=>{ const w=()=>{ const r=MP.room; if(!r||r.__v) return; r.__v=1; const m=r.move.bind(r); let z=0; MP.room={...r,__v:1,move:a=>{ const t=performance.now(), d=ms+Math.random()*ms*0.5; z=Math.max(z,t+d); setTimeout(()=>m(a),z-t); }}; }; w(); setInterval(w,300); }"""
SPUR="""()=>{ window.BS=new Map(); const s=step; step=function(){ s(); if(coOn()&&CO.on&&L&&L.baM){ const o={}; for(const e of ents) if(e.k==='ball'&&!e.aus) o[e.n]=[e.x,e.y]; const r=coMate(), q=r&&r.cur; BS.set(CO.k,{b:o,p:[P.x,P.y,P.baN||0],m:q?[q.x,q.y]:null}); if(BS.size>3000) BS.delete(BS.keys().next().value); } }; hurt=()=>{}; }"""
AUF="n=>{ const e=baE(n); P.cw=0; P.x=P.ox=e.x; P.y=e.y-2.9; P.oy=P.y-0.1; P.vy=4; P.vx=0; P.baL=0; P.baN=0; P.ground=false; }"
TA="([l,r])=>{ keys.ArrowLeft=l; keys.ArrowRight=r; }"; SPR="()=>{ input.jumpEdge=true; keys.Space=true; setTimeout(()=>{ keys.Space=false; },120); }"
LAGE="()=>({bad:CO.bad||0,p:[+P.x.toFixed(2),+P.y.toFixed(2)],baN:P.baN||0,O:+(P.baO||0).toFixed(2),baelle:ents.filter(e=>e.k==='ball'&&!e.aus&&Math.abs(e.x-P.x)<14).map(e=>[e.n,+e.x.toFixed(2),+e.v.toFixed(1),'lenkt '+({[-1]:'-',[baIch()]:'ich',[1-baIch()]:'er'})[baLenk(e)]]),mate:coMate()&&coMate().cur&&[+coMate().cur.x.toFixed(2),+coMate().cur.y.toFixed(2)]})"
async def main():
    ms=int(next((a for a in sys.argv[1:] if a.isdigit()),60)); bild="--bild" in sys.argv; bauen()
    async with Lauf(844,390) as L:
        A,B,code=await zwei(L,844,390); G=(A,B)
        for g in G: await g.evaluate(VOLL); await g.evaluate(SPUR); await g.evaluate(LEIT,ms)
        await A.wait_for_timeout(1500); await A.evaluate("()=>{ MAP.w=21; MAP.cur=MAP.sel=0; coStart(21,0); }"); await A.wait_for_timeout(3500)
        await asyncio.gather(*[g.evaluate("()=>{ KI=()=>{}; }") for g in G]) if await A.evaluate("()=>typeof KI!=='undefined'") else None
        n=await A.evaluate("()=>ents.find(e=>e.k==='ball'&&!e.aus&&e.x<20).n")
        async def zeig(t): print("==",t); [print("  ",q,json.dumps(await g.evaluate(LAGE),ensure_ascii=False)) for q,g in zip("AB",G)]
        async def vgl(t,sek):
            k0=await A.evaluate("()=>CO.k"); await A.wait_for_timeout(int(sek*1000)); a,b=[dict(await g.evaluate("k=>[...BS].filter(q=>q[0]>k)",k0)) for g in G]; d=[]; r=[]; mit=[]
            for k in sorted(set(a)&set(b)):
                for q in a[k]["b"]:
                    if q in b[k]["b"]: d.append(max(abs(a[k]["b"][q][i]-b[k]["b"][q][i]) for i in (0,1)))
            for S in (a,b):
                ks=sorted(S); 
                for i in range(2,len(ks)):
                    for q in S[ks[i]]["b"]:
                        if all(q in S[ks[i-j]]["b"] for j in (1,2)): x=[S[ks[i-j]]["b"][q][0] for j in (0,1,2)]; r.append(abs(x[0]-2*x[1]+x[2]))
                for k in ks:
                    m=S[k]["m"]; 
                    if m: 
                        nah=[(abs(m[0]-v[0]),v[1]-2.2-m[1]) for v in S[k]["b"].values() if abs(m[0]-v[0])<0.7 and abs(v[1]-2.2-m[1])<1.5]; mit+= [abs(z[1]) for z in nah]
            d.sort(); r.sort(); print("  ",t,"Abweichung Ball: meist",round(d[len(d)//2],3),"95 %",round(d[int(len(d)*.95)],2),"max",round(d[-1],2),"| größter Ruck je Schritt",round(r[-1],3),"99 %",round(r[int(len(r)*.99)],4),"| Partner über dem Ball schwebt max",round(max(mit),2) if mit else "-",flush=True)
        await A.evaluate(AUF,n); await A.wait_for_timeout(700); await A.evaluate(TA,[False,True]); await vgl("A rollt allein",3); await A.evaluate(TA,[True,False]); await vgl("A kehrt um",3); await A.evaluate(TA,[False,False]); await A.wait_for_timeout(2500); await zeig("A steht")
        await B.evaluate(AUF,n); await B.wait_for_timeout(900); await zeig("B steigt dazu, A lenkt"); await B.evaluate(TA,[True,False]); await A.evaluate(TA,[False,True]); await vgl("beide oben, A nach rechts, B drückt links",2.5)
        if bild: [await g.screenshot(path=f"{BILDER}/ball-zu-zweit-{q}.png") for q,g in zip("AB",G)]
        await A.evaluate(TA,[False,False]); await A.evaluate(SPR); await vgl("A springt ab, B übernimmt nach links",2.2); await B.evaluate(TA,[False,False]); await zeig("B lenkt"); await A.wait_for_timeout(1500)
        await A.evaluate("()=>{ const e=ents.find(e=>e.k==='ball'&&!e.aus&&e.x<25&&!e.r0&&!e.r1); window.N2=e?e.n:null; }"); n2=await A.evaluate("()=>N2"); print("zweiter Ball",n2)
        if n2 is not None:
            await A.evaluate(AUF,n2); await A.wait_for_timeout(700); await zeig("jeder auf seinem"); xa,xb=[(await g.evaluate("()=>P.x")) for g in G]; r=xa<xb; await asyncio.gather(A.evaluate(TA,[not r,r]),B.evaluate(TA,[r,not r])); k0=await A.evaluate("()=>CO.k"); await vgl("Zusammenstoß",3); S=[dict(await g.evaluate("k=>[...BS].filter(q=>q[0]>k&&q[0]%10===0).map(q=>[q[0],Object.fromEntries(Object.entries(q[1].b).filter(z=>z[1][0]<45).map(z=>[z[0],+z[1][0].toFixed(1)]))])",k0)) for g in G]; [print("     ",k-k0,S[0][k],S[1].get(k)) for k in sorted(S[0])]
            if bild: [await g.screenshot(path=f"{BILDER}/baelle-stoss-{q}.png") for q,g in zip("AB",G)]
            await asyncio.gather(*[g.evaluate(TA,[False,False]) for g in G]); await A.wait_for_timeout(3000); await vgl("Ruhe danach",1.5); await zeig("Ende")
        for g in G: await g.evaluate(SPR)
        await A.wait_for_timeout(2500); await vgl("beide unten",1); await zeig("unten"); print("Fehler",list(dict.fromkeys(L.fehler))[:5])
asyncio.run(main())
