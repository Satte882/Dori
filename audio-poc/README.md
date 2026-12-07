# closer. — Audio Lab 02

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
