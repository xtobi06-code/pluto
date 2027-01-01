"""Welt 17 · Giant Garden: Wellenblüten (ż, x = linke Kante, 3 breit), Pusteblumen (ž), Pollenhummel (ď)."""
from bau import B, save
def bl(L, *q): [L.put(x, y, 'ż') for x, y in q]
def l1():
    L = B(190, 21, 16); G = 16
    L.on(10, 'g'); L.pit(17, 27); bl(L, (18, G-1), (23, G-1)); L.coins(19, 25, G-4, 3); L.on(33, 's'); L.box(39, 40, G-2, G-1, '#'); L.on(46, 'ď', G-4)
    L.pit(54, 76); bl(L, (56, G-2), (62, G-3), (68, G-3), (73, G-1)); L.star(63, G-8); L.on(82, 'C'); L.on(89, 'j'); L.isl(95, 98, G-3, 3); L.isl(99, 101, G-6, 6)
    L.pit(102, 128); L.put(105, G-9, 'ž'); L.isl(114, 115, G-3, 1); L.put(119, G-6, 'ž'); L.star(111, G-5); L.coins(108, 126, G-8, 9); L.on(134, 'g'); L.on(140, 'C'); L.on(148, 'ď', G-5)
    L.isl(154, 156, G-3, 1); bl(L, (159, G-6)); L.isl(164, 166, G-8, 1); L.star(165, G-11); L.on(162, 's'); L.on(182, 'F'); L.on(172, 'j'); return "Morning Dew", L
def l2():
    # der lange Lauf mit der Welle
    L = B(222, 22, 17); G = 17
    L.on(9, 's'); L.pit(16, 58); bl(L, (18, G-1), (24, G-3), (30, G-4), (36, G-4), (42, G-2), (48, G-3), (54, G-1)); L.star(44, G-8); L.coins(26, 52, G-7, 6); L.on(64, 'C'); L.on(70, 'g')
    L.box(76, 78, G-4, G-1, '#'); L.isl(73, 74, G-2, 1); L.pit(79, 108); bl(L, (81, G-6), (87, G-6)); L.row(86, 94, 5, 'v'); L.box(86, 94, 0, 4, '#'); bl(L, (93, G-5), (99, G-3)); L.isl(105, 106, G-2, 1); L.star(97, G-9); L.on(114, 'ď', G-5); L.on(121, 'j'); L.on(128, 'C')
    L.pit(135, 170); bl(L, (137, G-2), (143, G-4), (143, G-9), (149, G-7), (155, G-9)); L.isl(161, 163, G-9, 1); L.star(162, G-12); bl(L, (150, G-2), (156, G-3), (162, G-3), (167, G-1)); L.on(176, 'g'); L.on(183, 's'); L.on(190, 'ď', G-5); L.isl(196, 199, G-3, 1); L.coins(196, 199, G-5); L.on(214, 'F'); return "Petal Run", L
def l3():
    # Bohnenranke: links hinauf, rechts mit der Pusteblume hinunter
    W, H = 86, 54; L = B(W, H, 50); G = 50
    L.on(9, 'g'); L.isl(12, 14, G-3, 1); bl(L, (17, G-6), (11, G-9)); L.isl(4, 8, G-12, 1); L.put(6, G-13, 'C'); bl(L, (10, G-15), (16, G-17)); L.isl(21, 24, G-20, 1); L.put(22, G-21, 'j'); bl(L, (15, G-23)); L.isl(8, 11, G-26, 1); L.star(3, G-28); L.isl(2, 4, G-25, 1)
    bl(L, (13, G-29), (19, G-31)); L.isl(24, 28, G-33, 1); L.put(26, G-34, 'C'); bl(L, (18, G-36)); L.isl(12, 14, G-39, 1); L.star(13, G-42); bl(L, (22, G-39), (29, G-40)); L.isl(35, 42, G-41, 2); L.put(38, G-42, 'g')
    # Abstieg: Schwebestrecke zwischen Dornen
    L.put(46, G-43, 'ž'); L.isl(52, 56, G-31, 1); L.row(52, 56, G-32, '^'); L.put(48, G-33, 'o'); L.put(60, G-33, 'ž'); L.isl(66, 70, G-22, 1); L.row(66, 70, G-23, '^'); L.star(77, G-27); [L.put(x, y, 'o') for x, y in ((62, G-31), (64, G-30), (66, G-29), (68, G-28), (70, G-28), (72, G-27), (74, G-27))]; L.isl(44, 47, G-24, 1); L.put(45, G-25, 'C'); L.isl(74, 78, G-15, 1); L.put(50, G-19, 'ž'); L.isl(54, 60, G-10, 1); L.put(57, G-11, 'ď'); L.put(57, G-11, '.'); L.put(57, G-15, 'ď')
    L.box(30, 31, G-14, G-1, '#'); L.pit(33, 62); L.isl(38, 41, G-6, 1); L.isl(47, 49, G-3, 1); L.isl(63, 66, G-2, 2); L.put(79, G-1, 'F'); L.put(71, G-1, 's'); return "Beanstalk", L
