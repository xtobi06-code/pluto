"""Welt 12 · Prism Nova (Finale): Wendeblöcke (ó zuerst fest, ô zuerst offen; jeder Absprung schaltet um), Glints (¥), dazu alles Gelernte."""
from bau import B, save
X, Y = 'ó', 'ô'
def l1():
    L = B(186, 20, 16); G = 16
    L.coins(8, 14, G-1, 2); L.blk(18, 21, G-3, Y); L.coins(18, 21, G-4); L.on(27, 'g'); L.pit(33, 41); L.blk(35, 39, G-1, Y)     # Absprung macht die Brücke fest
    L.on(47, 'C'); L.on(53, '¥'); L.pit(60, 80); L.blk(62, 65, G-1, Y); L.blk(68, 71, G-2, X); L.blk(74, 77, G-1, Y); L.coins(68, 71, G-4); L.blk(68, 70, G-6, Y); L.star(69, G-8)
    L.on(86, '¥'); L.box(92, 93, G-3, G-1, '#'); L.on(98, 'j'); L.on(103, 'C'); L.pit(108, 128); L.blk(108, 111, G, X); L.blk(114, 117, G-1, Y); L.blk(120, 123, G-2, X); L.blk(126, 128, G-1, Y); L.star(119, G+1); L.isl(118, 120, G+2, 1); L.put(119, 7, 'u')
    L.on(134, '¥'); L.on(141, 's'); L.box(147, 156, 0, 9, '#'); L.blk(148, 151, G-3, X); L.star(150, G-5); L.on(154, '¥'); L.on(163, 'g'); L.on(177, 'F'); return "First Light", L
def l2():
    L = B(204, 22, 17); G = 17
    L.on(10, '¥'); L.box(16, 17, G-3, G-1, '#'); L.pit(22, 46)
    for i, (x, y) in enumerate(((23, G-1), (28, G-3), (33, G-5), (38, G-3), (43, G-1))): L.blk(x, x+2, y, X if i % 2 else Y)
    L.star(34, 7); L.coins(28, 30, 11); L.coins(38, 40, 11); L.on(52, 's'); L.on(57, 'C'); L.on(63, '¥'); L.on(69, 'm'); L.isl(73, 80, 9, 1); L.put(76, 8, '¥'); L.star(80, 8); L.coins(73, 75, 8)
    L.pit(86, 118); L.mp(88, G-2, 86, 98); L.blk(100, 102, G-3, Y); L.blk(105, 107, G-4, X); L.put(103, 9, 'u'); L.mp(110, G-3, 109, 119); L.coins(100, 107, 10, 2)
    L.on(124, 'C'); L.on(130, 'j'); L.on(136, '¥'); L.box(142, 162, 0, 10, '#'); L.row(144, 160, G-1, '^'); L.blk(144, 147, G-3, Y); L.blk(150, 153, G-3, X); L.blk(156, 159, G-3, Y); L.star(152, 12)
    L.on(169, '¥'); L.on(176, 's'); L.box(181, 182, G-4, G-1, '#'); L.on(194, 'F'); return "Mirror Steps", L
def l3():
    W, H = 104, 42; L = B(W, H, 39); G = 39
    L.box(40, W-1, 6, G-1, '#'); L.on(9, '¥'); L.blk(14, 17, 36, Y); L.blk(20, 23, 33, X); L.blk(26, 29, 30, Y); L.isl(33, 39, 28, 1); L.put(36, 27, '¥'); L.put(39, 27, 'C'); L.coins(20, 23, 32)
    L.blk(27, 30, 25, Y); L.blk(21, 24, 22, X); L.isl(11, 17, 20, 1); L.put(13, 19, '¥'); L.star(4, 17); L.blk(4, 6, 19, Y); L.blk(18, 21, 16, Y); L.blk(24, 27, 13, X); L.isl(31, 36, 12, 1); L.put(35, 11, 'C'); L.star(38, 23)
    L.blk(26, 28, 9, Y); L.blk(31, 33, 7, X); L.isl(18, 22, 7, 1); L.star(19, 6); L.put(21, 6, 'o')
    L.put(45, 5, '¥'); L.box(51, 76, 6, 11, '.'); L.row(51, 76, 11, '^'); L.blk(52, 54, 6, Y); L.blk(57, 59, 5, X); L.blk(62, 64, 4, Y); L.blk(67, 69, 5, X); L.blk(72, 74, 6, Y); L.coins(57, 69, 2, 3)
    L.put(82, 5, 's'); L.put(88, 5, '¥'); L.put(97, 5, 'F'); return "Crystal Climb", L
def l4():
    L = B(214, 23, 18); G = 18
    L.on(10, '¥'); L.pit(16, 46); L.put(20, 8, 'à'); L.blk(26, 29, G-3, X); L.put(34, 8, 'à'); L.blk(40, 43, G-2, Y); L.star(28, 7); L.coins(26, 29, G-6)
    L.on(51, '¥'); L.on(57, 'C'); L.pit(63, 96); L.blk(63, 66, G-1, 'è'); L.blk(68, 71, G-2, 'é'); L.blk(74, 77, G-3, Y); L.blk(80, 83, G-4, X); L.blk(86, 89, G-2, 'è'); L.blk(91, 94, G-1, 'é'); L.star(82, 8); L.blk(80, 83, 10, Y); L.put(79, 8, 'u')
    L.on(101, 's'); L.on(107, 'C'); L.pit(112, 140); L.isl(115, 116, G-1, 5); L.put(115, G-2, 'ò'); L.blk(121, 124, 9, X); L.blk(127, 130, 9, Y); L.isl(134, 136, 11, 1); L.put(135, 10, '¥'); L.star(126, 5); L.coins(121, 130, 6, 3)
    L.on(145, '¥'); L.on(151, 'm'); L.box(155, 156, G-8, G-1, '#'); L.pit(163, 192); L.put(169, 12, 'ì'); L.blk(177, 179, G-4, Y); L.put(185, 9, 'á'); L.coins(177, 179, 11)
    L.on(197, '¥'); L.on(205, 'F'); return "Remix", L
