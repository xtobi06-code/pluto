#!/usr/bin/env python3
"""Boss-Check: sucht sichere Plätze (Schummeln) und misst die Schwierigkeit aller acht Bosse.
Aufruf: python3 tools/bosscheck.py [pluto.html] [welten, z. B. 1,3]
Je Boss und Phase steht die Figur 40 s auf jedem erreichbaren Platz und schießt dauernd auf den Boss (auch ohne sich zu bewegen)."""
import asyncio, sys, json
from playwright.async_api import async_playwright
F=sys.argv[1] if len(sys.argv)>1 else "/home/claude/pluto/pluto.html"; W=[int(x) for x in sys.argv[2].split(",")] if len(sys.argv)>2 and sys.argv[2][0].isdigit() else list(range(1,13))
JS=r"""(w)=>{ const g=window.__pluto; let s=7; Math.random=()=>{ s=(s*16807)%2147483647; return s/2147483647; }; let hits=0, falls=0; const spot={x:0,y:0};
  hurt=function(){ if(P.dead||P.inv>0||P.nova>0) return; hits++; P.inv=1.0; }; die=function(){ if(P.inv>0.9) return; falls++; P.plat=null; P.x=P.ox=spot.x; P.y=P.oy=spot.y; P.vx=P.vy=0; P.inv=1.0; };
  const fresh=()=>{ loadLevel(LV_BY_ID[w+'-F']); banner=0; const B=L.boss; B.seen=true; P.dead=false; P.inv=0; P.wait=false; L.lives=99; return B; };
  const put=()=>{ P.plat=null; P.x=P.ox=spot.x; P.y=P.oy=spot.y; P.vx=P.vy=0; P.ground=false; cam.x=cam.px=Math.max(0,spot.x-9); };
  const B0=fresh(); if(B0.ax0==null){ B0.ax0=B0.lx0!=null?B0.lx0-8:B0.sx-14; B0.ax1=B0.lx1!=null?B0.lx1+8:B0.sx+14; } const gy=Math.round(B0.sy??B0.y), a0=Math.floor(B0.ax0), a1=Math.ceil(B0.ax1), spots=[], full=c=>SOLID.has(c)||c==='-';
  for(let x=a0-3;x<a1+3;x++) for(let y=gy-9;y<=gy+1;y++) if(full(tch(x,y))&&!full(tch(x,y-1))&&!SOLID.has(tch(x,y-2))&&!"L^".includes(tch(x,y-1))) spots.push([x+0.5,y]);
  const lx=L.lock?L.lock.x+1:-1; for(let i=spots.length-1;i>=0;i--) if(spots[i][0]<lx) spots.splice(i,1); const map=[]; for(let y=gy-10;y<=gy+1;y++){ let q=''; for(let x=Math.max(a0-4,0);x<a1+4;x++) q+=Math.floor(B0.sx)===x&&y===gy-1?'@':tch(x,y); map.push(q); }
  const out={w,map,lock:lx,ax:[a0,a1],gy,spots:spots.length,camp:[],rand:[]};
  for(const hp of [6,4,2]){ const bad=[]; for(const [sx,sy] of spots){ const B=fresh(); spot.x=sx; spot.y=sy; put(); hits=falls=0; let dmg=0, moved=0, k=0; for(;k<2400;k++){ if(k%2400===0||B.hp<hp){ if(k&&B.hp<hp) dmg+=hp-B.hp; } B.hp=hp; if(!B.alive||L.bossDead||B.st==='eclipse') break; P.dead=false; state='play'; g.keys.ArrowLeft=g.keys.ArrowRight=false; P.face=B.x<P.x?-1:1; if(k%19===0) fire(); g.step(); if(B.hp<hp){ dmg+=hp-B.hp; B.hp=hp; } if(Math.abs(P.x-sx)>1.6||Math.abs(P.y-sy)>1.2){ moved++; put(); } if(hits+falls+moved>2) break; }
      if(hits+falls+moved<=1) bad.push([sx,sy,hits+falls+moved,+dmg.toFixed(1)]); } out.camp.push([hp,bad]); }
  /* Zufallsläufer: Treffer je Minute = wie gefährlich der Kampf ist, wenn man nicht aufpasst */
  for(const hp of [6,4,2]){ hits=falls=0; let n=0; for(let sd=1;sd<=8;sd++){ s=sd*7919; const B=fresh(); { const q=[...spots].sort((a,b)=>Math.abs(a[0]-B.sx+6)-Math.abs(b[0]-B.sx+6)||b[1]-a[1])[0]; spot.x=q[0]; spot.y=q[1]; } put(); for(let k=0;k<3600;k++){ B.hp=hp; if(!B.alive||B.st==='eclipse') break; if(k%30===0){ const q=Math.random(); g.keys.ArrowLeft=q<0.35; g.keys.ArrowRight=q>0.65; if(Math.random()<0.45) input.jumpEdge=true; } P.dead=false; state='play'; g.step(); n++; if(P.x<lx+0.5||P.x>a1+4) put(); } } out.rand.push([+(hits*3600/n).toFixed(1),+(falls*3600/n).toFixed(1)]); }
  return out; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        async def one(w):
            pg=await b.new_page(viewport={"width":844,"height":390}); er=[]; pg.on("pageerror",lambda e:er.append(str(e))); pg.set_default_timeout(0)
            await pg.goto("file://"+F); await pg.wait_for_timeout(700); await pg.evaluate("window.requestAnimationFrame=()=>0"); r=await pg.evaluate(JS,w); await pg.close(); return r,er
        for i in range(0,len(W),2):
            for r,er in await asyncio.gather(*[one(w) for w in W[i:i+2]]):
                print(f"Boss {r['w']}: Arena {r['ax']} Boden {r['gy']}, {r['spots']} Plätze · Zufallsläufer Treffer/min (Stürze) je Phase:",r['rand'],er[:2])
                if "--karte" in sys.argv: print("\n".join("      "+q for q in r['map']))
                for hp,bad in r['camp']: print(f"   Phase {4-hp//2}: {len(bad)} ruhige Plätze [x, y, Störungen, Schaden in 40 s]",json.dumps(bad[:22]),flush=True)
        await b.close()
asyncio.run(main())
