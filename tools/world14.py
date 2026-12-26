"""Welt 14 · Eclipse (Finale): Schattenlifte (û quer, ü hoch; gleiten nur, solange man stillsteht), Echo (ÿ, läuft den eigenen Weg nach), dazu alles Gelernte."""
from bau import B, save
from world13 import rail
X, Y = 'ó', 'ô'
def qh(L, x, y, l, r): L.put(x, y, 'û'); L.put(l, y, '|'); L.put(r, y, '|')
def qv(L, x, y, t, b): L.put(x, y, 'ü'); L.put(x, t, '|'); L.put(x, b, '|')
def l1():
    L = B(196, 20, 16); G = 16
    L.coins(8, 11, G-1); L.pit(16, 32); qh(L, 17, G-1, 15, 33); L.coins(21, 27, G-3, 3); L.on(39, 'g'); L.on(46, 'C'); L.on(53, 'ÿ'); L.isl(60, 62, G-3, 3); L.box(68, 69, G-2, G-1, '#'); L.star(65, G-8); L.blk(63, 66, G-6, '-')
    L.pit(76, 104); qh(L, 77, G-1, 75, 92); L.isl(93, 95, G-4, 1); L.star(94, G-9); qv(L, 98, G-3, G-10, G); L.on(109, 'C'); L.on(116, 'j'); L.on(123, 'ÿ')
    L.pit(130, 160); L.isl(134, 136, G-2, 2); qh(L, 138, G-3, 137, 154); L.put(146, 7, 'u'); L.row(144, 147, G-6, 'v'); L.star(156, G-6); L.on(166, 's'); L.on(173, 'ÿ'); L.on(188, 'F'); return "Black Sun", L
def l2():
    L = B(212, 24, 19); G = 19
    L.on(10, 'ÿ'); L.box(17, 18, G-3, G-1, '#'); L.pit(24, 50); qv(L, 25, G-2, G-10, G); L.isl(29, 32, G-9, 1); L.star(31, G-12); qh(L, 34, G-8, 33, 47); L.coins(36, 44, G-11, 4); L.on(56, 'C'); L.on(62, 's')
    L.box(68, 96, 0, 9, '#'); L.pit(70, 94); L.row(71, 93, 10, 'v'); qh(L, 70, G-1, 69, 96); L.put(78, G-2, '^'); L.star(83, G-5); L.on(101, 'ÿ'); L.on(108, 'g'); L.on(114, 'C')
    L.pit(120, 158); rail(L, 119, 129, G-2, hop=(126,)); L.isl(135, 137, G-4, 1); qv(L, 140, G-4, G-11, G-1); L.isl(144, 147, G-10, 1); L.put(146, G-11, 'o'); rail(L, 150, 157, G-7); L.star(154, G-11); L.on(164, 'ÿ'); L.on(172, 'j'); L.box(178, 180, G-4, G-1, '#'); L.on(186, 's'); L.on(204, 'F'); return "Long Shadows", L
def l3():
    # Turm: Lifte nach oben, Echos im Rücken
    W, H = 88, 48; L = B(W, H, 45); G = 45
    L.box(38, W-1, 8, G-1, '#'); L.on(10, 'ÿ'); qv(L, 18, G-2, G-9, G); L.isl(22, 28, G-8, 1); L.put(26, G-9, 'g'); L.isl(32, 36, G-11, 1); L.put(34, G-12, 'C'); qh(L, 28, G-14, 11, 32); L.coins(16, 25, G-17, 3); L.isl(4, 9, G-16, 1); L.star(5, G-19)
    qv(L, 11, G-17, G-25, G-15); L.isl(15, 20, G-24, 1); L.put(18, G-25, 'ÿ'); L.blk(23, 25, G-26, Y); L.blk(28, 30, G-28, X); L.isl(33, 36, G-29, 1); L.put(35, G-30, 'C'); L.star(23, G-30); qh(L, 27, G-32, 8, 32); L.put(18, G-35, 'v'); L.isl(3, 7, G-34, 1); L.star(4, G-37); rail(L, 10, 20, G-37); L.isl(25, 28, G-38, 1); L.blk(31, 34, G-37, '-')
    L.put(43, 7, 'ÿ'); L.put(50, 7, 's'); L.box(56, 72, 8, 14, '.'); L.row(56, 72, 14, '^'); qh(L, 57, 8, 55, 73); L.put(78, 7, 'j'); L.put(83, 7, 'F'); return "Dusk Tower", L
def l4():
    L = B(224, 23, 18); G = 18
    L.on(9, 's'); L.on(15, 'ÿ'); L.pit(22, 52); L.put(26, 8, 'à'); qh(L, 32, G-4, 31, 46); L.blk(48, 51, G-3, Y); L.star(41, G-9); L.on(58, 'g'); L.on(64, 'C')
    L.box(70, 100, 0, 8, '#'); L.on(74, 'ÿ'); L.isl(82, 86, G-4, 4); L.star(84, G-6); L.on(91, 'j'); L.put(95, 9, 'n'); L.pit(106, 140); qv(L, 107, G-2, G-9, G); L.isl(111, 113, G-8, 1); rail(L, 116, 125, G-6, hop=(122,)); qh(L, 128, G-4, 127, 141); L.put(133, 6, 'u'); L.star(119, G-11); L.on(146, 'C'); L.on(152, 'ÿ')
    L.pit(160, 200); L.blk(160, 163, G-1, 'è'); L.blk(165, 168, G-2, 'é'); L.isl(171, 172, G-3, 1); qh(L, 174, G-4, 173, 189); L.row(179, 181, G-7, 'v'); L.blk(191, 193, G-4, X); L.blk(196, 199, G-2, Y); L.on(206, 'ÿ'); L.on(216, 'F'); return "Afterglow", L
