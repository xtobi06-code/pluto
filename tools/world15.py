"""Welt 15 · Sky Harbor: Seilplattformen (ĺ, mit Ballast ľ, mit morschem Seil ʀ; je zwei von links gezählt hängen an einem Seil), Kistenkrebs (ķ, fährt einen über Stacheln)."""
from bau import B, save
def seil(L, a, ya, b, yb, ba=0, bb=0, z=0): L.put(a, ya, 'ľ' if ba else 'ʀ' if z else 'ĺ'); L.put(b, yb, 'ľ' if bb else 'ʀ' if z else 'ĺ')
def l1():
    # Einführung: erst ein Paar über kleiner Grube, dann der Krebs als Fähre
    L = B(178, 20, 15); G = 15
    L.coins(9, 13, G-1, 2); L.pit(17, 28); seil(L, 18, G-1, 24, G-1); L.coins(19, 26, G-4, 3); L.on(35, 'g'); L.isl(41, 43, G-2); L.isl(44, 47, G-4, 4); L.star(45, G-9)
    L.pit(54, 72); seil(L, 55, G-2, 61, G-2); L.isl(67, 67, G-4, 1); L.coins(65, 68, G-6, 3); L.on(78, 'C'); L.on(84, 'j')
    L.on(92, 'ķ'); L.row(96, 107, G-1, '^'); L.star(101, G-5); L.box(110, 111, G-2, G-1, '#'); L.box(90, 90, G-1, G-1, '#')
    L.pit(118, 145); seil(L, 119, G-2, 125, G-3, z=1); seil(L, 131, G-4, 138, G-2, bb=1); L.star(134, G-9); L.isl(143, 143, G-3, 1); L.on(149, 's'); L.on(156, 'g'); L.coins(150, 158, G-5, 4); L.isl(162, 164, G-2, 2); L.on(171, 'F'); return "First Mate", L
def l2():
    # Ballast: unter Wänden hindurch und wieder hinauf
    L = B(206, 26, 18); G = 18
    L.on(10, 'g'); L.pit(16, 38); L.box(23, 24, 0, G-4, 'B'); seil(L, 18, G-4, 26, G+1, bb=1); L.isl(34, 35, G-3, 1); L.star(35, G-8); L.on(44, 'j'); L.on(50, 'C')
    L.box(57, 59, G-5, G-1, '#'); L.isl(52, 54, G-2, 1); L.pit(60, 88); seil(L, 62, G-6, 70, G-3, ba=0, bb=1); L.isl(76, 76, G-7, 1); L.put(76, G-9, 'o'); seil(L, 79, G-5, 85, G-5, z=1); L.put(82, 5, 'u'); L.star(66, G-11)
    L.on(95, 's'); L.on(101, 'g'); L.on(108, 'C'); L.box(114, 140, 0, 8, '#'); L.pit(116, 138); L.row(117, 137, 9, 'v'); seil(L, 117, G-2, 124, G-2, z=1); L.isl(130, 130, G-1, 3); seil(L, 133, G-1, 141, G-1); L.pit(139, 147); L.star(145, G-8)
    L.isl(150, 156, G-4, 4); L.put(153, G-5, 'j'); L.isl(161, 163, G-7, 1); L.coins(166, 172, G-7, 3); L.on(168, 'ķ'); L.row(173, 180, G-1, '^'); L.box(164, 164, G-1, G-1, '#'); L.box(184, 185, G-3, G-1, '#'); L.on(191, 'g'); L.on(199, 'F'); return "Dead Weight", L
