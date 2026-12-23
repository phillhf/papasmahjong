# Papas Mahjong

Ruhiges Mahjong-Solitaire für Android: große Steine, eine Reise mit 12 Orten und 180 Etappen, jeden Tag eine eigene Aufgabe und acht Spielarten.
Keine Werbung, keine Käufe, kein Internet, keine Berechtigungen, kein Zeitdruck. Jedes Brett ist lösbar, Zurück, Tipp und Mischen sind unbegrenzt.

| Datei (app/src/main/assets) | Inhalt |
|---|---|
| regeln.js | Spielregeln, Figuren, Etappen, Tagesaufgaben |
| bilder.js | Steinbilder und Landschaften |
| reise.js | Texte der Reise |
| spiel.js, stil.css | Oberfläche |
| ton.js | Töne |

Bauen: `pwsh werkzeuge/bauen.ps1` (testet, baut, legt die APK in `ausgabe/` ab). Der Signierschlüssel liegt außerhalb in `../steinreise-keys`.

Tests: `node --test tests/regeln.test.js`, `node tests/durchspielen.js`, Bilder mit `node tests/blick.js <Ordner>` und `node tests/blick2.js <Ordner>`.

Ordner, Paketname und Schlüssel heißen weiter „steinreise“ (erster Arbeitstitel), damit Updates ohne Neuinstallation gehen.
