"""Welt 16 · Sunken Dunes: Treibsand (ń), Sandstrom (ŕ rechts, ŗ links), Sandfall (ň), Skarabäus (ş)."""
from bau import B, save
S, SR, SL, F = 'ń', 'ŕ', 'ŗ', 'ň'
def sand(L, x0, x1, c=S, y=None, t=None): L.box(x0, x1, y or L.G, (y or L.G)+t-1 if t else L.H-1, c)
def l1():
    # flacher Sand zum Kennenlernen, dann tiefer, dann ein vergrabener Stern
    L = B(186, 20, 15, False); G = 15
    sand(L, 14, 22, t=1); L.coins(15, 21, G-3, 3); L.on(28, 'g'); sand(L, 34, 42); L.isl(38, 39, G-1, 1); L.on(48, 'ş'); L.box(55, 56, G-2, G-1, '#')
    sand(L, 57, 70); L.star(63, G); L.coins(60, 67, G-4, 3); L.box(71, 73, G-3, G-1, '#'); L.on(79, 'C'); L.on(86, 'j')
    L.isl(92, 94, G-3, 1); L.isl(97, 100, G-6, 1); L.star(98, G-9); sand(L, 93, 112); L.isl(105, 106, G-2, 1); L.on(118, 's'); L.on(125, 'ş')
    L.box(114, 114, G-1, G-1, '#'); L.box(131, 132, G-1, G-1, '#');
    sand(L, 134, 156); L.isl(141, 143, G-3, 1); L.star(149, G-7); L.coins(146, 153, G-3, 7); L.on(162, 'g'); L.isl(167, 170, G-2, 2); L.on(179, 'F'); return "Soft Ground", L
def l2():
    # Sandfälle über Becken und Stegen
    L = B(208, 23, 17, False); G = 17
    L.on(9, 'j'); sand(L, 16, 30); L.put(22, 5, F); L.star(27, G-6); L.on(36, 's'); L.box(42, 47, G-3, G-1, '#'); L.put(45, G-4, 'g'); L.box(48, 53, G-6, G-1, '#')
    L.pit(54, 74); L.isl(57, 59, G-5, 1); L.put(61, 3, F); L.put(62, 3, F); L.isl(64, 66, G-4, 1); L.put(69, 3, F); L.isl(71, 72, G-2, 1); L.star(62, G-9); L.on(80, 'C'); L.on(87, 'ş')
    L.box(77, 77, G-1, G-1, '#'); L.box(94, 95, G-1, G-1, '#');
    L.box(96, 122, 0, 8, '#'); sand(L, 98, 120); [L.put(x, 9, F) for x in (103, 111, 117)]; L.isl(107, 108, G-1, 1); L.star(113, G); L.on(127, 'C'); L.on(134, 'j')
    L.box(140, 143, G-4, G-1, '#'); L.pit(144, 170); L.isl(148, 149, G-6, 1); L.put(152, 3, F); L.isl(155, 158, G-3, 1); L.put(156, G-4, 's'); L.put(162, 3, F); L.isl(165, 167, G-4, 1); L.coins(146, 168, G-9, 11); L.on(177, 'g'); L.on(184, 'ş'); L.box(173, 173, G-1, G-1, '#'); L.box(194, 195, G-2, G-1, '#'); L.isl(188, 190, G-3, 1); L.on(201, 'F'); return "Hourglass Pass", L
