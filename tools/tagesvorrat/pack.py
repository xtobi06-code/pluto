# Vorrat aus den geprüften Aufgaben zusammenstellen: python3 pack.py
import json,glob,random,re,collections,sys
rz=random.Random(4); HARD=[0,0,1,1,1,2,2]; START=6   # 1.11.2026 ist ein Sonntag
def enc(s):
    o='';i=0
    while i<len(s):
        j=i
        while j<len(s) and s[j]==s[i]: j+=1
        o+=(str(j-i) if j-i>1 else '')+s[i]; i=j
    return o
R=[]
for f in glob.glob('/tmp/s2/tag/roh/*.json'):
    d=json.load(open(f))
    if not d or d.get('err') or not any(d['ok']) or len(d['ok'])<4: continue
    t=[len(x) if ok else 10 for x,ok in zip(d['tode'],d['ok'])]; m=sum(t)/len(t); n=sum(d['ok'])
    # wo gestorben wird: nicht alles an derselben Stelle (sonst ein unfairer Fleck)
    wo=collections.Counter(p[0]//4 for x in d['tode'] for p in x if isinstance(p[0],int)); alle=sum(wo.values()); d['fleck']=max(wo.values())/alle if alle else 0
    d['m']=m; d['t']=0 if 1.2<=m<3 and n>=3 else 2 if m>=6.2 else 1 if 3<=m else None
    if d['t'] is None or alle>=12 and d['fleck']>0.75: continue
    R.append(d)
print('Level brauchbar',len(R),collections.Counter(d['t'] for d in R),'Welten',sorted(collections.Counter(d['w'] for d in R).items()))
import os
FEST=json.load(open('/tmp/s2/tag/fest.json')) if os.path.exists('/tmp/s2/tag/fest.json') else {}
key=lambda o:''.join(o['rows']) if 'rows' in o else o['s']
def reihe(pool,tier,ok,weit,art):
    """der Reihe nach je Wochentag die passende Härte, mit Abstand zwischen Ähnlichem"""
    pools={t:[p for p in pool if tier(p)==t] for t in range(3)}; [rz.shuffle(v) for v in pools.values()]; out=list(FEST.get(art,[])); da={key(o) for o in out}; pools={t:[p for p in v if key(p) not in da] for t,v in pools.items()}
    while True:
        h=HARD[(START+len(out))%7]; L=pools[h]
        if not L: break
        b=max(range(min(60,len(L))),key=lambda i:min([ok(L[i],o,k+1) for k,o in enumerate(out[::-1][:weit])]+[99])-i*0.001); out.append(L.pop(b))
    return out
def abst(a,b,k):
    s=0
    if a['w']==b['w']: s-=max(0,6-k)*2
    A={re.sub('m$','',x) for x in a['wo']}; B={re.sub('m$','',x) for x in b['wo']}; s-=len(A&B)*max(0,16-k)
    return s
run=reihe(R,lambda d:d['t'],abst,16,'run')
D=[o for f in glob.glob('/tmp/s2/tag/drift*.json') for o in json.load(open(f))]; seen=set(); D=[o for o in D if not(o['s'] in seen or seen.add(o['s']))]
def td(o): return 0 if o['par'] in(8,9,10) and o['p']<=0.02 else 1 if o['par'] in(11,12,13) and o['p']<=0.006 else 2 if o['par']>=14 and o['p']<=0.002 else None
D=[o for o in D if td(o) is not None and o['wege']<=2 and 0.02<=o['sack']<=0.8]
art=lambda o:('P' in o['s'],'b' in o['s'],bool(re.search('[<>v^]',o['s'])),'o' in o['s'])
drift=reihe(D,td,lambda a,b,k:-(art(a)==art(b))*max(0,3-k)-(a['par']==b['par'])*0.5/k,4,'drift')
B=[o for f in glob.glob('/tmp/s2/tag/beam*.json') for o in json.load(open(f))]
def tb(o): return 0 if o['par']<=6 and 0.008<=o['p']<=0.05 and o['pairs']<=1 else 2 if o['par']>=7 and o['p']<=0.014 else 1 if o['p']<=0.025 else None
B=[o for o in B if tb(o) is not None]; beam=reihe(B,tb,lambda a,b,k:-(a['par']==b['par'])/k,4,'beam')
MAX=int(sys.argv[1]) if len(sys.argv)>1 else 426; run,drift,beam=run[:MAX],drift[:MAX],beam[:MAX]; run=run[:len(run)-len(run)%7]; run=run[:int(sys.argv[2])] if len(sys.argv)>2 else run
print('Tage: Level',len(run),'Drift',len(drift),'von',len(D),collections.Counter(td(o) for o in D),'Beam',len(beam),'von',len(B),collections.Counter(tb(o) for o in B))
z='"use strict";\n// Vorrat der täglichen Aufgaben, gebaut und geprüft mit tools/tagesvorrat/. Nur hinten verlängern, nie umsortieren (siehe 93-raetsel.js).\n// Level: Welt|Breite|Felder. Drift: Züge|Felder. Beam: Drehungen|Stellung|Reihe des Blasters|Felder. Felder: Zahl vor dem Zeichen = so oft hintereinander.\n'
q=lambda l:'[\n'+',\n'.join(json.dumps(x,ensure_ascii=False) for x in l)+'\n]'
z+='const TAG_RUN='+q([f"{d['w']}|{len(d['rows'][0])}|{enc(''.join(d['rows']))}" for d in run])+';\n'
z+='const TAG_DRIFT='+q([f"{o['par']}|{enc(o['s'])}" for o in drift])+';\n'
z+='const TAG_BEAM='+q([f"{o['par']}|{o['k']}|{o['e']}|{enc(o['s'].replace('1','y').replace('2','z'))}" for o in beam])+';\n'
open('/home/claude/pluto-repo/js/93-tagesvorrat.js','w').write(z); print('Größe KB',len(z.encode())//1024)
json.dump({'run':run,'drift':drift,'beam':beam},open('/tmp/s2/tag/wahl.json','w'))
