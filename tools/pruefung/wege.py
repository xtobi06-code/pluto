"""Tippt sich wie ein Spieler durch alle Menüs (echte Berührungen): Titel, Auswahl, jede Spielart starten, Pause, verlassen, zurück; Hangar, Kampagne, Einstellungen."""
from gemeinsam import *
async def main():
    bauen(); schlecht=[]
    async with Lauf(844,390) as L:
        c=await L.b.new_context(viewport={"width":844,"height":390},has_touch=True,is_mobile=True); pg=await c.new_page(); pg.on("pageerror",lambda e:L.fehler.append(str(e)[:300])); await pg.goto("file://"+SEITE); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{ window.__lab=[]; const b=button; button=function(l,...a){ const n=uiButtons.length; b(l,...a); if(uiButtons[n]) uiButtons[n].lab=l; }; }"); await pg.wait_for_timeout(500)
        async def tipp(was,warte=600):
            q=await pg.evaluate("""w=>{ let b=null; if(typeof w==='string') b=uiButtons.find(q=>q.lab===w)||uiButtons.find(q=>q.id===w); else b=uiButtons[w]; if(!b&&state==='play'&&SRB.length) b=SRB[0]; return b?[(b.x+b.w/2)/DPR,(b.y+b.h/2)/DPR]:null; }""",was)
            if not q: schlecht.append(("kein Knopf",was,await pg.evaluate("()=>[state,PT.view,uiButtons.map(b=>b.lab||b.id||'?')]"))); return False
            await pg.touchscreen.tap(*q); await pg.wait_for_timeout(warte); return True
        z=lambda: pg.evaluate("()=>[state,PT.view,PT.mode,paused,!!MP.cfg]")
        async def soll(s,t):
            q=await z()
            if q[0] not in s: schlecht.append((t,"erwartet",s,"ist",q))
        await tipp("Play"); await soll(["modes"],"Play")
        for m in ("board","lab","show","chase"):
            await tipp(m); await soll(["party"],m); await tipp("Play",2500); q=await z()
            if not q[4]: schlecht.append((m,"startet nicht",q))
            for _ in range(20):
                if (await z())[0]=="play" or m=="board": break
                await pg.wait_for_timeout(500)
            await pg.wait_for_timeout(1500)
            p=await pg.evaluate("()=>{ const b=hudButtons().pause; return [(b.x+b.s/2)/DPR,(b.y+b.s/2)/DPR]; }")
            await pg.touchscreen.tap(*p); await pg.wait_for_timeout(500); q=await z()
            if not q[3]: schlecht.append((m,"Pause geht nicht",q)); await pg.evaluate("()=>{ paused=true; }"); await pg.wait_for_timeout(300)
            await tipp("Resume"); q=await z()
            if q[3]: schlecht.append((m,"bleibt angehalten",q))
            await pg.touchscreen.tap(*p); await pg.wait_for_timeout(500); await tipp("Quit game",900); await soll(["party"],m+" verlassen"); q=await z()
            if q[2]!=m: schlecht.append((m,"landet in",q))
            await tipp(0); await soll(["modes"],m+" zurück")
        await tipp("camp",900); await soll(["play"],"Neuling direkt ins Level"); await pg.evaluate("()=>{ save.levels['1-1']={stars:[true,false,false],done:true,bestCoins:9}; toMenu(); showModes(); }"); await pg.wait_for_timeout(400)
        await tipp("camp",900); await soll(["solar"],"Kampagne"); await tipp("Go!",2500); await soll(["map"],"Welt"); await tipp("Go!",1500); await soll(["play"],"Level")
        p=await pg.evaluate("()=>{ const b=hudButtons().pause; return [(b.x+b.s/2)/DPR,(b.y+b.s/2)/DPR]; }"); await pg.touchscreen.tap(*p); await pg.wait_for_timeout(500); await tipp("World map",900); await soll(["map"],"Weltkarte"); await tipp(0,900); await soll(["solar"],"zurück"); await tipp(0,700); await soll(["modes"],"zurück zur Auswahl"); await tipp(0); await soll(["title"],"Titel")
        await tipp("Hangar",800); await soll(["hangar"],"Hangar"); await tipp(0); await soll(["title"],"Hangar zurück"); await tipp("⚙"); print("Einstellungen offen:",await pg.evaluate("()=>UI.style.display"))
        print("Probleme",schlecht); print("Fehler",list(dict.fromkeys(L.fehler))[:5])
asyncio.run(main())
