"""Welt 7 · Ice Giant – Methanseen (t, schwimmen), Drehwind (w), Diamantregen (d)."""
import json, sys
sys.path.insert(0, '/home/claude/pluto')
from levels import Lv, enc

def zone(L, x0, x1, y0, y1, c):
    for x in range(x0, x1+1):
        for y in range(y0, y1+1):
            if L.g[y][x] == '.': L.put(x, y, c)
def lake(L, x0, x1, top, bottom):
    L.box(x0, x1, top, bottom, '.'); zone(L, x0, x1, top, bottom, 't'); L.row(x0, x1, bottom+1, '#')
def pit(L, x0, x1, G, H):
    L.box(x0, x1, G, H-1, '.'); L.row(x0, x1, H-1, '^')

def l71():
    W, H, G = 180, 22, 15
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S')
    lake(L, 14, 30, G, 19); L.coins(16, 28, 17, 3); L.put(22, 19, '*')                          # Stern 1 am Seegrund
    L.put(36, G-1, 'j')
    lake(L, 42, 70, G, 20); L.row(48, 64, 20, '^'); L.box(54, 56, G, 17, '#'); L.coins(44, 68, G+1, 4)
    L.put(76, G-1, 'C')
    lake(L, 82, 110, G, 20)
    L.box(92, 94, 9, 12, '#'); L.put(93, 8, 'o'); L.box(100, 110, 17, 18, '#'); L.put(104, 16, '*')   # Stern 2 in der Unterwasserhöhle
    L.box(100, 102, 13, 16, '#')
    L.put(116, G-1, 'C'); lake(L, 122, 150, G, 20); L.row(126, 146, 20, '^')
    for x in (128, 136, 144): L.box(x, x+1, 17, 19, '#')
    L.row(134, 138, 11, '-'); L.put(136, 9, '*')                                                    # Stern 3 über dem See (Schwimmsprung)
    L.put(170, G-1, 'F')
    return enc("7-1  Methane Shore", "eisriese", L)

def l72():
    W, H, G = 186, 20, 17
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S')
    for x in (14, 24, 34): L.put(x, 1, 'd')
    L.box(18, 19, G-3, G-1, '#'); L.box(28, 29, G-3, G-1, '#'); L.coins(12, 36, G-1, 3)
    L.box(37, 38, 15, 16, '#'); L.box(40, 52, 12, 13, '#'); L.put(46, 1, 'd'); L.put(46, 10, '*')                                # Stern 1: auf Diamanten hochklettern
    L.put(58, G-1, 'C'); pit(L, 64, 84, G, H)
    for x in (66, 72, 78): L.put(x, 1, 'd')
    for x0 in (64, 70, 76, 82): L.row(x0, x0+1, 14, '#')
    L.put(88, G-1, 's'); L.put(96, G-1, 's')
    L.box(100, 120, 0, 5, '#'); for_x = [104, 110, 116]
    for x in for_x: L.put(x, 6, 'd')
    L.box(122, 123, 15, 16, '#'); L.box(124, 132, 13, G-1, '#'); L.put(128, 12, 'C')
    L.put(140, 1, 'd'); L.put(150, 1, 'd'); L.row(142, 148, 12, '#'); L.put(145, 10, '*')            # Stern 2
    L.box(156, 160, 14, G-1, '#'); L.put(158, 1, 'd'); L.put(158, 8, '*')                         # Stern 3 über Diamanten
    L.put(176, G-1, 'F')
    return enc("7-2  Diamond Rain", "eisriese", L)

def l73():
    W, H, G = 196, 20, 17
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S')
    zone(L, 10, 40, 2, G-1, 'w'); L.box(18, 19, G-2, G-1, '#'); L.box(30, 31, G-2, G-1, '#'); L.coins(12, 38, G-2, 3)
    pit(L, 46, 70, G, H); zone(L, 44, 72, 2, H-2, 'w')
    for x0 in (48, 54, 60, 66): L.row(x0, x0+2, 13 - (x0 % 2), '#')
    L.put(57, 8, '*'); L.row(56, 58, 10, '-')                                                       # Stern 1
    L.put(76, G-1, 'C'); L.put(82, G-1, 'j')
    pit(L, 88, 117, G, H); zone(L, 86, 120, 2, H-2, 'w')
    for x0 in (90, 96, 102, 108, 114): L.row(x0, x0+1, 14, 'I')
    L.put(102, 8, '*'); L.row(100, 104, 10, '-')                                                   # Stern 2 auf dem Eisturm
    L.box(124, 132, 14, G-1, '#'); L.put(128, 13, 'C')
    pit(L, 134, 170, G, H); zone(L, 132, 172, 2, H-2, 'w')
    for x0, y in [(136, 14), (142, 11), (148, 14), (154, 11), (160, 14), (166, 11)]: L.row(x0, x0+2, y, 'O')
    L.put(151, 6, '*'); L.row(150, 152, 8, '#')                                                   # Stern 3
    L.put(186, G-1, 'F')
    return enc("7-3  Shifting Winds", "eisriese", L)

