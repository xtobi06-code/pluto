"""Kontaktbogen durch ein Level: python3 level.py 13-1 [Bilder] [Breite] [Höhe] ; „karte 12“ zeigt die Weltkarte, „boss 13-F“ den Bosskampf als Filmstreifen, „sterne“ die Sternkarte."""
import asyncio, os, sys, base64, io
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
SEITE = os.environ.get("PLUTO_SEITE", "file:///home/claude/pluto/pluto.html"); ZIEL = os.environ.get("PLUTO_BILDER", "/tmp/pluto-bilder"); os.makedirs(ZIEL, exist_ok=True)
VOR = r"""()=>{ DEV=true; audioInit=()=>{}; for(const k in SFX) SFX[k]=()=>{}; if(typeof SFX2!=='undefined') for(const k in SFX2) SFX2[k]=()=>{}; window.requestAnimationFrame=()=>0; let u=performance.now(); performance.now=()=>u; window.__v=ms=>{ u+=ms; }; window.__f=(n)=>{ for(let i=0;i<n;i++){ __v(16.7); frameIn(performance.now()); } };
 window.__o=(i)=>{ const x=2+(L.W-6)*i, vis=[]; let y; for(y=2;y<L.H-1;y++) if(solidAt(Math.floor(x),y)||tch(Math.floor(x),y)==='-') break; if(y>=L.H-1){ P.x=P.ox=x; P.y=P.oy=L.H-6; } else { P.x=P.ox=x; P.y=P.oy=y-0.01; } P.vx=P.vy=0; P.dead=false; P.inv=99; L.lives=9; state='play'; banner=0; P.wait=false; cam.x=Math.max(0,x-9); }; }"""
async def main():
    a = sys.argv[1:]; art = a[0]
    if art in ("karte", "boss"): was = a[1]; rest = a[2:]
    else: was = art; rest = a[1:]
    n = int(rest[0]) if rest else 12; w = int(rest[1]) if len(rest) > 1 else 844; h = int(rest[2]) if len(rest) > 2 else 390
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox"]); pg = await b.new_page(viewport={"width": w, "height": h})
        er = []; pg.on("pageerror", lambda e: er.append(str(e)[:300])); await pg.goto(SEITE); await pg.wait_for_timeout(900); await pg.evaluate(VOR); B = []
        async def bild(): B.append(Image.open(io.BytesIO(await pg.screenshot())).convert("RGB"))
        if art == "karte":
            await pg.evaluate("w=>{ startMapWorld(w); __f(40); }", int(was)-1) if await pg.evaluate("()=>typeof startMapWorld==='function'") else print("keine Karte")
            await bild()
        elif art == "boss":
            await pg.evaluate("id=>{ startLevel(decodeLevel(LEVELS[LV_BY_ID[id]]),{idx:LV_BY_ID[id]}); const b=L.boss; state='play'; P.wait=false; banner=0; if(L.fort&&typeof fortGo==='function') fortGo(false); P.x=P.ox=b.x-5; __f(60); }", was)
            for i in range(n):
                await pg.evaluate("""i=>{ const b=L.boss; for(let f=0;f<34;f++){ P.inv=99; P.dead=false; L.lives=9; if(b) P.x=(L.boss.ax0+L.boss.ax1)/2-3; if(state!=='play') state='play'; if(b&&i===4&&f===0&&b.hp>2) b.hp-=4; __f(1); } }""", i); await bild()
        else:
            await pg.evaluate("id=>{ startLevel(decodeLevel(LEVELS[LV_BY_ID[id]]),{idx:LV_BY_ID[id]}); }", was)
            for i in range(n): await pg.evaluate("i=>{ __o(i); __f(6); }", i/max(1, n-1)); await bild()
        sp = 3 if len(B) > 2 else max(1, len(B)); k = 640/w if len(B) > 1 else 1; W = Image.new("RGB", (int(w*k)*sp, int(h*k)*((len(B)+sp-1)//sp)))
        for i, q in enumerate(B): W.paste(q.resize((int(w*k), int(h*k))), (int(w*k)*(i % sp), int(h*k)*(i//sp)))
        f = f"{ZIEL}/{art}-{was}.png"; W.save(f); print(f, "Fehler:", er[:5], await pg.evaluate("()=>typeof frameBad!=='undefined'&&!!frameBad")); await b.close()
asyncio.run(main())
