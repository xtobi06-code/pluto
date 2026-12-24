"""Welt 10 · Gearworks: Taktblöcke (è/é wechseln alle 2 s), Riesenräder (ì), Förderbänder, Cog Roller (¢)."""
from bau import B, save
A, C = 'è', 'é'
def l1():
    L = B(184, 20, 16); G = 16
    L.coins(9, 15, G-1, 2); L.blk(18, 21, G-3, A); L.coins(18, 21, G-4); L.on(26, '¢'); L.on(33, 'g')
    L.pit(38, 45); L.blk(38, 41, G, A); L.blk(42, 45, G, C); L.on(51, 'C')                    # erster Graben: rechtzeitig loslaufen
    L.on(57, 'j'); L.pit(62, 77); L.blk(62, 65, G-1, C); L.blk(67, 70, G-2, A); L.blk(72, 75, G-1, C); L.coins(67, 70, G-4)
    L.blk(67, 69, G-6, C); L.star(68, G-8); L.on(82, '¢'); L.box(88, 89, G-3, G-1, '#'); L.on(94, 'u')
    L.pit(100, 116); L.put(108, 10, 'ì'); L.star(108, 5); L.on(121, 'C'); L.on(127, '¢'); L.on(134, 's')
    L.pit(140, 158); 
    for i, x in enumerate((140, 144, 148, 152, 156)): L.blk(x, x+2, G-1-(i % 2), A if i % 2 else C)
    L.star(150, G+1); L.isl(149, 151, G+2, 1); L.coins(144, 154, G-5, 2); L.on(164, '¢'); L.on(175, 'F'); return "Tick Tock", L
def l2():
    L = B(202, 22, 17); G = 17
    L.row(10, 20, G, '>'); L.on(24, 's'); L.pit(28, 40); L.row(30, 33, G-1, '<'); L.row(36, 39, G-2, '<'); L.on(46, '¢'); L.on(51, 'C')
    L.pit(56, 90); L.put(62, 11, 'ì'); L.isl(70, 72, G-4, 1); L.put(71, G-5, 'o'); L.put(80, 11, 'ì'); L.star(71, 5); L.put(71, 7, 'o'); L.put(71, 9, 'o'); L.put(71, 10, 'u')
    L.on(95, '¢'); L.on(101, 'j'); L.box(106, 120, 0, 9, '#'); L.row(107, 119, G, '>'); L.on(112, '¢'); L.put(110, 9, 'n'); L.put(116, 9, 'n'); L.star(113, 11)
    L.on(126, 'C'); L.pit(131, 160); L.blk(131, 134, G-1, A); L.blk(136, 139, G-3, C); L.blk(141, 144, G-5, A); L.put(152, 10, 'ì'); L.star(142, G+1); L.isl(141, 143, G+2, 1); L.coins(141, 144, G-7)
    L.on(166, 's'); L.on(171, '¢'); L.box(176, 177, G-4, G-1, '#'); L.on(183, 'u'); L.on(192, 'F'); return "Assembly Line", L
def l3():
    W, H = 100, 40; L = B(W, H, 37); G = 37
    L.box(36, W-1, 6, G-1, '#'); L.on(9, '¢'); L.box(0, 1, 0, G-1, '#')
    L.blk(14, 17, 34, A); L.blk(20, 23, 31, C); L.blk(26, 29, 28, A); L.isl(31, 35, 26, 1); L.put(33, 25, 'C'); L.coins(20, 23, 30)
    L.isl(20, 26, 23, 1); L.put(23, 22, '¢'); L.blk(14, 17, 20, A); L.blk(8, 11, 17, C); L.isl(2, 6, 15, 1); L.star(3, 14); L.put(5, 14, 'o')
    L.put(14, 11, 'ì'); L.isl(22, 27, 11, 1); L.put(25, 10, 'C'); L.blk(29, 31, 9, A); L.blk(32, 35, 8, C); L.star(24, 4); L.blk(23, 25, 6, A); L.star(29, 20); L.blk(28, 30, 21, C)
    L.put(42, 5, '¢'); L.box(48, 68, 6, 10, '.'); L.row(48, 68, 10, '^'); L.blk(48, 51, 6, A); L.blk(53, 56, 5, C); L.blk(58, 61, 6, A); L.blk(63, 66, 5, C); L.coins(49, 65, 2, 4)
    L.put(74, 5, 's'); L.put(80, 5, '¢'); L.put(92, 5, 'F'); return "Clock Shaft", L
def l4():
    L = B(210, 22, 17); G = 17
    L.on(10, '¢'); L.box(15, 16, G-3, G-1, '#'); L.on(21, 'g'); L.pit(26, 50); L.put(33, 11, 'ì'); L.put(44, 11, 'ì'); L.star(38, 4); L.put(38, 6, 'o'); L.put(38, 8, 'o')
    L.on(55, '¢'); L.on(60, 'C'); L.box(66, 84, 0, 10, '#'); L.row(68, 82, 11, 'v'); L.blk(70, 73, G-1, A); L.blk(77, 80, G-1, C); L.on(75, '¢'); L.on(82, 's'); L.coins(68, 82, G-3, 3)
    L.pit(90, 122); L.blk(90, 93, G-1, C); L.blk(95, 98, G-2, A); L.isl(101, 103, G-3, 1); L.put(102, G-4, 'j'); L.blk(106, 109, G-3, A); L.blk(111, 114, G-4, C); L.blk(116, 119, G-2, A); L.blk(106, 108, G-7, C); L.star(107, G-9); L.put(104, 9, 'u')
    L.on(127, 'C'); L.on(133, '¢'); L.on(139, '¢'); L.row(144, 152, G, '<'); L.on(148, 's'); L.pit(157, 186); L.put(163, 12, 'ì'); L.vp(171, G-4, G-9, G); L.put(181, 12, 'ì'); L.star(176, G); L.isl(175, 177, G+1, 1); L.coins(171, 173, 6)
    L.on(191, '¢'); L.on(201, 'F'); return "Grand Gears", L
