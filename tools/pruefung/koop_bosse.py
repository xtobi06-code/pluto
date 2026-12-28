"""Zu zweit gegen die Bosse: python3 koop_bosse.py [2-F 7-F …] [Sekunden je Boss]
Beide Geräte spielen den Kampf (nur mit der echten Mechanik des Bosses, teils an die passende Stelle gesetzt) und müssen Schritt für Schritt denselben Boss, dieselben Lebenspunkte und dieselben Geschosse zeigen."""
from koop import *
import bosskampf
VOLL="()=>{ for(const l of LEVELS) save.levels[l.id]={stars:[false,false,false],done:true,bestTime:60,bestCoins:0}; CO_B.length=0; for(let i=0;i<WORLDS.length;i++) CO_B.push(i); mpSendPresence(true); }"
KI2=r"""()=>{ const A=TAKT, auf=b=>{ if(P.vy<0&&Math.abs(P.x-b.x)<2&&P.y<b.y) return; P.x=P.ox=b.x+(MP.host?-0.3:0.3); P.y=b.y-b.h-0.25; P.oy=P.y-0.1; P.vy=6; P.ground=false; };
 const flucht=(b,m)=>{ if(CO.k%25===0) m.z=Math.random()<0.5?-1:1; return {d:P.x<b.ax0+1.5?1:P.x>b.ax1-1.5?-1:m.z||1,j:Math.random()<0.06,h:true}; }, da=(m,n)=>CO.k-(m.l||0)>n&&(m.l=CO.k,1);
 const fest=x=>{ let r=null; for(let c=Math.floor(b0().ax0)+1;c<b0().ax1;c++) for(let y=Math.round(b0().sy)-6;y<L.H-1;y++) if((SOLID.has(tch(c,y))||tch(c,y)==="-")&&tch(c,y-1)==="."&&tch(c,y-2)==="."){ if(!r||Math.abs(c+0.5-x)<Math.abs(r[0]-x)) r=[c+0.5,y]; break; } return r; }, b0=()=>L.boss;
 A[3]=(b,m)=>{ if(b.mouthOpen){ const s=P.x<b.x?1:-1; P.x=P.ox=b.x-s*2.2; P.y=P.oy=b.y-0.2; P.vy=0; P.face=s; m.f=1; return {d:0,f:da(m,12)}; } if(m.f||da(m,150)){ m.f=0; const r=fest(b.x+(Math.random()<0.5?-6:6)); if(r){ P.x=P.ox=r[0]; P.y=P.oy=r[1]; P.vy=0; } } return {d:0}; };
 const A5=A[5]; A[5]=(b,m)=>{ const R=ents.filter(o=>o.k==="rod"), r=R[(CO.k/1800|0)%R.length]; if(!r) return {d:0}; if(bossPhase(b)>2&&r.ch<1&&da(m,40)){ P.x=P.ox=r.x; P.y=P.oy=r.y; return {d:0}; } if(da(m,50)){ P.x=P.ox=r.x+(MP.host?0.6:-0.6); P.y=P.oy=r.y; P.vy=0; } return {d:0}; };
 A[7]=(b,m)=>{ if(b.st==="held"&&b.t>0.6){ if(da(m,70)) auf(b); return {d:0}; } const S=ents.filter(o=>o.k==="dspike"&&o.st==="up"); if(S.length&&da(m,200)){ const q=S[(CO.k>>5)%S.length]; P.x=P.ox=q.x; P.y=P.oy=q.y; P.vy=0; } return {d:0}; };
 A[8]=(b,m)=>{ if(b.st==="eclipse"){ const s=ents.find(o=>o.k==="shard"); if(s&&da(m,50)){ P.x=P.ox=s.x; P.y=P.oy=s.y+0.5; P.vy=0; } return {d:0}; } const l=(L.lanterns||[]).find(l=>l.arena&&!l.off&&!(l.flare>0)&&!(l.cd>0)&&Math.hypot(l.x-b.x,l.y-b.y)<5.5); if(l&&da(m,40)){ P.x=P.ox=l.x; P.y=P.oy=l.y; P.vy=0; return {d:0}; } return flucht(b,m); };
 for(let w=9;w<15;w++) A[w]=(b,m)=>{ if(w===12&&b.st==="down"&&b.t>0.3&&b.t<1.2){ for(let j=0;j<2;j++) if(b.im[j]&&da(m,25)){ P.x=P.ox=b.px[j+1]; P.y=b.gY-1.7; P.oy=P.y-0.1; P.vy=6; P.ground=false; return {d:0}; } return {d:0}; } if(bossVulnerable(b)&&b.t>0.3){ if(da(m,60)) auf(b); return {d:0}; } return flucht(b,m); };
 window.KIF=()=>{ const f=L.fort, b=L.boss; input.left=input.right=input.jumpHeld=false; if(P.dead||P.win||FTR) return; if(L.bossDead) return; if(f&&fortZone(P.x)==="out"){ P.x=P.ox=f.in.x-(MP.host?0:1); P.y=P.oy=f.in.y; P.vy=0; P.inv=1; return; } if(!b||!b.alive||coSleeps()) return; const m=window.Km||(window.Km={}); P.inv=1; P.blaster=true; if(CO.k%3===0){ m.r=undefined===m.r?null:m.r; const r=TAKT[bossW(b)](b,m)||{d:0}; m.d=r.d; if(r.j) input.jumpEdge=true; m.h=!!(r.j||r.h); if(r.f) input.fireEdge=true; } input.left=m.d<0; input.right=m.d>0; input.jumpHeld=m.h; };
 window.KI=KIF; const s=REC.set.bind(REC); REC.set=(k,o)=>{ const b=L.boss; o.b=b&&b.alive&&!coSleeps()?[+b.x.toFixed(2),+b.y.toFixed(2),b.st,+b.hp.toFixed(1)]:null; const z={}; for(const e of ents) if(!e.gone&&["wave","boulder","goo","laser","ember","disc","mine","cogp","lbeam","thorn","wdecoy"].includes(e.k)) (z[e.k]=z[e.k]||[]).push(e.x.toFixed(1)+"/"+(e.st||"")); for(const e of ents) if(e.id>=1e5&&e.k==="enemy"&&e.alive&&!e.hidden) (z.minion=z.minion||[]).push(e.x.toFixed(1)); for(const q of ["gice","rod","dspike"]) z[q]=ents.filter(e=>e.k===q).map(e=>q==="rod"?+(e.ch>0):e.st); if(b){ z.panels=(b.panels||[]).map(p=>+!!p.on); z.im=b.im||[]; } z.lat=(L.lanterns||[]).filter(l=>l.arena).map(l=>+(l.flare>0)); o.z=Object.fromEntries(Object.entries(z).filter(q=>q[1].length).map(q=>[q[0],q[1].join()])); return s(k,o); }; }"""
