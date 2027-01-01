"""Zu zweit durch die heiklen Augenblicke: python3 koop_ablauf.py [Festungen …] (Server lokal nötig)
Im selben Moment, in dem der Boss fällt, stirbt einer (dann beide); danach Ausgang, Rakete, Ergebnis, Karte, nächstes Level. Zum Schluss geht einer weg und der andere spielt zu Ende."""
from koop import *
VOLL="()=>{ for(const l of LEVELS) save.levels[l.id]={stars:[false,false,false],done:true,bestTime:60,bestCoins:0}; mpSendPresence(true); }"
ST="()=>({st:state,on:coOn()&&CO.on,id:MP.cfg&&MP.cfg.co&&MP.cfg.co.id,zone:L&&L.fort&&P?fortZone(P.x):'',tot:P&&P.dead,weg:!!(P&&P.hidden),win:P&&P.win,hp:L&&L.boss&&+L.boss.hp.toFixed(2),bd:L&&!!L.bossDead,l:L&&L.lives,x:P&&+P.x.toFixed(1),y:P&&+P.y.toFixed(1),k:CO.k})"
async def beide(G,js,a=None): return await asyncio.gather(*[g.evaluate(js,a) for g in G])
async def warte(G,js,s=12):
    t=time.time()
    while time.time()-t<s:
        if all(await beide(G,js)): return True
        await G[0].wait_for_timeout(120)
    return False
