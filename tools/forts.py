"""Neue Festungen: jede mit eigener Idee (keine gemeinsame Vorlage mehr)."""
import json, sys
sys.path.insert(0, '/home/claude/pluto')
from levels import Lv, enc

def arena1(L, ax, G):
    """Arena Sun Castle (Solar Slime King): erhöhte Ränder, Glutfelder, Felsen. ax = linke Wand."""
    L.box(ax, ax, G-3, G-1, 'B'); L.box(ax+42, ax+50, 0, G-1, 'B')
    L.box(ax+1, ax+5, G-2, G-1, '#'); L.box(ax+37, ax+41, G-2, G-1, '#')
    for x in list(range(ax+9, ax+14)) + list(range(ax+28, ax+33)): L.put(x, G, 'H')
    L.row(ax+8, ax+10, G-4, '-'); L.row(ax+19, ax+22, G-6, '-'); L.row(ax+32, ax+34, G-4, '-'); L.row(ax+14, ax+15, G-3, '-'); L.row(ax+26, ax+27, G-3, '-'); L.put(ax+21, G-8, '*')
    L.put(ax+24, G-1, 'Z'); L.put(ax+39, G-3, 'F')

# ------------------------------------------------------------------
# 1-F  Sun Castle – Idee: Aufstieg im Turm, Sonnenstrahlen wandern durch die Stockwerke, Schatten schützt
# ------------------------------------------------------------------
def f1():
    W, H, G = 112, 46, 43
    L = Lv(W, H)
    L.ground(0, W-1, G); L.put(3, G-1, 'S'); L.put(11, G-1, 'j')
    # Turm (x 16..54)
    L.box(16, 16, 9, G-4, 'B'); L.box(54, 54, 13, G-1, 'B'); L.box(16, 54, 6, 8, 'B')
    # Stockwerke abwechselnd links/rechts offen, Abstand 3 Reihen
    floors = [(40, 17, 44), (37, 27, 53), (34, 17, 43), (31, 27, 53), (28, 17, 43), (25, 27, 53), (22, 17, 43), (19, 27, 53), (16, 17, 43), (13, 27, 53)]
    for i, (y, x0, x1) in enumerate(floors):
        L.row(x0, x1, y, 'B')
        # Sonnenstrahl unter der Decke, wandert 5 Felder
        rx = x0 + 6 + (i % 3) * 3 if i % 2 else (x1 - 12 if i in (2, 6) else None)
        if rx is not None: L.put(rx, y - 2, 'R'); L.put(rx + 3, y - 2, 'B')   # Strahl + hängender Stein als Schatten
    # bröckelnder Sandstein statt Boden in einigen Stockwerken
    for y, x0, x1 in [(34, 22, 27), (28, 30, 35), (22, 22, 27), (16, 30, 34)]: L.row(x0, x1, y, 'D')
    # Gegner, Münzen
    for x, y in [(35, 36), (40, 30), (24, 27), (45, 18)]: L.put(x, y, 's')
    for x, y in [(30, 39), (40, 33), (26, 21)]: L.put(x, y, 'j')
    L.coins(20, 26, 39); L.coins(40, 46, 30); L.coins(36, 42, 18)
    L.put(18, 33, '*')                                                       # Stern 1: Nische links hinter Sandstein
    L.put(48, 24, 'C')
    L.put(19, 10, '*')                                                       # Stern 2: über der Lücke im obersten Stock
    L.box(54, 54, 9, 12, '.')                                                # Ausgang aufs Dach
    # Dach und Arena (Boden in Reihe 13)
    G2 = 13; L.box(55, W-1, G2, H-1, 'B'); L.put(57, G2-1, 'C')
    arena1(L, 60, G2)
    L.row(55, 59, G2-4, '-')
    return enc("1-F  Sun Castle", "sonnenburg", L)

