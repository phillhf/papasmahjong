# Papas Mahjong im Play Store veröffentlichen

Alles, was die Play Console verlangt, liegt in diesem Ordner. Stand 24.12.2026: App in der Play Console
angelegt (App-ID 4972313276976653780). Store-Eintrag, Kategorie, Kontakt und App-Inhalte sind eingetragen, der geschlossene
Test (Deutschland, Liste „Klar TV Tester“) und der Release-Entwurf 0.5.1 sind angelegt. Symbol und Vorstellungsgrafik sind als
KI-erstellt gekennzeichnet. Altersfreigabe erteilt (USK ab 0).
**Es fehlen:** das AAB im Release-Entwurf und das Einreichen.

Google verlangt bei einem privaten Entwicklerkonto vor der Veröffentlichung einen geschlossenen Test mit mindestens
12 Testern über 14 Tage am Stück.

Google signiert die Store-Fassung mit einem eigenen Schlüssel. Wer die APK von GitHub hat, muss sie einmal deinstallieren.
Vorher in den Einstellungen „Spielstand sichern“ → „Speichern“, danach „Zurückholen“.

## App
| Feld | Eintrag |
|---|---|
| App-Name | `Papas Mahjong` |
| Paket-ID | `io.github.phillhf.steinreise` (nach dem ersten Hochladen nie mehr änderbar) |
| Standardsprache | Deutsch (de-DE) |
| Art, Preis | Spiel, kostenlos (lässt sich später nicht auf kostenpflichtig ändern) |
| Kategorie | Brettspiele |

## App-Inhalte
| Frage | Antwort |
|---|---|
| Datenschutzerklärung | `https://github.com/phillhf/papasmahjong/blob/main/store/DATENSCHUTZ.md` |
| App-Zugriff | Alles ohne Anmeldung nutzbar |
| Werbung, Werbe-ID | Nein |
| Datensicherheit | Es werden keine Daten erhoben oder geteilt |
| Zielgruppe | 13 Jahre und älter |
| Einstufung (IARC) | Kategorie Spiel; alle Fragen Nein |
| Nachrichten, Gesundheit, Finanzen, Behörde | Nein |

## Store-Eintrag
| Feld | Datei |
|---|---|
| Name, Kurz- und Langbeschreibung | `texte/` |
| App-Symbol, Vorstellungsgrafik | `icon-512.png`, `feature-1024x500.png` |
| Smartphone-Bilder | `telefon/` (1080 × 1920) |
| Neuigkeiten | `whatsnew/whatsnew-de-DE` |

`node tests/ladenbilder.js` erzeugt alle Bilder neu aus dem Spiel. Die Datei zum Hochladen baut `pwsh werkzeuge/bauen.ps1`
nach `ausgabe/Papas-Mahjong-<Version>-NUR-PLAY-STORE.aab`.
