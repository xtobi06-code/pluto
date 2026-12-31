"""Welt 21 · Amber Jungle: Harz an Wänden (ŵ), Langhälse (ļ), Flugsaurier (ź)."""
from bau import B, save
def harz(L, x, a, b):
    """Harz in Spalte x, Zeilen a bis b (die Wand steht daneben)."""
    for y in range(min(a, b), max(a, b)+1):
        if L.rows()[y][x] == '.': L.put(x, y, 'ŵ')
def hals(L, x, y): L.put(x, y, 'ļ')
def schacht(L, xl, xr, top, w=2, offen=4):
    """Schacht: links hängt die Wand (unten offen), rechts steht sie; oben geht es über die rechte hinaus."""
    G = L.G; L.box(xl-1, xl, top-3, G-1-offen, '#'); L.box(xr, xr+w-1, top, G-1, '#'); harz(L, xl+1, top, G-2-offen); harz(L, xr-1, top+1, G-3)
def l1():
    L = B(196, 28, 21); G = 21
    L.on(10, 'g'); L.box(20, 22, G-6, G-1, '#'); harz(L, 19, G-6, G-2); L.star(21, G-10); L.on(31, 's'); L.on(38, 'C')
    L.pit(45, 58); hals(L, 51, G-1); L.star(51, G-12); L.isl(66, 68, G-2, 2); L.on(75, 'j'); L.on(82, 'C')
    schacht(L, 91, 97, G-12, 3); L.isl(100, 108, G-12, 2); L.put(105, G-13, 'g'); L.isl(112, 114, G-8, 1); L.isl(118, 120, G-4, 1); L.on(127, 'ź', G-6); L.on(134, 'C')
    L.pit(142, 170); hals(L, 148, G-1); L.isl(154, 157, G-5, 1); hals(L, 163, G-3); L.star(156, G-8); L.isl(168, 170, G-2, 1); L.on(178, 's'); L.on(187, 'F'); return "Sticky Business", L
def l2():
    # von Kopf zu Kopf
    L = B(216, 27, 20); G = 20
    L.on(9, 'j'); L.pit(17, 52); hals(L, 23, G-1); hals(L, 33, G-3); hals(L, 43, G-1); L.star(33, G-15); L.isl(49, 52, G-1, 1); L.on(59, 'g'); L.on(68, 'C')
    L.box(76, 78, G-9, G-1, '#'); harz(L, 75, G-8, G-2); L.pit(79, 112); hals(L, 86, G-7); L.isl(92, 94, G-6, 1); L.put(93, G-7, 's'); hals(L, 101, G-5); L.isl(107, 109, G-3, 1); L.star(92, G-15); L.on(119, 'ź', G-6); L.on(127, 'C')
    L.pit(135, 166); hals(L, 141, G-2); L.box(147, 148, G-10, G-4, '#'); harz(L, 146, G-9, G-5); harz(L, 149, G-9, G-5); L.isl(152, 154, G-2, 1); hals(L, 160, G-1); L.star(151, G-6); L.on(173, 'g'); L.on(180, 'j'); L.isl(188, 190, G-3, 3); L.isl(191, 194, G-1, 1); L.on(206, 'F'); return "Neck and Neck", L
def l3():
    # hohler Baum: Harzschächte im Zickzack
    W, H = 50, 64; L = B(W, H, 59); G = 59
    L.box(0, 1, 5, G-1, '#'); L.box(W-2, W-1, 5, G-1, '#'); L.on(14, 'g')
    L.box(30, 31, G-14, G-1, '#'); L.box(23, 24, G-17, G-5, '#'); harz(L, 25, G-16, G-6); harz(L, 29, G-13, G-3); L.star(20, G-14); L.isl(18, 20, G-12, 1); L.isl(32, 40, G-14, 2); L.put(36, G-15, 'C'); harz(L, 22, G-14, G-6)
    harz(L, W-3, G-24, G-17); L.box(40, 41, G-28, G-19, '#'); harz(L, 42, G-27, G-20); L.star(44, G-29); L.isl(30, 39, G-22, 2); L.put(33, G-23, 's'); L.isl(20, 24, G-25, 1); L.put(21, G-26, 'C')
    hals(L, 14, G-27); L.isl(5, 8, G-33, 1); L.box(12, 13, G-46, G-37, '#'); harz(L, 2, G-45, G-35); harz(L, 11, G-45, G-38); L.star(6, G-47); L.isl(14, 22, G-46, 2); L.put(18, G-47, 'C')
    L.isl(27, 29, G-48, 1); L.box(34, 35, G-54, G-48, '#'); harz(L, 33, G-53, G-49); L.isl(36, 47, G-52, 2); L.put(40, G-53, 'j'); L.put(44, G-53, 'F'); return "Hollow Tree", L
def l4():
    # Schluchten: hinab und wieder hinauf
    L = B(222, 34, 26); G = 26
    L.box(0, 17, G-10, G-1, '#'); L.put(3, G-1, '#'); L.put(3, G-11, 'S'); L.put(11, G-11, 's'); harz(L, 18, G-9, G-3); L.box(27, 40, G-11, G-1, '#'); harz(L, 26, G-10, G-3); L.star(22, G-2); L.on(35, 'g', G-11); L.on(39, 'C', G-11)
    L.pit(41, 60); hals(L, 46, G-8); L.box(56, 62, G-14, G-1, '#'); harz(L, 55, G-13, G-5); L.star(50, G-18); L.on(60, 'j', G-14); L.on(72, 'ź', G-7); L.on(80, 'C')
    L.box(88, 90, G-6, G-1, '#'); harz(L, 87, G-6, G-2); L.pit(91, 122); hals(L, 97, G-5); L.box(104, 105, G-17, G-8, '#'); harz(L, 103, G-16, G-9); L.isl(104, 109, G-17, 1); L.put(107, G-18, 's'); L.star(104, G-20); hals(L, 116, G-9); L.box(123, 126, G-9, G-1, '#'); harz(L, 122, G-8, G-3); L.on(135, 'C')
    schacht(L, 144, 150, G-15, 2); L.isl(152, 156, G-15, 2); L.box(162, 163, G-20, G-8, '#'); harz(L, 161, G-19, G-9); L.isl(157, 160, G-6, 1); harz(L, 164, G-19, G-9); L.isl(166, 172, G-9, 2); L.on(178, 'g'); L.on(186, 'ź', G-6); L.on(196, 's'); L.on(211, 'F'); return "Sap Gorge", L
