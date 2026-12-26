import sys
from gemeinsam import *
"""Welche Töne laufen, wenn Pluto nur dasteht? Meldet Töne, deren Quelle nicht im Bild ist."""
async def main():
    bauen()
    async with Lauf(844,390) as L:
        pg=await L.b.new_page(viewport={"width":844,"height":390}); await pg.goto("file://"+SEITE); await pg.wait_for_timeout(900)
        await pg.evaluate("()=>{ DEV=true; audioInit=()=>{}; window.requestAnimationFrame=()=>0; hiss=()=>{ TT['hiss']=(TT['hiss']||0)+1; }; window.TT={}; for(const [n,o] of [['SFX',SFX],['SFX2',typeof SFX2!=='undefined'?SFX2:{}]]) for(const k in o) o[k]=()=>{ TT[k]=(TT[k]||0)+1; }; drawWorld=drawHUD=()=>{}; }")
        ids=await pg.evaluate("()=>LEVELS.map(l=>l.id).filter(i=>!i.endsWith('F'))")
        for id in ids:
            r=await pg.evaluate("""id=>{ startLevel(decodeLevel(LEVELS[LV_BY_ID[id]]),{idx:LV_BY_ID[id]}); P.wait=false; TT={}; let tot=0; for(let i=0;i<60*20;i++){ const d=P.dead; P.inv=9; frameIn(last+16.7); if(P.dead&&!d) tot++; } const o={}; for(const k in TT) if(TT[k]>=3) o[k]=TT[k]; return [tot,o]; }""",id)
            if r[1]: print(id,"Tode",r[0],r[1])
        print(L.fehler)
asyncio.run(main())
