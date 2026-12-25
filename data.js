/* Satzbuch – Übungsbibliothek und Geräte (Stammdaten).
   Felder Übung: id, n (Name), en (englische Suchbegriffe), g (primäre Muskelgruppe),
   m (hauptsächlich trainierte Muskeln), eq (Gerät), c (Ausführungshinweis) */
'use strict';
window.SB_DATA = (function () {
  const GROUPS = {
    brust: 'Brust', ruecken: 'Rücken', schultern: 'Schultern', bizeps: 'Bizeps', trizeps: 'Trizeps',
    quadrizeps: 'Quadrizeps', beinbeuger: 'Beinbeuger', gesaess: 'Gesäss', huefte: 'Ab-/Adduktoren',
    waden: 'Waden', bauch: 'Bauch', unterer_ruecken: 'Unterer Rücken'
  };
  const EQUIP = { ma: 'Maschine', kz: 'Kabelzug', kh: 'Kurzhantel', lh: 'Langhantel', kg: 'Körpergewicht' };

  const X = (id, n, en, g, m, eq, p, c, extra) => Object.assign({ id, n, en, g, m, eq, p, c }, extra || {});
  const EX = [
    // Brust
    X('brustpresse_ma', 'Brustpresse (Maschine)', 'chest press, seated chest press machine', 'brust', 'Brust, vordere Schulter, Trizeps', 'ma', 'chestpress', 'Griffe auf Brusthöhe einstellen. Schulterblätter zurück und unten, beim Drücken ausatmen, Ellbogen nicht ganz durchstrecken.'),
    X('butterfly_ma', 'Butterfly (Maschine)', 'pec deck, pectoral fly, butterfly machine', 'brust', 'Brust, vordere Schulter', 'ma', 'flyF', 'Arme leicht gebeugt, Bewegung aus der Schulter. Vorne kurz halten, langsam zurück bis zur Dehnung.'),
    X('bankdruecken_lh', 'Bankdrücken (Langhantel)', 'bench press, barbell bench press, flat bench', 'brust', 'Brust, Trizeps, vordere Schulter', 'lh', 'bench', 'Füsse fest am Boden, leichtes Hohlkreuz, Stange kontrolliert zur unteren Brust senken und kraftvoll hochdrücken.'),
    X('bankdruecken_kh', 'Bankdrücken (Kurzhanteln)', 'dumbbell bench press, db press', 'brust', 'Brust, Trizeps, vordere Schulter', 'kh', 'bench', 'Hanteln seitlich der Brust absenken, Unterarme senkrecht, oben nicht zusammenschlagen.'),
    X('schraegbank_lh', 'Schrägbankdrücken (Langhantel)', 'incline bench press, incline barbell press', 'brust', 'Obere Brust, vordere Schulter, Trizeps', 'lh', 'incline', 'Bank auf 30–45° stellen. Stange zur oberen Brust senken, Schulterblätter fixiert.'),
    X('schraegbank_kh', 'Schrägbankdrücken (Kurzhanteln)', 'incline dumbbell press', 'brust', 'Obere Brust, vordere Schulter, Trizeps', 'kh', 'incline', 'Bank 30–45°, Hanteln auf Höhe der oberen Brust starten, senkrecht nach oben drücken.'),
    X('fliegende_kh', 'Fliegende (Kurzhanteln)', 'dumbbell fly, chest fly, flyes', 'brust', 'Brust, vordere Schulter', 'kh', 'flyF', 'Ellbogen leicht gebeugt und fixiert, Arme im Bogen öffnen bis zur Dehnung, über der Brust zusammenführen.'),
    X('kabelcross_hoch', 'Cable Crossover (von oben)', 'cable crossover, cable fly high to low', 'brust', 'Untere Brust, vordere Schulter', 'kz', 'crossover', 'Schritt nach vorne, Oberkörper leicht vorgeneigt. Griffe im Bogen nach unten-innen führen, langsam zurück.'),
    X('kabelcross_tief', 'Kabel-Fliegende von unten', 'low to high cable fly, cable fly low', 'brust', 'Obere Brust, vordere Schulter', 'kz', 'crossLow', 'Rollen unten einstellen. Griffe im Bogen nach oben vor die Brust führen, Arme leicht gebeugt.'),
    X('bank_multipresse', 'Bankdrücken an der Multipresse', 'smith machine bench press', 'brust', 'Brust, Trizeps, vordere Schulter', 'ma', 'bench', 'Bank so ausrichten, dass die Stange über der unteren Brust läuft. Sicherungshaken einstellen.'),
    X('liegestuetz', 'Liegestütz', 'push-up, push up, press up', 'brust', 'Brust, Trizeps, vordere Schulter, Rumpf', 'kg', 'pushup', 'Körper bildet eine Linie, Hände etwas breiter als schulterbreit. Brust bis knapp über den Boden senken.'),
    X('dips', 'Dips (Barren)', 'dips, chest dips, parallel bar dips', 'brust', 'Untere Brust, Trizeps, vordere Schulter', 'kg', 'dip', 'Oberkörper leicht nach vorne, absenken bis Oberarme etwa waagrecht, Schultern nicht hochziehen.'),
    // Rücken
    X('latzug_ma', 'Latzug (Maschine)', 'lat pulldown machine, vertical traction', 'ruecken', 'Breiter Rückenmuskel, Bizeps, hintere Schulter', 'ma', 'pulldown', 'Brust raus, Griffe zur oberen Brust ziehen, Ellbogen nach unten führen. Oben kontrolliert strecken.'),
    X('latzug_kz_breit', 'Latzug am Kabel, breiter Griff', 'wide grip lat pulldown, lat pull down', 'ruecken', 'Breiter Rückenmuskel, Bizeps, hintere Schulter', 'kz', 'pulldown', 'Stange breiter als schulterbreit greifen, zur oberen Brust ziehen, nicht mit Schwung zurücklehnen.'),
    X('latzug_kz_eng', 'Latzug am Kabel, enger Griff (V-Griff)', 'close grip pulldown, v-bar pulldown, neutral grip', 'ruecken', 'Breiter Rückenmuskel, Bizeps', 'kz', 'pulldownClose', 'V-Griff zur Brust ziehen, Ellbogen eng am Körper, Schulterblätter nach unten ziehen.'),
    X('latzug_untergriff', 'Latzug im Untergriff', 'underhand pulldown, reverse grip lat pulldown, supinated', 'ruecken', 'Breiter Rückenmuskel, Bizeps', 'kz', 'pulldownClose', 'Stange schulterbreit im Untergriff, zur oberen Brust ziehen, Ellbogen nach unten-hinten.'),
    X('latzug_einarmig', 'Latzug am Kabel, einarmig', 'single arm lat pulldown, one arm pulldown', 'ruecken', 'Breiter Rückenmuskel, Bizeps', 'kz', 'pulldownOne', 'Griff neben die Schulter ziehen, Ellbogen Richtung Hüfte. Seiten wechseln, gleiche Wiederholungszahl.', { uni: 1 }),
    X('rudern_ma', 'Rudern (Maschine)', 'seated row machine, low row, machine row', 'ruecken', 'Mittlerer Rücken, breiter Rückenmuskel, Bizeps', 'ma', 'row', 'Brust am Polster, Griffe zum Bauch ziehen, Schulterblätter zusammen. Langsam nach vorne lassen.'),
    X('rudern_kz_eng', 'Rudern am Kabel sitzend, enger Griff', 'seated cable row, close grip row, low cable row', 'ruecken', 'Mittlerer Rücken, breiter Rückenmuskel, Bizeps', 'kz', 'row', 'Aufrecht sitzen, Griff zum Bauchnabel ziehen, Oberkörper ruhig halten.'),
    X('rudern_kz_breit', 'Rudern am Kabel, breiter Griff', 'wide grip cable row, wide row', 'ruecken', 'Oberer Rücken, hintere Schulter, Trapez', 'kz', 'row', 'Breite Stange zur unteren Brust ziehen, Ellbogen etwas nach aussen, Schulterblätter zusammen.'),
    X('rudern_kz_einarmig', 'Rudern am Kabel, einarmig', 'single arm cable row, one arm row', 'ruecken', 'Breiter Rückenmuskel, mittlerer Rücken', 'kz', 'row', 'Griff neben den Rumpf ziehen, Oberkörper nicht verdrehen. Seiten wechseln.', { uni: 1 }),
    X('rudern_lh', 'Vorgebeugtes Rudern (Langhantel)', 'barbell row, bent over row', 'ruecken', 'Mittlerer Rücken, breiter Rückenmuskel, Bizeps', 'lh', 'rowBent', 'Hüfte zurück, Rücken gerade und ca. 45° vorgebeugt. Stange zum Bauch ziehen.'),
    X('rudern_kh', 'Einarmiges Kurzhantelrudern', 'one arm dumbbell row, single arm db row', 'ruecken', 'Breiter Rückenmuskel, mittlerer Rücken, Bizeps', 'kh', 'rowOne', 'Knie und Hand auf der Bank, Rücken gerade. Hantel zur Hüfte ziehen.', { uni: 1 }),
    X('tbar', 'T-Bar-Rudern', 't-bar row, landmine row', 'ruecken', 'Mittlerer Rücken, breiter Rückenmuskel', 'lh', 'rowBent', 'Rücken gerade, Griff zur Brust ziehen, Schulterblätter zusammen.'),
    X('klimmzug', 'Klimmzüge', 'pull-up, pull up, chin-up, chin up', 'ruecken', 'Breiter Rückenmuskel, Bizeps', 'kg', 'pullup', 'Aus dem Hang Brust zur Stange ziehen, ohne Schwung. Unten Arme fast strecken. Zusatzgewicht in kg eintragen.'),
    X('klimmzug_assist', 'Klimmzüge assistiert (Maschine)', 'assisted pull-up machine, assisted chin', 'ruecken', 'Breiter Rückenmuskel, Bizeps', 'ma', 'pullup', 'Eingetragen wird das Unterstützungsgewicht: weniger kg bedeutet schwerer.'),
    X('ueberzug_kz', 'Überzüge am Kabel (gestreckte Arme)', 'straight arm pulldown, cable pullover', 'ruecken', 'Breiter Rückenmuskel', 'kz', 'straightPull', 'Arme fast gestreckt, Stange im Bogen bis zu den Oberschenkeln ziehen.'),
    X('shrugs_kh', 'Schulterheben (Kurzhanteln)', 'dumbbell shrug, shrugs', 'ruecken', 'Oberer Trapezmuskel', 'kh', 'shrug', 'Schultern senkrecht Richtung Ohren ziehen, kurz halten, nicht kreisen.'),
    X('kreuzheben', 'Kreuzheben', 'deadlift, conventional deadlift', 'unterer_ruecken', 'Rückenstrecker, Gesäss, Beinbeuger, Quadrizeps', 'lh', 'deadlift', 'Stange nah am Schienbein, Rücken neutral. Aus den Beinen drücken, Hüfte und Schultern steigen gleichzeitig.'),
    X('rueckenstrecker', 'Rückenstrecker (Hyperextension)', 'back extension, hyperextension, 45 degree', 'unterer_ruecken', 'Rückenstrecker, Gesäss, Beinbeuger', 'kg', 'backExt', 'Hüfte am Polsterrand, Rücken gerade absenken und bis in Verlängerung der Beine hochkommen.'),
    X('rueckenstrecker_ma', 'Rückenstrecker (Maschine)', 'lower back machine, back extension machine', 'unterer_ruecken', 'Rückenstrecker', 'ma', 'backExt', 'Langsam und kontrolliert strecken, kein Schwung, nicht überstrecken.'),
    // Schultern
    X('schulterpresse_ma', 'Schulterpresse (Maschine)', 'shoulder press machine, overhead press machine', 'schultern', 'Vordere und seitliche Schulter, Trizeps', 'ma', 'ohp', 'Rücken am Polster, Griffe auf Schulterhöhe. Nach oben drücken, ohne die Ellbogen zu blockieren.'),
    X('schulterdr_kh', 'Schulterdrücken (Kurzhanteln)', 'dumbbell shoulder press, seated db press', 'schultern', 'Vordere und seitliche Schulter, Trizeps', 'kh', 'ohp', 'Hanteln auf Ohrhöhe starten, senkrecht nach oben drücken, Rumpf fest.'),
    X('schulterdr_lh', 'Schulterdrücken stehend (Langhantel)', 'overhead press, military press, ohp', 'schultern', 'Vordere Schulter, Trizeps, Rumpf', 'lh', 'ohpStand', 'Gesäss und Bauch anspannen, Stange vor dem Gesicht vorbei senkrecht nach oben drücken.'),
    X('arnold', 'Arnold Press', 'arnold press', 'schultern', 'Vordere und seitliche Schulter', 'kh', 'ohp', 'Handflächen zu Beginn zum Körper, beim Drücken nach aussen drehen.'),
    X('seitheben_kh', 'Seitheben (Kurzhanteln)', 'lateral raise, side raise, dumbbell lateral', 'schultern', 'Seitliche Schulter', 'kh', 'lateral', 'Arme leicht gebeugt seitlich bis Schulterhöhe heben, ohne Schwung. Langsam senken.'),
    X('seitheben_kz_einarmig', 'Seitheben am Kabel, einarmig', 'single arm cable lateral raise, one arm cable side raise', 'schultern', 'Seitliche Schulter', 'kz', 'lateralOne', 'Rolle unten, Kabel vor dem Körper. Arm seitlich bis Schulterhöhe führen. Seiten wechseln.', { uni: 1 }),
    X('seitheben_kz_beidseitig', 'Seitheben am Kabel, beidseitig', 'cable lateral raise both arms, cable y raise, dual cable lateral', 'schultern', 'Seitliche Schulter', 'kz', 'lateralTwo', 'Zwischen zwei Rollen stehen, Kabel gekreuzt. Beide Arme gleichzeitig seitlich auf Schulterhöhe führen.'),
    X('seitheben_ma', 'Seitheben (Maschine)', 'lateral raise machine', 'schultern', 'Seitliche Schulter', 'ma', 'lateral', 'Polster an den Oberarmen, Bewegung aus der Schulter, oben kurz halten.'),
    X('frontheben_kh', 'Frontheben (Kurzhanteln)', 'front raise, dumbbell front raise', 'schultern', 'Vordere Schulter', 'kh', 'frontRaise', 'Arme vor dem Körper bis Schulterhöhe heben, Oberkörper ruhig.'),
    X('reverse_fly_ma', 'Reverse Butterfly (Maschine)', 'reverse fly, rear delt fly, reverse pec deck', 'schultern', 'Hintere Schulter, oberer Rücken', 'ma', 'revFly', 'Brust am Polster, Arme leicht gebeugt nach hinten aussen führen, Schultern unten lassen.'),
    X('reverse_fly_kz', 'Reverse Fly am Kabel', 'cable rear delt fly, cable reverse fly', 'schultern', 'Hintere Schulter, oberer Rücken', 'kz', 'revFlyStand', 'Kabel gekreuzt auf Schulterhöhe, Arme im Bogen nach aussen ziehen.'),
    X('reverse_fly_kh', 'Reverse Fly vorgebeugt (Kurzhanteln)', 'bent over reverse fly, rear delt raise', 'schultern', 'Hintere Schulter, oberer Rücken', 'kh', 'revFlyStand', 'Oberkörper vorgebeugt, Rücken gerade, Arme seitlich anheben.'),
    X('facepull', 'Face Pulls', 'face pull, rope face pull', 'schultern', 'Hintere Schulter, oberer Rücken, Rotatoren', 'kz', 'facepull', 'Seil auf Gesichtshöhe, zur Stirn ziehen und die Hände nach aussen drehen.'),
    X('aufrecht_rudern', 'Aufrechtes Rudern am Kabel', 'upright row, cable upright row', 'schultern', 'Seitliche Schulter, Trapez', 'kz', 'upright', 'Stange nah am Körper bis Brusthöhe ziehen, Ellbogen führen.'),
    // Bizeps
    X('curl_kh', 'Bizepscurls (Kurzhanteln)', 'dumbbell curl, biceps curl, bicep curl', 'bizeps', 'Bizeps, Unterarmbeuger', 'kh', 'curl', 'Ellbogen am Körper, Hanteln ohne Schwung hochcurlen, langsam senken.'),
    X('hammer_kh', 'Hammercurls', 'hammer curl, neutral grip curl', 'bizeps', 'Oberarmmuskel, Unterarm (Brachioradialis), Bizeps', 'kh', 'curl', 'Neutraler Griff (Daumen oben), Ellbogen ruhig.'),
    X('curl_lh', 'Langhantelcurls (Lang-/SZ-Stange)', 'barbell curl, ez bar curl', 'bizeps', 'Bizeps, Unterarmbeuger', 'lh', 'curl', 'Schulterbreit greifen, Ellbogen fixiert, nicht mit dem Rücken schwingen.'),
    X('curl_schraeg_kh', 'Schrägbank-Kurzhantelcurls', 'incline dumbbell curl, incline curl', 'bizeps', 'Bizeps (vor allem langer Kopf)', 'kh', 'curl', 'Bank auf 45–60°, Arme hängen hinter dem Körper. Ohne Schwung hochcurlen, unten ganz strecken.'),
    X('bayesian_curl', 'Bayesian Curl (Kabel)', 'bayesian curl, behind the body cable curl', 'bizeps', 'Bizeps (vor allem langer Kopf)', 'kz', 'curl', 'Einarmig, Rolle unten, Rücken zum Kabelzug. Arm hinter dem Körper, aus der Dehnung hochcurlen.'),
    X('curl_kz', 'Bizepscurls am Kabel', 'cable curl, cable biceps curl', 'bizeps', 'Bizeps', 'kz', 'curl', 'Rolle unten, Stange oder Seil hochcurlen, oben kurz anspannen.'),
    X('curl_kz_einarmig', 'Bizepscurls am Kabel, einarmig', 'single arm cable curl, one arm cable curl', 'bizeps', 'Bizeps', 'kz', 'curl', 'Ein Arm, Ellbogen fixiert. Seiten wechseln.', { uni: 1 }),
    X('bizeps_ma', 'Bizepscurl-Maschine', 'biceps curl machine, preacher curl machine', 'bizeps', 'Bizeps', 'ma', 'preacher', 'Oberarme flach auf dem Polster, Drehachse auf Ellbogenhöhe. Kontrolliert curlen.'),
    X('scottcurl', 'Scottcurls (SZ-Stange)', 'preacher curl, ez bar preacher curl', 'bizeps', 'Bizeps', 'lh', 'preacher', 'Oberarme auf dem Pult, unten nicht ganz durchstrecken.'),
    X('konzentrationscurl', 'Konzentrationscurls', 'concentration curl', 'bizeps', 'Bizeps', 'kh', 'preacher', 'Sitzend, Ellbogen innen am Oberschenkel abgestützt, langsam curlen.', { uni: 1 }),
    // Trizeps
    X('trizeps_kz_stange', 'Trizepsdrücken am Kabel (Stange)', 'triceps pushdown, cable pushdown, bar pushdown', 'trizeps', 'Trizeps', 'kz', 'pushdown', 'Ellbogen am Körper fixiert, Stange nach unten strecken, oben nur bis 90°.'),
    X('trizeps_kz_seil', 'Trizepsdrücken am Kabel (Seil)', 'rope pushdown, triceps rope', 'trizeps', 'Trizeps', 'kz', 'pushdown', 'Seil nach unten drücken und unten die Enden auseinanderziehen.'),
    X('trizeps_kz_einarmig', 'Trizepsdrücken am Kabel, einarmig', 'single arm pushdown, one arm triceps pushdown', 'trizeps', 'Trizeps', 'kz', 'pushdown', 'Ein Arm, Ellbogen am Körper. Seiten wechseln.', { uni: 1 }),
    X('trizeps_ueberkopf_kz', 'Trizepsstrecken über Kopf (Kabel)', 'overhead cable triceps extension, overhead rope extension', 'trizeps', 'Trizeps (langer Kopf)', 'kz', 'ohext', 'Rücken zur Rolle, Ellbogen nah am Kopf, Seil nach vorne-oben strecken.'),
    X('trizeps_ueberkopf_kh', 'Trizepsstrecken über Kopf (Kurzhantel)', 'overhead dumbbell extension, french press', 'trizeps', 'Trizeps (langer Kopf)', 'kh', 'ohext', 'Hantel mit beiden Händen hinter den Kopf senken, Ellbogen zeigen nach oben.'),
    X('stirndruecken', 'Stirndrücken (SZ-Stange)', 'skull crusher, lying triceps extension, ez bar', 'trizeps', 'Trizeps', 'lh', 'skull', 'Oberarme senkrecht, Stange Richtung Stirn senken, nur die Ellbogen bewegen.'),
    X('trizeps_ma', 'Trizeps-Maschine (Dips sitzend)', 'triceps dip machine, seated dip, triceps press machine', 'trizeps', 'Trizeps, untere Brust', 'ma', 'dip', 'Aufrecht sitzen, Griffe nach unten drücken bis die Arme fast gestreckt sind.'),
    X('enges_bank', 'Enges Bankdrücken', 'close grip bench press', 'trizeps', 'Trizeps, Brust', 'lh', 'bench', 'Schulterbreit greifen, Ellbogen nah am Körper führen.'),
    // Beine
    X('beinpresse', 'Beinpresse', 'leg press', 'quadrizeps', 'Quadrizeps, Gesäss, Adduktoren', 'ma', 'legpress', 'Füsse hüftbreit auf der Plattform, Knie in Fussrichtung. Tief, aber Becken bleibt am Polster. Knie nicht durchstrecken.'),
    X('beinstrecker', 'Beinstrecker', 'leg extension, knee extension', 'quadrizeps', 'Quadrizeps', 'ma', 'legext', 'Drehachse auf Kniehöhe, Polster über dem Sprunggelenk. Oben kurz halten, langsam senken.'),
    X('beinbeuger_sitz', 'Beinbeuger sitzend', 'seated leg curl, hamstring curl', 'beinbeuger', 'Beinbeuger, Wade', 'ma', 'legcurlSeat', 'Oberschenkelpolster fest, Drehachse auf Kniehöhe, Ferse nach unten-hinten ziehen.'),
    X('beinbeuger_lieg', 'Beinbeuger liegend', 'lying leg curl, prone leg curl', 'beinbeuger', 'Beinbeuger, Wade', 'ma', 'legcurlLie', 'Hüfte bleibt am Polster, Fersen Richtung Gesäss ziehen.'),
    X('kniebeuge', 'Kniebeuge (Langhantel)', 'back squat, barbell squat, squat', 'quadrizeps', 'Quadrizeps, Gesäss, Adduktoren, Rumpf', 'lh', 'squat', 'Stange auf dem oberen Rücken, Knie in Fussrichtung, Rücken neutral, mindestens bis Oberschenkel waagrecht.'),
    X('goblet', 'Goblet Squat', 'goblet squat, dumbbell squat', 'quadrizeps', 'Quadrizeps, Gesäss', 'kh', 'goblet', 'Hantel vor der Brust, aufrecht tief beugen, Knie nach aussen.', { ph: false }),
    X('kniebeuge_mp', 'Kniebeuge an der Multipresse', 'smith machine squat', 'quadrizeps', 'Quadrizeps, Gesäss', 'ma', 'squat', 'Füsse leicht vor der Stange, kontrolliert tief beugen.'),
    X('hackenschmidt', 'Hackenschmidt-Kniebeuge', 'hack squat, hack squat machine', 'quadrizeps', 'Quadrizeps, Gesäss', 'ma', 'squat', 'Rücken am Polster, Füsse schulterbreit, tief und kontrolliert.'),
    X('ausfall_kh', 'Ausfallschritte (Kurzhanteln)', 'lunges, walking lunge, dumbbell lunge', 'quadrizeps', 'Quadrizeps, Gesäss', 'kh', 'lunge', 'Grosser Schritt, hinteres Knie Richtung Boden, Oberkörper aufrecht.'),
    X('bulgarian', 'Bulgarische Split Squats', 'bulgarian split squat, rear foot elevated split squat', 'quadrizeps', 'Quadrizeps, Gesäss', 'kh', 'lunge', 'Hinterer Fuss auf der Bank, vorderes Knie über dem Fuss, tief absenken.', { uni: 1 }),
    X('rdl_lh', 'Rumänisches Kreuzheben (Langhantel)', 'romanian deadlift, rdl, stiff leg deadlift', 'beinbeuger', 'Beinbeuger, Gesäss, Rückenstrecker', 'lh', 'rdl', 'Knie leicht gebeugt, Hüfte nach hinten schieben, Stange nah an den Beinen bis zur Dehnung senken.'),
    X('rdl_kh', 'Rumänisches Kreuzheben (Kurzhanteln)', 'dumbbell romanian deadlift, db rdl', 'beinbeuger', 'Beinbeuger, Gesäss', 'kh', 'rdl', 'Hüftbeuge mit geradem Rücken, Hanteln nah an den Beinen.'),
    X('hipthrust', 'Hip Thrust (Langhantel)', 'hip thrust, barbell glute bridge', 'gesaess', 'Gesäss, Beinbeuger', 'lh', 'hipthrust', 'Schulterblätter auf der Bank, Kinn zur Brust, Hüfte bis zur Linie strecken, oben Gesäss anspannen.'),
    X('hipthrust_ma', 'Hip Thrust (Maschine)', 'hip thrust machine, glute drive', 'gesaess', 'Gesäss', 'ma', 'hipthrust', 'Gurt bzw. Polster auf der Hüfte, oben kurz halten.'),
    X('kickback_kz', 'Glute Kickback am Kabel', 'cable glute kickback, cable kickback', 'gesaess', 'Gesäss', 'kz', 'kickback', 'Fussmanschette, Bein gestreckt nach hinten führen, kein Hohlkreuz.', { uni: 1 }),
    X('abduktor_ma', 'Abduktoren-Maschine', 'hip abduction machine, abductor, outer thigh', 'huefte', 'Abduktoren, seitliches Gesäss', 'ma', 'abduct', 'Aufrecht sitzen, Beine kontrolliert nach aussen drücken, langsam zurück.'),
    X('adduktor_ma', 'Adduktoren-Maschine', 'hip adduction machine, adductor, inner thigh', 'huefte', 'Adduktoren', 'ma', 'adduct', 'Beine gegen das Polster zusammenführen, langsam öffnen.'),
    X('abduktion_kz', 'Abduktion am Kabel stehend', 'cable hip abduction, standing abduction', 'huefte', 'Abduktoren, seitliches Gesäss', 'kz', 'abductStand', 'Seitlich zur Rolle stehen, äusseres Bein gestreckt seitlich anheben.', { uni: 1 }),
    X('waden_steh', 'Wadenheben stehend (Maschine)', 'standing calf raise, calf raise machine', 'waden', 'Wade', 'ma', 'calf', 'Fussballen auf der Kante, Fersen tief senken und ganz hochdrücken.'),
    X('waden_sitz', 'Wadenheben sitzend', 'seated calf raise', 'waden', 'Wade (Schollenmuskel)', 'ma', 'calfSeat', 'Polster auf den Knien, volle Bewegung, oben halten.'),
    X('waden_beinpresse', 'Wadenheben an der Beinpresse', 'leg press calf raise', 'waden', 'Wade', 'ma', 'calf', 'Nur Fussballen auf der Plattform, Knie leicht gebeugt.'),
    X('waden_kg', 'Wadenheben (Körpergewicht)', 'bodyweight calf raise', 'waden', 'Wade', 'kg', 'calf', 'Auf einer Stufe, langsam senken und ganz hoch.'),
    // Bauch
    X('bauch_ma', 'Bauchmaschine (Crunch)', 'ab crunch machine, total abdominal, abdominal machine', 'bauch', 'Gerader Bauchmuskel', 'ma', 'abmachine', 'Oberkörper einrollen statt aus der Hüfte ziehen, ausatmen, langsam zurück.'),
    X('crunch', 'Crunches', 'crunch, sit-up, sit up', 'bauch', 'Gerader Bauchmuskel', 'kg', 'crunch', 'Lendenwirbel am Boden, Schultern nur leicht abheben, nicht am Kopf ziehen.'),
    X('kabelcrunch', 'Kabel-Crunch kniend', 'cable crunch, kneeling cable crunch', 'bauch', 'Gerader Bauchmuskel', 'kz', 'cablecrunch', 'Seil neben dem Kopf, Hüfte fix, Oberkörper nach unten einrollen.'),
    X('beinheben', 'Beinheben hängend', 'hanging leg raise, hanging knee raise', 'bauch', 'Bauch, Hüftbeuger', 'kg', 'legraise', 'Ohne Schwung, Becken am Ende leicht einrollen.'),
    X('plank', 'Unterarmstütz (Plank)', 'plank, forearm plank', 'bauch', 'Rumpf, Bauch', 'kg', 'plank', 'Körperlinie halten. Als Wiederholungen die gehaltenen Sekunden eintragen.')
  ];

  // Geräte: Technogym mit Gym80-Alternativen (Nummer bei Gym80). hyp = Hypertrophie-Modus verfügbar (konfigurierbar).
  const D = (id, brand, name, number, ex, hyp) => ({ id, brand, name, number, note: '', ex, hyp: !!hyp });
  const DEV = [
    D('tg_abductor', 'Technogym', 'Abductor', '', 'abduktor_ma', 1),
    D('g80_e3', 'Gym80', 'Abduktoren', 'E3', 'abduktor_ma', 0),
    D('tg_reversefly', 'Technogym', 'Reverse Fly', '', 'reverse_fly_ma', 1),
    D('g80_b3', 'Gym80', 'Reverse Fly', 'B3', 'reverse_fly_ma', 0),
    D('tg_vertical', 'Technogym', 'Vertical Traction', '', 'latzug_ma', 1),
    D('g80_b21', 'Gym80', 'Latzug', 'B2.1', 'latzug_ma', 0),
    D('tg_lowrow', 'Technogym', 'Low Row', '', 'rudern_ma', 1),
    D('g80_b11', 'Gym80', 'Rudern', 'B1.1', 'rudern_ma', 0),
    D('tg_totalabdominal', 'Technogym', 'Total Abdominal', '', 'bauch_ma', 1),
    D('g80_c11', 'Gym80', 'Bauch', 'C1.1', 'bauch_ma', 0),
    D('tg_chestpress', 'Technogym', 'Chest Press', '', 'brustpresse_ma', 1),
    D('g80_d1', 'Gym80', 'Brustpresse', 'D1', 'brustpresse_ma', 0),
    D('tg_pectoral', 'Technogym', 'Pectoral', '', 'butterfly_ma', 1),
    D('g80_d3', 'Gym80', 'Butterfly', 'D3', 'butterfly_ma', 0),
    D('tg_shoulderpress', 'Technogym', 'Shoulder Press', '', 'schulterpresse_ma', 1),
    D('g80_f1', 'Gym80', 'Schulterpresse', 'F1', 'schulterpresse_ma', 0),
    D('tg_legextension', 'Technogym', 'Leg Extension', '', 'beinstrecker', 1),
    D('g80_a3', 'Gym80', 'Beinstrecker', 'A3', 'beinstrecker', 0),
    D('tg_legpress', 'Technogym', 'Leg Press', '', 'beinpresse', 1),
    D('g80_a10', 'Gym80', 'Beinpresse', 'A1.0', 'beinpresse', 0),
    D('tg_legcurl', 'Technogym', 'Leg Curl', '', 'beinbeuger_sitz', 1),
    D('g80_a4', 'Gym80', 'Beinbeuger', 'A4', 'beinbeuger_sitz', 0),
    D('g80_seitheben', 'Gym80', 'Seitheben', '', 'seitheben_ma', 0),
    D('g80_armcurl', 'Gym80', 'Bizepscurl', '', 'bizeps_ma', 0)
  ];

  const P = (exId, varId, sets, rmin, rmax, rest, note) => ({ exId, varId: varId || 'std', sets, rmin, rmax, rest: rest || null, note: note || '' });
  // Push/Pull, 4× pro Woche: Mo Push A · Di Pull A · Do Push B · Sa Pull B.
  // Arbeitssätze mit 1–2 Wdh. Reserve, letzter Satz bis 0–1 Wdh. Reserve (Kniebeuge und RDL nie bis zum Versagen).
  // Supersätze: B1/B2 und C1/C2 abwechselnd, ca. 60–90 s Pause nach jedem Paar.
  const SAMPLE = {
    planV: 10,
    oldName: 'Mein Plan',
    // Trainingsserie in Life (Migration v7): Wochentag (1 = Mo), Plan, Tag, Uhrzeit
    series: { from: '2026-12-21', weeks: 20, dur: 90, slots: [[1, 'Push', 'Push A', '18:00'], [2, 'Pull', 'Pull A', '18:00'], [4, 'Push', 'Push B', '18:00'], [6, 'Pull', 'Pull B', '10:00']] },
    plans: [
      { name: 'Push', days: [
        { name: 'Push A', items: [
          P('kniebeuge', null, 3, 6, 8, 150, '1–2 Aufwärmsätze, volle Tiefe, nie bis zum Versagen. Alternative: Hackenschmidt-Kniebeuge.'),
          P('bankdruecken_lh', null, 3, 6, 10, 120, '1 Aufwärmsatz reicht, die Beine sind schon warm.'),
          P('schraegbank_kh', null, 3, 8, 12, 45, 'Supersatz mit Seitheben: abwechselnd, ca. 60–90 s Pause nach jedem Paar.'),
          P('seitheben_kh', null, 3, 12, 20, 45, 'Supersatz mit Schrägbankdrücken. Leicht nach vorne gelehnt, kontrolliert ablassen. Alternative: am Kabel.'),
          P('trizeps_ueberkopf_kz', null, 2, 10, 15, 45, 'Supersatz mit Beinstrecker. Über Kopf dehnt den langen Kopf: mehr Wachstum als Pushdowns.'),
          P('beinstrecker', 'g80_a3', 2, 10, 15, 45, 'Supersatz mit Trizepsstrecken. Letzter Satz bis knapp ans Versagen.'),
          P('butterfly_ma', 'g80_d3', 2, 10, 15, 90, 'Brust in der Dehnung: Ellbogen leicht gebeugt, weit öffnen, langsam zurück.')] },
        { name: 'Push B', items: [
          P('beinpresse', 'g80_a10', 3, 8, 12, 120, 'Tief gehen, Gesäss bleibt am Polster. Alternative: Bulgarische Split Squats.'),
          P('schulterdr_kh', null, 3, 8, 12, 120, 'Sitzend, 1 Aufwärmsatz.'),
          P('brustpresse_ma', 'g80_d1', 3, 8, 12, 45, 'Supersatz mit Wadenheben: abwechselnd. Griffe auf Brusthöhe, Schulterblätter zurück, kontrolliert ablassen. Alternative: Dips.'),
          P('waden_steh', null, 3, 10, 15, 45, 'Supersatz mit Brustpresse. Stehend, unten 1 s Pause in der Dehnung.'),
          P('kabelcross_tief', null, 2, 12, 15, 45, 'Supersatz mit Seitheben am Kabel. Von unten nach oben Richtung Kinn: trifft die obere Brust. Weite Dehnung, langsam zurück.'),
          P('seitheben_kz_einarmig', null, 2, 12, 20, 45, 'Supersatz mit Kabel-Fliegenden. Einarmig, Kabel hinter dem Körper.'),
          P('trizeps_kz_seil', null, 2, 10, 15, 75, 'Ellbogen am Körper, Seil unten auseinanderziehen, oben kontrolliert zurück.')] }
      ] },
      { name: 'Pull', days: [
        { name: 'Pull A', items: [
          P('rdl_lh', null, 3, 6, 10, 150, 'Hüfte nach hinten, Rücken neutral, Dehnung im Beinbeuger. Nie bis zum Versagen.'),
          P('klimmzug', null, 3, 6, 12, 120, 'Volle Streckung unten. Alternative: Latzug.'),
          P('rudern_ma', 'g80_b11', 3, 8, 12, 45, 'Supersatz mit Beinbeuger: abwechselnd, Brust stabil am Polster.'),
          P('beinbeuger_sitz', 'g80_a4', 2, 10, 15, 45, 'Supersatz mit Rudern. Sitzend statt liegend: Beinbeuger wachsen stärker.'),
          P('curl_schraeg_kh', null, 2, 10, 15, 45, 'Supersatz mit Reverse Flys. Arme hängen hinter dem Körper, unten ganz strecken.'),
          P('reverse_fly_ma', 'g80_b3', 2, 15, 20, 45, 'Supersatz mit Schrägbankcurls. Hintere Schulter, gut für die Haltung. Alternative: Face Pulls.'),
          P('bizeps_ma', 'g80_armcurl', 3, 10, 12, 90, 'Ohne Schwung, oben kurz anspannen, langsam ablassen.')] },
        { name: 'Pull B', items: [
          P('rueckenstrecker', null, 3, 10, 15, 120, '45°-Bank: Polster knapp unter den Hüftknochen, Rücken gerade, nur aus der Hüfte bewegen, oben Gesäss anspannen. Zuerst ohne Zusatzgewicht. Alternative: Hip Thrust.'),
          P('latzug_kz_eng', null, 3, 8, 12, 120, 'Enger, neutraler Griff. Ellbogen Richtung Hüfte ziehen.'),
          P('rudern_kz_eng', null, 3, 10, 12, 45, 'Supersatz mit Beinbeuger: abwechselnd, Schulterblätter zusammen.'),
          P('beinbeuger_sitz', 'g80_a4', 2, 10, 15, 45, 'Supersatz mit Kabelrudern. Wie am Dienstag, Gewicht steigern.'),
          P('bayesian_curl', null, 2, 10, 15, 45, 'Supersatz mit Reverse Flys. Bizeps in der Dehnung belasten.'),
          P('reverse_fly_ma', 'g80_b3', 2, 15, 20, 45, 'Supersatz mit Bayesian Curl. Leichtes Gewicht, sauber.'),
          P('seitheben_ma', 'g80_seitheben', 3, 12, 20, 75, 'Schultern unten lassen, bis Schulterhöhe heben, kontrolliert ablassen.')] }
      ] }
    ]
  };
  // Fotos: Free Exercise DB (github.com/yuhonas/free-exercise-db), gemeinfrei (Unlicense). sim = ähnliche, nicht identische Übung.
  const PHOTO = {"brustpresse_ma":["Leverage_Chest_Press",0],"butterfly_ma":["Butterfly",0],"bankdruecken_lh":["Barbell_Bench_Press_-_Medium_Grip",0],"bankdruecken_kh":["Dumbbell_Bench_Press",0],"schraegbank_lh":["Barbell_Incline_Bench_Press_-_Medium_Grip",0],"schraegbank_kh":["Incline_Dumbbell_Press",0],"fliegende_kh":["Dumbbell_Flyes",0],"kabelcross_hoch":["Cable_Crossover",0],"kabelcross_tief":["Low_Cable_Crossover",0],"bank_multipresse":["Smith_Machine_Bench_Press",0],"liegestuetz":["Pushups",0],"dips":["Dips_-_Chest_Version",0],"latzug_ma":["Wide-Grip_Lat_Pulldown",1],"latzug_kz_breit":["Wide-Grip_Lat_Pulldown",0],"latzug_kz_eng":["V-Bar_Pulldown",0],"latzug_untergriff":["Underhand_Cable_Pulldowns",0],"latzug_einarmig":["One_Arm_Lat_Pulldown",0],"rudern_ma":["Leverage_Iso_Row",0],"rudern_kz_eng":["Seated_Cable_Rows",0],"rudern_kz_breit":["Seated_Cable_Rows",1],"rudern_kz_einarmig":["Seated_One-arm_Cable_Pulley_Rows",0],"rudern_lh":["Bent_Over_Barbell_Row",0],"rudern_kh":["One-Arm_Dumbbell_Row",0],"tbar":["T-Bar_Row_with_Handle",0],"klimmzug":["Pullups",0],"klimmzug_assist":["Band_Assisted_Pull-Up",1],"ueberzug_kz":["Straight-Arm_Pulldown",0],"shrugs_kh":["Dumbbell_Shrug",0],"kreuzheben":["Barbell_Deadlift",0],"rueckenstrecker":["Hyperextensions_Back_Extensions",0],"rueckenstrecker_ma":["Hyperextensions_Back_Extensions",1],"schulterpresse_ma":["Leverage_Shoulder_Press",0],"schulterdr_kh":["Dumbbell_Shoulder_Press",0],"schulterdr_lh":["Standing_Military_Press",0],"arnold":["Arnold_Dumbbell_Press",0],"seitheben_kh":["Side_Lateral_Raise",0],"seitheben_kz_einarmig":["Standing_Low-Pulley_Deltoid_Raise",0],"seitheben_kz_beidseitig":["Cable_Seated_Lateral_Raise",0],"seitheben_ma":["Side_Lateral_Raise",1],"frontheben_kh":["Front_Dumbbell_Raise",0],"reverse_fly_ma":["Reverse_Machine_Flyes",0],"reverse_fly_kz":["Cable_Rear_Delt_Fly",0],"reverse_fly_kh":["Seated_Bent-Over_Rear_Delt_Raise",0],"facepull":["Face_Pull",0],"aufrecht_rudern":["Upright_Cable_Row",0],"curl_kh":["Dumbbell_Bicep_Curl",0],"curl_schraeg_kh":["Dumbbell_Bicep_Curl",1],"bayesian_curl":["Standing_One-Arm_Cable_Curl",1],"hammer_kh":["Hammer_Curls",0],"curl_lh":["Barbell_Curl",0],"curl_kz":["Standing_Biceps_Cable_Curl",0],"curl_kz_einarmig":["Standing_One-Arm_Cable_Curl",0],"bizeps_ma":["Machine_Bicep_Curl",0],"scottcurl":["Preacher_Curl",0],"konzentrationscurl":["Concentration_Curls",0],"trizeps_kz_stange":["Triceps_Pushdown",0],"trizeps_kz_seil":["Triceps_Pushdown_-_Rope_Attachment",0],"trizeps_kz_einarmig":["Triceps_Pushdown",1],"trizeps_ueberkopf_kz":["Cable_Rope_Overhead_Triceps_Extension",0],"trizeps_ueberkopf_kh":["Dumbbell_One-Arm_Triceps_Extension",0],"stirndruecken":["EZ-Bar_Skullcrusher",0],"trizeps_ma":["Dip_Machine",0],"enges_bank":["Close-Grip_Barbell_Bench_Press",0],"beinpresse":["Leg_Press",0],"beinstrecker":["Leg_Extensions",0],"beinbeuger_sitz":["Seated_Leg_Curl",0],"beinbeuger_lieg":["Lying_Leg_Curls",0],"kniebeuge":["Barbell_Squat",0],"goblet":["Goblet_Squat",0],"kniebeuge_mp":["Smith_Machine_Squat",0],"hackenschmidt":["Hack_Squat",0],"ausfall_kh":["Dumbbell_Lunges",0],"bulgarian":["Split_Squat_with_Dumbbells",0],"rdl_lh":["Romanian_Deadlift",0],"rdl_kh":["Stiff-Legged_Dumbbell_Deadlift",0],"hipthrust":["Barbell_Hip_Thrust",0],"hipthrust_ma":["Barbell_Hip_Thrust",1],"kickback_kz":["One-Legged_Cable_Kickback",0],"abduktor_ma":["Thigh_Abductor",0],"adduktor_ma":["Thigh_Adductor",0],"abduktion_kz":["Thigh_Abductor",1],"waden_steh":["Standing_Calf_Raises",0],"waden_sitz":["Seated_Calf_Raise",0],"waden_beinpresse":["Calf_Press_On_The_Leg_Press_Machine",0],"waden_kg":["Standing_Calf_Raises",1],"bauch_ma":["Ab_Crunch_Machine",0],"crunch":["Crunches",0],"kabelcrunch":["Cable_Crunch",0],"beinheben":["Hanging_Leg_Raise",0],"plank":["Plank",0]};
  return { GROUPS, EQUIP, EX, DEV, SAMPLE, PHOTO };
})();