def l74():
    W, H = 170, 30
    L = Lv(W, H); G = 10; L.ground(0, 14, G); L.put(3, G-1, 'S')
    L.box(15, 155, 10, H-1, '#'); L.box(41, 143, 0, 9, '#')
    # Tauchgänge: Wasser in einem verzweigten Tunnel
    for x0, x1, y0, y1 in [(15, 40, 10, 16), (34, 40, 16, 24), (40, 80, 20, 26), (60, 66, 12, 20), (80, 86, 14, 26), (86, 120, 12, 18), (110, 116, 18, 26), (116, 150, 22, 27), (144, 150, 10, 22)]:
        L.box(x0, x1, y0, y1, '.'); zone(L, x0, x1, y0, y1, 't')
    for x, y in [(30, 13), (52, 23), (70, 22), (98, 15), (130, 24)]: L.put(x, y, 'u')
    L.row(44, 56, 26, '^'); L.row(120, 140, 27, '^')
    L.coins(18, 30, 12, 3); L.coins(44, 76, 22, 4); L.coins(90, 116, 14, 4)
    L.put(63, 15, '*'); L.put(83, 25, '*'); L.put(148, 24, '*')                                   # drei Sterne in Nischen
    L.put(100, 13, 'C')
    L.ground(151, W-1, G); L.put(162, G-1, 'F')
    return enc("7-4  Deep Dive", "eisriese", L)

def l75():
    W, H, G = 192, 20, 17
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S')
    pit(L, 12, 36, G, H); L.row(12, 36, G, 'O'); L.put(18, 1, 'd'); L.put(28, 1, 'd'); L.put(22, G-1, 's')
    L.box(40, 46, 14, G-1, '#'); L.put(43, 13, 'j'); L.box(48, 56, 10, 11, '#'); L.put(52, 1, 'd'); L.put(52, 8, '*')   # Stern 1
    L.put(62, G-1, 'C'); zone(L, 66, 96, 2, G-1, 'w')
    for x in (70, 80, 90): L.put(x, 1, 'd'); L.box(x+3, x+4, G-2, G-1, '#')
    L.put(76, G-1, 's'); L.put(86, G-1, 's')
    lake(L, 100, 124, G, H-2); L.put(108, 1, 'd'); L.put(116, 1, 'd'); L.put(112, 18, '*')           # Stern 2 am Seegrund
    L.put(130, G-1, 'C')
    pit(L, 136, 165, G, H); zone(L, 134, 168, 2, H-2, 'w')
    for x0 in (138, 144, 150, 156, 162): L.row(x0, x0+1, 14, 'O'); L.put(x0, 1, 'd')
    L.put(153, 9, '*'); L.row(152, 154, 11, '-')                                                   # Stern 3
    L.put(182, G-1, 'F')
    return enc("7-5  Crystal Spires", "eisriese", L)

def l76():
    W, H, G = 206, 22, 17
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S')
    lake(L, 12, 44, G, 20); zone(L, 12, 44, 3, G-1, 'w'); L.box(26, 28, 13, G-1, '#'); L.put(27, 11, '*')   # Stern 1
    L.put(50, G-1, 'C')
    pit(L, 56, 86, G, H)
    for x in (58, 66, 74, 82): L.put(x, 1, 'd')
    for x0 in (56, 62, 68, 74, 80, 86): L.row(x0, x0+1, 14, '#')
    L.put(92, G-1, 'j'); L.put(98, G-1, 's')
    lake(L, 104, 140, G, 20); zone(L, 104, 140, 3, G-1, 'w')
    L.box(118, 122, 18, 19, '#'); L.put(120, 17, '*'); L.put(112, 16, 'u'); L.put(130, 16, 'u')   # Stern 2 unter Wasser
    L.put(146, G-1, 'C')
    L.box(152, 180, 0, 4, '#'); L.put(158, 5, 'd'); L.put(166, 5, 'd'); L.put(174, 5, 'd'); L.row(164, 168, 13, '-'); L.put(166, 11, '*')   # Stern 3
    L.put(196, G-1, 'F')
    return enc("7-6  Neptune Storm", "eisriese", L)

def l7f():
    W, H, G = 214, 22, 17
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S'); L.box(8, 120, 0, 1, 'B')
    lake(L, 12, 40, G-2, 20); L.box(11, 11, G-2, G-1, 'B'); L.box(41, 41, G-2, G-1, 'B'); L.box(22, 24, 2, 9, 'B'); L.box(32, 34, 2, 8, 'B')
    L.put(28, 19, '*'); L.put(18, 15, 'u'); L.put(36, 15, 'u')                                    # Stern 1 am Grund
    L.put(46, G-1, 'C')
    for x in (52, 60, 68, 76): L.put(x, 2, 'd')
    L.box(56, 57, G-2, G-1, 'B'); L.box(72, 73, G-2, G-1, 'B'); L.box(62, 66, 12, 13, 'B'); L.put(64, 10, '*')   # Stern 2 per Diamanten
    zone(L, 82, 110, 2, G-1, 'w'); pit(L, 84, 108, G, H)
    for x0 in (86, 92, 98, 104): L.row(x0, x0+1, 14, 'B')
    L.put(116, G-1, 'C')
    ax = 140
    L.box(ax, ax, G-3, G-1, 'B'); L.box(ax+50, W-1, 0, G-1, 'B')
    lake(L, ax+8, ax+40, G, 20)
    L.box(ax+18, ax+19, G-1, G-1, '#'); L.box(ax+30, ax+31, G-1, G-1, '#')
    L.row(ax+22, ax+27, G-5, '-'); L.put(ax+24, G-8, '*')                                         # Stern 3 über dem See
    L.put(ax+24, G-1, 'Z'); L.put(ax+46, G-1, 'F')
    return enc("7-F  Diamond Keep", "diamantburg", L)

if __name__ == "__main__":
    out = []
    for f, i in [(l71, "7-1"), (l72, "7-2"), (l73, "7-3"), (l74, "7-4"), (l75, "7-5"), (l76, "7-6"), (l7f, "7-F")]:
        o = f(); o["id"] = i; out.append(o); print(o["n"], o["w"], o["h"])
    json.dump(out, open('/home/claude/pluto-repo/levels/welt7.json', 'w'), ensure_ascii=False, indent=1)
