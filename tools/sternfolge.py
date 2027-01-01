#!/usr/bin/env python3
"""In welcher Reihenfolge kommt man an den Sternen vorbei? Daraus entsteht js/E3-sternfolge.js (Anzeige im Spiel, am Ziel und auf der Karte).
  python3 tools/sterncheck.py ids --json a.json ; python3 tools/sternfolge.py a.json [b.json …]      (spätere Dateien gelten vor früheren)
Gespeichert bleiben die Sterne nach ihrer Lage von links nach rechts, sonst würden gesammelte Sterne vertauscht. Die Folge sagt nur, welcher zuerst gezeigt wird.
Nachrechnen, wenn ein Turm oder ein verwinkeltes Level neu dazukommt oder ein Stern umzieht. Umgezogene Sterne, die ihre Nummer behalten sollen: PLATZ."""
import sys, json, os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); F = R+'/js/E3-sternfolge.js'
PLATZ = {"19-3": "102"}          # k-ter Stern von links → Speicherplatz
HAND = {"19-3": "012"}          # von Hand festgelegt: id → Folge (Turm mit Zügen, die Suche wird dort nicht fertig)
alt = json.loads(re.search(r'STERN_FOLGE=(\{.*?\});', open(F).read()).group(1)) if os.path.exists(F) else {}
for p in sys.argv[1:]:
    for id, r in json.load(open(p)).items():
        S = sorted(r.get("stars", []), key=lambda s: (s["x"], s["y"]))
        if len(S) == 3 and sum(s.get("ab") is None for s in S) == 1: [s.update(ab=10**6) for s in S if s.get("ab") is None]      # einer noch nicht gefunden: er kommt zuletzt
        if len(S) != 3 or any(s.get("ab") is None for s in S): print("fehlt", id, [(s["x"], s["y"], s.get("ab")) for s in S]); continue
        pl = PLATZ.get(id, "012"); q = [(s["ab"], int(pl[k]), s) for k, s in enumerate(S)]; q.sort(key=lambda a: a[1])
        for _ in range(2):        # kaum später als der Nachbar: Lage entscheidet
            for i in range(2):
                if q[i][0] > q[i+1][0]+45: q[i], q[i+1] = q[i+1], q[i]
        f = "".join(str(a[1]) for a in q); alt.pop(id, None)
        if f != "012": alt[id] = f; print(id, f, [(s["x"], s["y"], t) for t, _, s in q])
alt.update(HAND); alt = {k: v for k, v in alt.items() if v != "012"}; key = lambda k: (int(k.split('-')[0]), k)
open(F, "w").write('''// Erzeugt von tools/sternfolge.py: in welcher Reihenfolge man an den Sternen vorbeikommt, wenn das nicht von links nach rechts ist.
// STERN_FOLGE: i-te Stelle der Anzeige → Speicherplatz des Sterns. STERN_PLATZ: k-ter Stern von links → Speicherplatz (nur umgezogene Sterne).
var STERN_FOLGE='''+json.dumps({k: alt[k] for k in sorted(alt, key=key)}, separators=(',', ':'))+''';
var STERN_PLATZ='''+json.dumps(PLATZ, separators=(',', ':'))+''';
function stStelle(id,i){ const f=STERN_FOLGE&&STERN_FOLGE[id]; return f&&f[i]!=null?+f[i]:i; }
''')
print(len(alt), "Level mit eigener Reihenfolge")
