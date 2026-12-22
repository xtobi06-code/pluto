"""Verteilt die neuen Monster (js/35-gegner-neu.js) und ein paar bekannte auf die Level.
Geht immer von einem alten Stand aus (git-Commit), damit ein zweiter Lauf nichts doppelt setzt:
  python3 tools/monster.py 68c47b2
Regeln: ebene Strecke mit Luft darüber, Abstand zu Start, Fahne, Rakete, Hindernissen und anderen Gegnern."""
import json,re,subprocess,sys,random
BASE=sys.argv[1]; NEW="$%&+=~@!"; FOES=set("gsjiufq"+NEW); AIR=set(".owaelhx"); SOL=set("#BIKNUP?EX")
STEP=[12,10,9,8,8,7,7,7]   # Mindestabstand der Gegner je Welt
OLD=["gsj","gsj","gsj","suj","qjs","jsu","usj","sju"]
def enc(s): return re.sub(r"(.)\1*",lambda m:(str(len(m[0])) if len(m[0])>1 else "")+m[1],s,flags=re.S)
def dec(d): return "".join(c*int(n or 1) for n,c in re.findall(r"(\d*)(\D)",d))
tot=0
for w in range(1,9):
    f=f"levels/welt{w}.json"; raw=subprocess.check_output(["git","show",f"{BASE}:{f}"],text=True); L=json.loads(raw)
    for li,l in enumerate(L):
        W,H=l["w"],l["h"]; s=dec(l["d"]); G=[list(s[y*W:(y+1)*W]) for y in range(H)]; rnd=random.Random(l["id"]); fort=l["id"].endswith("F")
        at=lambda x,y:G[y][x] if 0<=x<W and 0<=y<H else "."
        pts=[(x,y,G[y][x]) for y in range(H) for x in range(W) if G[y][x] in FOES or G[y][x] in "SCFZ*JknzRdcTp"]
        boss=[p[0] for p in pts if p[2]=="Z"]
        def free(x,y,gap):
            for a,b,c in pts:
                dx,dy=abs(a-x),abs(b-y)
                if c in FOES and dx<gap and dy<5: return False
                if c=="S" and dx<11 and dy<8: return False
                if c in "CF" and dx<5 and dy<5: return False
                if c in "JknzRdcTp" and dx<3 and dy<6: return False
            return not any(abs(b-x)<20 for b in boss)
        runs=[]
        for y in range(4,H-1):
            x=0
            while x<W:
                ok=lambda x:at(x,y) in AIR|FOES and at(x,y+1) in SOL|{"-"} and at(x,y+1)!="?" and all(at(x,y-k) in AIR for k in range(1,4))
                if ok(x):
                    a=x
                    while x<W and ok(x): x+=1
                    if x-a>=6: runs.append((y,a,x-1))
                else: x+=1
        n0=len([p for p in pts if p[2] in FOES]); new=0
        k=STEP[w-1]+(4 if li==0 else 1 if li<3 else 0)
        # jeder dritte alte Läufer auf breitem Boden wird zum neuen Monster
        sw=0
        if NEW[w-1] not in "=!":
            for y,a,b in runs:
                if b-a<8: continue
                for x in range(a+2,b-1):
                    if G[y][x] in "gsj":
                        sw+=1
                        if sw%3==(1 if li else 2): G[y][x]=NEW[w-1]
        for y,a,b in runs:
            x=a+2+rnd.randrange(2)
            while x<=b-2:
                if free(x,y,k):
                    hi=all(at(x+d,y-j) in AIR for d in range(-3,4) for j in range(1,6))
                    sky=NEW[w-1] in "=!" ; c=NEW[w-1]
                    if (sky and not hi) or (new%3==2): c=rnd.choice(OLD[w-1])
                    if c in "uq" and not hi: c="s"
                    if c=="~" and b-a<9: c="j"
                    if G[y][x]==".":
                        G[y][x]=c; pts.append((x,y,c)); new+=1; x+=k; continue
                x+=1
        d="".join("".join(r) for r in G); l["d"]=enc(d); assert dec(l["d"])==d; tot+=new
        print(l["id"],"vorher",n0,"dazu",new,"".join(c for r in G for c in r if c in FOES))
    open(f,"w").write(json.dumps(L,ensure_ascii=False,indent=None if "\n" not in raw.strip() else 1 if raw.startswith("[\n {") else None,separators=(",",":") if '": ' not in raw else None))
print("neu insgesamt",tot)
