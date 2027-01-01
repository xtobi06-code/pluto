"""Zu zweit, Randfälle: python3 koop_rand.py [Nummern] (Server lokal nötig)
1 Handy 40 s gesperrt  2 beide laden zugleich neu  3 offener Dialog/Hangar/Kalender/Rätsel beim Start des Freundes  4 Game Over, beide tippen zugleich  5 einer holt allein Flaggen im Turm, der andere kommt zurück  6 Pause: bleibt man geschützt?
7 weg am Tor, Rückkehr mitten im Bosskampf  8 weg, während der andere das Level allein beendet  9 der Gastgeber ist weg, danach gibt es nur einen  0 der andere spielt gerade ein Tageslevel allein"""
from koop import *
VOLL="()=>{ for(const l of LEVELS) save.levels[l.id]={stars:[false,false,false],done:true,bestTime:60,bestCoins:0}; persist&&persist(); mpSendPresence(true); }"
ST="()=>({st:state,ui:UI.style.display,on:coOn()&&CO.on,id:MP.cfg&&MP.cfg.co&&MP.cfg.co.id,q:CO.q,h:MP.host,room:!!MP.room,al:coRoom()?coAlone():null,tot:P&&P.dead,l:L&&L.lives,x:P&&+P.x.toFixed(1),ch:L&&L.check&&[L.check.x,L.check.y],k:CO.k,pa:paused,c:L&&L.coins})"
async def zeig(G,t): print("  ",t,*[json.dumps(await g.evaluate(ST)) for g in G],sep="\n      ",flush=True)
async def warte(G,js,s=12,a=None):
    t=time.time()
    while time.time()-t<s:
        try:
            if all(await asyncio.gather(*[g.evaluate(js,a) for g in G])): return True
        except Exception: pass
        await asyncio.sleep(0.15)
    return False
async def los(A,G,id):
    await A.evaluate("()=>{ if(MP.host) mpHostSet({ph:'lobby',back:1}); }"); await A.wait_for_timeout(1500); w,k=int(id.split("-")[0])-1,("123456F".index(id.split("-")[1])); await A.evaluate("([w,k])=>{ MAP.w=w; MAP.cur=MAP.sel=k; MAP.travel=null; MAP.reveal=null; coStart(w,k); }",[w,k]); return await warte(G,"id=>coOn()&&CO.on&&CO.k>10&&MP.cfg.co.id===id",9,id)
