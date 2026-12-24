"""Welt 9 · Sporewood: Schwingranken (à kurz, á lang), federnde Pilze (m), Sporelinge (£)."""
from bau import B, save
def l1():
    L = B(182, 20, 16); G = 16
    L.coins(9, 17, G-1, 2); L.on(21, '£'); L.on(29, 'm'); L.isl(33, 38, G-6); L.coins(33, 38, G-7, 1); L.box(33, 38, G-4, G-1, '#')
    L.pit(46, 53); L.put(49, 8, 'à'); L.arc(47, 11, 5, 1)                                   # erste Ranke, kleiner Graben
    L.on(58, 'g'); L.on(62, 'C'); L.pit(68, 84); L.put(72, 7, 'à'); L.put(80, 7, 'à'); L.coins(74, 78, 9, 2)
    L.star(76, 4)                                                                             # Stern 1: hoch zwischen den Ranken
    L.on(90, '£'); L.box(95, 96, G-3, G-1, '#'); L.on(101, 'j'); L.on(106, 'm'); L.isl(110, 116, 8); L.star(114, 7); L.coins(110, 113, 7)
    L.pit(122, 131); L.isl(125, 127, G-2, 1); L.on(136, 'C'); L.on(142, 's')
    L.pit(148, 162); L.put(151, 6, 'à'); L.isl(154, 156, G-1, 1); L.put(160, 7, 'à'); L.star(155, 5); L.put(155, 8, 'o'); L.put(155, 10, 'o')
    L.on(168, '£'); L.on(175, 'F'); return "Spore Path", L
def l2():
    L = B(206, 21, 16); G = 16
    L.on(12, 'g'); L.coins(8, 11, G-1); L.pit(18, 46)
    for i, x in enumerate((22, 31, 40)): L.put(x, 7-(i % 2), 'à'); L.arc(x+2, 9, 5, 1)
    L.star(36, 3); L.on(51, '£'); L.on(57, 'C'); L.box(62, 63, G-4, G-1, '#'); L.on(68, 'u'); L.on(73, '£')
    L.pit(78, 118); L.put(82, 5, 'á'); L.isl(89, 91, G-3, 1); L.put(90, G-4, 'o'); L.put(97, 7, 'à'); L.put(106, 7, 'à'); L.put(101, 11, 'u'); L.put(114, 6, 'à'); L.coins(98, 112, 9, 2)
    L.star(106, 14)                                            # Stern 2: tief unter der Ranke
    L.on(123, 'C'); L.on(129, 's'); L.on(135, 'm'); L.isl(139, 147, 8, 1); L.put(143, 7, '£'); L.coins(140, 146, 6, 2)
    L.pit(152, 184); L.put(156, 6, 'á'); L.put(166, 5, 'á'); L.put(161, 9, 'u'); L.put(176, 6, 'á'); L.star(171, 4); L.coins(169, 173, 8, 1)
    L.on(189, '£'); L.on(198, 'F'); return "Vine Valley", L
def l3():
    W, H = 104, 38; L = B(W, H, 35); G = 35
    L.box(34, W-1, 6, G-1, '#'); L.on(9, '£'); L.on(15, 'm'); L.isl(18, 23, 28, 1); L.put(20, 27, 'o'); L.put(22, 27, 'o')
    L.isl(27, 33, 25, 1); L.put(30, 24, '£'); L.put(21, 16, 'á'); L.isl(8, 14, 21, 1); L.put(10, 20, 'C'); L.box(0, 5, 12, 26, '#'); L.star(2, 11); L.coins(12, 14, 20)
    L.put(8, 20, 'm'); L.isl(12, 17, 14, 1); L.put(16, 13, 'j'); L.put(24, 5, 'á'); L.put(20, 12, 'o'); L.isl(30, 33, 11, 1); L.put(32, 10, 'm')
    L.star(12, 5); L.isl(11, 14, 8, 1); L.box(30, 33, 12, 14, '.')
    L.put(40, 5, 'C'); L.put(46, 5, '£'); L.box(52, 66, 6, 10, '.'); L.row(52, 66, 10, '^'); L.put(55, 0, 'à'); L.put(63, 0, 'à'); L.coins(57, 61, 3, 2)
    L.put(72, 5, 's'); L.box(78, 86, 0, 1, '#'); L.put(80, 5, '£'); L.star(83, 5); L.put(86, 5, 'g'); L.put(96, 5, 'F'); return "Cap Climb", L
def l4():
    L = B(204, 22, 17); G = 17
    L.on(10, '£'); L.on(17, 'm'); L.pit(20, 27); L.isl(23, 25, 10, 1); L.put(24, 9, 'o'); L.on(28, 'm'); L.pit(31, 38); L.isl(34, 36, 9, 1); L.star(35, 4); L.put(35, 8, 'o')
    L.on(43, 'g'); L.on(47, 'C'); L.pit(52, 78); 
    for x in (55, 62, 69): L.box(x, x+1, G-1, 21, '#'); L.put(x, G-2, 'm'); L.put(x+1, G-2, 'm')
    for x in (59, 66, 73): L.put(x, 7, 'o'); L.put(x-1, 8, 'o'); L.put(x+1, 8, 'o')
    L.put(66, 10, 'u'); L.on(84, '£'); L.on(90, 's'); L.box(95, 97, G-5, G-1, '#'); L.on(93, 'm'); L.isl(102, 108, 7, 1); L.put(105, 6, '£'); L.star(107, 6)
    L.on(113, 'C'); L.pit(118, 150); L.vp(121, G-4, G-9, G); L.put(130, 6, 'à'); L.isl(135, 137, G-2, 1); L.put(136, G-3, 'm'); L.put(143, 4, 'á'); L.coins(138, 141, 6)
    L.star(130, G); L.isl(129, 131, G+1, 1)                                                   # Stern 3 im Graben unter der Ranke
    L.on(155, '£'); L.on(161, 'j'); L.on(168, 'm'); L.box(171, 172, 9, G-1, '#'); L.isl(173, 182, 9, 1); L.put(178, 8, 's'); L.on(178, 'g'); L.on(194, 'F'); return "Shroom Hop", L

