"""Setzt Belohnungen (Münzen, Power-up-Blöcke) an Umwegen, die sonst ins Leere führen.
Idempotent: schreibt nur in leere Kacheln. Nach jedem Neugenerieren der Level erneut ausführen."""
import json, re, glob, os
D = os.path.dirname(os.path.abspath(__file__)); LV = os.path.join(D, '..', 'levels')
def rledec(d): return ''.join(m.group(2) * (int(m.group(1)) if m.group(1) else 1) for m in re.finditer(r'(\d*)(.)', d))
def rle(st):
    out, i = [], 0
    while i < len(st):
        j = i
        while j < len(st) and st[j] == st[i]: j += 1
        out.append((str(j - i) if j - i > 1 else '') + st[i]); i = j
    return ''.join(out)
R = json.load(open(os.path.join(D, 'rewards.json'))); n = 0
for f in glob.glob(os.path.join(LV, 'welt*.json')):
    L = json.load(open(f)); ch = False
    for o in L:
        pl = R.get(o['id'])
        if not pl: continue
        W, H = o['w'], o['h']; s = list(rledec(o['d']).ljust(W * H, '.'))
        for x, y, c in pl:
            if s[y * W + x] == '.': s[y * W + x] = c; n += 1; ch = True
        o['d'] = rle(''.join(s))
    if ch: json.dump(L, open(f, 'w'), ensure_ascii=False, indent=1)
print(n, 'Kacheln gesetzt')
