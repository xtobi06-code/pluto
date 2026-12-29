"""Blitzt beim Beitreten das Party-Menü auf? Zwei Geräte, echte Leitung mit Verzögerung; zählt jedes gezeichnete Bild beim Gast. Server lokal nötig wie bei koop.py.
python3 beitritt.py [Ordner für Bilder]"""
from gemeinsam import *
import koop
async def main():
    bauen(); O=[a for a in sys.argv[1:] if not a.isdigit()]
    async with Lauf(874,402) as L:
        A,B,code=await koop.zwei(L,874,402); schlecht=0
        for art in ("coop","party","niemand"):
            for g in (B,A): await g.evaluate("async()=>{ if(MP.room) await mpLeaveRoom(true); toMenu(); CO.want=0; }")
            await A.wait_for_timeout(600)
            if art!="niemand": await A.evaluate("a=>{ if(a==='coop'){ goMap(); coInvite(); } else { showParty(); ptInviteCard(); } }",art); await A.wait_for_timeout(1800); code=await A.evaluate("()=>MP.code")
            else: code="QQZZ"
            await B.evaluate("""()=>{ window.BL=[]; const t0=performance.now(); window.PMN=0; if(!window.PMO){ PMO=1; const f=ptFoot; ptFoot=function(...a){ PMN++; return f(...a); }; const s=srMenu; srMenu=function(...a){ PMN++; return s(...a); }; const p=frameIn; frameIn=function(n){ PMN=0; p(n); BL.push([Math.round(performance.now()-window.B0),state,PMN>0?1:0,MP.cfg?MP.cfg.m:'-',typeof JN!=='undefined'&&JN.f>0?1:0]); }; } window.B0=t0; }""")
            b=B.evaluate("c=>{ frJoin(c); }",code); await b
            for i in range(3 if art!="niemand" else 1):
                if O: await B.screenshot(path=f"{O[0]}/{art}{i}.png")
            await B.wait_for_timeout(1500)
            if O: await B.screenshot(path=f"{O[0]}/{art}9.png")
            await B.wait_for_timeout(7500 if art=="niemand" else 1500)
            r=await B.evaluate("()=>BL"); z=[]
            for t,s,m,c,f in r:
                k=(s,"Menü" if m else "leer" if s=="party" else "",c)
                if not z or z[-1][0]!=k: z.append([k,t,0])
                z[-1][2]+=1
            falsch=sum(1 for t,s,m,c,f in r if m and c!="party") if art!="niemand" else 0; schlecht+=falsch
            print(art,"falsche Menübilder",falsch,"| Verlauf",[(*k,f"ab {t} ms",f"{n} Bilder") for k,t,n in z])
        print("Fehler",schlecht,list(dict.fromkeys(L.fehler))[:5])
if __name__=="__main__": asyncio.run(main())
