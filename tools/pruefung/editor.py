"""Editor für echte Level: Festung bearbeiten, für alle speichern, zweites Gerät, Neuladen, Original zurück. Braucht das Passwort in der Umgebungsvariable PLUTO_DEV_PW (nie ins Repo schreiben)."""
import os
HIER=os.path.dirname(os.path.abspath(__file__)); exec(open(HIER+"/offline.py").read().split("async def main")[0])
PW=os.environ['PLUTO_DEV_PW']
async def main():
    w=web(); s=srv(); await asyncio.sleep(12); f=[]
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
            async def ger(n):
                c=await b.new_context(viewport={'width':874,'height':402}); g=await c.new_page(); g.on('pageerror',lambda e:f.append(n+': '+str(e)[:300])); await g.goto(URL); await g.wait_for_timeout(4000); return g
            A=await ger('A'); r=await A.evaluate("async pw=>{ const r=await devReq('login',{pass:pw}); if(r.ok){ devStore(r.key); setDev(true); } return [!!r.ok,r.err]; }",PW); print('Anmelden',r)
            B=await ger('B'); T=lambda x,y:A.touchscreen.tap(x,y) if False else A.mouse.click(x,y)
            async def knopf(txt): await A.evaluate("t=>{ const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===t&&b.offsetParent); if(!b) throw new Error('kein Knopf '+t); b.click(); }",txt)
            async def ed(id): r=await A.evaluate("id=>{ const b=edLayout().btns.find(q=>q.id===id); return b&&[(b.x+b.w/2)/DPR,(b.y+b.h/2)/DPR]; }",id); await T(*r); await A.wait_for_timeout(500)
            await A.evaluate("()=>{ save.levels={}; MAP.w=11; MAP.cur=MAP.sel=6; MAP.travel=null; MAP.reveal=null; goMap(); }"); await A.wait_for_timeout(1200); await A.screenshot(path='/tmp/d3a.png')
            print('Edit-Knopf', await A.evaluate("()=>{ const b=uiButtons.find(b=>/edOpenLevel/.test(String(b.act))); if(!b) return 'fehlt'; b.act(); return state+' '+ED.lv; }"))
            await A.wait_for_timeout(600)
            # Plattform setzen: Werkzeug '-' und im Saal malen
            await A.evaluate("()=>{ const f=edFort(); ED.z=0.45; ED.x=f.h0+4; ED.y=f.gy-15; edClampView(); ED.tool='-'; }")
            p0=await A.evaluate("()=>{ const f=edFort(), ts=TS*ED.z; return [[(f.h0+10.5-ED.x)*ts/DPR,(f.gy-4.5-ED.y)*ts/DPR],[(f.h0+15.5-ED.x)*ts/DPR,(f.gy-4.5-ED.y)*ts/DPR]]; }")
            await A.mouse.move(*p0[0]); await A.mouse.down(); await A.mouse.move(*p0[1],steps=8); await A.mouse.up(); await A.wait_for_timeout(300)
            print('geändert',await A.evaluate("()=>[ED.dirty,edDiff(lvPick(LEVELS[LV_BY_ID['12-F']]),lvPick(edEncode())).txt]")); await A.wait_for_timeout(300); await A.screenshot(path='/tmp/d3b.png')
            await ed('save'); await A.wait_for_timeout(1500); print('Speichern',await A.evaluate("()=>[ED&&ED.msg,ED&&ED.dirty,UI.style.display!=='none'&&UI.innerText.slice(0,120)]")); await A.screenshot(path='/tmp/d3c.png')
            await B.evaluate("async()=>{ await liveFetch(); }"); print('Gerät B',await B.evaluate("()=>[rleDec(LEVELS[LV_BY_ID['12-F']].d).split('-').length-1,LIVE.levels['12-F'].b,lvPrint(LV_ORIG[LV_BY_ID['12-F']])]"))
            await B.reload(); await B.wait_for_timeout(4000); print('B nach Neuladen',await B.evaluate("()=>rleDec(LEVELS[LV_BY_ID['12-F']].d).split('-').length-1"))
            print('eingebautes Level neuer',await B.evaluate("()=>{ const i=LV_BY_ID['12-F'], o=LV_ORIG[i].d; const s=rleDec(o).split(''); s[30]='o'; LV_ORIG[i].d=rleEnc(s.join('')); liveApply(LIVE); const n=rleDec(LEVELS[i].d); return [n[30],n.split('-').length-1]; }"))
            # kaputte Festung
            print('Prüfung',await A.evaluate("()=>{ const f=edFort(); ED.stroke={ch:[]}; edSet(Math.floor(f.r.x)-20,f.r.y-1,'F'); const c=edChecks(); return c.hard; }")); await A.evaluate("()=>{ edStrokeCancel(); }")
            await A.evaluate("()=>edPublish(true)"); await A.wait_for_timeout(1500); print('Original zurück',await A.evaluate("()=>[ED.msg,rleDec(LEVELS[LV_BY_ID['12-F']].d).split('-').length-1]"))
            await A.evaluate("()=>edTest(false)"); await A.wait_for_timeout(800); print('Test',await A.evaluate("()=>[state,!!L.fort]")); 
            print(f[:6])
    finally: w.kill(); aus(s)
asyncio.run(main())
