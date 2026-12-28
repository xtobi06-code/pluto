"""Feinschliff an den Leveln, nachdem sie gebaut sind: späte Welten dichter, Ausreißer am Anfang entschärft.
feinschliff.py plan  = neue Stellen suchen und in feinschliff.json schreiben;  feinschliff.py = Stellen eintragen (immer nach tools/worldN.py laufen lassen; mehrfach schadet nicht)."""
import json, os, random, re, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); F = f'{R}/tools/feinschliff.json'
dec = lambda d: "".join(c*int(n or 1) for n, c in re.findall(r"(\d*)(\D)", d)); enc = lambda s: re.sub(r"(.)\1*", lambda m: (str(len(m[0])) if len(m[0]) > 1 else "")+m[1], s, flags=re.S)
FOE = set('gjsiufq$%&+=~@!£¢¤¥ïÿ'); GEF = FOE | set('^vJknRzdìZ')
OWN = {5: 'j=s', 6: 'j~s', 7: 'j@s', 9: '£gsj', 10: '¢sjg', 11: '¤gsj', 12: '¥sgj', 13: 'ïsjg', 14: 'sjgs'}      # Gegner der Welt zuerst
ZIEL = {5: 6.6, 6: 6.6, 7: 6.2, 9: 6.8, 10: 6.9, 11: 7.0, 12: 7.2, 13: 7.0, 14: 7.4}
HAND = json.load(open(f'{R}/tools/feinschliff_hand.json'))
def lade(w): p = f'{R}/levels/welt{w}.json'; raw = open(p).read(); return p, raw, json.loads(raw)
def rows(l): s = dec(l['d']); return [list(s[y*l['w']:(y+1)*l['w']]) for y in range(l['h'])]
def plan():
    out = {}
    for w, ziel in ZIEL.items():
        for i, l in enumerate(lade(w)[2]):
            if l['id'].endswith('F'): continue
            rz = random.Random(l['id']); T = rows(l); W, H = l['w'], l['h']; L = []; size = W if H < 30 else W*H/26
            alle = [(x, y, T[y][x]) for y in range(H) for x in range(W) if T[y][x] in GEF and not (T[y][x] == '^' and y >= H-2)]; n = sum(c in FOE for *_, c in alle); fest = [(x, y, T[y][x]) for y in range(H) for x in range(W) if T[y][x] in 'CSF']; soll = round(size*(ziel+0.22*(i-2))/100)
            solid = lambda x, y: 0 <= x < W and 0 <= y < H and T[y][x] in '#IB'
            frei = lambda x, y: 0 <= x < W and 0 <= y < H and T[y][x] in '.oaelhtwx'
            cand = []
            for y in range(4, H):
                for x in range(9, W-4):
                    if not (solid(x, y) and all(solid(x+d, y) and all(frei(x+d, y-k) for k in (1, 2, 3)) for d in range(-2, 3))): continue
                    lang = 0
                    for s in (-1, 1):
                        q = x
                        while solid(q, y) and frei(q, y-1): q += s; lang += 1
                    if any(abs(a-x) < (7 if c == 'C' else 9 if c == 'S' else 6) and abs(b-y) < 6 for a, b, c in fest): continue
                    cand.append((x, y-1, lang))
            neu = 0
            while n+neu < soll and cand:
                d = lambda q: min([abs(q[0]-a)+(abs(q[1]-b)*0.8 if abs(q[1]-b) > 3 else 0) for a, b, _ in alle]+[40])
                best = max(cand, key=lambda q: d(q)+rz.random()*2.5)
                if d(best) < 4.6: break
                x, y, lang = best; nah = sorted(alle, key=lambda q: abs(q[0]-x)+abs(q[1]-y))[:2]; arten = [c for c in OWN[w] if c not in [q[2] for q in nah] and not (c == 'ï' and lang < 13)] or list(OWN[w][:2])
                if rz.random() < 0.24 and not any(q[2] == '^' for q in nah):      # niedrige Stacheln statt Gegner, höchstens zwei breit
                    for k in range(rz.choice([1, 2, 2])): L.append([x+k, y, '^']); alle.append((x+k, y, '^'))
                    cand = [q for q in cand if abs(q[0]-x) > 4 or abs(q[1]-y) > 3]; soll -= 0.5; continue
                c = arten[0] if rz.random() < 0.45 else rz.choice(arten); 
                if rz.random() < 0.16 and all(frei(x+a, y-b) for a in (-1, 0, 1) for b in range(2, 6)): L.append([x, y-3, 'u']); alle.append((x, y-3, 'u'))
                else: L.append([x, y, c]); alle.append((x, y, c))
                neu += 1; cand = [q for q in cand if abs(q[0]-x) > 4 or abs(q[1]-y) > 3]
            if L: out[l['id']] = L; print(l['id'], 'Gegner', n, '>', n+neu, 'Stacheln', sum(q[2] == '^' for q in L), flush=True)
    json.dump(out, open(F, 'w'), ensure_ascii=False, separators=(',', ':'))
def eintragen():
    P = json.load(open(F)) if os.path.exists(F) else {}
    for k, v in HAND.items(): P[k] = P.get(k, [])+v
    for w in range(1, 15):
        p, raw, D = lade(w); m = 0
        for l in D:
            if l['id'] not in P: continue
            T = rows(l)
            for x, y, c in P[l['id']]: m += T[y][x] != c; T[y][x] = c
            l['d'] = enc("".join("".join(r) for r in T))
        if m: json.dump(D, open(p, 'w'), ensure_ascii=False, **({"indent": 1} if "\n" in raw.strip() else {})); print('Welt', w, m, 'Felder')
if __name__ == '__main__': plan() if sys.argv[1:] == ['plan'] else eintragen()
