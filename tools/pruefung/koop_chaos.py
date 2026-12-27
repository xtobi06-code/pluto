"""Zu zweit mit schlechter Leitung: python3 koop_chaos.py [Dauer s] [Zufallszahl]
Alle paar Sekunden trifft es ein Gerät: Leitung reißt ab, Handy steht still, App im Hintergrund, Seite neu geladen. Danach müssen beide wieder dieselbe Welt haben."""
from koop import *
import random
STAND2="""()=>JSON.stringify({on:coOn()&&CO.on,st:state,k:CO.k,al:coOn()?coAlone():null,h:MP.host,q:CO.q,t:ents.filter(e=>e.k==='enemy'&&e.alive&&e.id!=null).map(e=>e.id).join(),m:ents.filter(e=>e.k==='coin'&&!e.gone).map(e=>e.id).join(),c:L&&L.coins,s:L&&L.stars.map(Number).join(''),l:L&&L.lives,ch:L&&L.check&&L.check.x,g:L?[...L.grid].reduce((h,v)=>(h*31+v)|0,7):0,n:MP.room?mpParticipants().length:0,F:window.KF||''})"""
async def main():
    d=int(sys.argv[1]) if len(sys.argv)>1 else 120; rz=random.Random(int(sys.argv[2]) if len(sys.argv)>2 else 1); bauen(); schlecht=[]
    async with Lauf(640,300) as L:
        A,B,code=await zwei(L); G={"Anna":A,"Ben":B}; H="()=>{ coHearts=()=>{ if(L) L.lives=4; }; }"
        for g in G.values(): await g.evaluate(SPION); await g.evaluate(H)
        await A.evaluate("()=>{ for(const l of LEVELS) save.levels[l.id]={stars:[false,false,false],done:true,bestTime:60,bestCoins:0}; mpSendPresence(true); }"); await B.evaluate("()=>{ for(const l of LEVELS) save.levels[l.id]={stars:[false,false,false],done:true,bestTime:60,bestCoins:0}; mpSendPresence(true); }"); await A.wait_for_timeout(700); LV=os.environ.get("LEVEL","1-4"); await A.evaluate("([w,k])=>{ MAP.w=w; MAP.cur=MAP.sel=k; coStart(w,k); }",[int(LV.split("-")[0])-1,int(LV.split("-")[1])-1]); await A.wait_for_timeout(2500); t0=time.time(); naechst=6; ruhe=0; ung={}; er=[]; runden=0; S0=None
        while time.time()-t0<d:
            t=time.time()-t0; await A.wait_for_timeout(400)
            try: S={n:json.loads(await g.evaluate(STAND2)) for n,g in G.items()}
            except Exception as e: continue
            a,b=S["Anna"],S["Ben"]; z=[(s["on"],s["st"],s["al"],s["h"],s["n"],s["q"]) for s in (a,b)]
            if z!=S0: print("  ",round(t,1),z); S0=z
            if a["on"] and a["st"] in ("over","complete") or b["on"] and b["st"] in ("over","complete"):
                runden+=1; w=next((g for n,g in G.items() if S[n]["h"]),A); await A.wait_for_timeout(1500)
                try: await w.evaluate("()=>{ const o=MP.hcfg.co; mpHostSet({ph:'lobby',back:1}); setTimeout(()=>coStart(0,(o.s+1)%6),900); }")
                except Exception: pass
                ruhe=t+6; continue
            if a["st"]=="map"==b["st"] and a["n"]==2==b["n"] and t>ruhe: await next((g for n,g in G.items() if S[n]["h"]),A).evaluate("()=>coStart(0,3)"); ruhe=t+6
            if t>ruhe and (a["on"] or b["on"] or a["n"]!=b["n"]):
                for k in ("on","q","t","m","c","s","l","ch","g","n"):
                    if a[k]!=b[k]:
                        ung.setdefault(k,t)
                        if t-ung[k]>4:
                            schlecht.append((round(t),k,er[-1:],str(a[k])[-60:],str(b[k])[-60:]))
                            if k=="g" and a["on"] and b["on"]:
                                T=[await g.evaluate("()=>[L.W,[...L.grid],Object.keys(L.crumb||{})]") for g in G.values()]; print("Feld",[(i%T[0][0],i//T[0][0],chr(x),chr(y)) for i,(x,y) in enumerate(zip(T[0][1],T[1][1])) if x!=y][:6],T[0][2],T[1][2])
                            ung[k]=t+1e9
                    else: ung.pop(k,None)
            else: ung={}
            if t>naechst:
                n=rz.choice(list(G)); g=G[n]; art=rz.choice(["leitung","still","hintergrund","neu"]); w=rz.uniform(1.5,7); er.append((round(t),n+("*" if S[n]["h"] else ""),art,round(w,1))); naechst=t+w+rz.uniform(9,14); ruhe=t+w+(12 if art=="neu" else 7)
                try:
                    if art=="leitung": await g.evaluate("""d=>{ const W=window.WebSocket; window.WebSocket=class{ constructor(){ setTimeout(()=>{ this.onerror&&this.onerror({}); this.onclose&&this.onclose({code:1006}); },60); } send(){} close(){} addEventListener(){} }; for(const w of window.__ws||[]) try{ w.close(); }catch(e){} setTimeout(()=>{ window.WebSocket=W; },d*1000); }""",w)
                    elif art=="still": asyncio.create_task(g.evaluate("d=>{ const t=performance.now(); while(performance.now()-t<d*1000); }",w))
                    elif art=="hintergrund": await g.evaluate("""d=>{ window.WEG=1; document.dispatchEvent(new Event('visibilitychange')); setTimeout(()=>{ const t=performance.now(); while(performance.now()-t<d*1000); window.WEG=0; document.dispatchEvent(new Event('visibilitychange')); },50); }""",w)
                    else:
                        await g.reload(); await g.wait_for_timeout(500); await g.evaluate(VOR.replace("window.requestAnimationFrame=()=>0;","")); await g.evaluate("n=>{ DEV=false; MP.name=n; Object.defineProperty(document,'hidden',{configurable:true,get:()=>!!window.WEG}); }",n); await g.evaluate(SPION); await g.evaluate(H)
                except Exception as e: er.append(("Fehler",str(e)[:80]))
        print("Ereignisse",er); print("Runden",runden,"Unterschiede",len(schlecht)); [print("  ",z) for z in schlecht[:8]]; print("Stand",[(n,{k:v for k,v in s.items() if k not in "tm"}) for n,s in S.items()]); print("Fehler",list(dict.fromkeys(L.fehler))[:6])
asyncio.run(main())
