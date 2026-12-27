"""Wie viel Bildspeicher hält das Spiel fest? Rundgang durch Karten, Level, Hangar, Minispiele und Modi bei iPhone-Auflösung. python3 speicher.py
Zählt alle Leinwände und Bitmaps, die nach dem Aufräumen noch leben (Safari räumt Tabs bei zu viel Speicher weg), und nennt die größten Erzeuger."""
from gemeinsam import *
MESS="""()=>{ const A=[]; window.ALLE=A; const st=()=>{ const s=String(new Error().stack).split('\\n').slice(3,8).map(q=>(q.match(/at (?:Object\\.|window\\.)?([\\w.$<>]+)/)||[])[1]).filter(q=>q&&!/^(mk|toBmp|window|document)/.test(q)); return s.slice(0,3).join('<'); };
 const ce=document.createElement.bind(document); document.createElement=function(t,o){ const e=ce(t,o); if(t==='canvas') A.push([new WeakRef(e),st(),'c']); return e; };
 const ib=window.createImageBitmap; window.createImageBitmap=function(...a){ const s=st(); return ib(...a).then(b=>{ A.push([new WeakRef(b),s,'b']); return b; }); };
 window.messen=async()=>{ for(let i=0;i<4;i++){ gc(); await new Promise(r=>setTimeout(r,60)); } let z=0; const d={}; for(const [w,s,k] of A){ const e=w.deref(); if(!e||!e.width) continue; const m=e.width*e.height*4/1048576; z+=m; const q=k+' '+s; (d[q]=d[q]||[0,0]); d[q][0]+=m; d[q][1]++; } return [Math.round(z),Object.entries(d).sort((a,b)=>b[1][0]-a[1][0]).slice(0,7).map(([k,v])=>k+': '+v[0].toFixed(1)+' MB in '+v[1])]; };
 window.lauf=n=>{ for(let i=0;i<n;i++) frameIn(last+16.7); }; window.requestAnimationFrame=()=>0; }"""
async def main():
    bauen(); L=Lauf(844,390,3); L.p=await async_playwright().start(); L.b=await L.p.chromium.launch(executable_path=CHROME,args=["--no-sandbox","--js-flags=--expose-gc"])
    c=await L.b.new_context(viewport={"width":844,"height":390},device_scale_factor=3,has_touch=True,is_mobile=True); pg=await c.new_page(); await pg.add_init_script("("+MESS+")()"); pg.on("pageerror",lambda e:L.fehler.append(str(e)[:200])); await pg.goto("file://"+SEITE); await pg.wait_for_timeout(1200); await pg.evaluate("window.requestAnimationFrame=()=>0; audioInit=()=>{}")
    async def m(n):
        await pg.wait_for_timeout(3200); z=await pg.evaluate("messen()"); print(n.ljust(26),z[0],"MB  größte:",", ".join(z[1][:3]),flush=True); return z
    await m("Start")
    for w in range(14): await pg.evaluate("w=>{ for(const id of WORLDS[w].ids) save.levels[id]={stars:[1,1,0],done:true,bestTime:9,bestCoins:1}; MAP.w=w; MAP.cur=MAP.sel=0; goMap(); lauf(12); }",w)
    await m("14 Weltkarten")
    for w in range(14):
        for l in (0,3,6): await pg.evaluate("([w,l])=>{ const id=WORLDS[w].ids[l]; startLevel(decodeLevel(LEVELS[LV_BY_ID[id]]),{idx:LV_BY_ID[id]}); P.wait=false; for(let i=0;i<5;i++){ P.x=Math.min(L.W-3,4+i*30); cam.x=P.x-8; lauf(4); } }",[w,l])
        if w%4==3: await m(f"Level bis Welt {w+1}")
    await m("42 Level"); await pg.evaluate("()=>{ goSolar(); lauf(30); showHangar('skins'); lauf(20); showHangar('shop'); lauf(20); }"); await m("Hangar")
    n=await pg.evaluate("PT_GAMES.length")
    for g in range(n):
        await pg.evaluate("g=>{ PT.bl=[1,2,2].map(v=>ptNewBot(v)); PT.free=null; PT.mode='mix'; ptSoloStart(); const pa=ptNext(0,3,{},4711); pa.g=g; pa.t0=ptClock()+200; mpHostSet({pa}); lauf(40); }",g)
        if g%8==7: await m(f"{g+1} Minispiele")
    for b in range(4): await pg.evaluate("b=>{ PT.board=b; PT.bl=[1,2,2].map(v=>ptNewBot(v)); PT.free=null; PT.mode='board'; ptSoloStart(); lauf(60); }",b)
    await m("4 Bretter")
    for k in ("lab","show","chase"): await pg.evaluate("k=>{ PT.bl=[1,2,2].map(v=>ptNewBot(v)); PT.free=null; PT.mode=k; ptSoloStart(); lauf(200); }",k)
    await m("Modi"); await pg.evaluate("()=>{ mpLeaveRoom&&mpLeaveRoom(); toMenu(); lauf(20); showModes(); lauf(60); toMenu(); lauf(200); }"); z=await m("zurück im Menü"); print(*z[1],sep="\n"); print("JS",await pg.evaluate("Math.round(performance.memory.usedJSHeapSize/1048576)"),"MB Fehler",L.fehler[:3])
    await L.b.close(); await L.p.stop()
asyncio.run(main())
