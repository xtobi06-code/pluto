"""Welt 11 · Coral Deep. Jedes Level hat einen eigenen Einfall:
1 Ebbe und Flut · 2 treibende Blasen · 3 Turm aus Sprungschwämmen · 4 Tauchgang durch eine Höhle · 5 Strömungen im Wasser · 6 Nacht: Flut, Blasen, Sog · F Palast mit Fluthalle und Strömungsgang
Zeichen: æ Flutbereich, t Wasser, ð/þ/ø Strömung rechts/links/hoch, ñ/ç treibende Blasen rechts/links. feinschliff.py und muenzen.json gelten für diese Welt nicht mehr."""
import json, os
from bau import B as _B, R
from feinschliff import dec, enc
class B(_B):
    def __init__(s, W, H): super().__init__(W, H, H); s.box(0, W-1, 0, H-1, '.')
    def land(s, *p):
        for a, b, y in p: s.box(a, b, y, s.H-1, '#')
    def leer(s, a, b, y0, y1, c='.'): s.box(a, b, y0, y1, c)
    def flut(s, a, b, top, tief, grund): s.box(a, b, top, tief-1, 'æ'); s.box(a, b, tief, grund-1, 't')
    def m(s, x, y, t):
        for k, c in enumerate(t): s.put(x+k, y, c)
    def ziel(s, x, y): s.put(x, y, 'F')
def l1():
    L = B(190, 22); L.land((0, 9, 14), (10, 15, 13), (16, 37, 14), (38, 58, 10), (59, 92, 11), (93, 118, 11), (119, 150, 11), (151, 164, 10), (165, 189, 12))
    L.put(3, 13, 'S'); L.coins(5, 8, 13); L.put(12, 12, 'g'); L.coins(17, 19, 11)
    L.leer(20, 37, 12, 13); L.flut(20, 37, 14, 18, 20); L.box(15, 19, 17, 18, 't'); L.star(15, 18); L.box(25, 27, 17, 19, '#'); L.box(33, 34, 16, 19, '#'); L.coins(28, 32, 19); L.coins(33, 34, 12)
    L.put(43, 9, 'g'); L.box(46, 49, 9, 9, '#'); L.coins(46, 49, 7); L.put(52, 9, 'C'); L.put(56, 9, '¤')
    L.leer(59, 92, 11, 11); L.flut(59, 92, 12, 17, 20); L.box(64, 66, 14, 19, '#'); L.box(72, 75, 11, 19, '#'); L.put(74, 10, '¤'); L.isl(68, 69, 7, 1); L.isl(77, 79, 5, 1); L.star(78, 4); L.box(82, 83, 15, 19, '#'); L.coins(84, 90, 19); L.coins(67, 71, 19, 2); L.put(65, 13, 'o')
    L.box(101, 107, 9, 10, '#'); L.box(103, 105, 8, 8, '#'); L.put(98, 10, 'j'); L.coins(103, 105, 6); L.put(111, 10, 's'); L.put(115, 10, 'C')
    L.leer(119, 150, 11, 11); L.flut(119, 150, 12, 17, 20); L.box(133, 135, 5, 14, '#'); L.box(125, 127, 15, 19, '#'); L.put(126, 14, '¤'); L.coins(131, 137, 18); L.isl(139, 141, 7, 1); L.star(140, 6); L.box(144, 145, 16, 19, '#'); L.put(147, 19, 'o'); L.put(148, 19, 'o')
    L.put(156, 9, '¤'); L.put(161, 9, 's'); L.coins(166, 172, 10, 2); L.put(173, 11, 'g'); L.ziel(182, 11); return "Tide Pools", L
def l2():
    L = B(206, 22); L.land((0, 5, 16), (6, 14, 15), (38, 45, 15), (46, 51, 13), (52, 57, 15), (94, 112, 9), (113, 118, 12), (119, 131, 15), (172, 178, 14), (179, 185, 12), (186, 205, 14)); L.row(15, 171, 21, '^')
    for a, b in ((38, 57), (94, 131)): L.put(a, 21, '#'), L.row(a, b, 21, '#')
    L.put(3, 15, 'S'); L.coins(6, 9, 13); L.put(10, 14, 'g'); L.put(14, 14, 'ñ'); L.coins(19, 24, 10, 2); L.coins(30, 35, 10, 2); L.star(27, 7); L.isl(25, 28, 17)
    L.put(42, 14, 's'); L.coins(47, 50, 11); L.put(49, 12, '¤'); L.put(54, 14, 'C'); L.put(57, 14, 'ñ')
    L.box(66, 67, 0, 7, '#'); L.row(66, 67, 8, 'v'); L.isl(69, 72, 17); L.star(72, 16); L.put(69, 16, 'ò'); L.box(77, 79, 8, 13, '#'); L.put(79, 7, 'ñ'); L.coins(61, 65, 11, 2); L.coins(70, 74, 9, 2); L.put(86, 4, '¤'); L.coins(83, 91, 2, 2)
    L.put(98, 8, 'g'); L.put(104, 8, '¤'); L.coins(100, 103, 6); L.put(109, 5, 'u'); L.coins(114, 117, 10); L.put(122, 14, 'C'); L.put(127, 14, 's'); L.put(131, 14, 'ñ')
    L.isl(146, 149, 14); L.box(151, 153, 9, 15, '#'); L.put(149, 13, 'ç'); L.isl(134, 137, 6, 1); L.star(134, 5); L.coins(139, 145, 8, 2); L.coins(135, 137, 5); L.put(153, 8, 'ñ'); L.put(162, 6, '¤'); L.coins(156, 168, 3, 3); L.coins(135, 143, 12, 2)
    L.put(175, 13, 's'); L.put(182, 11, '¤'); L.coins(180, 184, 9); L.put(191, 13, 'g'); L.ziel(199, 13); return "Bubble Current", L