def l5():
    L = B(216, 23, 18); G = 18
    L.on(9, '¥'); L.box(15, 40, 0, 8, '#'); L.row(17, 38, 9, 'v'); L.pit(17, 38); L.blk(17, 20, G-1, Y); L.blk(23, 26, G-1, X); L.blk(29, 32, G-1, Y); L.blk(35, 38, G-1, X); L.coins(24, 31, G-3, 3)
    L.on(45, '¥'); L.on(51, 'C'); L.on(57, 'j'); L.pit(63, 100); L.blk(64, 66, G-2, Y); L.blk(69, 71, G-4, X); L.blk(74, 76, G-6, Y); L.blk(79, 81, G-8, X); L.star(80, 7); L.isl(86, 88, G-6, 1); L.put(87, G-7, '¥'); L.blk(92, 94, G-4, Y); L.blk(97, 99, G-2, X); L.put(84, 8, 'u'); L.coins(69, 76, 9, 2)
    L.on(105, 's'); L.on(110, 'C'); L.box(116, 140, 0, 10, '#'); L.row(117, 139, G, '>'); L.on(122, '¥'); L.put(128, 10, 'n'); L.put(135, 10, 'n'); L.star(128, 13); L.on(132, 'g')
    L.pit(146, 182); L.vp(148, G-3, G-8, G); L.blk(153, 155, G-7, Y); L.blk(158, 160, G-7, X); L.blk(163, 165, G-5, Y); L.isl(169, 171, G-4, 1); L.put(170, G-5, 'm'); L.star(176, 5); L.blk(175, 177, 7, X); L.blk(178, 181, G-2, Y); L.coins(153, 160, 8, 2)
    L.on(187, '¥'); L.on(193, '¥'); L.on(207, 'F'); return "Fractured", L
def l6():
    L = B(238, 24, 19); G = 19
    L.on(9, '¥'); L.on(15, 's'); L.pit(20, 58); L.blk(21, 23, G-2, Y); L.put(29, 9, 'à'); L.blk(35, 37, G-5, X); L.blk(40, 42, G-7, Y); L.put(49, 7, 'á'); L.star(41, 8); L.coins(35, 37, 12); L.put(45, 9, 'u')
    L.on(63, '¥'); L.on(68, 'C'); L.box(74, 98, 0, 11, '#'); L.row(76, 96, G-1, '^'); L.blk(76, 79, G-3, Y); L.blk(82, 85, G-3, X); L.blk(88, 91, G-3, Y); L.blk(94, 96, G-3, X); L.star(90, 13)
    L.on(103, '¥'); L.on(109, 'C'); L.pit(115, 158); L.isl(118, 119, G-1, 6); L.put(118, G-2, 'ò'); L.box(121, 126, 5, 14, 'a'); L.blk(127, 130, 12, X); L.blk(134, 137, 12, Y); L.put(144, 12, 'ì'); L.blk(152, 155, G-3, 'è'); L.put(132, 7, 'u'); L.coins(127, 136, 9, 3); L.star(144, 6)
    L.on(163, 's'); L.on(168, '¥'); L.on(174, 'C'); L.pit(180, 214); L.blk(180, 182, G, Y); L.blk(184, 186, G-2, X); L.blk(188, 190, G-4, Y); L.blk(192, 194, G-6, X); L.isl(198, 200, G-6, 1); L.put(199, G-7, '¥'); L.blk(204, 206, G-4, Y); L.blk(210, 212, G-2, X); L.put(196, 8, 'u')
    L.on(219, '¥'); L.on(229, 'F'); return "Edge of Light", L
def lf():
    L = B(262, 23, 18); G = 18; L.box(8, 140, 0, 1, 'B')
    L.on(8, '¥'); L.pit(14, 44); L.blk(15, 17, G-2, Y); L.blk(20, 22, G-4, X); L.put(28, 7, 'à'); L.blk(34, 36, G-4, Y); L.blk(39, 41, G-2, X); L.star(21, 9); L.coins(34, 36, 11)
    L.on(49, '¥'); L.on(54, 'C'); L.box(60, 82, 2, 10, 'B'); L.row(62, 80, G-1, '^'); L.blk(62, 65, G-3, Y); L.blk(68, 71, G-3, X); L.blk(74, 77, G-3, Y); L.star(75, 12); L.on(88, 's'); L.on(93, 'C')
    L.pit(98, 134); L.isl(101, 102, G-1, 5); L.put(101, G-2, 'ò'); L.blk(107, 109, 9, Y); L.blk(112, 114, 9, X); L.put(121, 11, 'ì'); L.blk(129, 131, G-2, 'é'); L.put(110, 5, 'u'); L.coins(107, 114, 7, 2)
    L.on(139, '¥'); L.on(146, '¥'); L.tail(154, plats=[(49, 51, G-4, '-'), (57, 61, G-7, '-'), (67, 69, G-4, '-')]); L.star(154+59, G-9); return "Nova Throne", L
if __name__ == "__main__": save(12, "prisma", "novaburg", [l1, l2, l3, l4, l5, l6, lf])
