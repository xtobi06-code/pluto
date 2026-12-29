"""Baut ein im Spiel bearbeitetes Level fest ein: python3 tools/uebernehmen.py DATEI  (Text aus „Copy code“, auch mehrere hintereinander).
Zeigt vorher, was anders ist; schreibt nur mit --ja. Die Kennung steht im Text („Pluto 12-F“) und vorn im Namen."""
import base64, json, re, sys
from feinschliff import dec, enc, R
def main():
    t = open(sys.argv[1]).read(); ja = "--ja" in sys.argv; n = 0
    for m in re.finditer(r"(?:Pluto ([\d]+-[1-6F]) \(v(\d+)\)\s*)?PLUTO1:([\w+/=]+)", t):
        o = json.loads(base64.b64decode(m[3])); id = m[1] or re.match(r"[\d]+-[1-6F]", o["n"])[0]; p = f"{R}/levels/welt{id.split('-')[0]}.json"; raw = open(p).read(); D = json.loads(raw); l = next(l for l in D if l["id"] == id); s = dec(o["d"]); n += 1
        assert len(s) == o["w"]*o["h"] and s.count("S") == s.count("F") == 1 and s.count("*") <= 3 and o["w"] <= 400 and o["h"] <= 60, id
        a = dec(l["d"]); print(id, "von Fassung", m[2], "| Name", l["n"] == o["n"], "| Größe", (l["w"], l["h"]), "->", (o["w"], o["h"]), "|", sum(x != y for x, y in zip(a, s)) if len(a) == len(s) else "andere Größe", "Felder anders")
        if len(a) == len(s): [print("  ", (i % o["w"], i//o["w"]), x, "->", y) for i, (x, y) in enumerate(zip(a, s)) if x != y][:60]
        if ja: l.update(n=o["n"], t=o["t"], w=o["w"], h=o["h"], d=enc(s)); json.dump(D, open(p, "w"), ensure_ascii=False, **({"indent": 1} if "\n" in raw.strip() else {})); print("   eingebaut")
    print(n, "Level gefunden")
main()
