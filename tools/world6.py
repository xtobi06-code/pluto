"""Welt 6 · Ring World – Ringkreisel (r), Mondfels-Trampoline (m), wenig Schwerkraft (l)."""
import json, sys
sys.path.insert(0, '/home/claude/pluto')
from levels import Lv, enc

def zone(L, x0, x1, y0, y1, c):
    for x in range(x0, x1+1):
        for y in range(y0, y1+1):
            if L.g[y][x] == '.': L.put(x, y, c)
def pit(L, x0, x1, G, H):
    L.box(x0, x1, G, H-1, '.'); L.row(x0, x1, H-1, '^')

# 6-1 Ring Gate – Einführung der Ringkreisel
def l61():
    W, H, G = 180, 18, 15
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S')
    pit(L, 14, 24, G, H); L.put(19, 11, 'r'); L.coins(16, 22, 6, 2)
    L.put(30, G-1, 'j')
    pit(L, 38, 52, G, H); L.put(42, 11, 'r'); L.put(49, 9, 'r'); L.put(49, 3, '*')                 # Stern 1 über dem zweiten Kreisel
    L.put(56, G-1, 'C')
    L.box(62, 70, 10, G-1, '#'); L.put(66, 9, 'j')
    pit(L, 71, 90, G, H); L.put(76, 9, 'r'); L.put(84, 12, 'r')
    L.box(91, 98, 12, G-1, '#'); L.put(95, 11, 'C')
    pit(L, 99, 124, G, H)
    for x, y in [(104, 10), (111, 7), (118, 10)]: L.put(x, y, 'r')
    L.put(111, 1, '*')                                                                               # Stern 2 ganz oben in der Mitte
    L.coins(102, 120, 13, 3)
    L.put(130, G-1, 's'); pit(L, 136, 150, G, H); L.put(143, 11, 'r'); L.row(152, 154, 9, '-'); L.put(153, 6, '*')   # Stern 3
    L.put(170, G-1, 'F')
    return enc("6-1  Ring Gate", "ringe", L)

# 6-2 Moon Bounce – Trampoline aus Mondfels
def l62():
    W, H, G = 188, 22, 19
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S')
    L.put(12, G, 'm'); L.box(15, 24, 14, G-1, '#'); L.coins(16, 23, 12, 2)
    pit(L, 26, 40, G, H); L.put(28, 16, 'm'); L.row(27, 29, 17, '#'); L.box(32, 44, 12, G-1, '#'); L.put(40, 11, 'j')
    L.put(46, G, 'm'); L.put(52, G, 'm'); L.box(56, 60, 14, G-1, '#'); L.put(58, 12, '*')                # Stern 1 auf hohem Felsen
    L.put(64, G-1, 'C')
    pit(L, 70, 100, G, H)
    for x, y in [(72, 16), (77, 13), (82, 16), (87, 13), (92, 16), (97, 13)]: L.row(x, x+1, y+1, '#'); L.put(x, y, 'm'); L.put(x+1, y, 'm')
    L.put(84, 4, '*'); L.row(83, 85, 6, '-')                                                        # Stern 2 über der Hüpfstrecke
    L.box(102, 110, 14, G-1, '#'); L.put(106, 13, 'C')
    L.box(112, 150, 0, 6, '#'); L.put(116, G, 'm'); L.put(124, G, 'm'); L.put(132, G, 'm'); L.put(140, G, 'm')   # niedrige Decke: kleine Sprünge
    L.put(120, G-1, 's'); L.put(136, G-1, 's')
    L.put(151, G-1, 'm'); L.box(152, 160, 13, G-1, '#'); L.put(156, 12, 'm'); L.row(155, 158, 5, '#'); L.put(157, 4, '*')   # Stern 3 per Trampolin
    L.put(178, G-1, 'F')
    return enc("6-2  Moon Bounce", "ringe", L)