def l3():
    # Grabschacht: von oben nach unten durch eine Pyramide
    W, H = 66, 56; L = B(W, H, 53, False); G = 53
    L.box(0, W-1, 8, G-1, '#'); L.put(3, G-1, '#'); L.put(3, 7, 'S'); L.put(11, 7, 'g')
    L.box(18, 23, 8, 17, '.'); L.box(4, 23, 13, 17, '.'); L.box(4, 12, 18, 20, S); L.star(8, 18); L.box(14, 17, 13, 14, '#'); L.put(20, 17, 'C')
    L.box(24, 44, 14, 17, '.'); L.box(27, 40, 18, 20, SR); L.row(32, 34, 14, 'v'); L.box(45, 61, 14, 24, '.'); L.box(52, 55, 18, 18, '#'); L.put(53, 17, 'o'); L.box(45, 47, 18, 24, '.'); L.star(60, 16); L.isl(59, 61, 19, 1)
    L.put(50, 24, 's'); L.box(45, 48, 25, 32, '.'); L.box(20, 48, 28, 32, '.'); L.box(24, 42, 33, 35, S); L.put(30, 28, F); L.put(37, 28, F); L.isl(33, 34, 32, 1); L.put(22, 32, 'C')
    L.box(5, 21, 28, 32, '.'); L.box(5, 8, 33, 42, '.'); L.box(5, 36, 38, 42, '.'); L.put(14, 42, 'ş'); L.box(20, 21, 41, 42, '#'); L.put(28, 42, 'g'); L.box(37, 40, 38, 49, '.'); L.box(41, 60, 45, 49, '.'); L.box(30, 40, 46, 49, '.'); L.star(31, 47); L.box(43, 52, 50, 52, SL); L.row(46, 48, 45, 'v'); L.put(35, 49, 'C'); L.put(58, 49, 'F'); return "Buried Shaft", L
def l4():
    # Sandstrom: getragen werden, dagegen ankommen
    L = B(226, 22, 17, False); G = 17
    L.on(9, 'g'); sand(L, 16, 44, SR); L.isl(24, 25, G-3, 1); L.row(31, 33, G-5, 'v'); L.box(31, 33, G-6, G-6, '#'); L.coins(20, 40, G-2, 5); L.star(38, G-7); L.on(50, 'j'); L.on(57, 'C')
    sand(L, 64, 86, SL); L.isl(70, 71, G-1, 1); L.isl(78, 80, G-3, 1); L.put(79, G-4, 'g'); L.star(75, G); L.on(93, 's'); L.box(99, 101, G-3, G-1, '#')
    sand(L, 102, 126, SR); L.row(108, 109, G-1, '^'); L.box(108, 109, G, H18(L), '#'); L.row(116, 117, G-1, '^'); L.box(116, 117, G, H18(L), '#'); L.star(112, G-6); L.put(121, 5, 'u'); L.on(133, 'C'); L.on(140, 'ş')
    L.box(129, 129, G-1, G-1, '#'); L.box(147, 148, G-1, G-1, '#');
    L.box(149, 176, 0, 7, '#'); sand(L, 151, 162, SL); sand(L, 163, 174, SR); L.row(156, 159, 8, 'v'); L.isl(162, 163, G-1, 1); L.put(168, 8, F); L.on(182, 'g'); L.isl(188, 191, G-3, 3); L.isl(192, 196, G-5, 5); L.put(194, G-6, 'j'); L.coins(200, 206, G-6, 3); L.on(219, 'F'); return "Sand River", L
def H18(L): return L.H-1
def l5():
    # Straße der Skarabäen: Stufenpyramiden
    L = B(222, 24, 19, False); G = 19
    L.on(12, 'ş'); L.on(22, 'g'); L.on(25, 'g'); L.box(32, 33, G-2, G-1, '#'); L.box(34, 35, G-4, G-1, '#'); L.box(36, 41, G-6, G-1, '#'); L.star(39, G-10); L.box(42, 43, G-4, G-1, '#'); L.box(44, 45, G-2, G-1, '#'); L.on(51, 'C')
    sand(L, 57, 74); L.isl(63, 67, G-3, 1); L.put(65, G-4, 's'); L.star(70, G); L.on(83, 'ş'); L.on(93, 's'); L.box(77, 77, G-1, G-1, '#'); L.box(89, 89, G-1, G-1, '#'); L.on(98, 'j')
    L.box(104, 106, G-3, G-1, '#'); L.isl(110, 118, G-6, 1); L.put(114, G-7, 'ş'); sand(L, 107, 124); L.put(121, 5, F); L.isl(127, 128, G-4, 1); L.star(113, G-11); L.on(131, 'C'); L.on(140, 'ş'); L.on(149, 'g')
    L.box(135, 135, G-1, G-1, '#');
    L.box(155, 156, G-3, G-1, '#'); L.pit(157, 180); L.isl(160, 162, G-5, 1); L.isl(166, 168, G-7, 1); L.put(171, 4, F); L.isl(174, 176, G-5, 1); L.coins(160, 176, G-10, 8); L.box(181, 182, G-3, G-1, '#'); L.on(190, 'ş'); L.on(201, 'g'); L.box(197, 198, G-2, G-1, '#'); L.on(214, 'F'); return "Scarab Steps", L
