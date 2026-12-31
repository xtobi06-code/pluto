#!/usr/bin/env python3
"""Schnellster Weg je Level (ohne Gegner) als Spur für muenzen.py. Aufruf: spuren.py ziel.json 13-1 13-2 … ; SEITE über PLUTO_SEITE_URL, Zeitgrenze LIM (Sekunden)."""
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import levelcheck as lc
from playwright.async_api import async_playwright
J = lc.JS; i = J.index("const LIM=window.__lim"); J = J[:i]+"""const B=search(false,window.__lim||120000); if(!B.fin) return {id,spur:null,n:B.nodes.size}; const path=[], seq=[]; let n=B.fin.n; while(n){ seq.push(n); n=n.par; } seq.reverse(); rest(seq[0].s); const rec=()=>path.push([P.x,P.y,P.ground]); for(let i=1;i<seq.length;i++){ rest(seq[i-1].s); sim(seq[i].m,rec); }
 return {id,n:B.nodes.size,spur:path.filter((q,i)=>i%5===0).map(q=>[+q[0].toFixed(1),+(q[1]-off).toFixed(1),q[2]?1:0])}; }"""
async def main():
    z = sys.argv[1]; res = json.load(open(z)) if os.path.exists(z) else {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox"])
        for k in sys.argv[2:]:
            pg = await b.new_page(viewport={"width": 844, "height": 390}); pg.set_default_timeout(0); await pg.goto(os.environ.get("PLUTO_SEITE_URL", "file:///home/claude/pluto/pluto.html")); await pg.wait_for_timeout(500)
            await pg.evaluate(f"window.__lim={float(os.environ.get('LIM', 120))*1000}")
            try: r = await pg.evaluate(J, k)
            except Exception as e: r = {"id": k, "spur": None, "fehler": str(e)[:200]}
            await pg.close(); print(k, r.get("n"), len(r["spur"]) if r["spur"] else r.get("fehler", "kein Weg"), flush=True)
            if r["spur"]: res[k] = r; json.dump(res, open(z, "w"))
asyncio.run(main())
