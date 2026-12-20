"""Welt 5 · Gas Giant – Wolken, die sich auflösen (b), Sturmwirbel (x), Blitze (z), Wolkenquallen (q)."""
import json, sys
sys.path.insert(0, '/home/claude/pluto')
from levels import Lv, enc

def zone(L, x0, x1, y0, y1, c):
    for x in range(x0, x1+1):
        for y in range(y0, y1+1):
            if L.g[y][x] == '.': L.put(x, y, c)

# 5-1 Cloud Shore – Einführung: Wolken lösen sich auf, kommen wieder
def l51():
    W, H, G = 176, 18, 15
    L = Lv(W, H); L.put(3, G-1, 'S')
    for x0, x1 in [(0, 14), (30, 44), (66, 80), (100, 112), (134, 148), (160, W-1)]: L.ground(x0, x1, G)
    L.row(17, 27, G, 'b'); L.coins(18, 26, G-2, 2)                                 # erste Wolkenbrücke
    L.row(47, 52, 12, 'b'); L.row(56, 62, 10, 'b'); L.put(59, 6, '*'); L.row(58, 60, 8, 'b')   # Stern 1 auf hoher Wolke
    L.put(38, G-1, 'j'); L.put(72, 11, 'q')
    for i, x in enumerate(range(83, 98, 4)): L.row(x, x+1, 13 - (i % 2) * 2, 'b')
    L.put(106, G-1, 'C')
    L.row(114, 131, G, 'b'); L.put(120, 10, 'q'); L.put(126, 12, 'q'); L.coins(115, 130, G-2, 3)
    L.row(118, 120, 7, 'b'); L.put(119, 5, '*'); L.row(122, 124, 11, 'b')                                     # Stern 2 über der langen Wolke
    L.row(150, 152, 11, 'b'); L.row(154, 156, 8, 'b'); L.put(155, 6, '*')            # Stern 3
    L.put(168, G-1, 'F')
    return enc("5-1  Cloud Shore", "wolken", L)

# 5-2 Lightning Reach – Blitze im Takt, Schutz unter Wolkenbänken
def l52():
    W, H, G = 190, 18, 15
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S')
    for x in (14, 20, 26): L.put(x, 1, 'z')
    L.row(16, 18, G-3, '#'); L.row(22, 24, G-3, '#'); L.coins(12, 28, G-1, 2)
    L.box(34, 44, G, H-1, '.'); L.row(36, 42, G, 'b'); L.put(39, 1, 'z')
    L.box(50, 58, 9, 10, '#'); L.put(52, 1, 'z'); L.put(56, 1, 'z'); L.put(54, 8, 'q'); L.put(54, 6, '*'); L.row(46, 47, 12, '#')   # Stern 1 über dem Wolkenblock
    L.put(64, G-1, 'C')
    # Blitzallee: sechs Blitze nacheinander, drei Unterstände
    for x in range(70, 106, 6): L.put(x, 1, 'z')
    for x0 in (73, 85, 97): L.row(x0, x0+1, G-3, '#')
    L.put(80, G-1, 'j'); L.put(92, G-1, 's')
    L.put(110, G-1, 'C')
    # Wolkenleiter mit Blitzen dazwischen
    for i, (x0, y) in enumerate([(116, 12), (121, 9), (126, 6), (131, 9), (136, 12)]): L.row(x0, x0+2, y, 'b')
    L.put(124, 1, 'z'); L.put(134, 1, 'z'); L.put(127, 3, '*')                     # Stern 2 an der Spitze
    L.box(142, 160, G, H-1, '.'); L.row(142, 160, H-1, '^')
    for x0 in (144, 150, 156): L.row(x0, x0+1, 12, 'b')
    L.put(152, 1, 'z'); L.put(150, 8, '*'); L.row(149, 151, 10, 'b')               # Stern 3 über der Grube
    L.put(180, G-1, 'F')
    return enc("5-2  Lightning Reach", "wolken", L)

