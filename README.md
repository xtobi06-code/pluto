# Pluto

Jump'n'Run im Weltraum: Astronaut Pluto, 14 Welten mit je 6 Leveln und einer Festung, dazu Party, Trap Lab, Showdown und Comet Chase für bis zu 8 Spieler und ein Level-Editor.
Läuft im Browser, auch auf dem Handy im Querformat.

**Spielen:** https://xtobi06-code.github.io/pluto/

## Aufbau

| Ordner | Inhalt |
|---|---|
| `index.html` | Seitengerüst und Styles |
| `js/boot.js` | lädt Leveldaten und Spielcode |
| `js/01-…11-*.js` | Spielcode, nach Bereichen getrennt (werden in dieser Reihenfolge als ein Skript ausgeführt) |
| `levels/` | Level als JSON, eine Datei pro Welt |
| `tools/einzeldatei.py` | baut alles zu einer einzigen HTML-Datei zusammen (für Claude-Artifacts) |

Lokal testen: `python3 -m http.server` im Ordner starten und `http://localhost:8000` öffnen
(direktes Öffnen der `index.html` geht nicht, weil die Leveldateien nachgeladen werden).

Spielstände liegen nur im Browser (localStorage), nicht im Repo.
