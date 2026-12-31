"""Welt 24 · Sugar Summit: Wackelpudding (ŋ steht, ơ treibt), drei Hüpfer hintereinander 3,4 · 5,8 · 8,6 Felder hoch; Gummibär (ǧ)."""
from bau import B, save
def jel(L, *pts):
    for x, y in pts: L.put(x, y, 'ŋ')
def drf(L, *pts):
    for x, y in pts: L.put(x, y, 'ơ')
def l1():
    # Der erste Pudding: einmal hüpfen reicht nicht für die Wand, zweimal schon
    L = B(204, 27, 21); G = 21
    L.on(11, 'g'); jel(L, (20, G-1)); L.box(24, 31, G-5, G-1, '#'); L.star(20, G-9); L.put(28, G-6, 's'); L.on(40, 'ǧ'); L.on(50, 'C')
    L.pit(57, 74); L.isl(60, 62, G, 1); jel(L, (61, G-1)); L.isl(68, 71, G-3, 1); L.box(75, 82, G-2, G-1, '#'); L.star(66, G-9); L.on(90, 'j'); L.on(99, 'C')
    jel(L, (108, G-1)); L.box(112, 116, G-7, G-1, '#'); L.box(117, 121, G-4, G-1, '#'); L.put(119, G-5, 'ǧ'); jel(L, (127, G-1), (133, G-1)); L.star(130, G-10); L.isl(138, 143, G-7, 2); L.put(141, G-8, 'g')
    L.on(151, 'C'); L.pit(159, 180); L.isl(162, 164, G-1, 1); jel(L, (163, G-2)); L.isl(171, 173, G-4, 1); jel(L, (172, G-5)); L.isl(178, 184, G-9, 3); L.on(192, 'h'); L.on(200, 'F'); return "First Wobble", L
def l2():
    # Puddings treiben auf fliegenden Untertassen
    L = B(222, 26, 19); G = 19
    L.on(10, 's'); L.pit(18, 52); drf(L, (24, G), (34, G)); L.isl(41, 43, G-4, 1); L.star(34, G-7); drf(L, (48, G)); L.on(59, 'ǧ'); L.on(68, 'C')
    L.pit(75, 118); drf(L, (81, G)); L.isl(88, 90, G-6, 1); L.put(89, G-7, 'g'); drf(L, (97, G-2)); L.box(103, 105, G-9, G-6, '#'); drf(L, (110, G)); L.star(104, G-12); L.isl(116, 121, G-2, 2); L.on(130, 'C')
    L.box(138, 140, G-3, G-1, '#'); L.pit(141, 190); drf(L, (147, G)); jel(L, (156, G-1)); L.isl(155, 157, G, 1); L.isl(163, 168, G-6, 1); L.put(165, G-7, 'ǧ'); drf(L, (175, G)); drf(L, (184, G)); L.star(180, G-10); L.on(196, 'j'); L.on(203, 'C'); L.on(217, 'F'); return "Flying Saucers", L
def l3():
    # Tortenturm: von Schicht zu Schicht hinauf, jede Etage anders
    W, H = 44, 66; L = B(W, H, 61); G = 61
    L.box(0, 1, 5, G-1, '#'); L.box(W-2, W-1, 5, G-1, '#'); L.on(12, 'g'); jel(L, (22, G-1)); L.isl(26, 41, G-7, 2); L.put(34, G-8, 'ǧ'); jel(L, (39, G-8)); L.star(40, G-16)
    L.isl(20, 33, G-14, 2); L.put(30, G-15, 'C'); L.put(25, G-15, 's'); L.isl(12, 15, G-16, 1); jel(L, (13, G-17)); L.isl(2, 8, G-23, 2); L.put(4, G-24, 'j'); L.star(5, G-18)
    L.isl(14, 27, G-26, 2); L.put(19, G-27, 'C'); drf(L, (34, G-26)); L.isl(38, 41, G-33, 1); L.isl(24, 31, G-34, 2); L.put(27, G-35, 'ǧ'); jel(L, (18, G-31)); L.isl(17, 19, G-30, 1); L.isl(2, 11, G-38, 2); L.put(8, G-39, 'C'); L.put(5, G-39, 'g'); L.star(19, G-50)
    L.isl(16, 18, G-40, 1); jel(L, (17, G-41)); L.isl(24, 41, G-48, 2); L.put(37, G-49, 'F'); return "Layer Tower", L
def l4():
    # Zu hoch ist auch falsch: unter der Zuckerdecke darf man nur zwei Hüpfer machen und muss dann den Boden berühren
    L = B(230, 28, 22); G = 22
    L.on(10, 'ǧ'); L.box(20, 58, 0, G-9, '#'); L.row(21, 57, G-8, 'v'); L.pit(23, 55); L.isl(25, 27, G, 1); jel(L, (26, G-1)); L.isl(32, 34, G-1, 1); L.isl(38, 40, G, 1); jel(L, (39, G-1)); L.isl(45, 47, G-2, 1); L.star(46, G-5); L.isl(51, 53, G, 1); jel(L, (52, G-1)); L.on(64, 's'); L.on(73, 'C')
    jel(L, (82, G-1), (87, G-1)); L.box(91, 94, G-9, G-1, '#'); L.star(87, G-12); L.box(95, 98, G-5, G-1, '#'); L.put(97, G-6, 'g'); L.pit(104, 126); jel(L, (109, G+1)); L.isl(108, 110, G+2, 1); L.isl(116, 118, G-4, 1); L.put(117, G-5, 's'); L.isl(123, 125, G-1, 1); L.on(133, 'C')
    L.box(141, 143, G-3, G-1, '#'); L.box(144, 184, G-3, G-1, '#'); L.row(147, 150, G-4, '^'); L.put(156, G-4, 'ǧ'); L.box(162, 164, 0, G-11, '#'); L.put(163, G-10, 'v'); jel(L, (168, G-4)); L.box(172, 175, G-12, G-4, '#'); L.star(163, G-6); L.put(180, G-4, 'j')
    L.on(192, 'C'); L.pit(199, 215); drf(L, (207, G)); L.on(225, 'F'); return "Low Ceiling", L