# ------------------------------------------------------------------
# 2-F  Ice Palace – Idee: Rutschgänge, Eiswände mit dem Blaster aufschmelzen, Kronleuchter abschießen
# ------------------------------------------------------------------
def f2():
    W, H, G = 214, 18, 15
    L = Lv(W, H)
    L.ground(0, W-1, G); L.put(3, G-1, 'S')
    L.box(8, 140, 0, 3, 'B')                                                 # Palastdecke
    # Eiswand am Eingang – Pflicht: aufschmelzen
    L.box(8, 9, G-3, G-1, 'B'); L.box(10, 15, 9, G-1, 'B'); L.col(14, 4, 8, 'W')   # Treppe hoch, oben versperrt eine Eiswand
    # Rutschbahn bergab auf Eis mit Lücken
    for x0, x1, top in [(16, 30, 9), (33, 44, 11), (47, 58, 13)]:
        L.box(x0, x1, top, G-1, 'B'); L.row(x0, x1, top, 'I')
    L.row(31, 32, G-1, '^'); L.row(45, 46, G-1, '^')
    for x in (37, 52): L.put(x, 4, 'i')                                      # Kronleuchter-Eiszapfen
    L.put(40, 10, 's'); L.put(54, 12, 'g')
    L.coins(18, 28, 8, 2)
    # Abkürzung durch Eiswände mit Stern dahinter
    L.box(62, 72, 4, 9, 'B'); L.box(63, 71, 5, 8, '.'); L.col(62, 5, 8, 'W'); L.put(67, 7, '*')   # Stern 1 im Eiskeller
    L.row(58, 61, 9, '-')
    # Gang mit Wind (Schneesturm durch zerbrochene Fenster) und dünnem Eis über einer Grube
    L.box(78, 96, G, H-1, '.')
    for x in range(78, 97): L.put(x, G, 'O')
    L.box(76, 98, 0, 3, 'B')
    for x in range(78, 97):
        for y in range(4, G): L.put(x, y, 'e')
    L.row(84, 86, 10, '-'); L.put(85, 8, 'o'); L.put(90, G-1, 'j')
    L.put(100, G-1, 'C')
    # Eiswand-Labyrinth: obere Route (Stern 2) oder untere Route
    L.row(104, 132, 10, 'B')
    for x in (110, 118, 126): L.col(x, 11, G-1, 'W')
    for x in (114, 122): L.col(x, 4, 9, 'W')
    L.put(120, 6, 'u'); L.put(129, 8, '*')                                    # Stern 2 oben
    L.coins(106, 108, 13); L.coins(115, 117, 13); L.coins(123, 125, 13)
    L.row(102, 103, 12, '-'); L.row(133, 135, 12, '-')
    L.put(138, G-1, 'C')
    # Arena (Frost Golem) mit Eissäulen
    ax = 170
    L.box(ax, ax, G-3, G-1, 'B'); L.box(ax+28, W-1, 0, G-1, 'B'); L.row(ax-18, ax+27, G, 'I')
    L.col(ax+7, G-3, G-1, 'X'); L.col(ax+21, G-3, G-1, 'X')
    L.row(ax+1, ax+3, G-4, '-'); L.row(ax+16, ax+19, G-4, '-'); L.put(ax+2, G-7, '*')   # Stern 3
    L.put(ax+14, G-1, 'Z'); L.put(ax+25, G-1, 'F')
    return enc("2-F  Ice Palace", "eispalast", L)

# ------------------------------------------------------------------
# 3-F  Lava Fortress – Idee: Flucht vor steigender Lava nach oben, Geysire, Feuerstäbe; danach Lavasee
# ------------------------------------------------------------------
def f3():
    W, H = 150, 52
    L = Lv(W, H)
    G = 49; L.ground(0, 40, G); L.put(3, G-1, 'S')
    L.box(0, 0, 0, H-1, 'B'); L.box(41, 41, 14, H-1, 'B')                   # Schacht x 1..40
    L.put(12, G-1, 'Y'); L.put(20, 17, 'A')                                   # ab hier steigt die Lava, bis Reihe 17
    # Aufstieg im Schacht: Stufen, Geysire schleudern hoch, Feuerstäbe dazwischen
    steps = [(46, 6, 14), (43, 18, 26), (40, 28, 38), (37, 16, 24), (34, 4, 12), (31, 14, 20), (28, 24, 34),
             (25, 30, 39), (22, 18, 26), (19, 6, 14), (16, 2, 8)]
    for y, x0, x1 in steps: L.row(x0, x1, y, 'B')
    for x, y in [(10, 45), (33, 39), (8, 33), (35, 24)]: L.put(x, y, 'J')      # Geysire auf Stufen
    for x, y in [(22, 38), (17, 27), (24, 17)]: L.put(x, y, 'k')              # Feuerstäbe
    for y, x0, x1 in [(13, 10, 16), (13, 22, 28), (13, 32, 40)]: L.row(x0, x1, y, 'B')
    L.coins(19, 25, 42); L.coins(29, 37, 39); L.coins(5, 11, 33); L.coins(25, 33, 27)
    L.put(39, 23, '*')                                                       # Stern 1: rechter Rand, schwer
    L.put(3, 15, '*')                                                        # Stern 2: ganz oben links
    L.put(36, 12, 'C')
    # oben raus zur Lavasee-Arena (Boden in Reihe 15)
    G2 = 15; L.box(41, 41, 0, 9, 'B'); L.box(42, W-1, G2, H-1, 'B'); L.box(41, 41, 10, 13, '.'); L.row(38, 41, 13, 'B')
    ax = 48
    L.box(ax, ax, G2-3, G2-1, 'B'); L.box(ax+50, W-1, 0, G2-1, 'B')
    for x in range(ax+5, ax+45):
        for y in range(G2, H): L.put(x, y, 'L')
    for x0, x1, y in [(ax+10, ax+11, G2-1), (ax+18, ax+19, G2-2), (ax+26, ax+27, G2-1), (ax+34, ax+35, G2-2), (ax+42, ax+43, G2-1)]: L.box(x0, x1, y, G2-1, 'B')
    for x, y in [(ax+6, G2-1), (ax+13, G2-3), (ax+21, G2-1), (ax+29, G2-3), (ax+37, G2-1)]: L.put(x, y, 'Q')
    L.put(ax+30, G2-7, '*')                                                  # Stern 3
    L.put(ax+24, G2-1, 'Z'); L.put(ax+46, G2-1, 'F'); L.put(ax-3, G2-1, 'C')
    return enc("3-F  Lava Fortress", "vulkanfeste", L)

