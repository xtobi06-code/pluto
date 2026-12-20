"""Neue normale Level: ersetzen die Level-Typen, die sich in jeder Welt wiederholten (Höhlen, Kletterlevel)."""
import json, sys
sys.path.insert(0, '/home/claude/pluto')
from levels import Lv, enc

# ------------------------------------------------------------------
# 1-5  Sunbeam Canyon – Sonnenstrahlen wandern durch den Canyon, Schatten unter Felsdächern, Sandsteinbrücken
# ------------------------------------------------------------------
def l15():
    W, H, G = 206, 18, 15
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S')
    shade = lambda x0, x1, y=G-2: L.row(x0, x1, y, '#')          # Felsdach: Schatten darunter
    # 1) ein Strahl, großes Felsdach zum Abwarten
    L.put(14, 1, 'R'); shade(16, 18); L.coins(9, 12, G-2)
    # 2) zwei Strahlen gegenläufig, Dächer abwechselnd
    L.put(26, 1, 'R'); L.put(36, 1, 'R'); shade(28, 29); shade(38, 39); L.put(33, G-1, 'j')
    # 3) Schlucht mit Sandsteinbrücke unter einem Strahl
    L.box(46, 60, G, H-1, '.'); L.row(46, 60, G, 'D'); L.put(50, 1, 'R'); L.row(51, 55, 10, '#'); L.put(53, 8, '*')   # Stern 1 auf dem Felsbogen
    L.box(46, 47, G, H-1, '#'); L.box(59, 60, G, H-1, '#'); L.row(46, 47, G, '#'); L.row(59, 60, G, '#')
    L.put(64, G-1, 'C')
    # 4) Tafelberg aus Sandsteinstufen hinauf, oben zwei Strahlen
    for i, (x0, x1, y) in enumerate([(70, 72, 12), (74, 76, 9), (78, 80, 6)]): L.row(x0, x1, y, 'D')
    L.box(82, 98, 6, G-1, '#'); L.put(84, 1, 'R'); L.put(92, 1, 'R'); shade(87, 88, 4); shade(95, 96, 4)
    L.put(90, 5, 's'); L.coins(84, 96, 5, 2); L.put(97, 2, '*')                                   # Stern 2 am Rand oben
    L.box(99, 104, G, H-1, '.'); L.row(99, 104, G, '^')
    for x0, x1, y in [(100, 101, 11)]: L.row(x0, x1, y, 'D')
    # 5) langer Lauf, drei Strahlen, Gegner im Schatten
    for x in (110, 120, 130): L.put(x, 1, 'R')
    shade(113, 114); shade(123, 124); shade(133, 134); L.put(118, G-1, 's'); L.put(128, G-1, 'j')
    L.put(140, G-1, 'C')
    # 6) Höhlenpassage unter einem Felsband, Strahl nur in den Lücken
    L.row(141, 142, 12, 'D'); L.row(143, 144, 9, 'D')
    L.box(146, 176, 6, 9, '#'); L.box(152, 154, 6, 9, '.'); L.box(164, 166, 6, 9, '.')
    L.put(151, 1, 'R'); L.put(163, 1, 'R'); L.put(158, G-1, 'g'); L.coins(147, 175, G-2, 4)
    L.row(168, 170, 3, '#'); L.put(169, 2, '*')                                                    # Stern 3 auf dem Felsband, über eine Lücke erreichbar
    L.row(180, 183, 12, 'D'); L.row(186, 189, 9, 'D')
    L.put(198, G-1, 'F')
    return enc("1-5  Sunbeam Canyon", "krater", L)

