"""Lichtet Gegner in den frühen Welten aus: immer den, der einem anderen am nächsten steht. Geht von einem alten Stand aus: leichter.py <commit>"""
import json, re, subprocess, sys
BASE = sys.argv[1]; FOES = set("gsjiufq$%&+=~@!"); OWN = set("$%&+=~@!"); KEEP = {1: 0.45, 2: 0.6, 3: 0.65, 4: 0.45, 5: 0.8}
enc = lambda s: re.sub(r"(.)\1*", lambda m: (str(len(m[0])) if len(m[0]) > 1 else "")+m[1], s, flags=re.S)
dec = lambda d: "".join(c*int(n or 1) for n, c in re.findall(r"(\d*)(\D)", d))
for w, keep in KEEP.items():
    f = f"levels/welt{w}.json"; raw = subprocess.check_output(["git", "show", f"{BASE}:{f}"], text=True); L = json.loads(raw); log = []
    for i, l in enumerate(L):
        W = l["w"]; s = list(dec(l["d"])); E = [(k % W, k//W, s[k]) for k in range(len(s)) if s[k] in FOES]; n0 = len(E)
        n = max(3, round(n0*min(1, keep+0.03*i)))           # zum Ende der Welt etwas dichter
        while len(E) > n:
            def crowd(e):
                d = sorted(abs(e[0]-o[0])+abs(e[1]-o[1])*0.7 for o in E if o is not e); own = sum(o[2] == e[2] for o in E)
                return d[0]+d[1]*0.5+(8 if e[2] in OWN and own < 3 else 0)-(4 if e[2] in "sju" else 0)
            e = min(E, key=crowd); E.remove(e); s[e[1]*W+e[0]] = "."
        if w == 1:                                          # jede zweite fallende Gefahr der Höhle fällt weg
            for k in sorted((k for k in range(len(s)) if s[k] == "R"), key=lambda k: k % W)[1::2]: s[k] = "."
        l["d"] = enc("".join(s)); log.append(f"{n0}>{len(E)}")
    json.dump(L, open(f, "w"), ensure_ascii=False, **({"indent": 1} if "\n" in raw.strip() else {})); print(w, log)
