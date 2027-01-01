"""Zwei ziellose Spieler auf zwei Geräten: python3 koop_zufall.py [ids oder Welten] [--s=Sekunden] [--je=Level je Welt] [--seed=n]
Beide laufen, springen, schießen und sterben, alle paar Sekunden an einer anderen Stelle. Verglichen wird Schritt für Schritt alles, was eine Nummer hat
(Gegner, Platten, Geräte, Münzen, Sterne, Flaggen), dazu jede Liste des Levels und die Felder. Gemeldet wird nur, was länger als eine Sekunde verschieden bleibt. Server lokal nötig."""
import random
from koop import *
VOLL="()=>{ for(const l of LEVELS) save.levels[l.id]={stars:[false,false,false],done:true,bestTime:60,bestCoins:0}; mpSendPresence(true); }"
AUF=r"""()=>{ window.RZ=new Map(); const einf=v=>typeof v==='number'||typeof v==='boolean'||typeof v==='string'||v===null; const rd=v=>typeof v==='number'?Math.round(v*100)/100:v;
 const AUS=new Set(['ox','oy','dx','dy','bs','co','id','mine','his','was','flash','walk','sag','lS','bo','bod','kl','on_','hear','sndT','upK']);
 const zust=()=>{ const o={}; for(const e of ents){ if(e.id==null||e.temp) continue; if(e.k==='coin'||e.k==='star'){ continue; } const q={}; for(const f of ['x','y','alive','on','st','hp','w','h','open','f','s']) if(einf(e[f])&&e[f]!==undefined&&!AUS.has(f)) q[f]=rd(e[f]); if(e.k==='enemy'&&!e.alive) { o['E'+e.id+' '+(e.type||e.k)]={alive:false}; continue; } o['E'+e.id+' '+(e.type||e.k)]=q; }
  o.muenzen={n:ents.filter(e=>e.k==='coin'&&e.id!=null&&!e.gone).length,c:L.coins}; o.sterne={s:L.stars.map(Number).join('')}; o.feld={h:[...L.grid].reduce((h,v)=>(h*31+v)|0,7)}; o.flagge={x:L.check?L.check.x:-1};
  for(const k in L){ if(['grid','stars','bumps','coins','W','H','name','lives','parts','amb','dust'].includes(k)||/^amb|^sky|^wg[TpS]|^fwS|^bz|^floorC|^lastX/.test(k)) continue; const v=L[k]; if(einf(v)){ if(v!==undefined) o['L.'+k]={v:rd(v)}; } else if(v&&typeof v==='object'&&!(v instanceof Map)&&!(v instanceof Set)&&!v.k){ const es=Object.entries(v); if(es.length>160) continue; const q={}; for(const [i,z] of es){ if(einf(z)) q[i]=rd(z); else if(z&&typeof z==='object'&&!z.k){ for(const f in z) if(einf(z[f])&&!AUS.has(f)&&f!=='n') q[i+'.'+f]=rd(z[f]); } } if(Object.keys(q).length&&Object.keys(q).length<700) o['L.'+k]=q; } } return o; };
 const s=step; step=function(){ s(); if(!coOn()||!CO.on||state!=='play'||window.ZU) return; if(CO.k%10===0){ RZ.set(CO.k,zust()); if(RZ.size>400) RZ.delete(RZ.keys().next().value); } };
 window.RZLEER=()=>{ RZ.clear(); window.KF=''; }; window.RZTEXT=()=>JSON.stringify([...RZ]);
 window.RZVGL=t=>{ const A=new Map(JSON.parse(t)), lauf={}, out={}; let n=0; for(const [k,a] of A){ const b=RZ.get(k); if(!b) continue; n++; const neu=new Set(); for(const g of new Set([...Object.keys(a),...Object.keys(b)])){ const x=a[g], y=b[g]; if(!x||!y){ if((x||y).alive===false) continue; neu.add(g+' da'); if(!lauf[g+' da']) lauf[g+' da']=[0,k,x||null,y||null]; continue; } for(const f of new Set([...Object.keys(x),...Object.keys(y)])){ const p=x[f], q=y[f]; if(p===q||p==null&&q==null||!p&&!q) continue; if(typeof p==='number'&&typeof q==='number'&&Math.abs(p-q)<(f==='x'||f==='y'?0.45:0.3)) continue; const i=g+'.'+f; neu.add(i); if(!lauf[i]) lauf[i]=[0,k,p,q]; } }
   for(const i in lauf) if(!neu.has(i)) delete lauf[i]; else { lauf[i][0]++; if(lauf[i][0]>=7&&(!out[i]||out[i][0]<lauf[i][0])) out[i]=[...lauf[i]]; } } return [n,Object.entries(out).sort((a,b)=>b[1][0]-a[1][0]).slice(0,30)]; };
 window.HIN=x=>{ x=clamp(x,3,L.W-6); for(let d=0;d<40;d++) for(const c of [Math.floor(x)+d,Math.floor(x)-d]) if(c>2&&c<L.W-4) for(let y=2;y<L.H-1;y++) if((SOLID.has(tch(c,y))||tch(c,y)==="-")&&!SOLID.has(tch(c,y-1))&&!SOLID.has(tch(c,y-2))&&tch(c,y-1)!=="^"){ if(P.dead||P.win) return 0; P.x=P.ox=c+0.5; P.y=P.oy=y; P.vx=P.vy=0; P.plat=null; for(const q of ['vine','bub','baN','pgn','pte','sl','ft']) if(P[q]) P[q]=0; P.inv=1; return c; } return 0; };
 window.HIY=(x,y)=>{ if(P.dead||P.win) return; P.x=P.ox=x; P.y=P.oy=y; P.vx=P.vy=0; P.plat=null; P.inv=1; }; }"""
