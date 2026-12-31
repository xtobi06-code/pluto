"""Welt 23 · Neon Arcade: Prallköpfe (ą), Flipperarme (ę Gelenk links, ł Gelenk rechts), Flackerling (ħ)."""
from bau import B, save
def kopf(L, *pts):
    for x, y in pts: L.put(x, y, 'ą')
def flip(L, x, y, d=1): L.put(x, y, 'ę' if d > 0 else 'ł')
def l1():
    L = B(200, 25, 19); G = 19
    L.on(10, 'g'); L.pit(19, 31); kopf(L, (25, G+1)); L.star(25, G-5); L.on(38, 'ħ'); L.on(48, 'C')
    L.pit(55, 82); kopf(L, (60, G), (66, G), (72, G-1), (78, G)); L.coins(60, 74, G-5, 7); L.star(72, G-6); L.on(89, 's'); L.isl(94, 96, G-2, 2); L.on(102, 'C')
    L.box(114, 118, G-8, G-1, '#'); flip(L, 108, G-1); L.isl(112, 113, G-4, 1); L.on(116, 'j', G-8); L.pit(119, 146); kopf(L, (125, G-5), (133, G-3)); L.isl(139, 142, G-2, 2); L.star(129, G-9); L.on(153, 'ħ'); L.on(164, 'g'); L.isl(172, 174, G-3, 3); L.on(188, 'F'); return "Insert Coin", L
def l2():
    # Flippertreppe: von Arm zu Arm
    L = B(214, 30, 23); G = 23
    L.on(9, 's'); flip(L, 17, G-1); L.isl(24, 28, G-7, 1); L.put(27, G-8, 'g'); flip(L, 31, G-7); L.isl(38, 42, G-13, 1); L.star(40, G-17); L.isl(47, 49, G-9, 1); L.isl(53, 55, G-5, 1); L.on(61, 'ħ'); L.on(70, 'C')
    L.pit(78, 112); flip(L, 79, G-1); L.isl(87, 88, G-5, 1); flip(L, 94, G-2, -1); L.isl(97, 99, G-8, 1); L.put(98, G-9, 's'); kopf(L, (104, G-2)); L.isl(109, 111, G-4, 1); L.star(91, G-10); L.on(119, 'j'); L.on(128, 'C')
    L.box(136, 138, G-12, G-1, '#'); flip(L, 131, G-1); L.isl(133, 135, G-6, 1); kopf(L, (133, G-12)); L.star(137, G-15); L.pit(139, 160); flip(L, 141, G-6); L.isl(149, 151, G-10, 1); kopf(L, (156, G-5)); L.on(168, 'ħ'); L.on(178, 'g'); L.isl(186, 189, G-2, 2); L.on(203, 'F'); return "Flip and Fly", L
def l3():
    # im Automaten hinauf
    W, H = 46, 62; L = B(W, H, 57); G = 57
    L.box(0, 1, 5, G-1, '#'); L.box(W-2, W-1, 5, G-1, '#'); L.on(12, 'j'); flip(L, 20, G-1); L.isl(28, 33, G-7, 1); L.put(31, G-8, 'C'); kopf(L, (38, G-8)); L.star(42, G-12); L.isl(20, 23, G-11, 1); flip(L, 17, G-11, -1)
    L.isl(5, 9, G-18, 1); L.put(6, G-19, 'ħ'); kopf(L, (13, G-20), (20, G-22)); L.isl(26, 30, G-22, 1); L.put(28, G-23, 'C'); L.star(17, G-28); flip(L, 33, G-22); L.isl(39, 43, G-28, 1); L.isl(31, 34, G-31, 1)
    kopf(L, (25, G-31), (18, G-33)); L.isl(9, 13, G-34, 1); L.put(11, G-35, 'C'); flip(L, 6, G-37, -1); L.isl(3, 6, G-37, 1); L.isl(13, 16, G-41, 1); flip(L, 18, G-41); L.star(26, G-49); L.isl(26, 43, G-46, 2); L.put(33, G-47, 'g'); L.put(40, G-47, 'F'); return "Inside the Machine", L
