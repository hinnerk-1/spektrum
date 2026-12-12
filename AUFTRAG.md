# Das elektromagnetische Spektrum

## Ziel

Ein eigenständiges Modell im NW-Modellbaukasten. Schülerinnen und Schüler der Sekundarstufe I erkennen den Zusammenhang zwischen Wellenlänge, Frequenz und Photonenenergie und ordnen Alltagsbeispiele im elektromagnetischen Spektrum ein.

## Inhalte und Design

Logarithmisches Spektralband mit steuerbarer Welle, umschaltbarer Skala und Alltagsansichten für die sieben Bereiche. Sichtbares Licht hat eine vergrößerte Ansicht mit Prisma. Dazu kommen Ansichten für Ionisation und atmosphärische Durchlässigkeit, ein kurzer Lernweg, Übungen und aufdeckbare Stolpersteine. Das Design orientiert sich an einem dunklen Optiklabor mit einem leuchtenden Spektralband.

Grundlage sind [Projektprompt](https://github.com/hinnerk-1/nw-lernseiten/blob/main/physik-spektrum.md) und [Designregeln](https://github.com/hinnerk-1/nw-lernseiten/blob/main/DESIGNREGELN.md).

## Stand

Statische Seite aus HTML, CSS und JavaScript ohne Build. GitHub Pages veröffentlicht die Dateien aus dem Stamm von `main`. Die Lernseite ist unter <https://hinnerk-1.github.io/spektrum/> erreichbar.

Umbau 11.12.2026 (Branch `claude/umbau`) als dunkles Optiklabor mit einem leuchtenden Band:
- Kein Website-Kopf mehr. Auf Kicker, Titel und Satz folgt das Instrument (`#instrument`, eine Leinwand) als Held: Welle mit Leuchtspur und schräg gezeichnetem Magnetfeld, darunter das Band von Radio bis Gamma (logarithmisch, Falschfarben mit Körnung und Gitterrillen, nur sichtbares Licht in echten Farben), Ablesestrich mit Griff, Skala umschaltbar (λ, f, E) und Alltagsgrößen bei der Wellenlänge.
- Die Welle läuft bei jeder Wellenlänge gleich schnell (c ist für alle gleich). Pause/Abspielen; bei „Bewegung reduzieren“ geht es schrittweise.
- Nach Rückmeldung des Nutzers („Bild zu weit weg von der Einstellung“) ist der Held genau ein Bildschirm: Titel kompakt, Welle, Band, Skala, Steuerung (Skala, „Zeige:“, Pause in einer Zeile) und die Alltagsszene mit Satz und Werten λ/f/E. Breit: Szene links (Größe per `heldEinpassen()` aus der Bildschirmhöhe), Text und Werte rechts. iPad hoch und Handy: Szene direkt unter dem Band, Werte als 3er-Raster, eine Steuerzeile (Handy: Skala als Auswahlmenü, Pause als Symbol). Bereichsauswahl und „Zehnerpotenzen lesen“ stehen unter dem Helden.
- Alltagsszenen als SVG mit Emaille-Schild (`szenen.js`): UKW-Sendemast und Kofferradio, Mikrowelle, Wärmebildkamera, Regenbogen, Sonnencreme, Röntgenbild einer Hand, Strahlentherapie.
- Abschnitte: Prisma (Farbregler koppelt an das Band), Versuch „Welche Welle kommt zuerst an?“, Üben (Antwort im Band antippen, Tastatur: Pfeile und Eingabetaste, dazu zwei Auswahlfragen), Stolpersteine als Zitatkarten mit Aufdecken und Erklärbild.
- Schriften: Instrument Serif, Instrument Sans und DM Mono.

Prüfbericht 12.12.2026 (in `main` umgesetzt):
- Handyfrage auf 2 GHz → Mikrowellen umgestellt; Frage 4 auf „Mikrowellengerät“ präzisiert. Üben: Bereich im Band (`role="application"`) oder über sieben Tasten wählen, Auswahl wird markiert, dann „Prüfen“; keine erweiterte Trefferzone mehr. Zähler „Sofort richtig“ wertet nur den ersten Versuch je Frage. Skalenhilfe erklärt Exponent statt Teilstrich. Welle als „schematisch, nicht maßstäblich“ beschriftet, Hilfe verweist auf Zahlen und Versuch. Stolperstein „Wärme ist keine Strahlung“ durch die Frage zum Lagerfeuer (mit Lagerfeuer-Erklärbild) ersetzt.
- Ebene „Atmosphäre“ zeichnet die Nebelschicht auf einem Hilfs-Canvas, sodass Atmosphärenfenster hell bleiben; Text „von der Luft geschluckt“ bleibt im Canvas-Rand. Radioszene zeigt klassisches UKW-Kofferradio (100,0 MHz) statt Smartphone. Stolperstein-Erklärbilder für Licht (`x = 177`) und UV (`x = 179..200`) korrekt positioniert. Prisma-Geometrie mit exakten Ein- und Ausfallspunkten auf den Prismenkanten und Brechung aller Farben zur Basis hin korrigiert. Ablesung `.ablesung` responsiv für 1001–1180 px und 390 px, Handy-Regel `text-wrap: wrap` und iOS-`touchend`-Fänger mit Bewegungsprüfung ergänzt.

Offen: keine akuten Punkte.

## Geprüft

Bildschirmfotos in Chrome (ohne Kopf) bei 390 × 844, 820 × 1180 und 1180 × 820: Der erste Bildschirm zeigt nach dem Verschieben auf einen anderen Bereich Band und passende Szene zusammen. Außerdem jeweils als ganze Seite, mit gewähltem Bereich (alle sieben Szenen), den Ebenen „ionisierend“ und „Atmosphäre“, der Energieskala, einer Übungsantwort im Band und aufgedeckten Stolpersteinen. Die Seite meldete keine Fehler. Für die Weiterarbeit pro Assistent einen getrennten Worktree und einen Aufgabenbranch verwenden, siehe `AGENTS.md`.
## Interaktiver Versuch

Welche Welle kommt zuerst an? Zwei Signale starten gleichzeitig im Vakuum. Wähle eine Frequenz für B und beobachte die Spitzen der beiden Signale. Die Zeitleiste lässt sich anhalten oder direkt verschieben. Bei reduzierter Bewegung schaltet der Startknopf schrittweise weiter.

Die Darstellung vergleicht zwei Signale (A und B) mit festem Maßstab auf derselben Strecke von Start bis Ziel und zeigt den Abstand zwischen den Wellenbergen.

## Browser-Icon

Der Seitentitel im Browser-Tab hat ein eigenes PNG-Favicon. Das Icon wurde bei 16 Pixeln visuell geprüft. Der relative Pfad und die PNG-Datei wurden im lokalen Stand geprüft.
