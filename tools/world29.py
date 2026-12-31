"""Welt 29 · Rift Ruins: Risse paarweise (von links nach rechts sortiert!). u Boden, d Decke, r Wand nach rechts, l Wand nach links; Diskuswerfer (ȟ).
Höhe aus dem Bodenriss je Schwung 0–3: 3,4 · 5,4 · 7,8 · 10,4 Felder. Schwung gibt es ab etwa drei Feldern Fall."""
from bau import B, save
def ri(L, *p):
    for c, x, y in p: L.put(x, y-1 if c == 'u' else y, {'u': 'ĸ', 'd': 'ǰ', 'r': 'ȧ', 'l': 'ȯ'}[c])
def l1():
    # Erster Schritt: hier hinein, dort heraus. Dann: Wer tiefer fällt, kommt höher heraus
    L = B(214, 27, 20); G = 20
    L.on(10, 'g'); L.box(26, 34, G-8, G-1, '#'); ri(L, ('u', 20, G), ('u', 28, G-8)); L.star(28, G-12); L.put(32, G-9, 's')
    L.box(46, 53, G-9, G-1, '#'); ri(L, ('u', 40, G), ('u', 48, G-9)); L.star(48, G-15); L.on(62, 'g'); L.on(72, 'C')
    L.box(84, 86, G-12, G-1, '#'); ri(L, ('u', 79, G), ('r', 87, G-6)); L.pit(89, 94); L.star(92, G-7); L.on(107, 'ȟ'); L.on(120, 'C')
    L.box(128, 133, G-4, G-1, '#'); L.box(134, 140, G-8, G-1, '#'); L.box(155, 163, G-6, G-1, '#'); ri(L, ('u', 147, G), ('u', 157, G-6)); L.put(161, G-7, 'j'); L.on(172, 'ȟ'); L.on(184, 'C'); L.on(191, 'g'); L.on(207, 'F'); return "Small Step", L
def l2():
    # Fallschleife: Boden und Decke sind verbunden, jede Runde ein Ring mehr, dann hinausziehen
    L = B(224, 34, 27); G = 27
    L.on(10, 's'); L.box(17, 27, G-13, G-12, '#'); ri(L, ('u', 22, G), ('d', 22, G-11)); L.box(17, 17, G-11, G-5, '#'); L.box(36, 44, G-7, G-1, '#'); ri(L, ('u', 30, G), ('u', 38, G-7)); L.star(38, G-17); L.put(42, G-8, 'g'); L.on(54, 'C')
    L.on(63, 'ȟ'); L.box(76, 78, G-14, G-1, '#'); L.box(68, 75, G-12, G-11, '#'); ri(L, ('u', 72, G), ('r', 79, G-6)); L.pit(81, 87); L.star(85, G-8); L.on(101, 'j'); L.on(111, 'C')
    L.box(119, 122, G-4, G-1, '#'); L.box(123, 128, G-8, G-1, '#'); L.put(126, G-9, 's'); L.box(142, 150, G-10, G-1, '#'); ri(L, ('u', 134, G), ('u', 144, G-10)); L.star(144, G-17); L.put(148, G-11, 'g'); L.on(160, 'ȟ'); L.on(173, 'C'); L.pit(181, 193); L.isl(185, 188, G-3, 1); L.on(202, 'g'); L.on(217, 'F'); return "Fall Loop", L
def l3():
    # Tempelschacht: seitlich heraus, von Wand zu Wand
    W, H = 46, 66; L = B(W, H, 61); G = 61
    L.box(0, 1, 5, G-1, '#'); L.box(W-2, W-1, 5, G-1, '#'); L.on(11, 'g'); L.isl(24, 34, G-8, 2); ri(L, ('u', 20, G), ('u', 27, G-8)); L.put(32, G-9, 's'); L.star(27, G-12); L.isl(37, 43, G-11, 2); L.put(42, G-12, 'C')
    L.isl(28, 34, G-15, 1); L.isl(20, 24, G-18, 1); L.put(22, G-19, 'ȟ'); L.isl(10, 15, G-20, 2); L.put(11, G-21, 'C'); L.star(33, G-20); L.isl(3, 6, G-24, 1); L.isl(9, 18, G-28, 2)
    ri(L, ('u', 16, G-28), ('u', 30, G-31)); L.isl(27, 41, G-31, 2); L.put(38, G-32, 'j'); L.star(30, G-38); L.put(34, G-32, 'C'); L.isl(39, 43, G-35, 1); L.isl(31, 35, G-39, 1); L.isl(22, 27, G-42, 1); L.isl(5, 18, G-45, 2); L.put(16, G-46, 'g'); L.put(8, G-46, 'F'); return "Broken Stairs", L
