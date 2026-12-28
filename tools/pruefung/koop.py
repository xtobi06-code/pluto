"""Kampagne zu zweit auf zwei echten Geräten mit verzögerter Leitung: python3 koop.py [1-1 1-3 … oder F für den Bosskampf] [Dauer s]
Server lokal nötig (cd server && npx wrangler dev --port 8787 --ip 127.0.0.1). PLUTO_LAG=60,80 stellt die Verzögerung je Richtung ein.
Vergleicht Schritt für Schritt, wo auf beiden Geräten jeder Gegner, jede Plattform und der Boss steht, und wie weit die gezeigte Figur des anderen von der echten Stelle entfernt ist."""
import time, json
from gemeinsam import *
from chaos_teile import netz, Still, PORT, LAG
import http.server, threading, functools
SPION="""()=>{ window.REC=new Map(); window.POS=[]; window.SEH=[]; const s=step; step=function(){ if(coOn()&&CO.on&&window.KI) try{ KI(); }catch(e){ window.KF=e.message; } s(); if(!coOn()||!CO.on) return; const k=CO.k; if(k%5===0){ const o={}; for(const e of ents) if(e.id!=null&&(e.k==='enemy'&&e.alive&&e.type!=='boss'||e.k==='plat')) o[e.id]=[+e.x.toFixed(2),+e.y.toFixed(2),e.type,e.st||'']; const b=L.boss; o.b=b&&b.alive&&!coSleeps()?[+b.x.toFixed(2),+b.y.toFixed(2),b.st,+b.hp.toFixed(1)]:null; o.w=ents.filter(e=>['wave','boulder','goo','laser'].includes(e.k)&&!e.gone).map(e=>+e.x.toFixed(1)).sort().join(); o.g=[...L.grid].reduce((h,v)=>(h*31+v)|0,7); o.c=[L.coins,L.stars.map(Number).join(''),L.lives]; REC.set(k,o); } POS.push([mpClock(),P.x,P.y,P.dead?1:0]); if(POS.length>4000) POS.shift(); };
 const d=drawWorld; drawWorld=function(a){ d(a); const r=coOn()&&coMate(), c=r&&r.cur; if(c&&!(c.fl&6)) SEH.push([mpClock(),c.x,c.y]); }; 
 window.LGT=[]; /* Bosskampf: zum Tor, dann ausweichen, springen, schießen und auf den Kopf */ window.KIB=()=>{ const f=L.fort, b=L.boss, t=CO.k; input.left=input.right=false; if(P.dead||P.win||FTR) return; if(L.bossDead){ input.right=true; if(P.ground&&Math.random()<0.03) input.jumpEdge=true; return; } if(fortZone(P.x)==='out'){ const d=f.in.x-P.x; if(Math.abs(d)>0.8) input[d>0?'right':'left']=true; return; } if(!b||!b.alive) return; const d=b.x-P.x, q=window.Kq||(window.Kq={d:1,j:0}); if(t%31===0) q.d=Math.random()<0.5?1:-1; let z=q.d; const w=ents.some(e=>e.k==='wave'&&Math.abs(e.x-P.x)<2.4&&(P.x-e.x)*e.dir>0); if(b.st==='kstuck') z=Math.abs(d)<0.4?0:Math.sign(d); else if(Math.abs(d)<3.2) z=-Math.sign(d); if(P.x<b.ax0+1.2) z=1; if(P.x>b.ax1-1.2) z=-1; input.left=z<0; input.right=z>0; if(w&&P.ground||b.st==='kstuck'&&P.ground&&Math.abs(d)<2.2||b.st==='kstuck'&&P.vy>1&&P.airJumps>0||Math.abs(d)<2&&P.ground) { input.jumpEdge=true; input.touchJump=true; q.j=t; } if(t-q.j>16) input.touchJump=false; if(t%25===0&&Math.random()<0.6) input.fireEdge=true; };
 { const h=CO.hit; CO.hit=function(e,...a){ const v=e.hp, r=h(e,...a); LGT.push([CO.k,+v.toFixed(1),+e.hp.toFixed(1)]); return r; }; }
 window.KI=()=>{ const t=CO.k; if(P.dead||P.win) { return; } const q=window.Kq||(window.Kq={d:1,j:0}); if(t%23===0){ q.d=Math.random()<0.8?1:Math.random()<0.5?-1:0; } const c=Math.floor(P.x+q.d*1.1), y=Math.floor(P.y+0.1); let vor=true; for(let i=0;i<4;i++) if(solidAt(c,y+i)||tch(c,y+i)==='-') vor=false; const wand=solidAt(Math.floor(P.x+q.d*0.8),Math.floor(P.y-0.3)); let g=ents.some(e=>e.k==='enemy'&&e.alive&&Math.abs(e.y-P.y)<1.5&&(e.x-P.x)*q.d>0&&Math.abs(e.x-P.x)<2.2)||tch(Math.floor(P.x+q.d*1.4),Math.floor(P.y-0.2))==='^'; const w=(vor||wand||g||Math.random()<0.02); input.left=q.d<0; input.right=q.d>0; if(w&&P.ground||w&&P.vy>1&&P.airJumps>0){ input.jumpEdge=true; input.touchJump=true; q.j=t; } if(t-q.j>14) input.touchJump=false; if(Math.random()<0.02) input.fireEdge=true; }; }"""
