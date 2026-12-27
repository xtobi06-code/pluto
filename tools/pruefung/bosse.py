"""Alle Bosse mit einer hüpfenden, unverwundbaren Figur bis zum Sieg: python3 bosse.py [1-F 2-F …]. Meldet Fehler, Stillstand, wie oft er außer Sicht ist und Bosse, die sich nicht besiegen lassen."""
from gemeinsam import *
async def main():
    bauen(); f=[]
    async with Lauf(844,390) as L:
        pg=await L.seite(); ids=sys.argv[1:] or await pg.evaluate("()=>LEVELS.map(l=>l.id).filter(i=>i.endsWith('F'))")
        for id in ids:
            r=await pg.evaluate("""id=>{ startLevel(decodeLevel(LEVELS[LV_BY_ID[id]]),{idx:LV_BY_ID[id]}); const b=L.boss; if(!b) return [id,'kein Boss']; state='play'; if(L.fort&&typeof fortGo==='function') fortGo(false); else { P.x=P.ox=b.x-6; P.y=P.oy=b.y; }
              const st={}, err=[]; let t=0, x=0, still=0, lx=0, ly=0, hits=0, d=1, won=0, da=0, weg=0; try{ for(let i=0;i<60*150;i++){ P.inv=99; L.lives=9; if(P.dead){ P.dead=false; P.x=b.x-3; P.y=b.y-3; } const tx=b.x-P.x; input.left=tx<-0.3; input.right=tx>0.3; if(i%50===0) input.jumpEdge=true; input.jumpHeld=i%50<18; state==='play'&&fr(); if(i%30===0) bild(0.03); st[b.st]=(st[b.st]||0)+1; if(b.seen&&b.alive){ da++; if(b.x+b.w/2<cam.x||b.x-b.w/2>cam.x+VIEW_W) weg++; } if(b.x===lx&&b.y===ly) still++; else still=0; x=Math.max(x,still); lx=b.x; ly=b.y; if(i>600&&i%240===0&&b.alive&&b.hp>0){ const h=b.hp; b.binv=0; hitBoss(b,1); if(b.hp<h) hits++; else if(b.hp>1) b.hp--; } if((!b.alive||L.bossDead)&&!won) won=i; if(won&&i>won+400) break; } }catch(e){ err.push(String(e.stack||e).slice(0,260)); }
              return [id,b.alive?'lebt noch, hp '+b.hp:'besiegt nach '+(won/60).toFixed(0)+' s',hits,'Zustände '+Object.keys(st).length,'Stillstand '+(x/60).toFixed(1),'außer Sicht '+Math.round(100*weg/Math.max(1,da))+' %',err]; }""",id)
            print(*r)
        print("Fehler",list(dict.fromkeys(L.fehler))[:5])
asyncio.run(main())
