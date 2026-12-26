# gaibon.de – statische Website (Stand 21.12.2026)

Handy-first-Nachbau der Canva-Website (Canva-Design DAHViSxoyCQ). Kein Build-Schritt: die HTML-Dateien sind die Quelle.

- Seiten: index, fuer-di, fuer-vereine (mit Anfrageformular #anfrage), kontakt, anfrage (leitet dorthin weiter), impressum (inkl. Datenschutz), versand, widerruf, gewinnspiele, 404
- Kopf und Fuß stehen in jeder HTML-Datei gleich. Bei Änderungen an Navigation/Fuß alle Dateien anpassen.
- `style.css`: alle Farben/Schriften oben als Variablen (Navy #1e2854, Hintergrund #f1f0e9, Pill #ebe4d7, Shop-Blau #86b5ce, Braun #a07148).
- `main.js`: leitet alte Canva-Links (#page-1 … #page-7) um und baut aus den Anfrageformularen eine E-Mail bzw. WhatsApp-Nachricht (Nummer/Adresse oben in der Datei).
- Schriften (SIL OFL, frei): Shrikhand („Servus!“), Passion One (Navigation), Anton (Überschriften), Jost (Text), Figtree (Knöpfe). Die Canva-Originalschriften sind lizenzpflichtig und dürfen nicht außerhalb von Canva genutzt werden.
- Bilder: WebP, aus den Originalen von gaibon.de komprimiert. `img/og-gaibon.jpg` ist das Vorschaubild für WhatsApp/Instagram/Facebook.
- Das Script am Ende von kontakt.html (`self.claude?.hot`) hält Formulareingaben nur in der Claude-Artifact-Vorschau fest; auf dem echten Hosting tut es nichts.
- Artifact (Master-Vorschau): https://claude.ai/artifact/PyhHYbXS6nTW4GrxBsnj2j
- Hochladen: `../gaibon-de-upload.zip` (gleicher Inhalt).
