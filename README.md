# closer. — Sexual Preferences

**Version:** 0.4 · Proof of Concept  
**Anwendung:** https://closer-demo-t65q.onrender.com/?v=4

## Produktumfang

Clientseitiger Demonstrator zur Erfassung und Gegenüberstellung sexueller Präferenzen erwachsener Paare. Die Anwendung beschränkt sich auf konkrete sexuelle Praktiken; allgemeine Beziehungsqualität ist nicht Gegenstand der Auswertung.

## Datenerhebung

Zehn Kategorien: Oralsex, Vaginalsex, Analsex, manuelle Stimulation, gemeinsame Masturbation, wechselnde Sexstellungen, Sexspielzeug, sexuelle Rollenspiele, Dominanz und Unterwerfung, Sex mit Augenbinde.

Zwei Personen erfassen unabhängig voneinander auf demselben Gerät pro Kategorie die aktuelle und gewünschte Häufigkeit auf einer Skala von 1 (nie) bis 5 (sehr häufig). Einzelne Kategorien sind optional.

## Auswertungslogik

- Match: Beide Wunschwerte liegen bei mindestens 3.
- Gemeinsamer Wunsch nach höherer Häufigkeit: Beide individuellen Wunschwerte überschreiten den jeweiligen Ist-Wert um mindestens einen Skalenpunkt.
- Gemeinsamer Wunsch nach niedrigerer Häufigkeit: Beide individuellen Wunschwerte unterschreiten den jeweiligen Ist-Wert um mindestens einen Skalenpunkt.
- Unterschiedliche Präferenzen: Differenz der Wunschwerte von mindestens zwei Punkten oder entgegengesetzte Änderungsrichtung.
- Priorisierung positiver Matches anhand des kleineren individuellen Ist-Wunsch-Abstands.
- Visualisierung der arithmetischen Mittelwerte mittels Radar-Diagramm und paarweiser Balken.

Die Regeln sind heuristisch und nicht wissenschaftlich validiert. Ein Match bezeichnet ausschließlich eine Übereinstimmung innerhalb der gewählten Bewertungsskala. Rollen, individuelle Grenzen und konkrete Zustimmung werden dadurch nicht bestimmt. Es werden keine sexuellen Handlungsanleitungen generiert.

## Architektur und Datenschutz

HTML5, CSS3, Vanilla JavaScript, SVG. Deterministische lokale Auswertung ohne LLM, Backend, Datenbank oder persistente Speicherung. Eingabe und Auswertung sind freiwillig; aggregierte Ergebnisse können Rückschlüsse auf Einzelantworten ermöglichen. Die getrennte Eingabe auf einem Gerät ersetzt keine sichere Mehrbenutzerumgebung. Hosting-Zugriffsprotokolle sind möglich.

## Deployment

Render Static Site, Branch main, Build Command: `mkdir -p dist && cp index.html dist/index.html`, Publish Directory: `dist`.

Eine statische Beispielauswertung ist ohne JavaScript sichtbar. Der persönliche Check benötigt JavaScript. Der vollständige Eingabeablauf und ausgewählte Auswertungsregeln wurden durch simulierte Interaktionen geprüft; ein realer Mobilgeräte-End-to-End-Test steht aus.