def l3():
    L = B(64, 50); L.land((0, 63, 47)); L.box(0, 1, 0, 46, '#'); L.box(62, 63, 0, 46, '#')
    L.put(4, 46, 'S'); L.coins(8, 11, 46); L.put(15, 46, 'g'); L.box(20, 24, 45, 46, '#'); L.put(22, 44, '¤'); L.put(33, 46, 's'); L.coins(37, 42, 46); L.put(50, 46, 'm'); L.put(50, 41, 'o'); L.put(50, 43, 'o')
    L.isl(14, 46, 39); L.put(38, 38, 'j'); L.coins(29, 34, 38); L.row(24, 25, 38, '^'); L.put(17, 38, 's'); L.isl(6, 9, 40); L.put(7, 39, 'm'); L.isl(2, 3, 32, 1); L.star(2, 31); L.put(7, 34, 'o'); L.put(7, 36, 'o')
    L.isl(13, 28, 32); L.put(16, 31, 'C'); L.put(24, 31, '¤'); L.isl(34, 36, 32, 1); L.put(35, 31, 'm'); L.isl(41, 43, 27, 1); L.isl(47, 60, 30); L.put(52, 29, 'g'); L.coins(48, 51, 28); L.put(59, 29, 'm'); L.put(35, 26, 'o'); L.put(35, 28, 'o'); L.isl(36, 38, 23, 1); L.star(37, 22)
    L.isl(49, 55, 22); L.put(51, 21, '¤'); L.isl(41, 43, 19, 1); L.put(42, 18, 'm'); L.put(42, 13, 'o'); L.put(42, 15, 'o'); L.isl(46, 58, 11); L.put(50, 10, 'C'); L.put(56, 10, 's'); L.isl(60, 61, 7, 1); L.star(61, 6); L.coins(53, 54, 9)
    L.isl(33, 38, 11); L.put(35, 8, 'u'); L.isl(26, 28, 13, 1); L.put(27, 12, 'm'); L.isl(6, 22, 5); L.put(17, 4, '¤'); L.coins(19, 21, 3); L.ziel(10, 4); return "Sponge Spire", L
def l4():
    L = B(152, 44); L.land((0, 151, 10)); L.box(23, 115, 0, 9, '#'); W = lambda a, b, c, d: L.box(a, b, c, d, 't')
    L.put(3, 9, 'S'); L.coins(6, 9, 8); L.put(11, 9, 'g')
    W(15, 22, 10, 36); L.isl(15, 18, 16); L.isl(20, 22, 22); L.coins(16, 16, 14); L.put(21, 20, 'o'); L.put(16, 21, 'o'); L.put(17, 25, '¤'); L.put(21, 27, 'o'); L.put(18, 30, 'o')
    W(15, 47, 29, 37); W(7, 14, 33, 35); L.star(7, 35); L.coins(9, 12, 35); L.box(27, 28, 29, 33, '#'); L.box(35, 36, 33, 37, '#'); L.box(43, 44, 29, 34, '#'); L.put(32, 32, '¤'); L.coins(29, 34, 36); L.coins(37, 42, 30); L.put(40, 35, '¤'); L.row(37, 42, 37, '^')
    W(48, 58, 34, 37); L.coins(50, 56, 36, 2)
    W(59, 84, 20, 39); L.box(62, 82, 13, 19, '.'); L.box(59, 61, 13, 19, '#'); L.isl(68, 73, 19, 3); L.put(70, 18, 'C'); L.isl(80, 82, 16, 1); L.star(82, 15); L.isl(62, 65, 27); L.isl(76, 79, 31); L.put(72, 26, '¤'); L.put(64, 33, '¤'); L.coins(62, 65, 26); L.coins(67, 74, 38); L.isl(70, 72, 34, 6); L.put(78, 24, 'o'); L.put(79, 23, 'o'); L.put(80, 22, 'o')
    W(85, 97, 29, 33); L.row(93, 95, 28, 'v'); L.coins(87, 91, 30); L.coins(93, 96, 32); L.put(89, 32, '¤')
    W(98, 122, 22, 40); L.box(104, 105, 22, 35, '#'); L.box(112, 113, 27, 40, '#'); L.put(101, 26, '¤'); L.put(109, 31, '¤'); L.put(118, 35, '¤'); L.star(121, 40); L.coins(99, 103, 40); L.coins(107, 110, 24); L.coins(115, 120, 40); L.isl(120, 122, 30)
    W(116, 122, 10, 21); L.isl(116, 118, 17); L.coins(120, 120, 14); L.put(120, 18, 'o')
    L.put(126, 9, 'C'); L.box(130, 135, 8, 9, '#'); L.put(133, 7, 'g'); L.coins(130, 135, 6); L.put(140, 9, 's'); L.ziel(146, 9); return "Blue Hollow", L