# ------------------------------------------------------------------
# 4-F  Star Station – Idee: Schwerkraft-Aufzüge, Niedrig-G-Räume, Förderbänder, Laserschranken, Teleporter
# ------------------------------------------------------------------
def f4():
    W, H, G = 236, 22, 19
    L = Lv(W, H)
    L.ground(0, W-1, G); L.put(3, G-1, 'S')
    L.box(8, 150, 0, 2, 'B')
    # Förderband gegen die Laufrichtung mit Laserschranken
    L.row(10, 34, G, '<'); L.put(17, 3, 'n'); L.put(27, 3, 'n'); L.coins(12, 32, G-2, 3)
    # Aufzug hoch in eine Etage
    L.box(42, 60, 9, 9, 'B'); L.box(38, 38, 3, 9, 'B')
    for y in range(3, G): L.put(40, y, 'h')
    for y in range(3, G): L.put(41, y, 'h')
    L.row(44, 58, 8, '>'); L.put(50, 3, 'n'); L.put(56, 7, 'u')
    L.put(59, 7, '*')                                                         # Stern 1 am Ende der oberen Etage
    # Raum mit wenig Schwerkraft: weite Sprünge über Abgrund mit Stacheln
    L.box(64, 100, G, H-1, '.'); L.row(64, 100, H-1, '^')
    for x in range(64, 101):
        for y in range(3, H-1): L.put(x, y, 'l')
    for x0, x1, y in [(68, 70, 15), (76, 78, 12), (84, 86, 15), (92, 94, 11)]: L.row(x0, x1, y, 'B')
    L.put(85, 6, '*')                                                         # Stern 2 hoch im Low-G-Raum
    L.coins(76, 78, 10)
    L.put(104, G-1, 'C')
    # Teleporter-Rätsel: Wand mit Laserschranken, Teleporter A führt hinter die Wand
    L.box(112, 114, 3, G-1, 'B'); L.put(108, G-1, 'p'); L.put(118, G-1, 'p')
    L.put(124, 3, 'n'); L.put(130, 3, 'n'); L.row(120, 134, G, '>'); L.put(127, G-1, 'j')
    # zweites Teleporterpaar zu einer Bonusplattform
    L.put(138, G-1, 'p'); L.put(146, 5, 'p'); L.row(144, 148, 6, 'B'); L.coins(144, 148, 4)
    L.put(150, G-1, 'C')
    # Arena (Mutterschiff)
    ax = 160
    L.box(ax, ax, G-3, G-1, 'B'); L.box(ax+54, W-1, 0, G-1, 'B')
    for x0, x1, y in [(ax+6, ax+8, G-3), (ax+12, ax+14, G-5), (ax+20, ax+23, G-3), (ax+30, ax+32, G-6), (ax+37, ax+40, G-3), (ax+45, ax+47, G-5)]: L.row(x0, x1, y, '-')
    L.box(ax+26, ax+27, G-1, G-1, 'B'); L.put(ax+22, G-7, '*')               # Stern 3
    for x, y in [(ax+4, G-1), (ax+13, G-6), (ax+24, G-1), (ax+39, G-4), (ax+43, G-1)]: L.put(x, y, 'G')
    L.put(ax+30, G-1, 'Z'); L.put(ax+51, G-1, 'F')
    return enc("4-F  Star Station", "sternenstation", L)

if __name__ == "__main__":
    for w, fn in [(1, f1), (2, f2), (3, f3), (4, f4)]:
        o = fn(); o["id"] = f"{w}-F"
        p = f'/home/claude/pluto-repo/levels/welt{w}.json'; d = json.load(open(p))
        i = [k for k, x in enumerate(d) if x.get("id") == o["id"]][0]
        for k in d[i]:
            if k not in o: o[k] = d[i][k]
        d[i] = o; json.dump(d, open(p, 'w'), ensure_ascii=False, indent=1)
        print(o["n"], o["w"], o["h"])
