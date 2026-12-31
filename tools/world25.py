"""Welt 25 · Toybox Town: Dominobrücken (į nach rechts, ų nach links), Schachtelteufel (ǯ)."""
from bau import B, save
def dom(L, x, y, n, d=1, st=0, pf=2):
    """n Steine: Pfeiler (1 breit) an x, x+5, …; der Stein steht darauf. st = Stufe je Pfeiler (+ abwärts). Rückgabe: Spalte des Pfeilers hinter dem letzten Stein"""
    for i in range(n):
        X = x+5*i*d; Y = y+st*i; L.put(X, Y-1, 'į' if d > 0 else 'ų'); L.box(X, X, Y, Y+pf-1, '#')
    return x+5*n*d
def tor(L, x, y):
    # Bauklotz-Tor: zwei Säulen, Balken
    L.box(x, x, y-4, y-4, 'B'); L.box(x, x+4, y-5, y-5, 'B'); L.put(x+4, y-4, 'B')
def l1():
    # Erste Reihe: anstoßen und loslaufen
    L = B(214, 25, 19); G = 19
    L.on(10, 'g'); L.pit(20, 38); dom(L, 19, G, 4); L.star(29, G-4); L.on(47, 'ǯ'); L.on(57, 'C')
    L.box(66, 68, G-2, G-1, '#'); L.box(69, 71, G-4, G-1, '#'); L.pit(72, 95); dom(L, 71, G-4, 5, 1, 1); L.star(83, G-7); L.put(70, G-5, 's'); L.on(103, 'j'); L.on(112, 'C')
    L.on(119, 'ǯ'); L.box(124, 126, G-3, G-1, '#'); L.box(127, 131, G-7, G-1, '#'); L.star(129, G-9); L.box(132, 137, G-3, G-1, '#'); L.pit(145, 183); dom(L, 144, G, 3); L.isl(159, 164, G, 2); L.put(162, G-1, 'g'); dom(L, 165, G, 3); L.isl(180, 183, G-3, 5); L.on(191, 'h'); L.on(200, 'C'); L.on(209, 'F'); return "First Push", L
def l2():
    # Zwei Etagen: unten rechts hinüber, oben zurück zum Stern, dann wieder hinunter
    L = B(226, 32, 25); G = 25
    L.on(9, 's'); L.on(18, 'ǯ'); L.pit(29, 62); dom(L, 28, G, 3); L.isl(43, 47, G, 2); L.isl(48, 50, G-3, 1); L.isl(52, 53, G-6, 1); L.box(47, 47, G-9, G-8, '#'); dom(L, 46, G-9, 3, -1); L.isl(26, 31, G-9, 1); L.star(28, G-11); L.isl(56, 58, G-3, 1); L.on(70, 'C')
    L.on(79, 'g'); L.box(88, 93, G-3, G-1, '#'); L.box(94, 97, G-6, G-1, '#'); L.pit(98, 128); dom(L, 97, G-6, 6, 1, 1); L.put(112, G-9, 'o'); L.star(119, G-6); L.on(136, 'ǯ'); L.on(146, 'C')
    L.pit(155, 196); L.isl(156, 158, G-2, 1); L.isl(161, 163, G-5, 1); dom(L, 164, G-5, 3); L.isl(179, 184, G-5, 1); L.put(182, G-6, 'ǯ'); L.star(180, G-9); L.isl(188, 190, G-2, 1); L.on(204, 'j'); L.on(212, 'C'); L.on(221, 'F'); return "Up and Back", L
def l3():
    # Kinderzimmerturm: Dominos als Brücken von Regal zu Regal, hin und her nach oben
    W, H = 46, 60; L = B(W, H, 55); G = 55
    L.box(0, 1, 5, G-1, '#'); L.box(W-2, W-1, 5, G-1, '#'); L.on(12, 's'); L.box(18, 20, G-3, G-1, '#'); L.isl(24, 27, G-6, 1); dom(L, 28, G-6, 2); L.isl(38, 43, G-6, 2); L.put(41, G-7, 'ǯ'); L.star(33, G-3)
    L.isl(41, 43, G-9, 1); L.isl(36, 38, G-12, 1); L.put(37, G-13, 'C'); dom(L, 35, G-12, 4, -1); L.isl(9, 15, G-12, 2); L.star(12, G-9); L.isl(4, 6, G-16, 1); L.isl(9, 11, G-20, 1); L.put(10, G-21, 'j'); dom(L, 12, G-20, 3); L.isl(27, 31, G-20, 2); L.put(30, G-21, 'C')
    L.isl(36, 38, G-23, 1); L.isl(41, 43, G-27, 1); L.isl(34, 38, G-30, 2); L.put(37, G-31, 'ǯ'); dom(L, 33, G-30, 3, -1, -1); L.star(41, G-35); L.isl(15, 18, G-33, 2); L.isl(8, 11, G-36, 1); L.isl(3, 5, G-39, 1); dom(L, 6, G-42, 1); L.isl(11, 14, G-42, 1); L.isl(18, 28, G-45, 2); L.put(25, G-46, 'F'); return "Shelf Climb", L
