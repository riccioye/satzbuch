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

## Life

Aufgaben und Wochenplanung, gespeichert lokal wie die Trainingsdaten (`D.life`, in der Sicherung enthalten).

- **Woche:** Board mit einer Spalte pro Tag. Aufgaben abhaken, Unerledigtes von früheren Tagen erscheint heute als «Überfällig».
- **Aufgaben:** einmalig (Datum) oder wiederkehrend (Wochentage, jede bis alle 4 Wochen), optional mit fixer Uhrzeit, Dauer und mehreren Erinnerungen.
- **Wochenplanung:** Gym-Zeiten für die nächste Woche festlegen; Erinnerung an einem wählbaren Tag (Standard: Sonntag 18:00).
- **Kalender:** Nur Aufgaben mit Uhrzeit. «Übernehmen» erzeugt eine `.ics`-Datei (Zeitzone Europe/Zurich, RRULE für Wiederholungen, VALARM pro Erinnerung), die das iPhone mit «Alle hinzufügen» importiert. Die Erinnerungen kommen dann als normale Kalender-Mitteilungen, auch wenn Fittrack geschlossen ist.
- **Mitteilungen der App:** nur solange Fittrack geöffnet ist (iOS erlaubt Web-Apps ohne Server keine geplanten Mitteilungen). Das App-Symbol zeigt die offenen Aufgaben von heute.
- Wird im Gym ein Training abgeschlossen, hakt Fittrack das geplante Training von heute ab.
