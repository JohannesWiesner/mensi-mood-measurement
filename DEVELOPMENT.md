# Entwicklerdokumentation – Mensi-Mood-Measurement (MMM)

[Zur Nutzeranleitung](README.md)

Version 0.1.11 · Lokale, installierbare Progressive Web App (PWA) zur täglichen Erfassung von Menstruationsbeschwerden und Wohlbefinden.

**[App öffnen](https://johanneswiesner.github.io/mensi-mood-measurement/)**

## Funktionen

- Tägliche Befragung mit automatisch ausgewähltem lokalem Datum; frühere Tage können ausgewählt und bearbeitet werden.
- Ein Eintrag pro Datum und Fragebogen, automatische Speicherung als Entwurf, manuelles Abschließen.
- Eigene Fragebögen und Items mit Namen, Variablennamen, Beschreibung, Reihenfolge, ganzzahligen Antwortcodes und frei definierbaren Beschriftungen.
- Alle Standarditems und neuen Items sind zunächst Pflichtitems. Die Checkbox in den Einstellungen kann individuell deaktiviert werden.
- Bei optionalen Items entfernt erneutes Antippen der ausgewählten Antwort den Wert. Bei Pflichtitems bleibt die Auswahl bestehen.
- Gleich große Auswahlfelder (44 px hoch), separate Beschriftungen (11–13 px, je Skala angepasst; ausgewählte Antwort fett), deutsche Silbentrennung und bedingte Trennstellen für ausgewählte Standardantworten. Möglichst eine Reihe; bei Platzmangel mehrere Reihen.
- Verlauf, itembezogene Statistik, CSV-Export im Langformat sowie JSON-Backup und Wiederherstellung.

## Standardfragebogen

| Item | Variable | Codes |
| --- | --- | --- |
| Blutung | bleeding | 0–3 |
| Krämpfe | cramps | 0–5 |
| Rückenschmerzen | back_pain | 0–5 |
| Schlaf | sleep | −3 bis +3 |
| Essen | eating | −2 bis +2 |
| Wohlbefinden | wellbeing | −3 bis +3 |
| Anspannung | tension | 0–5 |
| Negative Kognitionen | negative_cognitions | 0–5 |
| Einsamkeit | loneliness | 0–5 |
| Selbstwert | self_esteem | −3 bis +3 |
| Sensibilität | sensitivity | 0–5 |
| Kontrollerleben | perceived_control | −3 bis +3 |
| Wut | anger | 0–5 |
| Konflikt | conflict | 0–2 |

Antwortcodes werden intern gespeichert; in der täglichen Befragung erscheinen die Beschriftungen. Fehlende Antworten sind keine Nullwerte.

## Installation

### Android (z. B. Fairphone 5)

1. App-Link in Chrome öffnen.
2. Im Browsermenü „Zum Startbildschirm hinzufügen“ bzw. „Installieren“ wählen.
3. App einmal vollständig online laden.

### iPhone

1. App-Link in Safari öffnen.
2. Teilen → Zum Home-Bildschirm wählen.
3. App einmal vollständig online laden.

Nach erfolgreichem Laden und Einrichtung des Service Workers ist Offline-Nutzung möglich.

### Linux / lokale Entwicklung

```bash
git clone https://github.com/JohannesWiesner/mensi-mood-measurement.git
cd mensi-mood-measurement
python3 -m http.server 8000 --bind 127.0.0.1
```

Im Browser http://localhost:8000 öffnen. Immer dieselbe Adresse und denselben Browser verwenden, um auf dieselben lokalen Daten zuzugreifen.

## Fragebogenversionen und Statistik

Änderungen an Fragebögen erzeugen neue Versionen. Bestehende Einträge behalten grundsätzlich ihre ursprüngliche Definition; entfernte Items bleiben in alten Einträgen erhalten. Ausnahme seit v0.1.6: Pflichtitem-Einstellungen werden anhand stabiler Item-IDs auch für heutige, noch nicht abgeschlossene Einträge aktualisiert. Historische und abgeschlossene Einträge werden dadurch nicht verändert.

Die Statistik enthält auch Entwürfe, ignoriert fehlende Antworten und wertet geänderte Antwortskalen getrennt aus. Die App erstellt keine medizinische Diagnose.

## Datenschutz und Datensicherung

- Daten liegen im LocalStorage des jeweiligen Browsers (Schlüssel `mmm-v1`), nicht auf dem Webserver.
- Keine externen Bibliotheken, Benutzerkonten oder serverseitige Datensynchronisation.
- Regelmäßig unter Einstellungen ein JSON-Backup exportieren. Backups und CSV-Dateien sind unverschlüsselt und können sensible Gesundheitsdaten enthalten.
- Gerätewechsel: JSON-Backup exportieren und auf dem Zielgerät importieren. Ein Import ersetzt die vorhandenen lokalen Daten.

## Updates und Erstinstallation testen

Bei Updates zunächst die App schließen und online neu öffnen. Der Service Worker verwaltet den Offline-Cache.

Für einen Erstinstallationstest auf Android: App deinstallieren, in Chrome unter Einstellungen → Website-Einstellungen → Alle Websites die Daten für `johanneswiesner.github.io` löschen und die App erneut installieren. Menünamen können je nach Chrome-Version abweichen.

**Achtung:** Das Löschen von Websitedaten entfernt auch Fragebogenantworten und Einstellungen; andere Projekte auf derselben Origin können betroffen sein. Vorher JSON-Backup erstellen.

Erwarteter Zustand nach einer Erstinstallation: 14 Standarditems, alle Pflichtitem-Checkboxen aktiviert, keine historischen Einträge.

## Statistik-Zeitraum

Gemeinsame Kalenderachse für alle Items mit dynamisch ausgewählten tatsächlichen Erhebungsdaten. Messpunkte zeigen Datum, Beschriftung und Code beim Antippen. Häufigkeitslisten entfallen; aufeinanderfolgende Messpunkte werden auch über fehlende Tage hinweg verbunden.

## Änderungen in v0.1.11

- Nur tatsächliche Erhebungsdaten als Achsenbeschriftungen; bei Platzmangel wird eine Auswahl angezeigt.
- Linien verbinden aufeinanderfolgende Messpunkte auch über fehlende Tage hinweg, ohne fehlende Werte zu ergänzen.

## Technischer Aufbau

- `index.html`: Oberfläche und CSS
- `app.js`: Fragebögen, Eingabelogik, lokale Speicherung, Statistik und Export
- `manifest.json`: PWA-Metadaten
- `sw.js`: Offline-Cache
- `icon.png`, `icon512.png`: App-Icons

## Änderungen in v0.1.8

- Keine erzwungenen Wortumbrüche; Schriftgröße berücksichtigt auch fette Beschriftungen.
- Gewählte Antwortbeschriftung fett.
- Offline-Cache aktualisiert.

## Änderungen in v0.1.7

- Auswahlfelder und Beschriftungen getrennt; ausgewählte Felder zeigen ein Häkchen.
- Deutsche Silbentrennung und explizite Trennstellen, ausschließlich in der Anzeige.
- Offline-Cache aktualisiert.

## Änderungen in v0.1.6

- Schriftgröße anhand tatsächlicher Wortbreiten anpassen, um unschöne Wortumbrüche zu reduzieren.
- Änderungen an Pflichtitem-Einstellungen auf den heutigen offenen Entwurf übertragen.
- Offline-Cache aktualisiert.

Ein praktischer Gerätetest der Änderungen ist noch ausstehend.

## Automatisierte Tests

Playwright ist ausschließlich eine Entwicklungsabhängigkeit. Die App selbst bleibt unverändert und benötigt keine externen Bibliotheken. Voraussetzungen: Node.js 22, npm und Python 3.

```bash
npm install
npx playwright install --with-deps
npm test
```

Die Tests starten einen lokalen HTTP-Server und verwenden isolierte Browserprofile mit synthetischen Testdaten. Getestet werden Chromium (Pixel 7), WebKit (iPhone 13) und Firefox (Desktop). Der Offline-Test mit tatsächlicher Serverabschaltung läuft in allen drei Browsern. Die künstliche Offline-Simulation läuft nur in Chromium; WebKit wird wegen [Playwright Issue #42775](https://github.com/microsoft/playwright/issues/42775) übersprungen, Firefox wird durch den Serverabschaltungstest abgedeckt. GitHub Actions führt die Tests bei Pushes und Pull Requests aus. Mobile Emulation ersetzt keine echten Gerätetests.
