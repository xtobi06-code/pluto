"""Geht den Weg eines neuen Spielers: leerer Spielstand, echte Tipper bis ins erste Level, dann spielt der Autopilot die ersten Level zu Ende. Schreibt Bilder nach neu_*.png.
python3 neuling.py [Level, z. B. 1-1,1-2,1-F] [Breite] [Höhe]"""
import re
from gemeinsam import *
AUTO=re.search(r'JS = r"""(.*?)"""', open(HIER+"/aufnahme_level.py").read(), re.S).group(1)
async def main():
    a=sys.argv[1:]; lv=a[0].split(",") if a else ["1-1"]; w=int(a[1]) if len(a)>1 else 844; h=int(a[2]) if len(a)>2 else 390; bauen(); f=[]
    async with Lauf(w,h) as L:
        c=await L.b.new_context(viewport={"width":w,"height":h},has_touch=True,is_mobile=True,device_scale_factor=2); pg=await c.new_page(); pg.on("pageerror",lambda e:L.fehler.append(str(e)[:300])); await pg.goto("file://"+SEITE)
        async def foto(n): fn=f"{BILDER}/neu_{len(f):02d}_{n}.png"; await pg.screenshot(path=fn); f.append(fn)
        await pg.wait_for_timeout(500); await foto("start"); await pg.wait_for_timeout(1500); await foto("titel")
        await pg.evaluate("()=>{ const b=button; button=function(l,...a){ const n=uiButtons.length; b(l,...a); if(uiButtons[n]) uiButtons[n].lab=l; }; }"); await pg.wait_for_timeout(300)
        async def tipp(was,warte):
            q=await pg.evaluate("""w=>{ const b=typeof w==='string'?uiButtons.find(q=>q.lab===w)||uiButtons.find(q=>q.id===w):uiButtons[w]; return b?[(b.x+b.w/2)/DPR,(b.y+b.h/2)/DPR]:null; }""",was)
            if not q: print("kein Knopf",was,await pg.evaluate("()=>[state,uiButtons.map(b=>b.lab||b.id||'?')]")); return
            await pg.touchscreen.tap(*q); await pg.wait_for_timeout(warte)
        await tipp("Play",900); await foto("auswahl"); await tipp("camp",700); await foto("level"); await pg.wait_for_timeout(1300); await foto("level2")
        await pg.evaluate(VOR); await pg.evaluate("()=>{ DEV=false; }"); await pg.evaluate(AUTO.replace("dust=()=>{};",""))
        await pg.evaluate("""()=>{ window.KI=(id,sek,start)=>{ const HB=hitBoss; window.BOSS=id.endsWith('F'); if(start){ ZZ.z=5; startLevel(decodeLevel(LEVELS[LV_BY_ID[id]]),{idx:LV_BY_ID[id]}); P.wait=false; banner=0; if(BOSS&&L.fort&&typeof fortGo==='function') fortGo(false); } const A=BOSS?["r","J","d","w","u","l","L","f"]:["r","j","J","d","w","u","l"], B=BOSS?["r","J","l","L","w","f"]:["r","J","j","d","w"], N1=Math.round(TAKTE*0.22), N2=Math.round(TAKTE*0.5); let n=0; const end=sek/0.22; while(n++<end&&state==='play'&&!P.dead){ const s=SN(); let best=null,bs=-1e9; for(const a of A){ RS(s); TU(a,N1,cntK); if(P.dead) continue; const s2=SN(), va=WERT(); for(const b of B){ RS(s2); TU(b,N2,cntK); let v=WERT()-(a==='w'||a==='l'?0.25:0); if(v>bs){ bs=v; best=a; } } } RS(s); TU(best||'J',N1,cntK); } input.left=input.right=false; return [state,P.dead,P.x|0,L.W,L.coins,L.lives]; }; }""")
        for id in lv:
            first=True
            for i in range(60):
                q=await pg.evaluate("([id,s])=>KI(id,2,s)",[id,first]); first=False; await pg.evaluate("()=>{ paused=false; for(let i=0;i<14;i++){ const o=step; step=()=>{}; frameIn(last+33); step=o; } }"); await foto(id)
                if q[0]!="play" or q[1]: break
            print(id,i*2,"s",q)
            for k in range(3): await pg.evaluate("()=>{ for(let i=0;i<34;i++) frameIn(last+33); }"); await foto(id+"_ende")
        print("Fehler",list(dict.fromkeys(L.fehler))[:5])
    bogen(f,f"{BILDER}/neuling.png",4,640); print(len(f),f"{BILDER}/neuling.png")
asyncio.run(main())