def l5():
    # Flugsaurier über offenem Sumpf
    L = B(232, 27, 20); G = 20
    L.on(12, 'ź', G-7); L.pit(22, 50); L.isl(27, 30, G-1, 1); L.isl(35, 37, G-2, 1); L.isl(42, 45, G-1, 1); L.on(37, 'ź', G-8); L.star(36, G-7); L.on(57, 'g'); L.on(66, 'C')
    L.box(74, 75, G-8, G-1, '#'); harz(L, 73, G-7, G-2); L.box(82, 83, G-15, G-6, '#'); harz(L, 81, G-14, G-7); harz(L, 76, G-7, G-3); L.star(79, G-2); L.isl(84, 92, G-10, 2); L.put(88, G-11, 'j'); L.isl(97, 100, G-6, 1); L.on(108, 'ź', G-8); L.on(118, 'C')
    L.pit(126, 160); hals(L, 132, G-1); L.isl(138, 140, G-8, 1); hals(L, 146, G-6); L.box(152, 153, G-13, G-5, '#'); harz(L, 151, G-12, G-6); harz(L, 154, G-12, G-6); L.isl(155, 160, G-2, 1); L.star(139, G-14); L.on(168, 's'); L.on(176, 'C')
    L.pit(184, 206); L.isl(189, 190, G-3, 1); L.isl(195, 197, G-5, 1); L.isl(202, 203, G-3, 1); L.on(196, 'ź', G-11); L.on(213, 'g'); L.on(222, 'F'); return "Wings of the Marsh", L
def l6():
    L = B(252, 32, 24); G = 24
    L.on(9, 'g'); L.box(17, 19, G-8, G-1, '#'); harz(L, 16, G-7, G-2); L.pit(20, 58); hals(L, 26, G-6); hals(L, 36, G-8); L.isl(42, 45, G-12, 1); L.put(44, G-13, 's'); hals(L, 52, G-8); L.star(44, G-18); L.box(59, 62, G-8, G-1, '#'); L.on(72, 'ź', G-6); L.on(80, 'C')
    schacht(L, 90, 95, G-16, 2); L.isl(97, 99, G-16, 1); L.box(104, 105, G-23, G-12, '#'); harz(L, 103, G-22, G-13); harz(L, 106, G-22, G-13); L.star(101, G-10); L.isl(100, 102, G-8, 1); L.isl(107, 116, G-13, 2); L.put(112, G-14, 'j'); L.isl(120, 122, G-9, 1); L.isl(126, 128, G-5, 1); L.on(135, 'g'); L.on(143, 'C')
    L.pit(150, 190); hals(L, 156, G-1); L.box(163, 164, G-12, G-7, '#'); harz(L, 162, G-11, G-8); hals(L, 170, G-5); L.isl(176, 178, G-3, 1); hals(L, 185, G-2); L.star(163, G-15); L.on(174, 'ź', G-13); L.on(198, 's'); L.on(207, 'C')
    L.box(216, 218, G-10, G-1, '#'); harz(L, 215, G-9, G-2); L.box(225, 226, G-13, G-5, '#'); harz(L, 219, G-9, G-3); harz(L, 224, G-12, G-6); L.isl(227, 232, G-10, 1); L.on(243, 'F'); return "Canopy Run", L
def lf():
    L = B(268, 28, 21); G = 21; L.box(8, 150, 0, 1, 'B')
    L.on(10, 'j'); L.box(20, 22, G-8, G-1, 'B'); harz(L, 19, G-7, G-2); L.pit(23, 48); hals(L, 29, G-5); L.box(36, 37, G-15, G-6, 'B'); harz(L, 35, G-14, G-7); harz(L, 38, G-14, G-7); hals(L, 43, G-2); L.star(40, G-13); L.on(56, 'g'); L.on(64, 'C')
    L.box(72, 73, 2, G-6, 'B'); L.box(80, 82, G-12, G-1, 'B'); harz(L, 74, G-14, G-7); harz(L, 79, G-11, G-3); L.star(75, G-16); L.pit(83, 104); L.isl(84, 88, G-9, 1); hals(L, 95, G-7); L.box(102, 106, G-5, G-1, 'B'); L.on(114, 'ź', G-6); L.on(122, 'C')
    L.pit(130, 146); hals(L, 138, G-1); L.box(136, 140, 2, G-12, 'B'); L.star(145, G-7); L.on(152, 's'); L.tail(164); c = 164+59; L.box(c-9, c-8, G-5, G-1, 'B'); L.box(c+8, c+9, G-5, G-1, 'B')
    for x in (c-10, c-7, c+7, c+10): harz(L, x, G-5, G-2)
    return "Fossil Keep", L
if __name__ == "__main__": save(21, "bernstein", "knochenburg", [l1, l2, l3, l4, l5, l6, lf])