async def main():
    bauen(); ids=sys.argv[1:] or ["16-F","17-F","22-F","30-F"]
    async with Lauf(640,300) as L:
        A,B,code=await zwei(L); G=(A,B); await beide(G,VOLL); await A.wait_for_timeout(1500)
        for id in ids:
            w=int(id.split("-")[0])-1
            for fall in ("einer","beide","vorher"):
                erg=[]; ja=lambda n,o: erg.append(n) if not o else None
                await A.evaluate("w=>{ MAP.w=w; MAP.cur=MAP.sel=6; MAP.travel=null; MAP.reveal=null; coStart(); }",w); ja("Start",await warte(G,"()=>coOn()&&CO.on&&CO.k>20&&!L.bossDead"))
                # ans Tor stellen: gemeinsam hinein
                await beide(G,"()=>{ P.inv=9; const f=L.fort; P.x=P.ox=f.in.x; P.y=P.oy=f.in.y; P.vy=0; P.plat=null; }"); ja("Saal",await warte(G,"()=>fortZone(P.x)==='hall'&&!FTR&&CO.bw&&CO.k>CO.bw+60",14))
                await beide(G,"()=>{ window.SCH=setInterval(()=>{ if(!P.dead) P.inv=Math.max(P.inv,1); },100); L.boss.hp=Math.min(L.boss.hp,0.4); }")
                if fall=="vorher": await beide(G,"()=>{ clearInterval(SCH); P.inv=0; die(false); }"); await A.wait_for_timeout(4500); await beide(G,"()=>{ window.SCH=setInterval(()=>{ if(!P.dead) P.inv=Math.max(P.inv,1); },100); }"); ja("neuer Kampf",await warte(G,"()=>!P.dead&&L.boss.alive&&L.boss.hp>1",8)); await warte(G,"()=>P.x<L.fort.h0",1); z=await beide(G,ST); \
                    await beide(G,"()=>{ const f=L.fort; if(fortZone(P.x)==='out'){ P.x=P.ox=f.in.x; P.y=P.oy=f.in.y; P.vy=0; P.plat=null; } }"); ja("wieder im Saal",await warte(G,"()=>fortZone(P.x)==='hall'&&!FTR&&CO.bw&&CO.k>CO.bw+60",14)); await beide(G,"()=>{ L.boss.hp=Math.min(L.boss.hp,0.4); }")
                # Treffer und Tod im selben Augenblick
                await A.evaluate("()=>{ window.TR=setInterval(()=>{ if(L.bossDead){ clearInterval(TR); return; } const b=L.boss; b.binv=0; b.stunDmg=0; CO.hb=0; coSay(9,CO.k+coLead(),100,0,Math.round(P.x*100)/100,-1); const x=P.x; CO.at.push([CO.k+coLead(),()=>coHit(1,0,x,-1)]); },400); }")
                if fall=="beide": await beide(G,"()=>{ const t=setInterval(()=>{ if(!L.bossDead) return; clearInterval(t); clearInterval(SCH); P.inv=0; die(false); },4); }")
                elif fall=="einer": await B.evaluate("()=>{ const t=setInterval(()=>{ if(!L.bossDead) return; clearInterval(t); clearInterval(SCH); P.inv=0; die(false); },4); }")
                ja("Boss tot",await warte(G,"()=>L.bossDead",14)); await A.wait_for_timeout(3500)
                ja("leben wieder",await warte(G,"()=>!P.dead&&!P.hidden",9)); z=await beide(G,ST); ja("im Saal "+str([q["zone"] for q in z]),all(q["zone"]!="out" for q in z))
                await beide(G,"()=>{ P.inv=9; const f=L.fort; if(fortZone(P.x)!=='roof'){ P.x=P.ox=f.ex.x; P.y=P.oy=f.ex.y; P.vy=0; P.plat=null; } }"); ja("Dach",await warte(G,"()=>fortZone(P.x)==='roof'&&!FTR",10))
                await beide(G,"()=>{ P.inv=9; const r=coRk(coRkNr()); P.x=P.ox=r.x-0.3; P.y=P.oy=r.y-0.1; P.vy=0; P.plat=null; }"); ja("Ziel",await warte(G,"()=>state==='complete'",16))
                if erg: print("   ",await beide(G,ST))
                ja("nichts gewertet",all(await beide(G,"id=>!!(save.levels[id]&&save.levels[id].done)",id))); await A.wait_for_timeout(500); await B.evaluate("()=>{ clearInterval(window.SCH); coAsk(3); }"); await A.evaluate("()=>clearInterval(window.SCH)"); ja("Karte",await warte(G,"()=>state==='map'",9)); print(id,fall,"ok" if not erg else erg,flush=True)
                if erg: await A.evaluate("()=>mpHostSet({ph:'lobby',back:1})"); await A.wait_for_timeout(2500)
        # nächstes Level, dann geht der Gastgeber
        await A.evaluate("()=>{ MAP.w=17; MAP.cur=MAP.sel=0; coStart(17,0); }"); a=await warte(G,"()=>coOn()&&CO.on&&CO.k>20"); await beide(G,"()=>{ P.inv=9; const r=coRk(coRkNr()); P.x=P.ox=r.x-0.3; P.y=P.oy=r.y-0.1; P.vy=0; }"); b=await warte(G,"()=>state==='complete'",16); await B.evaluate("()=>coAsk(2)"); c=await warte(G,"()=>coOn()&&CO.on&&CO.k>20&&MP.cfg.co.id==='18-2'",10); print("18-1 → 18-2",a,b,c)
        await A.evaluate("()=>mpLeaveRoom(true)"); await A.wait_for_timeout(5000); print("Gastgeber weg",await A.evaluate("()=>state"),await B.evaluate(ST),await B.evaluate("()=>coAlone()"))
        await B.evaluate("()=>{ P.inv=9; const r=coRk(coRkNr()); P.x=P.ox=r.x-0.3; P.y=P.oy=r.y-0.1; P.vy=0; }"); print("allein am Ziel",await warte((B,),"()=>state==='complete'",12),await B.evaluate(ST)); await B.evaluate("()=>coAsk(3)"); await B.wait_for_timeout(2500); print("danach",await B.evaluate("()=>[state,MP.inGame,!!MP.room]"))
        print("Fehler",list(dict.fromkeys(L.fehler))[:5])
asyncio.run(main())
