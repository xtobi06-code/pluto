"""Editor für echte Level: Festung bearbeiten, Code kopieren, im Projekt einlesen, Entwurf nach Neuladen, verlassen. Braucht das Passwort in der Umgebungsvariable PLUTO_DEV_PW (nie ins Repo schreiben)."""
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
            await A.context.grant_permissions(['clipboard-read','clipboard-write']); print('Speicherweg am Server zu',await A.evaluate("async()=>await devReq('level',{key:DEVKEY,id:'12-F',level:null})")); T=lambda x,y:A.touchscreen.tap(x,y) if False else A.mouse.click(x,y)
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
            await ed('code'); await A.wait_for_timeout(400); print('Fenster',await A.evaluate("()=>UI.innerText.replace(/\\n+/g,' | ').slice(0,200)")); await A.screenshot(path='/tmp/d3c.png')
            await knopf('Copy code'); await A.wait_for_timeout(400); t=await A.evaluate("()=>navigator.clipboard.readText()"); print('Zwischenablage',repr(t[:40]),len(t)); open('/tmp/code.txt','w').write(t)
            print(subprocess.run([sys.executable,REPO+'/tools/uebernehmen.py','/tmp/code.txt'],capture_output=True,text=True).stdout)
            print('Einlesen im Spiel',await A.evaluate("t=>{ const o=parseCode(t); return !!o&&o.d===edEncode().d; }",t)); await A.evaluate("()=>hideUI()")
            await A.reload(); await A.wait_for_timeout(4000); print('Entwurf nach Neuladen',await A.evaluate("()=>{ setDev(true); edOpenLevel('12-F',true); return [ED.dirty,rleDec(edEncode().d).split('-').length-1]; }"))
            await ed('orig'); await A.wait_for_timeout(300); print('Original?',await A.evaluate("()=>UI.innerText.replace(/\\n+/g,' | ')")); await A.screenshot(path='/tmp/d3e.png'); await knopf('Cancel')
            await ed('back'); await A.wait_for_timeout(1300); print('Karte',await A.evaluate("()=>[state,!!ED,UI.style.display,!!mapDraft('12-F'),!!mapDraft('12-5')]")); await A.screenshot(path='/tmp/d3d.png')
            await A.evaluate("()=>mapStart()"); await A.wait_for_timeout(700); print('Go spielt Entwurf',await A.evaluate("()=>[state,playOpts.draft,[...L.grid].filter(c=>c===45).length]"))
            r0=await A.evaluate("()=>JSON.stringify(save.levels['12-F']||null)+save.coins"); await A.evaluate("()=>{ const F=ents.find(e=>e.k==='rocket'); L.bossDead=true; if(L.boss) L.boss.alive=false; P.x=P.ox=F.x; P.y=P.oy=F.y; }"); await A.wait_for_timeout(5000); print('Ende',await A.evaluate("()=>state"),'nichts gewertet',r0==await A.evaluate("()=>JSON.stringify(save.levels['12-F']||null)+save.coins")); await A.screenshot(path='/tmp/d3g.png')
            await A.evaluate("()=>edResume()"); await A.wait_for_timeout(300); print('zurück im Editor',await A.evaluate("()=>[state,ED.lv,ED.dirty]"))
            await A.evaluate("()=>setDev(false)"); print('ohne Developer Mode',await A.evaluate("()=>!!mapDraft('12-F')")); await A.evaluate("()=>setDev(true)")
            # kaputte Festung
            print('Prüfung',await A.evaluate("()=>{ const f=edFort(); ED.stroke={ch:[]}; edSet(Math.floor(f.r.x)-20,f.r.y-1,'F'); const c=edChecks(); return c.hard; }")); await A.evaluate("()=>{ edStrokeCancel(); }")
            await ed('orig'); await A.wait_for_timeout(300); await knopf('Back to original'); await A.wait_for_timeout(300); print('Original zurück',await A.evaluate("()=>[ED.dirty,!!mapDraft('12-F'),ED.msg]"))
            await A.evaluate("()=>edTest(false)"); await A.wait_for_timeout(800); print('Test',await A.evaluate("()=>[state,!!L.fort]")); 
            print(f[:6])
    finally: w.kill(); aus(s)
asyncio.run(main())
