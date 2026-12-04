# Architektur GeoConvert

Kleine Electron-App: Lat/Lon (WGS84) in andere Koordinatenformate umrechnen. Systeme sind getrennt, Abhängigkeiten gehen nur nach innen.

## Systemkarte

| System | Ort | Aufgabe | Darf kennen |
|---|---|---|---|
| geo (core) | `modules/geo/index.js` | Einstieg: Formatliste, `convert`, `formatAs`, `parseNumber`, `validate` | `input`, `formats/*` |
| geo/input | `modules/geo/input.js` | Zahl lesen, Koordinaten prüfen | nichts |
| geo/formats | `modules/geo/formats/<id>.js` | je Format ein Teil (`dd`, `utm`) | nur `shared/` |
| geo/shared | `modules/geo/shared/wgs84.js` | Konstanten (Ellipsoid) | nichts |
| Ansicht | `index.html`, `renderer.js`, `styles.css` | Felder lesen, Ergebnis zeigen, keine Rechnung | nur `window.GeoConvert` |
| Hülle | `main.js` | Fenster, Electron-Grundschutz | nur Electron |

Datei-Ein-/Ausgabe gibt es nicht (nur Eingabefelder). Kommt sie, gehört sie als Adapter neben `main.js`/Preload (IPC), nicht in `modules/geo`. Einen Preload braucht die App heute nicht, weil es keine IPC-Kanäle gibt.

## Abhängigkeitsregeln

1. `modules/geo` hat kein DOM, kein Electron, keine Dateien, kein Netz und kennt `renderer.js`/`main.js` nicht.
2. Ein Format nutzt nur `shared/`, nie ein anderes Format.
3. Die Ansicht spricht nur über `window.GeoConvert` und rechnet nicht selbst.
4. Geprüft von `tests/deps.test.js` (läuft mit `npm test`).

## Neues Format andocken

Datei `modules/geo/formats/<id>.js` nach dem Vertrag `{ id, label, convert(lat, lon) -> Daten, format(Daten) -> Text }` anlegen
(Vorlage `dd.js`), in `modules/geo/index.js` und per `<script>` in `index.html` eintragen. Das Auswahlfeld füllt sich selbst.
Wert-Test in `tests/geo.test.js` ergänzen.

## Electron-Grundschutz

`contextIsolation`, `sandbox`, kein `nodeIntegration`, CSP (nur eigene Skripte/Styles), Navigation und neue Fenster gesperrt.

## Tests

`npm test` (`node --test`, keine Pakete). `tests/golden.json` hält Werte aus der Umrechnung vor dem Umbau.