def l5():
    # Rhythmus: Pudding an Pudding, die Abstände wachsen mit der Höhe
    L = B(240, 29, 22); G = 22
    L.on(9, 'j'); L.pit(17, 60); 
    for x in (21, 26, 32): L.isl(x-1, x+1, G, 1); jel(L, (x, G-1))
    L.isl(39, 43, G-6, 1); L.put(41, G-7, 'g'); L.star(29, G-11); L.isl(49, 51, G, 1); jel(L, (50, G-1)); L.isl(56, 58, G-3, 1); L.on(67, 'ǧ'); L.on(77, 'C')
    L.pit(85, 131)
    for x, y in ((89, G-1), (95, G-3), (102, G-6)): L.isl(x-1, x+1, y+1, 1); jel(L, (x, y))
    L.isl(109, 114, G-13, 1); L.put(112, G-14, 's'); L.star(116, G-18); L.isl(119, 121, G-5, 1); drf(L, (127, G)); L.on(139, 'C'); L.on(149, 'ǧ')
    L.box(158, 160, G-5, G-1, '#'); jel(L, (155, G-1)); L.pit(161, 206); L.isl(166, 168, G-2, 1); jel(L, (167, G-3)); L.box(173, 174, 0, G-12, '#'); L.isl(179, 181, G-2, 1); jel(L, (180, G-3)); L.isl(188, 192, G-9, 1); L.put(190, G-10, 'ǧ'); L.star(185, G-12); drf(L, (200, G-1)); L.on(213, 'C'); L.on(222, 'g'); L.on(235, 'F'); return "Bounce Beat", L
def l6():
    L = B(250, 34, 27); G = 27
    L.on(10, 'ǧ'); L.on(19, 's'); jel(L, (26, G-1)); L.box(30, 34, G-8, G-1, '#'); L.pit(35, 66); L.isl(39, 41, G-10, 1); jel(L, (40, G-11)); L.star(45, G-18); L.isl(50, 54, G-13, 1); L.put(52, G-14, 'g'); drf(L, (60, G-3)); L.on(73, 'C')
    L.box(82, 112, G-4, G-1, '#'); L.put(88, G-5, 'ǧ'); L.box(94, 96, G-8, G-5, '#'); L.put(101, G-5, 'ǧ'); L.box(107, 109, G-9, G-5, '#'); jel(L, (105, G-5)); L.star(95, G-13); L.on(120, 'C')
    L.pit(127, 170); drf(L, (133, G)); L.box(140, 142, G-7, G+6, '#'); drf(L, (148, G-3)); L.box(155, 157, G-11, G+6, '#'); L.star(150, G-13); jel(L, (160, G+1)); L.isl(158, 163, G+2, 1); L.isl(167, 170, G-5, 1); L.on(178, 'C')
    L.on(186, 'j'); jel(L, (194, G-1), (200, G-1), (206, G-1)); L.row(196, 198, G-1, '^'); L.row(202, 204, G-1, '^'); L.isl(212, 219, G-9, 2); L.put(216, G-10, 'ǧ'); L.isl(224, 226, G-12, 1); jel(L, (225, G-13)); L.isl(234, 247, G-20, 2); L.put(243, G-21, 'F'); return "The Summit", L
def lf():
    L = B(278, 27, 20); G = 20; L.box(8, 152, 0, 1, 'B')
    L.on(10, 'ǧ'); L.pit(19, 42); jel(L, (24, G)); L.isl(23, 25, G+1, 1); L.isl(31, 33, G-4, 1); L.put(32, G-5, 'g'); jel(L, (38, G)); L.isl(37, 39, G+1, 1); L.star(35, G-10); L.on(50, 's'); L.on(59, 'C')
    jel(L, (68, G-1)); L.box(72, 75, G-7, G-1, 'B'); L.box(76, 90, G-7, G-6, 'B'); L.put(82, G-8, 'ǧ'); L.row(79, 82, G-1, '^'); L.star(77, G-3); L.pit(94, 122); drf(L, (100, G)); L.isl(107, 109, G-5, 1); L.put(108, G-6, 's'); drf(L, (116, G)); L.star(112, G-11); L.on(130, 'C')
    L.on(139, 'j'); jel(L, (147, G-1)); L.box(151, 153, G-6, G-1, 'B'); L.on(161, 'ǧ'); L.tail(174); return "Gateau Palace", L
if __name__ == "__main__": save(24, "zucker", "tortenburg", [l1, l2, l3, l4, l5, l6, lf])