# 6-3 Spoke Wheel – Ketten aus Ringkreiseln, Sterne in den Naben
def l63():
    W, H, G = 190, 24, 21
    L = Lv(W, H); L.put(3, G-1, 'S'); L.ground(0, 12, G); L.ground(176, W-1, G); L.row(13, 175, H-1, '^')
    xs = [(17, 17), (25, 14), (33, 17), (41, 13), (49, 9), (57, 13), (65, 17), (73, 13), (81, 9), (89, 5)]
    for x, y in xs: L.put(x, y, 'r')
    L.box(93, 104, 7, 8, '#'); L.put(98, 6, 'C'); L.put(49, 3, '*')                                 # Stern 1 über der Nabe
    xs2 = [(108, 9), (116, 13), (124, 17), (132, 13), (140, 9), (148, 13), (156, 17), (164, 17)]
    for x, y in xs2: L.put(x, y, 'r')
    L.put(89, 0, '*'); L.put(140, 3, '*')                                                            # Stern 2 und 3 hoch über Naben
    L.coins(120, 128, 10, 2); L.put(186, G-1, 'F')
    return enc("6-3  Spoke Wheel", "ringe", L)

# 6-4 Debris Lane – treibende Eisbrocken (bewegliche Plattformen), Eis, Hüpfer
def l64():
    W, H, G = 200, 20, 17
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S'); L.row(0, W-1, G, 'I')
    pit(L, 12, 40, G, H); L.put(14, 14, 'M'); L.put(24, 12, 'M'); L.put(33, 14, 'M'); L.put(26, 6, '*'); L.row(25, 27, 8, '-')   # Stern 1
    L.put(46, G-1, 'j'); L.put(52, G-1, 'j'); L.box(56, 62, 13, G-1, '#'); L.put(59, 12, 'C')
    pit(L, 64, 96, G, H); L.put(66, 13, 'V'); L.put(74, 10, 'M'); L.put(86, 13, 'V'); L.put(80, 4, 'u')
    L.box(98, 106, 12, G-1, '#'); L.row(98, 106, 12, 'I'); L.put(102, 11, 'j')
    pit(L, 108, 140, G, H)
    for x, y in [(110, 14), (118, 11), (126, 14), (134, 11)]: L.put(x, y, 'M')
    L.put(122, 4, '*'); L.row(121, 123, 6, '-')                                                     # Stern 2
    L.put(146, G-1, 'C'); L.put(152, 11, 'r'); pit(L, 150, 156, G, H)
    L.box(160, 168, 8, G-1, '#'); L.put(164, 6, '*')                                               # Stern 3 auf dem Turm nach dem Kreisel
    L.put(190, G-1, 'F')
    return enc("6-4  Debris Lane", "ringe", L)

# 6-5 Shepherd Moons – Räume mit wenig Schwerkraft, Trampoline schleudern sehr hoch
def l65():
    W, H, G = 196, 26, 23
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S')
    pit(L, 14, 60, G, H); zone(L, 14, 60, 2, H-2, 'l')
    for x0, x1, y in [(20, 22, 18), (30, 32, 14), (40, 42, 18), (50, 52, 13)]: L.row(x0, x1, y, '#')
    L.put(41, 17, 'm'); L.put(41, 4, '*')                                                            # Stern 1 per Trampolin im Low-G
    L.put(66, G-1, 'C'); L.put(72, G-1, 'j')
    L.put(78, G, 'm'); L.box(82, 94, 10, 11, '#'); L.put(88, 9, 's')
    pit(L, 96, 130, G, H); L.put(103, 17, 'r'); L.put(114, 12, 'r'); L.put(125, 17, 'r'); zone(L, 108, 120, 2, 10, 'l')
    L.put(114, 4, '*')                                                                               # Stern 2 über dem mittleren Kreisel
    L.box(132, 140, 16, G-1, '#'); L.put(136, 15, 'C')
    pit(L, 142, 176, G, H); zone(L, 142, 176, 2, H-2, 'l')
    for x, y in [(146, 20), (156, 16), (166, 20)]: L.row(x, x+1, y, '#'); L.put(x, y-1, 'm')
    L.row(160, 162, 5, '#'); L.put(161, 3, '*')                                                      # Stern 3 ganz oben
    L.put(186, G-1, 'F')
    return enc("6-5  Shepherd Moons", "ringe", L)

