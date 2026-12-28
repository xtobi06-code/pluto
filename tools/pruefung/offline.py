"""Ohne Netz: Spiel lädt aus dem Vorrat, zwei Geräte spielen getrennt, danach stimmt alles; Bestenliste unter Freunden"""
import asyncio, os, subprocess, sys, json, time, signal
from playwright.async_api import async_playwright
REPO=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..')); PORT=8123; URL=f'http://127.0.0.1:{PORT}/?server=ws://127.0.0.1:8787'
def web(): return subprocess.Popen([sys.executable,'-m','http.server',str(PORT),'--bind','127.0.0.1','--directory',REPO],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
def srv(): return subprocess.Popen('npx wrangler dev --port 8787 --ip 127.0.0.1',shell=True,cwd=REPO+'/server',stdout=open('/tmp/wr.txt','w'),stderr=subprocess.STDOUT,preexec_fn=os.setsid)
def aus(p): os.killpg(os.getpgid(p.pid),signal.SIGKILL); subprocess.run('pkill -9 workerd',shell=True)
LAUF="""(n)=>{ const i=LEVELS.findIndex(l=>l.id===n[0]); hideUI(); startLevel(decodeLevel(LEVELS[i]),{idx:i}); state='play'; P.wait=false; P.inv=99; levelTime=n[1]; L.coins=n[2]; const r=ents.find(e=>e.k==='rocket'); P.x=P.ox=r.x-0.3; P.y=P.oy=r.y; }"""
STAND="()=>JSON.stringify({w:balance(),dq:save.dq,dd:save.dd,cg:bzSum('cg'),lv:LEVELS.filter(l=>idDone(l.id)).map(l=>l.id).join(),rt:Object.entries(save.levels).filter(q=>q[1].rt).map(q=>q[0]+'='+q[1].rt).join(),skin:save.skin,bad:NET.bad,warte:syWait().map(q=>q.join(' ')).join(', '),kl:Object.keys(save).filter(k=>k.startsWith('k_')).length})"
async def main():
    w=web(); s=srv(); await asyncio.sleep(9); f=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        async def geraet(n):
            c=await b.new_context(viewport={'width':874,'height':402}); g=await c.new_page(); g.on('pageerror',lambda e:f.append(n+': '+str(e)[:200])); await g.goto(URL); await g.wait_for_timeout(5000); return g
        A=await geraet('A'); B=await geraet('B'); C=await geraet('C'); u='t%d'%(time.time()%1e6)
        print('Vorrat',await A.evaluate("()=>[NET.saved,NET.got,VERSION]"))
        async def konto(g,op,n): return await g.evaluate("async([op,n])=>{ const r=await accReq(op,{user:n,pass:'geheim12',save}); if(r.ok){ ACC={user:r.user,token:r.token}; accStore(); accApply(r.save); frConnect(); } return r.ok||r.err; }",[op,n])
        print('Konten',await konto(A,'register',u),await konto(B,'login',u),await konto(C,'register',u+'x')); await A.wait_for_timeout(1500)
        await A.evaluate("u=>frSend({t:'req',u})",u+'x'); await A.wait_for_timeout(1500); await C.evaluate("u=>frSend({t:'acc',u})",u); await A.wait_for_timeout(2500); print('Freunde',await A.evaluate("()=>FR.l.map(q=>q.u)"),await C.evaluate("()=>FR.l.map(q=>q.u)"))
        await A.evaluate(LAUF,['1-1',30,10]); await A.wait_for_timeout(4500); await A.evaluate("()=>accSync()"); await B.evaluate("()=>accSync()"); print('online A',await A.evaluate(STAND)); print('online B',await B.evaluate(STAND))
        # Netz weg
        w.kill(); aus(s); await asyncio.sleep(1)
        for g in (A,B): await g.evaluate("()=>accSync()"); await g.wait_for_timeout(2600); await g.goto(URL); await g.wait_for_timeout(6500)
        print('ohne Netz geladen',await A.evaluate("()=>[state,LEVELS.length,NET.bad,!!navigator.serviceWorker.controller]"),await B.evaluate("()=>[state,LEVELS.length,NET.bad]")); await A.screenshot(path='/tmp/ohne.png')
        await A.evaluate(LAUF,['1-2',40,25]); await B.evaluate(LAUF,['1-2',35,30]); await A.wait_for_timeout(4500); await B.evaluate(LAUF,['1-3',50,12]); await B.evaluate("()=>{ save.skin='cat'; persist(); }"); await B.wait_for_timeout(4500)
        await A.evaluate("()=>{ state='title'; save.dq={20261220:2,20261227:13}; save.dd={20261220:1,20261227:18}; persist(); }"); await B.evaluate("()=>{ state='title'; save.dq={20261220:11,20261221:3}; save.dd={20261220:36,20261221:2}; persist(); }"); print('offline A',await A.evaluate(STAND)); print('offline B',await B.evaluate(STAND)); await A.goto(URL); await A.wait_for_timeout(5500); print('A neu geladen',await A.evaluate(STAND))
        # Party gegen Roboter ohne Netz
        print('Party',await A.evaluate("async()=>{ showParty(); PT.bl=[ptNewBot(0)]; PT.mode='mix'; ptSoloStart(); await new Promise(r=>setTimeout(r,2500)); const r=[state,MP.inGame,!!PT.cur]; mpLeaveRoom(true); state='title'; return r; }"))
        # Netz wieder da
        w=web(); s=srv(); await asyncio.sleep(24)
        for g in (A,B,A): await g.evaluate("()=>accSync()"); await g.wait_for_timeout(700)
        print('wieder da A',await A.evaluate(STAND)); print('wieder da B',await B.evaluate(STAND)); print('Meldung',await A.evaluate("()=>JSON.stringify(NET.msg||SY)"))
        await C.goto(URL); await C.wait_for_timeout(5000); await C.evaluate(LAUF,['1-2',33,5]); await C.wait_for_timeout(4500); await C.evaluate("()=>accSync()"); await A.evaluate("()=>rbLoad(true)"); await C.evaluate("()=>rbLoad(true)"); print('Bestenliste A',await A.evaluate("()=>JSON.stringify([rbRank('1-2'),rbTotal().map(q=>[q.u,q.c,q.s])])")); print('Bestenliste C',await C.evaluate("()=>JSON.stringify([rbRank('1-1'),L&&L.rb])")); print('Rätsel des Freundes',await C.evaluate("()=>JSON.stringify(rbFriends().map(f=>f.q))")); print('Fremde sehen nichts',await C.evaluate("async()=>{ const r=await fetch(ACC_URL+'/acc/board',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({user:'"+u+"',token:'falsch'})}); return [r.status,await r.text()]; }"))
        print('Fehler',f[:5]); await b.close()
    w.kill(); aus(s)
if __name__=="__main__": asyncio.run(main())
