"""Stein-Spiel: wie oft trifft der Bot oben, auch jemanden, der nur hin und her läuft? python3 steine.py [Runden]"""
from gemeinsam import *
T=r"""([v,n,alt,takt,off])=>{ if(alt) for(let i=0;i<4;i++) RK_KLUG[i]=0; else [0.2,0.6,0.85,0.97].forEach((q,i)=>RK_KLUG[i]=q); const G=ptG('rocks'); if(!G.__b){ G.__b=G.brain; G.brain=function(S,T,b,id,v){ if(id===window.OSZ) return {d:(()=>{ if(window.WK!==PT.cur||T>window.WT){ if(window.WK!==PT.cur){ window.WK=PT.cur; window.WD=1; } window.WD=b.x<2.5?1:b.x>23.5?-1:-window.WD; window.WT=T+window.TAKT*(0.75+Math.random()*0.5); } return window.WD; })()}; return G.__b.call(this,S,T,b,id,v); }; } window.TAKT=takt; const fr=()=>frameIn(last+16.7); let sieg=0, raus=0, zeit=0, alle=0;
 for(let k=0;k<n;k++){ PT.bl=[0,1,2,3].map(()=>ptNewBot(v)); PT.free=null; PT.mode='mix'; window.OSZ=null; ptSoloStart(); const pa=ptNext(0,3,{},900+off*37+k*37); pa.g=PT_GAMES.findIndex(q=>q.id==='rocks'); pa.ps=['bot0','bot1','bot2','bot3']; pa.t0=ptClock()+200; mpHostSet({pa}); let q=0, tot=null; for(let i=0;i<4;i++) fr(); const B=ptBoss()[0]; if(takt>0) window.OSZ=pa.ps.find(x=>x!==B); while(!MP.cfg.pa.res&&q++<9000){ fr(); const S=PT.cur&&PT.cur.S; if(S&&S.out&&window.OSZ&&tot==null&&S.out.has(window.OSZ)) tot=S.out.get(window.OSZ); if(S&&S.out) window.NR=S.out.size; } if(window.NR>=3) sieg++; alle+=window.NR||0; if(tot!=null){ raus++; zeit+=tot; } else zeit+=24; }
 return [sieg,alle,raus,zeit]; }"""
async def main():
    n=int(sys.argv[1]) if len(sys.argv)>1 else 24; stf=[int(q) for q in (sys.argv[2] if len(sys.argv)>2 else "12")]
    for v in stf:
        for takt in (0,0.5,0.9,1.3):
            z=[]
            for alt in (True,False):
                S=[0,0,0,0]; k=0
                while k<n: # in kleinen Stücken, sonst reicht der Speicher nicht
                    async with Lauf(420,200) as L: r=await (await L.seite()).evaluate(T,[v,6,alt,takt,k])
                    k+=6; S=[x+y for x,y in zip(S,r)]
                z.append(f"Sieg {100*S[0]/k:.0f} %, trifft {S[1]/k:.1f} von 3"+(f", Pendler raus {100*S[2]/k:.0f} % nach {S[3]/k:.1f} s" if takt else ""))
            print(["Easy","Normal","Hard","Master"][v],"ohne Pendler" if not takt else f"Wechsel etwa alle {takt} s","| vorher",z[0],"| jetzt",z[1],flush=True)
asyncio.run(main())
