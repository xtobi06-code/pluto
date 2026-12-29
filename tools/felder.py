"""Einzelne Felder in fertigen Leveln ändern: from felder import setze; setze('11-6', [(172, 15, '.....'), …])  (Text läuft nach rechts)"""
import json, os
from feinschliff import dec, enc
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def setze(id, L):
    p = f"{R}/levels/welt{id.split('-')[0]}.json"; raw = open(p).read(); D = json.loads(raw); l = next(l for l in D if l['id'] == id); s = list(dec(l['d']))
    for x, y, t in L:
        for k, c in enumerate(t): s[y*l['w']+x+k] = c
    l['d'] = enc("".join(s)); json.dump(D, open(p, 'w'), ensure_ascii=False, **({"indent": 1} if "\n" in raw.strip() else {}))
