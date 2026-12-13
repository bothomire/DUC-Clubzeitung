# DUC Goch · Clubzeitungen

Interaktive Vorschau für die Vereinshomepage mit 22 Ausgaben von 2014 bis 2026. Die Ausgaben bis 2025 stammen aus dem [öffentlichen Vereinsarchiv](https://www.duc-goch.de/de/multimedia?view=article&id=28).

Die Download-Schaltflächen verwenden unveränderte Kopien der Vereins-PDFs im Ordner `pdf/`. Der Link „Original beim DUC“ führt direkt zum Vereinsserver. Für 2026 gibt es nur die Leseansicht. Sobald das Heft im Vereinsarchiv steht, die öffentliche Datei in `pdf/` kopieren und im Katalog die Felder `pdf`, `original` und `mb` analog zu 2025 ergänzen.

[Zur Vorschau](https://bothomire.github.io/DUC-Clubzeitung/)

## Auf den Vereinsserver übernehmen

1. Oben unter **Code → Download ZIP** herunterladen und entpacken. Alternativ mit Git klonen.

   ```sh
   git clone --depth 1 https://github.com/bothomire/DUC-Clubzeitung.git
   ```

2. Den Inhalt des Projektordners auf den Webserver in das Verzeichnis `/clubzeitung/` kopieren. Dazu gehören `index.html`, `katalog.js`, `leser.js`, `links.js`, `stil.css`, `logo.png`, `see.jpg`, `lesesee.jpg` und die vollständigen Ordner `hefte/` und `pdf/`. Den versteckten Ordner `.git` nicht hochladen. Es werden weder Datenbank noch Build-Schritt benötigt.
3. Für die endgültige Vereinsfassung in `index.html` den Absatz mit der Klasse `vorschau` und den Titelzusatz „Vorschau · “ entfernen. Falls Suchmaschinen das Archiv aufnehmen sollen, auch die Zeile mit `name="robots"` entfernen.
4. Die Seite direkt unter `/clubzeitung/index.html` testen. In Joomla einen Menülink dorthin setzen oder im HTML-Modus eines Beitrags einbetten.

```html
<iframe src="/clubzeitung/index.html" title="DUC Goch – Clubzeitungen"
  width="100%" height="820" style="border:0;height:85vh;min-height:480px"
  loading="lazy" allow="fullscreen" allowfullscreen></iframe>
<p><a href="/clubzeitung/index.html" target="_blank" rel="noopener">Archiv separat öffnen</a></p>
```

Wenn der Editor das iframe entfernt, kann der direkte Link verwendet werden. Bei einem anderen Verzeichnis beide Pfade anpassen. Für den laufenden Betrieb ist keine Verbindung zu GitHub nötig. Die Leseposition bleibt lokal im jeweiligen Browser, sofern dieser die Speicherung erlaubt.

## Weitere Ausgaben

In `katalog.js` einen Eintrag mit Kennung und Seitenzahl ergänzen, etwa `{"id":"2027-1","pages":32}`. Die neueste Ausgabe steht zuerst. Im zugehörigen Ordner `hefte/2027-1/` liegen `cover.jpg`, die Seiten `1.jpg` bis `32.jpg` und unter `mini/` gleichnamige Vorschaubilder. Keine führenden Nullen verwenden. Jede Heftseite einzeln im Hochformat ablegen.

Die Rechte an den Heften, Fotos und Vereinszeichen verbleiben bei den jeweiligen Rechteinhabern.

## Leseansicht

Das Zahnrad bietet Blättereffekte, Ton, Vorladen und die Hervorhebung von Links. Der Browser merkt sich diese Einstellungen und die Sortierung lokal. Mit dem Mausrad blättern, im Zoom scrollen oder mit Umschalt + Mausrad blättern.

Die Datei `links.js` enthält für jede Ausgabe die Inhaltsseite (`toc`) und klickbare Flächen (`areas`). Pro Seite ist jede Fläche als [Ziel, links, oben, Breite, Höhe] in Prozent der JPG-Seite erfasst. Eine Zahl als Ziel öffnet eine Heftseite, eine HTTPS- oder mailto-Adresse einen externen Link. Bei Layoutänderungen die Flächen mitprüfen. Die JPGs selbst enthalten keine Hyperlinks.