def l6():
    L = B(250, 25, 19, False); G = 19
    L.on(9, 's'); sand(L, 15, 38); L.put(21, 6, F); L.isl(25, 26, G-2, 1); L.put(31, 6, F); L.star(35, G-6); L.on(44, 'ş'); L.on(54, 'C'); L.box(40, 40, G-1, G-1, '#'); L.box(51, 51, G-1, G-1, '#'); L.box(60, 62, G-4, G-1, '#'); L.isl(57, 58, G-2, 1)
    L.pit(63, 90); L.isl(66, 72, G-5, 1); L.put(69, G-6, 'g'); L.isl(76, 84, G-6, 1); L.box(77, 83, G-6, G-4, '#'); L.box(78, 82, G-6, G-5, S); L.star(80, G-6); L.put(87, 4, 'u'); L.isl(88, 89, G-3, 1); L.on(96, 's'); L.on(103, 'j')
    L.box(109, 138, 0, 9, '#'); sand(L, 111, 136, SR); L.row(118, 120, 10, 'v'); L.box(123, 124, G-1, L.H-1, '#'); L.row(127, 129, 10, 'v'); L.put(133, 10, F); L.coins(114, 122, G-3, 4); L.on(143, 'C'); L.on(152, 'ş')
    L.box(147, 147, G-1, G-1, '#'); L.box(159, 160, G-1, G-1, '#');
    sand(L, 162, 192, SL); L.isl(168, 170, G-2, 1); L.isl(176, 177, G-5, 1); L.star(182, G-8); L.isl(185, 187, G-2, 1); L.row(185, 187, G-3, '.'); L.put(172, 5, F); L.on(198, 'g'); L.on(204, 'C'); L.box(211, 212, G-3, G-1, '#'); sand(L, 213, 230); L.isl(219, 223, G-4, 1); L.put(221, G-5, 's'); L.box(231, 232, G-3, G-1, '#'); L.on(243, 'F'); return "The Great Erg", L
def lf():
    L = B(258, 24, 19, False); G = 19; L.box(8, 138, 0, 1, 'B')
    L.on(9, 'ş'); L.box(18, 19, G-2, G-1, 'B'); sand(L, 20, 40); L.box(26, 34, 2, 9, 'B'); L.row(27, 33, 10, 'v'); L.put(37, 2, F); L.isl(30, 31, G-1, 1); L.star(23, G); L.on(46, 's'); L.on(53, 'C')
    L.box(60, 62, G-3, G-1, 'B'); L.pit(63, 84); L.isl(66, 68, G-5, 1); L.put(71, 2, F); L.put(72, 2, F); L.isl(75, 77, G-5, 1); L.star(72, G-10); L.isl(81, 82, G-3, 1); L.on(90, 'g'); L.on(97, 'C')
    L.box(103, 126, 2, 8, 'B'); sand(L, 105, 124, SL); L.row(110, 113, 9, 'v'); L.isl(116, 117, G-2, 1); L.put(121, 9, F); L.star(107, G-4); L.on(131, 'ş'); L.on(140, 'j')
    L.box(127, 127, G-1, G-1, 'B'); L.box(137, 137, G-1, G-1, 'B');
    L.tail(150); x = 150+44; L.box(x, x+23, G, G, '.'); sand(L, x, x+23, y=G+1); [L.put(x+i*4, G, 'ť') for i in range(6)]; return "Sphinx Temple", L
if __name__ == "__main__": save(16, "duenen", "sphinxburg", [l1, l2, l3, l4, l5, l6, lf])
