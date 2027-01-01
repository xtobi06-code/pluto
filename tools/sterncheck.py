#!/usr/bin/env python3
"""Kommt man an jeden Stern, und zwar so, dass man danach weiterleben kann? Baut auf levelcheck.py auf (echte Spielphysik, ohne Gegner).
Aufruf: python3 tools/sterncheck.py [ids | Welten] [--json datei]
wege  = Zahl verschiedener Stellungen (Ort, Tempo, Schwung der Lianen …), aus denen ein einziger Sprung den Stern holt UND lebend endet, von wo das Ziel erreichbar bleibt.
ab    = früheste Zeit in Schritten, zu der man am Stern ist; daraus macht sternfolge.py die Reihenfolge der Sterne.
anteil = von allen Sprüngen, die den Stern berühren, so viele gehen gut aus. Wenige Wege oder ein kleiner Anteil heißt: für Menschen Glückssache."""
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import levelcheck as lc
from playwright.async_api import async_playwright
def ers(s, a, b): assert s.count(a) == 1, (a, s.count(a)); return s.replace(a, b)
J = lc.JS
J = ers(J, "const got={}, cGot", "const TR=stars.map(()=>[]); let TI=null; const got={}, cGot")
J = ers(J, "rest(n.s); let st=0, hit=null;", "rest(n.s); let st=0, hit=null; TI=new Set();")
J = ers(J, "if(near(stars[i],0.8,0.9)){", "if(near(stars[i],0.7,0.8)){ TI.add(i);")          # etwas strenger als im Spiel
J = ers(J, "if(r<0) continue; const k=key()", "if(careful) for(const i of TI) TR[i].push([n.k,r<0?null:key(),Math.round(n.x*10)/10,Math.round(n.y),m,Math.round(n.c)]); if(r<0) continue; const k=key()")
i = J.index("/* Umweg: Stellen"); J = J[:i]+"""out.stars.forEach((s,i)=>{ const g=TR[i].filter(q=>q[1]&&dF.has(q[1])); s.wege=new Set(g.map(q=>q[0])).size; { const h=g.length?g:TR[i].filter(q=>q[1]); s.ab=h.length?h.reduce((a,q)=>Math.min(a,q[5]),1e9):null; } s.anteil=TR[i].length?+(g.length/TR[i].length).toFixed(2):0; s.von=[...new Set(g.map(q=>Math.round(q[2])+','+(q[3]-off)))].slice(0,6); const b=new Set(); for(const q of TR[i]) b.add(q[0]); s.nah=b.size; }); out.ms=Math.round(performance.now()-T0); return out; }"""
async def main():
    a = sys.argv[1:]; js = None
    if "--json" in a: k = a.index("--json"); js = a[k+1]; del a[k:k+2]
    ids = []; [ids.extend([f"{t}-{k}" for k in "123456"] if t.isdigit() else [t]) for t in ",".join(a).split(",") if t]; ids = ids or [f"{w}-{k}" for w in range(1, 15) for k in "123456"]; res = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"]); q = list(ids)
        async def work():
            while q:
                i = q.pop(0); pg = await b.new_page(viewport={"width": 844, "height": 390}); pg.set_default_timeout(0); await pg.goto(os.environ.get("PLUTO_SEITE_URL", "file:///home/claude/pluto/pluto.html")); await pg.wait_for_timeout(400); await pg.evaluate(f"window.__lim={int(os.environ.get('LIM', 75))*1000}")
                try: r = await pg.evaluate(J, i)
                except Exception as e: r = {"id": i, "fehler": str(e)[:200], "stars": []}
                await pg.close(); res[i] = r
                if js: json.dump(res, open(js, "w"))
                print(i.ljust(5), f"{r.get('ms', 0)//1000:3d}s", "offen" if r.get("open") else "     ", "Ziel" if r.get("fin") else "ZIEL NICHT ERREICHT", " | ".join(f"*{s['x']},{s['y']} wege {s['wege']} anteil {s['anteil']}{'  <<<' if s['wege'] < 4 else ''}" for s in sorted(r["stars"], key=lambda s: s["x"])), r.get("fehler", ""), flush=True)
        await asyncio.gather(work(), work()); await b.close()
if __name__ == "__main__": asyncio.run(main())
