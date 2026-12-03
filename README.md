# KI-Werkstatt: LLMs und Agenten verstehen

Eine kleine Lern-App für ausgebildete IT-Fachkräfte, die neu mit Sprachmodellen
(LLMs) und Agenten arbeiten. Die Oberfläche sieht aus wie ein Desktop, jedes
Thema ist eine App zum Anklicken. Alle Texte gibt es auf **Deutsch** und
**Ukrainisch**, umschaltbar in den Einstellungen (Startknopf unten links).

Szenario: die interne IT einer ausgedachten Firma (Brunnhof Logistik GmbH),
mit Tickets, Hardware-Rollout, CMDB und Skripten.

## Inhalt

| App | Lektionen |
|---|---|
| Start hier | Was dich erwartet, wie die App aufgebaut ist, ehrlicher Hinweis zur steilen Lernkurve |
| Grundlagen | Was ist ein Sprachmodell? · Tokens und Kontextfenster · Warum es manchmal falsch liegt · Vom Chat zum Agenten |
| Das Ziel | Werkzeug statt Wissensmaschine · Es übernimmt deine Gewohnheiten · Die Verantwortung bleibt bei dir · Steuern und prüfen: Stichwort Review |
| Übungen | Gute Anweisungen und das passende Werkzeug (mit Prompt-Prüfer) · Planen statt einfach anfangen · Erst Struktur, dann Arbeit |
| Bonus | KI, Sprachmodell, Coding Agent · Was ist ein Harness? · Skills, Loops und feste Regeln · Skripte mit dem LLM · Erweiterungen anlegen · Workflow personalisieren |
| Gute Adressen | Fünf ausgewählte Links (Anbieter, Kurs, Leitfaden, News, Forum) |
| Glossar | Alle 26 Fachbegriffe, im ukrainischen Modus mit dem deutschen Wort |
| Bibliothek | Bonus zum Vertiefen: neun ausführliche Artikel (A2, A5, A7, A8, D1 bis D5), Deutsch und Ukrainisch |
| Notizen | Über den Startknopf unten links: eigene Notizen anlegen, durchsuchen, löschen und als .txt sichern |
| Einstellungen | Über den Startknopf unten links: Sprache, Darstellung (automatisch, hell, dunkel), Fortschritt zurücksetzen, alle Notizen sichern |

Jede Lektion hat denselben Aufbau: Situation, Erklärung, Bild (und wo es hinkt),
Merk dir diese Begriffe, Aufgabe, Kurz-Check, Weiterlesen in der Bibliothek
(freiwillig). Fachbegriffe sind antippbar und zeigen eine kurze Erklärung.

Der Lernfortschritt und die Notizen bleiben im Browser (localStorage). Es gibt
keinen Server, kein Tracking und keine Anmeldung. Wer die Browserdaten löscht,
verliert auch die Notizen, deshalb lassen sie sich als Textdatei sichern.

## Starten

Statische Seite ohne Build-Schritt. Lokal:

```bash
python3 -m http.server 8000
# dann http://localhost:8000 öffnen
```

Auf GitHub Pages: Settings → Pages → Source „Deploy from a branch“, Branch
wählen, Ordner `/ (root)`.

Direkte Links auf Lektionen gehen über den Hash, zum Beispiel
`#grundlagen--halluzination` oder `#bonus--harness`.

## Aufbau

```text
index.html            Gerüst: Desktop, Taskleiste, Startmenü
css/app.css           Gestaltung (hell und dunkel)
js/shared.js          Apps, Reihenfolge der Lektionen, Artikel der Bibliothek, Links
js/content-de.js      Alle deutschen Texte
js/content-uk.js      Alle ukrainischen Texte, gleiche Struktur
js/app.js             Fenster, Lektionen, Glossar, Sprachumschaltung
artikel/de/*.md       Bibliothek: Artikel auf Deutsch
artikel/uk/*.md       Bibliothek: dieselben Artikel auf Ukrainisch
tools/check-content.mjs  Prüft beide Sprachdateien und die Artikel
```

## Inhalte ändern

1. Text in `js/content-de.js` ändern, dieselbe Stelle in `js/content-uk.js`
   anpassen.
2. Fachbegriffe im Text so markieren: `[[token]]` oder `[[token|Tokens]]`. Der
   Begriff muss im Glossar beider Sprachen stehen.
3. Prüfen:

```bash
node tools/check-content.mjs
```

Das Skript meldet fehlende Übersetzungen, unbekannte Glossar- oder
Artikel-Verweise, fehlende oder unterschiedlich gegliederte Artikeldateien, abweichende Antwortreihenfolgen im Kurz-Check, mehr als fünf
Links und Emojis.

## Bibliothek

Die Artikel in `artikel/` stammen aus der KI-Reihe des Lern-Wikis und sind
hier als eigene Kopie eingebaut. Die App verlinkt nicht mehr ins Lern-Wiki.
Herkunft und Abgleich stehen in [`artikel/README.md`](artikel/README.md).

Die App lädt die Artikel per `fetch`. Sie muss deshalb über einen Webserver
laufen (GitHub Pages oder `python3 -m http.server`), nicht als Datei per
Doppelklick.

Der YAML-Block am Ende jedes Artikels (Quellen, Prüfnotizen) bleibt in beiden
Sprachfassungen auf Deutsch. Die App zeigt ihn eingeklappt unter „Quellen und
Prüfnotizen“.

## Hinweise

* Die ukrainische Übersetzung sollte eine Muttersprachlerin oder ein
  Muttersprachler gegenlesen, bevor die App weitergegeben wird.
* Stand der Inhalte: Dezember 2026. Werkzeuge und Funktionen ändern sich
  schnell, die Bonus-Lektionen sollten regelmäßig geprüft werden.
* Die Optik ist an einen Windows-Desktop angelehnt, verwendet aber keine
  Original-Grafiken oder Logos.
