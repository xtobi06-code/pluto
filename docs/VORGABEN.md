# Vorgaben für Pluto

Was im Verlauf der Entwicklung festgelegt wurde. Vor jeder neuen Welt, jedem Level und jedem Boss durchgehen. Aussehen im Einzelnen: `STIL.md`, ältere Boss-Messwerte: `BOSSE.md`.

## 1. Kern des Spiels
- Steuerung bleibt schlicht: links, rechts, springen (Doppelsprung mit schwächerem zweiten Sprung), Blaster. **Keine weiteren Knöpfe oder Fähigkeiten.** Neues steckt im Level, nicht in der Steuerung. (Die Geräte aus „Campaign 2“ wirken überladen und bleiben ein versteckter Versuch.)
- Sprung immer gleich hoch. Querformat, Handy zuerst.
- Oberfläche komplett Englisch. Unterhaltung und Berichte Deutsch.
- Nichts darf an bekannte Spiele erinnern (keine ?-Blöcke, keine Geister, die beim Hinsehen erstarren, keine Röhren usw.).
- Name, App Store und Wirtschaftlichkeit ruhen.

## 2. Aufbau einer Welt
- Sechs Level und eine Festung mit Boss. Eigene Palette, Landform, Himmelskörper, Bodenmaterial, Musikstimmung, Startbasis, Karte, Planet.
- **Ein neues Element**, das man in den ersten Sekunden versteht und das bis 6 immer wieder anders gefordert wird.
- **Ein neues Monster, das wirklich etwas Neues kann**, nicht nur anders aussieht. Klare Ankündigung vor dem Angriff.
- Ein Boss mit eigener Idee, ein Skin nach dem Boss.
- Die Festung passt zum Stil der Welt und ist an einer großen Form sofort zu erkennen.

## 3. Level
- **Nichts wiederholen:** Jedes Level hat einen eigenen Einfall, jeder Abschnitt eine eigene Form. Keine Schablonen (Plateau mit Stachelgraben, Treppe hoch, Treppe runter), keine zweimal gebaute Stelle, keine gleichen Sternplätze. Jedes Level endet anders.
- Gelände statt langer flacher Böden. Keine leeren Laufstrecken.
- Sterne liegen auf Umwegen, sind sichtbar oder zu ahnen und **immer erreichbar, mit Rückweg**. Nie nur mit perfektem Sprung.
- Sprünge brauchen Spielraum: Prüfung auch mit etwas schwächerem Sprung (×0,965).
- Checkpoints nicht innerhalb von zehn Feldern hintereinander.
- Gegner so gesetzt, dass der Weg abwechslungsreich ist, nicht auf Landeplätzen, die man nicht sehen kann.
- Keine Sackgassen, in denen man feststeckt. Nichts Verdecktes oder Überflüssiges herumstehen lassen.
- Sterne werden in der Reihenfolge gezeigt, in der man an ihnen vorbeikommt, nicht von links nach rechts (`tools/sternfolge.py`, nach neuen Türmen oder umgezogenen Sternen neu rechnen). Gespeichert bleibt die Lage.
- Jeder Stern ist vom Weg aus zu sehen und liegt nicht hinter einem. Auch nachsehen, ob etwas hindurchfährt (Züge).
- Nach dem Tod stehen Boss, Gegner und Aufbau genau so da wie beim Betreten (`js/E2-bossneustart.js`; Prüfung `zufall.py`, `nachsieg.py`). Wer in `setup` etwas in Listen legt, räumt es beim nächsten Mal auf.
- Zu zweit kann nur getroffen werden, wer sich nach Start oder Rückkehr schon bewegt hat. Flaggen stehen immer auf festem Boden.
- Zu zweit wartet niemand auf ein schweigendes Gerät: nach sechs Sekunden ohne Meldung geht es allein weiter, bei Rückkehr wieder gemeinsam (`js/E5-koop-da.js`). Ein Start holt den anderen aus jedem Menü; geht es nicht, steht da, warum.
- Was der Erste verbraucht, muss für den Zweiten wiederkommen (`verbraucht.py`).
- Dinge, die Spieler bewegen und die aneinanderstoßen (Bälle), rechnen beide Geräte gleich: Eingaben mit Schrittnummer, bei Verspätung zurückspulen (`js/C4-welt22.js`, Prüfung `koop_baelle.py`). Nicht an die verzögert gezeigte Figur kleben.
- Benutzbares verschwindet nicht vor der Nase, und man kommt überall wieder herunter. Töne nur bei echtem Aufprall und in Hörweite, nie in jedem Schritt.
- Vor größeren Auslieferungen: `zufall.py`, `tipper.py`, `koop_ablauf.py`, `koop_rand.py`, `koop_zufall.py`.
- Was sich bewegen kann, bewegt sich, wenn man darauf steht. Eine Plattform, die aus Absicht stehen bleibt, wirkt wie ein Fehler.
- Kein Monster mit eigener Idee fällt auf einen Schuss von vorn: Es hat eine Seite oder einen Moment (`js/E1-monsterregeln.js`, für neue Monster dort eintragen).
- Mindestens vier Monster je 100 Felder, ruhige Strecken höchstens etwa 20 Felder (`tools/dichte.py` füllt auf, Ergebnis in `tools/dichte.json`).
- Wie man einen Boss trifft, muss man sehen können: am besten in allen Phasen derselbe Gedanke, und das, was man benutzen soll, leuchtet oder reckt sich. Kein Ziel, das man nur aus dem Code kennt (Morphas Faden).
- Nach dem Tod beginnt jeder Boss in Phase 1 mit frischem Zustand (`js/E2-bossneustart.js`, prüfen mit `neustart.py`).
- Im Bosskampf gibt es keine Stelle, an der man stehen bleiben kann, auch nicht in Phase 1 und nicht am Rand. Messen mit `bossdruck.py`: überall mindestens etwa 8 Treffer je Minute im Stehen. Gerade Zahl an Fächergeschossen geht links und rechts vorbei, also ungerade.
- Hindernisse, die man abwarten soll (Sandfall, Strahl), sind auf ganzer Fläche wirksam: weder durchhüpfen noch darin stehen bleiben.
- Plattformen, die man braucht, kommen zu einem. Niemand soll raten, wo er stehen muss.
- Frühe Welten leicht, späte fordernd, aber fair.

