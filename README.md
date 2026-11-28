# GEE Lernskript

Kapitelweise Prüfungsvorbereitung für Grundlagen der Elektrischen Energiesysteme (432.000). Kapitel 1 bis 3 beantworten alle 75 Kontrollfragen aus den Abschnitten 1.4, 2.6 und 3.7.

Öffne `index.html` im Browser. Die Seiten funktionieren lokal und auf einem statischen Webserver. Der Lernfortschritt wird pro Kapitel im jeweiligen Browser gespeichert, sofern der Browser dies zulässt.

## Mobile App

Die native App verwendet dieselben Lerninhalte und funktioniert offline. Die Android-APK findest du unter [Releases](https://github.com/Slunta/GEE_VO/releases). Das [App-Verzeichnis](mobile/) enthält auch das Xcode-Projekt und die Build-Anleitung.

## Inhalte bearbeiten

1. Bearbeite `inhalte/kapitel-01.json`. Weitere Kapitel erhalten eine eigene JSON-Datei nach demselben Aufbau. Die Fragen stehen in der Reihenfolge des Skripts.
2. Lege Ausschnitte aus dem Vorlesungsskript in `assets/kapitel-XX/` ab und ergänze die jeweilige Abbildungsnummer, Seitenzahl und Beschreibung in der Kapiteldatei. Mit `heroFigure` wählst du eine dieser Abbildungen als Titelbild.
3. Führe `python3 scripts/build.py` aus. Der Skriptlauf aktualisiert die Startseite und die einzelnen Kapitelseiten. Die fertigen HTML-Dateien werden mit eingecheckt.

## Formeln

KaTeX 0.19.1 und seine Schriften liegen lokal in `assets/katex/`. In den Antworttexten bekommt eine Inlineformel ein `span` mit `class="math-inline"` und eine abgesetzte Gleichung ein `div` mit `class="math-display"`. Das Attribut `data-tex` enthält die LaTeX-Formel, der Inhalt des Elements die lesbare Fassung für die Suche und für Browser ohne JavaScript.

Beispiel für ein HTML-Fragment in einem Antworttext:

```html
<span class="math-inline" data-tex="U = \frac{W}{q}">U = W/q</span>
```

Beim Einfügen in eine JSON-Zeichenkette werden Anführungszeichen und Backslashes wie üblich maskiert. Mehrzeilige Herleitungen verwenden die KaTeX-Umgebung `aligned`.

Die Lernantworten beziehen sich auf das Skript von Robert Schürhuber. Die Bildausschnitte sind mit Skriptseite und Abbildungsnummer gekennzeichnet.

Startseitenfoto von [vencav](https://depositphotos.com/photo/solar-panels-with-wind-turbines-and-electricity-pylon-at-sunset-90992888.html), wie bereitgestellt. [Bildfassung beim Africa Energy Portal](https://africa-energy-portal.org/news/uk-invest-ps10-million-low-carbon-energy-projects-nigeria).
