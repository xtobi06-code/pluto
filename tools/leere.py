"""Wo passiert in einem Level zu lange nichts? python3 tools/leere.py   Längste Strecke (Felder) ohne Gegner, Münze, Hindernis, Absatz oder Lücke, dazu Anteil flachen Bodens."""
import json,re,glob
def dec(d,w,h):
    s="".join(m[1]*int(m[0] or 1) for m in re.findall(r"(\d*)(\D)",d)); return [s[y*w:(y+1)*w].ljust(w,".") for y in range(h)]
o=[]
for f in sorted(glob.glob("levels/welt*.json")):
    J=json.load(open(f)); L=J if isinstance(J,list) else J.get("levels",J); L=L.items() if isinstance(L,dict) else enumerate(L)
    for k,l in L:
        if not isinstance(l,dict) or "d" not in l: continue
        w,h=l["w"],l["h"]; r=dec(l["d"],w,h); solid=set("#XB=I")
        def top(x):
            for y in range(1,h):
                if r[y][x]=="#" and r[y-1][x]!="#": return y
            return None
        T=[top(x) for x in range(w)]; ruhig=0; best=(0,0); flach=0
        for x in range(1,w):
            etwas=any(c not in ".#" for c in (r[y][x] for y in range(h))) or T[x]!=T[x-1]
            if not etwas: ruhig+=1
            else: ruhig=0
            if ruhig>best[0]: best=(ruhig,x-ruhig+1)
            flach+=T[x]==T[x-1]
        o.append((best[0],l.get("id") or f"{re.search(r'welt(\d+)',f)[1]}-{k if isinstance(k,str) else int(k)+1}",best[1],round(100*flach/w)))
o.sort(reverse=True)
for b in o[:14]: print(b[1],"leer",b[0],"Felder ab x",b[2],"| flach",b[3],"%")
print("Flachste:",sorted([(b[3],b[1]) for b in o],reverse=True)[:12])
