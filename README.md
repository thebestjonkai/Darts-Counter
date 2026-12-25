# Darts Counter

Eine kleine Website, mit der man seine geworfenen Darts trackt – ohne Installation, ohne Server.

## Funktionen

- **Training:** freie Aufnahmen à 3 Darts
- **301 / 501:** Rest-Anzeige, Bust-Erkennung und Checkout-Vorschlag
- **Double Out oder Single Out** einstellbar
- **Statistik** (einklappbar): Darts, 3-Dart-Ø, höchste Aufnahme, 180er, 100+, Board-Treffer
- **Würfe** (einklappbar): Verlauf aller Aufnahmen, Rückgängig-Funktion
- **Modus** (einklappbar): Training, 301, 501, Double/Single Out
- Daten bleiben im Browser gespeichert (`localStorage`)

## Benutzung

`index.html` im Browser öffnen. Pro Dart erst Single/Double/Triple wählen (Standard: Single), dann das Feld tippen.

## Projektstruktur

```
index.html          Seite
css/style.css       Styles
js/darts.js         Punkte- und Checkout-Logik (ohne DOM)
js/app.js           Zustand, Spielregeln, Darstellung
icons/favicon.svg   Tab-Icon
tests/darts.test.js Tests für js/darts.js
```

## Tests

```
node tests/darts.test.js
```
