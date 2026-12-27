# Grafik-Regeln für Pluto

Ziel: Es soll aussehen, als hätte jemand jede Farbe und Form für dieses Spiel ausgesucht.

1. **Kräftige Farben, passend zum Ort.** Maßstab sind die Skins: satt, mit Verlauf und Glanz, Schatten farbig (Violett/Blau) statt grau. Jede Welt hat eine eigene Palette (WORLD_LOOK), Hintergrund und Boden liegen in verschiedenen Farbtönen. Nichts Blasses, nichts Schlammiges.
2. **Ein Akzent.** Sonnengelb (PAL.accent) mit dunkler Schrift (PAL.tint) heißt „hier tippen“. Sonst nirgends in Menüs.
3. **Leuchten nur bei Lichtquellen:** Sonne, Lava, Triebwerk, Laternen, Sterne zum Sammeln. Kein Schein hinter Texten, Karten, Knöpfen.
4. **Eine Lichtrichtung:** oben links. Glanz links oben, Schatten rechts unten.
5. **Form vor Verlauf.** Landschaften aus klaren Flächen und Kanten. Figuren, Bosse, Blöcke und Knöpfe bekommen Volumen durch Verlauf und Glanz, keine Umrisse.
6. **Eigene Schrift** (Grandstander), keine Systemschrift, keine Emojis als Symbole. Symbole werden gezeichnet.
7. **Knöpfe wie Rumpfplatten:** zwei abgeschnittene Ecken, Verlauf, Glanzkante, dunkle Unterkante. Petrol = normal, Sonnengelb = Hauptaktion. Keine Pillen, kein Glas.
8. **Lesbarkeit im Level:** Hintergrund entsättigt und kontrastarm, Spielfläche mittel, Figuren und Gefahren am kräftigsten.
9. **Weniger Deko.** Jedes Detail gehört zum Ort. Keine schwebenden Funkelsterne ohne Grund.

## Festungen und Monster
- Jede Welt hat ein eigenes Festungsbauwerk (`js/34-bosse-neu.js`): eine große, sofort erkennbare Idee (Sonnenscheibe, Kristallfächer, Drachenschädel, Kommandoring, Blitzfänger, goldener Ring, Brillant, Portal). Dieselbe Zeichnung steht auf Karte und Planet.
- Jede Welt hat ein eigenes Monster (`js/34-bosse-neu.js`) mit klarer Ankündigung vor dem Angriff. Abläufe hängen nur an `e.t` und der Karte, nie am Spieler, sonst laufen sie im Mehrspieler auseinander.
- Verteilt werden sie mit `tools/monster.py`.

## Eigenständigkeit (für eine spätere Veröffentlichung)
- Keine Motive, die an bekannte Spiele erinnern: keine ?-Blöcke, keine Sterne mit Gesicht. Itemblöcke sind schlichte grüne Platten mit zwei Pfeilen nach oben (nie gold, das gehört den Münzen); Sterne facettiert (`icStar` in 01-core.js), Münzen mit Ringplanet, Supernova als explodierende Sonne.
- Neue Figuren vor dem Einbau kurz prüfen: Erkennt jemand darin eine fremde Figur, wird sie geändert.

## Halb gedrehte Figuren
Alle Skins schauen halb nach rechts. Der sichtbare Arm sitzt an der zugewandten Schulter (links der Mitte, x etwa -0,1), Embleme, Knöpfe und Gürtelschnalle liegen rechts der Mitte (x etwa +0,09). Eine abgewandte Schulter steht vorn, halb hinter der Brust. Nichts Festes (Schild, Schwert) ragt lose hinten heraus. Das nahe Bein ist das linke und liegt vorn, das ferne ist dunkler und dahinter. Beine liegen immer unter dem Körper, im Sprung schwingt der Arm nach hinten (nie vors Gesicht).