def l4():
    # Die Reihe steht hinter dir wieder auf: unterwegs hüpfen und ducken
    L = B(236, 26, 20); G = 20
    L.on(10, 'ǯ'); L.on(20, 'g'); L.pit(31, 74); dom(L, 30, G, 9); L.box(41, 42, G-9, G-4, 'B'); L.box(56, 57, G-9, G-4, 'B'); L.star(49, G-5); L.star(65, G-6); L.on(82, 'C')
    L.box(91, 92, G-3, G-1, '#'); L.pit(93, 131); dom(L, 92, G-3, 4); L.isl(112, 113, G-3, 1); L.isl(114, 116, G-7, 1); L.put(115, G-8, 's'); dom(L, 117, G-7, 3, 1, 2); L.on(139, 'ǯ'); L.on(149, 'C')
    L.pit(158, 206); dom(L, 157, G, 3); L.isl(172, 174, G, 2); L.row(172, 174, G-1, '^'); dom(L, 175, G, 2); L.isl(185, 187, G, 2); L.row(185, 187, G-1, '^'); dom(L, 188, G, 3); L.isl(203, 206, G, 2); L.star(180, G-6); L.on(214, 'h'); L.on(221, 'C'); L.on(231, 'F'); return "Don't Look Back", L
def l5():
    # Anschießen: Die Reihe drüben muss fallen, bevor man springt
    L = B(238, 28, 21); G = 21
    L.on(9, 'j'); L.pit(18, 46); L.isl(24, 26, G-1, 1); dom(L, 32, G-2, 3); L.isl(47, 50, G-2, 2); L.star(30, G-7); L.on(56, 'ǯ'); L.on(66, 'C')
    L.box(75, 78, G-4, G-1, '#'); L.pit(79, 118); L.isl(83, 84, G-7, 1); dom(L, 91, G-6, 2, 1, 2); L.isl(101, 103, G-2, 1); L.put(102, G-3, 'ǯ'); L.isl(107, 109, G-6, 1); dom(L, 116, G-3, 1, 1, 0); L.star(103, G-10); L.isl(121, 123, G-3, 3); L.on(131, 'g'); L.on(140, 'C')
    L.on(147, 'ǯ'); L.box(153, 155, G-3, G-1, '#'); L.box(156, 159, G-7, G-1, '#'); L.pit(160, 204); dom(L, 159, G-7, 4, 1, 1); L.isl(179, 182, G-3, 1); L.put(181, G-4, 's'); dom(L, 178, G-11, 3, -1); L.isl(184, 186, G-7, 1); L.isl(179, 181, G-11, 1); L.isl(161, 163, G-11, 1); L.star(162, G-13); L.isl(190, 192, G-3, 1); dom(L, 193, G-3, 2, 1, 1); L.on(212, 'h'); L.on(220, 'C'); L.on(233, 'F'); return "Trick Shot", L
def l6():
    L = B(252, 32, 25); G = 25
    L.on(9, 'ǯ'); L.box(14, 16, G-3, G-1, '#'); L.box(17, 21, G-6, G-1, '#'); L.put(20, G-7, 'g'); L.pit(22, 60); dom(L, 21, G-6, 3, 1, 2); L.isl(36, 39, G, 2); L.put(38, G-1, 'ǯ'); L.isl(40, 41, G-3, 1); L.isl(43, 45, G-6, 1); dom(L, 46, G-6, 2, 1, 1); L.star(37, G-9); L.isl(56, 60, G-4, 6); L.on(68, 'C')
    L.box(77, 79, G-4, G-1, '#'); L.pit(80, 124); dom(L, 79, G-4, 4); L.isl(99, 101, G-4, 1); L.isl(103, 104, G-8, 1); dom(L, 98, G-11, 2, -1); L.isl(99, 101, G-11, 1); L.isl(84, 88, G-11, 1); L.star(86, G-14); dom(L, 105, G-8, 4, 1, 1); L.star(118, G-9); L.on(132, 's'); L.on(140, 'C')
    L.on(150, 'ǯ'); L.pit(159, 214); dom(L, 158, G, 4); L.isl(178, 180, G, 1); L.put(179, G-1, 'ǯ'); L.isl(181, 182, G-3, 1); L.isl(184, 186, G-6, 1); dom(L, 187, G-6, 3, 1, -1); L.isl(202, 206, G-9, 1); L.put(205, G-10, 'j'); L.isl(210, 214, G-5, 1); L.on(222, 'C'); L.on(231, 'ǯ'); L.on(246, 'F'); return "Chain Reaction", L
def lf():
    L = B(284, 27, 20); G = 20; L.box(8, 158, 0, 1, 'B')
    L.on(10, 'ǯ'); L.pit(20, 48); dom(L, 19, G, 3); L.isl(34, 36, G, 2); L.put(35, G-1, '^'); dom(L, 37, G, 2); L.isl(47, 48, G, 2); L.star(35, G-6); L.on(56, 's'); L.on(65, 'C')
    L.box(74, 77, G-4, G-1, 'B'); L.pit(78, 117); dom(L, 77, G-4, 3); L.isl(92, 95, G-4, 1); L.put(94, G-5, 'ǯ'); L.isl(100, 102, G-8, 1); dom(L, 103, G-8, 3, 1, 2); L.star(94, G-11); L.on(126, 'C')
    L.on(136, 'g'); L.pit(144, 162); L.box(150, 151, G-9, G-4, 'B'); dom(L, 143, G, 4); L.star(155, G-5); L.on(169, 'ǯ'); L.tail(180); return "Toy Chest Castle", L
if __name__ == "__main__": save(25, "spielzeug", "kistenburg", [l1, l2, l3, l4, l5, l6, lf])
