# GEE Lernskript

Kapitelweise Prüfungsvorbereitung für Grundlagen der Elektrischen Energiesysteme (432.000). Das Lernskript beantwortet alle 203 Kontrollfragen aus den acht Kapiteln des Vorlesungsskripts.

Öffne `index.html` im Browser. Die Navigation führt zu allen Kapiteln, zur Fortschrittsübersicht und zur mündlichen Prüfungssimulation. Markierungen unter „Kann ich“ werden im jeweiligen Browser gespeichert und über alle Kapitel zusammengezählt, wenn die Seiten unter derselben Webadresse bereitgestellt werden. Die Simulation zieht je eine Kontrollfrage aus zwei unterschiedlichen Kapiteln.

## Mobile App

Die native App verwendet dieselben Lerninhalte und funktioniert offline. Die Android-APK findest du unter [Releases](https://github.com/Slunta/GEE_VO/releases). Das [App-Verzeichnis](mobile/) enthält auch das Xcode-Projekt und die Build-Anleitung.

## Inhalte bearbeiten

1. Bearbeite die passende Kapiteldatei in `inhalte/`. Die Fragen stehen in der Reihenfolge des Skripts. Je Frage verweist `original` auf die zugehörigen Antwortabschnitte in `inhalte/ausarbeitung.json`. Die Ausarbeitungsausschnitte liegen in `assets/ausarbeitung/`.
2. Lege Ausschnitte aus dem Vorlesungsskript in `assets/kapitel-XX/` ab und ergänze die jeweilige Abbildungsnummer, Seitenzahl und Beschreibung in der Kapiteldatei. Mit `heroFigure` wählst du eine dieser Abbildungen als Titelbild.
3. Führe `python3 scripts/build.py` aus. Der Skriptlauf aktualisiert die Startseite und die einzelnen Kapitelseiten. Die fertigen HTML-Dateien werden mit eingecheckt.

## Formeln

KaTeX 0.19.1 und seine Schriften liegen lokal in `assets/katex/`. In den Antworttexten bekommt eine Inlineformel ein `span` mit `class="math-inline"` und eine abgesetzte Gleichung ein `div` mit `class="math-display"`. Das Attribut `data-tex` enthält die LaTeX-Formel, der Inhalt des Elements die lesbare Fassung für die Suche und für Browser ohne JavaScript.

Beispiel für ein HTML-Fragment in einem Antworttext:

```html
<span class="math-inline" data-tex="U = \frac{W}{q}">U = W/q</span>
```

Beim Einfügen in eine JSON-Zeichenkette werden Anführungszeichen und Backslashes wie üblich maskiert. Mehrzeilige Herleitungen verwenden die KaTeX-Umgebung `aligned`.

Die Erklärungen beziehen sich auf das Vorlesungsskript von Robert Schürhuber vom 12.11.2026. Die Ausarbeitung vom Mai 2026 steht als Originalausschnitt mit Seitennachweis und kopierbarem PDF-Text bei den zugeordneten Fragen. Skriptabbildungen tragen Abbildungsnummer und Seitenzahl.

Startseitenfoto von [vencav](https://depositphotos.com/photo/solar-panels-with-wind-turbines-and-electricity-pylon-at-sunset-90992888.html), wie bereitgestellt. [Bildfassung beim Africa Energy Portal](https://africa-energy-portal.org/news/uk-invest-ps10-million-low-carbon-energy-projects-nigeria).
