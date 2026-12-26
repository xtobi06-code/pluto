import sys
from gemeinsam import *
"""Steht die Kamera schon bei der Ansage richtig? Prüft jedes Party-Spiel auf sechs Bildgrößen."""
async def main():
    bauen()
    async with Lauf(844,390,1) as L:
        for (w,h) in ((667,375),(844,390),(932,430),(1024,768),(1180,820),(1366,1024)):
            pg=await L.seite(w=w,h=h)
            r=await pg.evaluate("""()=>{ const o=[]; drawWorld=drawHUD=()=>{}; for(const id of [...BIG_L,...PT_GAMES.map(g=>g.id)]) for(const vor of [0]){ if(vor){ /* vorher ein anderes Level, damit alte Werte sichtbar werden */ startLevel(decodeLevel(LEVELS[LV_BY_ID['1-1']]),{idx:0}); for(let i=0;i<5;i++) frameIn(last+33.3); }
              PT.bl=[1,2,3].map(v=>ptNewBot(v)); PT.free=null; if(BIG[id]){ PT.mode=id; ptSoloStart(); } else { PT.mode='mix'; ptSoloStart(); mpHostSet({pa:ptNext(1,9,{},4711,{g:PT_GAMES.findIndex(q=>q.id===id)})}); } frameIn(last+33.3); const nb=PT.cur.G.nb, e0=[cam.x,cam.y]; let k=0; while(PT.T<-1&&k++<2000) frameIn(last+33.3); const c0=[cam.x,cam.y], py=P.y, sicht=P.x>cam.x&&P.x<cam.x+VIEW_W&&P.y>cam.y&&P.y<=cam.y+VIEW_H+0.05; while(PT.T<1.2&&k++<3000) frameIn(last+33.3); const d=[cam.x-c0[0],cam.y-c0[1]].map(v=>+v.toFixed(2)); if(Math.abs(e0[1]-c0[1])>0.3||Math.abs(e0[0]-c0[0])>0.3) o.push(id+' springt in der Ansage '+[c0[0]-e0[0],c0[1]-e0[1]].map(v=>v.toFixed(1))); if(!sicht&&!nb||Math.abs(d[1])>0.7||Math.abs(d[0])>1.5) o.push([id,vor?'nach Level':'direkt',sicht?'':'FIGUR NICHT IM BILD',d.join('/'),'P.y '+py.toFixed(1),'cam '+c0[1].toFixed(1)+'+'+VIEW_H.toFixed(1)].join(' ')); } return o; }""")
            print(w,h,len(r)); [print('   ',q) for q in r]
        print(L.fehler)
asyncio.run(main())