async def main():
    opt=dict(a[2:].split("=") for a in sys.argv[1:] if a.startswith("--")); wahl=[a for a in sys.argv[1:] if not a.startswith("--")]; sek=float(opt.get("s",14)); je=int(opt.get("je",6)); rz=random.Random(int(opt.get("seed",1))); bauen()
    async with Lauf(560,270) as L:
        A,B,code=await zwei(L,560,270); G=(A,B)
        for g in G: await g.evaluate(SPION); await g.evaluate(AUF); await g.evaluate(VOLL)
        await A.wait_for_timeout(1500); ids=[]
        for q in wahl or [str(i) for i in range(1,31)]: ids+=[q] if "-" in q else rz.sample([f"{q}-{i}" for i in range(1,7)],je)
        for id in ids:
            w,k=int(id.split("-")[0])-1,int(id.split("-")[1])-1
            await A.evaluate("([w,k])=>{ MAP.w=w; MAP.cur=MAP.sel=k; MAP.travel=null; MAP.reveal=null; coStart(w,k); }",[w,k]); ok=False
            for _ in range(80):
                await A.wait_for_timeout(100)
                if await B.evaluate("id=>coOn()&&CO.on&&CO.k>5&&MP.cfg.co.id===id",id): ok=True; break
            if not ok: print(id,"STARTET NICHT",await A.evaluate("()=>[state,coRoom(),!!coMate()]"),flush=True); await A.evaluate("()=>mpHostSet({ph:'lobby',back:1})"); await A.wait_for_timeout(2500); continue
            for g in G: await g.evaluate("()=>{ RZLEER(); coHearts=()=>{ if(L) L.lives=4; }; }")
            orte=await A.evaluate("()=>ents.filter(e=>['check','star'].includes(e.k)||e.k==='plat'&&e.x>0||e.type&&e.k==='enemy').map(e=>[e.x,e.y])"); t0=time.time(); W=await A.evaluate("()=>L.W")
            while time.time()-t0<sek:
                if orte and rz.random()<0.6: x=rz.choice(orte)[0]
                else: x=rz.random()*W
                for i,g in enumerate(G): await g.evaluate("x=>HIN(x)",x+i*rz.choice([1.5,1.5,-2,6]))
                await A.wait_for_timeout(rz.choice([2200,3200,4200]))
            # eine Sekunde ohne neue Eingaben, damit Nachzügler ankommen
            await asyncio.gather(*[g.evaluate("()=>{ window.__ki=KI; KI=()=>{ input.left=input.right=false; input.touchJump=false; }; }") for g in G]); await A.wait_for_timeout(1500); t=await A.evaluate("()=>{ KI=window.__ki; return RZTEXT(); }"); r=await B.evaluate("t=>{ KI=window.__ki; return RZVGL(t); }",t); z=[await g.evaluate("()=>[CO.k,CO.dv,CO.fd||0,CO.d,state,P.dead,window.KF||'']") for g in G]
            print(id,r[0],json.dumps(r[1],ensure_ascii=False)[:1100] if r[1] else "gleich","|",z if r[1] or z[0][6] or z[1][6] else "",flush=True)
            await A.evaluate("()=>mpHostSet({ph:'lobby',back:1})"); await A.wait_for_timeout(700)
        print("Fehler",list(dict.fromkeys(L.fehler))[:8])
asyncio.run(main())
