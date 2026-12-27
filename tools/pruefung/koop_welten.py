"""Zu zweit durch alle Welten: python3 koop_welten.py [3-1 5 …: Level oder ganze Welt] [Sekunden je Level]
Beide Figuren springen alle vier Sekunden an eine andere Stelle des Levels und spielen dort. Verglichen werden Gegner, Plattformen, Felder, Lava, Wendeblöcke, Laternen, Münzen."""
from koop import *
VOLL="()=>{ for(const l of LEVELS) save.levels[l.id]={stars:[false,false,false],done:true,bestTime:60,bestCoins:0}; CO_B.length=0; for(let i=0;i<WORLDS.length;i++) CO_B.push(i); mpSendPresence(true); }"
MEHR="""()=>{ window.CL=[]; { const p=collectCoin; collectCoin=function(...a){ CL.push([CO.k,CO.q,"c",+a[0].toFixed(1),+P.x.toFixed(1)]); return p(...a); }; const q=killEnemy; killEnemy=function(e,f){ const v=L.coins; const r=q(e,f); if(L.coins!==v) CL.push([CO.k,CO.q,"k",e.id,L.coins-v,e.alive]); return r; }; } const s=REC.set.bind(REC); REC.set=(k,o)=>{ o.r=L.rise?+(L.rise.on?L.rise.y:99).toFixed(1):0; o.f=(L.flip||0)+"|"+(L.lanterns||[]).map(e=>+!!e.on).join(""); return s(k,o); };
 window.HIN=x=>{ x=clamp(x,3,L.W-6); for(let d=0;d<40;d++) for(const c of [Math.floor(x)+d,Math.floor(x)-d]) if(c>2&&c<L.W-4) for(let y=2;y<L.H-1;y++) if((SOLID.has(tch(c,y))||tch(c,y)==="-")&&!SOLID.has(tch(c,y-1))&&!SOLID.has(tch(c,y-2))&&tch(c,y-1)!=="^"&&!ents.some(e=>e.k==="enemy"&&e.alive&&Math.abs(e.x-c)<2)){ if(P.dead||P.win) return 0; P.x=P.ox=c+0.5; P.y=P.oy=y; P.vx=P.vy=0; P.vine=P.bub=0; P.inv=1.5; return c; } return 0; }; }"""
async def main():
    a=sys.argv[1:]; d=int(a.pop()) if len(a)>1 and int(a[-1] if a[-1].isdigit() else 0)>14 else 16; bauen(); import random; rz=random.Random(int(os.environ.get("ZUFALL","3")))
    async with Lauf(640,300) as L:
        A,B,code=await zwei(L); G=(A,B)
        for g in G: await g.evaluate(SPION); await g.evaluate(MEHR); await g.evaluate(VOLL)
        await A.wait_for_timeout(1500); ids=[]
        for q in a or [str(i) for i in range(1,15)]: ids+= [q] if "-" in q else [f"{q}-{i}" for i in range(1,7)]
        for id in ids:
            w,k=await A.evaluate("id=>{ for(let w=0;w<WORLDS.length;w++){ const k=WORLDS[w].ids.indexOf(id); if(k>=0) return [w,k]; } return [0,0]; }",id)
            await A.evaluate("([w,k])=>{ MAP.w=w; MAP.cur=MAP.sel=k; MAP.travel=null; MAP.reveal=null; coStart(w,k); }",[w,k])
            for _ in range(60):
                await A.wait_for_timeout(100)
                if await B.evaluate("id=>coOn()&&CO.on&&CO.k>5&&MP.cfg.co.id===id",id): break
            for g in G: await g.evaluate("()=>{ REC.clear(); POS.length=0; SEH.length=0; window.KF=''; coHearts=()=>{ if(L) L.lives=4; }; }")
            t0=time.time(); W=await A.evaluate("()=>L.W"); n=0
            while time.time()-t0<d:
                x=W*(0.06+0.88*((n*0.37+rz.random()*0.2)%1)); n+=1
                for i,g in enumerate(G): await g.evaluate("x=>HIN(x)",x+i*1.5)
                await A.wait_for_timeout(3600)
            r=[json.loads(await g.evaluate("()=>JSON.stringify([Object.fromEntries(REC),[],[],[CO.k,CO.dv,CO.fd||0,CO.lvd||0,CO.d,L.coins,state,window.KF||'']])")) for g in G]
            n_,s,b,we,gr=vergleich(r[0][0],r[1][0]); x,y=r[0][0],r[1][0]; ge=[k for k in x if k in y]; ri=sum(abs(x[k]["r"]-y[k]["r"])>0.15 for k in ge); fl=sum(x[k]["f"]!=y[k]["f"] for k in ge); lava=len({x[k]["r"] for k in ge}); co=sum(x[k]["c"][:2]!=y[k]["c"][:2] for k in ge)
            print(id,"n",n_,"| Gegner/Platten",sum(q[0] for q in s.values()),[ (i,q[0],q[2],q[3]) for i,q in sorted(s.items(),key=lambda z:-z[1][0])[:2]],"| Felder",gr[1],"Lava",ri,"/",lava,"Schalter",fl,"Münzen",co,"|",r[0][3],r[1][3][1:],flush=True)
            if r[0][3][5]!=r[1][3][5]: print("   Münzen",*[await g.evaluate("()=>JSON.stringify([ents.filter(e=>e.k==='coin'&&!e.gone).map(e=>e.id),[...CO.ids.values()].filter(e=>e.k==='enemy'&&!e.alive||e.gone).filter(e=>e.k!=='coin').map(e=>[e.id,e.type||e.k,e.worth,e.alive]),CO.log.filter(e=>e[0]<5).map(String),CL.filter(q=>q[1]===CO.q),CO.q,L.coins])") for g in G],sep="\n   ")
            await A.evaluate("()=>mpHostSet({ph:'lobby',back:1})"); await A.wait_for_timeout(600)
        print("Fehler",list(dict.fromkeys(L.fehler))[:8])
asyncio.run(main())
