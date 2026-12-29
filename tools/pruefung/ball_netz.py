"""Orbit Ball zu zweit über eine verzögerte Leitung: python3 ball_netz.py [Verzögerung ms je Richtung] [Schwankung ms] [Dauer s]
Zählt auf beiden Geräten, wie oft und wie weit der gezeichnete Ball springt, und vergleicht Spielstand und Bahn. Server lokal nötig wie bei leitung.py."""
import http.server, threading, functools, time
from gemeinsam import *
import leitung as lt
SPION="""()=>{ window.BS={n:0,sp:[],dr:[],pr:0,prw:0}; let l=null; const p=mpDrawRemotes; mpDrawRemotes=function(a,b){ const r=p(a,b), C=PT.cur; if(!C||C.G.id!=='ball'||PT.T<0.4||ptPhase()!=='play'){ l=null; return r; } const S=C.S, T=PT.T, e=S.ev; if(S.gl&&T<S.gl.t+2){ l=null; return r; } const q=S.vp?{x:S.vp[1],y:S.vp[2],vx:S.vp[3],vy:S.vp[4]}:(z=>({x:z.x,y:z.y,vx:z.vx,vy:z.vy}))(C.G.at(S,T)); if(e.pr&&e!==BS.le) BS.pr++; if(BS.le&&BS.le.pr&&e!==BS.le&&e===S.ok&&e.t<BS.le.t-0.35) BS.prw++; BS.le=e;
 if(l&&T>l.T&&T-l.T<0.06){ BS.n++; const dt=T-l.T, w=Math.hypot(q.x-l.x,q.y-l.y), v=Math.max(Math.hypot(q.vx,q.vy),Math.hypot(l.vx,l.vy)); BS.sp.push(Math.max(0,w-v*dt)); if(w-v*dt>1) BS.dr.push([+T.toFixed(2),[l.x,l.y].map(z=>+z.toFixed(1)),[q.x,q.y].map(z=>+z.toFixed(1)),l.e?[+(T-l.e.t).toFixed(2),l.e.pr?'pr':l.e.w===ptMe()?'ich':'er']:0,[+(T-e.t).toFixed(2),e.pr?'pr':e.w===ptMe()?'ich':e.w?'er':'neu']]); } l=Object.assign({T,e},q); return r; }; }"""
async def main():
    a=[int(q) for q in sys.argv[1:]]; lag=a[0] if a else 45; jit=a[1] if len(a)>1 else 45; dauer=a[2] if len(a)>2 else 60
    bauen(); threading.Thread(target=http.server.ThreadingHTTPServer(("127.0.0.1",lt.PORT),functools.partial(lt.Still,directory=os.path.dirname(SEITE))).serve_forever,daemon=True).start()
    async with Lauf(640,300) as L:
        async def ger(n):
            c=await L.b.new_context(viewport={"width":640,"height":300}); await c.add_init_script(lt.netz(lag,jit)); g=await c.new_page(); g.on("pageerror",lambda e:L.fehler.append(n+": "+str(e)[:260])); await g.goto(f"http://127.0.0.1:{lt.PORT}/{os.path.basename(SEITE)}?server=ws://127.0.0.1:8787"); await g.wait_for_timeout(900)
            await g.evaluate(VOR.replace("window.requestAnimationFrame=()=>0;","")); await g.evaluate(lt.WACHE); await g.evaluate(SPION); await g.evaluate("n=>{ MP.name=n; ICH=2; showParty(); }",n); return g
        A=await ger("Anna"); B=await ger("Ben")
        await A.evaluate("()=>{ PT.bl=[]; ptInviteCard(); }"); await A.wait_for_timeout(1500); code=await A.evaluate("()=>MP.code"); await B.evaluate("c=>mpEnterRoom(c,false)",code); await A.wait_for_timeout(1800)
        await A.evaluate("()=>{ ptClose(); showModes(); showParty(); PT.mode='mix'; PT.rounds=9; }"); await A.wait_for_timeout(800); await A.evaluate("()=>ptPlay()"); await A.wait_for_timeout(1500)
        await A.evaluate("()=>{ const pa=ptNext(0,9,{},Math.floor(Math.random()*9e8),{ps:ptOrder().filter(q=>!/^bot/.test(q))}); pa.g=PT_GAMES.findIndex(q=>q.id==='ball'); pa.t0=Math.round(ptClock()+900); pa.k='mix'; mpHostSet({pa}); }")
        await A.wait_for_timeout(dauer*1000)
        for n,g in (("Anna",A),("Ben",B)):
            print(n,await g.evaluate("()=>{ const s=BS.sp, g=(z)=>s.filter(q=>q>z).length, S=PT.cur.S; return {bilder:BS.n,spruengeUeber_halbesFeld:g(0.5),ueber_1:g(1),ueber_2:g(2),weitester:+Math.max(0,...s).toFixed(1),vorhergesagt:BS.pr,falsch:BS.prw,stand:S.g.join(':'),zeit:+PT.T.toFixed(1),rtt:Math.round(CLK.rtt),liste:BS.dr.slice(0,14).map(z=>JSON.stringify(z))}; }"))
        print("Fehler",list(dict.fromkeys(L.fehler))[:6],[await g.evaluate("()=>[...(window.IFehler||[])]") for g in (A,B)])
if __name__=="__main__": asyncio.run(main())
