"""Rennen online: Sieht jeder die anderen dort, wo sie wirklich sind? python3 rennen.py [dash|lava] [Verzögerung] [Schwankung] [Läufe]
Vergleicht die gezeigte Stelle jeder Figur mit der echten zum selben Moment (plus = zu weit vorn gezeigt) und die Reihenfolge im Ziel mit dem Ergebnis."""
import leitung
from leitung import *
MESS="""()=>{ window.WEGE=new Map(); window.SEH=[]; const s=step; step=function(){ s(); if(!PT.cur||PT.cur.G.nb) return; const t=mpClock(), z=(id,x,y)=>{ let a=WEGE.get(id); if(!a) WEGE.set(id,a=[]); a.push([t,x,y]); }; z(ptMe(),P.x,P.y); for(const r of MP.remotes.values()) if(r.bot&&MP.host) z(r.peer,r.bot.x,r.bot.y); };
 const d=drawWorld; drawWorld=function(a){ d(a); if(!PT.cur||PT.T<1.2) return; const t=mpClock(); for(const r of MP.remotes.values()){ const q=PT.dl<0.004?r.cur:r.vw; if(q&&!(q.fl&6)&&!(r.bot&&MP.host)) SEH.push([t-PT.dl*1000,r.peer,q.x,q.y]); } }; }"""
async def main():
    a=sys.argv[1:]; spiel=a[0] if a else "dash"; lag=int(a[1]) if len(a)>1 else 30; jit=int(a[2]) if len(a)>2 else 20; n=int(a[3]) if len(a)>3 else 3
    bauen(); threading.Thread(target=http.server.ThreadingHTTPServer(("127.0.0.1",PORT),functools.partial(Still,directory=os.path.dirname(SEITE))).serve_forever,daemon=True).start()
    async with Lauf(640,300) as L:
        async def g(name,i):
            c=await L.b.new_context(viewport={"width":640,"height":300}); await c.add_init_script(netz(lag,jit)); p=await c.new_page(); p.on("pageerror",lambda e:L.fehler.append(name+": "+str(e)[:200])); await p.goto(f"http://127.0.0.1:{PORT}/{os.path.basename(SEITE)}?server=ws://127.0.0.1:8787"); await p.wait_for_timeout(900)
            await p.evaluate(VOR.replace("window.requestAnimationFrame=()=>0;","")); await p.evaluate(WACHE); await p.evaluate(MESS); await p.evaluate("([n,i])=>{ MP.name=n; ICH=i; showParty(); }",[name,i]); return p
        A=await g("Anna",2); B=await g("Ben",2); await A.evaluate("v=>{ PT.bl=[ptNewBot(v),ptNewBot(v)]; ptInviteCard(); }",int(os.environ.get("BOTS","2"))); await A.wait_for_timeout(1500); code=await A.evaluate("()=>MP.code"); await B.evaluate("c=>mpEnterRoom(c,false)",code); await A.wait_for_timeout(1800)
        await A.evaluate("()=>{ ptClose(); showModes(); showParty(); PT.mode='mix'; PT.rounds=9; }"); await A.wait_for_timeout(800); await A.evaluate("()=>ptPlay()"); await A.wait_for_timeout(1500)
        for _ in range(n):
            for p in (A,B): await p.evaluate("()=>{ WEGE.clear(); SEH.length=0; }")
            await A.evaluate("""i=>{ const o=ptOrder(); const pa=ptNext(0,9,{},1+Math.floor(Math.random()*9e8),{ps:o}); pa.g=PT_GAMES.findIndex(q=>q.id===i); pa.t0=Math.round(ptClock()+900); pa.k='mix'; mpHostSet({pa}); }""",spiel); await A.wait_for_timeout(2500)
            t0=time.time()
            while time.time()-t0<60:
                await A.wait_for_timeout(400)
                if await A.evaluate("()=>ptPhase()==='res'"): break
            await A.wait_for_timeout(600); D=[await p.evaluate("()=>[ptMe(),[...WEGE],SEH,PT.cur.me.done]") for p in (A,B)]; echt={}
            for d in D:
                for k,v in d[1]: echt[k]=v
            import bisect
            for name,d in zip(("Anna","Ben"),D):
                o={}
                for t,k,x,y in d[2]:
                    w=echt.get(k); 
                    if not w: continue
                    i=bisect.bisect([q[0] for q in w[:]],t) if False else None
                    o.setdefault(k,[]).append((t,x,y))
                for k,l in o.items():
                    w=echt[k]; ts=[q[0] for q in w]; e=[]
                    for t,x,y in l:
                        i=bisect.bisect(ts,t)
                        if 0<i<len(w): e.append((x-w[i][1],y-w[i][2]))
                    dx=sorted(q[0] for q in e); m=len(dx)
                    if m: print(name.ljust(5),"sieht",k[:6].ljust(6),"dx Mitte %.2f 10%% %.2f 90%% %.2f"%(dx[m//2],dx[m//10],dx[m*9//10]))
            print("Ergebnis",await A.evaluate("()=>MP.cfg.pa.res&&MP.cfg.pa.res.map(q=>[q[0].slice(0,6),q[1],q[3]])"),"Zeiten",[round(d[3],3) if d[3] else None for d in D],"Anna =",D[0][0][:6],"Ben =",D[1][0][:6])
        print("Fehler",L.fehler[:4])
asyncio.run(main())
