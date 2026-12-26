# Misst, wo und wie lange das Bild bebt oder ruckt (alle Szenen, Welten und Party-Spiele)
import sys
from gemeinsam import *
# Längstes Beben am Stück und Summe je Zustand; misst, was drawWorld wirklich verwendet
SP="""()=>{ window.Q={}; const d=drawWorld; drawWorld=function(a){ window.TR=trauma; return d.apply(this,arguments); }; window.miss=(k,dt)=>{ const q=Q[k]||(Q[k]={t:0,s:0,mx:0,c:0,pk:0}); q.t+=dt; const T=window.TR||0; if(T*T>0.01){ q.s+=dt; q.c+=dt; q.mx=Math.max(q.mx,q.c); q.pk=Math.max(q.pk,T); } else q.c=0; window.TR=0; }; }"""
async def main():
    bauen()
    async with Lauf(844,390,1) as L:
        pg=await L.seite(); await pg.evaluate(SP)
        fm=lambda r:"\n".join(f"   {k}: {v['t']:.1f}s, Beben zus. {v['s']:.1f}s, am Stück {v['mx']:.2f}s, Spitze {v['pk']:.2f}" for k,v in r.items() if v['s']>0) or "   kein Beben"
        # 1) Tod, Raketenstart, Levelende
        for lv in ("1-1","3-3","7-3"):
            r=await pg.evaluate("""id=>{ Q={}; startLevel(decodeLevel(LEVELS[LV_BY_ID[id]]),{idx:LV_BY_ID[id]}); P.wait=false; const go=(k,n)=>{ for(let i=0;i<n;i++){ frameIn(last+16.7); miss(k(),1/60); } }; go(()=>'start '+state,60); die(false); go(()=>P.dead?'tot':'nach Tod',180); const g=ents.find(e=>e.k==='rocket'||e.k==='goal'); if(L.goal||g){ } return Q; }""",lv); print(lv); print(fm(r))
        # 2) Bosse: Sieg und danach
        ids=await pg.evaluate("()=>Object.keys(LV_BY_ID).filter(k=>/-F$/.test(k))")
        for lv in ids:
            r=await pg.evaluate("""id=>{ Q={}; startLevel(decodeLevel(LEVELS[LV_BY_ID[id]]),{idx:LV_BY_ID[id]}); P.wait=false; if(L.fort&&typeof fortGo==='function') try{ fortGo(false); }catch(e){} const b=L.boss; if(!b) return Q; P.x=P.ox=b.x-4; P.inv=999; const go=(k,n)=>{ for(let i=0;i<n;i++){ P.inv=99; frameIn(last+16.7); miss(k(),1/60); } }; go(()=>'Auftritt',200); b.hp=0.001; trauma=0.9; killEnemy(b,true); L.bossDead=true; go(()=>'nach Sieg '+state,420); return Q; }""",lv); print(lv); print(fm(r))
        # 3) Ziel erreichen
        for lv in ("1-1","5-2","12-1"):
            r=await pg.evaluate("""id=>{ Q={}; startLevel(decodeLevel(LEVELS[LV_BY_ID[id]]),{idx:LV_BY_ID[id]}); P.wait=false; const o=ents.find(e=>e.k==='goal'||e.k==='rocket'); if(!o) return {ents:{t:0,s:1,mx:0,pk:0}}; P.x=P.ox=o.x; P.y=P.oy=o.y-0.01; for(let i=0;i<900;i++){ P.inv=99; frameIn(last+16.7); miss(state+(P.win?' Rakete '+(winT>winT?'':'') :''),1/60); } return Q; }""",lv); print("Ziel",lv); print(fm(r))
        # Tor-Szenen der Festungen und Stillstand in jeder Welt
        for lv in ids:
            r=await pg.evaluate("""id=>{ Q={}; startLevel(decodeLevel(LEVELS[LV_BY_ID[id]]),{idx:LV_BY_ID[id]}); P.wait=false; const f=L.fort; if(!f||!f.in) return Q; P.x=P.ox=f.in.x; P.y=P.oy=f.in.y; P.ground=true; trauma=0.5; let s=0; for(let i=0;i<240;i++){ P.inv=99; if(FTR) s++; frameIn(last+16.7); miss(FTR?'Tor-Szene':'davor/danach',1/60); } Q.szene={t:s/60,s:1e-9,mx:0,c:0,pk:0}; return Q; }""",lv); print("Tor",lv); print(fm(r))
        for w in range(1,15):
            r=await pg.evaluate("""id=>{ Q={}; startLevel(decodeLevel(LEVELS[LV_BY_ID[id]]),{idx:LV_BY_ID[id]}); P.wait=false; for(const k of [0,0.35,0.7]){ if(k){ const x=Math.round(L.W*k); let y=2; while(y<L.H-1&&!solidAt(x,y)) y++; P.x=P.ox=x+0.5; P.y=P.oy=y-0.01; } for(let i=0;i<300;i++){ P.inv=99; P.dead=false; L.lives=9; frameIn(last+16.7); miss('stehen',1/60); } } return Q; }""",f"{w}-3"); print("stehen",w); print(fm(r))
        # 4) Brett: ganze Partie
        r=await pg.evaluate("""()=>{ Q={}; PT.bl=[1,2,3].map(v=>ptNewBot(v)); PT.free=null; PT.mode='board'; PT.turns=3; ptSoloStart(); let n=0; while(n++<60*60*14){ brettIch(2); spielIch(1); frameIn(last+16.7); const b=MP.cfg&&MP.cfg.bd; miss(state==='play'?'Spiel '+(PT.cur?ptPhase():'-')+(PT.cur&&PT.cur.me.out!=null?' raus':P&&P.dead?' tot':''):state+' '+PT.view+' '+(b?b.ph:''),1/60); if(state==='party'&&PT.view==='podium') break; } return [Q,n]; }"""); print("Brett",r[1]); print(fm(r[0])); print("   Phasen:",sorted(r[0]))
        print(L.fehler[:4])
asyncio.run(main())
