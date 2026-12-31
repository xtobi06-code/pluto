"""Welt 18 · Ghost Moor: Irrlicht (ĉ) mit Leitweg (ċ), falsches Irrlicht (ć), Stelzenreiher (ģ)."""
from bau import B, save
def irr(L, x, y, *pts, falsch=False):
    """Irrlicht bei x,y; der Steg läuft durch die Punkte (Oberkante der Felder)."""
    L.put(x, y, 'ć' if falsch else 'ĉ'); cx, cy = pts[0]; L.put(cx, cy, 'ċ')
    for px, py in pts[1:]:
        while (cx, cy) != (px, py):
            cx += (px > cx) - (px < cx)
            if cx == px or abs(py-cy) >= abs(px-cx): cy += (py > cy) - (py < cy)
            L.put(cx, cy, 'ċ')
def l1():
    L = B(188, 21, 16); G = 16
    L.on(10, 'g'); L.pit(19, 32); irr(L, 17, G-3, (19, G), (32, G)); L.coins(21, 30, G-3, 3); L.on(39, 'ģ'); L.on(50, 'j'); L.on(56, 'C')
    L.pit(63, 82); irr(L, 61, G-3, (63, G-1), (70, G-1), (74, G-4), (82, G-4)); L.isl(83, 86, G-4, 4); L.star(74, G-8); L.isl(87, 88, G-2, 2); L.on(95, 's')
    L.box(102, 103, G-3, G-1, '#'); L.pit(104, 126); irr(L, 102, G-6, (104, G-4), (112, G-4), (114, G-2), (126, G-2)); L.star(121, G-6); L.on(132, 'C'); L.on(140, 'ģ')
    L.isl(150, 153, G-3, 1); irr(L, 152, G-6, (155, G-5), (163, G-5)); L.isl(164, 166, G-6, 1); L.star(165, G-9); L.on(160, 'g'); L.on(180, 'F'); return "First Glimmer", L
def l2():
    # zwei Lichter nacheinander, eines steigt, eines ist falsch
    L = B(214, 24, 19); G = 19
    L.on(9, 's'); L.pit(16, 44); irr(L, 14, G-3, (16, G-1), (24, G-1)); L.isl(27, 28, G-3, 1); irr(L, 28, G-6, (30, G-4), (36, G-6), (44, G-6)); L.isl(45, 48, G-6, 6); L.star(28, G-9); L.on(54, 'C'); L.on(61, 'ģ')
    L.pit(70, 96); irr(L, 68, G-3, (70, G), (96, G), falsch=True); irr(L, 68, G-7, (71, G-4), (80, G-4), (84, G-6), (96, G-6)); L.star(84, G-10); L.isl(64, 66, G-3, 1); L.isl(97, 99, G-6, 1); L.on(104, 'g'); L.on(110, 'j'); L.on(117, 'C')
    L.box(124, 150, 0, 9, '#'); L.pit(126, 148); L.row(127, 147, 10, 'v'); irr(L, 124, G-3, (126, G), (134, G), (136, G-2), (142, G-2), (144, G), (148, G)); L.star(139, G-5); L.on(156, 's'); L.on(163, 'ģ'); L.box(172, 173, G-3, G-1, '#')
    L.pit(174, 192); irr(L, 172, G-6, (175, G-5), (183, G-5)); L.isl(185, 186, G-3, 1); L.coins(176, 190, G-9, 7); L.isl(190, 191, G-1, 1); L.on(206, 'F'); return "False Lights", L
def l3():
    # Glockenturm im Moor: Kreise nach oben
    W, H = 64, 56; L = B(W, H, 52); G = 52
    L.box(0, 1, 6, G-1, '#'); L.box(W-2, W-1, 6, G-1, '#'); L.on(10, 'g'); irr(L, 18, G-3, (20, G-3), (30, G-3), (34, G-7), (42, G-7)); L.isl(44, 50, G-8, 1); L.put(48, G-9, 'C'); L.isl(55, 58, G-11, 1); L.put(56, G-12, 'j')
    for q, r in ((21, G-5), (35, G-10), (45, G-11), (41, G-16), (26, G-20), (25, G-31), (31, G-38), (21, G-40)): L.coins(q, q+5, r, 3)
    irr(L, 52, G-15, (50, G-14), (40, G-14), (36, G-17), (24, G-17)); L.isl(17, 21, G-18, 1); L.star(43, G-18); L.isl(8, 12, G-21, 1); L.put(10, G-22, 'C'); L.isl(4, 5, G-25, 1); L.star(4, G-28)
    irr(L, 12, G-25, (14, G-24), (18, G-24), (18, G-24), (24, G-29), (32, G-29)); L.isl(34, 39, G-30, 1); L.put(37, G-31, 's'); L.isl(44, 46, G-32, 1); irr(L, 46, G-35, (48, G-34), (56, G-34), falsch=True); irr(L, 42, G-36, (40, G-35), (30, G-35), (28, G-37), (20, G-37)); L.isl(56, 58, G-29, 1); L.star(57, G-32); L.isl(12, 17, G-38, 1); L.put(14, G-39, 'C')
    L.isl(20, 22, G-42, 1); L.isl(26, 44, G-44, 2); L.put(32, G-45, 'ģ'); L.put(42, G-45, 'F'); return "Drowned Bell", L
