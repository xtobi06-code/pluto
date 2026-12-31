"""Ergänzt Münzen entlang der vom Level-Check gefundenen Wege. Aufruf: muenzen.py spur1.json [spur2.json] – schreibt tools/muenzen.json, das bau.save() einsetzt."""
import json, re, sys, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); out = json.load(open(f'{R}/tools/muenzen.json')) if os.path.exists(f'{R}/tools/muenzen.json') else {}   # Welten ohne neue Spur bleiben, wie sie sind
sp = {}
for f in sys.argv[1:]:
    d = json.load(open(f)); [sp.__setitem__(q['id'], q['spur']) for q in (d if isinstance(d, list) else d.values())]
for w in sorted({int(k.split('-')[0]) for k in sp}):
    for l in json.load(open(f'{R}/levels/welt{w}.json')):
        if l['id'] not in sp: continue
        s = ''.join(c*int(n or 1) for n, c in re.findall(r'(\d*)(\D)', l['d'])); W, H = l['w'], l['h']; at = lambda x, y: s[y*W+x] if 0 <= x < W and 0 <= y < H else '#'
        alt = set(map(tuple, out.get(l['id'], []))); old = [(i % W, i//W) for i, c in enumerate(s) if c == '*' or c == 'o' and (i % W, i//W) not in alt]; end = W-92 if l['id'][-1] == 'F' else W-8; cells = []
        for x, y, g in sp[l['id']]:
            c = (int(x), int(y-0.45))
            if 9 < c[0] < end and (at(*c) == '.' or c in alt) and c not in cells and not any(at(c[0]+a, c[1]+b) in '^L' for a in (-1, 0, 1) for b in (0, 1)) and not any(abs(c[0]-a)+abs(c[1]-b) < 3 for a, b in old): cells.append(c)
        # Gruppen aus 4 Münzen mit gleichmäßigem Abstand
        need = 36-sum(1 for c in old if s[c[1]*W+c[0]] == 'o'); n = max(0, round(need/4)); add = []
        if n and cells:
            for k in range(n):
                i = int((k+0.5)*len(cells)/n)-3; g = []
                for c in cells[max(0, i):i+12]:
                    if len(g) < 4 and all(max(abs(c[0]-a), abs(c[1]-b)) >= 1 and abs(c[0]-a) + abs(c[1]-b) >= 1 for a, b in add+g) and (not g or c[0] != g[-1][0]): g.append(c)
                add += g
        out[l['id']] = add
json.dump(out, open(f'{R}/tools/muenzen.json', 'w'))
print({k: len(v) for k, v in out.items()})
