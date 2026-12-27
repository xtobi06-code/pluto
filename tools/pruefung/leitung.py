"""Online-Spiele mit echter Leitungsverzögerung: python3 leitung.py [Spiele, z. B. flap,count,chase | alle] [Verzögerung ms] [Schwankung ms] [Breite] [Höhe]
Braucht den Server lokal:  cd server && npx wrangler dev --port 8787 --ip 127.0.0.1
Anna (Gastgeberin), Ben und zwei Roboter. Jede Nachricht braucht vom Gerät zum Server und zurück so lange wie im Mobilfunk.
Meldet auf jedem Gerät: Figuren, die gar nicht mitspielen; Raketen, die durch Tore ragen; eigene Zonen in Comet Chase; Sprünge der Figuren."""
import http.server, threading, functools, time
from gemeinsam import *
PORT=int(os.environ.get("PLUTO_PORT","8097"))
class Still(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
def netz(lag,jit): return """(()=>{ const W=window.WebSocket, L=%d, J=%d; window.WebSocket=class extends W{ constructor(...a){ super(...a); (window.__ws=window.__ws||[]).push(this); this.q1=0; this.q2=0; } send(d){ const t=Math.max(this.q1,performance.now()+L+Math.random()*J); this.q1=t; setTimeout(()=>{ try{ super.send(d); }catch(e){} },t-performance.now()); } set onmessage(f){ super.onmessage=ev=>{ const t=Math.max(this.q2,performance.now()+L+Math.random()*J); this.q2=t; setTimeout(()=>f(ev),t-performance.now()); }; } get onmessage(){ return super.onmessage; } }; })();"""%(lag,jit)
WACHE="""()=>{ window.LF={gef:{},geist:new Map(),tor:{},torN:{},sprung:[],n:0,zone:0,zoneN:0}; const lp=new Map();
 { const s=step; step=function(){ try{ if(window.ICH!=null&&PT.cur&&state==='play'&&PT.cur.me.out==null&&PT.cur.me.done==null) spielIch(window.ICH); }catch(e){ window.IFehler=(window.IFehler||new Set()).add(e.message); } s(); }; }
 { const p=mpNameTag; mpNameTag=function(x,y,n,...a){ if(ptOn()&&PT.cur&&ptPhase()!=='res'){ const w=mpParticipants().find(q=>!q.me&&ptName(q)===n); if(w&&!ptIn(w.peer)&&x>0&&x<SW&&y>0&&y<SH) LF.geist.set(PT.cur.G.id+':'+n,(LF.geist.get(PT.cur.G.id+':'+n)||0)+1); } return p(x,y,n,...a); }; }
 { const p=mpDrawRemotes; mpDrawRemotes=function(ox,oy){ const r=p(ox,oy); if(ptOn()&&PT.cur&&ptPhase()==='play'){ const C=PT.cur, G=C.G; LF.n++;
   if(G.id==='flap') for(const id of C.S.ids) if(id!==ptMe()&&!C.S.o.has(id)&&PT.T>1.2){ const q=G.seen?G.seen(C.S,id,PT.T):[G.xs(C.S,id),G.y(C.S,id,PT.T),PT.T]; for(const g of C.S.g){ const d=Math.abs(G.gx(g,C.S,id,q[2])-q[0]); if(d<0.72){ LF.torN[id]=(LF.torN[id]||0)+1; const v=Math.abs(q[1]-g.y)-(g.h/2-0.3); if(v>0.04) LF.tor[id]=(LF.tor[id]||0)+1; } } }
   if(!G.nb) for(const z of MP.remotes.values()){ const q=z.cur; if(!q||q.fl&6||!ptIn(z.peer)) continue; const a=lp.get(z.peer); const jn=performance.now(), w=a?Math.hypot(q.x-a[0],q.y-a[1]):0; if(a&&a[2]===C&&!(a[4]&2)&&w>0.8&&w/Math.max(8,jn-a[3])>0.04) LF.sprung.push([G.id,+PT.T.toFixed(1),z.n,+w.toFixed(1)]); lp.set(z.peer,[q.x,q.y,C,jn,q.fl]);
     /* läuft eine lebende Figur im Bild durch eine Gefahr, der sie in Wirklichkeit ausgewichen ist? */ const hz=['meteor','beam','cross'].includes(G.id)?G.hit:G.id==='rocks'&&!ptIsB(z.peer)?G.hits:null; if(hz&&PT.T>1&&ptStat({peer:z.peer,pres:z.pres,r:z}).out==null){ const k=P.dead||P.hidden?'zuschauen':'spielen'; const o=LF.gef[k]||(LF.gef[k]=[0,0]); o[1]++; if(hz.call(G,C.S,PT.T,q.x,q.y)) o[0]++; } } } return r; }; } }"""
async def jagd(A,G,dauer,L):
    """Comet Chase: Alle Geräte müssen denselben Ersten, dasselbe Bildfeld und denselben Fortschritt haben, und niemand bleibt außerhalb am Leben."""
    await A.evaluate("()=>{ MP.over=false; srOpen('chase'); PT.gv.chase=20; mpHostStart(); }"); t0=time.time(); d=[]; f=[]; fern={}; runden={}; anders={}; lauf=laengste=0
    while time.time()-t0<dauer:
        q=dict(zip(G,await asyncio.gather(*[g.evaluate("""()=>{ const C=PT.cur; if(!C||C.G.id!=='chase'||!MP.cfg.pa) return null; const S=C.S, R=PT.T-srGo(), pa=MP.cfg.pa; return {s:C.s,r:pa.r,R,res:!!pa.res,ld:S.ld,lead:S.lead,c:S.c,h:jHalf(R),pr:[...S.pr],o:S.ids.map(id=>{ const z=ptStat(mpParticipants().find(p=>p.peer===id)||{peer:id,pres:{}}); return [id,z.out]; }),aus:P&&!P.dead&&C.me.out==null&&S.c?BIG.chase.left(S,PT.T,P.x,P.y):null}; }""") for g in G.values()])))
        a,b=q.get("Anna"),q.get("Ben")
        if a and b and a["s"]==b["s"]:
            if a["res"]: runden[a["r"]]=runden.get(a["r"]) or round(a["R"],1)
            elif a["R"]>1:
                aus={i for i,o in a["o"] if o is not None}|{i for i,o in b["o"] if o is not None}; pa,pb=dict(a["pr"]),dict(b["pr"])
                for i in pa:
                    if i in pb and i not in aus: d.append(abs(pa[i]-pb[i]))
                    if i not in aus and a["R"]>6 and a["lead"]-pa[i]>22: fern[(a["r"],i[:5])]=fern.get((a["r"],i[:5]),0)+1
                if a["c"] and b["c"]: f.append(abs(a["c"][0]-b["c"][0])+abs(a["c"][1]-b["c"][1]))
                if a["ld"]!=b["ld"] and abs(a["lead"]-b["lead"])>8: anders[a["r"]]=anders.get(a["r"],0)+1; lauf+=1; laengste=max(laengste,lauf)
                else: lauf=0
                if os.environ.get("LAUT"):
                    for i in pa:
                        if i in pb and i not in aus and abs(pa[i]-pb[i])>9: print("  R",round(a["R"],1),i[:5],"bei Anna",round(pa[i],1),"bei Ben",round(pb[i],1),"Erster",a["ld"][:5],round(a["lead"]),b["ld"][:5],round(b["lead"]))
        await asyncio.sleep(0.25)
    d.sort(); f.sort(); z=lambda l,p: round(l[int(len(l)*p)],1) if l else None
    print("Fortschritt, Unterschied zwischen den Geräten Mitte/95%/größter:",z(d,.5),z(d,.95),round(d[-1],1) if d else None); print("Bildfeld, Versatz zwischen den Geräten Mitte/95%/größter:",z(f,.5),z(f,.95),round(f[-1],1) if f else None)
    print("Anderer Erster, längste Strecke am Stück:",round(laengste*0.27,1),"s"); print("Weit abgeschlagen und trotzdem dabei (Runde, Spieler): Messungen",{k:v for k,v in fern.items() if v>3} or "nie"); print("Runden, Dauer:",runden); print("Fehler",list(dict.fromkeys(L.fehler))[:6])
async def main():
    a=sys.argv[1:]; was=(a[0] if a else "count,clock,flap,quick,dash,star").split(","); lag=int(a[1]) if len(a)>1 else 45; jit=int(a[2]) if len(a)>2 else 45; w=int(a[3]) if len(a)>3 else 640; h=int(a[4]) if len(a)>4 else 300
    bauen(); threading.Thread(target=http.server.ThreadingHTTPServer(("127.0.0.1",PORT),functools.partial(Still,directory=os.path.dirname(SEITE))).serve_forever,daemon=True).start()
    async with Lauf(w,h) as L:
        async def gerät(n,ich):
            c=await L.b.new_context(viewport={"width":w,"height":h}); await c.add_init_script(netz(lag,jit)); g=await c.new_page(); g.on("pageerror",lambda e:L.fehler.append(n+": "+str(e)[:260])); await g.goto(f"http://127.0.0.1:{PORT}/{os.path.basename(SEITE)}?server=ws://127.0.0.1:8787"); await g.wait_for_timeout(900)
            await g.evaluate(VOR.replace("window.requestAnimationFrame=()=>0;","")); await g.evaluate(WACHE); await g.evaluate("([n,i])=>{ MP.name=n; ICH=i; showParty(); }",[n,ich]); return g
        A=await gerät("Anna",int(os.environ.get("ANNA","1"))); B=await gerät("Ben",int(os.environ.get("BEN","1"))); G={"Anna":A,"Ben":B}
        await A.evaluate("v=>{ PT.bl=[ptNewBot(v),ptNewBot(v)]; ptInviteCard(); }",int(os.environ.get("BOTS","2"))); await A.wait_for_timeout(1500); code=await A.evaluate("()=>MP.code"); await B.evaluate("c=>mpEnterRoom(c,false)",code); await A.wait_for_timeout(1800)
        if was==["alle"]: was=await A.evaluate("()=>PT_GAMES.map(g=>g.id)")
        await A.evaluate("()=>{ ptClose(); showModes(); showParty(); PT.mode='mix'; PT.rounds=9; }"); await A.wait_for_timeout(800); await A.evaluate("()=>ptPlay()"); await A.wait_for_timeout(1500)
        print("Laufzeit gemessen:",await A.evaluate("()=>Math.round(CLK.rtt)"),"ms hin und zurück")
        if was==["chase"]: await jagd(A,G,int(os.environ.get("DAUER","170")),L); return
        for spiel in was:
            duell=await A.evaluate("i=>!!ptG(i).duel",spiel); ganz=[["alle",None]]
            if duell: ganz=[["Ben gegen Roboter","b0"],["Anna gegen Roboter","a0"]]+([["zwei Roboter","00"]] if spiel in ("count","clock","flap","star") else [])
            if os.environ.get("KURZ"): ganz=[ganz[0]]
            for name,k in ganz:
                await A.evaluate("""([i,k])=>{ const o=ptOrder(), me=ptMe(), ben=o.find(q=>q!==me&&!/^bot/.test(q)), bt=o.filter(q=>/^bot/.test(q)), ps=k==null?o:k==='b0'?[ben,bt[0]]:k==='a0'?[me,bt[0]]:bt.slice(0,2); const pa=ptNext(0,9,{},1+Math.floor(Math.random()*9e8),{ps}); pa.g=PT_GAMES.findIndex(q=>q.id===i); pa.t0=Math.round(ptClock()+900); pa.k='mix'; mpHostSet({pa}); }""",[spiel,k])
                for q in G.values(): await q.evaluate("()=>{ LF.geist.clear(); LF.tor={}; LF.torN={}; LF.gef={}; LF.sprung=[]; LF.n=0; }")
                t0=time.time(); bild=0
                while time.time()-t0<(28 if spiel in ("flap","count","dash") and not os.environ.get("KURZ") else int(os.environ.get("KURZ","14"))):
                    await asyncio.sleep(0.7)
                    if not bild and time.time()-t0>6: bild=1; await asyncio.gather(*[q.screenshot(path=f"{BILDER}/leitung-{spiel}-{k or 'alle'}-{n}.png") for n,q in G.items()])
                    if await A.evaluate("()=>ptPhase()==='res'"): break
                for n,q in G.items():
                    r=await q.evaluate("()=>[LF.n,[...LF.geist],Object.entries(LF.torN).map(([k,v])=>[ptName(mpParticipants().find(p=>p.peer===k)||{}),Math.round(100*(LF.tor[k]||0)/v)+' %']),LF.sprung.slice(0,6),LF.sprung.length,Object.entries(LF.gef).map(([k,v])=>k+' '+(100*v[0]/v[1]).toFixed(1)+' %')]"); print(spiel.ljust(8),name.ljust(20),n.ljust(5),"Bilder",r[0],"| Unbeteiligte zu sehen:",r[1] or "keine","| ragt durchs Tor:",r[2] or "-","| Sprünge:",r[4],r[3] or "","| in Gefahr gezeichnet:",r[5] or "-")
        print("Fehler",list(dict.fromkeys(L.fehler))[:8],[await g.evaluate("()=>[...(window.IFehler||[])]") for g in G.values()])
if __name__=="__main__": asyncio.run(main())