# 5-3 Updraft Highway – Sturmwirbel tragen von Insel zu Insel
def l53():
    W, H, G = 196, 26, 23
    L = Lv(W, H); L.put(3, G-1, 'S'); L.ground(0, 16, G)
    zone(L, 17, 18, 8, H-1, 'x'); L.box(20, 34, 10, 11, '#'); L.coins(22, 32, 8, 2)
    L.put(28, 9, 'j')
    zone(L, 36, 37, 4, 22, 'x'); L.row(30, 35, 22, '#'); L.box(39, 50, 5, 6, '#'); L.put(46, 4, 'q'); L.put(49, 2, '*')   # Stern 1 hoch oben
    L.row(52, 55, 9, 'b'); L.row(58, 61, 13, 'b'); L.box(63, 76, 16, 17, '#'); L.put(70, 15, 'C')
    zone(L, 77, 78, 6, 22, 'x'); L.box(80, 92, 8, 9, '#'); L.put(86, 7, 's')
    zone(L, 94, 95, 0, 22, 'x'); L.row(97, 99, 3, 'b'); L.put(98, 1, '*')            # Stern 2 über dem Wirbel
    L.box(97, 110, 12, 13, '#'); L.put(104, 11, 'q')
    for x0, y in [(113, 14), (118, 17), (123, 20)]: L.row(x0, x0+2, y, 'b')
    L.box(126, 140, 20, 21, '#'); L.put(133, 19, 'C')
    zone(L, 141, 142, 4, 25, 'x'); L.box(144, 156, 7, 8, '#'); L.put(150, 6, 'j')
    zone(L, 158, 159, 0, 25, 'x'); L.box(161, 166, 2, 3, '#'); L.put(164, 1, '*')    # Stern 3 ganz oben
    L.row(161, 166, 12, 'b'); L.box(170, W-1, 14, 15, '#'); L.put(186, 13, 'F')
    L.row(0, W-1, H-1, '^')
    return enc("5-3  Updraft Highway", "wolken", L)

# 5-4 Jelly Drift – schwebende Plattformen, Wolkenquallen, Blaster hilft
def l54():
    W, H, G = 200, 20, 17
    L = Lv(W, H); L.put(3, G-1, 'S'); L.ground(0, 14, G); L.row(0, W-1, H-1, '^')
    L.put(17, 15, 'M'); L.put(29, 13, 'M'); L.put(24, 8, 'q'); L.box(40, 52, 13, 14, '#'); L.coins(42, 50, 12, 2)
    L.put(46, 6, 'q'); L.put(47, 3, '*'); L.row(45, 49, 5, 'b')                       # Stern 1 bei der Qualle
    L.put(56, 12, 'V'); L.put(64, 9, 'M'); L.box(76, 88, 10, 11, '#'); L.put(82, 9, 'C')
    for x, y in [(70, 6), (84, 5), (92, 8)]: L.put(x, y, 'q')
    for x0 in (92, 98, 104, 110): L.row(x0, x0+2, 12, 'b')
    L.put(100, 8, 'q'); L.put(108, 7, 'q'); L.put(105, 4, '*'); L.row(104, 106, 6, 'b')  # Stern 2
    L.box(116, 128, 13, 14, '#'); L.put(122, 12, 'C')
    L.put(132, 12, 'M'); L.put(146, 9, 'V'); L.put(158, 12, 'M')
    for x, y in [(138, 7), (150, 5), (164, 8)]: L.put(x, y, 'q')
    L.put(152, 2, '*'); L.row(151, 153, 4, 'b')                                         # Stern 3 hoch über dem Lift
    L.box(172, W-1, 13, 14, '#'); L.put(190, 12, 'F')
    return enc("5-4  Jelly Drift", "wolken", L)

# 5-5 Storm Front – Sturmböen (Wind), Wolken und Blitze in einem langen Lauf gegen den Sturm
def l55():
    W, H, G = 204, 18, 15
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S')
    zone(L, 10, 50, 2, G-1, 'e')
    for x0 in (16, 26, 36, 46): L.box(x0, x0+1, G-2, G-1, '#')
    L.put(24, 1, 'z'); L.put(40, 1, 'z'); L.coins(12, 48, G-3, 4)
    L.box(54, 70, G, H-1, '.'); L.row(54, 70, H-1, '^'); L.row(54, 70, G, 'b'); zone(L, 52, 72, 2, G-1, 'a')
    L.row(60, 62, 8, 'b'); L.put(61, 6, '*'); L.row(56, 57, 11, 'b')                                            # Stern 1 mit Rückenwind
    L.put(76, G-1, 'C')
    zone(L, 80, 120, 2, G-1, 'e'); L.box(80, 120, 0, 1, '#')
    for x in (86, 98, 110): L.put(x, 2, 'z')
    for x0 in (90, 102, 114): L.box(x0, x0+1, G-2, G-1, '#')
    L.put(95, G-1, 'q'); L.put(106, 11, 'q')
    L.box(108, 112, 6, 7, '#'); L.put(110, 5, '*')                                      # Stern 2 auf dem Felsen im Sturm
    L.row(104, 106, 10, 'b')
    L.put(124, G-1, 'C')
    zone(L, 130, 170, 2, G-1, 'x') if False else None
    for x0, x1, c in [(130, 140, 'a'), (141, 151, 'e'), (152, 162, 'a'), (163, 173, 'e')]: zone(L, x0, x1, 4, G-1, c)
    L.box(130, 173, G, H-1, '.'); L.row(130, 173, H-1, '^')
    for x0 in (133, 139, 145, 151, 157, 163, 169): L.row(x0, x0+1, 13 - (x0 % 3), 'b')
    L.put(160, 4, '*'); L.row(159, 161, 6, '#'); L.row(155, 156, 9, 'b')                                         # Stern 3
    L.put(194, G-1, 'F')
    return enc("5-5  Storm Front", "wolken", L)

