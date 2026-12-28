# Tageslevel: Abschnitte der Kampagne (auch gespiegelt) neu zusammensetzen
import json, random, collections
LV=json.load(open('/tmp/s2/levels.json')); BAD=set('YAZTp()Q{}G'); SW=str.maketrans('<>ae','><ea')
def schnitte(rows):
    H=len(rows); W=len(rows[0]); gs=[]
    for x in range(W):
        col=[rows[y][x] for y in range(H)]; k=next((y for y in range(H) if col[y]!='.'),None); gs.append(k if k is not None and all(q=='#' for q in col[k:]) else None)
    return [(x,gs[x]) for x in range(2,W-2) if gs[x] is not None and gs[x-1]==gs[x]==gs[x+1]]
def spiegel(blk):
    out=[]
    for r in blk:
        n=len(r); z=list(r.translate(SW)[::-1])
        for ch,w in (('M',3),('V',3),('û',3),('ü',3)):   # Lifte liegen rechts von ihrem Feld
            for i in [i for i,c in enumerate(z) if c==ch]:
                t=i-(w-1)
                if t>=0 and z[t]=='.': z[i]='.'; z[t]=ch
        out.append(''.join(z))
    return out
def teile():
    lib=collections.defaultdict(list)
    for l in LV:
        id=l['id']; w=int(id.split('-')[0]); rows=l['rows']
        if id.endswith('F'): continue
        cs=schnitte(rows)
        for i,(a,ga) in enumerate(cs):
            for b,gb in cs[i+1:]:
                if b-a<14: continue
                if b-a>34: break
                blk=[r[a:b] for r in rows]; t=''.join(blk)
                if any(c in BAD for c in t): continue
                inh=sum(c not in '.#*oCSFBaelhtwx' for c in t)
                if inh<4: continue
                lib[w].append((id,a,b,ga,gb,blk,inh/(b-a))); break
    return lib
def baue(lib,w,rz,n):
    H=24; G=17; cols=[]; used=[]; g=G; wo=[]; cp=[]
    def flach(k):
        for _ in range(k): cols.append(['.']*g+['#']*(H-g))
    flach(7); L=lib[w][:]; rz.shuffle(L); c=0
    for id,a,b,ga,gb,blk,dn in L:
        if any(u[0]==id and not(b<=u[1] or a>=u[2]) for u in used): continue
        m=rz.random()<0.5
        if m: blk=spiegel(blk); ga,gb=gb,ga
        h=len(blk); d=g-ga; ng=gb+d
        if not 13<=ng<=19: continue
        if d<0 and any(ch!='.' for q in range(-d) for ch in blk[q]): continue
        for x in range(b-a):
            col=[]
            for y in range(H):
                q=y-d; ch='.' if q<0 else blk[q][x] if q<h else blk[h-1][x]
                if q>=h and ch in '^o': ch='#'
                if ch in '*CSF': ch='.'
                col.append(ch)
            cols.append(col)
        g=ng; used.append((id,a,b)); wo.append(f'{id}:{a}-{b}'+('m' if m else '')); c+=1; flach(rz.choice([1,2,3]))
        if c<n and c in {round(n/3),round(2*n/3)}: flach(2); cols[-2][g-1]='C'; cp.append(len(cols)-2); flach(1)
        if c==n: break
    if c<n: return None
    flach(9); cols[2][G-1]='S'; cols[-4][g-1]='F'
    rows=[''.join(col[y] for col in cols) for y in range(H)]
    while len(rows)>16 and set(rows[0])=={'.'} and set(rows[1])=={'.'} and set(rows[2])=={'.'} and set(rows[3])=={'.'}: rows=rows[1:]
    return rows,wo
