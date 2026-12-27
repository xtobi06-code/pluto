import sys
from gemeinsam import *
# schnelle Wechsel zwischen allen Bildschirmen, Themen und Größen in Echtzeit; jeder Zeichenfehler zählt
"""Schnelle Wechsel zwischen allen Bildschirmen und Bildgrößen, zählt jeden Zeichenfehler."""
async def main():
    bauen()
    async with Lauf(844,390,2) as L:
        pg=await L.seite(vor=False); await pg.evaluate("""()=>{ DEV=true; window.ERR=[]; const f=frameIn; frameIn=function(n){ try{ return f(n); }catch(e){ ERR.push(state+': '+String(e.stack||e).slice(0,260)); throw e; } }; }""")
        import random; random.seed(5)
        for i in range(70):
            await pg.evaluate("""i=>{ const r=[()=>{ const id=LEVELS[(i*37)%LEVELS.length].id; startLevel(decodeLevel(LEVELS[LV_BY_ID[id]]),{idx:LV_BY_ID[id]}); P.wait=false; },()=>{ toMenu(); state='hangar'; },()=>{ PT.bl=[ptNewBot(1),ptNewBot(2)]; PT.free=null; PT.mode=['mix','board','show','lab','chase'][i%5]; ptSoloStart(); },()=>{ toMenu(); showModes(); },()=>{ toMenu(); MAP.w=i%14; MAP.cur=MAP.sel=0; goMap(); },()=>{ toMenu(); goSolar(); },()=>toMenu()]; r[(i*5+(i>>2)+(i>34?1:0))%r.length](); }""",i)
            if i%9==0: await pg.set_viewport_size({"width":[844,667,932,1024][i//9%4],"height":[390,375,430,768][i//9%4]})
            await pg.wait_for_timeout(random.choice([120,400,900,3000]))
        print("Fehler",await pg.evaluate("()=>[ERR.length,[...new Set(ERR)].slice(0,5)]"),L.fehler[:3])
asyncio.run(main())
