"""Wächter: Sprunghöhen dürfen sich nie unbemerkt ändern (einfach 3.18, doppelt max 4.99 Felder)."""
import asyncio, sys
from playwright.async_api import async_playwright
JS="""([jet,gap])=>{ save.jet=jet; DEV=true; const i=LV_BY_ID['1-1']; startLevel(decodeLevel(LEVELS[i]),{idx:i}); ents=ents.filter(e=>e.k!=='enemy'); for(let k=0;k<20;k++) step(); const y0=P.y; let m=y0; for(let k=0;k<200;k++){ if(k===0||k===gap) input.jumpEdge=true; step(); m=Math.min(m,P.y); } return y0-m; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); pg=await b.new_page(); await pg.goto("file:///home/claude/pluto/pluto.html"); await pg.wait_for_timeout(300); await pg.evaluate("window.requestAnimationFrame=()=>0"); await pg.wait_for_timeout(100); bad=0
        for j in await pg.evaluate("JETS.map(x=>x.id)"):
            for g,soll in ((999,3.182),(16,4.989)):
                h=await pg.evaluate(JS,[j,g]); 
                if abs(h-soll)>0.02: bad+=1; print("FALSCH",j,g,h)
        print("Sprung ok" if not bad else "Sprung FEHLER"); await b.close(); sys.exit(bad>0)
asyncio.run(main())
