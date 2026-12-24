# Papas Mahjong

Ruhiges Mahjong-Solitaire für Android: große Steine, eine Reise durch 12 Zen-Gärten mit 180 Etappen auf einer Landkarte, jeden Tag drei Aufgaben und zehn Spielarten. Im freien Spiel sind Figur und Schwierigkeit wählbar.
Auf der Karte schwimmen Kois und fallen Blüten, jeder Garten hat seine eigenen leisen Klänge, und am Ende wartet eine Truhe mit neuen Steinfarben. Zu Weihnachten, Neujahr, Ostern und den Jahreszeiten gibt es passende Aufgaben und Bilder. Bewegung und Klänge lassen sich abschalten.
Keine Werbung, keine Käufe, kein Internet, keine Berechtigungen, kein Zeitdruck. Jedes Brett ist lösbar, Zurück, Tipp und Mischen sind unbegrenzt.

## Installieren

APK aus dem [neuesten Release](https://github.com/phillhf/papasmahjong/releases/latest) auf das Android-Gerät laden und öffnen (ab Android 8). Neue Versionen einfach darüber installieren, der Spielstand bleibt erhalten.

Neues Handy: in den Einstellungen unter „Spielstand sichern“ eine Datei speichern und auf dem neuen Gerät dort zurückholen.

## Aufbau

| Datei (app/src/main/assets) | Inhalt |
|---|---|
| regeln.js | Spielregeln, Figuren, Etappen, Tagesaufgaben |
| bilder.js | Bilder auf den Steinen |
| steine/ | Steinkörper, gezeichnet mit `node werkzeuge/steine.js` |
| orte/ | Landschaften, berechnet mit `node werkzeuge/landschaft/wahrzeichen.js <Ordner>` und `python werkzeuge/landschaft/malen.py <Ordner>` (braucht numpy, scipy, Pillow) |
| reise.js | Die zwölf Gärten mit Bild, Klang, Bewegung und Steinfarbe |
| leben.js | Bewegung auf der Karte |
| stand.js | Sicherungsdatei schreiben und prüfen, Zahlen für den Rückblick |
| karte/, karte.js | Gärten von oben und der Weg, berechnet mit `python werkzeuge/landschaft/gaerten.py` |
| spiel.js, stil.css | Oberfläche |
| ton.js | Töne und Gartenklänge, alle berechnet |

Bauen: `pwsh werkzeuge/bauen.ps1` (testet, baut, legt APK und Play-Store-Datei in `ausgabe/` ab). Der Signierschlüssel liegt außerhalb in `../steinreise-keys`.

Tests: `node --test tests/regeln.test.js`, `node tests/durchspielen.js`, `node tests/toene.js`, Bilder mit `node tests/blick.js <Ordner>` und `node tests/blick2.js <Ordner>`.

Ordner, Paketname und Schlüssel heißen weiter „steinreise“ (erster Arbeitstitel), damit Updates ohne Neuinstallation gehen.
