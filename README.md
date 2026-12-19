# DUC Goch · Clubzeitungen

Das digitale Clubzeitungsarchiv des DUC Goch 1974 e. V. umfasst 22 Ausgaben aus den Jahren 2014 bis 2026. Die Hefte lassen sich direkt im Browser lesen. Die Ausgaben bis 2025 stehen zusätzlich als PDF zum Download bereit und verlinken über „Original beim DUC“ auf den Vereinsserver. Die Ausgabe 2026 ist derzeit in der Leseansicht verfügbar.

**[Clubzeitungen öffnen](https://bothomire.github.io/DUC-Clubzeitung/)** · [Archiv auf der Vereinswebsite](https://duc-goch.de/de/multimedia?view=article&id=28)

## Lesen, installieren und offline nutzen

- Über die Seitenübersicht und die anklickbaren Inhaltsverzeichnisse zu einzelnen Seiten springen. Mit dem Mausrad blättern und beim Zoomen mit **Umschalt + Mausrad** die Seite wechseln.
- Über das Zahnrad Blättereffekte, Ton, Vorladen und die Hervorhebung klickbarer Links einstellen. Der Browser speichert Einstellungen, Sortierung und Leseposition lokal, sofern er die Speicherung erlaubt.
- Die Website über HTTPS öffnen und im Browsermenü die Installation als Web-App auswählen, sofern der Browser sie anbietet. Für Android gibt es außerdem eine [separate APK im Repository](android/).
- Für die Offline-Lektüre das gewünschte Heft öffnen und **Offline speichern** wählen. Beim ersten Start ist eine Internetverbindung erforderlich. Die App während des Downloads geöffnet lassen. Browser können gespeicherte Daten bei Platzmangel löschen. Um eine lokal gespeicherte Ausgabe zu aktualisieren, diese entfernen und erneut speichern.

## Volltextsuche

Begriffe werden auf derselben Seite kombiniert. Der Jahrgang grenzt die Suche ein, die Auswahlliste daneben erlaubt eine einzelne Ausgabe. „Foto“ kennzeichnet beschriebene Bildseiten, „Bildtext“ ergänzte Texte oder Stichwörter aus Grafiken. Suchauszüge sind keine verbindlichen Abschriften. Maßgeblich ist die Heftseite. Suchanfragen bleiben auf dem Gerät. Offline können nach dem ersten vollständigen Laden auch Treffer zu nicht gespeicherten Heften erscheinen. Zum Öffnen braucht man dann eine Verbindung.

Der öffentliche Index `suchindex.json` enthält pro Heft ein Array in Seitenreihenfolge. Jeder Eintrag enthält Text und Kennzeichnung. Die Suche berücksichtigt nur sichtbare Hefte. Ausblenden entfernt keine veröffentlichten Texte aus dem Index.

Für neue Ausgaben nach dem Katalogeintrag mit Python und PyMuPDF im Projektordner beispielsweise `python index_heft.py 2027-1 meinheft.pdf` ausführen. PDF-Querformat wird als Doppelseite behandelt. Bildseiten prüfen und fehlenden Text oder Stichwörter mit `--extras zusatz.json` ergänzen. Beispiel für die Zusatzdatei mit vollständigen Ersatztexten auf zwei Seiten

```json
{"5":["Fotoseite · See Taucher Schilf","Foto"],"8":["Einladung zum Sommerfest am See","Bildtext"]}
```

Bei bestehender Ausgabe ersetzt `--replace` deren komplette Texte. Nach Indexänderungen die Versionsnummer in `suchindex.json?v=1` in suche.js sowie sw.js und die Versionsnummern von suche.js in index.html und sw.js sowie die Cache-Version in sw.js erhöhen.

## Ausgaben pflegen

1. In [`katalog.js`](katalog.js) die Ausgabe mit Kennung und Seitenzahl eintragen, etwa `{"id":"2027-1","pages":32}`. Die neueste Ausgabe steht zuerst.
2. Unter `hefte/2027-1/` das Titelbild als `cover.jpg` und die einzelnen Seiten im Hochformat als `1.jpg` bis `32.jpg` ablegen. Die Miniaturen liegen mit denselben Seitendateinamen im Unterordner `mini/`. Seitennummern ohne führende Nullen schreiben.
3. In [`links.js`](links.js) die Inhaltsseite (`toc`) und die klickbaren Bereiche (`areas`) pflegen. Jeder Bereich hat das Format `[Ziel, links, oben, Breite, Höhe]`. Die vier Positionswerte sind Prozentangaben relativ zur JPG-Seite. Eine Zahl als Ziel öffnet eine Heftseite. Externe Ziele verwenden HTTPS- oder `mailto:`-Adressen. Nach einer Layoutänderung die betroffenen Bereiche prüfen.
4. Sobald das Vereins-PDF öffentlich vorliegt, eine unveränderte Kopie unter [`pdf/`](pdf/) ablegen und im Katalog `pdf`, `original` und `mb` analog zu den Ausgaben von 2025 ergänzen. Das gilt auch für die Ausgabe 2026.
5. Linkvorschauen und Größenangaben wie unten beschrieben neu erzeugen.

### Ausgaben ausblenden

In `katalog.js` bei der betreffenden Ausgabe `"hidden": true` setzen. Das blendet sie aus Übersicht, Jahrgangsfilter, Zähler und „Weiterlesen“ aus. Mit `false` oder ohne das Feld erscheint sie wieder. Beide Werte sind boolesch und stehen ohne Anführungszeichen. Nach der Veröffentlichung die Übersicht online neu öffnen.

Im öffentlichen Repository bleiben die Dateien über Direktlinks und QR-Codes erreichbar. Gespeicherte Kopien bleiben verfügbar. Unveröffentlichte oder vertrauliche Entwürfe außerhalb des öffentlichen Repositorys aufbewahren.

### Tägliches Titelbild

In [`titelbilder/modus.txt`](titelbilder/modus.txt) gilt die erste gültige Einstellung. Kommentare beginnen mit `#`. Der Wechsel erfolgt um Mitternacht nach Ortszeit.

| Einstellung | Anzeige |
| --- | --- |
| `cover` | Cover sichtbarer Hefte |
| `fotos` | Eigene Fotos |
| `beides` | Tageweiser Wechsel zwischen Heftcovern und Fotos. Dies ist die Standardeinstellung. |

Öffentliche JPG- oder JPEG-Fotos direkt in [`titelbilder/`](titelbilder/) ablegen, möglichst im Querformat. Unterordner sowie Dateinamen mit führendem Punkt oder Unterstrich werden nicht berücksichtigt. Ein einzelnes Foto erscheint an jedem Fototag. Ohne Fotos erscheinen Heftcover. Die Änderung betrifft das Titelbild der Übersicht.

GitHub Pages erzeugt `titelbilder/liste.json` bei der Veröffentlichung mit Jekyll. Auf einem Server ohne Jekyll die veröffentlichte Datei übernehmen und bei Änderungen als JSON-Array der Dateinamen aktualisieren.

## Hosting und Joomla

Die Web-App besteht aus statischen Dateien. Für den laufenden Betrieb genügen ein HTTPS-Webserver und die fertigen Projektdateien.

1. Das Repository über **Code → Download ZIP** herunterladen oder mit Git klonen.

   ```sh
   git clone --depth 1 https://github.com/bothomire/DUC-Clubzeitung.git
   ```

2. Die Web-Dateien aus dem Projektstamm sowie die Ordner `hefte/`, `pdf/`, `s/` und `titelbilder/` mit unveränderten relativen Pfaden in das Zielverzeichnis kopieren, beispielsweise `/clubzeitung/`. `android/` gehört dazu, wenn APK-Download und Updates über diese Adresse angeboten werden. `.git/` bleibt lokal.
3. Für die endgültige Vereinsfassung in `index.html` den Absatz der Klasse `vorschau` und den Titelzusatz „Vorschau · “ entfernen. Falls Suchmaschinen das Archiv aufnehmen sollen, auch den Meta-Tag mit `name="robots"` prüfen.
4. Die Seite direkt unter `/clubzeitung/index.html` öffnen und Lesen, PDF-Download und Offline-Speicherung prüfen. In Joomla einen Menülink setzen oder die Seite im HTML-Modus eines Beitrags einbetten.

```html
<iframe
  src="/clubzeitung/index.html"
  title="DUC Goch – Clubzeitungen"
  width="100%"
  height="820"
  style="border: 0; height: 85vh; min-height: 480px"
  loading="lazy"
  allow="fullscreen"
  allowfullscreen>
</iframe>
<p><a href="/clubzeitung/index.html" target="_blank" rel="noopener">Archiv separat öffnen</a></p>
```

Falls Joomla den iframe entfernt, den direkten Link verwenden. Bei einem anderen Zielverzeichnis beide Pfade anpassen.

### Linkvorschauen und Web-App aktualisieren

Nach Änderungen an Katalog oder Heftseiten [`build_previews.py`](build_previews.py) mit Python 3 und FFmpeg aus dem Projektordner ausführen.

```sh
python build_previews.py https://bothomire.github.io/DUC-Clubzeitung/
```

Das Skript erzeugt die Linkvorschauen in `s/`, die Größenangaben in `sizes.js` und das kleine App-Symbol. Beim Domainwechsel die neue öffentliche Basisadresse verwenden, da die Linkvorschauen absolute Bildadressen enthalten. Der Leser unterstützt weiterhin die älteren QR-Links.

Bei neuen Web-App-Versionen die Cache-Version in [`sw.js`](sw.js) erhöhen und die Dateiliste samt Versionsparametern mit [`index.html`](index.html) abgleichen. Bereits offline gespeicherte Ausgaben bleiben bei App-Updates erhalten.

### Android-APK aktualisieren

Ab Version 1.2 prüft die APK beim Start [`android/latest.properties`](android/latest.properties). Neue APKs mit derselben Paket-ID und demselben Schlüssel signieren und den `versionCode` bei jeder Veröffentlichung erhöhen.

| Feld | Inhalt |
| --- | --- |
| `code` | `versionCode` der APK |
| `name` | `versionName` der APK |
| `file` | Dateiname der APK in `android/` |
| `sha256` | SHA-256-Prüfsumme der APK in Kleinbuchstaben |
| `notes` | Einzeiliger Hinweis zur Version |

APK und Versionsdatei gemeinsam veröffentlichen und den APK-Link in `index.html` aktualisieren. Version 1.2 benötigt die direkte GitHub-Pages-Adresse ohne Weiterleitung. Vor einem Domainwechsel zuerst Version 1.3 bereitstellen. Ab 1.3 prüft die App zuerst die [GitHub-Pages-Adresse](https://bothomire.github.io/DUC-Clubzeitung/android/) und weicht bei einer Weiterleitung oder einem Ausfall auf die [Vereinsdomain](https://clubzeitung.duc-goch.de/android/) aus.

## Rechte

Die Rechte an den Heften, Fotos und Vereinszeichen liegen bei den jeweiligen Rechteinhabern.
