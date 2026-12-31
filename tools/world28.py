"""Welt 28 · Firework Bay: Raketen (ŏ neun hoch, ĕ/ĭ acht zur Seite und sechs hoch, oben noch ein Wurf), Knallfrosch (ǫ)."""
from bau import B, save
def rk(L, *p):
    for c, x, y in p: L.put(x, y-1, {'o': 'ŏ', 'r': 'ĕ', 'l': 'ĭ'}[c])
def l1():
    # Die erste Rakete hebt über die Mauer
    L = B(206, 30, 23); G = 23
    L.on(10, 'g'); rk(L, ('o', 21, G)); L.box(26, 33, G-10, G-1, '#'); L.put(30, G-11, 's'); L.star(21, G-14); L.on(43, 'ǫ'); L.on(55, 'C')
    rk(L, ('r', 65, G)); L.pit(68, 90); L.isl(82, 85, G-3, 1); L.star(76, G-12); L.on(99, 'j'); L.box(107, 110, G-3, G-1, '#'); L.on(119, 'C')
    L.on(128, 'ǫ'); L.pit(136, 172); L.isl(140, 143, G-1, 2); rk(L, ('r', 142, G-1)); L.isl(155, 158, G-6, 1); L.put(157, G-7, 'g'); L.isl(164, 167, G-2, 1); L.star(163, G-8); L.on(181, 'C'); L.on(200, 'F'); return "First Fuse", L
def l2():
    # Kettenreaktion: Knallfrösche zwischen anderen Monstern
    L = B(222, 26, 19); G = 19
    L.on(12, 'g'); L.on(16, 'ǫ'); L.on(20, 'g'); L.box(29, 31, G-3, G-1, '#'); L.pit(32, 44); L.isl(36, 40, G-2, 1); L.star(38, G-6); L.on(52, 's'); L.on(56, 'ǫ'); L.on(60, 's'); L.on(70, 'C')
    L.box(79, 110, G-2, G-1, '#'); L.put(85, G-3, 'ǫ'); L.put(92, G-3, 'ǫ'); L.put(99, G-3, 'ǫ'); L.box(79, 110, G-9, G-8, '#'); L.star(95, G-10); L.box(75, 76, G-6, G-6, '#'); L.put(105, G-10, 'j'); L.on(121, 'C')
    rk(L, ('r', 131, G)); L.pit(134, 158); L.isl(147, 149, G-7, 1); L.star(148, G-12); L.on(167, 'j'); L.on(171, 'ǫ'); L.on(175, 'j'); L.box(184, 187, G-3, G-1, '#'); L.on(197, 'C'); L.on(206, 'ǫ'); L.on(216, 'F'); return "Chain Fire", L
def l3():
    # Schacht: von Rakete zu Rakete in die Höhe
    W, H = 44, 78; L = B(W, H, 73); G = 73
    L.box(0, 1, 5, G-1, '#'); L.box(W-2, W-1, 5, G-1, '#'); L.on(11, 'ǫ'); rk(L, ('o', 24, G)); L.isl(28, 41, G-11, 2); L.put(34, G-12, 'g'); L.star(18, G-12); L.isl(17, 19, G-9, 1); rk(L, ('l', 39, G-11))
    L.isl(12, 25, G-20, 2); L.put(15, G-21, 'C'); L.put(20, G-21, 's'); L.star(33, G-22); L.isl(3, 7, G-23, 1); rk(L, ('o', 5, G-23)); L.isl(9, 20, G-34, 2); L.put(16, G-35, 'ǫ'); L.put(11, G-35, 'C'); L.isl(24, 26, G-36, 1); rk(L, ('r', 25, G-36)); L.star(25, G-41)
    L.isl(33, 41, G-45, 2); L.put(40, G-46, 'C'); rk(L, ('l', 34, G-45)); L.isl(8, 24, G-55, 2); L.put(20, G-56, 'g'); L.put(11, G-56, 'F'); return "Skyward", L
def l4():
    # Hafen: lange Schrägflüge über das Wasser, dazwischen kleine Stege
    L = B(236, 30, 21); G = 21
    L.on(10, 's'); L.pit(20, 78); L.isl(20, 23, G, 1); rk(L, ('r', 22, G)); L.isl(35, 39, G-5, 1); rk(L, ('r', 38, G-5)); L.isl(50, 53, G-9, 1); L.star(52, G-11); L.isl(57, 60, G-4, 1); L.put(59, G-5, 'g'); rk(L, ('r', 57, G-4)); L.isl(72, 75, G-3, 1); L.star(64, G-14); L.on(86, 'ǫ'); L.on(97, 'C')
    L.box(106, 108, G-4, G-1, '#'); L.pit(109, 160); L.isl(113, 116, G-6, 1); rk(L, ('o', 115, G-6)); L.isl(120, 126, G-16, 1); L.put(124, G-17, 's'); L.star(115, G-20); rk(L, ('r', 121, G-16)); L.isl(136, 141, G-14, 1); L.isl(145, 147, G-9, 1); L.isl(152, 155, G-5, 1); L.put(154, G-6, 'j'); L.on(169, 'C')
    L.on(179, 'ǫ'); L.on(184, 'ǫ'); L.pit(192, 214); rk(L, ('r', 189, G)); L.isl(207, 210, G-3, 1); L.on(222, 'C'); L.on(231, 'F'); return "Harbor Hop", L
