# gaibon.de – statische Website (Stand 21.12.2026)

Handy-first-Nachbau der Canva-Website (Canva-Design DAHViSxoyCQ). Kein Build-Schritt: die HTML-Dateien sind die Quelle.

- Seiten: index, fuer-di, fuer-vereine (mit Anfrageformular #anfrage), kontakt, impressum (inkl. Datenschutz), versand, widerruf, gewinnspiele, 404. Reine Weiterleitungen: anfrage, reservieren, datenschutz, cookie-richtlinie, jules-abstimmung.
- Interne Links stehen ohne `.html` (`fuer-di`, Startseite `./`), so wie die Adressen in sitemap.xml. Zum Ansehen am eigenen Rechner deshalb einen kleinen Webserver nehmen, der `fuer-di` als `fuer-di.html` ausliefert; ein Doppelklick auf die Datei reicht nicht mehr.
- Links zum Shop laufen über short.io, damit die Klicks gezählt werden: allgemein `https://dere.gaibon.de/web-shop`, je Pin `https://dere.gaibon.de/web-dackel`, `web-niederbayern`, `web-schmankerl`, `web-cocktail`, `web-sauna`, `web-massimo`, `web-logo`, `web-starterpack`. Der WhatsApp-Knopf oben auf „Für Vereine“ läuft über `https://dere.gaibon.de/web-wa-vereine`, für Besucher aus der Google-Anzeige (utm_source=google, utm_medium=cpc) über `https://dere.gaibon.de/web-wa-google`; Anfragen aus Anzeigen tragen die Zeile „Gefunden über: …“ (main.js). Neuer Pin: erst den Kurzlink in short.io anlegen, dann die Karte in fuer-di.html mit `data-produkt="<Adresse des Artikels im Shop>"` (daraus liest main.js „Schon weg“ für die Tabelle). Die direkten Shop-Adressen bleiben nur in den Angaben für Google (JSON-LD).
- Kopf und Fuß stehen in jeder HTML-Datei gleich. Bei Änderungen an Navigation/Fuß alle Dateien anpassen.
- `style.css`: alle Farben/Schriften oben als Variablen (Navy #1e2854, Hintergrund #f1f0e9, Pill #ebe4d7, Shop-Blau #86b5ce, Braun #a07148).
- `main.js`: leitet alte Canva-Links (#page-1 … #page-7) um und baut aus den Anfrageformularen eine E-Mail bzw. WhatsApp-Nachricht (Nummer/Adresse oben in der Datei).
- Schriften (SIL OFL, frei): Shrikhand („Servus!“), Passion One (Navigation), Anton (Überschriften), Jost (Text), Figtree (Knöpfe). Die Canva-Originalschriften sind lizenzpflichtig und dürfen nicht außerhalb von Canva genutzt werden.
- Bilder: WebP, aus den Originalen von gaibon.de komprimiert. `img/og-gaibon.jpg` ist das Vorschaubild für WhatsApp/Instagram/Facebook.
- Das Script am Ende von kontakt.html (`self.claude?.hot`) hält Formulareingaben nur in der Claude-Artifact-Vorschau fest; auf dem echten Hosting tut es nichts.
- Artifact (Master-Vorschau): https://claude.ai/artifact/PyhHYbXS6nTW4GrxBsnj2j
- Hochladen: `../gaibon-de-upload.zip` (gleicher Inhalt).
- Die Startseite zeigt unter dem Kopf fünf Pins mit Preis (Abschnitt `schaufenster` in index.html). Ändert sich ein Preis oder ist ein Pin ausverkauft, dort und in fuer-di.html nachziehen.
