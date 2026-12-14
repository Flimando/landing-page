# Flimando Gamehosting

Statische deutsche Website mit PHP-Kontaktformular. Kein Frontend-Build nötig.

Für die lokale Vorschau im Repository `php -S 127.0.0.1:8080` starten. Im Webserver die HTML-Dateien, Styles, Skripte und Fonts aus dem Projektstamm ausliefern und PHP für `send_message.php` aktivieren. Vor dem Livegang den Mailtransport mit der Absenderadresse support@flimando.com prüfen.

- `index.html` bietet alle zwölf Dienste im Auswahlfeld und fünf davon mit Details direkt auf der Startseite. Konfiguration und Preis kommen aus demselben Rechner wie im Katalog.
- `produkte.html` enthält den vollständigen Katalog. Produkt-IDs in beiden Seiten und der Namensliste in `script.js` synchron halten. Alte Dashboard-Links verwenden diese IDs weiterhin.
- `kontakt.html?product=minecraft` füllt eine unverbindliche Anfrage vor. Das Formular löst keine Bestellung aus.
- `rack.js` zeichnet das Rack mit SVG. `styles.css` enthält Planraster, Schriftachsen und Bewegungsregeln. Beide Schriftfamilien werden lokal unter den Lizenzen in `fonts/` ausgeliefert.
- `server.js` ist ein historischer API-Prototyp und für den Webauftritt nicht erforderlich.

Zum Prüfen Spiel direkt und über die Suche wählen, Formulareingaben bei Versandfehler kontrollieren und Navigation mit Tastatur, schmalem Bildschirm und reduzierter Bewegung ausprobieren.

## Preisrechner

Die Centbeträge, Ressourcenlimits und Vorlagen stehen in `pricing.js`. Wie im Server-Rechner werden pro Monat 200 Cent je vCore, 90 Cent je GB RAM und 10 Cent je GB SSD addiert. Prioritäts-Support kostet optional 500 Cent. Panel und 1 TB Traffic sind enthalten. Grundpreis, Rabatt und zusätzlicher Steueraufschlag sind in der Vorlage null. Die Beträge sind Beispielrechnungen für unverbindliche Anfragen.

Die Spielwerte und die Pakete Starter, Standard und Premium folgen der Astro-Vorlage. Für Assetto Corsa und The Forest wird mangels eigener Vorgabe Standard vorausgewählt. Die Eingabegrenzen sind Rechengrenzen und keine Zusage über verfügbare Hardware. Das Kontaktformular berechnet den Richtpreis aus den Ressourcen neu. Nachrichten bleiben frei bearbeitbar. Vor einem Angebot die Angaben prüfen.

Tests ohne externe Pakete mit `node --test tests/pricing.test.js` ausführen.
