"""Welt 27 · Maple Hollow: Blätter (ǔ schaukelt hinunter, ŀ gleitet 18 Felder nach rechts und 2,7 hinab, ŉ nach links), Eule (ǵ, sitzt 3,6 über dem Boden)."""
from bau import B, save
def bl(L, *p):
    """Blätter: (Zeichen, x, y); y = Zeile, auf deren Oberkante man steht"""
    for c, x, y in p: L.put(x, y, {'z': 'ǔ', 'r': 'ŀ', 'l': 'ŉ'}[c])
def l1():
    # Erstes Blatt: draufspringen und tragen lassen
    L = B(210, 28, 20); G = 20
    L.on(10, 'g'); L.pit(20, 41); bl(L, ('r', 23, G-2)); L.star(33, G-4); L.on(50, 's'); L.on(60, 'C')
    L.box(69, 71, G-3, G-1, '#'); L.box(72, 76, G-6, G-1, '#'); L.star(74, G-9); L.pit(77, 100); bl(L, ('r', 80, G-7)); L.isl(97, 100, G-3, 3); L.on(109, 'ǵ'); L.on(121, 'C')
    L.pit(130, 160); bl(L, ('r', 133, G-3)); L.isl(146, 149, G-5, 1); L.put(148, G-6, 'g'); L.star(140, G-6); bl(L, ('z', 155, G-5)); L.on(169, 'j'); L.on(178, 'C'); L.box(186, 190, G-2, G-1, '#'); L.on(204, 'F'); return "First Leaf", L
def l2():
    # Umsteigen: von einem Blatt aufs nächste, ehe es zerfällt
    L = B(228, 30, 21); G = 21
    L.on(9, 'g'); L.box(18, 20, G-3, G-1, '#'); L.pit(21, 72); bl(L, ('r', 24, G-4), ('r', 42, G-3)); L.star(39, G-7); L.isl(57, 60, G-1, 2); L.put(58, G-2, 'j'); bl(L, ('z', 66, G-4)); L.on(81, 'ǵ'); L.on(93, 'C')
    L.box(102, 105, G-4, G-1, '#'); L.pit(106, 164); bl(L, ('r', 109, G-6)); L.star(117, G-10); bl(L, ('z', 129, G-8)); L.isl(135, 139, G-3, 2); L.put(137, G-4, 's'); bl(L, ('r', 143, G-6)); L.star(152, G-8); L.on(173, 'g'); L.on(182, 'C')
    L.on(191, 'ǵ'); L.box(200, 202, G-3, G-1, '#'); L.box(203, 207, G-6, G-1, '#'); L.put(205, G-7, 'j'); L.on(221, 'F'); return "Changing Leaves", L
def l3():
    # Abwärts durch die Eiche: Start oben, Rakete unten
    W, H = 46, 74; L = B(W, H, 68); G = 68
    L.box(0, 1, 0, G-1, '#'); L.box(W-2, W-1, 0, G-1, '#'); L.put(3, G-1, '.'); T = 12
    L.box(2, 14, T, T+1, '#'); L.put(5, T-1, 'S'); bl(L, ('z', 20, T+1)); L.box(26, 43, T+9, T+10, '#'); L.put(35, T+8, 'g'); L.star(41, T+3); L.put(42, T+8, 'C'); L.box(24, 25, T+9, T+16, '#')
    # rechte Kammer hinunter ist zu, also links am Pfosten vorbei
    bl(L, ('l', 21, T+11)); L.box(2, 8, T+15, T+16, '#'); L.star(4, T+12); L.put(6, T+14, 'C'); bl(L, ('r', 11, T+18)); L.isl(18, 19, T+23, 1); L.box(33, 43, T+24, T+25, '#'); L.put(39, T+23, 'ǵ'); L.put(42, T+23, 'C')
    bl(L, ('l', 30, T+26)); L.row(13, 17, T+34, '^'); L.box(2, 17, T+35, T+36, '#'); L.put(5, T+34, 'j'); L.put(9, T+34, 'C'); bl(L, ('z', 24, T+33)); L.star(30, T+43); L.box(31, 43, T+45, T+46, '#'); L.put(38, T+44, 's'); L.box(17, 27, T+50, T+51, '#'); L.put(26, T+49, 'g'); L.put(14, G-1, 'C'); L.put(38, G-1, 'F'); return "Down the Oak", L
