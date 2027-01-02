"""Zwei kleine Zusagen: Mitfahrer auf dem Ball kommt durch jeden Reifen, durch den der Lenker kommt. Im Stein-Spiel springt oben niemand beim Werfen."""
from gemeinsam import *
async def main():
    bauen()
    async with Lauf(420,200) as L:
        g=await L.seite()
        print("Reifen",await g.evaluate("""()=>{ const r={gleich:0,anders:0,frei:0}; for(const id of ['22-1','22-2','22-3','22-4','22-5','22-6','22-F']){ loadLevel(LV_BY_ID[id]); state='play'; banner=0; P.wait=false; const b=L.baL[0], H=hurt; for(const q of L.reif||[]) for(let h=-2;h<=4;h+=0.25){ const z=[]; for(const o of [0.42,-0.42]){ let t=0; hurt=()=>{ t=1; }; for(let d=-1;d<=1;d+=0.1){ b.x=b.qx=q.x+d; b.y=b.qy=q.y+h; b.aus=0; P.dead=false; P.nova=0; P.baN=b.n+1; P.baO=o; P.x=b.x+o; P.y=b.y-BA_R-Math.sqrt(BA_R*BA_R-o*o); if(Math.abs(P.x-q.x)<0.2+PW/2){ const y=Math.min(P.y,b.y-2*BA_R); } mechPre(); P.baN=b.n+1; } z.push(t); } z[0]===z[1]?r.gleich++:r.anders++; if(!z[0]) r.frei++; } hurt=H; } return r; }"""))
        print("Steine",await g.evaluate("""()=>{ const fr=()=>frameIn(last+16.7), r={würfe:0,sprung:0,lage:0}; PT.bl=[0,1,2].map(()=>ptNewBot(1)); PT.free=null; PT.mode='mix'; ptSoloStart(); let oben=0; for(let k=0;k<14&&oben<3;k++){ const pa=ptNext(0,3,{},500+k*91); pa.g=PT_GAMES.findIndex(q=>q.id==='rocks'); pa.ps=['solo','bot0','bot1','bot2'].map(x=>x); pa.ps[0]=ptMe(); pa.t0=ptClock()+200; mpHostSet({pa}); for(let i=0;i<5;i++) fr(); if(!ptIsB(ptMe())) continue; oben++; let n=0; while(!MP.cfg.pa.res&&n++<1200){ if(n%40===0){ input.jumpEdge=true; keys.Space=true; r.würfe++; } if(n%40===6) keys.Space=false; fr(); if(PT.cur&&PT.cur.S&&PT.cur.S.t>0&&P.vy<-4) r.sprung++; } } r.oben=oben; return r; }""")); print(L.fehler[:3])
asyncio.run(main())
