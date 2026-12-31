"""Wo kann man im Bosskampf einfach stehen bleiben? python3 bossdruck.py 17-F 18-F:2 …  (:2 = mit so viel Leben)
Ein Spieler steht 45 s an je einer Stelle der Halle (oder hüpft dort), Treffer mit 1 s Schonzeit gezählt. Ausgabe je Leben: Treffer pro Minute im Stehen von links nach rechts und beim Hüpfen.
0 heißt: sichere Stelle. Danach sicherste Stelle und längste ruhige Zeit im Mittel."""
import sys, os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from gemeinsam import *
JS=r"""async ([id,hp,n,hop])=>{ const aus=[]; for(let s=0;s<n;s++){ startLevel(decodeLevel(LEVELS[LV_BY_ID[id]]),{idx:LV_BY_ID[id]}); state='play'; P.wait=false; banner=0; fortGo(false); let b=L.boss; for(let i=0;i<200&&!b.seen;i++){ P.x=P.ox=(L.fort.h0+L.fort.h1)/2; step(); } b=L.boss; if(hp) b.hp=hp; const a=(b.ax0??L.fort.h0+1)+1, c=(b.ax1??L.fort.h1-1)-1, X=a+(c-a)*(s+0.5)/n; let n0=0, zu=0, ruhe=0, mr=0; if(hp&&b.akt!=null){ b.st='tusch'; b.t=0; } const h=hurt, d=die; const tr=()=>{ if(zu<=0){ n0++; zu=60; mr=Math.max(mr,ruhe); ruhe=0; } }; hurt=tr; die=tr; let y=P.y; for(let i=0;i<45*60;i++){ zu--; ruhe++; if(b.alive===false) break; if(hp) b.hp=hp; if(P.dead){ P.dead=false; P.hidden=false; } P.x=P.ox=X; P.vx=0; if(P.y>L.H){ P.y=P.oy=y; P.vy=0; } if(P.ground) y=P.y; P.inv=0; L.lives=9; input.left=input.right=false; if(hop&&P.ground&&i%40===0) input.jumpEdge=true; input.jumpHeld=hop&&P.vy<0; try{ step(); }catch(e){ break; } } hurt=h; die=d; mr=Math.max(mr,ruhe); aus.push([Math.round(n0/0.75),Math.round(mr/60)]); } return aus; }"""
async def main():
    bauen(); a=sys.argv[1:]
    async with Lauf(640,300) as L:
        for id in a:
            i,_,hp=id.partition(':'); r=[]
            for hop in (False,True):
                g=await L.seite(); await g.evaluate("()=>{ DEV=true; muted=true; window.requestAnimationFrame=()=>0; }")
                try: r.append(await g.evaluate(JS,[i,float(hp) if hp else 0,8,hop]))
                except Exception as e: r.append([[str(e)[:80],0]])
                await g.close()
            print(id,"stehen",[x[0] for x in r[0]],"hüpfen",[x[0] for x in r[1]],"längste Ruhe s",[x[1] for x in r[0]],flush=True)
        print(list(dict.fromkeys(L.fehler))[:3])
asyncio.run(main())
