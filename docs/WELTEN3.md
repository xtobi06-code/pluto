# Drittes Sonnensystem: Welten 15–22
Je Welt sechs Level und eine Festung. Regeln: VORGABEN.md. Neue Dateien: `js/B0…`, Level: `tools/worldNN.py`.

| Nr | Name | Element | Monster | Boss und seine Idee | Skin |
|---|---|---|---|---|---|
| 15 | Sky Harbor | Seilplattformen: sinkt die eine, steigt die andere; mit Ballast (Säcke) sinkt eine Seite schneller, morsche Seile (ʀ) reißen, wenn man unten wartet | Crate Crab: Kiste als Fähre über Stacheln | Captain Tusk: Seine Kugel auf die eine Schale, man selbst auf der anderen, fliegt hinauf und platzt einen Ballon | Tusk |
| 16 | Sunken Dunes | Treibsand, sinkende Steine, Sandfälle | Scarab Roller: Kugel hält Schüsse ab, nur von hinten oder oben zu treffen; danach rollt sie allein, prallt an Wänden ab und kommt zurück | Sandstone Sphinx: bricht durch Platten, die sie selbst beim Springen zerbricht; Augenstrahlen tief (springen) oder hoch (unten bleiben), auf ganzer Länge tödlich | |
| 17 | Giant Garden | Blütenwelle: Blüten gehen nacheinander auf und zu | Pollen Bumble: Pollen wird zum Dornbusch | Morpha: Raupe, Kokon, Motte | |
| 18 | Ghost Moor | Irrlicht fliegt vor und lässt Stege leuchten | Stilt Heron: unter den Stelzen durch | Old Mire: Laterne am Ring in der Hand (kein Stab, keine Kutte). Wer beim Glockenschlag im Dunkeln steht, den packt das Moor | |
| 19 | Iron Express | Züge nach Fahrplan (č ĝ ĵ ņ): auf den Dächern fahren, hohe Abteilwagen und niedrige Flachwagen; Flügelsignale (ŧ) | Handcar Duo (ğ): zwei pumpen im Wechsel, rauschen heran | Ironhorn: stößt Wagen durch den Saal; Hebel klappt den Federpuffer hoch, der Eisenwagen kommt zu ihm zurück, der Feuerwagen soll durch | Stoker |
| 20 | Paper Peaks | Klappseiten (ř ű ţ): stehen bleiben, die Seite trägt einen übers Scharnier, abspringen jederzeit | Pop-up Jaw (ő): liegt flach, klappt auf | Thousandfold: Frosch, Kranich, Tiger; zwischen die Buchseiten klappen | Foldmaster |
| 21 | Amber Jungle | Harzwände (ŵ): kleben und abspringen; Langhälse (ļ) heben einen hinauf | Pterosaur (ź): packt und trägt davon, tut nicht weh | Amber Rex: Rodeo. Auf den Rücken springen (ab Phase 2 nur, wenn die Zacken anliegen), mit links/rechts lenken, beim Bocken im richtigen Moment hüpfen und ihn ins heiße Harzbecken reiten; Phase 3 ein Satz genau auf die dicke Kruste in der Mitte | Bonehunter |
| 22 | Starlight Circus (Finale) | Zirkusbälle (ŭ) rollen über Stacheln; Feuerreifen (ů), Zeile G-4 durchrollen, G-5 springen | Seal (ŷ): nur ohne Ball verwundbar | The Ringmaster: Kanonenschuss auf Trapez, Riesenball und drei Zauberkästen | Showstopper |

Ideen für System 4: Flipperwelt, Tinteninseln, Süßigkeiten, versunkene Stadt.


## Lehren aus 19–22
- Neue Dateien: `C0` (Look), `C1`–`C4` (je Welt), `C5` (Festungen). Wege für Münzen: `tools/spuren.py`, dann `tools/muenzen.py`.
- Monster, die jemanden bemerken, melden das über `monRuf`/`MON_RUF` (C1), sonst laufen sie im Koop auseinander. Gleichstand vermeiden: Gastgeber gerade, Gast ungerade Schritte.
- Plattformen, deren Lage nur von `levelTime` abhängt, in `levelcheck.py` bei `FN` eintragen: Die Suche wird viel schneller.
- Haltegriffe (Seite, Harz, Ball, Kanone, Flugsaurier) laufen alle über `mechHold`; im Tod in `mechPre` lösen.
- Pfeiler im Bosssaal beim Ausmessen ausblenden (`arenaLockFind`).
- Koop: belegte Typen bis 60, 68 = Sternlinien, 69 = Skarabäuskugel, neue ab 70.