## 4. Monster
- Dürfen einen herausfordern, nicht nur Deko sein („holen einen nie ein“ war ein Mangel).
- Bewegung passt zum Körper: läuft nicht rückwärts, schwebt nicht grundlos, zittert nicht.
- Abläufe hängen an `e.t` und der Karte, damit sie zu zweit gleich laufen.

## 5. Bosse
- **Jeder wird auf seine eigene Art besiegt.** Kein bloßes „warten, draufspringen“. Die Umgebung, sein eigener Angriff oder ein Trick ist der Schlüssel, und der darf sich bei keinem anderen Boss wiederholen.
- Drei Phasen, die sich nicht nur im Tempo unterscheiden. In jeder kommt etwas dazu, gern verändert sich der Raum.
- Schwerer als die der Welten 9–14 (die waren leichter als die des ersten Systems), aber fehlerfrei schaffbar: Jeder Angriff ist angesagt, nichts trifft ohne Vorwarnung, keine Stelle, an der man sicher stehen bleiben kann.
- **Keine Wand zwischen Spieler und Boss, hinter der man wartet**, und kein Boss, der immer wieder an derselben Stelle hängt. (Der alte Amber Rex rammte nur seinen Pfeiler: zu leicht, nicht besonders.) Nach dem Bau den Film ansehen und fragen: Bewegt sich der Kampf durch den ganzen Saal? Muss man etwas tun, das man sonst nirgends tut?
- Hinweistexte bleiben aus. Man muss es sehen können: was gefährlich ist, was offen liegt.
- Figuren mit Gewicht: Ein Raubtier läuft und springt, es schwebt nicht. Laufzyklus vorwärts, Füße haben Kontakt.
- Keine Doppelungen im Aussehen. Belegt sind: Ritter mit Schwert, Golem, Wurm, Ufo, Sturmauge, Ringscheibe, Krake, **Kuttengestalt/Hirte mit Stab, Sichelträger**, Fleischblume, Zahnradriese, Anglerfisch, Kristallkaiserin, Raubkatze aus Strom. **Also keine Kutte, kein Stab, keine Sense, nichts, was so gelesen werden kann.**
- Kampf sieht dramatisch aus, aber die Arena bleibt lesbar: Echte Wände statt halb hineinragender Pfosten.
- Schüsse und Strahlen lange genug zu sehen (Strahl etwa 0,5 s Ansage).

