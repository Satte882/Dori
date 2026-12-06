# Closer — Audio Lab 01

Isolierter technischer Demonstrator für zwei gekoppelte Browser mit rollenbezogener Sprachausgabe. Zwei neutrale Testszenarien demonstrieren die gemeinsame Ablaufsteuerung. Keine persönlichen Eingaben oder expliziten Szenarioinhalte.

## Nutzung

1. Auf beiden Geräten dieselbe Webadresse öffnen, Kopfhörer verbinden, Audio testen.
2. Person A erstellt eine Sitzung mit Szenario und Ablaufmodus. Person B gibt den achtstelligen Session-Code ein.
3. Beide bestätigen die Teilnahme und Bereitschaft. Der gemeinsame Ablauf beginnt.
4. Automatikmodus: serverseitiger Zeitablauf. Bestätigungsmodus: Mindestdauer und Freigabe beider Teilnehmer pro Schritt.
5. Beide Teilnehmer können pausieren, fortsetzen oder die Sitzung beenden. Fehlende Heartbeats von mehr als zehn Sekunden pausieren den laufenden Ablauf serverseitig.

## Architektur

Node.js HTTP-Server ohne externe Laufzeitabhängigkeiten; serverseitiger In-Memory-Zustandsautomat; authentifizierte HTTP-Abfragen im 700-ms-Intervall statt WebSockets; getrennte zufällige Rollentokens. Browser-Web-Speech-API für die Sprachausgabe. Szenariodaten liegen als getrennte Konfiguration im Servercode. Keine Konten, Datenbank oder persistente Sitzungsspeicherung. Maximale Sitzungsdauer zwei Stunden; Neustarts löschen Sitzungen. Session-Codes sind kein vollständiges Authentifizierungssystem. Hosting-Zugriffsprotokolle und je nach Geräteimplementierung externe Sprachverarbeitung sind möglich; ausschließlich neutrale Testdaten verwenden.

## Start

`node audio-poc/server.cjs` (Node.js 18+, empfohlen 22). Standardport 8080 bzw. PORT. Healthcheck: `/health`.

## Grenzen

Synchronisation im Bereich der Abfrage- und Netzwerkverzögerung; keine samplegenaue Audio-Synchronität. Audiofunktion abhängig von Gerät, Browser und vorhandenen Stimmen. Bildschirm entsperrt und Browser im Vordergrund lassen. Keine Sprachsteuerung, automatische Positionserkennung, sicheren Nutzerkonten oder native App. Serverseitige Zustandsübergänge wurden simuliert geprüft; reale Audio- und Zwei-Geräte-Tests sind noch erforderlich.
