"""Abzeichen: zählt jedes Ereignis richtig, Probelevel nicht, und der Abgleich zweier Geräte verliert nichts"""
from gemeinsam import *
async def main():
    bauen()
    async with Lauf(874,402,1) as L:
        g=await L.seite()
        R=lambda js:g.evaluate(js)
        await R("""()=>{ DEV=false; save={levels:{}}; bzCheck(); window.lauf=(i,vor)=>{ hideUI(); startLevel(decodeLevel(LEVELS[i]),{idx:i}); state='play'; P.wait=false; for(let k=0;k<20;k++) fr(); if(vor) vor(); P.dead=false; P.inv=0; const r=ents.find(e=>e.k==='rocket'); P.x=P.ox=r.x-0.5; P.y=P.oy=r.y; for(let k=0;k<6;k++) fr(); const s=save.levels[LEVELS[i].id]||{}; return LEVELS[i].id+' win='+P.win+' '+['nh','cm','nk','bf','cp','ct'].filter(q=>s[q]).join(); }; }""")
        print('sauber      ',await R("()=>lauf(0)"))
        print('Treffer     ',await R("()=>lauf(1,()=>{ P.shield=true; P.inv=0; hurt(); })"))
        print('Tod         ',await R("()=>lauf(2,()=>{ die(false); for(let k=0;k<200;k++) fr(); })"), await R("()=>L.lives"))
        print('letztes Herz',await R("()=>lauf(2,()=>{ L.lives=1; })"),await R("()=>JSON.stringify(bzMine())"))
        print('Kette       ',await R("()=>lauf(3,()=>{ const e=ents.filter(q=>q.k==='enemy'); P.ground=false; killEnemy(e[0],false); killEnemy(e[1],false); killEnemy(e[2],false); L.coins=L.coinsTotal; })"),await R("()=>JSON.stringify(bzMine())"))
        print('Boss sauber ',await R("()=>lauf(6,()=>{ L.boss.seen=true; L.boss.alive=false; L.bossDead=true; })"))
        print('Boss Treffer',await R("()=>{ delete save.levels['2-F']; return lauf(13,()=>{ L.boss.seen=true; P.shield=true; P.inv=0; hurt(); L.boss.alive=false; L.bossDead=true; }); }"))
        print('Boss Neustart',await R("()=>{ return lauf(13,()=>{ L.boss.seen=true; die(false); for(let k=0;k<220;k++) fr(); L.boss.alive=false; L.bossDead=true; }); }"))
        print('Probe zählt nicht',await R("()=>{ const a=JSON.stringify(save); startLevel(decodeLevel(LEVELS[5]),{idx:-1,test:1}); state='play'; const e=ents.filter(q=>q.k==='enemy')[0]; killEnemy(e,false); return a===JSON.stringify(save); }"))
        print('Stand',await R("()=>{ bzCheck(); return JSON.stringify([BZS.v,BZS.n,BZS.wait.map(q=>q[0].id+q[1]+'/'+q[2])]); }"))
        print('Guthaben',await R("()=>{ const a=balance(); showHangar('badge'); bzTake(BZ,1,1); const b=balance(); bzTake(BZ,1,1); return [a,b,balance(),badgeCoins()]; }"))
        # Abgleich zweier Geräte wie auf dem Server
        print('Abgleich',await R("""()=>{ const M=(a,b)=>{ const o={...a,...b,levels:{}}; for(const id of new Set([...Object.keys(a.levels),...Object.keys(b.levels)])) o.levels[id]={...(a.levels[id]||{}),...(b.levels[id]||{})}; return o; }; const A={levels:{'1-1':{nh:1}},k_aaaaaa:{kl:10,'sg.1':1},bz_clean1:1}, B={levels:{'1-1':{cm:1},'1-2':{nh:1}},k_bbbbbb:{kl:5,'sg.1':1,'sg.2':1},bz_coins1:1}; const s=save; save=M(A,B); const r=[bzSum('kl'),bzSet('sg'),bzLv('nh'),bzLv('cm'),badgeCoins()]; save=s; return r; }"""))
        await R("()=>{ PT.gopt=null; go('ice',[3,3],null,99); window.N=0; }")
        for _ in range(60):
            r=await R("()=>{ for(let i=0;i<60;i++){ spielIch(3); frameIn(last+33.4); if(MP.cfg&&MP.cfg.pa&&MP.cfg.pa.res) return [MP.cfg.pa.res,JSON.stringify(bzMine()),[...MP.remotes.values()].map(r=>[r.isBot,r.sk])]; } return null; }"); await g.wait_for_timeout(30)
            if r: print('Party',r); break
        print(L.fehler[:4])
asyncio.run(main())