def l4():
    # Diskusfahrt: auf den Scheiben der Statuen über die Gräben
    L = B(232, 27, 20); G = 20
    L.on(12, 'ȟ'); L.on(27, 's'); L.pit(36, 45); L.isl(40, 41, G, 1); L.star(40, G-5); L.on(53, 'ȟ'); L.box(64, 66, G-3, G-1, '#'); L.on(74, 'C')
    L.pit(82, 112); L.isl(86, 89, G-1, 2); L.put(87, G-2, 'ȟ'); L.isl(95, 97, G-3, 1); L.isl(102, 105, G-5, 1); L.star(98, G-8); L.isl(109, 110, G-2, 1); L.on(121, 'C')
    L.box(131, 133, G-11, G-1, '#'); ri(L, ('u', 126, G), ('r', 134, G-5)); L.pit(136, 141); L.star(139, G-7); L.on(154, 'ȟ'); L.on(166, 'j'); L.box(177, 184, G-7, G-1, '#'); ri(L, ('u', 172, G), ('u', 179, G-7)); L.put(183, G-8, 'g'); L.on(194, 'C'); L.pit(202, 212); L.isl(206, 208, G-2, 1); L.on(227, 'F'); return "Disc Riders", L
def l5():
    # Weitwurf: von hoch oben in den Boden, quer aus der Wand über das ganze Tal
    L = B(240, 34, 26); G = 26
    L.on(9, 'j'); L.box(18, 21, G-4, G-1, '#'); L.box(22, 25, G-8, G-1, '#'); L.box(26, 29, G-12, G-1, '#'); L.put(28, G-13, 's'); L.box(40, 42, G-15, G-1, '#'); ri(L, ('u', 35, G), ('r', 43, G-8)); L.pit(45, 51); L.star(48, G-9); L.on(66, 'g'); L.on(76, 'C')
    L.box(85, 93, G-14, G-13, '#'); ri(L, ('u', 90, G), ('d', 90, G-12)); L.box(99, 101, G-16, G-1, '#'); ri(L, ('u', 95, G), ('r', 102, G-9)); L.pit(104, 112); L.star(108, G-11); L.on(123, 'g'); L.on(138, 'ȟ'); L.on(151, 'C')
    L.box(160, 168, G-7, G-1, '#'); ri(L, ('u', 155, G), ('u', 163, G-7)); L.put(167, G-8, 'j'); L.box(182, 192, G-10, G-1, '#'); ri(L, ('u', 175, G), ('u', 184, G-10)); L.star(184, G-16); L.put(189, G-11, 'ȟ'); L.on(203, 's'); L.on(212, 'C'); L.on(234, 'F'); return "Long Shot", L
def l6():
    L = B(254, 36, 28); G = 28
    L.on(12, 'ȟ'); L.box(24, 32, G-7, G-1, '#'); ri(L, ('u', 19, G), ('u', 26, G-7)); L.put(31, G-8, 'g'); L.box(46, 54, G-11, G-1, '#'); ri(L, ('u', 38, G), ('u', 48, G-11)); L.star(48, G-17); L.put(53, G-12, 's'); L.pit(56, 70); L.isl(61, 65, G-6, 1); L.put(63, G-7, 'ȟ'); L.on(80, 'C')
    L.box(88, 98, G-15, G-14, '#'); ri(L, ('u', 93, G), ('d', 93, G-13)); L.box(113, 122, G-13, G-1, '#'); ri(L, ('u', 105, G), ('u', 115, G-13)); L.star(115, G-23); L.put(120, G-14, 'j'); L.pit(124, 142); L.isl(129, 133, G-9, 1); L.isl(137, 139, G-4, 1); L.star(131, G-13); L.on(151, 'C')
    L.on(160, 'g'); L.box(170, 172, G-13, G-1, '#'); ri(L, ('u', 165, G), ('r', 173, G-7)); L.pit(175, 181); L.on(194, 'ȟ'); L.box(206, 209, G-4, G-1, '#'); L.box(210, 214, G-8, G-1, '#'); L.box(226, 234, G-9, G-1, '#'); ri(L, ('u', 220, G), ('u', 228, G-9)); L.on(240, 'C'); L.on(249, 'F'); return "Rift Runner", L
def lf():
    L = B(286, 27, 20); G = 20; L.box(8, 158, 0, 1, 'B')
    L.on(12, 'ȟ'); L.box(24, 31, G-7, G-1, 'B'); ri(L, ('u', 19, G), ('u', 26, G-7)); L.put(30, G-8, 'g'); L.star(26, G-11); L.box(45, 47, G-12, G-1, 'B'); ri(L, ('u', 38, G), ('r', 48, G-6)); L.pit(50, 55); L.star(54, G-8); L.on(69, 'C')
    L.on(79, 's'); L.pit(88, 118); L.isl(92, 95, G-1, 2); L.put(93, G-2, 'ȟ'); L.isl(101, 103, G-3, 1); L.isl(108, 111, G-5, 1); L.put(110, G-6, 'j'); L.isl(115, 116, G-2, 1); L.on(127, 'C')
    L.box(136, 138, G-3, G-1, 'B'); L.box(139, 143, G-7, G-1, 'B'); L.star(141, G-10); L.on(154, 'ȟ'); L.tail(182); return "Temple of Janus", L
if __name__ == "__main__": save(29, "marmor", "janusburg", [l1, l2, l3, l4, l5, l6, lf])
