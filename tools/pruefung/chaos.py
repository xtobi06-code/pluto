"""Spielabend mit schlechter Leitung: python3 chaos.py mix|board|lab|show|chase [Dauer s] [Zufallszahl]
Braucht den Server lokal (cd server && npx wrangler dev --port 8787 --ip 127.0.0.1).
Drei Geräte, alle paar Sekunden trifft es eines: Leitung reißt ab, Handy steht einige Sekunden still, App im Hintergrund, Spieler geht und kommt wieder. Auch die Gastgeberin.
Danach müssen alle wieder dieselbe Runde, dieselbe Phase und dieselben Punkte zeigen, und der Abend darf nie stehen bleiben."""
import http.server, threading, functools, time, random
from gemeinsam import *
from leitung import netz
PORT=int(os.environ.get("PLUTO_PORT","8099")); LAG=[int(q) for q in os.environ.get("PLUTO_LAG","60,80").split(",")]
class Still(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
SPIELER="""()=>{ const s=step; step=function(){ try{ if(PT.cur&&state==='play'&&PT.cur.me.out==null&&PT.cur.me.done==null) spielIch(1); }catch(e){ window.IFehler=(window.IFehler||new Set()).add(e.message); } s(); }; setInterval(()=>{ if(MP.cfg&&MP.cfg.bd&&MP.room) brettIch(2); },400); Object.defineProperty(document,'hidden',{configurable:true,get:()=>!!window.WEG}); }"""
STAND="""()=>{ const c=MP.cfg, o={st:state,v:PT.view,h:!!MP.host,raum:!!MP.room,code:MP.code,n:MP.room?mpParticipants().length:0,pause:!!paused||!!(c&&c.pz&&c.pz.at!=null),ui:UI?1:0}; if(!c) return o; if(c.bd){ o.bd=[c.bd.sq,c.bd.ph,c.bd.u]; o.gold=JSON.stringify(Object.entries(c.bd.pl).sort()); } if(c.pa){ const pa=c.pa; o.s=pa.s; o.r=pa.r; o.res=!!pa.res; o.pts=JSON.stringify(c.sr?c.sr.sc:pa.pts||null); if(PT.cur){ o.cs=PT.cur.s; o.T=PT.T; o.g=PT.cur.G.id; } } return o; }"""
async def main():
    m=sys.argv[1]; dauer=int(sys.argv[2]) if len(sys.argv)>2 else 150; rz=random.Random(int(sys.argv[3]) if len(sys.argv)>3 else 1); bauen(); threading.Thread(target=http.server.ThreadingHTTPServer(("127.0.0.1",PORT),functools.partial(Still,directory=os.path.dirname(SEITE))).serve_forever,daemon=True).start(); schlecht=[]
    async with Lauf(844,390) as L:
        async def gerät(n):
            c=await L.b.new_context(viewport={"width":640,"height":300}); await c.add_init_script(netz(*LAG)); g=await c.new_page(); g.on("pageerror",lambda e:L.fehler.append(n+": "+str(e)[:260])); await g.goto(f"http://127.0.0.1:{PORT}/{os.path.basename(SEITE)}?server=ws://127.0.0.1:8787"); await g.wait_for_timeout(900)
            await g.evaluate(VOR.replace("window.requestAnimationFrame=()=>0;","")); await g.evaluate(SPIELER); await g.evaluate("n=>{ MP.name=n; showParty(); }",n); return g
        A,B,C=await gerät("Anna"),await gerät("Ben"),await gerät("Cleo"); G={"Anna":A,"Ben":B,"Cleo":C}
        await A.evaluate("()=>{ PT.bl=[ptNewBot(1)]; ptInviteCard(); }"); await A.wait_for_timeout(1500); code=await A.evaluate("()=>MP.code"); await B.evaluate("c=>mpEnterRoom(c,false)",code); await C.evaluate("c=>mpEnterRoom(c,false)",code); await A.wait_for_timeout(1500)
        await A.evaluate("([m])=>{ ptClose(); showModes(); if(BIG[m]){ srOpen(m); PT.gv[m]=20; } else { showParty(); PT.mode=m; PT.rounds=PT.turns=9; PT.board=1; } }",[m]); await A.wait_for_timeout(1000); await A.evaluate("()=>ptPlay()")
        t0=time.time(); naechst=8; ruhe={n:0 for n in G}; still={}; ungleich={}; ereig=[]; letzt=None
        while time.time()-t0<dauer:
            t=time.time()-t0; ns=list(G); st=dict(zip(ns,await asyncio.gather(*[G[n].evaluate(STAND) for n in ns])))
            if any(s["v"]=="podium" and s["st"]=="party" for s in st.values()) and t>20: break
            ok=[n for n in ns if t>ruhe[n]]
            # Fortschritt: Runde oder Brettschritt muss sich bewegen
            sig=str([(st[n].get("s"),st[n].get("res"),st[n].get("bd")) for n in ns]); 
            if sig!=letzt: letzt=sig; still["t"]=t
            elif t-still.get("t",t)>95 and not still.get("gemeldet")==sig: still["gemeldet"]=sig; schlecht.append((round(t),"STEHT",st))
            host=[n for n in ok if st[n]["h"] and st[n]["raum"]]
            if len(ok)==3:
                for k,f in (("gastgeber",lambda: len(host)!=1),("raum",lambda: any(not st[n]["raum"] or st[n]["n"]!=st[ns[0]]["n"] for n in ns)),("runde",lambda: len({st[n].get("s") for n in ns})>1),("phase",lambda: len({st[n].get("res") for n in ns})>1),("punkte",lambda: len({(st[n].get("pts"),st[n].get("gold")) for n in ns})>1),("geladen",lambda: any(st[n].get("s")!=st[n].get("cs") and not st[n].get("bd") for n in ns)),("ansicht",lambda: len({st[n]["st"] for n in ns})>1)):
                    if f():
                        ungleich.setdefault(k,t)
                        if t-ungleich[k]>7: schlecht.append((round(t),k,"nach",ereig[-2:],{n:{q:w for q,w in st[n].items() if q not in ("code",)} for n in ns})); ungleich[k]=t+1e9
                    else: ungleich.pop(k,None)
            if t>naechst:
                n=rz.choice(ns); art=rz.choice(os.environ.get("ART","leitung,leitung,still,still,hintergrund,gehen").split(",")); d=rz.uniform(2,9);
                if os.environ.get("WIRT"): n=next((q for q in ns if st[q]["h"]),n)
                g=G[n]; ereig.append((round(t),n+("*" if st[n]["h"] else ""),art,round(d,1))); naechst=t+d+rz.uniform(9,16); ruhe[n]=t+d+9
                if art=="leitung": await g.evaluate("""d=>{ const W=window.WebSocket; window.WebSocket=class{ constructor(){ setTimeout(()=>{ this.onerror&&this.onerror({}); this.onclose&&this.onclose({code:1006}); },60); } send(){} close(){} addEventListener(){} }; MP.room&&MP.room.kill?MP.room.kill():0; for(const w of window.__ws||[]) try{ w.close(3001); }catch(e){} setTimeout(()=>{ window.WebSocket=W; },d*1000); }""",d)
                elif art=="still": asyncio.create_task(g.evaluate("d=>{ const t=performance.now(); while(performance.now()-t<d*1000); }",min(d,6)))
                elif art=="hintergrund": await g.evaluate("""d=>{ window.WEG=1; document.dispatchEvent(new Event('visibilitychange')); setTimeout(()=>{ const t=performance.now(); while(performance.now()-t<d*1000); window.WEG=0; document.dispatchEvent(new Event('visibilitychange')); },120); }""",min(d,6))
                elif art=="gehen": await g.evaluate("""([c,d])=>{ mpLeaveRoom(); setTimeout(()=>mpEnterRoom(c,false),d*1000); }""",[code,d]); ruhe[n]=t+d+13
            await asyncio.sleep(0.5)
        print(m,"Ereignisse:",ereig); print("Unterschiede",len(schlecht)); [print("  ",str(z)[:1500]) for z in schlecht[:6]]
        for n,g in G.items(): await g.screenshot(path=f"{BILDER}/chaos-{m}-{n}.png")
        print("Ende nach",round(time.time()-t0),"s",[(n,s["v"],s["st"],s.get("r"),s.get("bd")) for n,s in zip(G,await asyncio.gather(*[g.evaluate(STAND) for g in G.values()]))]); print("Fehler",list(dict.fromkeys(L.fehler))[:8],[await g.evaluate("()=>[...(window.IFehler||[])]") for g in G.values()])
asyncio.run(main())