## 6. Aussehen
- Kein „vibe-coded“-Look: keine einfarbigen Klötze, keine Himmelskörper ohne Detail, keine Leuchtkreise mit harter Kante, keine abgeschnittenen Effekte, nichts Halbes im Bild.
- Planet mit Ring: Ring hinten läuft hinter dem Planeten.
- Funken sind Zickzack-Bögen, Feuer sind Flammen, Wasser hat eine Oberfläche.
- Menüfarben bleiben Blau und Orange.
- Neue Welten müssen sich auf einen Blick von allen anderen unterscheiden.

## 7. Klang
- Weich, leise, realistisch. Keine Melodien, nichts Schrilles, nichts, was sich stapelt.
- Muss am Handy hörbar sein (Anteile über 400 Hz).
- Jeder Angriff hat einen eigenen, zu ihm passenden Ton.

## 8. Zu zweit
- Alles läuft auf beiden Geräten gleich und zur selben Zeit. Das hat Vorrang vor allem anderen.
- Jedes neue Element und jeder Boss funktioniert von Anfang an im Koop und wird dort geprüft (`koop_welten.py`, `koop_bosse.py`).
- Kein Rempeln, vier gemeinsame Herzen, der Boss zielt abwechselnd.
- **Alles, was der eine macht, sieht der andere.** Zeichnet ein neues Element etwas nur für `P` (Schirm, Blase, Schweif, Haltung), gehört dasselbe für den Partner in `js/E0-partnerbild.js`. Hängt man an etwas Beweglichem, dort in `coAnker` eintragen. Prüfen: `partnerbild.py`, mit `--bilder` auch ansehen.
- Freigaben nie beim Laden aus `WORLDS` berechnen (die späteren Welten kommen erst danach dazu) und in Prüfprogrammen nie von Hand freischalten. `koop_frei.py` startet jede Festung über den echten Weg.

## 9. Sternkarten und Galaxie
- System 1: Welten 1–8. System 2 (zwei Sonnen): 9–14, bleibt so. System 3: Welten 15–22 (acht Welten), eigener Aufbau. System 4 „Comet Veil“: Welten 23–30 (acht Welten auf einer Welle, `docs/WELTEN4.md`). Das nächste beginnt mit Welt 31.
- Aufgeräumt, alle Planeten auf einen Blick, nichts darf sich überdecken. Jedes System hat eine eigene Gestalt.
- Eine Galaxie ist der Weg von Sonnensystem zu Sonnensystem.

- Der Weg in der Galaxie liegt genau auf einem Spiralarm (`galArm` in `B8-galaxie.js`): Systeme, gepunktete Linie, Sterne und Lichter benutzen dieselbe Kurve.

## 9b. Zeichnen ohne lose Teile
- Körper, Hälse, Schwänze, Beine, Knochen und Ranken aus einem Zug (`leib`, `glied`, `knochen` in `C0-system2c.js`), nicht aus einzelnen Ellipsen und Vierecken.
- Zacken, Mähnen, Kämme und Kronen sind eine Form mit gemeinsamem Fuß, der im Körper verläuft (`kamm`). Nichts schwebt frei um eine Figur, nichts endet mit einer harten Kante auf ihr.
- **Kein Umriss** um Figuren, Bosse, Monster und Blöcke, auch kein dunkler Rand aus einer größeren Form dahinter. Überdecken sich gleichfarbige Teile, trennt sie ein weicher Schatten, der nur innen liegt (`figur` und `SAUM` in `C0-system2c.js`, angemeldet in `D9c-figuren.js`). Maßstab sind Voltra, die Prism Empress und die Skins.
- Im Boden keine Bildchen je Kachel: große Funde liegen als Einlagen quer über mehrere Felder (`C6-einlagen.js`), Nachbarn sind nie gleich.
- Keine Flagge kurz vor einer Festung, das Tor speichert selbst. Ist die Strecke sonst länger als 62 Felder, eine Flagge 26 bis 45 Felder davor (`festung` in `tools/bau.py`).
- Keine Blöcke, die nur herumhängen: Jeder Block trägt, versperrt oder schützt.

## 10. Bevor etwas herausgeht
- Jedes Level: Lösung, Sterne mit Rückweg, Münzen, Sackgassen (`levelcheck.py`, `sterncheck.py`), geschwächter Sprung, Wiederholungen (`muster.py`), leere Strecken (`leere.py`).
- Jeder Boss: Testspieler siegt ohne Treffer, im Einzelspiel und zu zweit, Töne geprüft.
- Alles einmal ansehen: Bilder von jedem Level, Film von jedem Bosskampf.
- Kommt derselbe Mangel zweimal vor, gehört er hier hinein.
