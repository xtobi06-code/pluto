"""Sieht man vom anderen alles? python3 partnerbild.py [16-5 17-2 …] [--bilder]
Nur Gerät A spielt: Es springt nacheinander zu allem, was im Level steht (Plattformen, Gegner, Geräte), B sieht zu. Verglichen wird Schritt für Schritt der ganze sichtbare Zustand (L und ents):
Was sich auf Dauer unterscheidet, bekommt B nicht mit. --bilder: dieselbe Stelle auf beiden Geräten nebeneinander nach /tmp/pluto-bilder/partner-*.png, --nur=puste,jly nur diese Ziele"""
from koop import *
VOLL="()=>{ for(const l of LEVELS) save.levels[l.id]={stars:[false,false,false],done:true,bestTime:60,bestCoins:0}; mpSendPresence(true); }"
MESS=r"""()=>{ window.AUG=new Map(); const weg=new Set(["floorC","bzK","bzH","bzR","coins","grid","q","kl","sag","wCo","ox","oy","an0","w0","bumps","solidC","lives","hearts","wgT","flow","nah","tr","ro","dr","rufT","hs"]);
 const zahl=v=>typeof v==="number"?Math.round(v*20)/20:typeof v==="boolean"?+v:typeof v==="string"&&v.length<12?v:undefined;
 window.BLD=()=>{ const o={}; const obj=(p,q)=>{ for(const k in q){ if(weg.has(k)) continue; const v=zahl(q[k]); if(v!==undefined) o[p+"."+k]=v; } }; for(const k in L){ if(weg.has(k)) continue; const v=L[k]; if(Array.isArray(v)) v.forEach((q,i)=>{ if(q&&typeof q==="object"&&!Array.isArray(q)) obj(k+"["+i+"]",q); }); else if(v&&typeof v==="object"&&!(v instanceof Uint8Array)&&!v.k) { for(const i in v){ const q=v[i]; if(q&&typeof q==="object") obj(k+"{"+i+"}",q); else if(zahl(q)!==undefined) o[k+"{"+i+"}"]=zahl(q); } } else if(zahl(v)!==undefined&&k!=="time"&&k!=="t") o[k]=zahl(v); }
   for(const e of ents){ if(e.id==null||e.k==="coin") continue; const p=e.k+":"+(e.type||"")+"#"+e.id; for(const k of ["x","y","st","alive","on","cr","w","an","dip","sq","sink","fall","ph","hidden","li","dir"]) if(zahl(e[k])!==undefined) o[p+"."+k]=zahl(e[k]); } return o; };
 const s=step; step=function(){ s(); if(coOn()&&CO.on&&CO.k%12===0){ AUG.set(CO.k,BLD()); if(AUG.size>900) AUG.delete(AUG.keys().next().value); } };
 window.ZIELE=()=>{ const Z=[]; for(const e of ents) if(["plat","enemy","geyser","tele","lantern"].includes(e.k)&&e.x>0&&e.type!=="boss") Z.push([e.k+":"+(e.type||""),e.x+(e.k==="plat"?e.w/2:0),e.y-(e.k==="plat"?1:3)]); for(const k in L){ const v=L[k]; if(Array.isArray(v)) for(const q of v) if(q&&typeof q.x==="number"&&typeof q.y==="number"&&!q.k) Z.push([k,q.x+0.01,q.y-1.4]); } const n={}, R=[]; for(const z of Z){ n[z[0]]=(n[z[0]]||0)+1; if(n[z[0]]<4&&z[2]>1&&z[1]>1&&z[1]<L.W-1) R.push(z); } return R; }; }"""
async def main():
    a=sys.argv[1:]; bild="--bilder" in a; nur=next((x[6:].split(",") for x in a if x.startswith("--nur=")),None); a=[x for x in a if not x.startswith("--")]; bauen()
    async with Lauf(640,300) as L:
        A,B,code=await zwei(L); G=(A,B)
        for g in G: await g.evaluate(MESS); await g.evaluate(VOLL)
        await A.wait_for_timeout(1500); ges={}
        for id in a:
            w,k=await A.evaluate("id=>{ for(let w=0;w<WORLDS.length;w++){ const k=WORLDS[w].ids.indexOf(id); if(k>=0) return [w,k]; } }",id)
            await A.evaluate("([w,k])=>{ MAP.w=w; MAP.cur=MAP.sel=k; MAP.travel=null; MAP.reveal=null; coStart(w,k); }",[w,k])
            for _ in range(60):
                await A.wait_for_timeout(100)
                if await B.evaluate("id=>coOn()&&CO.on&&CO.k>5&&MP.cfg.co.id===id",id): break
            for g in G: await g.evaluate("()=>{ AUG.clear(); coHearts=()=>{ if(L) L.lives=4; }; hurt=()=>{}; }")
            Z=[z for z in await A.evaluate("()=>ZIELE()") if not nur or z[0] in nur]; n=0
            for z in Z:
                await A.evaluate("z=>{ if(P.dead||P.win) return; P.vine=P.bub=0; P.x=P.ox=z[1]; P.y=P.oy=z[2]; P.vx=0; P.vy=2; P.ground=false; P.inv=0; input.jumpEdge=false; }",z)
                if bild:
                    # B schaut auf A
                    await B.evaluate("()=>{ if(!window.UC){ window.UC=updateCam; updateCam=function(){ const c=coMate()&&coMate().cur; if(!c) return UC(); const v=camView(c.x,c.y,1); cam.x=cam.px=v.x; cam.y=cam.py=v.y; }; } }")
                    await A.wait_for_timeout(900 if n%2 else 520); os.makedirs("/tmp/pluto-bilder",exist_ok=True); n+=1
                    for s,g in zip("AB",G): await g.screenshot(path=f"/tmp/pluto-bilder/partner-{id}-{n:02d}{s}.png")
                    await A.wait_for_timeout(400)
                else: await A.wait_for_timeout(620)
            await A.wait_for_timeout(700)
            x,y=[json.loads(await g.evaluate("()=>JSON.stringify(Object.fromEntries(AUG))")) for g in G]; ge=[t for t in x if t in y]; F={}; ex={}
            for t in ge:
                for p in set(x[t])|set(y[t]):
                    u,v=x[t].get(p),y[t].get(p)
                    if u==v or isinstance(u,(int,float)) and isinstance(v,(int,float)) and abs(u-v)<0.16: continue
                    import re; c=re.sub(r"[#\[{][^.]*",'',p); F.setdefault(c,set()).add(t); ex.setdefault(c,(t,p,u,v))
            print(id,"Ziele",len(Z),"Vergleiche",len(ge),"| anders:",{c:(len(F[c]),)+ex[c] for c in sorted(F,key=lambda c:-len(F[c])) if len(F[c])>2},flush=True)
            await A.evaluate("()=>mpHostSet({ph:'lobby',back:1})"); await A.wait_for_timeout(600)
        print("Fehler",list(dict.fromkeys(L.fehler))[:8])
asyncio.run(main())
