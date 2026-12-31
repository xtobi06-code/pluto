"""Welt 19 · Iron Express: Züge (č Einfahrt, ĝ Ausfahrt, ĵ Abteilwagen, ņ Flachwagen), Flügelsignale (ŧ), Draisine (ğ)."""
from bau import B, save
def zug(L, a, b, y, w="hlh"):
    """Zug fährt von Spalte a nach Spalte b, Dach in Zeile y; w: h hoher, l flacher Wagen, von der Lok aus."""
    d = 1 if b > a else -1; L.put(a, y, 'č'); L.put(b, y, 'ĝ')
    for i, c in enumerate(w): L.put(a+d*(2+i), y, 'ĵ' if c == 'h' else 'ņ')
def sig(L, x, y): L.put(x, y, 'ŧ')
def l1():
    L = B(196, 21, 14); G = 14
    L.on(11, 'g'); L.pit(20, 43); zug(L, 20, 43, G, "hh"); L.coins(24, 40, G-3, 4); L.on(50, 'ğ'); L.isl(58, 60, G-2, 2); L.on(66, 'C')
    L.pit(72, 104); zug(L, 72, 104, G, "lhl"); L.star(88, G-5); L.isl(105, 109, G-3, 3); L.star(107, G-7); L.on(116, 'ğ'); L.on(124, 'C')
    L.isl(131, 134, G-2, 2); L.isl(135, 138, G-5, 5); L.pit(139, 168); zug(L, 139, 168, G-5, "hlh"); L.isl(169, 172, G-5, 5); L.star(154, G-10); L.isl(152, 156, G-1, 1); L.on(178, 'j'); L.on(188, 'F'); return "All Aboard", L
def l2():
    # Signale: über den Arm springen oder unten bleiben
    L = B(222, 22, 15); G = 15
    L.on(9, 's'); L.pit(17, 52); zug(L, 17, 52, G, "hhh"); sig(L, 32, G-1); sig(L, 44, G-1); L.star(43, G-5); L.on(58, 'ğ'); L.on(67, 'C')
    L.isl(74, 76, G-3, 3); L.pit(77, 118); zug(L, 77, 118, G, "lhlh"); sig(L, 90, G-1); L.isl(97, 99, G-5, 1); L.star(98, G-6); sig(L, 104, G+1); sig(L, 112, G-1); L.isl(119, 122, G-1, 1); L.on(128, 'g'); L.on(136, 'C')
    L.box(143, 146, G-4, G-1, '#'); L.isl(140, 141, G-2, 1); L.pit(147, 184); zug(L, 147, 184, G-4, "hh"); sig(L, 158, G-5); sig(L, 165, G-5); sig(L, 172, G-5); L.box(185, 189, G-4, G-1, '#'); L.isl(192, 194, G-7, 1); L.star(193, G-10); L.on(200, 'ğ'); L.on(214, 'F'); return "Signal Run", L
def l3():
    # Rangierturm: Züge kreuz und quer, jeder trägt eine Etage höher
    W, H = 62, 58; L = B(W, H, 53); G = 53
    L.box(0, 5, 4, G-1, '#'); L.box(W-6, W-1, 4, G-1, '#'); L.box(1, 5, G-3, G-1, '.'); L.put(3, G-1, 'S'); L.on(20, 'ğ'); L.isl(28, 31, G-3, 1); L.isl(35, 38, G-6, 1)
    zug(L, 6, 55, G-10, "hl"); L.isl(48, 52, G-13, 1); L.put(50, G-14, 'C'); L.isl(42, 44, G-16, 1); L.star(12, G-15)
    zug(L, 55, 6, G-20, "lh"); sig(L, 30, G-21); L.star(30, G-25); L.isl(10, 14, G-23, 1); L.isl(17, 19, G-26, 1); L.put(11, G-24, 'C')
    zug(L, 6, 55, G-30, "h"); L.isl(26, 28, G-34, 1); L.isl(32, 36, G-34, 1); L.put(34, G-35, 's'); L.isl(45, 49, G-33, 1); L.isl(51, 53, G-36, 1); L.star(52, G-39); L.isl(43, 46, G-39, 1); L.put(44, G-40, 'C')
    zug(L, 55, 6, G-43, "hh"); L.isl(8, 12, G-46, 1); L.isl(15, 34, G-47, 2); L.put(26, G-48, 'g'); L.put(32, G-48, 'F'); return "Switchback Yard", L
