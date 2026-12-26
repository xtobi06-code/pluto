"""Spielt die großen Modi: python3 modi.py lab|show|chase [Stufen, z. B. 1,2,3] [Punkte] [Bilder je Runde] [Breite] [Höhe]
Meldet Fehler, stehende Abläufe und je Runde, wer was erreicht hat; schreibt einen Kontaktbogen."""
import sys
from gemeinsam import *
async def main():
    a=sys.argv[1:]; m=a[0]; bots=[int(q) for q in (a[1] if len(a)>1 else "1,2,3").split(",")]; pkt=int(a[2]) if len(a)>2 else 0; nb=int(a[3]) if len(a)>3 else 8; w=int(a[4]) if len(a)>4 else 844; h=int(a[5]) if len(a)>5 else 390
    bauen(); f=[]
    async with Lauf(w,h) as L:
        pg=await L.seite()
        await pg.evaluate("""([m,bots,p])=>{ SAFE=47; PT.bl=bots.map(v=>ptNewBot(v)); PT.free=null; PT.mode=m; if(p) PT.gv[m]=p; ptSoloStart(); window.__alt=null; window.__b=0;
          window.lauf=(s,ich)=>{ for(let i=0;i<s*60;i++){ if(ich!=null&&PT.cur&&PT.cur.me.out==null&&PT.cur.me.done==null&&state==='play') spielIch(ich); fr(); if(i%12===0){ PT.cur&&bild(0.01); } } }; }""",[m,bots,pkt or None])
        runden=0; last=-1; still=0; await pg.evaluate("()=>{ lauf(1.6); bild(0.03); }"); await pg.screenshot(path=f"{BILDER}/m_intro.png"); f.append(f"{BILDER}/m_intro.png")
        for i in range(4000):
            q=await pg.evaluate("""()=>{ if(!MP.cfg||!MP.cfg.pa) return null; const pa=MP.cfg.pa; return {r:pa.r,T:PT.T,go:srGo(),len:PT.cur?PT.cur.G.len:0,ph:ptPhase(),st:state,over:MP.over,sc:MP.cfg.sr.sc,hd:MP.cfg.sr.hd,nt:MP.cfg.sr.nt,s:PT.cur?PT.cur.ids.map(id=>{ const z=ptStat(mpParticipants().find(p=>p.peer===id)||{peer:id,pres:{}}); return [id,z.out,z.done]; }):[]}; }""")
            if q is None or q["over"] or q["st"]=="party": break
            if q["ph"]=="res" and last!=q["r"]:
                last=q["r"]; runden+=1; print("Runde",q["r"]+1,"go",q["go"],"T",round(q["T"],1),q["hd"],q["sc"],[(k[0],round(k[1]-q["go"],1) if k[1] is not None and k[1]>0 else None,round(k[2]-q["go"],1) if k[2] is not None else None) for k in q["s"]])
                await pg.evaluate("()=>{ lauf(2.6,2); bild(0.03); }"); fn=f"{BILDER}/m_{runden}_res.png"; await pg.screenshot(path=fn); f.append(fn)
                if len(f)>nb*4+4: nb=0
                continue
            if nb and runden<4 and q["ph"]!="res" and i%3==0: fn=f"{BILDER}/m_{runden}_{i}.png"; await pg.evaluate("()=>bild(0.03)"); await pg.screenshot(path=fn); f.append(fn)
            await pg.evaluate("()=>lauf(1.5,2)")
        await pg.evaluate("()=>{ for(let i=0;i<60;i++) frameIn(last+33.4); }"); await pg.screenshot(path=f"{BILDER}/m_ende.png"); f.append(f"{BILDER}/m_ende.png")
        print("Runden",runden,"Zustand",await pg.evaluate("()=>[state,PT.view,PT.win&&PT.win.map(q=>[q.n,q.v,q.rk])]")); print("Fehler",list(dict.fromkeys(L.fehler))[:6], await pg.evaluate("()=>typeof frameBad!=='undefined'&&frameBad?String(window.__fehler||'Zeichenfehler'):''"))
    bogen(f[:32],f"{BILDER}/modi-{m}.png",3,640); print(f"{BILDER}/modi-{m}.png")
asyncio.run(main())