def l4():
    # Schweben durch Dornengänge
    L = B(214, 24, 19); G = 19
    L.on(9, 'j'); L.isl(14, 16, G-3, 3); L.isl(17, 20, G-6, 6); L.pit(21, 50); L.put(24, G-10, 'ž'); L.box(30, 31, G-5, L.H-1, '#'); L.row(30, 31, G-6, '^'); L.box(37, 38, 0, 6, '#'); L.row(37, 38, 7, 'v'); L.put(41, G-7, 'ž'); L.star(35, G-10); L.isl(47, 48, G-3, 1); L.on(56, 'C'); L.on(63, 'ď', G-5)
    L.on(70, 's'); L.box(76, 78, G-4, G-1, '#'); L.isl(73, 74, G-2, 1); L.pit(79, 116); bl(L, (81, G-6)); L.put(87, G-10, 'ž'); L.isl(94, 95, G-6, 1); L.row(94, 95, G-7, '^'); L.put(98, G-9, 'ž'); L.isl(105, 106, G-7, 1); L.row(105, 106, G-8, '^'); bl(L, (108, G-3)); L.isl(114, 115, G-2, 1); L.star(100, G-3); L.isl(99, 101, G-1, 1); L.on(122, 'C'); L.on(129, 'g')
    L.box(135, 168, 0, 5, '#'); L.pit(137, 166); L.put(139, G-6, 'ž'); L.row(143, 150, 6, 'v'); L.isl(148, 149, G-2, 1); L.put(152, G-6, 'ž'); L.row(156, 162, 6, 'v'); L.star(158, G-5); L.on(174, 'j'); L.on(181, 'ď', G-6); L.isl(186, 188, G-3, 1); bl(L, (191, G-6)); L.isl(196, 199, G-8, 1); L.coins(196, 199, G-10); L.on(206, 'F'); return "Dandelion Drift", L
def l5():
    # unter den Blättern: Hummeln, niedrige Decken, Blüten in zwei Etagen
    L = B(226, 24, 18); G = 18
    L.on(12, 'ď', G-5); L.on(20, 'g'); L.isl(26, 30, G-3, 1); L.put(28, G-4, 's'); L.isl(33, 37, G-6, 1); L.star(35, G-9); L.on(36, 'ď', G-3); L.on(44, 'C')
    L.box(50, 84, 0, 7, '#'); L.pit(52, 82); L.row(53, 81, 8, 'v'); bl(L, (53, G-1), (59, G-1), (65, G-2), (71, G-2), (77, G-1)); L.star(68, G-6); L.on(89, 's'); L.on(96, 'ď', G-6); L.on(103, 'C')
    L.box(110, 111, G-3, G-1, '#'); L.pit(112, 142); bl(L, (114, G-4), (114, G-9), (120, G-7), (126, G-9), (126, G-3), (132, G-5)); L.put(123, G-12, 'u'); L.isl(138, 140, G-3, 1); L.star(127, G-13); L.on(148, 'g'); L.on(154, 'j')
    L.isl(160, 178, G-4, 1); L.put(165, G-5, 's'); L.put(173, G-5, 'g'); L.row(162, 176, G-1, '^'); L.put(169, G-9, 'ď'); L.isl(157, 158, G-2, 1); L.on(184, 'C'); L.pit(191, 205); bl(L, (192, G-1), (199, G-2)); L.coins(193, 201, G-5, 4); L.on(218, 'F'); return "Underleaf", L
def l6():
    L = B(254, 25, 20); G = 20
    L.on(9, 'ď', G-5); L.pit(16, 46); bl(L, (18, G-2), (24, G-4), (30, G-6)); L.put(35, G-10, 'ž'); L.isl(43, 44, G-4, 1); L.star(44, G-8); L.on(52, 'C'); L.on(58, 's'); L.on(64, 'j')
    L.box(71, 72, G-3, G-1, '#'); L.box(73, 75, G-6, G-1, '#'); L.pit(76, 112); L.put(78, G-10, 'ž'); L.box(86, 87, G-6, L.H-1, '#'); L.row(86, 87, G-7, '^'); bl(L, (91, G-5), (97, G-7), (103, G-5)); L.star(98, G-12); L.isl(109, 110, G-3, 1); L.on(118, 'C'); L.on(125, 'g'); L.on(132, 'ď', G-6)
    L.box(139, 172, 0, 8, '#'); L.pit(141, 170); L.row(142, 154, 9, 'v'); bl(L, (142, G-1), (148, G-2), (154, G-2)); L.put(158, G-7, 'ž'); L.isl(164, 165, G-5, 1); L.row(164, 165, G-6, '^'); bl(L, (167, G-2)); L.star(151, G-6); L.on(178, 's'); L.on(185, 'C')
    L.pit(192, 230); bl(L, (194, G-3), (200, G-5), (206, G-5), (212, G-3), (218, G-4), (224, G-2)); L.put(209, G-11, 'u'); L.coins(201, 219, G-8, 6); L.on(237, 'j'); L.on(246, 'F'); return "Royal Hedge", L
def lf():
    L = B(262, 24, 19); G = 19; L.box(8, 142, 0, 1, 'B')
    L.on(9, 'ď', G-5); L.pit(17, 43); bl(L, (19, G-2), (25, G-4)); L.box(31, 32, 2, G-9, 'B'); L.row(31, 32, G-8, 'v'); bl(L, (31, G-3), (37, G-2)); L.star(26, G-10); L.on(49, 's'); L.on(55, 'C')
    L.box(62, 64, G-3, G-1, 'B'); L.box(65, 67, G-6, G-1, 'B'); L.pit(68, 98); L.put(70, G-10, 'ž'); L.box(78, 79, G-5, L.H-1, 'B'); L.row(78, 79, G-6, '^'); L.put(83, G-7, 'ž'); L.isl(94, 95, G-3, 1); L.star(89, G-9); L.on(104, 'C'); L.on(111, 'g')
    L.box(117, 140, 2, 8, 'B'); L.pit(119, 138); L.row(120, 137, 9, 'v'); bl(L, (120, G-1), (126, G-2), (132, G-1)); L.star(128, G-6); L.on(146, 'j'); L.tail(154); return "Petal Palace", L
if __name__ == "__main__": save(17, "garten", "bluetenburg", [l1, l2, l3, l4, l5, l6, lf])