def l5():
    L = B(194, 24); L.land((0, 12, 14), (13, 44, 14), (45, 60, 13), (61, 100, 13), (101, 118, 13), (119, 133, 13), (134, 153, 4), (154, 162, 13), (163, 178, 13), (179, 193, 11)); W = lambda a, b, c, d, z='t': L.box(a, b, c, d, z)
    L.put(3, 13, 'S'); L.coins(5, 8, 13); L.put(10, 13, 'g')
    W(13, 44, 14, 21); W(17, 41, 16, 18, 'ð'); L.box(25, 27, 17, 21, '#'); L.box(34, 36, 14, 16, '#'); L.star(23, 21); L.coins(28, 33, 17); L.coins(37, 41, 18); L.coins(28, 32, 21); L.put(31, 20, '¤')
    L.box(49, 52, 11, 12, '#'); L.coins(49, 52, 9); L.put(55, 12, 'C'); L.put(58, 12, 's')
    L.box(66, 95, 0, 12, '#'); W(61, 100, 13, 21); W(65, 96, 13, 15, 'ð'); W(65, 96, 18, 20, 'þ'); L.box(68, 93, 16, 17, '#'); L.box(80, 81, 16, 21, '#'); L.leer(80, 81, 18, 20, 'þ'); L.row(74, 76, 15, '^'); L.row(86, 88, 13, 'v'); L.star(69, 21); L.coins(70, 78, 14, 2); L.coins(82, 85, 15); L.coins(83, 91, 19, 2); L.put(76, 20, '¤')
    L.put(106, 12, 'j'); L.box(109, 111, 11, 12, '#'); L.put(110, 9, 'o'); L.put(115, 12, 'C')
    W(119, 133, 13, 21); L.box(124, 126, 17, 21, '#'); W(134, 138, 18, 21); W(139, 141, 4, 21); W(139, 141, 5, 20, 'ø'); W(142, 147, 11, 13); L.star(147, 12); L.coins(143, 145, 13); L.coins(128, 137, 20, 2); L.put(130, 16, '¤'); L.coins(140, 140, 8); L.put(140, 15, 'o'); L.coins(139, 141, 1)
    L.put(146, 3, '¤'); L.put(150, 3, 's'); L.box(154, 156, 8, 12, '#'); L.put(159, 12, 'g')
    W(163, 178, 13, 21); W(164, 176, 14, 16, 'þ'); W(164, 176, 19, 20, 'ð'); L.box(167, 173, 17, 18, '#'); L.coins(166, 174, 20, 2)
    L.put(183, 10, '¤'); L.ziel(188, 10); return "Riptide", L
