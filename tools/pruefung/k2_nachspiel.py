# spielt alle gespeicherten Lösungen nach und meldet, ob sie wirklich am Ziel ankommen
import sys,json,asyncio,glob; sys.path.insert(0,'/home/claude/pluto-repo/tools/pruefung')
from gemeinsam import *
SP=open(''+HIER+'/k2_film.py').read().split('SP="""')[1].split('"""')[0]
async def main():
    bauen()
    async with Lauf(640,300,1) as L:
        p=await L.seite(); await p.evaluate(SP)
        for f in sorted(glob.glob('/tmp/k2_K-*[0-9].json')):
            i=f[8:-5]; R=json.load(open(f))
            if len(sys.argv)>1 and sys.argv[1] not in i: continue
            o=[]
            for g,r in enumerate(R):
                if not r.get('ziel'): o.append('-'); continue
                z=await p.evaluate("([i,g,W])=>{ los(i,g,W); const Q=[L.start,...ents.filter(e=>e.k==='check').sort((a,b)=>a.x-b.x),ents.find(e=>e.k==='rocket')], F=Q[g+1]; let n=0; while((WEGE.length||AA)&&n++<4000){ zug(); if(P.win) return 'ok'; if(P.dead) return 'tot '+P.x.toFixed(1); if(Math.abs(P.x-F.x)<1.3&&Math.abs(P.y-F.y)<0.7) return 'ok'; } return 'weg '+P.x.toFixed(1); }",[i,g,r['weg']]); o.append(z)
            print(i,o,flush=True)
        print(L.fehler[:3])
asyncio.run(main())
