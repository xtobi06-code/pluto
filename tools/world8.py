"""Welt 8 · Kuiper Belt (Finale) – Dunkelheit, Lichtkristalle (c), Schattenplattformen (y)."""
import json, sys
sys.path.insert(0, '/home/claude/pluto')
from levels import Lv, enc

def pit(L, x0, x1, G, H):
    L.box(x0, x1, G, H-1, '.'); L.row(x0, x1, H-1, '^')
def mplat(L, x, y, l, r):
    L.put(x, y, 'M'); L.put(l, y, '|'); L.put(r, y, '|')
def vplat(L, x, y, top, bot):
    L.put(x, y, 'V'); L.put(x, top, '|'); L.put(x, bot, '|')
def sh(L, x0, x1, y):
    L.row(x0, x1, y, 'y')

def l81():
    W, H, G = 176, 20, 16
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S'); L.put(8, G-1, 'c')
    L.coins(12, 24, G-1, 3); L.box(20, 21, G-2, G-1, '#'); L.put(28, G-1, 'j')
    pit(L, 32, 36, G, H); L.coins(32, 36, G-3, 2)
    L.box(42, 44, G-3, G-1, '#'); L.put(48, G-1, 'c'); pit(L, 52, 57, G, H)
    L.box(60, 62, 9, 10, '#'); L.put(61, 8, '*')                                    # Stern 1 im Dunkeln über der Kante
    L.box(58, 59, G-3, G-1, '#')
    L.put(66, G-1, 'C'); L.put(72, G-1, 's'); pit(L, 78, 83, G, H)
    L.put(88, G-1, 'c'); sh(L, 92, 96, G-3)                                         # erste Schattenplattformen über sicherem Boden
    L.coins(92, 96, G-4, 2); sh(L, 99, 101, G-6); L.put(100, G-8, '*')              # Stern 2 nur über Schattenstufen
    pit(L, 106, 112, G, H); L.put(118, G-1, 'u'); L.put(124, G-1, 'c')
    pit(L, 130, 135, G, H); L.box(140, 141, G-2, G-1, '#'); L.put(146, G-1, 'j')
    L.box(150, 160, 0, 8, '#'); L.put(155, G-1, '*')                                # Stern 3 in der dunklen Nische
    L.put(167, G-1, 'F')
    return enc("8-1  Dark Belt", "kuiper", L)

def l82():
    W, H, G = 186, 20, 16
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S')
    pit(L, 14, 26, G, H); L.put(12, G-1, 'c'); sh(L, 15, 16, G-1); sh(L, 19, 20, G-1); sh(L, 23, 24, G-1)
    L.coins(15, 24, G-3, 3)
    L.put(32, G-1, 'j'); pit(L, 38, 56, G, H); L.put(36, G-1, 'c'); sh(L, 39, 41, G-2); sh(L, 45, 47, G-2); sh(L, 51, 53, G-2)
    sh(L, 45, 47, G-6); L.put(46, G-8, '*')                                         # Stern 1 über der Brücke
    L.put(62, G-1, 'C'); L.put(68, G-1, 's')
    pit(L, 74, 98, G, H); L.put(72, G-1, 'c'); L.put(86, G-5, 'c'); L.box(85, 87, G-4, G-4, '#')
    sh(L, 75, 77, G-2); sh(L, 79, 81, G-3); sh(L, 90, 92, G-3); sh(L, 94, 96, G-2); L.put(86, G-7, 'o')
    L.box(104, 106, G-3, G-1, '#'); L.put(110, G-1, 'u'); L.put(116, G-1, 'c')
    pit(L, 120, 150, G, H); sh(L, 121, 122, G-1); sh(L, 125, 126, G-2); sh(L, 129, 130, G-3); L.put(135, G-5, 'c'); L.box(134, 136, G-4, G-4, '#')
    sh(L, 140, 141, G-3); sh(L, 144, 145, G-2); sh(L, 148, 149, G-1); L.put(135, G-9, '*'); sh(L, 134, 136, G-7)     # Stern 2
    L.put(156, G-1, 'C'); L.box(160, 170, 0, 9, '#'); L.put(165, G-1, '*'); L.put(162, G-1, 'j')                     # Stern 3
    L.put(178, G-1, 'F')
    return enc("8-2  Lantern Path", "kuiper", L)

