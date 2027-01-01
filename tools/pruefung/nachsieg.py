"""Boss besiegt und im selben Augenblick selbst gestorben (allein): kommt man danach noch ans Ziel? python3 nachsieg.py [ids]"""
import json
from gemeinsam import *
T = r"""id=>{ loadLevel(LV_BY_ID[id]); state='play'; banner=0; P.wait=false; const ck=ents.filter(e=>e.k==='check'&&(!L.fort||e.x<L.fort.in.x+3)).pop(); if(ck){ ck.on=true; L.check={x:ck.x,y:ck.y}; }
 if(L.fort&&typeof fortGo==='function') fortGo(false); else if(L.lock){ P.x=P.ox=L.lock.x+2.5; P.y=P.oy=L.boss.sy; } P.plat=null; for(let i=0;i<150;i++){ P.inv=3; step(); }
 const sperre=!!(L.lock&&L.lock.on); const b=L.boss; b.binv=0; b.hp=0.001; let g=0; while(!L.bossDead&&g++<900){ b.binv=0; b.stunDmg=0; P.inv=3; b.hp=Math.min(b.hp,0.001); try{ b.lightHit=true; hitBoss(b,1); }catch(e){ return 'hit '+e.message; } step(); } if(!L.bossDead) return 'Boss lebt';
 P.inv=0; P.shield=false; P.nova=0; die(false); g=0; while(P.dead&&g++<900) step(); P.wait=false; const wo=[P.x.toFixed(1),P.y.toFixed(1)];
 const f=L.fort, zu=!!(L.lock&&L.lock.on); let ein=null; if(f&&P.x<f.h0){ /* zum Tor stellen und warten */ P.x=P.ox=f.in.x; P.y=P.oy=f.in.y; P.vy=0; P.plat=null; g=0; while(P.x<f.h0&&g++<1500){ P.inv=3; step(); } ein=P.x>=f.h0; } 
 if(f){ P.x=P.ox=f.ex.x; P.y=P.oy=f.ex.y; P.vy=0; P.plat=null; g=0; const x0=P.x; while(Math.hypot(P.x-x0,P.y-f.ex.y)<2.5&&g++<1500){ P.inv=3; step(); } } const aus=f?g<1500:null;
 return {sperre,wo,zu,ein,aus,tor:f?[+f.in.open.toFixed(2),+f.ex.open.toFixed(2)]:null}; }"""
async def main():
    bauen(); ids = sys.argv[1:] or [f"{w}-F" for w in range(1, 31)]
    async with Lauf(640, 300) as L:
        for id in ids:
            g = await L.seite()
            try: r = await asyncio.wait_for(g.evaluate(T, id), 60)
            except Exception as e: r = str(e)[:200]
            print(id, json.dumps(r, ensure_ascii=False), flush=True); await g.close()
        print(L.fehler[:3])
asyncio.run(main())
