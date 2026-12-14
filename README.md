# Flimando Gamehosting

Statische deutsche Website mit PHP-Kontaktformular. Kein Frontend-Build nötig.

Für die lokale Vorschau im Repository `php -S 127.0.0.1:8080` starten. Im Webserver die HTML-Dateien, Styles, Skripte und Fonts aus dem Projektstamm ausliefern und PHP für `send_message.php` aktivieren. Vor dem Livegang den Mailtransport mit der Absenderadresse support@flimando.com prüfen.

- `index.html` bietet alle zwölf Dienste im Auswahlfeld und fünf davon mit Details direkt auf der Startseite. Das Auswahlfeld liest die Preise aus den Detailzeilen und zeigt bei weiteren Diensten „Auf Anfrage“.
- `produkte.html` enthält den vollständigen Katalog. Produkt-IDs in beiden Seiten und der Namensliste in `script.js` synchron halten. Alte Dashboard-Links verwenden diese IDs weiterhin.
- `kontakt.html?product=minecraft` füllt eine unverbindliche Anfrage vor. Das Formular löst keine Bestellung aus.
- `rack.js` zeichnet das Rack mit SVG. `styles.css` enthält Planraster, Schriftachsen und Bewegungsregeln. Beide Schriftfamilien werden lokal unter den Lizenzen in `fonts/` ausgeliefert.
- `server.js` ist ein historischer API-Prototyp und für den Webauftritt nicht erforderlich.

Zum Prüfen Spiel direkt und über die Suche wählen, Formulareingaben bei Versandfehler kontrollieren und Navigation mit Tastatur, schmalem Bildschirm und reduzierter Bewegung ausprobieren.
