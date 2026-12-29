"""Orbit Ball: python3 ball.py [Partien]
1. Läuft der Ball im Bild gleichmäßig, auch wenn die Bilder ungleich lang sind?  2. Wie tief steckt er in einer Figur, bevor er abprallt?
3. Tore, Schüsse und Siege der Roboter.  4. Hängt er irgendwo fest?"""
from gemeinsam import *
LAUF="""([n,lv,sd])=>{ const o={tore:[],schuss:0,rest:0,ruck:[],tief:[],fest:0,sieg:[0,0,0],bild:0,sek:0}; let seed=sd; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
 for(let k=0;k<n;k++){ PT.bl=[lv[1],lv[0],lv[1]].map(q=>ptNewBot(q)); PT.free=null; PT.mode='mix'; ptSoloStart(); const g=PT_GAMES.findIndex(q=>q.id==='ball'), pa=ptNext(0,3,{},900+sd+k*37); mpHostSet({pa:Object.assign(pa,{g,r:0,t0:Math.round(ptClock()+300)})}); let still=0, lp=null;
  const kick0=PT_GAMES[g].kick; 
  for(let i=0;i<70*60;i++){ const dt=(1/60)*(0.85+rnd()*0.3); mpTick(dt); if(state==='play'&&PT.cur&&PT.cur.G.id==='ball'){ if(!P.wait&&window.spielIch) spielIch(lv[0]); acc+=dt; while(acc>=TICK){ step(); acc-=TICK; } const C=PT.cur, S=C.S, T=PT.T; if(MP.cfg.pa.res) break; if(T<=0.3) continue; o.bild++; o.sek+=dt;
    let b; const m=sOval; let first=null; const tr=[]; b=S&&C.G.at(S,T); const fig=[{x:P.x+0*P.vx,y:P.y}].concat([...MP.remotes.values()].filter(r=>r.bot).map(r=>r.bot)); let t0=9; for(const f of fig){ /* Abstand Ballrand zum sichtbaren Körper (0,33 breit je Seite, 1,3 hoch) */ const cy=Math.max(f.y-0.97,Math.min(f.y-0.33,b.y)); t0=Math.min(t0,Math.hypot(b.x-f.x,b.y-cy)-0.83); } if(t0<-0.05) o.tief.push(-t0);
    if(lp&&lp.ev===S.ev){ const v=Math.hypot(b.vx,b.vy), w=Math.hypot(b.x-lp.x,b.y-lp.y)/dt; if(v>4&&Math.sign(b.vx)===Math.sign(lp.vx)&&Math.abs(b.vx-lp.vx)<0.5&&Math.sign(b.vy)===Math.sign(lp.vy)) o.ruck.push(Math.abs(w-v)/v); } else if(lp) o.schuss++; still=lp&&Math.hypot(b.x-lp.x,b.y-lp.y)<0.004&&T>S.ev.t+0.5?still+dt:0; o.fest=Math.max(o.fest,still); lp={x:b.x,y:b.y,vx:b.vx,vy:b.vy,ev:S.ev}; } }
  const S=PT.cur&&PT.cur.S; if(S){ o.tore.push(S.g.join(':')); const me=ptTeam(ptMe()); o.sieg[S.g[me]>S.g[1-me]?0:S.g[me]<S.g[1-me]?1:2]++; } }
 const q=(l,p)=>{ l.sort((a,b)=>a-b); return l.length?+l[Math.floor((l.length-1)*p)].toFixed(3):0; }; return {tore:o.tore,schuesse:o.schuss,ruckProzent:[q(o.ruck,.5)*100,q(o.ruck,.95)*100],stecktDrin:[+(o.tief.length/o.bild*100).toFixed(1)+' % der Bilder',q(o.tief,.5),q(o.tief,.95)],laengsterStillstand:+o.fest.toFixed(1),meinTeam_anderes_gleich:o.sieg}; }"""
async def main():
    bauen(); n=int(sys.argv[1]) if len(sys.argv)>1 else 6
    async with Lauf() as L:
        for lv in ([1,1],[2,1],[3,2]):
            g=await L.seite(); print("Stufen",lv,await g.evaluate(LAUF,[n,lv,17]),flush=True); await g.close()
        print("Fehler",list(dict.fromkeys(L.fehler))[:4])
if __name__=="__main__": asyncio.run(main())