async def zwei(L,w=640,h=300):
    threading.Thread(target=http.server.ThreadingHTTPServer(("127.0.0.1",PORT),functools.partial(Still,directory=os.path.dirname(SEITE))).serve_forever,daemon=True).start()
    async def g(n):
        c=await L.b.new_context(viewport={"width":w,"height":h}); await c.add_init_script(netz(*LAG)); p=await c.new_page(); p.on("pageerror",lambda e:L.fehler.append(n+": "+str(e)[:260]+str(getattr(e,"stack",""))[:300])); await p.goto(f"http://127.0.0.1:{PORT}/{os.path.basename(SEITE)}?server=ws://127.0.0.1:8787"); await p.wait_for_timeout(900)
        await p.evaluate(VOR.replace("window.requestAnimationFrame=()=>0;","")); await p.evaluate("n=>{ DEV=false; MP.name=n; save.levels={}; for(const q of ['1-1','1-2','1-3','1-4','1-5','1-6']) save.levels[q]={stars:[false,false,false],done:true,bestTime:60,bestCoins:0}; Object.defineProperty(document,'hidden',{configurable:true,get:()=>!!window.WEG}); }",n); return p
    A,B=await g("Anna"),await g("Ben"); await A.evaluate("()=>{ MAP.w=0; goMap(); coInvite(); }"); await A.wait_for_timeout(1600); code=await A.evaluate("()=>MP.code"); await B.evaluate("c=>{ showParty(); mpEnterRoom(c,false); }",code); await A.wait_for_timeout(1500); await A.evaluate("()=>hideUI()")
    for _ in range(60):
        await A.wait_for_timeout(150)
        if all(await asyncio.gather(*[q.evaluate("()=>coRoom()&&!!coMate()&&state==='map'&&coPg().length>5") for q in (A,B)])): break
    return A,B,code
async def start(A,B,id):
    await A.evaluate("id=>{ const k=WORLDS[0].ids.indexOf(id); MAP.w=0; MAP.cur=MAP.sel=k; MAP.travel=null; MAP.reveal=null; coStart(0,k); }",id)
    for _ in range(40):
        await A.wait_for_timeout(100)
        if await B.evaluate("()=>coOn()&&CO.on"): break
def vergleich(a,b):
    n=0; schlecht={}; boss=[0,0]; welle=[0,0]; grid=[0,0]
    for k in a:
        if k not in b: continue
        x,y=a[k],b[k]; n+=1
        for i in x:
            if i in y and i.isdigit() and (abs(x[i][0]-y[i][0])>0.25 or abs(x[i][1]-y[i][1])>0.35): q=schlecht.setdefault((i,x[i][2]),[0,k,x[i],y[i]]); q[0]+=1
        if x["b"] and y["b"]: boss[0]+=1; boss[1]+=abs(x["b"][0]-y["b"][0])>0.25 or abs(x["b"][1]-y["b"][1])>0.3 or x["b"][2]!=y["b"][2] or abs(x["b"][3]-y["b"][3])>0.01
        if x["w"] or y["w"]: welle[0]+=1; welle[1]+=x["w"]!=y["w"]
        grid[0]+=1; grid[1]+=x["g"]!=y["g"]
    return n,schlecht,boss,welle,grid
def abstand(pos,seh,ab=0):
    import bisect; t=[p[0] for p in pos]; o=[]
    for s in seh:
        i=bisect.bisect(t,s[0]+ab)
        if 0<i<len(t) and not pos[i][3]: o.append(((pos[i][1]-s[1])**2+(pos[i][2]-s[2])**2)**0.5)
    o.sort(); return (round(o[len(o)//2],2),round(o[int(len(o)*0.95)],2)) if o else None
async def lauf(A,B,L,id,dauer):
        await start(A,B,id); await asyncio.gather(*[g.evaluate("()=>{ REC.clear(); POS.length=0; SEH.length=0; coHearts=()=>{ L.lives=4; }; if(L.fort&&!P.dead){ const f=L.fort; P.x=P.ox=f.in.x-6-(MP.host?0:2); P.y=P.oy=f.in.y; KI=KIB; } }") for g in (A,B)]); t0=time.time()
        while time.time()-t0<dauer: await A.wait_for_timeout(500)
        r=[json.loads(await g.evaluate("()=>JSON.stringify([Object.fromEntries(REC),POS,SEH,[CO.k,coNow(),CO.dv,CO.fd||0,CO.fn||0,CO.log.length,CO.got,L.coins,CO.d,P.x,state,window.KF||'',LGT.slice(-60),CLK.rtt,coMate()&&coMate().lag]])")) for g in (A,B)]
        n,s,b,w,gr=vergleich(r[0][0],r[1][0]); print(id,"Vergleiche",n,"| Gegner/Plattformen abweichend:",len(s),sorted(s.values(),reverse=True)[:4],"| Boss",b,"Wellen",w,"Felder",gr); print("   Figur des anderen daneben (Mitte, 95 %):",abstand(r[0][1],r[1][2]),abstand(r[1][1],r[0][2]),"| verschoben um ms:",[(v,abstand(r[0][1],r[1][2],-v)) for v in (60,120,180,240,300)],"Bilder/s",round(len(r[1][2])/dauer)); print("  ",r[0][3]); print("  ",r[1][3])
        await A.evaluate("()=>mpHostSet({ph:'lobby',back:1})"); await A.wait_for_timeout(700)
if __name__=="__main__":
    async def main():
        a=sys.argv[1:]; d=int(a.pop()) if a and a[-1].isdigit() else 25; ids=a or ["1-1","1-3","1-5"]; bauen()
        async with Lauf(640,300) as L:
            A,B,code=await zwei(L); print(code,await asyncio.gather(*[g.evaluate("()=>[state,MP.host,coRoom(),coMate()&&coName(),MP.cfg&&MP.cfg.m,coOpen(0,0)]") for g in (A,B)])); [await g.evaluate(SPION) for g in (A,B)]
            for id in ids: await lauf(A,B,L,id,d)
            print("Fehler",list(dict.fromkeys(L.fehler))[:6])
    asyncio.run(main())