async def main():
    wahl=sys.argv[1:] or list("1234567890"); bauen()
    async with Lauf(640,300) as L:
        A,B,code=await zwei(L); G=(A,B)
        for g in G: await g.evaluate(VOLL)
        await A.wait_for_timeout(1500)
        for n in wahl:
            print("==",n,flush=True)
            if n=="1":
                print(await los(A,G,"3-2")); asyncio.create_task(B.evaluate("()=>{ window.WEG=1; document.dispatchEvent(new Event('visibilitychange')); const t=performance.now(); while(performance.now()-t<40000); window.WEG=0; document.dispatchEvent(new Event('visibilitychange')); }")); await A.wait_for_timeout(20000); print("   A nach 20 s",json.dumps(await A.evaluate(ST))); await A.evaluate("()=>{ for(const e of ents.filter(e=>e.k==='coin').slice(0,5)){ e.gone=true; L.coins++; coSay(1,e.id); } }"); await A.wait_for_timeout(23000); await zeig(G,"nach der Rückkehr"); await A.wait_for_timeout(4000); await zeig(G,"4 s später")
            if n=="2":
                print(await los(A,G,"4-2")); await asyncio.gather(*[g.reload() for g in G]); await A.wait_for_timeout(700)
                for g,q in zip(G,("Anna","Ben")): await g.evaluate(VOR.replace("window.requestAnimationFrame=()=>0;","")); await g.evaluate("n=>{ DEV=false; MP.name=n; Object.defineProperty(document,'hidden',{configurable:true,get:()=>!!window.WEG}); }",q)
                await A.wait_for_timeout(1500); await zeig(G,"gleich danach"); await A.wait_for_timeout(9000); await zeig(G,"9 s später")
                if not await A.evaluate("()=>coRoom()&&!!coMate()"):
                    print("   Raum weg, neu verbinden"); await A.evaluate("()=>{ hideUI(); MAP.w=0; goMap(); coInvite(); }"); await A.wait_for_timeout(1800); code=await A.evaluate("()=>MP.code"); await B.evaluate("c=>{ hideUI(); showParty(); mpEnterRoom(c,false); }",code); await A.wait_for_timeout(2000); await A.evaluate("()=>hideUI()"); await zeig(G,"wieder zusammen")
            if n=="3":
                for was,js in (("Einstellungen","goMap(); showSettings()"),("Hangar","showHangar('skins')"),("Kalender","showDaily()"),("Tageslevel","showDaily(); dqTest=1"),("Spielauswahl","showModes()"),("Titel","toMenu()"),("Sternkarte","goSolar()"),("Steuerung","showControls()"),("Logbuch","showLog()"),("Party","showParty()")):
                    for g,o,wer in ((B,A,"Gast"),(A,B,"Gastgeber")):
                        if not await A.evaluate("()=>MP.host"): A,B=B,A; G=(A,B)
                        await A.evaluate("()=>mpHostSet({ph:'lobby',back:1})"); await A.wait_for_timeout(900)
                        try: await g.evaluate("()=>{ "+js.replace("; dqTest=1","")+" }")
                        except Exception as e: print(was,"Fehler",str(e)[:120]); continue
                        await A.wait_for_timeout(600); z=await g.evaluate("()=>state+'|'+UI.style.display"); await o.evaluate("()=>{ if(state==='map') coStart(MP.host?4:null,2); }"); ok=await warte(G,"()=>coOn()&&CO.on&&CO.k>10",7); s=[await q.evaluate(ST) for q in G]; gut=ok and all(q["ui"]!="flex" and q["st"]=="play" for q in s); print("  ",was,wer,"offen:",z,"-> gestartet",ok,"" if gut else json.dumps(s),flush=True)
            if n=="4":
                print(await los(A,G,"2-2")); await asyncio.gather(*[g.evaluate("()=>{ P.cw=0; P.inv=0; L.lives=Math.min(L.lives,4); die(false); }") for g in G]); await warte(G,"()=>!P.dead",9); await asyncio.gather(*[g.evaluate("()=>{ P.cw=0; P.inv=0; die(false); }") for g in G]); print("   over",await warte(G,"()=>state==='over'",9)); await zeig(G,"Game Over"); q=await A.evaluate("()=>CO.q"); await A.wait_for_timeout(1500); await asyncio.gather(*[g.evaluate("()=>{ coAsk(1); setTimeout(()=>coAsk(1),60); setTimeout(()=>coAsk(1),260); }") for g in G]); await A.wait_for_timeout(5000); await zeig(G,f"beide Try again (vorher q={q})")
            if n=="5":
                print(await los(A,G,"19-3")); fl=await A.evaluate("()=>ents.filter(e=>e.k==='check').sort((a,b)=>b.y-a.y).map(e=>[e.x,e.y])"); print("   Flaggen von unten",fl)
                asyncio.create_task(B.evaluate("()=>{ const t=performance.now(); while(performance.now()-t<14000); }")); await A.wait_for_timeout(8500)
                for x,y in fl: await A.evaluate("([x,y])=>{ P.cw=0; P.inv=9; P.x=P.ox=x; P.y=P.oy=y; P.vy=0; P.plat=null; }",[x,y]); await A.wait_for_timeout(700)
                await A.wait_for_timeout(7000); s=[await g.evaluate(ST) for g in G]; print("   Speicherpunkt",[q["ch"] for q in s],"gleich" if s[0]["ch"]==s[1]["ch"] else "VERSCHIEDEN")
            if n=="6":
                for id in ("22-4","1-3"):
                    print(await los(A,G,id)); await B.evaluate("()=>{ P.cw=0; const e=ents.find(e=>e.k==='enemy'&&e.type==='glorp'||e.type==='spiky'||e.type==='hopper'||e.type==='robbe'); P.inv=0; togglePause(); }"); await A.wait_for_timeout(12000); print("   ",id,"Herzen nach 12 s Pause",await B.evaluate("()=>[L.lives,paused,P.dead,CO.d]")); await B.evaluate("()=>{ paused=false; }")
            WEG="s=>{ window.WEG=1; document.dispatchEvent(new Event('visibilitychange')); const t=performance.now(); while(performance.now()-t<s*1000); window.WEG=0; document.dispatchEvent(new Event('visibilitychange')); }"
            WELT="()=>JSON.stringify([[...L.grid].reduce((h,v)=>(h*31+v)|0,7),L.coins,L.bossDead?1:0,L.boss&&L.boss.alive?[Math.round(L.boss.x*4)/4,L.boss.st,+L.boss.hp.toFixed(1)]:0,ents.filter(e=>e.k==='enemy'&&e.alive&&e.id!=null).map(e=>e.id).join()])"
            if n in "79":
                W,F=(A,B) if n=="7" else (B,A)
                if not await A.evaluate("()=>MP.host"): W,F=F,W
                print("   weg ist der","Gast" if n=="7" else "Gastgeber")
                H=A if await A.evaluate("()=>MP.host") else B; print(await los(H,G,"16-F")); asyncio.create_task(F.evaluate(WEG,22)); await asyncio.sleep(8)
                await W.evaluate("()=>{ P.cw=0; P.inv=9; const f=L.fort; P.x=P.ox=f.in.x; P.y=P.oy=f.in.y; P.vy=0; }"); print("   allein durchs Tor",await warte((W,),"()=>fortZone(P.x)==='hall'&&!FTR&&CO.bw&&CO.k>CO.bw+30",10)); await W.evaluate("()=>{ window.SCH=setInterval(()=>{ if(!P.dead) P.inv=Math.max(P.inv,1); },100); }"); await asyncio.sleep(9); await zeig(G,"zurück"); await asyncio.sleep(6)
                for _ in range(3):
                    z=[json.loads(await g.evaluate(WELT)) for g in G]; 
                    if z[0][:3]==z[1][:3] and (z[0][3]==z[1][3] or _==2): break
                    await asyncio.sleep(0.4)
                print("   Zone",[await g.evaluate("()=>[fortZone(P.x),P.dead,MP.host,coAlone(),L.boss.alive]") for g in G],"Welt gleich" if z[0]==z[1] else z); await asyncio.sleep(1); await W.evaluate("()=>clearInterval(window.SCH)")
                await F.evaluate("()=>{ paused=false; }"); print("   beide im Saal nach etwas Zeit",await warte(G,"()=>fortZone(P.x)==='hall'",12))
            if n=="8":
                for wer in ("Gast","Gastgeber"):
                    H=A if await A.evaluate("()=>MP.host") else B; O=B if H is A else A; F=O if wer=="Gast" else H; W=H if wer=="Gast" else O
                    print("   weg:",wer,await los(H,G,"2-3")); asyncio.create_task(F.evaluate(WEG,24)); await asyncio.sleep(9); await W.evaluate("()=>{ P.cw=0; P.inv=9; const r=coRk(coRkNr()); P.x=P.ox=r.x-0.3; P.y=P.oy=r.y-0.1; P.vy=0; }"); print("   allein fertig",await warte((W,),"()=>state==='complete'",10)); await asyncio.sleep(1); await W.evaluate("()=>coAsk(3)"); print("   Karte",await warte((W,),"()=>state==='map'",4),await W.evaluate("()=>[state,MP.host,coAlone()]")); await W.evaluate("()=>{ MAP.w=2; MAP.cur=MAP.sel=1; coStart(); }"); print("   Meldung",await W.evaluate("()=>CO.msg")); await asyncio.sleep(10); await zeig(G,"zurück"); await asyncio.sleep(5); H=A if await A.evaluate("()=>MP.host") else B; print("   Gastgeber",[await g.evaluate("()=>MP.host") for g in G],"zusammen neues Level",await los(H,G,"1-4"))
            if n=="0":
                H=A if await A.evaluate("()=>MP.host") else B; O=B if H is A else A; await H.evaluate("()=>mpHostSet({ph:'lobby',back:1})"); await asyncio.sleep(1.2)
                for S,T in ((H,O),(O,H)):
                    await S.evaluate("()=>{ loadLevel(3); }"); await asyncio.sleep(0.8); await T.evaluate("()=>{ goMap(); MAP.w=1; MAP.cur=MAP.sel=1; coStart(); }"); await asyncio.sleep(3); print("   ",[await g.evaluate("()=>[state,MP.inGame,CO.msg&&CO.msg[0]]") for g in (S,T)]); await S.evaluate("()=>{ goMap(); }"); await asyncio.sleep(1)
        print("Fehler",list(dict.fromkeys(L.fehler))[:8])
asyncio.run(main())