def l83():
    W, H = 120, 32; G = 29
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S'); L.put(7, G-1, 'c')
    L.box(30, W-1, 0, G-1, '#')                                                     # Felswand rechts – es geht nach oben
    L.box(30, 34, 0, 0, '.')
    # Kletterschacht x 12..29
    sh(L, 14, 16, 26); sh(L, 20, 22, 23); sh(L, 26, 28, 20); L.put(27, 19, 'c')
    sh(L, 20, 22, 17); sh(L, 14, 16, 14); L.put(15, 13, 'c'); sh(L, 20, 22, 11); sh(L, 26, 28, 8); L.put(28, 7, 'C')
    L.box(0, 11, 0, G-4, '#')
    L.coins(14, 16, 25, 2); L.coins(20, 22, 16, 2); L.coins(26, 28, 7, 2)
    L.put(13, 18, '*')                                                              # Stern 1 links im Schacht
    # oben nach rechts über die Wand
    L.box(30, W-1, 0, 5, '.'); L.ground(30, 44, 6)
    for x in range(30, 45): L.put(x, 6, '#')
    pit(L, 45, 70, 6, 10); L.box(45, 70, 6, 9, '.'); L.row(45, 70, 9, '^')
    sh(L, 47, 48, 5); sh(L, 52, 53, 4); sh(L, 57, 58, 5); L.put(60, 3, 'c'); sh(L, 62, 63, 4); sh(L, 67, 68, 5)
    L.put(57, 1, '*')                                                               # Stern 2 hoch über dem Abgrund
    for x in range(71, W): L.put(x, 6, '#')
    L.box(71, W-1, 7, 9, '#')
    L.put(76, 5, 'u'); L.put(84, 5, 'c')
    L.box(90, 100, 0, 2, '#'); L.put(95, 5, '*'); L.put(92, 5, 'j')                 # Stern 3
    L.put(112, 5, 'F')
    return enc("8-3  Shadow Steps", "kuiper", L)

def l84():
    W, H, G = 196, 20, 16
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S'); L.put(8, G-1, 'c')
    pit(L, 14, 40, G, H); mplat(L, 16, G-2, 14, 28); mplat(L, 30, G-3, 28, 41); L.coins(18, 38, G-5, 4)
    L.put(46, G-1, 'u'); L.put(50, G-1, 'c')
    pit(L, 56, 84, G, H); vplat(L, 60, G-4, G-9, G); mplat(L, 70, G-2, 64, 77); sh(L, 78, 80, G-3); L.put(70, G-8, '*'); sh(L, 69, 71, G-6)    # Stern 1
    L.put(90, G-1, 'C'); L.put(96, G-1, 's'); L.put(102, G-1, 'c')
    pit(L, 108, 140, G, H); mplat(L, 110, G-3, 108, 120); vplat(L, 122, G-5, G-10, G); mplat(L, 132, G-3, 126, 141); L.put(124, G-1, '*')                   # Stern 2 tief über den Stacheln
    L.box(146, 148, G-3, G-1, '#'); L.put(152, G-1, 'c'); L.put(156, G-1, 'u')
    pit(L, 160, 180, G, H); sh(L, 162, 163, G-2); sh(L, 166, 167, G-4); sh(L, 170, 171, G-6); sh(L, 174, 175, G-4); sh(L, 178, 179, G-2)
    L.put(170, G-9, '*')                                                            # Stern 3
    L.put(188, G-1, 'F')
    return enc("8-4  Comet Drift", "kuiper", L)

def l85():
    W, H, G = 200, 20, 16
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S'); L.put(7, G-1, 'c')
    L.row(12, 34, G, 'I'); L.box(22, 23, G-2, G-1, '#'); L.put(30, G-1, 's'); L.put(36, G-1, 'c')
    pit(L, 40, 60, G, H); L.row(40, 60, G, 'O'); L.coins(42, 58, G-2, 4)
    L.put(64, G-1, 'm'); L.box(70, 80, 8, 9, '#'); L.put(75, 7, '*'); L.put(66, G-1, 'c')                   # Stern 1 via Trampolin
    L.put(86, G-1, 'C'); pit(L, 92, 118, G, H); L.put(90, G-1, 'c')
    for x0, y in [(94, G-2), (100, G-3), (106, G-2), (112, G-3)]: L.row(x0, x0+1, y, 'O')
    sh(L, 103, 104, G-7); L.put(103, G-9, '*')                                      # Stern 2
    L.put(124, G-1, 'm'); L.put(128, G-1, 'c'); L.box(130, 140, 0, 6, '#'); L.put(135, G-1, 'j')
    L.row(144, 170, G, 'I'); L.put(150, G-1, 's'); L.put(160, G-1, 's'); L.box(156, 157, G-2, G-1, '#')
    L.put(163, G-1, 'm'); L.box(169, 175, 8, 9, '#'); L.put(172, 7, '*')             # Stern 3
    L.put(172, G-1, 'c'); L.put(190, G-1, 'F')
    return enc("8-5  Frozen Echoes", "kuiper", L)

