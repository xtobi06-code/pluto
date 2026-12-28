import sys; sys.path.insert(0,'/home/claude/pluto-repo/tools/pruefung')
from gemeinsam import *
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (874,402)
async def main():
    bauen(); f=[]
    async with Lauf(W,H,2) as L:
        g=await L.seite(); await g.evaluate("()=>{ DEV=false; save.levels={}; for(let w=1;w<=8;w++) for(const id of WORLDS[w-1].ids) save.levels[id]={stars:[true,true,true],done:true,bestTime:60,bestCoins:9}; for(const id of WORLDS[8].ids.slice(0,6)) save.levels[id]={stars:[true,false,false],done:true}; save.skin='pluto'; bzToast=()=>{}; save.pathSeen=999; }")
        async def s(n,js,t=1.6):
            await g.evaluate(js); await g.evaluate("t=>bild(t)",t); p=f'/tmp/s2/ha_{n}.png'; await g.screenshot(path=p); f.append(p)
        await s('a',"()=>showLog('boss')")
        for i in [0,1,2,3,4,5,6,7,9,11,12,13]: await s(str(i),f"()=>{{ BH.to={i}; }}")
        await s('set',"()=>{ state='title'; showSettings(); }",0.2); await s('set2',"()=>{ UI.querySelector('.box').scrollTop=9999; }",0.1)
        bogen(f,'/tmp/s2/halle.png',3,W); print(L.fehler[:4])
asyncio.run(main())
