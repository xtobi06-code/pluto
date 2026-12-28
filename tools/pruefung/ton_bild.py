import sys; sys.path.insert(0,'/home/claude/pluto-repo/tools/pruefung')
from gemeinsam import *
async def main():
    bauen()
    async with Lauf(874,402,2) as L:
        g=await L.seite(vor=False); c=await g.context.new_cdp_session(g)
        async def t(typ,pts): await c.send('Input.dispatchTouchEvent',{'type':typ,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(pts)]})
        await g.evaluate("()=>{ DEV=false; for(let w=1;w<=5;w++) for(const id of WORLDS[w-1].ids) save.levels[id]={stars:[true,true,true],done:true,bestTime:60}; showLog('boss'); }"); await g.wait_for_timeout(500); P=[await g.evaluate("()=>[BH.p,BH.to]")]
        async def wisch(a,b,ms):
            await t('touchStart',[(a,200)]); 
            for k in range(1,9): await t('touchMove',[(a+(b-a)*k/8,200)]); await g.wait_for_timeout(ms/8)
            await t('touchEnd',[]); await g.wait_for_timeout(700)
        await wisch(600,300,90); P.append(await g.evaluate("()=>BH.p")); await wisch(300,650,90); P.append(await g.evaluate("()=>BH.p")); await wisch(300,340,300); P.append(await g.evaluate("()=>BH.p")); await t('touchStart',[(60,200)]); await t('touchEnd',[]); await g.wait_for_timeout(700); P.append(await g.evaluate("()=>BH.p")); print('Halle',P)
        b=await g.evaluate("()=>{ BH.to=0; return 0; }"); await g.wait_for_timeout(900); q=await g.evaluate("()=>{ const b=uiButtons.find(b=>b.act.toString().includes('hgGoEquip')); const r=innerWidth/SW; return [(b.x+b.w/2)*r,(b.y+b.h/2)*r]; }"); await t('touchStart',[tuple(q)]); await t('touchEnd',[]); await g.wait_for_timeout(300); print('Wear skin',await g.evaluate("()=>[HG.tab,save.skin]"))
        ms=await g.evaluate("()=>{ showLog('boss'); let n=0, s=0, m=0; for(let i=0;i<60;i++){ BH.p=BH.to=i/60*13; const t=performance.now(); drawHangar(0.016); const d=performance.now()-t; s+=d; m=Math.max(m,d); } return [s/60,m]; }"); print('Bildzeit Mittel/Max ms',[round(x,1) for x in ms])
        # Ton: jede Quelle über ihren Regler messen
        r=await g.evaluate("""async()=>{ audioInit(); await AC.resume().catch(()=>{}); const an={}; for(const k of ['fx','mu','ot']){ an[k]=AC.createAnalyser(); SB[k].connect(an[k]); } const mess=async(k,f,ms=350)=>{ const d=new Float32Array(2048); let m=0; f(); const t=performance.now(); while(performance.now()-t<ms){ an[k].getFloatTimeDomainData(d); for(const v of d) m=Math.max(m,Math.abs(v)); await new Promise(r=>setTimeout(r,15)); } return +m.toFixed(4); }; const o={}; o.zustand=AC.state; o.eigen=await mess('fx',()=>SFX.coin()); o.eigenInAndere=await mess('ot',()=>SFX.coin()); o.andere=await mess('ot',()=>sndAs('ot',()=>SFX.coin())); volSet('fx',0); await new Promise(r=>setTimeout(r,500)); o.eigenAus=await mess('fx',()=>SFX.coin()); volSet('fx',0.5); await new Promise(r=>setTimeout(r,300)); o.halb=await mess('fx',()=>SFX.coin()); o.signal=await mess('ot',()=>{ SGS.got=0; sgGot(5,2); }); state='title'; await new Promise(r=>setTimeout(r,2500)); o.musik=await mess('mu',()=>{},800); volSet('mu',0); o.mus=[musicOn,VOL]; return o; }"""); print(r)
        print('Sparen',await g.evaluate("()=>{ const a=SW; picSet('eco',1); const b=SW; picSet('eco',0); return [a,b,SW]; }")); print(L.fehler[:4])
asyncio.run(main())
