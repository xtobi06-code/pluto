"""Welt 22 · Starlight Circus: Ball (ŭ), Feuerreifen (ů), Robbe (ŷ). Reifen in Zeile G-4: durchrollen, G-5: hindurchspringen."""
from bau import B, save
def ball(L, x, g=None): L.put(x, (g or L.G)-1, 'ŭ')
def reif(L, x, y): L.put(x, y, 'ů')
def st(L, a, b, g=None): L.row(a, b, (g or L.G)-1, '^')
def l1():
    L = B(204, 23, 17); G = 17
    L.on(10, 'g'); ball(L, 17); st(L, 21, 36); L.star(29, G-7); L.box(41, 43, G-2, G-1, '#'); L.on(50, 'C')
    ball(L, 57); st(L, 61, 84); reif(L, 68, G-4); reif(L, 77, G-5); L.coins(66, 80, G-6, 7); L.box(89, 91, G-3, G-1, '#'); L.star(72, G-6); L.on(98, 'ŷ'); L.on(108, 'C')
    L.box(116, 134, G-4, G-1, '#'); L.isl(113, 114, G-2, 1); ball(L, 119, G-4); L.row(124, 128, G-5, '^'); st(L, 135, 160); L.box(150, 151, G-7, G-6, '#'); L.row(150, 151, G-5, 'v'); L.star(143, G-6); L.box(166, 168, G-2, G-1, '#'); L.on(176, 'ŷ'); L.on(184, 'j'); L.on(195, 'F'); return "Roll Up, Roll Up", L
def l2():
    # Reifen in Folge, der Ball rollt unten weiter
    L = B(220, 25, 19); G = 19
    L.on(9, 's'); ball(L, 16); st(L, 20, 54); reif(L, 27, G-5); reif(L, 36, G-4); reif(L, 45, G-5); L.isl(38, 40, G-7, 1); L.star(39, G-9); L.box(59, 60, G-3, G-1, '#'); L.on(67, 'ŷ'); L.on(76, 'C')
    L.pit(84, 112); L.isl(84, 88, G-1, 2); ball(L, 86, G-1); L.row(89, 111, G-1, '-'); L.row(96, 104, G-2, '^'); reif(L, 93, G-6); reif(L, 107, G-6); L.star(100, G-8); L.on(120, 'g'); L.on(128, 'C')
    L.box(136, 142, G-8, G-1, '#'); L.isl(133, 134, G-3, 1); L.isl(130, 131, G-6, 1); ball(L, 139, G-8); L.box(143, 150, G-6, G-1, '#'); L.row(145, 149, G-7, '^'); L.box(151, 158, G-4, G-1, '#'); L.row(153, 157, G-5, '^'); L.box(159, 166, G-2, G-1, '#'); L.row(161, 165, G-3, '^'); st(L, 167, 178); reif(L, 172, G-5); L.star(155, G-10); L.box(184, 185, G-2, G-1, '#'); L.on(192, 'ŷ'); L.on(200, 'j'); L.on(211, 'F'); return "Hoop Dreams", L
def l3():
    # Zirkuskuppel: auf jeder Etage ein Ball
    W, H = 54, 58; L = B(W, H, 53); G = 53
    L.box(0, 1, 5, G-1, '#'); L.box(W-2, W-1, 5, G-1, '#'); ball(L, 10); st(L, 14, 40); reif(L, 27, G-5); L.isl(43, 45, G-3, 1); L.isl(47, 51, G-6, 1); L.put(49, G-7, 'C')
    y = G-9; L.isl(8, 45, y, 1); ball(L, 42, y); L.row(18, 37, y-1, '^'); L.box(28, 29, y-6, y-5, '#'); L.row(28, 29, y-4, 'v'); L.star(23, y-6); L.isl(2, 5, y-3, 1)
    y2 = y-10; L.isl(9, 12, y-6, 1); L.put(10, y-7, 'C'); L.isl(14, 51, y2, 1); ball(L, 18, y2); L.row(23, 34, y2-1, '^'); reif(L, 28, y2-5); L.put(42, y2-1, 'ŷ'); L.star(47, y2-6)
    for q, r in ((16, G-6), (33, G-6), (20, y-5), (32, y-8), (38, y2-4)): L.coins(q, q+6, r, 4)
    y3 = y2-11; L.isl(48, 51, y2-4, 1); L.isl(42, 45, y2-7, 1); L.put(43, y2-8, 'C'); L.isl(2, 39, y3, 1); ball(L, 36, y3); L.row(20, 32, y3-1, '^'); reif(L, 26, y3-4); L.star(26, y3-7); L.row(12, 14, y3-1, '^'); L.put(5, y3-1, 'F'); return "Under the Big Top", L