def l4():
    # Reiherteich
    L = B(224, 23, 18); G = 18
    L.on(12, 'ģ'); L.isl(20, 23, G-5, 1); L.star(21, G-8); L.on(28, 'ģ'); L.pit(38, 54); L.isl(43, 46, G-2, 2); L.put(44, G-3, 'g'); L.isl(50, 51, G-4, 1); L.on(60, 'C'); L.on(68, 's')
    L.pit(75, 108); irr(L, 73, G-3, (75, G-1), (82, G-1)); L.isl(84, 92, G-1, 3); L.put(88, G-2, 'ģ'); irr(L, 92, G-4, (94, G-3), (101, G-6), (108, G-6)); L.star(101, G-10); L.isl(109, 111, G-6, 1); L.on(116, 'j'); L.on(123, 'C')
    L.box(130, 158, 0, 6, '#'); L.row(136, 152, 7, 'v'); L.on(135, 'ģ'); L.on(147, 'ģ'); L.row(140, 142, G-1, '^'); L.star(141, G-5); L.on(164, 's'); L.pit(171, 200); irr(L, 169, G-3, (171, G), (178, G), falsch=True); irr(L, 169, G-7, (172, G-3), (180, G-3), (183, G-5), (190, G-5), (194, G-2), (200, G-2)); L.on(206, 'g'); L.on(217, 'F'); return "Heron Pond", L
def l5():
    # Wettlauf mit dem Licht: lange Bahnen mit Hindernissen
    L = B(236, 24, 18); G = 18
    L.on(9, 'j'); L.pit(16, 60); irr(L, 14, G-3, (16, G-1), (28, G-1), (30, G-3), (42, G-3), (44, G-1), (60, G-1)); L.put(25, G-2, '^'); L.isl(25, 25, G-1, 1); L.isl(37, 37, G-3, 1); L.put(37, G-4, '^'); L.row(49, 52, G-5, 'v'); L.box(49, 52, 0, G-6, '#'); L.star(36, G-8); L.on(66, 'C'); L.on(73, 'ģ')
    L.box(83, 85, G-4, G-1, '#'); L.isl(80, 81, G-2, 1); L.pit(86, 124); irr(L, 84, G-7, (86, G-5), (94, G-5)); L.isl(96, 97, G-3, 1); irr(L, 97, G-6, (99, G-4), (106, G-8), (112, G-8), (116, G-4), (124, G-4)); L.star(109, G-12); L.put(104, 4, 'u'); L.on(130, 'C'); L.on(137, 's')
    L.pit(144, 170); irr(L, 142, G-3, (144, G-1), (170, G-1)); irr(L, 142, G-7, (146, G-5), (156, G-5), (158, G-7), (166, G-7)); L.star(166, G-10); L.put(157, G-2, '^'); L.isl(157, 157, G-1, 1); L.on(176, 'g'); L.on(183, 'ģ'); L.isl(194, 197, G-3, 1); L.coins(194, 197, G-5); L.on(205, 'j'); L.isl(210, 212, G-2, 2); L.on(228, 'F'); return "Chase the Light", L
def l6():
    L = B(256, 25, 19); G = 19
    L.on(9, 'ģ'); L.pit(20, 52); irr(L, 18, G-3, (20, G-1), (27, G-1), falsch=True); L.isl(14, 16, G-3, 1); irr(L, 17, G-7, (20, G-4), (29, G-4)); L.isl(31, 32, G-6, 1); L.star(31, G-10); irr(L, 32, G-9, (34, G-7), (40, G-7), (45, G-2), (52, G-2)); L.on(58, 'C'); L.on(65, 'j'); L.on(72, 's')
    L.box(79, 81, G-3, G-1, '#'); L.box(82, 84, G-6, G-1, '#'); L.pit(85, 118); irr(L, 83, G-9, (86, G-7), (96, G-7), (98, G-9), (104, G-9)); L.isl(105, 106, G-9, 1); L.star(105, G-13); irr(L, 106, G-12, (108, G-6), (118, G-6)); L.on(124, 'C'); L.on(131, 'ģ')
    L.box(142, 174, 0, 9, '#'); L.pit(144, 172); L.row(145, 171, 10, 'v'); irr(L, 142, G-3, (144, G), (156, G)); L.isl(158, 159, G-1, 1); irr(L, 159, G-4, (161, G-2), (172, G-2)); L.star(153, G-4); L.on(178, 'g'); L.on(185, 'C')
    L.pit(192, 228); irr(L, 190, G-3, (192, G-1), (200, G-1), (203, G-4), (210, G-4)); L.isl(212, 217, G-6, 1); L.put(214, G-7, 'g'); irr(L, 217, G-9, (219, G-5), (228, G-1)); L.put(208, 5, 'u'); L.on(235, 's'); L.on(248, 'F'); return "Blackwater", L
def lf():
    L = B(262, 24, 19); G = 19; L.box(8, 142, 0, 1, 'B')
    L.on(9, 'ģ'); L.pit(18, 44); irr(L, 16, G-3, (18, G), (26, G)); L.box(24, 25, 2, G-6, 'B'); L.isl(28, 30, G-2, 1); irr(L, 30, G-5, (32, G-3), (38, G-6), (44, G-6)); L.star(29, G-6); L.isl(45, 47, G-6, 6); L.on(53, 'C'); L.on(60, 's')
    L.box(67, 96, 2, 8, 'B'); L.pit(69, 94); L.row(70, 93, 9, 'v'); irr(L, 67, G-3, (69, G), (78, G), (81, G-3), (86, G-3), (89, G), (94, G)); L.star(83, G-6); L.on(101, 'C'); L.on(108, 'ģ')
    L.pit(118, 138); irr(L, 116, G-3, (118, G), (138, G), falsch=True); L.isl(112, 114, G-3, 1); irr(L, 115, G-7, (118, G-4), (128, G-4), (131, G-2), (138, G-2)); L.star(127, G-8); L.on(146, 'j'); L.tail(154); return "Mire Manor", L
if __name__ == "__main__": save(18, "moor", "moorburg", [l1, l2, l3, l4, l5, l6, lf])
