# GEE Lernskript für Android und iPhone

Die native Capacitor-App bündelt dieselben Kapitel, Abbildungen und KaTeX-Schriften wie die Website. Die Lerninhalte sind ab dem ersten Start offline verfügbar. Der Lernfortschritt wird innerhalb der App auf dem Gerät gespeichert. Abbildungen lassen sich in der App öffnen und in Originalgröße ansehen.

## Android installieren

Lade `GEE-Lernskript-android.apk` aus den [GitHub Releases](https://github.com/Slunta/GEE_VO/releases) auf dein Android-Gerät und öffne die Datei. Android kann fragen, ob deine Download-App diese APK installieren darf. Unterstützt wird Android 7.0 (API 24) oder neuer.

## iPhone und iPad

Das [Xcode-Projekt](ios/App/App.xcodeproj) unterstützt iOS und iPadOS ab Version 15.4. Für eine Installation auf einem eigenen Gerät kannst du es auf einem Mac mit Xcode und einem Apple-Konto signieren und direkt aus Xcode starten. Wenn das Team den Bundle-Identifier nicht verwenden kann, wähle in Xcode einen eigenen.

Ein Download über TestFlight oder den App Store setzt ein Team im [Apple Developer Program](https://developer.apple.com/programs/) sowie eine signierte und dort bereitgestellte Version voraus. Der iOS-Build in GitHub Actions prüft das Xcode-Projekt ohne Signatur.

## Aus dem Quellcode bauen

Voraussetzungen sind Node.js 22 oder neuer und Python 3. Für Android kommen JDK 21 und Android SDK 36 hinzu. Für iOS brauchst du macOS und Xcode 26 oder neuer.

Aus dem Ordner `mobile`:

```sh
npm ci
npm run sync:android
cd android
./gradlew :app:assembleRelease
```

Die unsignierte APK entsteht unter `android/app/build/outputs/apk/release/`. Zum Installieren muss sie mit einem Android-Signaturschlüssel signiert werden. Verwende für Updates denselben Schlüssel und erhöhe `versionCode` in `android/app/build.gradle`. Bewahre den Schlüssel und sein Passwort außerhalb des Repositorys auf. Für lokale Tests kannst du alternativ `:app:assembleDebug` ausführen.

Für iOS aus dem Ordner `mobile`:

```sh
npm ci
npm run sync:ios
open ios/App/App.xcodeproj
```

Wähle in Xcode ein Gerät sowie dein Team unter **Signing & Capabilities**. Starte den Build für dein Gerät oder erstelle in Xcode ein Archiv für App Store Connect.

Neue Kapitel werden weiterhin nur im bestehenden Website-Inhalt gepflegt. Die Sync-Befehle erzeugen die HTML-Dateien neu und kopieren sie samt Assets in das jeweilige App-Projekt.
