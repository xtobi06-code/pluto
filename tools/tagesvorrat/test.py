import sys,os,re,json,random,asyncio,time
sys.path.insert(0,'/tmp/s2/tag'); sys.path.insert(0,'/home/claude/pluto-repo/tools/pruefung'); from bau import *; from gemeinsam import *
R='/home/claude/pluto-repo/'; src=open(R+'tools/pruefung/schwere.py').read(); JS=re.search(r'JS=r"""(.*?)"""',src,re.S).group(1); AUTO=re.search(r'JS = r"""(.*?)"""',open(R+'tools/pruefung/aufnahme_level.py').read(),re.S).group(1)
TH={l['id']:l for l in LV}
async def main():
    bauen(); teil,ende=int(sys.argv[1]),time.time()+float(sys.argv[2])*60; lib=teile()
    if teil==0: print({w:len(v) for w,v in sorted(lib.items())},flush=True)
    s=teil
    while time.time()<ende:
        async with Lauf(844,390) as L:
            pg=await L.seite(); await pg.evaluate(AUTO.replace("dust=()=>{};","")); await pg.evaluate("()=>{ updateParts=()=>{ parts.length=0; pops.length=0; }; trauma=0; const p=lvStarCount; lvStarCount=id=>/x/.test(id)?0:p(id); }"); await pg.evaluate(JS)
            for _ in range(12):
                while os.path.exists(f'/tmp/s2/tag/roh/{s}.json'): s+=2
                if time.time()>ende: break
                open(f'/tmp/s2/tag/roh/{s}.json','w').write('{}'); rz=random.Random(s*7919+77); w=1+(s//2+7*(s%2))%14; n=rz.choice([5,6,6,7]); q=baue(lib,w,rz,n)
                if not q: continue
                rows,wo=q; id=f'{w}-x{s}'; await pg.evaluate("([id,src,rows])=>{ LV_BY_ID[id]=LEVELS.length; LEVELS.push({id,n:id,t:LEVELS[LV_BY_ID[src]].t,w:rows[0].length,h:rows.length,rows,name:id,theme:decodeLevel(LEVELS[LV_BY_ID[src]]).theme}); }",[id,f'{w}-1',rows])
                T=[]; ok=[]; z=[]; err=0
                for k in range(4):
                    try: r=await asyncio.wait_for(pg.evaluate("([i,s])=>MENSCH(i,s)",[id,11+k*7]),150)
                    except Exception as e: err=str(e)[:200]; break
                    T.append(r['tode']); ok.append(bool(r['ok'])); z.append(r['zeit'])
                    if k==1 and not any(ok): break          # zweimal gescheitert: weg damit
                    if k==1 and sum(len(t) for t in T)==0: break  # zu leicht
                json.dump({'s':s,'w':w,'rows':rows,'wo':wo,'ok':ok,'tode':T,'zeit':z,'err':err},open(f'/tmp/s2/tag/roh/{s}.json','w'))
                print(s,w,len(rows[0]),ok,[len(t) for t in T],z,err or '',flush=True)
                if err: break
asyncio.run(main())
