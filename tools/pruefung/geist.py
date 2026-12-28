"""Geister: Lauf aufnehmen, speichern, wieder laden, Freund jagen, fremde Konten sehen nichts. Startet den Server selbst (wie offline.py)"""
import asyncio, sys, time; from offline import web, srv, aus, URL; from playwright.async_api import async_playwright
LAUF="""([id,v])=>{ hideUI(); const i=LV_BY_ID[id]; if(!save.levels[id]){ save.levels[id]={stars:[false,false,false],done:true}; } startLevel(decodeLevel(LEVELS[i]),{idx:i}); state='play'; P.wait=false; const r=ents.find(e=>e.k==='rocket'), x0=P.x; ents=ents.filter(e=>e.k!=='enemy'); let n=0; while(P.x<r.x-1.2&&n++<9000){ P.inv=9; P.x=P.ox=P.x+v; let y=2; for(let k=2;k<L.H;k++) if(SOLID.has(tch(Math.floor(P.x),k))){ y=k; break; } P.y=P.oy=y; P.vy=0; step(); if(P.win) break; } if(!P.win){ P.x=r.x; P.y=r.y; startWin(r); } return [L.endT,!!GEI.rec]; }"""
async def main():
    w=web(); s=srv(); await asyncio.sleep(10); f=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        async def geraet(n): c=await b.new_context(viewport={'width':874,'height':402},device_scale_factor=2); g=await c.new_page(); g.on('pageerror',lambda e:f.append(n+': '+str(e)[:200])); await g.goto(URL); await g.wait_for_timeout(5000); return g
        A=await geraet('A'); B=await geraet('B'); u='g%d'%(time.time()%1e6)
        async def konto(g,op,n): return await g.evaluate("async([op,n])=>{ const r=await accReq(op,{user:n,pass:'geheim12',save}); if(r.ok){ ACC={user:r.user,token:r.token}; accStore(); accApply(r.save); frConnect(); } return r.ok||r.err; }",[op,n])
        print('Konten',await konto(A,'register',u),await konto(B,'register',u+'x')); await A.wait_for_timeout(1500)
        print('Lauf A',await A.evaluate(LAUF,['1-1',0.12])); await A.wait_for_timeout(2500); print('Lauf B',await B.evaluate(LAUF,['1-1',0.09])); await B.wait_for_timeout(2500)
        print('gespeichert',await A.evaluate("()=>{ const q=ghLoad('1-1'); return [q.t,q.d.length,ghOpen(q.d).length]; }"))
        print('vor der Freundschaft',await B.evaluate("async u=>await accReq('ghget',{user:ACC.user,token:ACC.token,f:u,id:'1-1'})",u))
        await A.evaluate("u=>frSend({t:'req',u})",u+'x'); await A.wait_for_timeout(1500); await B.evaluate("u=>frSend({t:'acc',u})",u); await B.wait_for_timeout(2000); await A.evaluate("()=>accSync()"); await B.evaluate("()=>rbLoad(true)")
        for g,n in ((A,'a'),(B,'b')):
            await g.evaluate("()=>{ state='title'; startLevel(decodeLevel(LEVELS[LV_BY_ID['1-1']]),{idx:LV_BY_ID['1-1']}); }"); await g.wait_for_timeout(1500); await g.screenshot(path=f'/tmp/s2/gh_{n}1.png'); print(n,await g.evaluate("()=>GEI.g&&[GEI.g.u,GEI.g.me,GEI.g.t,GEI.g.l.length,levelTime]")); await g.keyboard.down('ArrowRight'); await g.wait_for_timeout(900); await g.screenshot(path=f'/tmp/s2/gh_{n}2.png'); await g.keyboard.up('ArrowRight')
        await B.evaluate("()=>{ const c=ents.find(e=>e.k==='check'); P.x=P.ox=c.x-0.4; P.y=P.oy=c.y; P.inv=9; }"); await B.wait_for_timeout(500); await B.screenshot(path='/tmp/s2/gh_b3.png'); print('Zwischenflagge',await B.evaluate("()=>GEI.dl&&GEI.dl.d"))
        print('zweites Gerät holt eigenen Geist',await A.evaluate("async()=>{ localStorage.removeItem(GH_K+'1-1'); GEI.F.clear(); startLevel(decodeLevel(LEVELS[LV_BY_ID['1-1']]),{idx:LV_BY_ID['1-1']}); await new Promise(r=>setTimeout(r,1500)); return GEI.g&&[GEI.g.me,GEI.g.t,GEI.g.l.length]; }"))
        print('Unsinn abgelehnt',await A.evaluate("async()=>{ const q=o=>accReq('ghput',{user:ACC.user,token:ACC.token,id:'1-1',v:'x',t:20,d:'NN0',...o}); return [await q({d:'<b>'}),await q({id:'../x'}),await q({t:1}),await q({d:'N'.repeat(30000)})].map(r=>r.err); }")); print('Fehler',f)
        await b.close()
    w.kill(); aus(s)
if __name__=='__main__': asyncio.run(main())