def l5():
    # Zurückgeschossen: Die linke Rakete führt zum Stern über dem Eingang
    L = B(238, 32, 23); G = 23
    L.on(11, 'j'); L.box(20, 24, G-4, G-1, '#'); L.pit(25, 58); L.isl(29, 32, G-7, 1); rk(L, ('l', 31, G-7)); L.isl(12, 17, G-14, 1); L.star(14, G-16); L.isl(37, 40, G-5, 1); L.put(39, G-6, 's'); rk(L, ('r', 37, G-5)); L.isl(52, 55, G-7, 1); L.on(67, 'ǫ'); L.on(78, 'C')
    L.box(87, 89, G-3, G-1, '#'); L.box(90, 118, G-1, G-1, '#'); L.row(90, 118, G-2, '^'); L.isl(94, 96, G-5, 1); L.isl(101, 104, G-6, 1); rk(L, ('o', 103, G-6)); L.isl(107, 110, G-15, 1); L.star(109, G-18); L.isl(110, 113, G-6, 1); L.put(112, G-7, 'ǫ'); L.box(119, 121, G-3, G-1, '#'); L.on(130, 'C')
    L.on(139, 'ǫ'); L.pit(148, 202); rk(L, ('r', 145, G)); L.isl(160, 163, G-6, 1); rk(L, ('r', 162, G-6)); L.star(172, G-16); L.isl(177, 181, G-10, 1); L.put(180, G-11, 'g'); L.isl(186, 188, G-6, 1); L.isl(193, 196, G-3, 1); L.on(211, 's'); L.on(220, 'C'); L.on(233, 'F'); return "Backfire", L
def l6():
    L = B(254, 36, 27); G = 27
    L.on(12, 'ǫ'); L.on(17, 'g'); rk(L, ('o', 27, G)); L.box(31, 36, G-11, G-1, '#'); rk(L, ('r', 35, G-11)); L.pit(37, 72); L.isl(49, 53, G-17, 1); L.star(51, G-19); L.isl(57, 60, G-12, 1); L.put(59, G-13, 's'); L.isl(65, 68, G-7, 1); L.on(81, 'C')
    L.box(90, 93, G-4, G-1, '#'); L.pit(94, 138); L.isl(98, 101, G-6, 1); rk(L, ('r', 100, G-6)); L.isl(113, 117, G-11, 1); rk(L, ('l', 114, G-11)); L.isl(97, 101, G-18, 1); L.star(99, G-20); L.isl(121, 124, G-8, 1); L.put(123, G-9, 'j'); L.isl(129, 131, G-5, 1); L.isl(135, 138, G-2, 3); L.on(147, 'ǫ'); L.on(158, 'C')
    L.on(167, 'ǫ'); L.on(172, 's'); rk(L, ('r', 181, G)); L.pit(184, 226); L.isl(196, 199, G-6, 1); rk(L, ('o', 198, G-6)); L.star(198, G-20); L.isl(203, 208, G-15, 1); L.put(206, G-16, 'g'); L.isl(213, 215, G-10, 1); L.isl(220, 222, G-5, 1); L.on(235, 'C'); L.on(249, 'F'); return "Grand Finale", L
def lf():
    L = B(282, 27, 20); G = 20; L.box(8, 152, 0, 1, 'B')
    L.on(12, 'ǫ'); L.on(17, 'j'); rk(L, ('r', 26, G)); L.pit(29, 50); L.isl(43, 46, G-4, 1); L.star(35, G-13); L.on(59, 's'); L.on(69, 'C')
    L.box(78, 81, G-4, G-1, 'B'); L.pit(82, 116); L.isl(85, 88, G-5, 1); rk(L, ('r', 87, G-5)); L.isl(101, 104, G-9, 1); L.put(103, G-10, 'g'); L.star(103, G-13); L.isl(109, 111, G-5, 1); L.on(125, 'C')
    L.on(135, 'ǫ'); L.on(140, 'ǫ'); L.row(148, 150, G-1, '^'); L.box(153, 156, G-3, G-1, 'B'); L.star(155, G-7); L.on(165, 'ǫ'); L.tail(178); return "Sparkler Keep", L
if __name__ == "__main__": save(28, "knall", "pulverburg", [l1, l2, l3, l4, l5, l6, lf])
