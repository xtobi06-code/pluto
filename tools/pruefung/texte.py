"""Sucht in allen Menüs und Anzeigen nach Texten, die sich überdecken, aus dem Bild laufen oder unter einem Knopf verschwinden.
python3 texte.py  (mehrere Bildgrößen, Kontaktbogen /tmp/pluto_bilder/texte.png)"""
from gemeinsam import *
FANG="""()=>{ const C=CanvasRenderingContext2D.prototype, F=C.fillText; window.__t=[]; window.__an=false; C.fillText=function(s,x,y,m){ if(window.__an&&this===cx&&this.globalAlpha>0.35&&String(s).trim().length){ const M=this.getTransform(), w=this.measureText(s), A=w.actualBoundingBoxLeft, B=w.actualBoundingBoxRight, u=w.actualBoundingBoxAscent, d=w.actualBoundingBoxDescent; if(Math.abs(M.b)<0.02){ const x0=M.a*(x-A)+M.e, x1=M.a*(x+B)+M.e, y0=M.d*(y-u)+M.f, y1=M.d*(y+d)+M.f; __t.push([String(s),x0,y0,x1,y1]); } } return F.apply(this,arguments); };
 window.pruef=()=>{ __t=[]; __an=true; frameIn(last+33.4); __an=false; const o=[], T=__t, W=SW, H=SH; const U=T.filter((a,i)=>a[3]>-W&&a[1]<2*W&&!T.some((b,j)=>j>i&&b[0]===a[0]&&Math.abs(b[1]-a[1])<W*0.02&&Math.abs(b[2]-a[2])<H*0.02)); for(let i=0;i<U.length;i++){ const a=U[i], aw=a[3]-a[1], ah=a[4]-a[2]; if(aw<2||ah<2) continue; if(a[3]<-W||a[1]>2*W) continue; /* nur gemessen, nicht gezeichnet */ if(a[1]<-2||a[3]>W+2||a[4]>H+2||a[2]<-2) if(a[3]>4&&a[1]<W-4&&a[4]>4&&a[2]<H-4) o.push('Rand: '+a[0]); for(let j=i+1;j<U.length;j++){ const b=U[j], x=Math.min(a[3],b[3])-Math.max(a[1],b[1]), y=Math.min(a[4],b[4])-Math.max(a[2],b[2]); if(x>3&&y>Math.min(ah,b[4]-b[2])*0.3) o.push('Überdeckt: '+a[0]+' | '+b[0]); } } return [...new Set(o)]; }; }"""
async def main():
    bauen(); f=[]
    async with Lauf(844,390) as L:
        for w,h,s in ((844,390,47),(667,375,0),(932,430,59),(1024,768,0),(1180,820,0)):
            pg=await L.seite(w=w,h=h); await pg.evaluate("s=>{ SAFE=s; const r=resize; resize=function(){ r(); SAFE=s; }; window.takt=n=>{ for(let i=0;i<n*30;i++) frameIn(last+33.4); }; for(const W of WORLDS) for(const id of W.ids) save.levels[id]={stars:[1,1,1],done:true,bestTime:142.3,bestCoins:9}; save.coins=1234; MP.name='Maximiliano123'; }",s); await pg.evaluate(FANG)
            sc=[("Titel","toMenu()"),("Auswahl","showModes()"),("Party Brett","MODES[1].go(); PT.mode='board'"),("Party Mix","PT.mode='mix'"),("Party Einzeln","PT.mode='free'"),("Trap Lab","srOpen('lab')"),("Showdown","srOpen('show')"),("Comet Chase","srOpen('chase')"),("acht Spieler","ptBots([1,2,3,0,1,2,3].map(v=>ptNewBot(v)))")]
            sc+=[(f"System {i}",f"MAP.w={i}; goSolar(); takt(1)") for i in (0,7,13,14,18,22,26,29)]+[(f"Karte {i+1}",f"MAP.w={i}; MAP.cur=MAP.sel=6; goMap(); takt(1)") for i in range(0,30,1 if "alles" in sys.argv else 3)]
            sc+=[(f"Hangar {t}",f"showHangar({t!r}); takt(0.6)") for t in ("","equip","skins","weapons","shop","path","boss","boss2")]
            sc+=[("Level","MAP.w=0; MAP.cur=MAP.sel=0; goMap(); mapStart(); takt(0.4)"),("Pause","paused=true"),("Ende","paused=false; L.stars=[true,true,true]; const F=ents.find(e=>e.k==='rocket'); P.wait=false; P.x=F.x; P.y=F.y-0.1; takt(8)"),("Aus","loadLevel(0); takt(0.3); L.lives=1; P.wait=false; die(); takt(4)")]
            for n,js in sc:
                try: await pg.evaluate("()=>{ "+js+" }"); q=await pg.evaluate("()=>pruef()")
                except Exception as e: q=["FEHLER "+str(e).split("\n")[0][:140]]
                if q: print(f"{w}x{h} {n}:",q[:6]); fn=f"{BILDER}/tx-{w}-{len(f)}.png"; await pg.screenshot(path=fn); f.append(fn)
        print("Fehler",list(dict.fromkeys(L.fehler))[:5])
    bogen(f[:40],f"{BILDER}/texte.png",4,480); print(len(f))
asyncio.run(main())
