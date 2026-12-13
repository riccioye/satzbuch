# Fittrack

Persönliche Trainings-App (installierbare Web-App) für das iPhone: Trainingspläne, Satzerfassung im Gym, Fortschritt über Wochen und Monate. Deutsch (Schweiz), Kilogramm, offline nutzbar.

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

## Sport
Beim Öffnen wählst du «Gym» oder «Sport» (läuft ein Training, öffnet direkt das Gym). Mit `?modus=gym` oder `?modus=sport` an der Adresse lässt sich die Auswahl überspringen.

Der Sport-Bereich zeigt kommende Spiele: Champions League (alle Spiele), Real Madrid (erste Mannschaft, alle Wettbewerbe), Formel 1 (Qualifying, Sprint, Rennen), SC Bern (National League) und Euro Hockey Tour (Spiele der Schweiz).

- `tools/sport-update.mjs` holt die Spielpläne (ESPN, offizielle Kalenderdatei des SC Bern, Programm von Swiss Ice Hockey) und schreibt `sport/events.json` und den Abo-Kalender `sport/fittrack-sport.ics` (Hinweis 1 Tag vorher).
- `.github/workflows/sport.yml` führt das zweimal täglich aus und speichert Änderungen. Fällt eine Quelle aus, bleiben deren letzte Spiele erhalten.
- Kalender abonnieren: `webcal://riccioye.github.io/satzbuch/sport/fittrack-sport.ics`. Beim Abonnieren auf dem iPhone «Hinweise entfernen» ausschalten, sonst erscheinen die Erinnerungen nicht.