# 5-6 Eye Wall – senkrechter Aufstieg in der Sturmwand: Wirbel und Wolken
def l56():
    W, H = 90, 48
    L = Lv(W, H); G = 45; L.ground(0, W-1, G); L.put(4, G-1, 'S')
    L.box(0, 0, 0, H-1, '#'); L.box(W-1, W-1, 0, H-1, '#')
    zone(L, 12, 13, 30, G-1, 'x'); L.box(15, 30, 31, 32, '#'); L.put(22, 30, 'q')
    for x0, y in [(33, 28), (38, 25), (43, 22)]: L.row(x0, x0+2, y, 'b')
    L.box(46, 64, 21, 22, '#'); L.put(56, 20, 'C'); L.put(60, 20, 'j')
    zone(L, 66, 67, 8, 20, 'x'); L.box(69, 86, 9, 10, '#'); L.put(78, 8, 'q')
    L.put(86, 3, '*'); L.row(84, 87, 5, 'b')                                            # Stern 1 rechts oben
    for x0, y in [(60, 8), (54, 11), (48, 8), (42, 11)]: L.row(x0, x0+2, y, 'b')
    L.put(30, 8, 'z'); L.put(36, 8, 'z')
    L.box(18, 38, 12, 13, '#'); L.put(28, 11, 'C')
    zone(L, 14, 15, 2, 11, 'x'); L.box(2, 12, 3, 4, '#'); L.put(5, 2, '*')               # Stern 2 links oben
    L.row(20, 26, 3, 'b'); L.row(30, 36, 3, 'b')
    L.put(48, 25, '*'); L.row(47, 49, 27, '#')                                          # Stern 3 unter dem Mittelband
    L.box(40, 56, 1, 2, '#'); L.put(50, 0, 'F')
    return enc("5-6  Eye Wall", "wolken", L)

# 5-F Storm Citadel – Blitzgang, Wirbelschacht, Wolkenbrücken; Arena mit Storm Eye
def l5f():
    W, H, G = 216, 20, 17
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S'); L.box(8, 120, 0, 1, 'B')
    for x in range(14, 50, 5): L.put(x, 2, 'z')
    for x0 in (16, 26, 36, 46): L.row(x0, x0+1, G-3, 'B')
    L.put(22, G-1, 's'); L.put(41, G-1, 'q')
    L.box(54, 76, G, H-1, '.'); L.row(54, 76, H-1, '^'); zone(L, 55, 56, 2, H-2, 'x'); zone(L, 74, 75, 2, H-2, 'x')
    L.box(57, 73, 5, 6, 'B'); L.put(65, 4, '*'); L.put(62, 4, 'q')                     # Stern 1 oben auf der Brücke
    L.row(58, 72, 12, 'b')
    L.put(80, G-1, 'C')
    L.box(86, 112, G, H-1, '.'); L.row(86, 112, H-1, '^')
    for x0 in (88, 93, 98, 103, 108): L.row(x0, x0+2, 14 - (x0 % 2) * 2, 'b')
    for x in (95, 105): L.put(x, 2, 'z')
    L.put(100, 6, '*'); L.row(99, 101, 8, 'B')                                         # Stern 2
    L.put(118, G-1, 'C')
    ax = 140
    L.box(ax, ax, G-3, G-1, 'B'); L.box(ax+52, W-1, 0, G-1, 'B')
    for x0 in (ax+10, ax+24, ax+38): L.box(x0, x0+1, G-2, G-1, '#')                  # Windschutz bei Böen
    for x0, x1, y in [(ax+5, ax+7, G-4), (ax+16, ax+19, G-6), (ax+30, ax+33, G-6), (ax+43, ax+45, G-4)]: L.row(x0, x1, y, '-')
    L.put(ax+25, G-9, '*'); L.row(ax+24, ax+26, G-7, '-')                              # Stern 3
    L.put(ax+26, G-1, 'Z'); L.put(ax+49, G-1, 'F')
    return enc("5-F  Storm Citadel", "sturmburg", L)

if __name__ == "__main__":
    out = []
    for f, i in [(l51, "5-1"), (l52, "5-2"), (l53, "5-3"), (l54, "5-4"), (l55, "5-5"), (l56, "5-6"), (l5f, "5-F")]:
        o = f(); o["id"] = i; out.append(o); print(o["n"], o["w"], o["h"])
    json.dump(out, open('/home/claude/pluto-repo/levels/welt5.json', 'w'), ensure_ascii=False, indent=1)
