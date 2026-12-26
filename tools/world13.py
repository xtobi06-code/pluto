"""Welt 13 · Neon Drift: Gleitschienen (î, tragen schnell in Laufrichtung, Schwung bleibt beim Absprung), Zoomer (ï)."""
from bau import B, save
R = 'î'
def rail(L, a, b, y, hop=(), coins=()):
    """Schiene von a bis b in Höhe y; hop = Stacheln darauf, coins = Münzen darüber."""
    L.row(a, b, y, R)
    for x in hop: L.put(x, y-1, '^')
    for x in coins: L.put(x, y-1, 'o')
def l1():
    L = B(210, 20, 16); G = 16
    L.coins(8, 12, G-1); L.pit(17, 33); rail(L, 16, 32, G-1, coins=(20, 23, 26)); L.on(39, 'ï'); L.box(46, 47, G-2, G-1, '#'); L.on(52, 'g')
    L.pit(58, 86); rail(L, 57, 70, G-2, hop=(65,), coins=(61,)); rail(L, 76, 87, G-2, coins=(79, 82)); L.star(73, G-6); L.on(92, 'C')
    L.on(98, 'ï'); L.box(104, 106, G-3, G-1, '#'); L.pit(111, 143); rail(L, 110, 120, G-1); rail(L, 125, 134, G-4, coins=(127, 129, 131)); L.star(131, G-8); L.isl(139, 141, G-2, 2); L.put(136, 7, 'u')
    L.on(148, 'C'); L.on(154, 'ï'); L.pit(161, 187); rail(L, 160, 186, G-1, hop=(168, 176), coins=(172, 180)); rail(L, 170, 178, G-6); L.star(177, G-8); L.on(192, 'g'); L.on(202, 'F'); return "First Glide", L
def l2():
    L = B(224, 23, 18); G = 18
    L.on(10, 'g'); L.isl(16, 18, G-3, 3); L.pit(22, 60); rail(L, 20, 32, G-5, coins=(24, 26, 28)); rail(L, 38, 46, G-8); rail(L, 50, 60, G-4, coins=(53, 55)); L.star(42, G-11); L.put(48, 6, 'u')
    L.on(65, 'ï'); L.on(71, 'C'); L.box(77, 79, G-4, G-1, '#'); L.pit(84, 126); rail(L, 80, 92, G-5, hop=(88,)); L.mp(98, G-3, 96, 105); rail(L, 108, 118, G-4, coins=(110, 113)); L.star(100, G-9); L.isl(122, 126, G-2, 2); L.blk(99, 101, G-7, '-')
    L.on(131, 'j'); L.on(136, 'C'); L.box(142, 172, 0, 8, '#'); L.pit(143, 171); rail(L, 142, 172, G-2, hop=(150, 158, 165)); L.row(144, 170, 9, 'v'); L.star(161, G-6); L.coins(152, 156, G-3)
    L.on(178, 'ï'); L.on(184, 's'); L.pit(190, 210); rail(L, 189, 197, G-2); L.put(200, 7, 'u'); L.blk(203, 206, G-4); L.on(217, 'F'); return "Skyline", L
def l3():
    # Schacht nach oben: Schienen im Zickzack, jede Wende über eine Wandstufe
    W, H = 96, 46; L = B(W, H, 43); G = 43
    L.box(34, W-1, 8, G-1, '#'); L.on(9, 'g'); L.blk(15, 18, G-3); rail(L, 21, 30, G-5, coins=(24, 26)); L.isl(31, 33, G-8, 1); L.put(32, G-9, 'o'); rail(L, 12, 27, G-10, hop=(19,), coins=(23, 15)); L.isl(3, 8, G-12, 1); L.put(5, G-13, 'C'); L.star(24, G-13)
    L.blk(10, 12, G-15); rail(L, 15, 27, G-17, hop=(22,)); L.isl(30, 33, G-19, 1); L.put(32, G-20, 'j'); L.blk(25, 27, G-21); rail(L, 9, 22, G-23, coins=(12, 14, 16)); L.isl(2, 5, G-25, 1); L.star(3, G-28); L.blk(7, 10, G-28); L.put(20, G-27, 'u')
    L.isl(13, 16, G-30, 1); L.put(15, G-31, 'C'); rail(L, 19, 32, G-33, coins=(23, 26, 29)); L.put(38, 7, 'ï'); L.put(46, 7, 's'); L.box(52, 78, 8, 15, '.'); L.row(52, 78, 15, '^'); rail(L, 51, 62, 7, hop=(58,)); rail(L, 67, 79, 6, coins=(70, 72)); L.star(65, 2); L.put(84, 7, 'ï'); L.put(91, 7, 'F'); return "Skyrail", L