def l4():
    # Flackerlinge auf schmalen Stegen
    L = B(222, 25, 19); G = 19
    L.on(12, 'ħ'); L.on(22, 'ħ'); L.pit(32, 58); L.isl(35, 38, G-1, 2); L.isl(42, 47, G-3, 2); L.put(42, G-4, 'ħ'); L.isl(52, 54, G-1, 2); L.star(45, G-8); L.on(66, 'C')
    L.pit(74, 104); kopf(L, (79, G)); L.isl(84, 86, G-4, 1); kopf(L, (90, G-6), (96, G-3)); L.star(93, G-11); L.isl(101, 103, G-1, 1); L.on(111, 's'); L.on(118, 'ħ'); L.on(130, 'C')
    L.box(138, 141, G-3, G-1, '#'); L.pit(142, 176); L.isl(144, 150, G-3, 1); L.put(145, G-4, 'ħ'); L.isl(153, 154, G-6, 1); L.isl(157, 163, G-8, 1); L.put(158, G-9, 'ħ'); kopf(L, (168, G-5)); L.isl(173, 176, G-4, 4); L.star(168, G-10); L.on(184, 'j'); L.on(193, 'ħ'); L.on(210, 'F'); [L.coins(q, q+4, r, 3) for q, r in ((16, G-4), (27, G-3), (35, G-4), (43, G-6), (62, G-3), (78, G-4), (90, G-10), (107, G-3), (124, G-3), (146, G-6), (159, G-11), (188, G-3))]; return "Night Shift", L
def l5():
    # Prallgasse: Köpfe über Stacheln, niedrige Decke
    L = B(232, 26, 20); G = 20
    L.on(9, 'g'); L.row(18, 36, G-1, '^'); kopf(L, (21, G-3), (27, G-4), (33, G-3)); L.star(30, G-9); L.on(44, 'ħ'); L.on(54, 'C')
    L.box(62, 92, 0, G-12, '#'); L.row(63, 91, G-11, 'v'); L.pit(64, 90); kopf(L, (69, G+1), (84, G+1)); L.isl(75, 78, G-1, 1); L.star(77, G-5); L.on(98, 's'); L.on(106, 'C')
    flip(L, 114, G-1); L.box(121, 123, G-7, G-1, '#'); L.pit(124, 164); kopf(L, (130, G-4), (137, G-6), (144, G-4)); L.isl(150, 152, G-6, 1); flip(L, 154, G-6); L.isl(161, 164, G-11, 1); L.star(137, G-11); L.on(172, 'C'); L.on(180, 'ħ'); L.row(190, 200, G-1, '^'); kopf(L, (195, G-3)); L.on(207, 'j'); L.on(220, 'F'); return "Bumper Alley", L
def l6():
    L = B(250, 32, 25); G = 25
    L.on(10, 'ħ'); flip(L, 20, G-1); L.box(27, 30, G-8, G-1, '#'); L.pit(31, 66); kopf(L, (37, G-6), (44, G-8)); L.isl(50, 53, G-9, 1); L.put(52, G-10, 's'); flip(L, 55, G-9, 1); L.isl(62, 65, G-14, 1); L.star(64, G-18); L.star(41, G-13); L.on(74, 'g'); L.on(82, 'C')
    L.box(90, 92, G-15, G-1, '#'); flip(L, 85, G-1); L.isl(87, 89, G-7, 1); kopf(L, (86, G-12)); L.pit(93, 130); flip(L, 95, G-9); L.isl(103, 105, G-14, 1); kopf(L, (110, G-9), (117, G-7)); L.isl(123, 126, G-5, 1); L.put(124, G-6, 'j'); L.on(138, 'ħ'); L.on(149, 'C')
    L.box(156, 196, 0, G-13, '#'); L.row(157, 195, G-12, 'v'); L.pit(158, 194); kopf(L, (163, G)); L.isl(169, 171, G-2, 1); kopf(L, (177, G)); L.isl(183, 185, G-2, 1); L.star(170, G-7); kopf(L, (190, G+1)); L.on(202, 's'); L.on(212, 'ħ'); L.isl(224, 226, G-3, 3); L.on(238, 'F'); return "Extra Ball", L
def lf():
    L = B(270, 27, 20); G = 20; L.box(8, 146, 0, 1, 'B')
    L.on(10, 'ħ'); L.pit(21, 46); kopf(L, (26, G), (33, G-2), (40, G)); L.star(33, G-7); L.on(54, 's'); L.on(63, 'C')
    flip(L, 70, G-1); L.box(77, 80, G-8, G-1, 'B'); L.pit(81, 112); L.isl(85, 89, G-8, 1); L.put(86, G-9, 'ħ'); kopf(L, (95, G-5)); L.isl(101, 103, G-6, 1); L.star(95, G-10); flip(L, 105, G-3); L.on(120, 'g'); L.on(129, 'C')
    L.row(136, 150, G-1, '^'); kopf(L, (139, G-3), (146, G-4)); L.star(143, G-8); L.on(157, 'j'); L.tail(166); return "Tilt Tower", L
if __name__ == "__main__": save(23, "arcade", "arcadeburg", [l1, l2, l3, l4, l5, l6, lf])