def l3():
    # Mast: hinauf über versetzte Paare
    W, H = 74, 52; L = B(W, H, 49); G = 49
    L.isl(36, W-1, 9, 2); L.isl(40, 45, G-4, 1); L.put(43, G-5, 'g'); L.isl(52, 56, G-8, 1); L.put(54, G-10, 'o'); L.isl(64, 67, G-3, 1); L.on(9, 'g'); L.isl(12, 15, G-3, 1); L.isl(18, 21, G-6, 1); seil(L, 23, G-8, 31, G-8, z=1); L.isl(27, 29, G-13, 1); L.put(28, G-14, 'C')
    L.isl(20, 23, G-16, 1); L.isl(13, 16, G-18, 1); L.put(14, G-19, 'j'); L.star(4, G-20); L.isl(3, 5, G-17, 1); seil(L, 7, G-22, 17, G-21, ba=1); L.isl(12, 14, G-26, 1); L.coins(12, 14, G-28); L.isl(20, 23, G-27, 1); L.put(22, G-28, 'C')
    L.isl(27, 33, G-28, 1); L.put(30, G-29, 's'); L.isl(24, 25, G-32, 1); L.star(33, G-33); seil(L, 9, G-33, 18, G-32, bb=1); L.isl(3, 5, G-36, 1); L.isl(10, 12, G-39, 1); L.isl(17, 20, G-38, 1); L.put(18, G-39, 'g'); L.isl(24, 26, G-41, 1); L.isl(30, 34, G-41, 1); L.star(3, G-41)
    L.put(39, 8, 'C'); L.box(43, 44, 7, 8, '#'); L.put(47, 8, 'ķ'); L.row(50, 58, 8, '^'); L.coins(50, 58, 4, 4); L.box(62, 63, 6, 8, '#'); L.put(70, 8, 'F'); return "Crow's Nest", L
def l4():
    # Wind und Wolken zwischen den Kränen
    L = B(224, 23, 18); G = 18
    L.on(9, 'u', 12); L.pit(15, 44); L.row(18, 20, G-2, 'b'); seil(L, 24, G-4, 30, G-4, z=1); L.row(36, 38, G-6, 'b'); L.star(37, G-10); L.isl(41, 42, G-4, 1); L.on(50, 'C'); L.on(57, 'ķ'); L.row(62, 66, G-1, '^'); L.row(70, 73, G-1, '^'); L.box(54, 54, G-1, G-1, '#'); L.box(78, 80, G-3, G-1, '#')
    L.pit(84, 118); seil(L, 86, G-3, 95, G-6, bb=0); L.put(91, 5, 'u'); L.isl(102, 102, G-8, 1); L.star(102, G-11); L.row(107, 109, G-6, 'b'); seil(L, 112, G-5, 117, G-2, z=1); L.on(124, 'C'); L.on(130, 'g'); L.on(137, 's')
    L.box(143, 146, G-4, G-1, '#'); L.isl(138, 140, G-3, 1); L.pit(147, 176); L.row(149, 151, G-6, 'b'); seil(L, 154, G-6, 163, G-4, ba=1); L.put(160, 4, 'u'); L.star(155, G-12); L.row(169, 171, G-4, 'b'); L.isl(174, 175, G-2, 1)
    L.on(183, 'j'); L.on(190, 'g'); L.isl(195, 198, G-3, 1); L.coins(195, 198, G-5); L.on(217, 'F'); return "Trade Winds", L
def l5():
    # Frachthof: Krebse als Fähren, Kisten als Mauern
    L = B(232, 24, 19); G = 19
    L.box(8, 9, G-2, G-1, 'B'); L.on(12, 'ķ'); L.row(16, 25, G-1, '^'); L.coins(17, 25, G-4, 4); L.box(30, 31, G-2, G-1, 'B'); L.box(32, 35, G-4, G-1, 'B'); L.star(34, G-8); L.on(42, 's'); L.on(49, 'C')
    L.pit(56, 80); L.isl(59, 70, G-3, 1); L.put(61, G-4, 'ķ'); L.row(63, 68, G-4, '^'); seil(L, 72, G-3, 77, G-3, z=1); L.star(65, G-9); L.on(86, 'j'); L.on(93, 'g')
    L.box(99, 124, 0, 9, '#'); L.pit(101, 122); L.row(102, 121, 10, 'v'); seil(L, 102, G-1, 109, G-1, bb=1); L.isl(115, 115, G-2, 1); L.isl(119, 120, G-1, 1); L.on(128, 'C')
    L.box(134, 135, G-2, G-1, 'B'); L.box(136, 138, G-4, G-1, 'B'); L.pit(139, 160); seil(L, 141, G-7, 151, G-3, bb=1); L.star(152, G-10); L.isl(157, 158, G-5, 1); L.on(166, 'ķ'); L.box(163, 163, G-1, G-1, 'B'); L.row(170, 174, G-1, '^'); L.row(177, 181, G-1, '^'); L.put(175, 7, 'u'); L.box(186, 187, G-3, G-1, 'B')
    L.on(195, 'g'); L.on(202, 's'); L.isl(206, 208, G-3, 1); L.isl(212, 215, G-5, 1); L.coins(212, 215, G-7); L.on(225, 'F'); return "Cargo Yard", L
