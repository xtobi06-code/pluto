"""Gemeinsame Bausteine für die Level der Welten 9–12."""
import json, sys, os
sys.path.insert(0, '/home/claude/pluto')
from levels import Lv, rle
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def enc(name, theme, L): return {"n": name, "t": theme, "w": L.W, "h": L.H, "d": rle(''.join(L.rows()))}
class B(Lv):
    """Level mit Bodenhöhe G. Alle Bausteine nehmen Weltkoordinaten."""
    def __init__(s, W, H, G, spikes=True):
        super().__init__(W, H); s.G = G; s.sp = spikes; s.ground(0, W-1, G); s.put(3, G-1, 'S')
    def pit(s, x0, x1):
        s.box(x0, x1, s.G, s.H-1, '.')
        if s.sp: s.row(x0, x1, s.H-1, '^')
    def on(s, x, c, g=None): s.put(x, (g or s.G)-1, c)
    def isl(s, x0, x1, y, h=2): s.box(x0, x1, y, y+h-1, '#')
    def blk(s, x0, x1, y, c='B'): s.row(x0, x1, y, c)
    def star(s, x, y): s.put(x, y, '*')
    def mp(s, x, y, l, r): s.put(x, y, 'M'); s.put(l, y, '|'); s.put(r, y, '|')
    def vp(s, x, y, t, b): s.put(x, y, 'V'); s.put(x, t, '|'); s.put(x, b, '|')
    def arc(s, x, y, n=5, h=2):
        for i in range(n):
            q = (i/(n-1))*2-1; s.put(x+i, round(y-h*(1-q*q)), 'o')
    def tail(s, x0, z=59, plats=()):
        """Festungsende: Weg, Tor, Halle mit Boss, Dach mit Rakete. Breite 108."""
        G = s.G
        s.put(x0+18, G-1, 'C'); s.put(x0+29, G-1, '{'); s.box(x0+38, x0+38, G-3, G-1, 'B'); s.put(x0+z, G-1, 'Z'); s.put(x0+77, G-1, '}')
        s.box(x0+80, x0+81, 0, G-1, 'B'); s.put(x0+99, G-1, 'F'); s.put(x0+91, G-2, 'o'); s.put(x0+95, G-2, 'o'); s.put(x0+93, G-3, 'o')
        for a, b, y, c in plats: s.row(x0+a, x0+b, y, c)
MZ = json.load(open(f'{R}/tools/muenzen.json')) if os.path.exists(f'{R}/tools/muenzen.json') else {}
# zusätzliche Monster in ruhigen Strecken (dichte.py)
DI = json.load(open(f'{R}/tools/dichte.json')) if os.path.exists(f'{R}/tools/dichte.json') else {}
FLG = {18: 151, 20: 157, 22: 169, 24: 166, 25: 173, 27: 168, 29: 174}  # von Hand gesetzt, wo die Regel keine freie Stelle findet
def festung(L, n, w=0):
    """Das Tor speichert selbst: keine Flagge kurz davor. Nur wenn die Strecke sonst zu lang wird, eine weit vorher. Dach rechts der Rakete immer neun Felder."""
    R = L.rows(); G = L.G; tor = next(x for r in R for x, c in enumerate(r) if c == '{'); fl = sorted(x for r in R for x, c in enumerate(r) if c == 'C' and x < tor)
    if tor-fl[-1] < 20:
        x = fl.pop(); y = next(y for y in range(L.H) if R[y][x] == 'C'); L.put(x, y, '.'); R = L.rows()
        if tor-fl[-1] > 62:
            frei = lambda x: all(R[G][q] == '#' and all(R[G-d][q] in '.o' for d in (1, 2, 3)) for q in range(x-2, x+3)) and not any(R[G-d][q] not in '.o#B-' for q in range(x-4, x+5) for d in (1, 2, 3, 4, 5))
            ziel = fl[-1]+(tor-fl[-1])*0.55; k = [x for x in range(fl[-1]+30, tor-27) if frei(x)]
            if w in FLG: L.put(FLG[w], G-1, 'C')
            elif k: L.put(min(k, key=lambda x: abs(x-ziel)), G-1, 'C')
            else: print("keine Stelle für die Flagge", n)
    fx = next(x for r in L.rows() for x, c in enumerate(r) if c == 'F'); mehr = fx+10-L.W
    if mehr > 0: L.g = [r+[r[-1]]*mehr for r in L.g]; L.W += mehr
def save(w, theme, fort, fns):
    out = []
    for i, f in enumerate(fns):
        k = 'F' if i == 6 else str(i+1); n, L = f(); [L.put(x, y, 'o') for x, y in MZ.get(f'{w}-{k}', []) if L.rows()[y][x] == '.']; [L.put(x, y, c) for x, y, c in DI.get(f'{w}-{k}', []) if L.rows()[y][x] in '.o']; (festung(L, n, w) if i == 6 and w >= 15 else None); o = enc(f"{w}-{k}  {n}", fort if i == 6 else theme, L); o["id"] = f"{w}-{k}"; out.append(o); st = o["d"].count('*'); assert sum(r.count('*') for r in L.rows()) == 3, (o["n"], 'Sterne'); print(o["n"], o["w"], o["h"])
    json.dump(out, open(f'{R}/levels/welt{w}.json', 'w'), ensure_ascii=False, indent=1)
