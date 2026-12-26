"""Packt ausgewählte Aufnahmen (tools/pruefung/aufnahme.py, aufnahme_level.py) in js/76-aufnahmen.js.
python3 tools/aufnahmen_packen.py Rohordner ; Spuren: 30 Bilder je Sekunde, 1/40 Kachel, Unterschiede als ein Zeichen."""
import json, sys, os
R = sys.argv[1]; ZIEL = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "js", "76-aufnahmen.js")
AB = "".join(chr(c) for c in range(35, 127) if c not in (92, 96))  # 90 Zeichen
def spur(v):
    o = []; p = 0
    for i, q in enumerate(v):
        z = round(q * 40); d = z - p
        if i and abs(d) <= 44: o.append(AB[d + 44])
        else: a = z + 200000; o.append(AB[89] + AB[a // 8100 % 90] + AB[a // 90 % 90] + AB[a % 90])
        p = z
    return "".join(o)
def lauf(v):  # nur Änderungen: [Bild, Wert]
    o = []; l = None
    for i, q in enumerate(v):
        if q != l: o += [i, q]; l = q
    return o
lade = lambda n: json.load(open(f"{R}/{n}.json"))
def runde(r, a, b, held="me"):
    k = [i for i, t in enumerate(r["T"]) if a <= t <= b]; k0, k1 = k[0], k[-1] + 1
    ev = [[round(t, 3), r["ids"].index(w), e] for t, w, e in r["ev"] if t <= b + 0.05]
    for e in ev: e[2] = [round(q, 3) if isinstance(q, float) else q for q in e[2]]
    return {"m": r["m"], "s": r["s"], "sr": r["sr"], "go": r["go"], "ids": r["ids"], "me": held, "pl": r["pl"], "t0": r["T"][k0], "tr": [[spur([q[0] for q in r["tr"][i][k0:k1]]), spur([q[1] for q in r["tr"][i][k0:k1]]), lauf([q[2] for q in r["tr"][i][k0:k1]])] for i in r["ids"]], "ev": ev, "n": k1 - k0, "res": r["res"], "nt": r.get("nt")}
def ende(r):
    e = 0
    for t in r["tr"].values():
        for k, q in enumerate(t):
            if q[2] & 36: e = max(e, r["T"][k]); break
    return e
D = {"lab": [], "show": [], "chase": [], "camp": []}
L = lade("lab16")
for r in L[2:5]:
    a = min(t for t, w, e in r["ev"] if e[0] == "p"); D["lab"].append(runde(r, max(0, a - 1.2), ende(r) + 2.2))
S = lade("show16")
for r in S[:3]:
    a = min([t for t, w, e in r["ev"] if e[0] == "k"] or [r["go"]]); D["show"].append(runde(r, max(0, a - 1.6), ende(r) + 1.5))
r = lade("chase2")[0]; D["chase"].append(runde(r, r["go"] - 1.1, ende(r) + 1.2))
B = [b for b in lade("board22_b") if b["u"] == 3]; G = [r for r in lade("board22") if r["sq"] in [b["sq"] for b in B]][0]
t = 0; bd = []; alt = {}
for i, b in enumerate(B):  # Bedenkzeiten kürzen, nur Änderungen speichern
    d = (B[i + 1]["t"] - b["t"]) if i + 1 < len(B) else 4100
    if b["ph"] == "turn": d = min(d, 900)
    if b["ph"] in ("shop", "cross"): d = min(d, 1500)
    bd.append([t, {k: v for k, v in b.items() if alt.get(k, "?") != v and k != "t"}]); alt = b; t += d
D["bd"] = {"l": bd, "n": t, "pl": G["pl"], "me": "me"}; g = runde(G, 0, min(16, G["T"][-1])); D["mini"] = [g]
if os.environ.get("MINI", "22:color"):
    D["mini"] = []
    for z in os.environ.get("MINI", "22:color").split(","):
        n, m = z.split(":"); G = [r for r in lade("board" + n) if r["m"] == m][0]; D["mini"].append(runde(G, 0, min(22, G["T"][-1])))
print("Minispiel", G["m"], len(B), "Zustände", t / 1000, "s")
def level(n, a, dauer):
    q = lade("lv" + n); F = q["fr"]; best = 0
    if a == "ende": a = len(F) - dauer
    if a is None:
        w = -9
        for s in range(0, max(1, len(F) - dauer), 15):
            f, h = F[s], F[min(len(F) - 1, s + dauer)]; tot = sum(1 for k in range(s, min(len(F), s + dauer)) for i, e in F[k]["e"].items() if e["k"] == "enemy" and not e.get("alive", 1) and F[k - 1]["e"].get(i, {}).get("alive")) if s else 0
            v = tot * 3 + (h["co"] - f["co"]) * 0.4 + (h["p"][0] - f["p"][0]) * 0.05
            if v > w: w = v; best = s
        a = best
    F = F[a:a + dauer]; x0 = max(0, int(min(f["p"][0] for f in F)) - 13); x1 = min(q["W"], int(max(f["p"][0] for f in F)) + 17); gr = q["grid"][:]
    tl = [[max(0, f - a), i % q["W"] - x0, i // q["W"], c] for f, i, c in q["tl"] if f < a + dauer]
    for f, i, c in q["tl"]:
        if f < a: gr[i] = c
    tl = [z for z in tl if z[0] > 0 and 0 <= z[1] < x1 - x0]
    bu = []; alt = set()
    for k, f in enumerate(F):
        j = {z[0] for z in f["b"]}
        for z in j - alt: x, y = map(int, z.split(",")); bu.append([k, x - x0, y])
        alt = j
    po = []; np = 0
    for k, f in enumerate(F):
        for z in f["pop"]:
            if z[2] < 1 / 30 and k: po.append([k, round(z[0] - x0, 2), round(z[1], 2)])
    E = {}
    for k, f in enumerate(F):
        for i, e in f["e"].items():
            z = E.setdefault(i, {"a": k, "f": dict(e), "x": [], "y": [], "d": [], "l": dict(e), "b": k})
            if k > z["b"] + 1 and k > z["a"]:  # zwischendurch nicht zu sehen
                for _ in range(k - z["b"] - 1): z["x"].append(z["x"][-1]); z["y"].append(z["y"][-1])
            z["x"].append(e.get("x", 0) - x0); z["y"].append(e.get("y", 0)); z["b"] = k; ch = {}
            for n1, v in e.items():
                if n1 in ("squash", "life", "worth", "flash"): continue
                if n1 in ("x", "y", "t", "vx", "vy") and not (e["k"] in ("goo", "shot") and n1 in ("vx", "vy")): continue
                if isinstance(v, float): v = round(v, 2)
                o = z["l"].get(n1); o = round(o, 2) if isinstance(o, float) else o
                if v != o: ch[n1] = v
            if ch and k > z["a"]: z["d"].append([k, ch])
            z["l"] = e
    es = []
    for z in E.values():
        f = {k: (round(v, 2) if isinstance(v, float) else v) for k, v in z["f"].items() if v not in (0, "", None) or k in ("alive",)}
        for k in ("x", "y"): f.pop(k, None)
        fest = len(set(z["x"])) == 1 and len(set(z["y"])) == 1
        es.append([z["a"], z["b"], f, round(z["x"][0], 3) if fest else spur(z["x"]), round(z["y"][0], 3) if fest else spur(z["y"]), z["d"]])
    rows = ["".join(chr(gr[y * q["W"] + x]) for x in range(x0, x1)) for y in range(q["H"])]
    return {"id": n, "w": q["world"], "th": q["th"], "rows": rows, "n": len(F), "p": [spur([f["p"][0] - x0 for f in F]), spur([f["p"][1] for f in F]), lauf([(1 if f["p"][2] < 0 else 0) | (0 if f["p"][3] else 2) | (4 if f["p"][7] else 0) | (64 if f["p"][6] else 0) | (128 if f["p"][8] else 0) | (256 if f["p"][9] else 0) | (512 if f["p"][10] else 0) for f in F])], "e": es, "tl": tl, "bu": bu, "po": po}
for n, a, d in (("8-2", None, 285), ("1-2", None, 270), ("1-F", "ende", 330), ("5-2", None, 270)): D["camp"].append(level(n, a, d))
txt = "// Aufgezeichnete Spielzüge für die Vorschaubilder der Spielauswahl. Erzeugt von tools/aufnahmen_packen.py, nicht von Hand ändern.\nconst PVD=" + json.dumps(D, separators=(",", ":"), ensure_ascii=False) + ";\n"
open(ZIEL, "w").write(txt); print(len(txt) // 1024, "kB", {k: len(json.dumps(v)) // 1024 for k, v in D.items()})