def l4():
    # Robbenparade
    L = B(224, 24, 18); G = 18
    L.on(11, 'ŷ'); L.isl(17, 20, G-5, 1); L.star(18, G-8); L.on(25, 'ŷ'); L.pit(33, 45); L.isl(37, 40, G-2, 2); L.put(38, G-3, 'ŷ'); L.on(52, 'g'); L.on(60, 'C')
    ball(L, 67); st(L, 71, 100); L.isl(78, 81, G-6, 1); L.put(79, G-7, 'ŷ'); reif(L, 89, G-5); L.isl(94, 95, G-7, 1); L.star(94, G-9); L.box(105, 106, G-3, G-1, '#'); L.on(114, 's'); L.on(122, 'C')
    L.box(129, 132, G-3, G-1, '#'); L.box(133, 137, G-6, G-1, '#'); L.put(135, G-7, 'ŷ'); L.pit(138, 162); L.isl(142, 144, G-4, 1); L.isl(149, 153, G-6, 1); L.put(151, G-7, 'ŷ'); L.star(151, G-11); L.isl(158, 160, G-3, 1); L.on(170, 'C'); ball(L, 177); st(L, 181, 194); L.box(187, 188, G-7, G-6, '#'); L.row(187, 188, G-5, 'v'); L.box(199, 200, G-2, G-1, '#'); L.on(206, 'ŷ'); L.on(216, 'F'); return "Seal Parade", L
def l5():
    # hoch und runter: Ball fällt über Stufen, Mauern dazwischen
    L = B(238, 28, 21); G = 21
    L.on(9, 'j'); L.box(18, 30, G-9, G-1, '#'); L.isl(15, 16, G-3, 1); L.isl(12, 13, G-6, 1); ball(L, 22, G-9); L.pit(31, 60); L.row(33, 40, G-6, '-'); L.row(36, 39, G-7, '^'); L.row(44, 51, G-4, '-'); L.row(47, 50, G-5, '^'); L.row(54, 60, G-1, '-'); reif(L, 42, G-9); L.star(48, G-10); L.on(68, 'C')
    ball(L, 76); st(L, 80, 122); L.box(88, 90, G-7, G-6, '#'); L.row(88, 90, G-5, 'v'); reif(L, 98, G-5); L.box(105, 107, G-7, G-6, '#'); L.row(105, 107, G-5, 'v'); reif(L, 115, G-4); L.star(106, G-9); L.box(127, 128, G-3, G-1, '#'); L.on(135, 'ŷ'); L.on(144, 'C')
    L.box(152, 154, G-5, G-1, '#'); L.isl(149, 150, G-2, 1); L.pit(155, 196); L.row(155, 196, G-5, '-'); ball(L, 157, G-5); L.row(162, 170, G-6, '^'); L.row(176, 190, G-6, '^'); reif(L, 166, G-10); reif(L, 173, G-9); reif(L, 183, G-10); L.star(180, G-13); L.box(197, 200, G-7, G-1, '#'); L.on(208, 'g'); L.on(215, 'ŷ'); L.on(228, 'F'); return "High Wire", L
def l6():
    L = B(258, 28, 21); G = 21
    L.on(10, 'ŷ'); ball(L, 18); st(L, 22, 60); reif(L, 30, G-4); L.isl(35, 37, G-7, 1); reif(L, 42, G-5); L.put(47, 5, 'u'); reif(L, 53, G-5); L.star(36, G-9); L.box(65, 67, G-4, G-1, '#'); L.isl(62, 63, G-2, 1); L.on(74, 'C')
    L.box(82, 90, G-7, G-1, '#'); L.isl(79, 80, G-3, 1); L.isl(76, 77, G-5, 1); ball(L, 85, G-7); L.box(91, 104, G-4, G-1, '#'); L.row(93, 103, G-5, '^'); L.pit(105, 134); L.row(105, 118, G-2, '-'); L.row(108, 116, G-3, '^'); reif(L, 112, G-7); L.isl(122, 125, G-1, 2); L.put(124, G-2, 'ŷ'); L.isl(130, 131, G-3, 1); L.star(98, G-11); L.on(142, 's'); L.on(150, 'C')
    L.box(158, 210, 0, G-9, '#'); L.row(160, 208, G-8, 'v'); ball(L, 160); st(L, 164, 206); reif(L, 172, G-4); reif(L, 182, G-5); L.box(190, 191, G-7, G-6, '#'); reif(L, 199, G-5); L.star(182, G-5); L.box(212, 214, G-3, G-1, '#'); L.on(222, 'C'); L.on(230, 'ŷ'); L.on(238, 'j'); L.on(249, 'F'); return "Grand Parade", L
def lf():
    L = B(272, 25, 18); G = 18; L.box(8, 150, 0, 1, 'B')
    L.on(9, 'ŷ'); ball(L, 17); st(L, 21, 46); reif(L, 28, G-5); L.box(34, 36, G-7, G-6, 'B'); L.row(34, 36, G-5, 'v'); reif(L, 42, G-4); L.star(35, G-9); L.box(51, 52, G-3, G-1, 'B'); L.on(59, 's'); L.on(68, 'C')
    L.box(76, 80, G-6, G-1, 'B'); L.isl(73, 74, G-2, 1); L.isl(70, 71, G-4, 1); ball(L, 78, G-6); L.pit(81, 114); L.row(81, 93, G-5, '-'); L.row(84, 91, G-6, '^'); reif(L, 88, G-10); L.row(98, 111, G-2, '-'); L.row(101, 109, G-3, '^'); reif(L, 105, G-6); L.star(92, G-9); L.on(122, 'ŷ'); L.on(131, 'C')
    ball(L, 138); st(L, 142, 160); L.box(146, 158, 2, G-8, 'B'); L.row(146, 158, G-7, 'v'); reif(L, 152, G-4); L.star(152, G-4); L.box(165, 166, G-2, G-1, '#'); L.tail(166); return "Big Top", L
if __name__ == "__main__": save(22, "zirkus", "zirkusburg", [l1, l2, l3, l4, l5, l6, lf])
