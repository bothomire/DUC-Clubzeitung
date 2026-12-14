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

## Android und Teilen

Die Website über HTTPS bereitstellen. In Chrome „App installieren“ oder das Browsermenü nutzen. Offline speichern lädt das ausgewählte Heft samt Seitenübersicht in den Browserspeicher. Beim ersten Start ist eine Verbindung erforderlich. Die App während des Downloads geöffnet lassen. Browser können bei Platzmangel gespeicherte Daten entfernen. Zum Aktualisieren eines lokal gespeicherten Hefts dieses entfernen und erneut speichern.

Nach Änderungen am Katalog oder an Seiten mit Python 3 und ffmpeg im Projektordner `python build_previews.py https://bothomire.github.io/DUC-Clubzeitung/` ausführen. Beim Umzug die öffentliche Basisadresse anpassen. Das erzeugt die statischen Linkvorschauen in s/, Größen in sizes.js und das kleine App-Symbol. Die HTML-Dateien benötigen für die Vorschau absolute Bildadressen. Der Leser unterstützt weiterhin die alten QR-Links.

Bei neuen Versionen die Cache-Version in sw.js hochzählen und die Liste der Dateien einschließlich Versionsparametern mit index.html abgleichen. Bereits gespeicherte Ausgaben bleiben bei App-Updates erhalten.

## Sichtbarkeit selbst verwalten

In [katalog.js](katalog.js) die Ausgabe anhand ihrer id suchen und beim Eintrag "hidden" den Wert ändern. Mit `true` verschwindet sie aus Übersicht, Jahrgangsfilter, Zähler und Weiterlesen. Mit `false` erscheint sie wieder. Ohne Eintrag ist ein Heft sichtbar. Den Wert ohne Anführungszeichen schreiben und das Komma stehen lassen. Nach dem Speichern auf GitHub die Veröffentlichung abwarten und die Übersicht online neu öffnen.

Dies ist keine Zugriffssperre. Direktlinks, QR-Codes, gespeicherte Kopien, PDFs und Bilder bleiben verfügbar. Unveröffentlichte oder vertrauliche Entwürfe außerhalb des öffentlichen Repositorys aufbewahren.

## Android-Updates ab Version 1.2

Beim App-Start liest die APK android/latest.properties. Neue APKs mit identischer Paket-ID und demselben Schlüssel signieren. Die interne Versionsnummer bei jeder Veröffentlichung erhöhen. APK und Versionsdatei gemeinsam veröffentlichen. code und name entsprechen versionCode und versionName der APK, file ist der Dateiname im Ordner android, sha256 die SHA-256-Prüfsumme in Kleinbuchstaben und notes ein kurzer einzeiliger Hinweis. Auch den Download in index.html aktualisieren. Version 1.2 braucht den direkten GitHub-Download ohne Weiterleitung. Vor dem Domainwechsel auf 1.3 aktualisieren. Ab 1.3 prüft die App zuerst https://bothomire.github.io/DUC-Clubzeitung/android/ und bei Weiterleitung oder Ausfall https://clubzeitung.duc-goch.de/android/.

## Tägliches Titelbild

In [titelbilder/modus.txt](titelbilder/modus.txt) gilt die erste gültige Einstellung für alle Geräte. Alles ab # bis zum Zeilenende wird ignoriert. Ohne gültige Einstellung gilt `beides`. `cover` zeigt sichtbare Hefte, `fotos` die eigenen Fotos und `beides` wechselt tageweise zwischen beiden Gruppen. Ein einziges Foto wiederholt sich an jedem Fototag. Ohne Fotos erscheinen Heftcover. Der Wechsel erfolgt um Mitternacht nach Ortszeit.

Öffentliche JPG- oder JPEG-Dateien direkt in [titelbilder](titelbilder/) hochladen. Für Fotos eignen sich Querformate. Keine Unterordner oder Namen mit führendem Punkt oder Unterstrich verwenden. GitHub Pages erzeugt liste.json bei der Veröffentlichung automatisch mit Jekyll. Bei einem Umzug ohne Jekyll die veröffentlichte liste.json als JSON-Array der Dateinamen mitnehmen und bei Änderungen erneuern. Die Heftübersicht zum Aktualisieren online neu öffnen. Das Lesebild bleibt unverändert.
