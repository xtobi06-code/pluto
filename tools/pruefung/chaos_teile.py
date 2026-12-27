"""Gemeinsame Teile für Prüfungen mit drei Geräten im Raum (chaos.py, wiederkommen.py)."""
import http.server, threading, functools
from gemeinsam import *
from leitung import netz
PORT=int(os.environ.get("PLUTO_PORT","8099")); LAG=[int(q) for q in os.environ.get("PLUTO_LAG","60,80").split(",")]
class Still(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
SPIELER="""()=>{ const s=step; step=function(){ try{ if(PT.cur&&state==='play'&&PT.cur.me.out==null&&PT.cur.me.done==null) spielIch(1); }catch(e){ window.IFehler=(window.IFehler||new Set()).add(e.message); } s(); }; setInterval(()=>{ if(MP.cfg&&MP.cfg.bd&&MP.room) brettIch(2); },400); Object.defineProperty(document,'hidden',{configurable:true,get:()=>!!window.WEG}); }"""
STAND="""()=>{ const c=MP.cfg, o={st:state,v:PT.view,h:!!MP.host,raum:!!MP.room,code:MP.code,n:MP.room?mpParticipants().length:0,pause:!!paused||!!(c&&c.pz&&c.pz.at!=null),ui:UI?1:0}; if(!c) return o; if(c.bd){ o.bd=[c.bd.sq,c.bd.ph,c.bd.u]; o.gold=JSON.stringify(Object.entries(c.bd.pl).sort()); } if(c.pa){ const pa=c.pa; o.s=pa.s; o.r=pa.r; o.res=!!pa.res; o.pts=JSON.stringify(c.sr?c.sr.sc:pa.pts||null); if(PT.cur){ o.cs=PT.cur.s; o.T=PT.T; o.g=PT.cur.G.id; } } return o; }"""
async def abend(L,m):
        threading.Thread(target=http.server.ThreadingHTTPServer(("127.0.0.1",PORT),functools.partial(Still,directory=os.path.dirname(SEITE))).serve_forever,daemon=True).start()
        async def gerät(n):
            c=await L.b.new_context(viewport={"width":640,"height":300}); await c.add_init_script(netz(*LAG)); g=await c.new_page(); g.on("pageerror",lambda e:L.fehler.append(n+": "+str(e)[:260])); await g.goto(f"http://127.0.0.1:{PORT}/{os.path.basename(SEITE)}?server=ws://127.0.0.1:8787"); await g.wait_for_timeout(900)
            await g.evaluate(VOR.replace("window.requestAnimationFrame=()=>0;","")); await g.evaluate(SPIELER); await g.evaluate("n=>{ MP.name=n; showParty(); }",n); return g
        A,B,C=await gerät("Anna"),await gerät("Ben"),await gerät("Cleo"); G={"Anna":A,"Ben":B,"Cleo":C}
        await A.evaluate("()=>{ PT.bl=[ptNewBot(1)]; ptInviteCard(); }"); await A.wait_for_timeout(1500); code=await A.evaluate("()=>MP.code"); await B.evaluate("c=>mpEnterRoom(c,false)",code); await C.evaluate("c=>mpEnterRoom(c,false)",code); await A.wait_for_timeout(1500)
        await A.evaluate("([m])=>{ ptClose(); showModes(); if(BIG[m]){ srOpen(m); PT.gv[m]=20; } else { showParty(); PT.mode=m; PT.rounds=PT.turns=9; PT.board=1; } }",[m]); await A.wait_for_timeout(1000); await A.evaluate("()=>ptPlay()")
        return G,code
