"""Mehrere Geräte in einem Raum: python3 netz.py lab|show|chase|mix|board [Dauer in s] [Punkte]
Braucht den Server lokal:  cd server && npx wrangler dev --port 8787 --ip 127.0.0.1
Anna gründet, Ben spielt mit, Cleo stößt später dazu, Ben hält an, Anna geht mitten im Spiel (ein anderer übernimmt), am Ende muss es ein Ergebnis geben.
Verglichen werden Runde, Uhr, Punkte, wer ausgeschieden ist und wo die Figuren stehen."""
import http.server, threading, functools, time
from gemeinsam import *
from leitung import netz
PORT=int(os.environ.get("PLUTO_PORT","8098")); LAG=[int(q) for q in os.environ.get("PLUTO_LAG","45,45").split(",")] # Verzögerung und Schwankung je Richtung in ms
class Still(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
threading.Thread(target=http.server.ThreadingHTTPServer(("127.0.0.1",PORT),functools.partial(Still,directory=os.path.dirname(SEITE))).serve_forever,daemon=True).start()
SPIELER="""()=>{ const s=step; step=function(){ try{ if(PT.cur&&state==='play'&&PT.cur.me.out==null&&PT.cur.me.done==null) spielIch(1); }catch(e){ window.IFehler=(window.IFehler||new Set()).add(e.message); } s(); }; setInterval(()=>{ if(MP.cfg&&MP.cfg.bd) brettIch(2); },400); }"""
STAND="""()=>{ const c=MP.cfg, o={st:state,v:PT.view,ph:c&&c.ph,h:MP.host,n:mpParticipants().length}; if(!c||!c.pa||!PT.cur) return o; const pa=c.pa; o.r=pa.r; o.s=pa.s; o.T=PT.T; o.go=c.sr?srGo():0; o.res=!!pa.res; o.sc=c.sr?c.sr.sc:pa.pts; o.x=c.sr?JSON.stringify(c.sr.x):''; o.out={}; o.pos={}; o.pz=!!(c.pz&&c.pz.at!=null);
 for(const p of mpParticipants()){ const z=ptStat(p), id=p.peer==='me'?MP.myPeer:p.peer; o.out[id]=[z.out,z.done]; const q=p.me?P:p.r&&p.r.cur; if(q) o.pos[id]=[q.x,q.y]; } return o; }"""
async def main():
    m=sys.argv[1]; dauer=int(sys.argv[2]) if len(sys.argv)>2 else 90; pkt=int(sys.argv[3]) if len(sys.argv)>3 else 0; bauen(); schlecht=[]; abst=[]; uhr=[]
    async with Lauf(844,390) as L:
        async def gerät(n):
            c=await L.b.new_context(viewport={"width":640,"height":300}); await c.add_init_script(netz(*LAG)); g=await c.new_page(); g.on("pageerror",lambda e:L.fehler.append(n+": "+str(e)[:220])); await g.goto(f"http://127.0.0.1:{PORT}/{os.path.basename(SEITE)}?server=ws://127.0.0.1:8787"); await g.wait_for_timeout(900)
            await g.evaluate(VOR.replace("window.requestAnimationFrame=()=>0;","")); await g.evaluate(SPIELER); await g.evaluate("n=>{ MP.name=n; showParty(); }",n); return g
        A=await gerät("Anna"); B=await gerät("Ben"); await A.evaluate("()=>{ PT.bl=[ptNewBot(1),ptNewBot(2)]; ptInviteCard(); }"); await A.wait_for_timeout(1500); code=await A.evaluate("()=>MP.code"); await B.evaluate("c=>mpEnterRoom(c,false)",code); await A.wait_for_timeout(1500)
        await A.evaluate("([m,p])=>{ ptClose(); showModes(); if(BIG[m]){ srOpen(m); if(p) PT.gv[m]=p; } else { showParty(); PT.mode=m; if(p) PT.rounds=PT.turns=p; } }",[m,pkt]); await A.wait_for_timeout(1300); print("Lobby bei Ben:",await B.evaluate("()=>[state,PT.view,MP.cfg&&JSON.stringify(MP.cfg.pv).slice(0,60)]")); await B.screenshot(path=f"{BILDER}/netz-{m}-lobby.png")
        await A.evaluate("()=>ptPlay()"); G={"Anna":A,"Ben":B}; t0=time.time(); tat=set(); fertig=None; letzte={}
        while time.time()-t0<dauer:
            ns=list(G); st=dict(zip(ns,await asyncio.gather(*[G[n].evaluate(STAND) for n in ns]))); t=time.time()-t0
            if any(s["v"]=="podium" and s["st"]=="party" for s in st.values()):
                await asyncio.sleep(2.5); st=dict(zip(ns,await asyncio.gather(*[G[n].evaluate("()=>[state,PT.view,PT.win&&PT.win.map(q=>[q.n,q.v,q.rk])]") for n in ns]))); fertig=st; break
            k=[n for n in ns if "s" in st[n]]
            for n in k[1:]:
                a,b=st[k[0]],st[n]
                if a["s"]!=b["s"]: letzte.setdefault(("Runde",n),t); 
                else: letzte.pop(("Runde",n),None)
                if ("Runde",n) in letzte and t-letzte[("Runde",n)]>2: schlecht.append((round(t),n,"andere Runde",a["r"],b["r"])); letzte[("Runde",n)]=t+1e9
                if a["s"]!=b["s"]: continue
                if not a["pz"] and not b["pz"]: uhr.append(abs(a["T"]-b["T"]))
                if a["res"] and b["res"] and (a["sc"]!=b["sc"] or a["x"]!=b["x"]): schlecht.append((round(t),n,"Punkte",a["sc"],b["sc"],a["x"]==b["x"]))
                for i,(o,d) in a["out"].items():
                    o2,d2=b["out"].get(i,[None,None]); key=("aus",n,i,a["s"])
                    if (o is None)!=(o2 is None) or (d is None)!=(d2 is None):
                        letzte.setdefault(key,t)
                        if t-letzte[key]>1.5: schlecht.append((round(t),n,i[:6],"aus/da ungleich",o,o2,d,d2)); letzte[key]=t+1e9
                    else:
                        letzte.pop(key,None)
                        if o is not None and o2 is not None and abs(o-o2)>0.6: schlecht.append((round(t),n,i[:6],"Zeitpunkt",o,o2)) if ("z",n,i,a["s"]) not in letzte else None; letzte[("z",n,i,a["s"])]=t+1e9
                    if o is None and i in a["pos"] and i in b["pos"] and a["T"]>a["go"]+0.5 and not a["res"]: p,q=a["pos"][i],b["pos"][i]; abst.append(((p[0]-q[0])**2+(p[1]-q[1])**2)**0.5)
            r=max([st[n].get("r",0) for n in ns]); 
            if "C" not in tat and t>12: tat.add("C"); C=await gerät("Cleo"); await C.evaluate("c=>mpEnterRoom(c,false)",code); G["Cleo"]=C; print(round(t),"Cleo kommt dazu in Runde",r); continue
            if "P" not in tat and t>22: tat.add("P"); await B.evaluate("()=>ptPause(true)"); await asyncio.sleep(1.6); q=await asyncio.gather(*[g.evaluate("()=>[paused,PT.T]") for g in G.values()]); await asyncio.sleep(0.8); q2=await asyncio.gather(*[g.evaluate("()=>[paused,PT.T]") for g in G.values()]); print(round(t),"Pause bei allen:",[z[0] for z in q],"Uhr steht:",[round(b[1]-a[1],2) for a,b in zip(q,q2)]); await G["Cleo"].screenshot(path=f"{BILDER}/netz-{m}-pause.png"); await B.evaluate("()=>ptPause(false)"); await asyncio.sleep(1); print("   weiter:",await asyncio.gather(*[g.evaluate("()=>paused") for g in G.values()])); continue
            if "A" not in tat and t>38: tat.add("A"); await A.context.close(); G.pop("Anna"); print(round(t),"Anna (Gastgeberin) ist weg"); await asyncio.sleep(6.5); print("   Gastgeber jetzt:",[(n,await g.evaluate("()=>[MP.host,mpParticipants().length]")) for n,g in G.items()]); continue
            for n in ns:
                if n in G and int(t)%9==0: await G[n].screenshot(path=f"{BILDER}/netz-{m}-{n}.png")
            await asyncio.sleep(0.35)
        abst.sort(); uhr.sort(); q=lambda a,p:round(a[int(len(a)*p)],2) if a else None
        print("Abstand gleicher Figuren (Felder) Mitte/90%/99%:",q(abst,.5),q(abst,.9),q(abst,.99),"Uhr Mitte/99%:",q(uhr,.5),q(uhr,.99)); print("Unterschiede",len(schlecht)); [print("  ",z) for z in schlecht[:14]]
        print("Ende",fertig or [await g.evaluate(STAND) for g in G.values()]); print("Fehler",list(dict.fromkeys(L.fehler))[:8],[await g.evaluate("()=>[...(window.IFehler||[])]") for g in G.values()])
asyncio.run(main())
