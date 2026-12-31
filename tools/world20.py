"""Welt 20 · Paper Peaks: Klappseiten (ř Scharnier, ű blättert von selbst, ţ freie Kante), Pop-up-Maul (ő)."""
from bau import B, save
def seite(L, x, y, n, rechts=False, auto=False):
    """Seite mit Scharnier in Spalte x, Länge n+0,5 Felder, liegt anfangs links (oder rechts)."""
    L.put(x, y, 'ű' if auto else 'ř'); L.put(x+n if rechts else x-n, y, 'ţ')
def l1():
    L = B(192, 23, 16); G = 16
    L.on(10, 'g'); L.pit(19, 29); seite(L, 24, G, 5); L.coins(20, 28, G-6, 4); L.on(37, 'ő'); L.on(46, 'C')
    L.pit(53, 75); seite(L, 58, G, 5); seite(L, 70, G, 5); L.star(58, G-9); L.isl(82, 84, G-2, 2); L.on(90, 'j'); L.on(97, 'C')
    L.isl(105, 107, G-1, 1); L.pit(108, 118); seite(L, 112, G-1, 4); L.isl(117, 121, G-7, 1); L.star(120, G-9); L.isl(119, 122, G-2, 2); L.on(130, 'ő'); L.on(136, 'ő'); L.pit(143, 164); seite(L, 148, G, 5); L.isl(154, 156, G, 2); seite(L, 160, G-2, 3); L.star(155, G-5); L.on(172, 's'); L.on(183, 'F'); return "First Fold", L
def l2():
    # über Mauern: das Scharnier sitzt oben auf der Wand, abspringen bringt noch höher
    L = B(210, 27, 20); G = 20
    L.on(9, 's'); L.box(20, 22, G-7, G-1, '#'); L.isl(14, 15, G-3, 1); L.isl(10, 11, G-5, 1); seite(L, 21, G-8, 4); L.on(30, 'ő'); L.on(38, 'C')
    L.box(45, 47, G-4, G-1, '#'); L.pit(48, 66); seite(L, 52, G-4, 4); L.isl(57, 59, G-8, 1); L.star(58, G-11); L.isl(61, 63, G-4, 2); L.box(67, 70, G-2, G-1, '#'); L.on(77, 'g'); L.on(84, 'ő'); L.on(91, 'C')
    L.box(98, 101, G-3, G-1, '#'); L.pit(102, 134); seite(L, 106, G-3, 4); seite(L, 115, G-7, 4); L.isl(120, 122, G-7, 1); L.star(115, G-15); seite(L, 129, G-4, 4, True); L.isl(123, 124, G-3, 1); L.isl(135, 138, G-1, 1); L.on(145, 'j'); L.on(152, 'C')
    L.box(160, 163, G-9, G-1, '#'); L.isl(153, 155, G-3, 1); seite(L, 157, G-5, 2); L.star(162, G-13); L.isl(168, 170, G-5, 1); L.on(178, 'ő'); L.on(186, 's'); L.on(200, 'F'); return "Over the Fold", L
def l3():
    # Papierturm: von Seite zu Seite hinauf
    W, H = 58, 60; L = B(W, H, 55); G = 55
    L.box(0, 1, 6, G-1, '#'); L.box(W-2, W-1, 6, G-1, '#'); L.on(12, 'g'); L.isl(20, 22, G-3, 1); seite(L, 27, G-5, 4); L.isl(33, 36, G-11, 1); L.put(35, G-12, 'C'); L.isl(44, 47, G-6, 1); L.star(46, G-9)
    L.isl(40, 42, G-14, 1); seite(L, 47, G-16, 4); L.isl(53, 55, G-18, 1); L.isl(38, 41, G-22, 1); L.put(39, G-23, 'ő'); seite(L, 32, G-24, 5, True); L.isl(21, 24, G-26, 1); L.put(22, G-27, 'C'); L.star(32, G-33)
    L.isl(14, 16, G-29, 1); seite(L, 9, G-31, 4, True); L.isl(3, 4, G-34, 1); L.star(3, G-37); seite(L, 14, G-38, 4, auto=True); L.isl(20, 23, G-41, 1); L.put(21, G-42, 'C'); seite(L, 30, G-43, 5, auto=True)
    L.isl(37, 55, G-46, 2); L.put(43, G-47, 's'); L.put(52, G-47, 'F'); return "Paper Tower", L
def l4():
    # Seiten, die von selbst blättern
    L = B(222, 24, 17); G = 17
    L.on(10, 'j'); L.pit(18, 41); seite(L, 23, G, 5, auto=True); seite(L, 36, G, 5, auto=True); L.star(29, G-7); L.on(48, 'ő'); L.on(56, 'C')
    L.pit(63, 98); seite(L, 67, G, 4, auto=True); L.isl(73, 74, G-2, 1); seite(L, 79, G-3, 4, auto=True); seite(L, 90, G-3, 5, auto=True); L.isl(84, 85, G-9, 1); L.star(84, G-11); L.isl(97, 101, G-2, 1); L.on(108, 'g'); L.on(114, 'ő'); L.on(121, 'C')
    L.box(128, 130, G-5, G-1, '#'); L.isl(125, 126, G-3, 1); L.pit(131, 168); seite(L, 135, G-5, 4, auto=True); L.row(141, 142, G-11, 'v'); L.box(141, 142, 0, G-12, '#'); seite(L, 147, G-5, 4, auto=True); L.isl(153, 155, G-1, 1); L.star(154, G-2); seite(L, 159, G-4, 4, auto=True); L.isl(165, 169, G-3, 1); L.on(177, 's'); L.on(186, 'ő'); L.isl(196, 199, G-2, 2); L.on(212, 'F'); return "Turning Pages", L