def l4():
    # Eulenwald: gehen, stehen, gehen
    L = B(234, 26, 20); G = 20
    L.on(14, 'ǵ'); L.on(26, 'ǵ'); L.row(20, 21, G-1, '^'); L.pit(34, 42); L.isl(37, 39, G-1, 1); L.on(49, 'ǵ'); L.star(38, G-5); L.box(55, 57, G-2, G-1, '#'); L.on(66, 'C')
    L.pit(75, 98); bl(L, ('r', 78, G-3)); L.on(107, 'ǵ'); L.box(112, 114, G-3, G-1, '#'); L.box(115, 118, G-5, G-1, '#'); L.put(117, G-6, 'g'); L.star(117, G-9); L.on(126, 'ǵ'); L.on(136, 'C')
    L.row(145, 147, G-1, '^'); L.on(152, 'ǵ'); L.pit(159, 182); bl(L, ('r', 162, G-4)); L.isl(171, 172, G-6, 1); L.star(172, G-9); L.on(190, 'ǵ'); L.on(200, 's'); L.on(210, 'C'); L.on(219, 'ǵ'); L.on(229, 'F'); return "Night Watch", L
def l5():
    # Hin und zurück: Das linke Blatt bringt einen zum Stern auf der anderen Seite
    L = B(236, 32, 24); G = 24
    L.on(10, 'j'); L.pit(20, 58); L.isl(24, 27, G-2, 1); L.isl(31, 34, G-5, 1); L.put(33, G-6, 's'); bl(L, ('r', 38, G-7)); L.isl(50, 53, G-9, 1); bl(L, ('l', 47, G-11)); L.isl(26, 29, G-9, 1); L.star(27, G-11); L.isl(56, 58, G-3, 3); L.on(67, 'ǵ'); L.on(78, 'C')
    L.box(87, 90, G-4, G-1, '#'); L.box(91, 94, G-8, G-1, '#'); L.put(93, G-9, 'g'); L.pit(95, 140); bl(L, ('z', 99, G-9), ('r', 107, G-6)); L.blk(116, 117, G-9); L.star(117, G-11); L.isl(126, 129, G-4, 1); L.put(128, G-5, 'j'); bl(L, ('z', 134, G-6)); L.on(149, 'C')
    L.on(159, 'ǵ'); L.pit(168, 206); bl(L, ('r', 171, G-3)); L.isl(186, 188, G-5, 1); bl(L, ('l', 184, G-8)); L.isl(168, 170, G-9, 1); L.star(169, G-11); bl(L, ('r', 191, G-6)); L.on(214, 's'); L.on(222, 'C'); L.on(231, 'F'); return "There and Back", L
def l6():
    L = B(252, 34, 25); G = 25
    L.on(11, 'ǵ'); L.on(23, 'g'); L.box(30, 33, G-4, G-1, '#'); L.box(34, 38, G-8, G-1, '#'); L.put(36, G-9, 's'); L.pit(39, 90); bl(L, ('r', 42, G-9)); L.star(52, G-12); bl(L, ('r', 60, G-8)); L.isl(74, 77, G-9, 1); L.star(76, G-12); bl(L, ('z', 83, G-8)); L.on(99, 'C')
    L.box(108, 111, G-3, G-1, '#'); L.pit(112, 150); bl(L, ('z', 116, G-6)); L.isl(122, 126, G-1, 2); L.put(124, G-2, 'j'); L.isl(129, 130, G-4, 1); bl(L, ('r', 134, G-7)); L.isl(148, 150, G-4, 4); L.on(158, 'ǵ'); L.on(168, 'C')
    L.pit(177, 224); bl(L, ('r', 180, G-2)); L.blk(188, 189, G-6); L.star(189, G-8); bl(L, ('r', 197, G-3)); L.isl(213, 216, G-3, 1); L.put(215, G-4, 'g'); bl(L, ('z', 220, G-6)); L.on(232, 'C'); L.on(247, 'F'); return "Golden Hour", L
def lf():
    L = B(284, 27, 20); G = 20; L.box(8, 158, 0, 1, 'B')
    L.on(12, 'ǵ'); L.pit(21, 44); bl(L, ('r', 24, G-2)); L.star(32, G-6); L.on(53, 's'); L.on(63, 'C')
    L.box(72, 75, G-4, G-1, 'B'); L.pit(76, 120); bl(L, ('r', 79, G-5)); L.isl(94, 97, G-3, 1); L.put(96, G-4, 'g'); L.star(88, G-9); bl(L, ('r', 101, G-5)); L.on(129, 'C')
    L.on(139, 'ǵ'); L.row(146, 148, G-1, '^'); L.box(151, 153, G-3, G-1, 'B'); L.star(152, G-7); L.on(163, 'j'); L.tail(180); return "Hollow Oak", L
if __name__ == "__main__": save(27, "herbst", "eichenburg", [l1, l2, l3, l4, l5, l6, lf])
