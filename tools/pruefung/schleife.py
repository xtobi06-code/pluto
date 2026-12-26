"""Suchen, ob Roboter in eine feste Abfolge geraten (Schuss, Sprung, Schuss, Sprung …).
python3 schleife.py 2,2 [Runden]   zeichnet Showdown-Duelle auf und vergleicht jede Stelle mit sich selbst 0,5 bis 3 s später.
Gemeldet: Anteil der Kampfzeit in einer Wiederholung, längste Wiederholung, Zeit ohne Treffer, Siege je Stufe."""
from gemeinsam import *
import numpy as np
AUF="""([bots,N])=>{ PT.bl=[]; for(const v of bots) PT.bl.push(ptNewBot(v)); PT.free=null; PT.mode='show'; PT.gv.show=20; ptSoloStart(); const R=[]; let cur=null, key=null, n=0, it=0, err=0; while(n<N&&it++<60*60*80){ if(MP.over||state==='party'){ ptSoloStart(); key=null; continue; } if(PT.cur&&PT.cur.me.out==null&&PT.T>srGo()){ PT.cur.me.out=0.01; P.dead=true; P.hidden=true; } if(PT.T<0) PT.clk+=500; fr(); const pa=MP.cfg&&MP.cfg.pa; if(!pa||!PT.cur) continue; const T=PT.T-srGo(); if(T>0&&!pa.res){ if(key!==pa.s){ key=pa.s; cur={a:shMap().n,z:[],hp:[]}; } if(it%4===0){ const B=MP.cfg.bots.map(q=>MP.remotes.get(q[0]).bot), al=B.filter(b=>b.out==null); if(al.length===2) cur.z.push([al[0].x,al[0].y,al[1].x,al[1].y,[...PT.cur.S.hp.values()].reduce((a,b)=>a+Math.max(0,b),0)]); } } if(pa.res&&cur){ const w=pa.res.slice().sort((a,b)=>b[2]-a[2])[0]; cur.w=(MP.cfg.bots.find(q=>q[0]===w[0])||[])[3]; cur.t=T; R.push(cur); cur=null; n++; PT.clk+=9000; } } return R; }"""
async def main():
    bauen(); bots=[int(q) for q in sys.argv[1].split(",")]; N=int(sys.argv[2]) if len(sys.argv)>2 else 30
    async with Lauf(844,390) as L:
        pg=await L.seite(); R=await pg.evaluate(AUF,[bots,N])
        ges=rep=0; lang=[]; still=[]; fps=15; W=int(2.5*fps); arten={}
        for r in R:
            z=np.array(r["z"],float)
            if len(z)<W*2: continue
            p=z[:,:4]; hp=z[:,4]; ges+=len(z); lauf=0; best=0; m=np.zeros(len(z),bool)
            for i in range(0,len(z)-W):
                if np.ptp(p[i:i+W],axis=0).max()<0.5: m[i]=True; continue   # beide stehen herum
                for lag in range(8,46):
                    if i+lag+W>len(z): break
                    if np.abs(p[i:i+W]-p[i+lag:i+lag+W]).max()<0.9: m[i]=True; break
            for q in m: lauf=lauf+1 if q else 0; best=max(best,lauf)
            rep+=m.sum(); lang.append((round((best+W)/fps,1) if best else 0,r["a"])); arten.setdefault(r["a"],[]).append(m.mean())
            d=np.where(np.diff(hp)!=0)[0]; g=np.diff(np.concatenate([[0],d,[len(z)]])); still.append(g.max()/fps)
        lang.sort(reverse=True); print("Runden",len(R),"Dauer Mitte",np.median([r["t"] for r in R]).round(1),"Wiederholung %.1f%%"%(100*rep/max(1,ges)),"längste",lang[:5],"ohne Treffer Mitte/max",np.median(still).round(1),max(still).__round__(1)); print({k:round(100*float(np.mean(v)),1) for k,v in arten.items()}); w={}
        for r in R: w[r.get("w")]=w.get(r.get("w"),0)+1
        print("Siege je Stufe",w,"Fehler",L.fehler[:3])
asyncio.run(main())