def l5():
    L = B(232, 24, 19); G = 19
    L.on(9, 'ÿ'); L.on(17, 'ï'); L.pit(24, 62); qh(L, 25, G-1, 23, 37); L.isl(38, 39, G-1, 1); qv(L, 41, G-2, G-10, G); L.isl(45, 46, G-8, 1); qh(L, 48, G-9, 47, 61); L.star(54, G-13); L.put(37, 7, 'u'); L.coins(50, 59, G-12, 3); L.on(68, 'C'); L.on(74, 'ÿ'); L.on(82, 's'); L.box(88, 89, G-3, G-1, '#')
    L.box(96, 126, 0, 9, '#'); L.pit(98, 124); L.row(99, 123, 10, 'v'); qh(L, 98, G-1, 97, 112); L.isl(113, 114, G-1, 5); L.blk(117, 120, G-2, Y); L.star(118, G-5); L.on(131, 'C'); L.on(137, 'ÿ')
    L.pit(144, 196); rail(L, 143, 152, G-2, hop=(150,)); L.isl(157, 159, G-4, 1); L.put(158, G-5, '¥'); qv(L, 162, G-4, G-12, G-1); L.isl(166, 169, G-11, 1); L.star(168, G-14); rail(L, 172, 180, G-9); qh(L, 184, G-6, 183, 197); L.put(176, 5, 'u'); L.on(202, 'ÿ'); L.on(210, 'ï'); L.on(224, 'F'); return "Total Dark", L
def l6():
    L = B(256, 25, 20); G = 20
    L.on(8, 'ÿ'); L.pit(15, 60); qh(L, 16, G-1, 14, 29); L.blk(31, 33, G-3, Y); L.blk(36, 38, G-5, X); qv(L, 41, G-5, G-12, G-2); L.isl(45, 47, G-11, 1); L.star(46, G-14); rail(L, 50, 61, G-6, hop=(56,)); L.put(35, 7, 'u'); L.on(66, 's'); L.on(72, 'C')
    L.box(78, 110, 0, 10, '#'); L.on(81, 'ÿ'); L.pit(88, 106); L.row(89, 105, 11, 'v'); qh(L, 88, G-1, 87, 107); L.star(97, G-5); L.on(115, 'ÿ'); L.on(121, 'j'); L.on(127, 'C')
    L.pit(133, 182); L.blk(134, 136, G-2, Y); L.blk(139, 141, G-4, X); L.put(148, 8, 'à'); qh(L, 154, G-6, 153, 166); L.isl(166, 167, G-6, 1); L.row(158, 160, G-9, 'v'); qv(L, 170, G-5, G-12, G-1); L.isl(174, 176, G-9, 1); L.star(175, G-12); L.blk(179, 181, G-5, Y); L.on(188, 'ÿ'); L.on(194, 'C')
    L.pit(201, 236); rail(L, 200, 208, G-1); rail(L, 213, 219, G-4); qh(L, 223, G-3, 222, 237); L.put(228, 7, 'u'); L.on(241, 'g'); L.on(248, 'F'); return "Last Light", L
def lf():
    L = B(270, 24, 19); G = 19; L.box(8, 148, 0, 1, 'B')
    L.on(8, 'ÿ'); L.pit(15, 50); qh(L, 16, G-1, 14, 28); qv(L, 31, G-3, G-10, G); L.isl(35, 37, G-9, 1); L.star(36, G-12); rail(L, 40, 51, G-5, hop=(47,)); L.on(56, 'C'); L.on(62, 's'); L.on(68, 'ÿ')
    L.box(75, 101, 2, 10, 'B'); L.pit(77, 99); L.row(78, 98, 11, 'v'); qh(L, 77, G-1, 76, 90); L.blk(92, 94, G-2, Y); L.blk(96, 98, G-1, X); L.star(83, G-5); L.on(107, 'C')
    L.pit(113, 142); L.blk(114, 116, G-2, Y); qv(L, 119, G-3, G-10, G-1); L.isl(123, 125, G-9, 1); L.put(124, G-10, '¥'); qh(L, 128, G-6, 127, 143); L.put(134, 6, 'u'); L.on(148, 'ÿ'); L.on(155, 'j'); L.tail(162, plats=[(49, 52, G-4, '-'), (57, 61, G-7, '-'), (67, 70, G-4, '-')]); L.star(162+59, G-9); return "Umbra Keep", L
if __name__ == "__main__": save(14, "eclipse", "umbraburg", [l1, l2, l3, l4, l5, l6, lf])