# ------------------------------------------------------------------
# 2-4  Blizzard Pass – Gegenwind, Rückenwind für weite Sprünge, dünnes Eis über Spalten
# ------------------------------------------------------------------
def l24():
    W, H, G = 214, 18, 15
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S')
    def wind(x0, x1, c, y0=2):
        for x in range(x0, x1+1):
            for y in range(y0, G):
                if L.g[y][x] == '.': L.put(x, y, c)
    # 1) Gegenwind, Windschutz hinter Felsen
    wind(10, 40, 'e'); L.box(18, 19, G-2, G-1, '#'); L.box(30, 31, G-2, G-1, '#'); L.coins(12, 38, G-1, 4)
    # 2) Spalte mit dünnem Eis, Rückenwind hilft
    L.box(44, 60, G, H-1, '.'); L.row(44, 60, H-1, '^'); L.row(47, 57, G, 'O'); wind(42, 62, 'a')
    L.put(52, 6, '*')                                                                              # Stern 1: hoch über der Spalte
    L.row(50, 54, 9, '-'); L.row(45, 46, 12, '-')
    L.put(66, G-1, 'C')
    # 3) weiter Sprung nur mit Rückenwind
    L.box(72, 88, G, H-1, '.'); L.row(72, 88, H-1, '^'); wind(68, 90, 'a'); L.row(78, 80, 12, 'I'); L.put(79, 11, 'o')
    # 4) Eiszapfen-Hang mit Gegenwind
    L.box(94, 124, 0, 2, '#'); wind(94, 124, 'e', 3)
    for x in (98, 104, 110, 116, 122): L.put(x, 3, 'i')
    L.box(106, 108, G-3, G-1, '#'); L.put(107, G-4, 'o'); L.put(114, G-1, 'j')
    L.put(128, G-1, 'C')
    # 5) Eiswand-Hütte mit Stern (Blaster)
    L.box(124, 126, 12, G-1, '#'); L.box(128, 130, 10, G-1, '#')
    L.box(132, 142, 8, 9, '#'); L.col(132, 10, G-1, 'W'); L.col(142, 10, G-1, '#'); L.put(137, G-1, '*')   # Stern 2 in der Hütte (über das Dach geht es weiter)
    # 6) Wechselwind über dünnem Eis
    L.box(148, 180, G, H-1, '.'); L.row(148, 180, H-1, '^'); L.row(148, 180, G, 'O')
    for x0, x1, c in [(148, 156, 'e'), (157, 165, 'a'), (166, 174, 'e'), (175, 180, 'a')]: wind(x0, x1, c, 8)
    for x0, x1 in [(152, 153), (160, 161), (168, 169), (176, 177)]: L.row(x0, x1, 11, '#')
    L.put(172, 4, '*'); L.row(170, 174, 6, '-'); L.row(171, 173, 9, '-')                                                    # Stern 3 über dem Wechselwind
    L.put(200, G-1, 'F')
    return enc("2-4  Blizzard Pass", "eis", L)

# ------------------------------------------------------------------
# 2-5  Meltwater Vault – Eiswände mit dem Blaster öffnen, zwei Wege, Schatzkammer
# ------------------------------------------------------------------
def l25():
    W, H, G = 196, 18, 15
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S')
    L.box(8, 190, 0, 2, '#')
    # 1) einfache Wand, dahinter Gegner
    L.col(14, 3, G-1, 'W'); L.put(20, G-1, 's'); L.coins(16, 24, G-2, 2)
    # 2) Etage: oben und unten getrennt, beide mit Wänden
    L.row(28, 70, 9, '#'); L.row(24, 27, 12, '-')
    for x in (36, 50, 64): L.col(x, 10, G-1, 'W')
    for x in (42, 58): L.col(x, 3, 8, 'W')
    L.put(46, 6, 'u'); L.put(54, G-1, 'g'); L.coins(30, 40, 7, 2); L.put(68, 6, '*')            # Stern 1 obere Etage
    L.put(74, G-1, 'C')
    # 3) Wandtreppe: Wände als Stufen – nur passende Blöcke schmelzen
    for i in range(5): L.box(80+i*3, 82+i*3, G-1-i*2, G-1, '#')
    for i in (1, 3): L.col(80+i*3+2, G-2-i*2-1, G-2-i*2, 'W')                     # Eiswände auf den Stufen
    L.box(95, 100, 6, G-1, '#'); L.put(97, 5, 'o')
    # 4) Schatzkammer: dicke Eiswand (3 Spalten), Stern dahinter
    L.box(104, 120, 6, 7, '#'); L.box(104, 106, 8, G-1, 'W'); L.col(120, 8, G-1, '#'); L.put(113, G-1, '*')   # Stern 2
    L.coins(108, 118, G-2, 2)
    L.row(100, 103, 11, '-')
    L.put(124, G-1, 'C')
    # 5) bewegliche Eisschollen über Stachelgrube, Wände an der Decke halten Eiszapfen
    L.box(130, 170, G, H-1, '.'); L.row(130, 170, H-1, '^')
    L.put(134, 12, 'M'); L.put(146, 11, 'M'); L.put(158, 12, 'M')
    for x in (140, 152, 164): L.put(x, 3, 'i')
    L.row(165, 167, 7, '-'); L.put(166, 5, '*')                                                    # Stern 3 über der Grube
    L.col(176, 3, G-1, 'W'); L.put(184, G-1, 'F')
    return enc("2-5  Meltwater Vault", "eis", L)

