# closer. — Connection Lab

**Version:** 0.3 · Proof of Concept  
**Status:** Interaktiver Produktdemonstrator  
**Anwendung:** [Closer öffnen](https://closer-demo-t65q.onrender.com/?v=3)

## 1. Produktkonzept

Closer untersucht, wie zwei Personen ihre gemeinsame Beziehung wahrnehmen und welche Veränderungen sie sich unabhängig voneinander wünschen.

Die zugrunde liegende Produkthypothese lautet: Unterschiede zwischen individuellen Bedürfnissen und dem gemeinsam erlebten Ist-Zustand sind nicht immer für beide Personen unmittelbar erkennbar. Eine strukturierte, visuelle Gegenüberstellung könnte diese Unterschiede sichtbar machen und eine Grundlage für gemeinsame Aktivitäten schaffen.

Im Gegensatz zu einem statischen Ratgeber verarbeitet der Demonstrator individuelle Eingaben und erzeugt daraus eine dynamische, auf die jeweilige Sitzung bezogene Auswertung.

**Zielgruppe:** Erwachsene Paare, die ihre gemeinsame Nähe, Kommunikation, Intimität oder Abwechslung reflektieren und weiterentwickeln möchten. Die Zielgruppe und ihr tatsächlicher Bedarf sind noch nicht empirisch validiert.

## 2. Funktionsumfang

| Funktion | Beschreibung |
|---|---|
| Unabhängige Eingabe | Beide Personen beantworten dieselben Fragen nacheinander, ohne dass die Oberfläche die bisherigen Einzelantworten anzeigt. |
| Ist-Wunsch-Vergleich | Jede Person bewertet den erlebten und den gewünschten Zustand auf einer fünfstufigen Skala. |
| Bedürfnisprofil | Ein Radar-Diagramm visualisiert die gemittelten Ist- und Wunschwerte. |
| Gemeinsame Veränderungswünsche | Identifikation von Bereichen, in denen beide Personen eine Veränderung in Richtung eines höheren Werts wünschen. |
| Unterschiedliche Perspektiven | Identifikation deutlich voneinander abweichender Einschätzungen. |
| Bestehende Stärken | Identifikation positiv bewerteter Bereiche mit geringem Veränderungswunsch. |
| Handlungsempfehlung | Regelbasierter erster Impuls zum Bereich mit dem größten gemeinsamen positiven Abstand. |
| Beispieldaten | Eine vordefinierte Auswertung ermöglicht die Betrachtung des Produktkonzepts ohne persönliche Eingaben. |

## 3. Ablauf aus Nutzersicht

1. Gemeinsamen Check starten und freiwilliger Teilnahme sowie gemeinsamer Auswertung zustimmen.
2. Person 1 bewertet die sechs Dimensionen.
3. Das Gerät wird an Person 2 übergeben. Die erste Eingabe wird nicht angezeigt.
4. Person 2 beantwortet dieselben Fragen unabhängig.
5. Beide öffnen gemeinsam den Ergebnisbericht.
6. Die Auswertung kann geschlossen und der Anwendungszustand zurückgesetzt werden.

Pro Person sind zwölf Einzelbewertungen vorgesehen. Dimensionen können vollständig ausgelassen werden. Es besteht keine Verpflichtung, persönliche Angaben zu machen.

## 4. Bewertungsdimensionen

| Dimension | Untersuchungsgegenstand |
|---|---|
| Nähe | Wahrgenommene emotionale Verbundenheit |
| Kommunikation | Offenheit im Umgang mit Wünschen und Grenzen |
| Abwechslung | Wahrgenommene Vielfalt gemeinsamer Erfahrungen |
| Initiative | Wahrgenommenes Gleichgewicht bei der Gestaltung gemeinsamer Zeit |
| Gemeinsame Zeit | Verfügbarkeit ungestörter Zeit füreinander |
| Intimität | Zufriedenheit mit gemeinsamer körperlicher Nähe |

Die Dimensionen stellen einen initialen Produktentwurf dar. Sie sind weder ein standardisiertes psychologisches Messinstrument noch ein vollständiges Modell partnerschaftlicher Bedürfnisse.

## 5. Auswertungslogik

Die Verarbeitung erfolgt deterministisch im Browser, ohne Einsatz eines Sprachmodells oder externer KI-Dienste.

Für jede vollständig beantwortete Dimension werden die Ist- und Wunschwerte beider Personen ausgewertet:

- **Gemeinsames Veränderungspotenzial:** Beide individuellen Wunschwerte liegen mindestens einen Skalenpunkt über dem jeweiligen Ist-Wert.
- **Unterschiedliche Perspektiven:** Die Ist- oder Wunschwerte unterscheiden sich zwischen beiden Personen um mindestens zwei Punkte oder die individuellen Änderungsrichtungen sind entgegengesetzt.
- **Bestehende Stärke:** Beide Ist-Werte liegen bei mindestens vier Punkten und der jeweilige Abstand zum Wunschwert beträgt maximal einen Punkt.
- **Priorisierung:** Gemeinsame positive Veränderungswünsche werden nach dem kleineren der beiden individuellen Ist-Wunsch-Abstände sortiert.
- **Fehlende Angaben:** Eine Dimension wird nicht ausgewertet, wenn mindestens eine Person sie ausgelassen hat.

Das Radar-Diagramm verwendet arithmetische Mittelwerte der beiden Ist- bzw. Wunschangaben. Diese Mittelwerte sind keine objektiven Qualitätsindikatoren und können individuelle Unterschiede verdecken. Die Kategorien können sich überschneiden.

Die Schwellenwerte sind heuristische Produktannahmen und nicht wissenschaftlich validiert. Der Ergebnisbericht ist ein Reflexionsangebot, keine Diagnose, Therapieempfehlung oder Bewertung der Beziehungsqualität.

## 6. Architektur und Datenschutz

| Komponente | Implementierung |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Visualisierung | SVG und CSS |
| Auswertungsengine | Clientseitige, regelbasierte Verarbeitung |
| Backend / Datenbank | Nicht vorhanden |
| Benutzerkonten | Nicht vorhanden |
| Hosting | Render Static Site |
| Abhängigkeiten | Keine externen Bibliotheken oder Laufzeit-APIs |

Die Eingaben werden ausschließlich im flüchtigen JavaScript-Anwendungszustand verarbeitet. Es gibt keine Übermittlung der Antworten an eine Backend-API, keine anwendungsseitigen Cookies, keine Analytics und keine persistente Speicherung. Einzelantworten werden beim Erstellen des Berichts aus dem Anwendungszustand entfernt. Beim Zurücksetzen wird auch der Bericht verworfen.

Aggregierte Ergebnisse können Rückschlüsse auf individuelle Angaben ermöglichen. Die getrennte Eingabe auf einem Gerät ist keine technisch abgesicherte Mehrbenutzerumgebung. Hostinganbieter können technisch bedingte Zugriffsprotokolle führen.

## 7. Abgrenzung des Demonstrators

Die aktuelle Version dient der Visualisierung und Prüfung eines möglichen Produktansatzes. Sie enthält noch keine geräteübergreifende Synchronisierung, keine echten Paar-Accounts, keine individuelle Verlaufshistorie und keine umfangreiche personalisierte Erlebnisbibliothek.

Eine mögliche spätere Produktarchitektur würde zwei getrennte Benutzerprofile über eine gemeinsame Paar-Sitzung verbinden. Hierfür wären insbesondere Authentifizierung, rollenbasierter Zugriffsschutz, explizite Freigabe der gemeinsamen Auswertung, Datenminimierung, ein Löschkonzept und eine datenschutzrechtliche Prüfung erforderlich.

## 8. Weiterentwicklung und Validierung

Vor einer Produktiventwicklung sind folgende Hypothesen zu prüfen:

| Hypothese | Möglicher Validierungsansatz |
|---|---|
| Unabhängige Eingaben erleichtern die Reflexion von Bedürfnissen. | Beobachtete Nutzertests mit freiwilligen Testpaaren |
| Die visuelle Auswertung erzeugt einen relevanten Erkenntnisgewinn. | Qualitative Befragung nach der Nutzung |
| Die Ergebnisse motivieren zu gemeinsamen Aktivitäten. | Test konkreter, freiwilliger Folgeimpulse |
| Paare sehen einen Mehrwert gegenüber bestehenden Angeboten. | Wettbewerbsvergleich und Interviews |
| Für das Angebot besteht eine Zahlungsbereitschaft. | Validierung von Preis- und Geschäftsmodellhypothesen |

Ein möglicher nächster Funktionsbaustein ist eine Erlebnisbibliothek, die gemeinsame Interessen und Veränderungswünsche in konkrete, freiwillig auswählbare Aktivitäten übersetzt. Die konkrete inhaltliche und redaktionelle Ausgestaltung bleibt offen.

## 9. Lokaler Start und Deployment

Die Datei `index.html` kann direkt in einem aktuellen Browser geöffnet werden. Für den personalisierten Check ist JavaScript erforderlich; die Beispielansicht ist auch ohne JavaScript sichtbar.

Render-Konfiguration:
- Branch: `main`
- Build Command: `mkdir -p dist && cp index.html dist/index.html`
- Publish Directory: `dist`

**Teststatus:** Der Fragebogenablauf und die Auswertungslogik wurden mit simulierten JavaScript-Interaktionen geprüft. Ein vollständiger End-to-End-Test auf realen Mobilgeräten steht aus.

[Live-Demonstrator öffnen](https://closer-demo-t65q.onrender.com/?v=3)
