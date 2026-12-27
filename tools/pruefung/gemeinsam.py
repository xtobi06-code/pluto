# Gemeinsames Gerüst der Prüfungen: baut die Einzeldatei, öffnet sie ohne Bildschirm und stellt Hilfen bereit.
import asyncio, os, subprocess, sys
from playwright.async_api import async_playwright
HIER = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(HIER))
SEITE = os.environ.get("PLUTO_SEITE", "/tmp/pluto_pruefung.html"); BILDER = os.environ.get("PLUTO_BILDER", "/tmp/pluto_bilder"); os.makedirs(BILDER, exist_ok=True)
CHROME = os.environ.get("CHROME", "/usr/bin/google-chrome")
def bauen(): subprocess.run([sys.executable, os.environ.get("PLUTO_QUELLE", REPO) + "/tools/einzeldatei.py", SEITE], check=True, stdout=subprocess.DEVNULL)  # PLUTO_QUELLE: andere Fassung zum Vergleich
VOR = """()=>{ DEV=true; audioInit=()=>{}; MP.name='Tobi'; window.requestAnimationFrame=()=>0; hiss=()=>{}; for(const k in SFX) SFX[k]=()=>{};
 window.fr=()=>{ const D=1/60; mpTick(D); if(state==='play'&&mpCanStep()){ acc+=D; while(acc>=TICK){ step(); acc-=TICK; } } else acc=0; };
 window.bild=(s=0.034)=>{ for(let i=0;i<Math.max(1,s*30);i++) frameIn(last+33.4); };
 window.go=(id,bl,ps,sd=4711,o)=>{ PT.bl=bl.map(v=>typeof v==='number'?ptNewBot(v):v); PT.free=null; PT.mode='mix'; ptSoloStart(); const pa=ptNext(0,3,{},sd,o); pa.g=PT_GAMES.findIndex(q=>q.id===id); if(ps) pa.ps=ps; pa.t0=ptClock()+200; mpHostSet({pa}); };
 /* spielt für mich auf dem Brett: dieselben Entscheidungen wie ein Roboter */
 window.brettIch=(sk=2)=>{ const b=MP.cfg&&MP.cfg.bd; if(!b||MP.cfg.pa||b.o[b.i]!=='me'||(PT.bq&&PT.bq[0]===b.sq)) return; const q=pbBot(b,'me',{skill:sk}); if(q) pbSay(q[1],q[2],q[3]); };
 /* steuert mich in einem Minispiel mit dem Verstand eines Roboters */
 window.spielIch=(v=1)=>{ if(!PT.cur||PT.T<0||P.dead) return; const G=PT.cur.G, hb=window.HB&&window.HB.c===PT.cur?window.HB:(window.HB={c:PT.cur,skill:v,q:PT_Q[v],w1:Math.random()*2-1,w2:Math.random()*2-1,home:P.x,jumps:1,peer:ptMe(),log:[],n:0,cd:0,pb:[],pc:[]}); Object.assign(hb,{x:P.x,y:P.y,vx:P.vx,vy:P.vy,ground:P.ground,jumps:P.airJumps}); hb.k=(hb.k||0)+1; if(hb.k%4) return; let r={d:0}; try{ r=ptThink(PT.cur.S,PT.T,hb,ptMe(),G)||{d:0}; hb.in=r; }catch(e){ window.IFehler=(window.IFehler||new Set()).add(G.id+': '+e.message); } input.left=r.d<0; input.right=r.d>0; if(r.j){ input.jumpEdge=true; } if(r.f&&G.fire&&!G.use&&PT.T>=(hb.cd||0)){ hb.cd=PT.T+0.31+Math.max(0,2-v)*0.25; P.face=r.f; fire(); } if(G.fix&&G.fix(PT.cur.S,PT.T)&&Math.random()<0.08) input.jumpEdge=true; };
}"""
class Lauf:
    def __init__(s, w=858, h=395, dpr=1): s.w, s.h, s.dpr = w, h, dpr; s.fehler = []
    async def __aenter__(s):
        s.p = await async_playwright().start(); s.b = await s.p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"]); return s
    async def __aexit__(s, *a): await s.b.close(); await s.p.stop()
    async def seite(s, vor=True, w=None, h=None):
        pg = await s.b.new_page(viewport={"width": w or s.w, "height": h or s.h}, device_scale_factor=s.dpr); pg.on("pageerror", lambda e: s.fehler.append(str(e)[:200] + " @ " + str(getattr(e, "stack", ""))[:200]))
        await pg.goto("file://" + SEITE); await pg.wait_for_timeout(900)
        if vor: await pg.evaluate(VOR)
        return pg
def bogen(dateien, ziel, spalten=4, breite=430):
    from PIL import Image
    if not dateien: return
    im = [Image.open(f).convert("RGB") for f in dateien]; h = int(breite * im[0].height / im[0].width); W = Image.new("RGB", (spalten * (breite + 2), ((len(im) + spalten - 1) // spalten) * (h + 2)), (255, 255, 255))
    for i, q in enumerate(im): W.paste(q.resize((breite, h)), ((i % spalten) * (breite + 2), (i // spalten) * (h + 2)))
    W.save(ziel)
