# Fittrack

Persönliche Trainings-App (installierbare Web-App) für das iPhone: Trainingspläne, Satzerfassung im Gym, Fortschritt über Wochen und Monate. Deutsch (Schweiz), Kilogramm, offline nutzbar.

## Installation auf dem iPhone
1. Die App-Adresse in **Safari** öffnen.
2. Teilen-Symbol → **«Zum Home-Bildschirm»** → **Hinzufügen**.
3. Fittrack einmal über das neue Icon öffnen, solange Internet da ist. Danach funktioniert die App auch ohne Empfang.

## Daten
Alle Daten bleiben lokal auf dem Gerät (IndexedDB). Unter **Mehr → Datensicherung** lassen sie sich als JSON-Datei exportieren (z. B. nach iCloud Drive) und wiederherstellen. Sichere regelmässig: Löschst du die App oder die Safari-Daten, entfernt iOS alles.

## Aufbau
Kein Build-Schritt nötig, reine statische Dateien:
- `index.html`, `app.css`, `app.js`: Oberfläche und Logik
- `data.js`: Übungsbibliothek, Geräte (Technogym und Gym80-Alternativen), Beispielplan
- `sw.js`: Service Worker (Offline-Cache). **Bei jeder Änderung `CACHE` hochzählen.**
- `img/`: Übungsfotos aus der [Free Exercise DB](https://github.com/yuhonas/free-exercise-db), gemeinfrei (Unlicense)

## Methodik
e1RM nach Epley: Gewicht × (1 + Wdh/30), nur für Sätze mit Gewicht über 0 kg und 1–12 Wiederholungen. Kraftentwicklung: Vergleich des besten Satzes der ersten und letzten vergleichbaren Einheit im gewählten Zeitraum. Vergleichbar heisst: gleiche Übung, gleiches Gerät, gleicher Modus inkl. Hypertrophie-Zuschlag.

Lokal testen: `python3 -m http.server` im Ordner starten und `http://localhost:8000` öffnen.