# 6-6 Cassini Gap – die große Lücke: Kreisel, Trampoline und Hüpfer im Wechsel, ohne Boden
def l66():
    W, H, G = 220, 22, 19
    L = Lv(W, H); L.put(3, G-1, 'S'); L.ground(0, 10, G); L.ground(206, W-1, G); L.row(11, 205, H-1, '^')
    L.row(12, 14, 17, '#'); L.put(13, 16, 'm'); L.put(20, 12, 'r'); L.row(26, 30, 13, '#'); L.put(28, 12, 'j')
    L.put(36, 13, 'r'); L.row(42, 44, 17, '#'); L.put(43, 16, 'm'); L.row(46, 56, 11, '#'); L.put(52, 10, 'C'); L.put(54, 5, '*')   # Stern 1
    L.put(62, 12, 'r'); L.put(70, 8, 'r'); L.row(76, 80, 12, 'I'); L.put(78, 11, 'j')
    L.put(86, 14, 'M'); L.put(98, 12, 'M'); L.row(108, 110, 15, '#'); L.put(109, 14, 'm'); L.put(109, 6, '*')   # Stern 2 per Trampolin
    L.row(114, 122, 10, '#'); L.put(118, 9, 'C')
    for x, y in [(128, 13), (136, 9), (144, 13), (152, 9)]: L.put(x, y, 'r')
    L.put(152, 2, '*'); L.row(158, 160, 15, '#'); L.put(159, 14, 'm'); L.row(166, 170, 8, '#'); L.put(168, 7, 's')   # Stern 3
    L.put(176, 12, 'M'); L.put(188, 10, 'M'); L.row(198, 205, 13, '#')
    L.put(212, G-1, 'F')
    return enc("6-6  Cassini Gap", "ringe", L)

# 6-F Ring Fortress – Schacht mit Kreiseln, Trampolin-Galerie, Arena mit dem Ring Warden
def l6f():
    W, H, G = 214, 22, 19
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S'); L.box(8, 120, 0, 1, 'B')
    pit(L, 12, 40, G, H); L.put(16, 15, 'r'); L.put(26, 11, 'r'); L.put(36, 15, 'r'); L.put(26, 3, '*')   # Stern 1 über dem Kreisel
    L.put(46, G-1, 's'); L.put(52, G-1, 'u')
    L.box(56, 58, 2, 14, 'B'); L.put(54, G, 'm')                                                     # Trampolin über die Mauer
    L.put(62, G-1, 'C')
    pit(L, 66, 100, G, H)
    for x, y in [(68, 16), (73, 13), (78, 16), (83, 13), (88, 16), (93, 13), (98, 16)]: L.row(x, x+1, y+1, 'B'); L.put(x, y, 'm'); L.put(x+1, y, 'm')
    L.row(80, 82, 6, '-'); L.put(81, 4, '*')                                                         # Stern 2
    L.box(102, 110, 14, G-1, 'B'); L.put(106, 13, 'C'); L.put(116, G-1, 'j')
    ax = 140
    L.box(ax, ax, G-3, G-1, 'B'); L.box(ax+50, W-1, 0, G-1, 'B')
    L.put(ax+12, G-7, 'r'); L.put(ax+38, G-7, 'r'); L.put(ax+25, G-9, '*'); L.row(ax+24, ax+26, G-7, '-')   # Stern 3 zwischen den Kreiseln
    L.put(ax+25, G-1, 'Z'); L.put(ax+47, G-1, 'F')
    return enc("6-F  Ring Fortress", "ringburg", L)

if __name__ == "__main__":
    out = []
    for f, i in [(l61, "6-1"), (l62, "6-2"), (l63, "6-3"), (l64, "6-4"), (l65, "6-5"), (l66, "6-6"), (l6f, "6-F")]:
        o = f(); o["id"] = i; out.append(o); print(o["n"], o["w"], o["h"])
    json.dump(out, open('/home/claude/pluto-repo/levels/welt6.json', 'w'), ensure_ascii=False, indent=1)
