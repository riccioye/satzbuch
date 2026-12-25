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

## Aufbau der App

- **Startseite:** Gym, Sport, Life. Oben rechts die Glocke (Mitteilungen, Zahl = ungelesen) und das Zahnrad (App-Einstellungen). Aus jedem Bereich führt das Symbol oben links zurück zur Startseite.
- **App-Einstellungen:** Erscheinungsbild, Push-Mitteilungen, Daten und Sicherung, Updates, Info, Alle Daten löschen.
- **Bereichs-Einstellungen:** Gym (Wochenziel, Pausen-Signalton, Hypertrophie, Gewichtsschritte), Sport (Kalender-Abo, angezeigte Wettbewerbe), Life (Wochenplanung, Apple-Kalender).
- **Mitteilungen:** alle eingetroffenen Push-Mitteilungen (der Service Worker legt sie in IndexedDB unter `inbox` ab). Antippen schaltet gelesen/ungelesen, «Alle gelesen» setzt den Zähler am App-Symbol zurück.

## Neu in 3.4

- 3.4.4 (Migration v13): Hip Thrust und Dips überall ersetzt, auch in umbenannten Plänen und im laufenden Training. Die App sucht beim Zurückwechseln selbst nach Updates.
- 3.4.3 (Migration v12): keine Supersätze mehr, normale Pausen (2 min bzw. 90 s).
- 3.4.2 (Migration v11): alle Übungen in Push und Pull mit 3 Sätzen.
- 3.4.1 (Migration v10): Pull B – Rückenstrecker (45°-Bank) statt Hip Thrust.
- Gym80 statt Technogym in allen Plänen (Migration v9): A3, D3, A1.0, D1, B1.1, A4, B3. Gym80 steht bei der Geräteauswahl zuerst, Technogym bleibt wählbar.
- Werte vom anderen Gerät bleiben sichtbar: beim ersten Mal mit «Als Start übernehmen», danach als Zeile «Früher auf …». Verlauf, Kraftentwicklung und Bestleistungen zählen weiterhin pro Gerät.

## Neu in 3.3

- Migration v7 trägt die Trainings für 20 Wochen (21.12.2026–8.5.2027) als Life-Termine ein: Mo Push A, Di Pull A, Do Push B je 18:00, Sa Pull B 10:00, je 1½ Std., Erinnerung 1 Std. vorher, mit dem Plantag verknüpft («Start» im Board). Ältere, noch offene Ganzkörper-Planungen werden ersetzt. Läuft nur für bestehende Daten, einmal.

- 3.3.1 (Migration v8): Brust – Schrägbank-KH 3 Sätze, Technogym Chest Press statt Dips (Push B), Kabel-Fliegende von unten (obere Brust).

## Neu in 3.2

- **Push/Pull, 4× pro Woche** ersetzt den Ganzkörperplan: Plan «Push» (Push A Mo, Push B Do) und «Pull» (Pull A Di, Pull B Sa). Migration v5 entfernt «Mein Plan», alle Trainings und Werte pro Übung bleiben. Wochenziel 4.
- Supersätze (B1/B2, C1/C2) mit 45 s Pause zwischen den Partnern, Hinweise pro Übung im Plan (bearbeitbar) und im Training.
- Neue Übungen: Schrägbank-Kurzhantelcurls, Bayesian Curl (Kabel).
- 3.2.1 (Migration v6): je eine Übung mehr am Ende jedes Tages: Push A Butterfly (Technogym Pectoral), Push B Trizeps-Pushdown am Seil, Pull A Bizepscurl (Gym80), Pull B Seitheben (Gym80).

## Neu in 3.1

