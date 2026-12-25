# CLAUDE.md

Statische Darts-Tracker-Website, Vanilla HTML/CSS/JS, kein Build, keine Dependencies. UI-Sprache: Deutsch.

## Wichtig

- Die Seite wird oft direkt per `file://` geöffnet → **keine ES-Module** (`type="module"` scheitert dort an CORS). Klassische `<script>`-Tags; `js/darts.js` muss vor `js/app.js` geladen werden.
- `js/darts.js` bleibt DOM-frei und exportiert per `module.exports`-Guard, damit die Node-Tests es laden können.
- Gespeicherte Daten: `localStorage['darts-tracker-v2']`. Format ändern nur mit Migration in `js/app.js` (wie die von v1 `darts-tracker`), sonst gehen Nutzerdaten verloren.

## Datenmodell

- Dart: `{n, m}` – `n` = Segment (0 = Miss, 1–20, 25 = Bull), `m` = Multiplikator 1–3 (Bull max. 2)
- Visit: `{d: [Darts], bust?: true}` – max. 3 Darts, kürzer bei Bust/Checkout
- State `S`: `{visits, cur, game, out}`; `game` = `null` (Training) oder `{from, start}`; `out` = `'double' | 'single'`

## Tests

`node tests/darts.test.js` nach Änderungen an `js/darts.js`.