# ------------------------------------------------------------------
# 3-5  Geyser Fields – Geysire als Sprungschanzen über Lava, Feuerstäbe bewachen die Wege
# ------------------------------------------------------------------
def l35():
    W, H, G = 210, 20, 17
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S')
    def lava(x0, x1):
        for x in range(x0, x1+1):
            for y in range(G, H): L.put(x, y, 'L')
    # 1) erster Geysir hoch auf ein Plateau
    L.put(12, G-1, 'J'); L.box(16, 26, 10, G-1, '#'); L.coins(17, 25, 9, 2)
    lava(28, 46); L.row(32, 33, G-1, '#'); L.put(33, G-2, 'J'); L.row(40, 41, G-1, '#'); L.row(44, 45, 14, '#')
    L.box(48, 58, 11, G-1, '#'); L.put(53, 10, 's')
    # 2) Feuerstab über dem Weg, Geysir trägt über die Lava
    L.put(62, 13, 'k'); lava(60, 82); L.row(66, 67, G-1, '#'); L.put(66, G-2, 'J'); L.row(74, 75, 11, '#'); L.put(75, 10, 'J'); L.row(80, 81, 10, '#'); L.row(70, 71, 14, '#')
    L.box(84, 92, 8, G-1, '#'); L.put(74, 4, '*')                                                 # Stern 1 über dem zweiten Geysir
    L.put(88, 7, 'C')
    # 3) Lavafälle mit Feuerbällen, Inseln
    lava(94, 130); L.put(98, G, 'f'); L.put(112, G, 'f'); L.put(124, G, 'f')
    for x0, x1, y in [(96, 97, 14), (102, 104, 12), (108, 109, 14), (114, 116, 11), (120, 121, 14), (126, 128, 12)]: L.row(x0, x1, y, '#')
    L.put(115, 6, 'k'); L.put(115, 3, '*'); L.row(119, 120, 8, '#')                                                        # Stern 2 hinter dem Feuerstab
    L.box(132, 140, 12, G-1, '#'); L.put(136, 11, 'C')
    # 4) Geysir-Treppe zu hohen Säulen
    lava(142, 186)
    for x, h in [(146, 14), (154, 11), (162, 8), (170, 11), (178, 14)]: L.box(x, x+1, h, G-1, '#'); L.put(x, h-1, 'J')
    for x, y in [(150, 12), (158, 9), (166, 9), (174, 12), (182, 13)]: L.row(x, x+1, y, '#')
    L.put(158, 4, 'k'); L.put(166, 1, '*')                                                        # Stern 3 ganz oben zwischen Säulen
    L.box(188, W-1, 12, G-1, '#'); L.put(200, 11, 'F')
    return enc("3-5  Geyser Fields", "glut", L)

# ------------------------------------------------------------------
# 4-4  Teleport Maze – Teleporter-Paare, Laserschranken im Takt, Förderbänder zu Stacheln
# ------------------------------------------------------------------
def l44():
    W, H, G = 214, 20, 17
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S')
    L.box(6, 200, 0, 1, 'B')
    # 1) Laserschranken über einem Förderband zu Stacheln
    L.row(10, 30, G, '<'); L.row(6, 7, G-1, '^')
    for x in (14, 20, 26): L.put(x, 2, 'n')
    L.coins(12, 28, G-2, 4)
    # 2) Wand, Teleporter A hinüber
    L.box(36, 38, 2, G-1, 'B'); L.put(33, G-1, 'p'); L.put(42, G-1, 'p')
    # 3) Kammer mit Drohnen, Teleporter B nach oben zur Galerie
    L.row(46, 80, 9, 'B'); L.put(54, G-1, 'u'); L.put(66, G-1, 'u'); L.put(76, G-1, 'p'); L.put(48, 8, 'p')
    L.row(50, 78, 8, '>'); L.put(58, 2, 'n'); L.put(70, 2, 'n'); L.put(79, 7, '*')                 # Stern 1 am Ende der Galerie
    L.box(81, 83, 2, G-1, 'B'); L.box(81, 83, 11, 14, '.')                                        # Ausgang in mittlerer Höhe
    L.row(78, 80, 14, 'B')
    L.put(88, G-1, 'C')
    # 4) Falscher und richtiger Teleporter: C führt in eine Sackgasse mit Stern, D weiter
    L.box(96, 98, 2, G-1, 'B'); L.put(92, G-1, 'p'); L.put(102, G-1, 'p')                         # Paar C: durch die Wand
    L.put(105, G-1, 'p'); L.put(108, 5, 'p'); L.row(104, 112, 6, 'B'); L.put(111, 5, '*')            # Paar D: auf die Insel (Stern 2)
    L.put(118, G-1, 'C')
    # 5) Schrankenkorridor mit Förderband nach vorn
    L.row(124, 160, G, '>'); L.box(124, 160, 2, 9, 'B')
    for x in (128, 134, 140, 146, 152, 158): L.put(x, 10, 'n')
    L.coins(126, 158, G-2, 3)
    # 6) Stachelgrube mit wenig Schwerkraft
    L.box(166, 190, G, H-1, '.'); L.row(166, 190, H-1, '^')
    for x in range(166, 191):
        for y in range(2, H-1):
            if L.g[y][x] == '.': L.put(x, y, 'l')
    for x0, x1, y in [(170, 171, 13), (177, 178, 10), (184, 185, 13)]: L.row(x0, x1, y, 'B')
    L.put(178, 4, '*')                                                                              # Stern 3 hoch über der Grube
    L.put(204, G-1, 'F')
    return enc("4-4  Teleport Maze", "nebel", L)

