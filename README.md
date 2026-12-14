# Flimando Gamehosting

Deutsche Website von Flimando Gamehosting, einer Marke von Mando Developing. Besucher wählen ein Spiel, passen die Serverleistung an und übermitteln eine unverbindliche Anfrage. Die Website führt keine Bestellung aus.

[Desktop](docs/desktop.png) · [Mobil](docs/mobil.png) · [Gestaltung und Review](docs/design.md)

## Entwicklung

Mit Node.js 24 und pnpm 11.25.0 getestet. Die Schriften Anybody und IBM Plex Sans liegen inklusive OFL-Lizenzen in `public/fonts`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm build` prüft TypeScript und erzeugt mit Vite React SSG zehn statische HTML-Seiten in `dist/`. React Router unterstützt die Endungen des alten Auftritts. Die 3D-Szene lädt nur auf der Startseite bei passendem WebGL-Kontext und aktivierter Bewegung. Die vorgeladene SVG-Zeichnung bleibt auch ohne JavaScript sichtbar.

## Prüfen

```sh
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:browser
```

Alternativ verweist die Umgebungsvariable `CHROMIUM_PATH` auf einen installierten Chromium-Browser. Der Browsertest startet eine lokale Vite-Vorschau. Er prüft die Spielwahl, Preise, Produktlinks, das Formular mit simulierten Antworten, zehn Seiten in sechs Breiten, die Navigation, WebGL und die Ansicht bei reduzierter Bewegung.

Vite meldet die Größe des separat geladenen 3D-Moduls. Der von vite-react-ssg 0.9.3 mitgebrachte react-helmet-async 1.3.0 deklariert Peer-Abhängigkeiten nur bis React 18. Die Kombination mit React 19 ist im Lockfile fixiert. Bei Updates Build, Titel und Hydration prüfen.

## Betrieb

1. Den Inhalt von `dist/` als Webroot ausliefern. Für nginx zum Beispiel `index index.html` und `try_files $uri $uri.html =404` im normalen Seitenpfad sowie `error_page 404 /404.html` verwenden. Der alte Pfad `/index` sollte auf `/` zeigen. Die Canonical-URLs verwenden wie die bisherige Sitemap `www.flimando.com`.
2. Den vorhandenen PHP-Handler `send_message.php` getrennt über PHP-FPM oder einen entsprechenden Proxy unter `/send_message.php` bereitstellen. Er wird bewusst nicht in den statischen Build kopiert. Den PHP-Quelltext nie statisch ausliefern. Für lokale Tests kann `FLIMANDO_PHP=http://127.0.0.1:8080 pnpm preview` Anfragen an ein laufendes PHP-Backend weitergeben.
3. Vor dem Livegang den Mailtransport mit support@flimando.com testen. Die übernommene Erwähnung von Google Analytics und Cookies im Impressum mit dem tatsächlichen Betrieb abgleichen. Das Frontend lädt kein Analytics-Skript.

## Angebote pflegen

`src/products.ts` enthält Namen, Beschreibungen und die zwölf bisherigen IDs. Auch die alte Schreibweise `asseto-corsa` bleibt für eingehende Links gültig. Die ersten fünf Einträge erscheinen in der Schnellwahl.

`src/pricing.ts` übernimmt die Beispielkalkulation aus dem bisherigen Redesign. Pro Monat werden 200 Cent je vCore, 90 Cent je GB RAM und 10 Cent je GB SSD addiert. Prioritäts-Support kostet optional 500 Cent. Panel und 1 TB Traffic sind enthalten. Preise und Ressourcenlimits vor einer Angebotszusage prüfen.

Links enthalten nur das Produkt und die Ressourcen. Das Frontend berechnet den Richtpreis beim Öffnen neu. Der Nachrichtentext ist frei editierbar und darf nicht als verbindliche Kalkulation weiterverarbeitet werden.