def l5():
    L = B(208, 21, 16); G = 16
    L.on(11, '£'); L.pit(16, 34); L.row(17, 20, G-1, 'D'); L.row(23, 26, G-2, 'D'); L.row(29, 32, G-3, 'D'); L.box(16, 34, 0, 6, '#'); L.row(18, 33, 7, 'v')
    L.coins(18, 32, G-5, 3); L.on(39, 's'); L.on(44, 'C'); L.box(50, 64, 0, 8, '#'); L.row(52, 62, 9, 'v'); L.on(55, '£'); L.on(61, '£'); L.star(57, 11)
    L.pit(70, 98); L.put(73, 5, 'á'); L.row(80, 82, G-3, 'D'); L.put(88, 6, 'à'); L.row(93, 95, G-4, 'D'); L.put(84, 9, 'u'); L.star(94, 5); L.put(94, 8, 'o'); L.put(94, 10, 'o')
    L.on(103, '£'); L.on(108, 'C'); L.box(113, 114, G-4, G-1, '#'); L.on(119, 'u'); L.pit(125, 158); L.put(128, 6, 'à'); L.put(136, 5, 'á'); L.row(143, 145, G-2, 'D'); L.put(150, 6, 'à'); L.put(143, 7, 'u')
    L.coins(130, 134, 9, 2); L.row(154, 156, G-3, 'D'); L.on(163, 's'); L.on(168, 'm'); L.isl(172, 180, 8, 1); L.put(176, 7, '£'); L.star(180, 7); L.coins(172, 175, 7); L.on(177, '£'); L.on(184, 'j'); L.on(198, 'F'); return "Thorn Tangle", L
def l6():
    L = B(224, 23, 18); G = 18
    L.on(10, 'g'); L.on(15, '£'); L.pit(21, 52); L.mp(23, G-3, 21, 34); L.put(38, 7, 'á'); L.put(47, 8, 'à'); L.put(42, 12, 'u'); L.star(34, 7); L.isl(32, 36, 8, 1); L.put(28, 7, 'à')
    L.on(57, '£'); L.on(62, 's'); L.on(67, 'C'); L.box(73, 74, G-4, G-1, '#'); L.on(79, 'm'); L.pit(82, 118); L.isl(86, 88, 11, 1); L.put(94, 5, 'á'); L.put(103, 5, 'á'); L.put(99, 9, 'u'); L.isl(109, 111, G-4, 1); L.put(110, G-5, 'm'); L.star(114, 4); L.coins(96, 100, 7, 1)
    L.on(123, '£'); L.on(128, 'C'); L.box(134, 148, 0, 10, '#'); L.row(136, 146, 11, 'v'); L.on(139, '£'); L.on(146, 's'); L.on(153, 'j')
    L.pit(158, 200); L.put(161, 9, 'à'); L.put(170, 6, 'á'); L.isl(176, 178, 14, 1); L.put(185, 7, 'á'); L.put(195, 9, 'à'); L.put(181, 8, 'u'); L.star(172, G); L.isl(171, 173, G+1, 1); L.coins(188, 192, 9, 2)
    L.on(205, '£'); L.on(214, 'F'); return "Twin Dusk", L
def lf():
    L = B(244, 22, 17); G = 17; L.box(8, 126, 0, 1, 'B')
    L.on(8, '£'); L.pit(15, 42); L.put(19, 7, 'à'); L.isl(25, 27, G-3, 1); L.put(33, 7, 'à'); L.star(26, 7); L.arc(20, 10, 5, 1)
    L.on(47, 's'); L.on(52, 'C'); L.box(57, 58, G-4, G-1, 'B'); L.on(63, '£'); L.on(68, 'm'); L.isl(72, 78, 9, 1); L.star(77, 8); L.on(75, 'j'); L.on(80, '£')
    L.pit(86, 122); L.put(89, 5, 'á'); L.row(96, 98, G-2, 'D'); L.put(105, 5, 'á'); L.put(114, 7, 'à'); L.put(101, 10, 'u'); L.row(118, 120, G-3, 'D'); L.coins(107, 111, 9, 2)
    L.on(127, '£'); L.on(133, 'u'); L.tail(136, plats=[(50, 52, G-4, '-'), (57, 61, G-7, '-'), (66, 68, G-4, '-')]); L.star(136+59, G-9); return "Thorn Hollow", L
if __name__ == "__main__": save(9, "pilz", "dornenburg", [l1, l2, l3, l4, l5, l6, lf])