def l4():
    # niedrige Brücken: rechtzeitig auf den Flachwagen
    L = B(230, 23, 16); G = 16
    L.on(10, 'j'); L.pit(18, 60); zug(L, 18, 60, G, "hlh"); L.box(32, 36, 0, G-3, '#'); L.row(32, 36, G-2, 'v'); L.box(48, 50, 0, G-3, '#'); L.row(48, 50, G-2, 'v'); L.star(42, G-6); L.on(66, 'ğ'); L.on(76, 'C')
    L.box(82, 85, G-3, G-1, '#'); L.pit(86, 134); zug(L, 86, 134, G-3, "llh"); L.box(98, 116, G-9, G-6, '#'); L.row(98, 116, G-5, 'v'); sig(L, 109, G-2); L.star(104, G-1-1); L.box(135, 138, G-3, G-1, '#'); L.on(145, 's'); L.on(152, 'C')
    L.pit(160, 206); L.isl(159, 160, G-4, 1); zug(L, 160, 206, G, "hhl"); L.row(170, 171, G-2, 'v'); L.box(170, 171, G-5, G-3, '#'); L.isl(176, 188, G-5, 2); L.put(182, G-6, 'ğ'); L.star(187, G-9); sig(L, 183, G-1); L.row(195, 196, G-2, 'v'); L.box(195, 196, 0, G-3, '#'); L.on(212, 'g'); L.on(222, 'F'); return "Low Bridge", L
def l5():
    # Gegenverkehr und zwei Gleise übereinander
    L = B(240, 25, 18); G = 18
    L.on(9, 'ğ'); L.pit(19, 48); zug(L, 48, 19, G, "hhh"); L.star(33, G-6); L.on(54, 's'); L.on(62, 'C')
    L.isl(68, 70, G-3, 3); L.pit(71, 122); zug(L, 71, 122, G, "hl"); zug(L, 122, 71, G-7, "lhl"); L.isl(68, 70, G-7, 1); L.isl(123, 126, G-7, 4); sig(L, 96, G-1); sig(L, 104, G-8); L.star(97, G-11); L.isl(128, 130, G-2, 2); L.on(136, 'g'); L.on(143, 'C')
    L.box(150, 153, G-5, G-1, '#'); L.isl(147, 148, G-2, 1); L.pit(154, 200); zug(L, 154, 178, G-5, "hh"); L.isl(179, 182, G-5, 4); L.put(181, G-6, 's'); zug(L, 200, 183, G-5, "h"); L.isl(176, 178, G-10, 1); L.star(177, G-13); L.box(201, 204, G-5, G-1, '#'); L.on(212, 'ğ'); L.isl(219, 221, G-2, 2); L.on(232, 'F'); return "Two-Way Traffic", L
def l6():
    L = B(262, 26, 18); G = 18
    L.on(9, 'g'); L.pit(16, 58); zug(L, 16, 58, G, "lhhl"); sig(L, 28, G+1); L.box(36, 38, 0, G-3, '#'); L.row(36, 38, G-2, 'v'); sig(L, 47, G-1); L.isl(51, 53, G-5, 1); L.star(52, G-6); L.on(64, 'ğ'); L.on(73, 'C')
    L.box(80, 82, G-3, G-1, '#'); L.pit(83, 112); zug(L, 83, 112, G-3, "hh"); L.isl(108, 109, G-7, 1); L.isl(113, 116, G-9, 9); L.star(111, G-12); L.pit(117, 150); zug(L, 150, 117, G-9, "hlh"); sig(L, 134, G-10); L.isl(130, 132, G-2, 2); L.star(131, G-5); L.box(151, 154, G-9, G-1, '#'); L.isl(156, 158, G-5, 1); L.on(162, 'C')
    L.on(170, 'j'); L.pit(178, 232); zug(L, 178, 232, G, "llhl"); L.box(190, 212, G-6, G-3, '#'); L.row(190, 212, G-2, 'v'); sig(L, 200, G+1); sig(L, 209, G+1); sig(L, 222, G-1); L.on(238, 'ğ'); L.on(254, 'F'); return "Grand Junction", L
def lf():
    L = B(268, 24, 17); G = 17; L.box(8, 146, 0, 1, 'B')
    L.on(9, 'ğ'); L.pit(18, 52); zug(L, 18, 52, G, "hl"); L.box(30, 31, 2, G-3, 'B'); L.row(30, 31, G-2, 'v'); sig(L, 42, G-1); L.star(41, G-5); L.on(59, 's'); L.on(68, 'C')
    L.box(75, 77, G-4, G-1, 'B'); L.isl(72, 73, G-2, 1); L.pit(78, 112); zug(L, 78, 112, G-4, "hlh"); L.star(96, G-9); sig(L, 88, G-5); sig(L, 104, G-5); L.box(113, 116, G-4, G-1, 'B'); L.on(122, 'ğ'); L.on(131, 'C')
    L.pit(138, 160); zug(L, 160, 138, G, "l"); L.box(148, 150, 2, G-6, 'B'); L.star(149, G-4); L.tail(166); T = 166+59
    L.row(T-9, T-6, G-4, '-'); L.row(T+6, T+9, G-4, '-'); return "Ironhorn Depot", L
if __name__ == "__main__": save(19, "gleise", "lokburg", [l1, l2, l3, l4, l5, l6, lf])
