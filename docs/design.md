# Vom Spiel zur Serveranfrage

Die Hauptseite von Flimando führt eine Spielgruppe von der Wahl ihres Spiels bis zur Anfrage. Die Zeichnung verbindet das Rack von Mando Developing mit einem Controller. Beim Wechsel des Spiels wandert der Stecker zum gewählten Anschluss. Die orange Leitung führt in drei Schritten zur Auswahl.

## Ausgangspunkt

- Auf der alten Startseite beanspruchte ein leeres Animationselement Platz zwischen dem Angebot und dem ersten Link.
- Neun Produkte hatten keinen ausgefüllten Monatspreis. Der Mietbutton führte in ein Demo-Dashboard.
- Navigation und Fußzeile waren pro Seite dupliziert. Die FAQ nutzten mehrere eigene Skripte.
- Der jüngere Branch `redesign/gamehosting` hatte die Spielwahl, das Panda-Zeichen, den Rechner und den Anfrageweg bereits eingeführt. Auf diesem Stand baut die React-Fassung auf.

## Gestaltungsentscheidungen

| Bereich | Umsetzung |
|---|---|
| Abstände | Ein Zwölfspaltenraster verbindet Rahmen, Titel, Rack und Schnellwahl. Die Bedienfelder stehen auf kleinen Geräten vor der Zeichnung. |
| Farbe | Marineblau #092047, Gehäuse #143664, Papier #F0F3FF, Sekundärtext #BAD0EB, Signal #FF802E. Orange markiert die Wahl und wird zum Hintergrund des Katalogs. |
| Icons | Lucide kennzeichnet Suche, Optionen und aufklappbare Zeilen. Das Panda-Zeichen stammt aus dem Redesign. |
| Text | Spiel, Ausstattung und Kosten stehen am Anfang. Die Anfrage ist unverbindlich. Widersprüchliche Supportzeiten, statische Sterne und Verfügbarkeitsversprechen aus der alten Startseite entfallen. |
| Typografie | Anybody prägt Überschriften und Wortmarke. IBM Plex Sans trägt Auswahl, Preise und Lesetexte. |
| Aufbau | Links beginnt die Konfiguration, rechts reagiert das Rack. Breite Angebotszeilen geben Details bei Bedarf frei. |
| Bedienung | Native Auswahlliste, Dialog mit Escape, nummerierte Schritte, Fokusmarkierung, Rückweg vom Formular und Fehlermeldungen mit Erhalt der Eingaben. |
| Zeichnung | Vier Servergehäuse mit gemeinsamen Vektorvorlagen für SVG und WebGL. Controller und Kabel bleiben scharfe Vektoren. Die Zeichnung entstand im Code, ohne Bildgenerator. |
| Bewegung | GSAP und Lenis koppeln Scrollen, Gerät und Leitung. Die Kameraansicht reagiert auf die Maus. Bei reduzierter Bewegung bleibt die Zeichnung statisch. |

Die Gestaltung folgt der vorgegebenen Designsprache von Mando Developing. Das Review orientiert sich an [unslop von Damir Sokolovsky](https://heydamir.design/unslop), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Die Prüfpunkte wurden auf Deutsch zusammengefasst und auf Flimando angewendet.
