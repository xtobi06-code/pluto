"""Wie überraschend sind Treffer im Bosskampf? python3 vorwarnung.py [1-F …] [Sekunden]
Ein Läufer, der nicht ausweicht, sammelt Treffer. Zu jedem Treffer: was war es, und wie lange war es vorher zu sehen (Alter des Geschosses oder Dauer der Ansage)? Unter 0,6 s fühlt es sich nach Pech an."""
from gemeinsam import *
JS=r"""([id,sek])=>{ const o={}; let s=5; const zf=Math.random, rnd=()=>{ s=(s*16807)%2147483647; return s/2147483647; }; for(const hp of [6,4,2]){ startLevel(decodeLevel(LEVELS[LV_BY_ID[id]]),{idx:LV_BY_ID[id]}); const b=L.boss; state='play'; P.wait=false; banner=0; if(L.fort) fortGo(false); FTR=null; const mh=b.maxHp||6, HP=Math.max(0.5,mh*hp/6); P.x=P.ox=b.x-5; b.seen=true; const born=new Map(); let lst=b.st, lt=0, vor=[], T=0;
   const h0=hurt, d0=die; hurt=()=>{ if(P.inv>0||P.dead) return; P.inv=1.2; let c=null, cd=1.6; for(const e of ents){ if(e===b||e.gone||['rod','gice','coin','star','plat','check','rocket','fgate','lantern'].includes(e.k)) continue; const vert=e.k==='laser'||e.k==='bolt'||e.k==='lbeam', d=vert?Math.abs(e.x-P.x):Math.hypot((e.x||0)-P.x,(e.y||0)-P.y+0.6); if(d<cd){ cd=d; c=e; } } const n=c?(c.k==='enemy'?c.type:c.k):'Boss '+b.st, t=c?(c.k==='laser'?c.warn+(c.t-c.warn):T-(born.get(c)??T)):lt; (o[n]=o[n]||[]).push(+t.toFixed(2)); }; die=()=>{ P.dead=false; P.vy=-12; if(P.y>L.H-1||true){ P.x=P.ox=b.x-5; P.y=P.oy=(b.sy??b.y)-3; } P.inv=1; };
   try{ for(let i=0;i<sek*20;i++){ T=i/60; b.hp=HP; b.alive=true; for(const e of ents) if(!born.has(e)) born.set(e,T); if(b.st!==lst){ lst=b.st; lt=0; } else lt+=1/60; if(i%30===0){ const q=rnd(); input.left=q<0.35; input.right=q>0.65; if(rnd()<0.4) input.jumpEdge=true; } P.dead=false; P.shield=false; fr(); if(state!=='play'){ state='play'; } } }catch(e){ o['FEHLER '+String(e).slice(0,80)]=[0]; } finally{ hurt=h0; die=d0; input.left=input.right=false; } }
  return Object.entries(o).map(([k,l])=>{ l.sort((a,b)=>a-b); return [k,l.length,l[Math.floor(l.length*0.1)],l[Math.floor(l.length/2)],Math.round(100*l.filter(t=>t<0.6).length/l.length)]; }).sort((a,b)=>b[1]-a[1]); }"""
async def main():
    bauen(); a=sys.argv[1:]; sek=int(a.pop()) if a and a[-1].isdigit() else 120
    async with Lauf(844,390) as L:
        pg=await L.seite(); ids=a or await pg.evaluate("()=>LEVELS.map(l=>l.id).filter(i=>i.endsWith('F'))")
        for id in ids:
            r=await pg.evaluate(JS,[id,sek]); print(id," · ".join(f"{k} {n}× (10 %: {p} s, Mitte {m} s, unter 0,6: {u} %)" for k,n,p,m,u in r),flush=True)
        print(L.fehler[:3])
asyncio.run(main())
