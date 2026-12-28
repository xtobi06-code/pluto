import sys; sys.path.insert(0,'/home/claude/pluto-repo/tools/pruefung')
from gemeinsam import *; import collections, json
async def main():
    bauen()
    async with Lauf(844,390) as L:
        g=await L.seite(); lv=await g.evaluate("()=>LEVELS.map(l=>{ const d=decodeLevel(l); return {id:l.id,rows:d.rows,theme:d.theme,t:l.t,len:JSON.stringify(l).length,keys:Object.keys(l)}; })")
        json.dump(lv,open('/tmp/s2/levels.json','w')); W=collections.defaultdict(collections.Counter)
        for l in lv:
            for r in l['rows']: W[int(l['id'].split('-')[0])].update(r.replace('.','').replace('#',''))
        for w,c in sorted(W.items()): print(w,lv[[q['id'] for q in lv].index(f'{w}-1')]['theme'],dict(c))
        print(lv[0]['keys'],sum(l['len'] for l in lv),[(l['id'],len(l['rows'][0]),len(l['rows']),l['len']) for l in lv[:8]])
asyncio.run(main())
