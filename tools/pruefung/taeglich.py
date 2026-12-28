"""Tägliche Aufgaben mit echten Berührungen: wischen, tippen, Fehlversuch, Hinweis, Level starten und verlassen"""
from gemeinsam import *
async def main():
    bauen()
    async with Lauf(874,402,2) as L:
        g=await L.seite(vor=False); c=await g.context.new_cdp_session(g); ok=lambda n,v: print(('ok   ' if v else 'FEHLT ')+n)
        async def t(typ,pts): await c.send('Input.dispatchTouchEvent',{'type':typ,'touchPoints':[{'x':x,'y':y,'id':1} for x,y in pts]})
        async def tipp(x,y): await t('touchStart',[(x,y)]); await t('touchEnd',[]); await g.wait_for_timeout(60)
        async def wisch(d,x=560,y=200):
            await t('touchStart',[(x,y)])
            for i in range(1,5): await t('touchMove',[(x+[1,0,-1,0][d]*i*16,y+[0,1,0,-1][d]*i*16)])
            await t('touchEnd',[])
        async def knopf(js):
            q=await g.evaluate("js=>{ const f=new Function('b','return '+js), b=uiButtons.find(f), r=innerWidth/SW; return b&&[(b.x+b.w/2)*r,(b.y+b.h/2)*r]; }",js); assert q,js; await tipp(*q)
        async def zelle(n): q=await g.evaluate("n=>{ const G=DQ.G, r=innerWidth/SW, w=10; return [(G.bx+(n%w+0.66)*G.c)*r,(G.by+((n/w|0)+0.66)*G.c)*r]; }",n); await tipp(*q)
        await g.evaluate("()=>{ DEV=false; state='title'; bzToast=()=>{}; }"); await g.wait_for_timeout(200)
        await knopf("/showDaily/.test(b.act)"); await g.wait_for_timeout(200); ok('Kalender offen',await g.evaluate("()=>state==='daily'&&DQ.view==='cal'"))
        karten=await g.evaluate("()=>uiButtons.filter(b=>/dqPlay\\(k,i\\)/.test(b.act)).length"); ok('drei Karten',karten==3)
        # Drift: erst absichtlich falsch, dann richtig
        await g.evaluate("()=>dqPlay(dqToday(),1)"); n=await g.evaluate("()=>dqCur()[0].par")
        for v in range(2):
            for i in range(n*3):
                st=await g.evaluate("()=>{ const [q,s]=dqCur(); if(s.fail||s.done) return null; const l=drSolve(q.p,s.p,s.m), gut=l?l[0]:-1, o=[0,1,2,3].filter(d=>{ const r=drSlide(q.p,s.p,s.m,d); return r&&!r.dead&&!r.win&&d!==gut; }); return [o.length?o[(Math.random()*o.length)|0]:gut,s.try]; }")
                if st is None or st[1]>v+1: break
                await wisch(st[0]); await g.wait_for_timeout(720)
            await g.wait_for_timeout(1300)
        ok('Fehlversuche zählen, Züge wieder voll',await g.evaluate("()=>{ const [q,s]=dqCur(); return s.try>=3&&s.left===q.par&&s.p===q.p.p; }")); await g.evaluate("()=>{ dqCur()[1].try=DQ_HINT+1; }")
        await knopf("b.act===dqHint"); ok('Hinweis zeigt den ersten Zug',await g.evaluate("()=>{ const [q,s]=dqCur(); return s.tip&&s.tip.d===drSolve(q.p,s.p,s.m)[0]&&s.hn===1&&dqHints(s)===0; }"))
        for i in range(n):
            d=await g.evaluate("()=>{ const [q,s]=dqCur(); return drSolve(q.p,s.p,s.m)[0]; }"); await wisch(d); await g.wait_for_timeout(850)
        ok('Drift gelöst',await g.evaluate("()=>dqGot(dqToday(),1)&&dqCoins()===DQ_NEW")); await g.wait_for_timeout(900); await knopf("/dqPlay\\(q\\.k,nx\\)/.test(b.act)||b.act.toString().includes('dqPlay(q.k')"); ok('weiter zu Beam',await g.evaluate("()=>DQ.i===2&&DQ.view==='play'"))
        while True:
            m=await g.evaluate("()=>{ const [q,s]=dqCur(); if(s.done) return -1; const b=bmSolve(q.p,s.c), G=[...Array(q.p.n).keys()].find(i=>b[1]>>i&1); return q.p.m.find(m=>q.p.g[m]===G); }")
            if m<0: break
            await zelle(m); await g.wait_for_timeout(200)
        ok('Beam gelöst ohne Zug übrig',await g.evaluate("()=>dqGot(dqToday(),2)&&dqCur()[1].left===0")); await g.wait_for_timeout(900); await knopf("b.act.toString().includes('dqPlay(q.k')"); await g.wait_for_timeout(900)
        ok('Level läuft mit fünf Herzen',await g.evaluate("()=>state==='play'&&L.lives===5&&playOpts.daily===dqToday()")); x=await g.evaluate("()=>P.x"); await g.keyboard.down('ArrowRight'); await g.wait_for_timeout(700); await g.keyboard.up('ArrowRight'); ok('Pluto läuft',await g.evaluate("x=>P.x>x+2",x))
        await g.evaluate("()=>{ paused=true; }"); await g.wait_for_timeout(200); await knopf("b.act===exitGo"); await g.wait_for_timeout(200); ok('zurück im Kalender',await g.evaluate("()=>state==='daily'&&!paused")); await knopf("b.act===dqBack"); ok('zurück zum Start',await g.evaluate("()=>state==='title'"))
        await g.evaluate("()=>{ dqRun(dqToday()); const r=ents.find(e=>e.k==='rocket'); L.coins=7; P.x=r.x; P.y=r.y; startWin(r); }"); await g.wait_for_timeout(5200); ok('Level geschafft: alle drei, Bonus',await g.evaluate("()=>state==='complete'&&dqVal(dqToday())===63&&dqCoins()===60&&dqFull()===1&&dqStreak()===1")); await knopf("b.act===exitGo"); await g.wait_for_timeout(300); ok('Kalender nach dem Level',await g.evaluate("()=>state==='daily'"))
        ok('im Speicher',await g.evaluate("()=>Object.values(localStorage).some(v=>v.includes('\"dd\":{\"'+dqToday()+'\":63}'))")); print('Fehler',L.fehler[:4])
asyncio.run(main())
