"""Koop-Signale auf zwei Geräten: Karte, Level, Bildrand, Ergebnis (Server lokal nötig, Bilder nach /tmp/s2)"""
from koop import *
async def main():
    bauen(); n=[0]
    async with Lauf(874,402) as L:
        A,B,code=await zwei(L,874,402); await B.evaluate("()=>{ const s='cat'; curSkin=()=>s; mpSendPresence(true); }"); await A.wait_for_timeout(700)
        for g in (A,B): await g.evaluate("()=>{ window.LS=[]; const s=sgSend, q=sgGot; sgSend=function(i){ LS.push(['weg',i,mpClock()|0]); s(i); }; sgGot=function(n,i){ const o=SGS.got; q(n,i); if(SGS.got!==o) LS.push(['da',i,mpClock()|0]); }; }")
        async def tipp(g,i=None):
            b=await g.evaluate("i=>{ if(i==null){ const b=sgGeom(); return [b.x/DPR,b.y/DPR]; } const c=sgChips()[i]; return [(c.x+c.w/2)/DPR,(c.y+c.h/2)/DPR]; }",i); await g.mouse.click(*b)
        f=[]
        async def s(*g):
            for q in g: n[0]+=1; p=f'/tmp/s2/sg{n[0]}.png'; await q.screenshot(path=p); f.append(p)
        # Karte
        await tipp(A); await A.wait_for_timeout(350); await s(A); await tipp(A,2); await A.wait_for_timeout(420); await s(A,B)
        await start(A,B,'1-3'); await A.wait_for_timeout(3800); await s(A)
        await B.evaluate("()=>{ P.x=P.ox=P.x+3; }"); await A.wait_for_timeout(500); await tipp(B); await B.wait_for_timeout(300); await s(B); await tipp(B,0); await tipp(A); await A.wait_for_timeout(60); await tipp(A,4); await A.wait_for_timeout(450); await s(A,B)
        await B.evaluate("()=>{ P.x=P.ox=P.x+40; P.inv=9; P.y=P.oy=6; }"); await A.wait_for_timeout(2600); await tipp(B); await tipp(B,3); await A.wait_for_timeout(350); await s(A)
        for k in range(4):
            await A.wait_for_timeout(750); await A.keyboard.press(str(k+1))
        await A.wait_for_timeout(500); a=await A.evaluate("()=>LS"); b=await B.evaluate("()=>LS"); print(a,b); print("ok" if [q[1] for q in a if q[0]=="da"]==[q[1] for q in b if q[0]=="weg"] and [q[1] for q in b if q[0]=="da"]==[q[1] for q in a if q[0]=="weg"] else "FEHLER: Zurufe kommen nicht an")
        for g in (A,B): await g.evaluate("()=>{ P.inv=9; const c=coRk(coRkNr()); P.x=P.ox=c.x-1; P.y=P.oy=c.y-0.2; P.vy=0; P.dead=false; }")
        await A.wait_for_timeout(1500); await s(A,B); await A.wait_for_timeout(4000); print(await A.evaluate("()=>[state,sgOn()]")); print([await g.evaluate("()=>JSON.stringify([save.levels['1-3'],bzMine()])") for g in (A,B)]); await tipp(A); await A.wait_for_timeout(200); await tipp(A,4); await tipp(B); await tipp(B,2); await A.wait_for_timeout(450); await s(A,B)
        bogen(f,'/tmp/s2/sig.png',2,874); print(L.fehler[:4])
asyncio.run(main())