def l4():
    L = B(232, 22, 17); G = 17
    L.on(9, 'ï'); L.on(17, 'g'); L.pit(23, 57); rail(L, 22, 34, G-1, hop=(30,)); rail(L, 40, 58, G-1, hop=(46, 53)); L.coins(34, 40, G-5, 2); L.star(37, G-9); L.blk(35, 38, G-6, '-')
    L.on(63, 'C'); L.box(69, 98, 0, 7, '#'); L.row(70, 97, G, '>'); L.on(76, 'ï'); L.put(80, 8, 'n'); L.on(85, 's'); L.put(91, 8, 'n'); L.star(83, G-5)
    L.pit(103, 141); rail(L, 102, 112, G-3); L.vp(116, G-5, G-10, G-1); rail(L, 121, 131, G-7, coins=(124, 126, 128)); L.isl(136, 138, G-4, 1); L.put(133, 6, 'u'); L.on(146, 'j'); L.on(152, 'C')
    L.pit(158, 206); rail(L, 157, 168, G-1); rail(L, 173, 180, G-3, coins=(175, 177)); rail(L, 185, 192, G-5); rail(L, 197, 207, G-2, hop=(203,)); L.star(195, G-9); L.put(183, 7, 'u'); L.on(212, 'ï'); L.on(224, 'F'); return "Express Line", L
def l5():
    L = B(238, 24, 19); G = 19
    L.on(9, 'ï'); L.box(15, 17, G-3, G-1, '#'); L.pit(22, 62); L.box(24, 60, 0, 8, '#'); L.row(26, 58, 9, 'v'); rail(L, 20, 36, G-3, hop=(27, 33), coins=(30,)); rail(L, 41, 62, G-3, hop=(47, 53, 58), coins=(50,)); L.star(38, G-7)
    L.on(67, 's'); L.on(72, 'C'); L.pit(78, 116); rail(L, 77, 86, G-1); L.mp(91, G-3, 89, 98); rail(L, 101, 108, G-6); L.isl(112, 115, G-4, 1); L.put(114, G-5, 'ï'); L.star(104, G-11); L.blk(103, 106, G-9, '-'); L.put(95, 8, 'u')
    L.on(122, 'j'); L.on(127, 'C'); L.box(133, 158, 0, 10, '#'); L.row(134, 157, G, '<'); L.on(139, 'ï'); L.on(147, 'g'); L.on(154, 'ï'); L.blk(143, 146, G-4); L.star(145, G-6)
    L.pit(164, 214); rail(L, 163, 171, G-2); rail(L, 176, 182, G-5); rail(L, 187, 193, G-8, coins=(189, 191)); rail(L, 198, 204, G-5); L.isl(208, 211, G-3, 1); L.put(185, 6, 'u'); L.put(196, 8, 'u'); L.on(219, 'ï'); L.on(230, 'F'); return "Rush Hour", L
def l6():
    L = B(262, 24, 19); G = 19
    L.on(8, 's'); L.on(14, 'ï'); L.pit(20, 70); rail(L, 19, 30, G-1, hop=(26,)); rail(L, 35, 42, G-4); rail(L, 47, 55, G-7, hop=(52,)); rail(L, 60, 71, G-3, hop=(67,), coins=(63,)); L.star(45, G-11); L.put(58, 6, 'u')
    L.on(76, 'C'); L.box(82, 112, 0, 9, '#'); L.pit(83, 111); rail(L, 82, 112, G-2, hop=(89, 95, 101, 107)); L.row(84, 110, 10, 'v'); L.star(98, G-6); L.on(118, 'ï'); L.on(124, 'j'); L.on(130, 'C')
    L.pit(136, 184); rail(L, 135, 144, G-2); L.vp(148, G-4, G-10, G); rail(L, 153, 161, G-9, coins=(155, 157, 159)); L.isl(166, 168, G-6, 1); L.put(167, G-7, 's'); rail(L, 172, 185, G-3, hop=(178,)); L.star(164, G-12); L.put(170, 7, 'u')
    L.on(190, 'ï'); L.on(196, 'C'); L.pit(202, 238); rail(L, 201, 208, G-1); rail(L, 213, 219, G-4); rail(L, 224, 229, G-7); L.isl(234, 236, G-4, 1); L.put(222, 6, 'u'); L.on(243, 'ï'); L.on(254, 'F'); return "Full Throttle", L
def lf():
    L = B(272, 23, 18); G = 18; L.box(8, 150, 0, 1, 'B')
    L.on(8, 'ï'); L.pit(14, 50); rail(L, 13, 25, G-1, hop=(21,)); rail(L, 30, 37, G-4, coins=(32, 34)); rail(L, 42, 51, G-2, hop=(47,)); L.star(28, G-8)
    L.on(56, 's'); L.on(61, 'C'); L.box(67, 95, 2, 9, 'B'); L.row(68, 94, G, '>'); L.on(74, 'ï'); L.row(80, 82, G-1, '^'); L.on(88, 'ï'); L.star(81, G-5); L.on(101, 'C')
    L.pit(107, 143); rail(L, 106, 116, G-2, hop=(112,)); L.mp(121, G-3, 119, 128); rail(L, 131, 144, G-4, hop=(138,)); L.put(125, 6, 'u'); L.coins(120, 127, G-7, 2)
    L.on(150, 'ï'); L.on(157, 'ï'); L.tail(164, plats=[(49, 53, G-4, '-'), (57, 61, G-7, '-'), (66, 69, G-4, '-')]); L.star(164+59, G-9); return "Voltage Tower", L
if __name__ == "__main__": save(13, "neon", "neonburg", [l1, l2, l3, l4, l5, l6, lf])