def l5():
    # niedrige Decken: rechtzeitig vom Blatt springen
    L = B(228, 25, 18); G = 18
    L.on(9, 'ő'); L.pit(17, 41); seite(L, 22, G, 5); L.box(26, 34, 0, G-6, '#'); L.row(26, 34, G-5, 'v'); seite(L, 36, G, 3); L.star(27, G-3); L.on(48, 's'); L.on(56, 'C')
    L.box(63, 65, G-3, G-1, '#'); L.pit(66, 100); seite(L, 70, G-3, 4); L.isl(76, 78, G-6, 1); seite(L, 83, G-6, 4); L.isl(89, 91, G-13, 1); L.star(90, G-15); L.isl(88, 90, G-4, 1); L.put(89, G-5, 'g'); seite(L, 95, G-2, 4); L.on(108, 'ő'); L.on(114, 'ő'); L.on(122, 'C')
    L.box(130, 164, 0, 7, '#'); L.pit(132, 162); L.row(133, 161, 8, 'v'); seite(L, 135, G-1, 3); L.isl(140, 142, G-1, 1); seite(L, 146, G-1, 3); seite(L, 156, G-3, 3, True); L.isl(150, 151, G-2, 1); L.star(147, G-6); L.on(170, 'j'); L.on(178, 'C'); L.box(186, 188, G-8, G-1, '#'); L.isl(179, 181, G-3, 1); seite(L, 184, G-5, 2, auto=True); L.on(197, 'ő'); L.on(205, 'g'); L.on(218, 'F'); return "Low Ceiling", L
def l6():
    L = B(248, 28, 20); G = 20
    L.on(9, 'g'); L.pit(17, 52); seite(L, 21, G, 4); seite(L, 31, G-4, 5); L.isl(38, 41, G-4, 1); L.put(40, G-5, 'ő'); seite(L, 47, G-2, 4, auto=True); L.star(31, G-13); L.on(59, 's'); L.on(68, 'C')
    L.box(76, 78, G-10, G-1, '#'); L.isl(69, 71, G-3, 1); seite(L, 73, G-6, 2); L.isl(79, 84, G-10, 1); L.put(82, G-11, 'ő'); L.pit(79, 118); seite(L, 89, G-10, 4); L.isl(95, 97, G-6, 1); seite(L, 102, G-5, 4, auto=True); L.isl(108, 110, G-12, 1); L.star(109, G-14); seite(L, 113, G-3, 4, auto=True); L.on(125, 'C'); L.on(132, 'j')
    L.box(140, 180, 0, 8, '#'); L.pit(142, 178); L.row(143, 177, 9, 'v'); seite(L, 146, G, 4); L.isl(152, 153, G-2, 1); seite(L, 158, G-1, 4, auto=True); L.isl(164, 165, G-2, 1); seite(L, 171, G-2, 5, True); L.star(158, G-8); L.on(187, 'ő'); L.on(194, 'C')
    L.pit(201, 223); L.isl(200, 200, G-2, 2); seite(L, 206, G-2, 5); L.isl(212, 213, G-9, 1); seite(L, 218, G-9, 4); L.box(224, 227, G-6, G-1, '#'); L.on(238, 'F'); return "Thousand Pages", L
def lf():
    L = B(268, 24, 17); G = 17; L.box(8, 146, 0, 1, 'B')
    L.on(9, 'ő'); L.pit(18, 44); seite(L, 23, G, 5); L.isl(29, 31, G-3, 1); seite(L, 37, G-3, 5, auto=True); L.star(30, G-9); L.on(52, 'g'); L.on(60, 'C')
    L.box(67, 69, G-6, G-1, 'B'); L.isl(62, 63, G-3, 1); seite(L, 65, G-4, 2); L.pit(70, 104); seite(L, 74, G-6, 4); L.isl(79, 80, G-2, 1); seite(L, 85, G-2, 4); L.star(85, G-11); L.isl(90, 91, G-4, 1); seite(L, 96, G-4, 4, auto=True); L.box(101, 104, G-1, G-1, 'B'); L.box(102, 104, G, L.H-1, '#'); L.on(111, 'ő'); L.on(120, 'C')
    L.box(127, 146, 2, 6, 'B'); L.pit(129, 144); L.row(129, 144, 7, 'v'); seite(L, 133, G, 4); seite(L, 142, G, 3); L.star(137, G-5); L.on(152, 's'); L.tail(166); return "Crane Castle", L
if __name__ == "__main__": save(20, "papier", "kranichburg", [l1, l2, l3, l4, l5, l6, lf])
