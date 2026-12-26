# Misst, wo und wie lange das Bild bebt oder ruckt (alle Szenen, Welten und Party-Spiele)
import sys
from gemeinsam import *
# misst Bildsprünge: Kamera, wie sie gezeichnet wird, plus Beben, in jeder Phase
M="""([m,hz,die])=>{ PT.bl=[1,2,3].map(v=>ptNewBot(v)); PT.free=null; PT.rounds=PT_GAMES.length; if(BIG[m]){ PT.mode=m; ptSoloStart(); } else { PT.mode='mix'; ptSoloStart(); mpHostSet({pa:ptNext(1,9,{},4711,{g:PT_GAMES.findIndex(q=>q.id===m)})}); }
 const O={}; let a=null,b=null,ph0=''; const dt=1000/hz; let N=0, r0=MP.cfg.pa.s; while(N++<hz*75){ if(die&&PT.T>srGoS()+1.5&&PT.cur.me.out==null&&!P.dead) ptOut(PT.T); frameIn(last+dt*(0.92+0.16*((N*7)%5)/4)); if(state!=='play'||!PT.cur||MP.cfg.pa.s!==r0) break; const T=PT.T, st=ptPhase(), ph=st==='res'?'ergebnis':T<0?'ansage':T<srGoS()?'vorbereitung':PT.cur.me.out!=null?'raus':'spiel'; const k=mpCanStep()?acc/TICK:1, x=cam.px+(cam.x-cam.px)*k, y=cam.py+(cam.y-cam.py)*k, c=[x,y]; const q=O[ph]||(O[ph]={n:0,j:0,mx:0,rev:0,tr:0});
  if(a&&b&&ph===ph0){ for(const i of [0,1]){ const v1=b[i]-a[i], v2=c[i]-b[i], d=Math.abs(v2-v1); if(d>0.02) q.j++; if(v1*v2<-1e-5) q.rev++; q.mx=Math.max(q.mx,d); } q.n++; if(trauma>0.15) q.tr++; } else { a=null; } ph0=ph; a=b; b=c; }
 for(const k in O){ O[k].mx=+O[k].mx.toFixed(3); } return O; }"""
async def main():
    bauen()
    async with Lauf(844,390,1) as L:
        pg=await L.seite(); await pg.evaluate("()=>{ window.srGoS=()=>srOn()?srGo():0; if(typeof drawWorld==='function') drawWorld=()=>{}; }")
        ms=sys.argv[1].split(",") if len(sys.argv)>1 else ["chase","show","lab"]
        if ms==["alle"]: ms=await pg.evaluate("()=>[...BIG_L,...PT_GAMES.map(g=>g.id)]")
        for m in ms:
            for die in (0,1):
                r=await pg.evaluate(M,[m,120,die]); print(m,"raus" if die else "    ","  ".join(f"{k}: n{v['n']} Ruck{v['j']} max{v['mx']} Wechsel{v['rev']} Beben{v['tr']}" for k,v in r.items()))
        print(L.fehler)
asyncio.run(main())