async def main():
    a=sys.argv[1:]; d=int(a.pop()) if a and a[-1].isdigit() else 60; ids=a or [f"{i}-F" for i in range(1,15)]; bauen()
    async with Lauf(640,300) as L:
        A,B,code=await zwei(L); G=(A,B)
        for g in G: await g.evaluate(SPION); await g.evaluate(bosskampf.KOPF); await g.evaluate(KI2); await g.evaluate(VOLL)
        await A.wait_for_timeout(1500)
        for id in ids:
            await A.evaluate("w=>{ MAP.w=w; MAP.cur=MAP.sel=6; MAP.travel=null; MAP.reveal=null; coStart(w,6); }",int(id.split("-")[0])-1)
            for _ in range(60):
                await A.wait_for_timeout(100)
                if await B.evaluate("id=>coOn()&&CO.on&&CO.k>5&&MP.cfg.co.id===id",id): break
            for g in G: await g.evaluate("()=>{ REC.clear(); LGT.length=0; window.Km=null; window.KF=''; CO.dv=0; CO.la=[]; coHearts=()=>{ if(L) L.lives=4; }; }")
            t0=time.time()
            while time.time()-t0<d:
                await A.wait_for_timeout(500)
                if await A.evaluate("()=>!!L.bossDead"): await A.wait_for_timeout(1500); break
            r=[json.loads(await g.evaluate("()=>JSON.stringify([Object.fromEntries(REC),[],[],[CO.k,CO.dv,CO.fd||0,CO.d,L.coins,state,(CO.la||[]).concat([[coLead(),+(coMate().lag||0).toFixed(3)]]),!!L.bossDead,L.boss&&L.boss.hp],LGT])")) for g in G]
            n,s,b,we,gr=vergleich(r[0][0],r[1][0]); x,y=r[0][0],r[1][0]; D={}; F=None
            for k in sorted(x,key=int):
                if k in y:
                    for q in set(x[k]["z"])|set(y[k]["z"]):
                        if x[k]["z"].get(q)!=y[k]["z"].get(q): D[q]=D.get(q,0)+1; F=F or (k,q,x[k]['z'].get(q),y[k]['z'].get(q),x[k]['b'],y[k]['b'])
            erst=next((k for k in sorted(x,key=int) if k in y and x[k]["b"] and y[k]["b"] and (abs(x[k]["b"][0]-y[k]["b"][0])>0.25 or x[k]["b"][2]!=y[k]["b"][2])),None)
            print(id,"besiegt" if r[0][3][7] and r[1][3][7] else f"offen hp {r[0][3][8]}/{r[1][3][8]}",round(time.time()-t0),"s | Boss",b,"Gegner",sum(q[0] for q in s.values()),"anders:",D,"|",r[0][3],r[1][3],"| Treffer",len(r[0][4]),len(r[1][4]),"gleich" if r[0][4]==r[1][4] else ("UNGLEICH",r[0][4][-3:],r[1][4][-3:]),("erst",erst,x[erst]["b"],y[erst]["b"]) if erst else "",F or "",flush=True)
            if not r[0][3][7]: print("   Verlauf",[x[k]["b"]+[x[k]["z"].get("rod")] for k in sorted(x,key=int)[60:] if x[k]["b"]][::40],await A.evaluate("()=>[P.x,P.y,P.dead,L.boss&&L.boss.y,ents.filter(e=>e.k==='rod').map(e=>[e.x,e.y])]"))
            await A.screenshot(path=f"/tmp/s2/kob-{id}.png"); await A.evaluate("()=>mpHostSet({ph:'lobby',back:1})"); await A.wait_for_timeout(700)
        print("Fehler",list(dict.fromkeys(L.fehler))[:8])
asyncio.run(main())
