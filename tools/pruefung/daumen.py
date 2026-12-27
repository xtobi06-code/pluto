"""Steuerung mit echten Berührungen: zwei Daumen, Wechsel über die Mitte, Daumen schon vor dem Start auf dem Glas, sehr kurze Tipper, Finger am Rand, abgebrochene Berührung."""
from gemeinsam import *
async def main():
    bauen(); gut=True
    async with Lauf(844,390) as L:
        c=await L.b.new_context(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,device_scale_factor=2); pg=await c.new_page(); F=[]; pg.on("pageerror",lambda e:F.append(str(e)[:200])); await pg.goto("file://"+SEITE); await pg.wait_for_timeout(900)
        await pg.evaluate("""()=>{ const F=new Map(); window.TT=(art,id,x,y)=>{ const mk=()=>new Touch({identifier:id,target:cv,clientX:x,clientY:y}); const t=art==='touchend'||art==='touchcancel'?F.get(id):mk(); if(art==='touchend'||art==='touchcancel') F.delete(id); else F.set(id,t); cv.dispatchEvent(new TouchEvent(art,{changedTouches:[t],touches:[...F.values()],targetTouches:[...F.values()],bubbles:true,cancelable:true})); }; }""")
        async def ab(i,x,y): await pg.evaluate("a=>TT(...a)",["touchstart",i,x,y])
        async def zu(i,x,y): await pg.evaluate("a=>TT(...a)",["touchmove",i,x,y])
        async def hoch(i,art="touchend"): await pg.evaluate("a=>TT(...a)",[art,i])
        st=lambda: pg.evaluate("()=>{ const q=readInput(); return [q.left?1:0,q.right?1:0,q.jumpHeld?1:0,Math.round(P.vx*10)/10,P.ground?1:0]; }")
        def soll(n,ok,z):
            nonlocal gut; gut&=bool(ok); print("ok  " if ok else "FEHLER",n,z)
        await pg.evaluate("()=>{ save.tut={run:1,jump:1,dbl:1}; startLevel(decodeLevel(LEVELS[LV_BY_ID['1-1']]),{}); P.wait=false; }"); await pg.wait_for_timeout(1200)
        g=await pg.evaluate("()=>{ const g=ctrlGeom(); return [g.lx/DPR,g.rx/DPR,g.y/DPR,g.jx/DPR,g.jy/DPR]; }"); lx,rx,y,jx,jy=g; mid=(lx+rx)/2
        await ab(1,rx,y); await pg.wait_for_timeout(120); s=await st(); soll("rechts halten",s[1] and not s[0] and s[3]>3,s)
        n0=await pg.evaluate("()=>{ window.SP=0; const o=onJump; onJump=function(){ SP++; o(); }; return 0; }")
        await ab(2,jx,jy); await hoch(2); await pg.wait_for_timeout(60); n=await pg.evaluate("SP"); s=await st(); soll("kurzer Tipper springt, rechts bleibt",n==1 and s[1],[n,s])
        await pg.wait_for_timeout(900); await zu(1,lx,y); await pg.wait_for_timeout(60); s=await st(); soll("Daumen nach links schieben",s[0] and not s[1],s)
        await zu(1,mid+1.5,y); s=await st(); soll("knapp über der Mitte bleibt links",s[0] and not s[1],s)
        await zu(1,mid-40,y); await ab(3,rx,y); s=await st(); soll("zweiter Daumen links: letzter gilt",s[1] and not s[0],s); await hoch(3); s=await st(); soll("wieder der erste",s[0] and not s[1],s)
        await zu(1,3,388); s=await st(); soll("bis an den Bildschirmrand",s[0],s); await hoch(1); s=await st(); soll("losgelassen",not s[0] and not s[1],s)
        await ab(1,rx,y); await ab(2,jx,jy); await ab(3,jx-60,jy-50); await hoch(2); s=await st(); soll("dritter Finger hält Sprung",s[1] and s[2],s); await hoch(3); await hoch(1)
        await pg.evaluate("()=>{ paused=true; uiButtons=[]; }"); await ab(1,rx,300); await pg.evaluate("()=>{ paused=false; }"); await pg.wait_for_timeout(60); await zu(1,rx+3,301); await pg.wait_for_timeout(60); s=await st(); soll("Daumen lag schon in der Pause auf dem Glas",s[1],s); await hoch(1,"touchcancel"); s=await st(); soll("abgebrochene Berührung läuft nicht weiter",not s[1],s)
        await ab(1,rx,y); await pg.evaluate("()=>{ paused=true; }"); await pg.wait_for_timeout(80); await hoch(1); await pg.evaluate("()=>{ paused=false; }"); await pg.wait_for_timeout(60); s=await st(); soll("in der Pause losgelassen",not s[1],s)
        print("ALLES GUT" if gut and not F else "PROBLEME",F[:4])
asyncio.run(main())
