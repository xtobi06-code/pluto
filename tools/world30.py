"""Welt 30 · Comet Heart: Sterne (ư) der Reihe nach berühren oder anschießen, zwischen ihnen entstehen Linien (bis 13 Felder, 9 s, begehbar bis Steigung 0,85); Sternweber (ǩ, sitzt auf dem nächsten Stern).
Von einem Stern zum nächsten: 8–9 Felder auf gleicher Höhe oder abwärts, 8 bei 2 hinauf, 7 bei 3 hinauf. Der zweite Stern muss auch vom Boden aus gehen (höchstens 4 über dem Boden, 6 hinter der Kante)."""
from bau import B, save
def st(L, *p):
    for x, y in p: L.put(x, y, 'ư')
def l1():
    # Zwei Sterne, eine Linie; dann über den ersten Graben; dann bergauf
    L = B(216, 28, 21); G = 21
    L.on(10, 'g'); st(L, (18, G-3), (26, G-3)); L.star(22, G-8); L.on(33, 's'); L.pit(40, 55); st(L, (38, G-3), (47, G-4), (56, G-3)); L.on(65, 'C')
    st(L, (73, G-3), (79, G-5), (86, G-8)); L.box(90, 98, G-9, G-1, '#'); L.put(96, G-10, 'j'); L.star(80, G-11); L.on(113, 'C')
    L.pit(122, 150); st(L, (120, G-3), (125, G-4), (134, G-4), (142, G-5)); L.isl(148, 154, G-4, 4); L.star(131, G-10); L.on(163, 'g'); L.on(173, 'C'); L.box(182, 185, G-3, G-1, '#'); L.on(193, 's'); L.on(209, 'F'); return "First Light", L
def l2():
    # Der Große Wagen: erst die Deichsel entlang, dann in den Kasten hinab
    L = B(236, 30, 21); G = 21
    L.on(11, 'j'); L.pit(21, 55); st(L, (19, G-3), (25, G-4), (32, G-7), (41, G-8), (50, G-5)); L.star(41, G-13); L.on(66, 's'); L.on(75, 'C')
    st(L, (84, G-3), (93, G-3)); L.put(93, G-4, 'ǩ'); L.star(89, G-7); L.box(100, 102, G-4, G-1, '#'); L.box(103, 106, G-8, G-1, '#'); L.pit(107, 138); st(L, (105, G-11), (113, G-9), (122, G-6), (131, G-4)); L.isl(118, 121, G-1, 1); L.on(148, 'g'); L.on(158, 'C')
    L.pit(168, 192); st(L, (166, G-3), (173, G-3), (181, G-5), (188, G-8)); L.box(193, 200, G-9, G-1, '#'); L.put(198, G-10, 'j'); L.star(177, G-9); L.on(212, 's'); L.on(229, 'F'); return "The Great Ladle", L
def l3():
    # Sternleiter: im Zickzack den Schacht hinauf
    W, H = 48, 66; L = B(W, H, 61); G = 61
    L.box(0, 1, 5, G-1, '#'); L.box(W-2, W-1, 5, G-1, '#'); L.on(10, 'g'); st(L, (15, G-3), (22, G-5), (29, G-8)); L.isl(34, 45, G-10, 2); L.put(43, G-11, 'C'); L.star(19, G-10)
    st(L, (36, G-13), (29, G-15), (22, G-18)); L.isl(5, 17, G-20, 2); L.put(7, G-21, 'C'); L.put(12, G-21, 's'); L.star(5, G-25)
    st(L, (16, G-23), (22, G-24), (29, G-27), (36, G-30)); L.put(29, G-28, 'ǩ'); L.isl(41, 45, G-25, 1); L.star(44, G-28); L.isl(24, 32, G-33, 2); L.put(26, G-34, 'C'); L.put(30, G-34, 'g')
    st(L, (25, G-36), (18, G-38)); L.isl(4, 12, G-40, 2); L.isl(14, 18, G-44, 1); L.isl(23, 42, G-46, 2); L.put(30, G-47, 'j'); L.put(39, G-47, 'F'); return "Star Ladder", L
