"""Fängt jeder Boss nach dem Tod wirklich wieder von vorn an? python3 neustart.py [17-F …]
Kampf bis in die letzte Phase treiben (mit Treffern, damit die Verwandlungen laufen), dann bossRestart und mit dem frischen Kampf vergleichen: erst sofort, dann 1,5 s später auch im Ablauf."""
import sys, os, json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from gemeinsam import *
JS=r"""id=>{ const auf=()=>{ const o={}, b=L.boss; for(const k in b){ const v=b[k]; if(["t","at","ox","oy","x","y","__n"].includes(k)) continue; if(typeof v==="number") o[k]=Math.round(v*50)/50; else if(typeof v==="boolean"||typeof v==="string"||v===null) o[k]=v; else if(Array.isArray(v)) o[k]="["+v.length+"]"; } return o; };
 const los=()=>{ startLevel(decodeLevel(LEVELS[LV_BY_ID[id]]),{idx:LV_BY_ID[id]}); state='play'; P.wait=false; fortGo(false); }; const mitte=()=>{ P.dead=false; P.hidden=false; P.x=P.ox=L.boss.ax0!=null?(L.boss.ax0*0.7+L.boss.ax1*0.3):(L.fort?(L.fort.h0+L.fort.h1)/2:P.x); P.vx=0; if(P.y>L.H-1){ P.y=P.oy=L.boss.gY??5; P.vy=0; } P.inv=9; };
 const lauf=n=>{ for(let i=0;i<n;i++){ mitte(); step(); } }; hurt=()=>{}; die=()=>{};
 los(); lauf(40); const f0=auf(); lauf(90); const f1=auf(), st1=L.boss.st; los(); lauf(40); const b=L.boss; for(let n=0;n<14&&b.hp>1;n++){ lauf(200); b.binv=0; b.stunDmg=0; try{ b.lightHit=true; hitBoss(b,1); b.lightHit=false; }catch(e){ return "hit "+e.message; } lauf(160); } const tief=b.hp; lauf(200);
 bossRestart(); lauf(40); const g0=auf(); lauf(90); const g1=auf(); const d=(a,b)=>{ const r={}; for(const k of new Set([...Object.keys(a),...Object.keys(b)])) if(a[k]!==b[k]) r[k]=[a[k],b[k]].map(v=>v===undefined?"-":v); return r; }; return [tief,d(f0,g0),d(f1,g1)]; }"""
async def main():
    bauen()
    async with Lauf(640,300) as L:
        ids=sys.argv[1:] or [f"{w}-F" for w in range(1,31)]
        for id in ids:
            g=await L.seite(); await g.evaluate("()=>{ muted=true; window.requestAnimationFrame=()=>0; }")
            try: r=await g.evaluate(JS,id)
            except Exception as e: r=str(e)[:140]
            print(id,json.dumps(r,ensure_ascii=False).replace('"','')[:900],flush=True); await g.close()
        print(list(dict.fromkeys(L.fehler))[:3])
asyncio.run(main())
