# closer. — Experience Lab 03 (PWA)

Mehrsprachiger Produktdemonstrator mit öffentlichem Szenariokatalog, Demo-Konten, simuliertem Kauf, persönlicher Bibliothek und synchronisierter rollenbezogener Audiowiedergabe auf zwei Geräten. Ausschließlich neutrale Testinhalte; keine echten Zahlungen, Zahlungsdaten oder Videoangebote.

## Ablauf

1. Katalog öffnen, Sprache auswählen, Szenario ansehen.
2. Demo-Konto mit erfundenem Alias und sechsstelliger Test-PIN erstellen oder anmelden.
3. Einmaligen Testkauf bestätigen. Das Szenario erscheint in der persönlichen Bibliothek und kann innerhalb derselben Serverinstanz erneut gestartet werden.
4. Session erstellen; zweite Person tritt ohne eigenen Kauf mittels Session-Code bei. Beide testen Audio, bestätigen freiwillige Teilnahme und Bereitschaft.
5. Automatische Zeitsteuerung oder Mindestzeit mit beidseitiger Bestätigung. Pause, Fortsetzen und Abbruch sind synchronisiert.

## Komponenten

- `catalog.cjs`: Produktmetadaten, serverseitige Beispielpreise in EUR-Cent, neutrale Testansagen für DE/EN/PL, rollenbezogene Texte und Mindestzeiten.
- `commerce.cjs`: Demo-Authentifizierung, Bestellstatus, Freischaltrechte, Storage-Schnittstelle und Dummy-Payment-Adapter.
- `server.cjs`: HTTP-API, Zugriffskontrolle, Session-Zustandsautomat.
- `index.html`: Mehrsprachige Oberfläche, Katalog, Demo-Checkout, Bibliothek, Audio-Player mit Browser-TTS.

## Zahlungsintegration

Preis und Produkt werden serverseitig bestimmt. Eine Bestellung wird zunächst als pending gespeichert. Nur eine vom Payment-Adapter verifizierte Bestätigung setzt den Status auf paid. Freischaltrechte folgen aus bezahlten Bestellungen. Wiederholte Bestätigungen sind idempotent. Der Dummy-Adapter erlaubt ausschließlich simulierte Zahlungen; sein Bestätigungsendpunkt muss vor einem Produktivstart entfernt/deaktiviert und durch verifizierte Provider-Webhooks ersetzt werden. Ein realer Anbieter benötigt provider-spezifische Checkout-, Webhook-, Erstattungs- und Fehlerbehandlung sowie Zulässigkeitsprüfung. Die Anwendung erhebt keine Zahlungsdaten.

## Speicher und Sicherheit

Accounts, Bestellungen, Sitzungen und Freischaltrechte liegen in RAM und gehen bei Neustart, neuem Deployment oder Instanzwechsel verloren. Kein Dauerzugriff im Sinne einer produktiven Kaufzusage. PINs werden serverseitig mit Salt und scrypt verarbeitet; Demo-PINs sind keine produktive Authentifizierung. Zufällige Sitzungstokens, Zugriffskontrollen und einfache Rate-Limits sind implementiert. Keine persönlichen Daten verwenden. Für Produktion sind persistente Datenbank, belastbare Authentifizierung, Zugriffsschutz, Transaktions- und Löschkonzept, Sicherheitsprüfung, Datenschutz- und rechtliche Prüfung erforderlich.

## Betrieb und Tests

`node audio-poc/server.cjs` (Node 18+, empfohlen 22). Render Free Web Service in Frankfurt. Keine externen Laufzeitpakete. HTTP-Polling im 700-ms-Intervall; keine samplegenaue Audio-Synchronität. Sprache pro Gerät unabhängig auswählbar. Browser-TTS abhängig von verfügbaren Stimmen, Berechtigungen und Geräteeinstellungen. Browser geöffnet und Gerät entsperrt lassen. Der API-Test simulierte Katalog, Kontoerstellung, Fremdzugriff, Preisvalidierung, Freischaltung, Wiederholungskauf, Session-Zugang und unterschiedliche Rollensprachen. Keine realen Geräte- oder Zahlungstests. Beispielpreise sind keine Preisempfehlung.

Live: https://closer-audio-lab.onrender.com/

## Experience Lab 03

- Installierbare PWA mit Manifest, 192/512-Pixel-Icons, iOS-Home-Screen-Metadaten und Service Worker. Network-first; keine sensiblen Inhalte im Cache, keine Offline-Synchronisation. Installation und Web Speech API auf realen Android-/iOS-Geräten noch prüfen.
- Fünf neutrale Tests, darunter zwei längere, lokalisierte Beispiele (Ruhe & Nähe / Spielerisch). Die eigentlichen redaktionellen Inhalte liegen noch nicht in freigegebener Form vor. Keine expliziten Inhalte im öffentlichen Repository.
- Einladungs-QR (lokal generiert, keine externe QR-API), teilbarer Link und Code-Fallback. QR-Matrix für den Live-Link gegen unabhängige Referenzbibliothek verglichen.
- Pro Gerät: Stimme aus verfügbaren Systemstimmen, Lautstärke, Sprechtempo, optionaler synthetischer Hintergrundklang, reduzierte Ansicht, Haptik und Screen Wake Lock sofern unterstützt. Einstellungen lokal gespeichert. Keine Premium-KI-Stimmen oder externen TTS-Dienste integriert. System-Sprachausgabe kann abhängig von Plattform und Stimme einen Remote-Dienst verwenden.
- Gemeinsames Schritttempo und zwei Ablaufmodi. Beide Personen müssen Audiotest und freiwillige Teilnahme bestätigen. Bei Audiofehler, Hintergrundwechsel oder fehlendem Heartbeat wird versucht zu pausieren; keine garantierte Wiedergabe im Hintergrund oder auf gesperrtem Bildschirm.
- Individuelles Feedback (Mehrwert, Bedienung, Audio, Timing, Wiederholung, hypothetische Zahlungsbereitschaft) lokal kopierbar bzw. als Text exportierbar. Keine zentrale Sammlung, keine Namen oder intimen Freitexte, keine echte Kaufmessung. 9 EUR ist eine Testannahme.
- API-/Zustandsautomatentests mit Mock-Transport: Kaufrechte, fremde Bestellungen, serverseitige Preise, verschiedene Sprachen, Zeitfaktor, Pause/Fortsetzen/Abbruch, Verbindungsverlust. Kein realer Zwei-Geräte-Test. Keine Produktionsfreigabe.

## Dateien

`pwa.cjs`: Manifest, PNG-Icons, Service Worker. `experience.js`: Audio-/Darstellungseinstellungen, QR-Code, Sharing, Installationshilfe, Feedback. `catalog.cjs`: serverseitige Szenarien und Beispielpreise. `commerce.cjs`: Demo-Zahlungsadapter und flüchtige Datenhaltung.