def l5():
    L = B(208, 21, 16); G = 16
    L.on(11, '¢'); L.box(17, 40, 0, 7, '#'); L.put(22, 7, 'n'); L.put(29, 7, 'n'); L.put(36, 7, 'n'); L.row(18, 39, G, '>'); L.coins(20, 38, G-1, 3); L.on(45, 'j'); L.on(50, 'C')
    L.pit(55, 84); L.blk(55, 58, G-1, A); L.row(60, 64, G-3, '<'); L.blk(66, 69, G-4, C); L.row(71, 75, G-3, '>'); L.blk(77, 80, G-2, A); L.put(68, 6, 'u'); L.star(62, G-7); L.put(62, G-5, 'o')
    L.on(89, '¢'); L.on(95, '¢'); L.box(100, 101, G-4, G-1, '#'); L.on(106, 'C'); L.box(111, 130, 0, 8, '#'); L.row(112, 129, G, '<'); L.put(116, 8, 'n'); L.put(124, 8, 'n'); L.on(120, '¢'); L.star(120, 10)
    L.pit(136, 168); L.put(142, 11, 'ì'); L.blk(149, 151, G-3, A); L.blk(153, 155, G-4, C); L.put(162, 11, 'ì'); L.star(153, G+1); L.isl(151, 155, G+2, 1); L.coins(149, 155, 7, 2)
    L.on(173, 's'); L.on(178, '¢'); L.row(182, 190, G, '>'); L.on(186, 'u'); L.on(199, 'F'); return "Steam Works", L
def l6():
    L = B(226, 23, 18); G = 18
    L.on(9, '¢'); L.pit(14, 46)
    for i, x in enumerate((14, 18, 22, 26)): L.blk(x, x+2, G-1-i, A if i % 2 else C)
    L.isl(30, 32, G-5, 1); L.put(39, 12, 'ì'); L.star(31, 5); L.blk(30, 32, 8, C); L.coins(18, 27, 10, 3)
    L.on(51, '¢'); L.on(56, 'C'); L.box(61, 82, 0, 10, '#'); L.put(65, 10, 'n'); L.put(78, 10, 'n'); L.blk(68, 75, G-3, A); L.row(68, 75, G-1, '^'); L.star(71, 12); L.on(80, 's')
    L.pit(88, 124); L.mp(90, G-3, 88, 100); L.blk(102, 104, G-4, C); L.blk(106, 108, G-5, A); L.blk(110, 112, G-4, C); L.put(118, 12, 'ì'); L.put(106, 8, 'u'); L.coins(102, 112, 9, 2)
    L.on(129, '¢'); L.on(134, 'C'); L.row(139, 158, G, '<'); L.on(144, '¢'); L.on(152, '¢'); L.box(147, 148, G-3, G-1, '#')
    L.pit(163, 204); L.put(169, 12, 'ì'); L.blk(176, 178, G-4, A); L.blk(180, 182, G-5, C); L.blk(184, 186, G-4, A); L.put(194, 12, 'ì'); L.star(181, G+1); L.isl(179, 183, G+2, 1); L.put(188, 8, 'u'); L.coins(176, 186, 8, 2); L.blk(188, 189, G-1, C)
    L.on(209, '¢'); L.on(217, 'F'); return "Perfect Timing", L
def lf():
    L = B(246, 22, 17); G = 17; L.box(8, 128, 0, 1, 'B')
    L.on(8, '¢'); L.pit(14, 34); L.blk(14, 17, G-1, A); L.blk(19, 22, G-3, C); L.blk(24, 27, G-4, A); L.blk(29, 32, G-2, C); L.star(25, 8); L.coins(19, 27, 11, 2)
    L.on(39, 's'); L.on(44, 'C'); L.box(49, 66, 2, 9, 'B'); L.put(53, 9, 'n'); L.put(61, 9, 'n'); L.row(50, 65, G, '<'); L.on(57, '¢'); L.star(57, 11); L.on(72, '¢')
    L.pit(78, 112); L.put(84, 11, 'ì'); L.isl(92, 94, G-4, 1); L.put(93, G-5, 'j'); L.blk(96, 98, G-5, A); L.blk(100, 102, G-4, C); L.mp(104, G-3, 103, 113); L.put(98, 7, 'u'); L.coins(96, 102, 9, 2)
    L.on(118, '¢'); L.on(125, 's'); L.on(130, '¢'); L.tail(138, plats=[(49, 51, G-4, '-'), (57, 61, G-7, '-'), (67, 69, G-4, '-')]); L.star(138+59, G-9); return "Clockwork Keep", L
if __name__ == "__main__": save(10, "kupfer", "uhrwerk", [l1, l2, l3, l4, l5, l6, lf])
