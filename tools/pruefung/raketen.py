"""Raketen: 1. Weltkarten beider Sonnensysteme, langsam, mit Pausen, hin und zurück gewischt: der Bug zeigt immer in Fahrtrichtung.
2. Koop am Ziel (Server lokal nötig wie koop.py): beide Raketen steigen auf beiden Geräten in jedem Bild, keine springt zurück."""
from koop import *
KARTE="""async([sys,tempo,plan,ab])=>{ save.levels={}; for(const w of WORLDS) for(const id of w.ids) save.levels[id]={stars:[1,1,1],done:true}; DEV=true; goSolar(); SOL.sys=sys; SOL.pos=SOL.target=ab!=null?ab:sys?SOL_N+1:2; SOL.lp=null; let N=null; const alt=solShip, auf=()=>new Promise(r=>setTimeout(r,16));
 solShip=function(...a){ const f=Math.sign(cx.getTransform().a); N=[f*Math.cos(a[0]),Math.sin(a[0])]; alt(...a); }; const sp=solSpacing(), ort=p=>sys?sysAt(p):{x:p*sp,y:solPathY(p)}; let falsch=0, n=0, x=SW*0.5, weg=0, lp=SOL.pos, dir=0; const mess=()=>{ const v=SOL.pos-lp; if(Math.sign(v)&&Math.sign(v)!==dir){ dir=Math.sign(v); weg=0; } weg+=Math.abs(v); if(N&&weg>0.02&&Math.abs(v)>1e-5){ const a=ort(lp), b=ort(SOL.pos); n++; falsch+=(b.x-a.x)*N[0]+(b.y-a.y)*N[1]<0; } lp=SOL.pos; };
 pointers.clear(); solDown(x,SH*0.5,9); solMove(x-9*DPR*plan[0],SH*0.5,9); for(const d of plan){ for(let i=0,I=Math.max(70,Math.min(700,45/tempo));i<I;i++){ x-=d*tempo*sp/60; solMove(x,SH*0.5,9); N=null; await auf(); mess(); } for(let i=0;i<10;i++) await auf(); }
 const z=[n,falsch]; n=falsch=0; solUp(x,SH*0.5,9); for(let i=0;i<60;i++){ N=null; await auf(); mess(); } solShip=alt; return [...z,n,falsch]; }"""
AUFZ="""()=>{ window.RKM={}; const p=drawRocket; drawRocket=function(e,sx,sy){ if(P&&P.win&&e.y1){ const n=e===P.rocket?'eigene':'andere'; (RKM[n]=RKM[n]||[]).push([+winT.toFixed(3),+(sy/TS+CAMY-e.y1).toFixed(3)]); } p(e,sx,sy); }; }"""
def pruef(l): rauf=[b[1]-a[1] for a,b in zip(l,l[1:]) if b[0]>=a[0]]; return dict(bilder=len(l),hoehe=round(min(q[1] for q in l),1),zurueck=sum(d>0.02 for d in rauf),sprung=round(max([d for d in rauf]+[0]),2))
async def haupt():
    bauen()
    async with Lauf(874,402,1) as L:
        g=await L.seite(vor=False)
        for sys_ in (0,1) if 'koop' not in sys.argv else ():
            for tempo in (0.04,0.12,0.5):
                for plan in ([1],[-1],[1,-1,1]): r=await g.evaluate(KARTE,[sys_,tempo,plan,None]); print('Karte',sys_+1,'Tempo',tempo,plan,'ziehen',r[:2],'loslassen',r[2:],'' if not r[1]+r[3] else 'FALSCH')
        if 'koop' not in sys.argv:
            for sys_,ab,plan in ((1,8,[-1]),(1,13,[1]),(1,12,[1]),(1,9,[-1])): r=await g.evaluate(KARTE,[sys_,0.3,plan,ab]); print('Rand der Karte 2 ab',ab,plan,r,'' if not r[1]+r[3] else 'FALSCH')
        if 'karte' not in sys.argv:
            A,B,code=await zwei(L,874,402); await asyncio.gather(*[q.evaluate(AUFZ) for q in (A,B)]); await start(A,B,'1-1'); await A.wait_for_timeout(1500)
            await asyncio.gather(*[q.evaluate("()=>{ const o=coRk(coRkNr()); P.x=P.ox=o.x-1.2; P.y=P.oy=o.y; P.vx=P.vy=0; }") for q in (A,B)])
            for i in range(60):
                await A.wait_for_timeout(100)
                if await A.evaluate("()=>!!P.win&&winT>1.9"): break
            await asyncio.gather(A.screenshot(path='/tmp/s2/rk_a.png'),B.screenshot(path='/tmp/s2/rk_b.png')); await A.wait_for_timeout(2500)
            for n,q in (('A',A),('B',B)):
                for k,l in (await q.evaluate("()=>RKM")).items(): print(n,k,pruef(l))
        print('Fehler',list(dict.fromkeys(L.fehler))[:4])
if __name__=="__main__": asyncio.run(haupt())