def l6():
    # Sturmfront: alles in Fahrt
    L = B(258, 25, 20); G = 20
    L.on(9, 'j'); L.pit(15, 52); seil(L, 16, G-2, 23, G-2, z=1); L.isl(29, 29, G-4, 1); seil(L, 33, G-5, 41, G-6, bb=1); L.put(38, 4, 'u'); L.star(44, G-11); L.isl(49, 51, G-6, 1); L.on(58, 'C'); L.on(64, 's'); L.on(71, 'g')
    L.isl(77, 79, G-3, 3); L.isl(80, 90, G-6, 6); L.put(82, G-7, 'ķ'); L.row(84, 88, G-7, '^'); L.pit(91, 126); L.row(94, 96, G-8, 'b'); seil(L, 99, G-8, 106, G-5, z=1); L.isl(111, 111, G-6, 1); L.star(103, G-13); L.put(109, 4, 'u'); seil(L, 115, G-7, 122, G-4, ba=1); L.on(132, 'C'); L.on(139, 'j')
    L.box(145, 174, 0, 9, '#'); L.pit(147, 172); L.row(148, 171, 10, 'v'); seil(L, 148, G-1, 155, G-3, z=1); L.isl(160, 160, G-2, 1); L.star(158, G-6); seil(L, 164, G-2, 169, G-1, bb=1); L.on(179, 's'); L.on(186, 'C')
    L.pit(192, 230); L.row(194, 195, G-3, 'b'); seil(L, 198, G-4, 205, G-7, z=1); L.put(202, 4, 'u'); L.isl(210, 216, G-8, 1); L.put(213, G-9, 'g'); L.row(219, 221, G-6, 'b'); seil(L, 223, G-4, 228, G-3, z=1); L.on(237, 'j'); L.on(243, 'g'); L.on(251, 'F'); return "Squall Line", L
def lf():
    L = B(262, 24, 19); G = 19; L.box(8, 140, 0, 1, 'B')
    L.on(9, 's'); L.pit(16, 44); L.box(20, 29, 2, G-9, 'B'); L.row(20, 29, G-8, 'v'); seil(L, 17, G-2, 26, G-1, bb=1); L.isl(34, 35, G-4, 1); L.star(35, G-8); seil(L, 38, G-5, 42, G-2, z=1); L.on(50, 'C'); L.box(55, 55, G-1, G-1, 'B'); L.on(57, 'ķ'); L.row(61, 69, G-1, '^'); L.row(62, 68, 9, 'v'); L.box(60, 70, 2, 8, 'B'); L.box(74, 76, G-3, G-1, 'B')
    L.pit(82, 112); seil(L, 83, G-2, 90, G-4, z=1); L.isl(96, 97, G-7, 1); L.star(91, G-10); L.put(100, 5, 'u'); seil(L, 101, G-7, 108, G-3, bb=1); L.on(118, 'C'); L.on(125, 'j'); L.box(131, 132, G-2, G-1, 'B'); L.isl(135, 138, G-5, 1); L.star(137, G-8); L.on(143, 'g')
    L.tail(154); seil(L, 154+54, G-2, 154+62, G-2); return "Stormsail Dock", L
if __name__ == "__main__": save(15, "hafen", "segelburg", [l1, l2, l3, l4, l5, l6, lf])
