"""Zwei Geräte mit verschiedenen Fassungen: Das ältere muss die neue laden und in denselben Raum zurückkommen, als Gast und als Gastgeber.
Dazu der Ready-Knopf: Sind alle bereit, geht es sofort los. Braucht den Server lokal (siehe netz.py)."""
import http.server, threading, functools, re, time
from gemeinsam import *
PORT=8091; ORT="/tmp/pluto_fassungen"
class Still(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
def fassung(v):
    t=open(SEITE).read(); t=re.sub(r'(pluto-version" content=")\d+',r'\g<1>%d'%v,t); os.makedirs(ORT,exist_ok=True); open(ORT+"/index.html","w").write(t)
async def main():
    bauen(); fassung(500); threading.Thread(target=http.server.ThreadingHTTPServer(("127.0.0.1",PORT),functools.partial(Still,directory=ORT)).serve_forever,daemon=True).start()
    async with Lauf(844,390) as L:
        async def ger(n):
            c=await L.b.new_context(viewport={"width":844,"height":390},has_touch=True); await c.add_init_script("sessionStorage.setItem('pluto_upd','501')"); g=await c.new_page(); g.on("pageerror",lambda e:L.fehler.append(n+": "+str(e)[:200])); await g.goto(f"http://127.0.0.1:{PORT}/index.html?server=ws://127.0.0.1:8787"); await g.wait_for_timeout(1000); await g.evaluate("n=>{ MP.name=n; mpSavePrefs(); showParty(); }",n); return g
        S="()=>[VERSION,state,MP.code,MP.host,mpParticipants().length,PT.mode]"
        for wer in ("Gast","Gastgeberin"):
            fassung(500); A=await ger("Anna"); 
            if wer=="Gast": B=await ger("Ben"); fassung(501); await A.goto(A.url); await A.wait_for_timeout(1200); await A.evaluate("()=>showParty()")
            else: fassung(501); B=await ger("Ben")
            print("==",wer,"hat die alte Fassung: Anna",(await A.evaluate(S))[0],"Ben",(await B.evaluate(S))[0]); await A.evaluate("()=>{ PT.mode='mix'; PT.rounds=10; ptInviteCard(); }"); await A.wait_for_timeout(1200); code=await A.evaluate("()=>MP.code"); await A.evaluate("()=>ptClose()"); await B.evaluate("c=>mpEnterRoom(c,false)",code)
            for i in range(9):
                await A.wait_for_timeout(900)
                try: a,b=await A.evaluate(S),await B.evaluate(S)
                except Exception as e: print("   lädt neu"); continue
                if i in (0,): await A.screenshot(path=f"{BILDER}/version-{wer}-A.png"); await B.screenshot(path=f"{BILDER}/version-{wer}-B.png")
                print("  ",round((i+1)*0.9,1),"s Anna",a,"Ben",b)
                if a[0]==b[0]==501 and a[4]==b[4]==2: break
            await A.wait_for_timeout(600); print("   beide Fassung 501, gleicher Raum:",(await A.evaluate(S))[:5],(await B.evaluate(S))[:5])
            host=A if (await A.evaluate("()=>MP.host")) else B; gast=B if host is A else A
            await host.evaluate("()=>{ PT.bl=[ptNewBot(1)]; ptPlay(); }"); await host.wait_for_timeout(2200); z=lambda g:g.evaluate("()=>[+PT.T.toFixed(1),rdOpen(),!!RDB,PT.cur&&PT.cur.G.id]"); print("   Karte offen:",await z(host),await z(gast)); await host.screenshot(path=f"{BILDER}/ready-0.png")
            async def druck(g): q=await g.evaluate("()=>RDB&&[(RDB.x+RDB.w/2)/DPR,(RDB.y+RDB.h/2)/DPR]"); q and await g.touchscreen.tap(*q); await g.wait_for_timeout(500)
            await druck(gast); print("   Gast bereit:",await z(host),await z(gast)); await gast.screenshot(path=f"{BILDER}/ready-1.png"); await druck(host); print("   beide bereit:",await z(host),await z(gast)); await host.wait_for_timeout(1500); await host.screenshot(path=f"{BILDER}/ready-2.png"); await host.wait_for_timeout(2500); print("   läuft:",await z(host),await z(gast))
            await A.context.close(); await B.context.close()
        print("Fehler",L.fehler[:5])
if __name__=="__main__": asyncio.run(main())
