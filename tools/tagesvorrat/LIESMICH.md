# Vorrat der täglichen Aufgaben
Reihenfolge (Zwischenstände liegen in /tmp/s2/tag):
1. `levels_holen.py`: Kampagnenlevel als Text. 2. `test.py 0 40` und `test.py 1 40` nebeneinander: baut Level aus Abschnitten (auch gespiegelt), der Testspieler spielt jedes viermal.
3. `node drift.js 1 5`, `node beam.js 2 15`: Rätsel samt Härte (Anteil der Versuche, die ein vorausschauender Testspieler mit genau den erlaubten Zügen schafft).
4. `pack.py`: wählt je Wochentag passende Härte und schreibt `js/93-tagesvorrat.js`. Ausgeliefertes steht in `/tmp/s2/tag/fest.json` und bleibt vorne.
5. `node tools/pruefung/raetsel.js`, danach Längen und Summen in `tools/pruefung/raetsel_fest.json` eintragen.