def l86():
    W, H, G = 214, 22, 17
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S'); L.put(8, G-1, 'c')
    pit(L, 14, 46, G, H)
    for i, x in enumerate(range(15, 46, 4)): sh(L, x, x+1, G-1-(i % 3))
    L.put(30, G-7, '*'); sh(L, 29, 31, G-5)                                         # Stern 1
    L.put(52, G-1, 'u'); L.put(56, G-1, 'c'); L.put(60, G-1, 'C')
    pit(L, 66, 100, G, H); L.put(82, G-6, 'c'); L.box(81, 83, G-5, G-5, '#')
    sh(L, 67, 68, G-2); sh(L, 71, 72, G-4); sh(L, 75, 76, G-5); sh(L, 88, 89, G-5); sh(L, 92, 93, G-4); sh(L, 96, 97, G-2)
    L.put(70, G-8, 'u'); L.put(94, G-8, 'u')
    L.put(106, G-1, 'j'); L.put(112, G-1, 'c'); L.put(118, G-1, 's')
    pit(L, 124, 160, G, H); mplat(L, 126, G-3, 124, 135); sh(L, 136, 137, G-3); vplat(L, 142, G-4, G-9, G); sh(L, 150, 151, G-3); sh(L, 154, 155, G-2)
    L.put(143, G-1, '*')                                                            # Stern 2 tief unten
    L.put(166, G-1, 'C'); L.put(170, G-1, 'c'); L.box(176, 190, 0, 10, '#'); L.put(183, G-1, '*'); L.put(180, G-1, 'u')   # Stern 3
    L.put(204, G-1, 'F')
    return enc("8-6  Last Light", "kuiper", L)

def l8f():
    W, H, G = 214, 22, 17
    L = Lv(W, H); L.ground(0, W-1, G); L.put(3, G-1, 'S'); L.box(10, 130, 0, 1, 'B'); L.put(8, G-1, 'c')
    pit(L, 16, 40, G, H)
    sh(L, 18, 19, G-2); sh(L, 23, 24, G-3); sh(L, 28, 29, G-2); sh(L, 33, 34, G-3); sh(L, 38, 39, G-2)
    sh(L, 26, 27, G-7); L.put(26, G-9, '*')                          # Stern 1
    L.put(46, G-1, 'c'); L.put(50, G-1, 's'); L.box(54, 55, G-3, G-1, 'B'); L.put(60, G-1, 'u')
    L.put(66, G-1, 'C'); pit(L, 72, 104, G, H); L.put(70, G-1, 'c')
    mplat(L, 74, G-2, 72, 83); sh(L, 84, 85, G-3); L.put(88, G-7, 'c'); L.box(87, 89, G-6, G-6, 'B'); sh(L, 92, 93, G-3); mplat(L, 96, G-2, 94, 105)
    L.put(88, G-10, '*'); sh(L, 87, 89, G-9)                                         # Stern 2
    L.put(110, G-1, 'j'); L.put(114, G-1, 'c'); L.box(118, 119, G-2, G-1, 'B'); L.put(124, G-1, 'C')
    ax = 140
    L.box(ax, ax, G-3, G-1, 'B'); L.box(ax+42, W-1, 0, G-1, 'B'); L.box(ax, ax+41, 0, 1, 'B')
    L.put(ax+5, G-1, 'c'); L.put(ax+36, G-1, 'c')
    sh(L, ax+15, ax+16, G-3); L.box(ax+19, ax+23, G-5, G-5, 'B'); L.put(ax+21, G-6, 'c'); sh(L, ax+26, ax+27, G-3)
    L.put(ax+21, G-11, '*'); sh(L, ax+20, ax+22, G-9)                                # Stern 3 über dem Mittelkristall
    L.put(ax+28, G-1, 'Z'); L.put(ax+39, G-1, 'F')
    return enc("8-F  Void Gate", "voidburg", L)

if __name__ == "__main__":
    out = []
    for f, i in [(l81, "8-1"), (l82, "8-2"), (l83, "8-3"), (l84, "8-4"), (l85, "8-5"), (l86, "8-6"), (l8f, "8-F")]:
        o = f(); o["id"] = i; out.append(o); print(o["n"], o["w"], o["h"])
    json.dump(out, open('/home/claude/pluto-repo/levels/welt8.json', 'w'), ensure_ascii=False, indent=1)