# ------------------------------------------------------------------
# 4-5  Gravity Lifts – Aufzüge zwischen schwebenden Stationen, Low-G-Bögen, Laserschranken
# ------------------------------------------------------------------
def l45():
    W, H, G = 200, 28, 25
    L = Lv(W, H); L.ground(0, 30, G); L.put(3, G-1, 'S')
    def lift(x, y0, y1):
        for y in range(y0, y1+1): L.put(x, y, 'h'); L.put(x+1, y, 'h')
    def lowg(x0, x1, y0, y1):
        for x in range(x0, x1+1):
            for y in range(y0, y1+1):
                if L.g[y][x] == '.': L.put(x, y, 'l')
    L.row(0, W-1, H-1, '^')
    # 1) erster Aufzug auf Station 1
    lift(22, 11, G-1); L.box(26, 44, 14, 15, 'B'); L.coins(28, 42, 12, 2); L.put(36, 13, 'j')
    # 2) Low-G-Bogen über die Leere zu Station 2
    lowg(45, 70, 2, H-2); L.box(72, 86, 12, 13, 'B'); L.row(56, 58, 9, 'B'); L.put(57, 4, '*')   # Stern 1 im Low-G-Bogen
    L.put(78, 11, 'C')
    # 3) Aufzug neben Laserschranke hoch zu Station 3
    lift(88, 3, 13); L.put(84, 3, 'n'); L.box(92, 108, 5, 6, 'B'); L.put(100, 4, 'u'); L.coins(94, 106, 3, 2)
    # 4) Sturz mit Low-G auf Förderband-Station 4
    lowg(109, 126, 2, H-2); L.row(118, 136, 18, '>'); L.row(118, 136, 19, 'B'); L.put(130, 7, 'n'); L.put(124, 17, '*')   # Stern 2 auf dem Band
    L.put(134, 17, 'C')
    # 5) Aufzugskette: drei kurze Aufzüge, dazwischen Plattformen
    lift(138, 8, 18); L.row(140, 146, 10, 'B'); lift(148, 2, 10); L.row(150, 158, 4, 'B'); L.put(156, 3, 's')
    L.row(160, 162, 8, 'B'); lift(164, 2, 14); L.put(167, 1, '*'); L.row(166, 168, 2, 'B')       # Stern 3 ganz oben
    # 6) Ziel-Station
    L.box(170, W-1, 14, 15, 'B'); L.put(190, 13, 'F')
    return enc("4-5  Gravity Lifts", "nebel", L)

if __name__ == "__main__":
    for lid, fn in [("1-5", l15), ("2-4", l24), ("2-5", l25), ("3-5", l35), ("4-4", l44), ("4-5", l45)]:
        o = fn(); o["id"] = lid; w = lid[0]
        p = f'/home/claude/pluto-repo/levels/welt{w}.json'; d = json.load(open(p))
        i = [k for k, x in enumerate(d) if x.get("id") == lid][0]
        for k in d[i]:
            if k not in o: o[k] = d[i][k]
        d[i] = o; json.dump(d, open(p, 'w'), ensure_ascii=False, indent=1)
        print(o["n"], o["w"], o["h"])
