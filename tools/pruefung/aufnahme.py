"""Nimmt echte Partien der großen Modi auf (Rohdaten für die Vorschaubilder der Spielauswahl).
python3 aufnahme.py lab|show|chase|board Startwert Runden Ziel.json [Karte] ; je Runde: Startzustand, Spuren aller Figuren (30 je Sekunde), Ereignisse, Ergebnis."""
import sys, json
from gemeinsam import *
REC = r"""()=>{ window.RQ=[]; window.RC=null; window.BQ=[];
 window.rec=()=>{ const C=PT.cur; const bd=MP.cfg&&MP.cfg.bd; if(bd&&(!BQ.length||BQ[BQ.length-1].sq!==bd.sq)) BQ.push(JSON.parse(JSON.stringify(bd))); if(!C||!MP.cfg.pa) return; const sr=srOn(), pa=MP.cfg.pa; if(!RC||RC.s!==C.s){ if(RC) RQ.push(RC); const c=RC={s:C.s,m:sr?pa.m:C.G.id,r:sr?pa.r:pa.r,sq:bd?bd.sq:0,sr:sr?JSON.parse(JSON.stringify({x:srSt().x,sc:srSt().sc,n:srSt().n})):null,ids:C.ids.slice(),pl:mpParticipants().map(p=>[p.peer,p.me?"You":ptName(p),ptSkin(p)]),ev:[],tr:{},T:[],res:null}; for(const i of c.ids) c.tr[i]=[]; const G=C.G; if(!G.__o){ G.__o=G.on; G.on=function(S,who,e){ if(PT.cur&&PT.cur.S===S&&RC&&RC.s===PT.cur.s) RC.ev.push([Math.round(PT.T*1000)/1000,who,e.slice()]); return G.__o.call(this,S,who,e); }; } }
  if(PT.T<-0.2) return; if(pa.res){ if(!RC.res){ RC.res=pa.res; if(sr){ RC.nt=MP.cfg.sr.nt; RC.hd=MP.cfg.sr.hd; } } }
  RC.go=sr?srGo():0; RC.T.push(Math.round(PT.T*1000)/1000); for(const id of RC.ids){ const me=id===ptMe(), r=MP.remotes.get(id), b=me?P:r.bot, out=me?C.me.out:b.out, gone=me?(P.hidden||C.me.out!=null&&PT.T-C.me.out>1.2):!!b.gone; RC.tr[id].push([Math.round(b.x*1000)/1000,Math.round(b.y*1000)/1000,(b.face<0?1:0)|(b.ground?0:2)|(out!=null?4:0)|(gone?8:0)|(b.re>0?16:0)|((me?C.me.done:b.done)!=null?32:0)]); } };
 window.lauf=(s,sk)=>{ for(let i=0;i<s*60;i++){ const C=PT.cur; if(C&&srOn()&&state==='play'&&PT.T>0){ const S=C.S, G=C.G, me='me'; if(PT.T<srGo()){ if(!S.rd.has(me)){ if(G.id==='lab'){ if(!S.__k){ S.__k=labPick(S,me,sk); S.__t=PT.T; } if(PT.T>1.2+Math.random()*2.5&&PT.T>0.5){ const q=labPlace(S,S.__k,me,sk); ptLog(q?['p',q.i,q.x,q.y,q.r,Math.round(PT.T*1000)/1000]:['n']); } } else if(G.id==='show'&&PT.T>2.3) ptLog(['k',G.pick(S,me,sk)]); } } else if(C.me.out==null&&C.me.done==null){ if(window.HB) HB.cd=C.me.cd||0; spielIch(sk); const hb=window.HB; if(hb&&hb.in&&hb.in.f&&G.fire&&G.shoot&&!(PT.T<(C.me.cd||0))){ P.face=hb.in.f; fire(); hb.in.f=0; } if(G.use&&S.it&&S.it.get(me)){ if(S.__i!==S.it.get(me)){ S.__i=S.it.get(me); S.__u=PT.T+0.7+Math.random(); } if(PT.T>S.__u){ G.use(S,PT.T); S.__i=null; } } } } else if(C&&!srOn()&&state==='play'&&PT.T>0){ if(window.HB) HB.cd=C.me.cd||0; spielIch(sk); const hb=window.HB; if(hb&&hb.in&&hb.in.f&&C.G.fire&&C.G.shoot&&!(PT.T<(C.me.cd||0))){ P.face=hb.in.f; fire(); hb.in.f=0; } } else if(state==='party') brettIch(2); fr(); if(i%2===0) rec(); if(i%120===0&&PT.cur) bild(0.01); } }; }"""
async def main():
    m,seed,runden,ziel=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; karte=int(sys.argv[5]) if len(sys.argv)>5 else None
    async with Lauf(844,390) as L:
        pg=await L.seite(); await pg.evaluate(REC)
        await pg.evaluate("""([m,seed,k])=>{ let z=seed; Math.random=()=>{ z=(z+0x6D2B79F5)|0; let t=Math.imul(z^(z>>>15),1|z); t=t+Math.imul(t^(t>>>7),61|t)^t; return ((t^(t>>>14))>>>0)/4294967296; }; save.skin=save.skin; if(k!=null&&BIG[m]){ const i=BIG[m].init; BIG[m].init=()=>Object.assign(i(),{a:k}); } PT.bl=[{n:"Kiwi",sk:"frog",v:2},{n:"Luna",sk:"fox",v:1},{n:"Vortex",sk:"dj",v:2}]; PT.free=null; PT.mode=m; if(m==="board"){ PT.board=k??0; PT.turns=10; } else PT.gv[m]=30; ptSoloStart(); }""",[m,seed,karte])
        for i in range(600):
            n=await pg.evaluate("()=>{ lauf(2,3); return RQ.length; }")
            if n>=runden: break
        q=await pg.evaluate("()=>JSON.stringify(RQ)"); open(ziel,"w").write(q)
        if m=="board": open(ziel.replace(".json","_b.json"),"w").write(await pg.evaluate("()=>JSON.stringify(BQ)"))
        for r in json.loads(q): print(r["r"],r["go"],round(r["T"][-1],1),r.get("hd") or r["m"],[(a[0],a[2]) for a in r["res"] or []])
        print(L.fehler[:3])
asyncio.run(main())
