# Töne
Zwei Arten: gerechnete Töne (`syn`, `hiss`, `clank` in `js/40-klang.js`) für Klicks, Münzen, Laser, Menü, und Aufnahmen (`rec` in `js/43-aufnahmen.js`) für alles, was lebt, kracht, platscht oder stampft.

## Damit Aufnahmen zum gezeichneten Stil passen
- Kurz: Schritt um 0,25 s, Aufprall 0,4 s, Brüllen höchstens 1,5 s. Kein Raum, kein langer Nachhall.
- Höhen weg (Tiefpass 2–4 kHz), leicht gesättigt, Mitten um 700 Hz angehoben, damit das Handy sie wiedergibt.
- Jedes Mal ein wenig andere Tonhöhe (`recV`), sonst klingt es wie ein Stempel.
- Leise Schicht gerechneter Töne darunter hält sie mit dem Rest zusammen.
- Lautstärke mit `tools/pruefung/boss_ton.py` messen.

## Quellen (alle CC0 1.0, keine Nennung nötig)
npm-Paket `game-sound-effects` 0.2.6 (Kenney, OpenGameArt, Freesound). Name im Spiel: Bausteine mit Tonhöhe
- rxBruell: roar-3 ×0,8 · rxKnurr: roar-4 ×0,75 · rxSchritt: impactSoft_heavy_000 ×0,6, footstep_grass_002 ×0,6, impactMining_001 ×0,5
- rxRamm: ground_slam-5 ×0,75, wood_chop-2 ×0,6 · rxBiss: impactWood_heavy_001 ×0,7, eat-2 ×0,6 · rxSchwanz: whoosh-1 ×0,6
- rxHarz: squish-1 ×0,5, bubbles-2 ×0,6 · rxBruch: impactGlass_heavy_003 ×0,5, ground_slam-1 ×0,9, ice-2 ×0,9
