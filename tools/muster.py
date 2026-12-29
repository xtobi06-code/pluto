"""Sucht Wiederholungen in den Leveln: python3 tools/muster.py [mindestens so viele Fundstellen, 3]
1. Flaggen, die zu dicht aufeinander folgen. 2. Gleiche Anordnung von drei schwebenden Plattformen (auch gespiegelt) an mehreren Stellen. 3. Sterne, die immer gleich liegen. 4. Gleiche Abfolgen im Bodenverlauf."""
import json, glob, os, re, sys
from collections import defaultdict
HIER = os.path.dirname(os.path.abspath(__file__)); ORT = os.path.join(HIER, "..", "levels")
def dec(o):
    s = "".join(c * int(n or 1) for n, c in re.findall(r"(\d*)([^\d])", o["d"])) if "d" in o else "".join(o["rows"])
    return [s[y * o["w"]:(y + 1) * o["w"]].ljust(o["w"], ".") for y in range(o["h"])]
FEST = set("#BIXDOyLHmsnMV%=-") ; PLATT = set("-#BIXDOym=")
def laden():
    r = []
    for f in sorted(glob.glob(ORT + "/welt*.json"), key=lambda q: int(re.search(r"(\d+)", os.path.basename(q))[1])):
        for o in json.load(open(f)): r.append((o["id"], dec(o)))
    return r
def leer(c): return c not in PLATT
def schweber(R):
    """schwebende, kurze Plattformen: (x, y, Länge)"""
    o = []
    for y in range(1, len(R) - 1):
        x = 0; W = len(R[0])
        while x < W:
            if R[y][x] in PLATT and leer(R[y - 1][x]):
                a = x
                while x < W and R[y][x] in PLATT and leer(R[y - 1][x]): x += 1
                if x - a <= 8 and all(leer(R[y + 1][q]) for q in range(a, x)) and (a == 0 or leer(R[y][a - 1])) and (x >= W or leer(R[y][x])): o.append((a, y, x - a))
            else: x += 1
    return o
def alle(z, R): return [(x, y) for y, l in enumerate(R) for x, c in enumerate(l) if c == z]
def main():
    mind = int(sys.argv[1]) if len(sys.argv) > 1 else 3; lv = laden(); print("Level:", len(lv))
    print("\n0. Sprungfelder, über denen etwas hängt (6 Felder hoch müssen frei sein):")
    for i, R in lv:
        for x, y in alle("m", R):
            if any(y-k >= 0 and R[y-k][x] in FEST for k in range(1, 7)): print("  ", i, (x, y))
    print("\n1. Flaggen näher als 25 Felder (Weg quer + hoch):")
    for i, R in lv:
        c = sorted(alle("C", R))
        for a in range(len(c)):
            for b in range(a + 1, len(c)):
                d = abs(c[a][0] - c[b][0]) + abs(c[a][1] - c[b][1])
                if d < 25: print("  ", i, c[a], c[b], "Abstand", d)
    print("\n2. Gleiche Dreiergruppen schwebender Plattformen:"); G = defaultdict(set)
    for i, R in lv:
        S = sorted(schweber(R))
        for k, (x, y, n) in enumerate(S):
            N = [q for q in S[k + 1:] if q[0] - x <= 13 and abs(q[1] - y) <= 9][:4]
            for u in range(len(N)):
                for v in range(u + 1, len(N)):
                    t = [(x, y, n), N[u], N[v]]; key = tuple((q[0] - x, q[1] - y, q[2]) for q in t); e = x + max(q[0] - x + q[2] for q in t); sp = sorted((e - q[0] - q[2], q[1], q[2]) for q in t); ks = tuple((q[0] - sp[0][0], q[1] - sp[0][1], q[2]) for q in sp); G[min(key, ks)].add((i, x, y))
    for k, s in sorted(G.items(), key=lambda q: -len({z[0] for z in q[1]})):
        if len({z[0] for z in s}) >= mind: print("  ", len(s), "mal", k, sorted(s)[:12])
    print("\n2b. Ähnliche Abfolge von vier Plattformen (mit etwas Spielraum):"); G = defaultdict(list)
    for i, R in lv:
        S = sorted(schweber(R))
        for k in range(len(S) - 3):
            t = S[k:k + 4]
            if t[-1][0] - t[0][0] <= 30: G[tuple((round((b[0] - a[0]) / 2), round((b[1] - a[1]) / 1.5), b[2] // 2) for a, b in zip(t, t[1:]))].append((i, t[0][0], t[0][1]))
    for k, s in sorted(G.items(), key=lambda q: -len({z[0] for z in q[1]})):
        if len({z[0] for z in s}) >= mind: print("  ", len(s), "mal", k, s[:12])
    print("\n3. Sterne in gleicher Umgebung (Plattformen im Umkreis 6 quer, 6 hoch):"); G = defaultdict(list)
    for i, R in lv:
        S = schweber(R)
        for x, y in alle("*", R):
            u = tuple(sorted((min(q[0] - x, -(q[0] + q[2] - 1 - x)) if False else q[0] - x, q[1] - y, q[2]) for q in S if q[0] - 7 <= x <= q[0] + q[2] + 6 and 0 < q[1] - y <= 7)); sp = tuple(sorted((-(q[0] + q[2] - 1), q[1], q[2]) for q in u)); G[min(u, sp)].append((i, x, y))
    for k, s in sorted(G.items(), key=lambda q: -len(q[1])):
        if k and len(s) >= 2: print("  ", len(s), "mal", k, s)
    print("\n4. Gleicher Ausschnitt (24 Felder breit, alles außer Münzen):"); G = defaultdict(set)
    for i, R in lv:
        W = len(R[0]); K = [["." if c in ".o?" else c for c in l] for l in R]
        prof = [tuple(K[y][x] for y in range(len(K))) for x in range(W)]
        for x in range(0, W - 24):
            f = prof[x:x + 24]
            if len(set(f)) < 7: continue
            unten = max((y for c in f for y, z in enumerate(c) if z in FEST), default=0); G[tuple(tuple(c[max(0, unten - 12):unten + 1]) for c in f)].add((i, x))
    seen = set()
    for k, s in sorted(G.items(), key=lambda q: -len(q[1])):
        ids = tuple(sorted({z[0] for z in s}))
        if len(s) >= 2 and ids not in seen: seen.add(ids); print("  ", len(s), "mal", sorted(s)[:8])
if __name__ == "__main__": main()
