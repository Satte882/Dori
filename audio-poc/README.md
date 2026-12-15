# closer. · Beta 04

[Hörprobe](https://closer-audio-lab.onrender.com/) · [App](https://closer-audio-lab.onrender.com/app) · [Studio](https://closer-audio-lab.onrender.com/studio) · [Insights](https://closer-audio-lab.onrender.com/insights)

Mobile Web-App für freiwillige, neutrale Tests mit Erwachsenen. Alle Preise und Käufe sind simuliert. Die statische Demo im Repository-Stamm ist unabhängig.

## Testablauf

1. Auf der Startseite Echo abspielen. A und B lassen sich während der 24 Sekunden wechseln. Die sechs vorproduzierten MP3-Dateien enthalten ein eigens erzeugtes instrumentales Duett ohne Sprecher.
2. Für den Paartest „Zu zweit starten“ wählen, QR-Code erstellen und mit dem zweiten Handy scannen. Alternativ Link teilen oder Code eingeben. Echo und freigegebene Testversionen brauchen kein Konto.
3. Je Gerät Kopfhörer aufsetzen, Audio prüfen, der Teilnahme zustimmen und Bereitschaft bestätigen. Beide können stoppen. Nach einer Pause müssen beide erneut zustimmen. Browser geöffnet und Gerät entsperrt lassen.
4. Nach Abschluss kann jede Person fünf oder sechs Antworten freiwillig übermitteln oder nur lokal kopieren. Pro Rolle und Session ist eine Übermittlung möglich. Bewertungen von 1 bis 5, Wiederholungsabsicht und nur bei einem positiven Testpreis die hypothetische Zahlungsbereitschaft. Nach Abbruch ist stattdessen ein freiwilliger Grund auswählbar. Keine echten Transaktionen.
5. Die bisherigen fünf Sprachszenarien im Katalog verwenden einen getrennten Testkauf mit erfundenem Alias und sechsstelliger Test-PIN. Keine echten Zugangsdaten eingeben.

## Studio und Auswertung

- Studio auf Deutsch. Texte pro Rolle und Sprache DE, EN und PL bearbeiten. Schritte einfügen, verschieben oder entfernen. Die Zeiten gelten für alle Sprachen. Lokale Hörprobe mit Stimme, Tempo, Lautstärke und optionalem Hintergrundklang. Eigene Aufnahmen haben Vorrang. Systemstimmen können Text an Plattformdienste übertragen.
- Ein lokaler Arbeitsentwurf in IndexedDB pro Browser. Vor dem Wechsel exportieren. JSON-Exporte enthalten alle Audiodateien. Nur freigegebene neutrale Inhalte verwenden. Keine Zugangsdaten oder privaten Inhalte in Entwürfe schreiben.
- Testversionen und Insights benötigen den mindestens 24 Zeichen langen, zufälligen Teamschlüssel aus der Render-Umgebungsvariable `CLOSER_STUDIO_KEY`. Nur im Passwortfeld eingeben. Kein Schlüssel in URL, Export oder Git. Wer den Schlüssel besitzt, kann sämtliche Auswertungen sehen und Versionen freigeben. Für Tester ausschließlich den Testlink teilen.
- Im Studio Sprachen auswählen, Teamzugang ausfüllen und unter „Testlink erstellen“ freigeben. Maximal 24 Schritte, je 5–180 Sekunden. Pro Audiodatei bis 1 MB, pro Freigabe 6 MB inkl. Base64. Kompatibilität der Audioformate auf beiden Geräten testen. Fehlende Sprache fällt auf die erste freigegebene zurück. Das Studio prüft vor Freigabe die Dauer geladener Clips.
- Jede Freigabe erzeugt eine eigene Version mit Preis, Modus und Feedbackoption. Über Insights neue Starts sperren oder wieder zulassen. Bestehende Sessions bleiben davon unberührt. Ein Link ist übertragbar und ersetzt keine Identitätsprüfung. Maximal 40 Versionen pro Datenbank.
- „Ich wäre dabei“ zählt Klicks, erhebt keine E-Mail-Adressen und erstellt keine Warteliste. Die Zählung ist manipulierbar. Keine Messung eindeutiger Personen, Paare oder Conversion. Die Anwendung speichert im Feedback nur Summen und Häufigkeiten pro Version. Freiwillige Abbruchmeldungen werden getrennt gezählt. Kleine Gruppen können Rückschlüsse ermöglichen. Hosting-Zugriffsprotokolle sind möglich. Auswertung als JSON sichern.

## Wiederherstellung einzelner Testversionen

Direkt nach der Freigabe und nach den Tests in Insights „Version sichern“ wählen. Diese verschlüsselte JSON-Datei enthält Inhalte, ID und Auswertungsstand der gewählten Version. „Version wiederherstellen“ benötigt denselben Teamschlüssel und funktioniert nur für fehlende Versionen. Anschließend den Link aktivieren. Vorhandene Ergebnisse werden nicht überschrieben. Das Archiv enthält weder Demo-Konten noch andere Testversionen oder den allgemeinen Interessenzähler. Der normale Auswertungsexport und die Entwürfe sind unverschlüsselt und getrennt aufzubewahren.

## Betrieb

Node.js 24, keine externen Pakete. Lokal `node audio-poc/server.cjs` starten. Ohne Teamschlüssel bleiben Freigabe und Auswertung gesperrt. `node --test audio-poc/pilot.test.cjs` nutzt eine eigene temporäre SQLite-Datenbank. Die API-Tests prüfen Zugriff, Rollen, Zwei-Personen-Fortsetzung, Testversionen, Feedback, Preisbindung, wiederholte Bestätigung und einen Prozessneustart mit demselben Dateisystem.

`CLOSER_DB` setzt den SQLite-Pfad, standardmäßig `audio-poc/closer.sqlite`. Einzelinstanz mit einem schreibenden Prozess. Konten (Salt und scrypt-Hash), Testbestellungen, Freigaben, Aufnahmen und Zähler liegen in SQLite. Anmeldetokens und Räume bleiben im RAM, Raumlaufzeit maximal zwei Stunden. Auf dem kostenlosen Render-Dienst gibt es kein dauerhaftes Volume. Bei Instanzwechsel, Ruhezeit oder Deployment können sämtliche Serverdaten verloren gehen. Vor längeren Tests persistenten Speicher und Backup einrichten. Entwürfe und Auswertungen lokal sichern.

Die PWA verwendet einen Network-first-Service-Worker ohne Sessioncache. Serverseitige Schrittsteuerung mit 700-ms-Polling und automatischer Pause bei ausbleibendem Kontakt. Vorab dekodierte Clips orientieren sich an der verbleibenden Schrittzeit. Keine samplegenaue Kopplung, keine garantierte Wiedergabe im Hintergrund. Vor einer öffentlichen Kampagne reale Mobilgeräte, Rechte, Datenschutz, Zugangsschutz und Löschkonzept prüfen. Keine echten Zahlungen und keine Produktivfreigabe.