- **Scheibenrechner:** bei Langhantel-Übungen und bei Geräten, die unter Übungen → Geräte als «mit Scheiben beladen» markiert sind (mit Grundgewicht). Zeigt pro Seite, welche Scheiben drauf müssen; Stange und vorhandene Scheiben unter Gym → Einstellungen.
- **Sport:** Reiter Spiele, Resultate (letzte 7 Tage), Tabellen (National League, Champions League), Einstellungen. Quelle der Resultate und Tabellen: `sport/extra.json` (ESPN, SC Bern). Für Euro Hockey Tour und WM gibt es keine freie Resultat-Quelle.
- **Push vor Spielbeginn:** pro Wettbewerb, 5 Min. bis 2 Std. vorher. Der Push-Server liest dafür selbst den Spielplan, verschobene Spiele werden also berücksichtigt.
- **Life → Gym:** geplante Trainings tragen den Plantag; «Start» auf der Karte startet ihn direkt.
- **Automatische Sicherung:** täglich, im Browser mit AES-GCM verschlüsselt (Schlüssel aus dem 20-stelligen Wiederherstellungs-Code, PBKDF2), auf dem Push-Server 7 Tage aufbewahrt. Ohne Code nicht lesbar.
- **Wochenrückblick:** Gym, Life, Sport und Ausblick; am Planungstag als Mitteilung, am Wochenende auf der Startseite.
- Widgets und Home-Bildschirm-Kurzbefehle sind für Web-Apps auf dem iPhone nicht möglich.

## Life

Aufgaben und Wochenplanung, gespeichert lokal wie die Trainingsdaten (`D.life`, in der Sicherung enthalten).

- **Woche:** Board mit einer Spalte pro Tag. Aufgaben abhaken, Unerledigtes von früheren Tagen erscheint heute als «Überfällig».
- **Aufgaben:** einmalig (Datum) oder wiederkehrend (Wochentage, jede bis alle 4 Wochen), optional mit fixer Uhrzeit, Dauer und mehreren Erinnerungen.
- **Wochenplanung:** Gym-Zeiten für die nächste Woche festlegen; Erinnerung an einem wählbaren Tag (Standard: Sonntag 18:00).
- **Kalender:** Nur Aufgaben mit Uhrzeit. «Übernehmen» erzeugt eine `.ics`-Datei (Zeitzone Europe/Zurich, RRULE für Wiederholungen, VALARM pro Erinnerung), die das iPhone mit «Alle hinzufügen» importiert. Die Erinnerungen kommen dann als normale Kalender-Mitteilungen, auch wenn Fittrack geschlossen ist.
- **Push-Mitteilungen:** In den App-Einstellungen → «Push einschalten» (nur in der installierten App, ab iOS 16.4). Fittrack schickt dann die Erinnerungen der nächsten 60 Tage und die Wochenplanung an den Push-Server; bei jeder Änderung und beim Öffnen wird abgeglichen. Erledigte Aufgaben lösen nichts aus. Mit Push enthält die Kalenderdatei standardmässig keine Hinweise, damit nichts doppelt kommt.
- Ohne Push meldet sich Fittrack nur, solange die App geöffnet ist. Der Zähler am App-Symbol zeigt ungelesene Mitteilungen.
- Wird im Gym ein Training abgeschlossen, hakt Fittrack das geplante Training von heute ab.

## Push-Server (`push/`)

Cloudflare Worker `fittrack-push` (Gratis-Tarif) unter `https://fittrack-push.fittrack-1cff09.workers.dev`.

- `POST /sync` speichert pro Gerät (zufällige ID) die Push-Adresse und die geplanten Erinnerungen in KV. `POST /test` schickt eine Test-Mitteilung, `POST /off` meldet das Gerät ab. Nur Anfragen von `riccioye.github.io` werden angenommen.
- Ein Cron-Trigger läuft jede Minute und sendet die fälligen Erinnerungen als Web-Push (VAPID nach RFC 8292, Verschlüsselung aes128gcm nach RFC 8291, nur Web-Crypto, keine Abhängigkeiten). Abgelaufene Abos (404/410) werden entfernt.
- Der private VAPID-Schlüssel ist ein Worker-Secret (`VAPID_PRIVATE`), der öffentliche steht in `wrangler.toml` und in `app.js`.
- Aktualisieren: `cd push && npx wrangler deploy` (braucht einen Cloudflare-API-Token mit «Edit Cloudflare Workers»).