def l6():
    L = B(220, 26); L.land((0, 12, 15), (13, 40, 12), (41, 58, 12), (89, 104, 13), (105, 150, 13), (151, 168, 9), (169, 199, 9), (200, 219, 7)); L.row(59, 88, 25, '^'); W = lambda a, b, c, d, z='t': L.box(a, b, c, d, z)
    L.put(3, 14, 'S'); L.coins(6, 9, 14); L.put(10, 14, '¤')
    L.leer(13, 40, 0, 14); L.flut(13, 40, 15, 21, 24); L.box(18, 20, 19, 23, '#'); L.box(27, 30, 17, 23, '#'); L.box(36, 37, 20, 23, '#'); L.put(28, 16, 'j'); W(41, 46, 21, 23); L.star(46, 23); L.coins(31, 35, 23); L.coins(21, 26, 23, 2); L.coins(27, 30, 12)
    L.put(46, 11, 'g'); L.put(52, 11, 'C'); L.put(58, 11, 'ñ')
    L.box(70, 72, 11, 13, '#'); L.isl(65, 67, 4, 1); L.star(66, 3); L.isl(81, 84, 10); L.put(77, 6, '¤'); L.coins(62, 68, 7, 2); L.coins(81, 84, 8); L.isl(75, 76, 17, 1); L.put(75, 16, 'ò')
    L.put(94, 12, 'g'); L.put(99, 12, 's'); L.coins(95, 98, 10)
    L.box(105, 150, 0, 24, '#'); L.leer(105, 150, 8, 12); L.flut(107, 150, 12, 20, 23); L.leer(105, 106, 8, 12); L.box(112, 114, 17, 22, '#'); L.box(118, 119, 8, 13, '#'); L.box(122, 125, 13, 22, '#'); L.put(124, 12, '¤'); L.box(130, 131, 8, 14, '#'); L.box(136, 138, 18, 22, '#'); L.box(143, 145, 15, 22, '#'); L.coins(115, 121, 22, 2); L.coins(126, 135, 22, 2); L.coins(122, 125, 9); W(151, 157, 20, 22); L.star(157, 22); L.coins(152, 154, 22); L.put(144, 14, 'o')
    L.put(155, 8, 'C'); L.put(160, 8, '¤'); L.put(165, 8, 's')
    W(169, 199, 9, 22); L.box(176, 199, 0, 8, '#'); W(173, 194, 14, 16, 'ð'); L.box(180, 182, 9, 14, '#'); L.box(187, 189, 15, 22, '#'); L.coins(172, 179, 15, 2); L.coins(183, 192, 12, 2); L.put(178, 20, '¤'); L.coins(174, 185, 22, 3); W(196, 199, 1, 8); W(196, 199, 5, 21, 'ø'); L.leer(196, 199, 0, 6); L.box(200, 201, 0, 0, '.')
    L.put(207, 6, 'j'); L.coins(203, 206, 5); L.ziel(213, 6); return "Moonlit Deep", L
def lf(alt):
    A = dec(alt['d']); W0, H = alt['w'], alt['h']; L = B(W0, H); G = 18; X = 132
    L.land((0, 6, 18), (7, 9, 16), (10, 43, 14), (44, 60, 11), (61, 65, 11), (66, 102, 11), (103, 112, 13), (113, 118, 15), (119, X-1, 18)); L.box(8, 131, 0, 1, 'B')
    L.put(3, 17, 'S'); L.put(12, 13, 's')
    L.flut(14, 43, 14, 19, 21); L.leer(14, 43, 2, 13); L.box(20, 21, 17, 20, 'B'); L.box(29, 32, 16, 20, 'B'); L.box(38, 39, 18, 20, 'B'); L.put(30, 15, '¤'); L.isl(24, 26, 10, 1); L.star(25, 9); L.coins(22, 28, 20); L.coins(33, 37, 20)
    L.put(48, 10, 's'); L.put(52, 10, 'C'); L.put(57, 10, 'm'); L.box(60, 61, 4, 10, 'B'); L.put(57, 5, 'o'); L.put(57, 7, 'o')
    L.box(62, 65, 11, 20, 't'); L.box(66, 98, 2, 12, 'B'); L.box(66, 98, 13, 20, 't'); L.box(67, 97, 13, 20, 'ð'); L.box(99, 102, 11, 20, 't')
    L.box(72, 73, 13, 16, 'B'); L.box(80, 81, 17, 20, 'B'); L.box(88, 89, 13, 16, 'B'); L.put(80, 16, '^'); L.put(81, 16, '^'); L.put(88, 17, 'v'); L.put(89, 17, 'v'); L.star(79, 20); L.coins(74, 78, 19); L.coins(82, 87, 14); L.coins(90, 96, 18, 2); L.put(94, 15, '¤')
    L.put(106, 12, 'C'); L.isl(108, 110, 9, 1); L.isl(113, 115, 6, 1); L.star(114, 5); L.put(110, 12, 'j'); L.coins(114, 117, 13); L.put(124, 17, '¤')
    for y in range(H):
        for x in range(X, W0): L.put(x, y, A[y*W0+x])
    return "Abyss Palace", L
if __name__ == "__main__":
    P = f'{R}/levels/welt11.json'; alt = json.load(open(P)); out = []
    for i, f in enumerate([l1, l2, l3, l4, l5, l6, lf]):
        a = alt[i]; n, L = f(a) if i == 6 else f(); s = "".join(L.rows()); assert s.count('*') == 3, (a['id'], s.count('*')); assert s.count('S') == s.count('F') == 1, a['id']
        o = dict(a); o.update(n=f"{a['id']}  {n}", w=L.W, h=L.H, d=enc(s)); out.append(o)
    json.dump(out, open(P, 'w'), ensure_ascii=False, indent=1)