def l4():
    # Webers Reich: überall sitzt schon einer
    L = B(238, 29, 21); G = 21
    L.on(12, 's'); st(L, (21, G-3), (27, G-4), (36, G-3)); L.put(36, G-4, 'ǩ'); L.pit(23, 36); L.star(27, G-10); L.on(48, 'j'); L.on(58, 'C')
    L.box(66, 69, G-4, G-1, '#'); L.pit(70, 103); st(L, (68, G-7), (75, G-7), (84, G-6), (93, G-7)); L.put(84, G-7, 'ǩ'); L.isl(82, 86, G-1, 1); L.isl(98, 103, G-4, 1); L.star(89, G-12); L.on(113, 'C')
    L.on(122, 'g'); st(L, (131, G-3), (137, G-5), (145, G-3), (143, G-9)); L.put(145, G-4, 'ǩ'); L.star(137, G-13); L.box(152, 154, G-3, G-1, '#'); L.on(163, 'C')
    L.pit(172, 206); st(L, (170, G-3), (177, G-4), (186, G-3), (194, G-5)); L.put(177, G-5, 'ǩ'); L.put(194, G-6, 'ǩ'); L.isl(200, 206, G-4, 2); L.on(216, 'g'); L.on(231, 'F'); return "Weaver's Web", L
def l5():
    # Alte Bekannte: Aus jeder Welt des Schleiers ein Stück, von Sternen verbunden
    L = B(284, 33, 24); G = 24
    L.on(11, 'ǧ'); L.put(20, G-1, 'ŋ'); L.box(24, 28, G-6, G-1, '#'); L.put(26, G-7, 's'); L.star(20, G-10); st(L, (29, G-9), (36, G-8), (45, G-5)); L.pit(29, 48); L.on(57, 'C')
    L.pit(66, 84)
    for i in range(4): L.put(65+5*i, G-1, 'į'); L.box(65+5*i, 65+5*i, G, G+1, '#')
    L.on(93, 'ǯ'); L.on(103, 'C'); L.pit(112, 148); L.put(115, G-3, 'ŀ'); st(L, (133, G-3), (139, G-4), (147, G-3)); L.star(139, G-10); L.on(158, 'ǫ'); L.on(169, 'C')
    L.put(178, G-1, 'ŏ'); L.box(183, 190, G-9, G-1, '#'); L.put(188, G-10, 'ȟ'); st(L, (190, G-12), (198, G-10), (207, G-7)); L.pit(191, 212); L.on(222, 'C')
    L.put(231, G-1, 'ĸ'); L.box(238, 246, G-9, G-1, '#'); L.put(241, G-10, 'ĸ'); L.star(241, G-16); st(L, (246, G-12), (254, G-9), (262, G-5)); L.on(277, 'F'); return "Old Friends", L
def l6():
    # Zum Herzen: lange Ketten, hoch über dem Eis
    L = B(262, 36, 27); G = 27
    L.on(12, 'j'); st(L, (22, G-3), (27, G-4), (34, G-7), (42, G-9), (51, G-8)); L.pit(24, 60); L.isl(57, 62, G-7, 2); L.put(61, G-8, 's'); L.star(42, G-14); L.isl(37, 40, G-1, 1); L.on(71, 'C')
    st(L, (80, G-3), (89, G-3)); L.put(89, G-4, 'ǩ'); L.box(94, 97, G-4, G-1, '#'); L.box(98, 102, G-7, G-1, '#'); L.pit(103, 136); st(L, (101, G-10), (108, G-10), (117, G-9), (126, G-7), (135, G-4)); L.put(117, G-10, 'ǩ'); L.isl(110, 113, G-4, 1); L.star(111, G-6); L.on(147, 'C')
    L.on(156, 'g'); L.box(166, 168, G-3, G-1, '#'); L.pit(169, 206); st(L, (167, G-6), (172, G-7), (180, G-9), (189, G-8), (198, G-5)); L.star(180, G-14); L.isl(186, 189, G-3, 1); L.on(216, 'C'); L.on(224, 's'); st(L, (231, G-3), (237, G-5)); L.box(242, 248, G-6, G-1, '#'); L.on(256, 'F'); return "To the Heart", L
def lf():
    L = B(298, 28, 21); G = 21; L.box(8, 170, 0, 1, 'B')
    L.on(12, 's'); st(L, (21, G-3), (26, G-4), (35, G-3)); L.pit(23, 38); L.star(26, G-10); L.on(50, 'g'); L.on(59, 'C')
    st(L, (68, G-3), (74, G-5)); L.put(68, G-4, 'ǩ'); L.box(78, 84, G-7, G-1, 'B'); L.pit(85, 116); st(L, (83, G-10), (91, G-8), (99, G-9), (108, G-6)); L.put(99, G-10, 'ǩ'); L.isl(94, 97, G-2, 1); L.star(95, G-4); L.on(126, 'C')
    L.pit(136, 152); st(L, (134, G-3), (139, G-4), (148, G-3)); L.star(143, G-9); L.on(162, 'j'); L.tail(194); return "Heart Observatory", L
if __name__ == "__main__": save(30, "sternwarte", "kometburg", [l1, l2, l3, l4, l5, l6, lf])
