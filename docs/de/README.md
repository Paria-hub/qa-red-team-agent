# QA Red Team Agent

**🌍 Diese Seite lesen auf**

| [🇬🇧 English](../../README.md) | [🇫🇷 Français](../fr/README.md) | [🇪🇸 Español](../es/README.md) | **🇩🇪 Deutsch** |
|:-:|:-:|:-:|:-:|

Adversarialer QA-Agent für Spieleprojekte, in Markdown geschrieben, mit einer kleinen Sperre und einem Roboter-Spieler in JavaScript, und modellunabhängig. Er führt die Regression aus, greift neue Features an und liefert ein belegtes Release-Urteil. Vor jeder Kampagne muss ein Mensch zustimmen.

**Status**: PRE ALPHA TEST · **Abhängigkeiten**: keine · **Lizenz**: MIT

## Warum

Ein KI-Assistent, der gerade Code geschrieben hat, kann ihn schlecht beurteilen: Er testet vor allem den Normalfall, vergisst bestehende Features und meldet manchmal „getestet“, ohne etwas ausgeführt zu haben.

| Problem | Antwort |
|---|---|
| Befangenheit des Autors | Adversariale Haltung, danach Re-Audit durch eine Instanz mit frischem Kontext |
| Stille Regressionen | Versionierte Regressionsmatrix, bei jedem Update erneut geprüft |
| Falsches „getestet“ | Kein PASS ohne Ausführungsnachweis; alles andere gilt als nicht getestet |

## Installation

Benötigt Node.js 20 oder neuer. Im Stammverzeichnis dieses Repositorys:

```powershell
node install.js "C:\pfad\zum\projekt"
```

Vorhandene Dateien werden nie ersetzt: Das Installationsprogramm listet sie auf, damit du sie von Hand zusammenführst. Danach:

- **Claude Code**: Falls es schon eine `CLAUDE.md` gab, dort die Zeile `@AGENTS.md` ergänzen.
- **Codex**: Projekt im Stammverzeichnis öffnen und die Hooks freigeben (`/hooks`), sonst bleibt die Sperre aus.
- **Antigravity**: Dem Ordner vertrauen, sonst bleibt die Sperre aus.

Bei einer Weitergabe des Agenten eine Kopie von `LICENSE` beilegen.

Danach eine Änderung abschließen und im Chat schreiben:

```text
Run QA
```

## Ablauf

```mermaid
flowchart TB
    subgraph P1["1 · Verstehen"]
        direction LR
        A["Änderung<br/>fertig"] --> B["Specs, Workflow,<br/>Diff lesen"] --> C["Fehlende Doku<br/>schreiben"] --> D["Risiken<br/>erfassen"]
    end
    subgraph P2["2 · Angreifen · 1 bis 6 Agenten, du wählst"]
        direction LR
        S["Smoke<br/>+ Build"] --> O["Bestehende<br/>Features"] --> W["Neue<br/>Features"] --> R["Red-Team-Angriffe<br/>+ Roboter-Spieler"] --> Q["Performance,<br/>Sicherheit,<br/>Barrierefreiheit"]
    end
    subgraph P3["3 · Urteilen"]
        direction LR
        U["Re-Audit durch<br/>frischen Agenten"] --> V{{"GO · VORBEHALT<br/>· NO-GO"}}
    end
    subgraph P4["4 · Erklären und lernen"]
        direction LR
        L["Bericht PRO<br/>oder EINFACH"] --> H["Matrix, Journal und<br/>Bug-Gedächtnis aktuell"] --> K["Du entscheidest<br/>über den Commit"]
    end
    subgraph P5["Prüfung · misst den Agenten"]
        direction LR
        E["10 versteckte Bugs<br/>Note von 100"]
    end
    subgraph P6["Geplant, noch nicht gebaut"]
        direction LR
        F4["Roboter-Spieler<br/>für Unity"]
    end

    P1 --> G{"Menschliche Zustimmung<br/>🔒 Tests gesperrt"}
    G -->|"NEIN"| N["Notiert, nichts<br/>wird gestartet"]
    G -->|"JA oder JA + FIX"| P2
    P2 --> P3
    P3 <-->|"JA + FIX"| X["Bug beheben,<br/>Test ergänzen<br/>dann erneut testen,<br/>max. 3 Runden"]
    P3 --> P4
    P4 ~~~ P5
    P5 ~~~ P6

    classDef read fill:#1f6feb,stroke:#1f6feb,color:#ffffff
    classDef human fill:#9e6a03,stroke:#9e6a03,color:#ffffff
    classDef attack fill:#b62324,stroke:#b62324,color:#ffffff
    classDef judge fill:#8250df,stroke:#8250df,color:#ffffff
    classDef report fill:#1a7f37,stroke:#1a7f37,color:#ffffff
    classDef later fill:#57606a,stroke:#8c959f,color:#ffffff,stroke-dasharray:5 5
    class A,B,C,D read
    class G,K human
    class S,O,W,R,Q,X attack
    class U,V,E judge
    class L,H,N report
    class F4 later
```

1. **Testbasis**: sucht und liest Spezifikationen, Workflows, Konventionen und den Diff.
2. **Grundlagen**: schreibt fehlende Dokumente und kennzeichnet jede Aussage als entschieden, beobachtet oder vorgeschlagen.
3. **Zustimmung**: zeigt den Umfang und wartet auf eine ausdrückliche Antwort.
4. **Kampagne**: Smoke, Regression, neue Features, Angriffe, Performance, Build, Barrierefreiheit und Sicherheit.
5. **Re-Audit**: spielt schwere Fehler erneut durch und stellt jeden kritischen Erfolg infrage.
6. **Urteil**: aktualisiert Bericht, Matrix und Journal im Repository.

| Antwort | Tests und Bericht | Codeänderungen | Commit |
|---|---|---|---|
| `JA` | Ja | Nein | Nein |
| `JA + FIX` | Ja | Bestätigte Fehler im Umfang | Nein |
| `NEIN` | Nein, Ablehnung wird notiert | Nein | Nein |

| Urteil | Bedingung |
|---|---|
| 🟢 **GO** | Alle P0 bestanden, kein S1 oder S2 offen, Re-Audit erledigt, betroffene Features getestet |
| 🟠 **GO mit Vorbehalt** | Alle betroffenen P0 bestanden, kein S1 oder S2 offen; S3 oder ungetestete Punkte bleiben und sind aufgeführt |
| 🔴 **NO-GO** | Ein S1 oder S2 offen, ein betroffener P0 fehlgeschlagen, blockiert oder ungetestet, oder alte Daten unlesbar |

## Anzahl der Agenten wählen

Mehr Agenten bringen mehr Blickwinkel und verbrauchen mehr Tokens. Du entscheidest, und deine Zahl wird nie überschritten.

| Wahl | Agenten | Geeignet für | Ablauf |
|---|:-:|---|---|
| **ÖKO** | 1 | Kleine Updates, knappes Budget | Ein Agent macht alles; das Re-Audit ist nicht unabhängig |
| **DUO** (Standard) | 2 | Die meisten Updates | Ein Tester, danach ein Richter, der die Arbeit nicht gesehen hat |
| **TEAM** | 3 bis 6 | Vor einer Demo oder Veröffentlichung | Spezialisten, danach der Richter |

Niemand liest alles erneut. Der Chat, der die Änderung gemacht hat, kennt sie schon und hinterlässt den anderen eine Notiz mit 8 Zeilen; jeder Agent bekommt eine Kurzanweisung mit höchstens 40 Zeilen.

## Token-sparend gebaut

Schreibe „Run QA“ in den Chat, in dem die Änderung entstanden ist. Der Agent geht von diesem Gespräch aus und nutzt einen einzigen Prompt mit rund 6.000 Zeichen. Für alles andere sucht er nach Stichwörtern und liest nur die passende Stelle. Den angegriffenen Code öffnet er weiterhin und führt die Tests aus.

## Zwei Berichtsstile

| Stil | Für | Inhalt |
|---|---|---|
| **PRO** | Entwickler | Urteil, Fehler mit Ursache und Fundstelle, Messwerte, Risiken |
| **EINFACH** | Menschen, die noch nicht programmieren | Dasselbe Urteil in einfachen Worten, jedes Mal ein paar neue Begriffe und eine Zeile des Pro-Berichts, Stück für Stück erklärt |

EINFACH führt in fünf Stufen nach und nach zum Lesen des PRO-Berichts. Beide Stile nennen denselben Schweregrad und dieselben Lücken.

## Werkzeuge

| Werkzeug | Anweisungen | Skill | Subagent | Start |
|---|---|---|---|---|
| **Codex** | `AGENTS.md` | `.agents/skills/` | `.codex/agents/` | `$qa-red-team` (`@` in der App) |
| **Google Antigravity** | `AGENTS.md`, `GEMINI.md` | `.agents/skills/` | `.agents/agents/` | `/qa-red-team` |
| **Claude Code** | `CLAUDE.md` | `.claude/skills/` | `.claude/agents/` | `/qa-red-team` |
| **Gemini CLI** | `GEMINI.md` | | | „Run QA“ |
| **GitHub Copilot** | `.github/copilot-instructions.md` | | | „Run QA“ |
| **Cursor** | `AGENTS.md` | | | „Run QA“ |

Die Methode ist auf Französisch geschrieben. Der Agent antwortet in deiner Sprache.

## Roboter-Spieler

Der Roboter spielt Hunderte Partien mit den echten Tasten, wie vier Arten von Spielern: eilig, verirrt, ungeschickt und neugierig. Geht etwas kaputt, behält er den kürzesten Weg und einen Code zum Wiederholen.

Im Prüfungsspiel findet er 8 der 10 Bugs in wenigen Sekunden und meldet in der reparierten Version nichts. Jedes Spiel braucht einen kleinen Adapter. Der für Unity ist entworfen, aber noch nicht gebaut.

## Prüfung

`exam/` enthält ein kleines Survival-Horror-Spiel, dessen Tests alle bestehen, das aber 10 Bugs versteckt. Der Agent muss sie anhand der Spezifikation finden.

```powershell
node exam/exam.js start "C:\temp\qa-exam"
```
```powershell
node exam/exam.js score "C:\temp\qa-exam"
```

`start` legt eine Kopie ohne Lösungen an und zeigt die Nachricht zum Absenden. `score` berechnet die Note: **+10** pro gefundenem Bug, **−5** pro Fehlalarm, mit drei Fallen. Benötigt Node.js 20 oder neuer. Die Lösungen liegen offen in `exam/key/`: Die Note zählt nur, wenn der Agent nicht nachgesehen hat.

## Bekannte Grenzen

- Die Sperre stoppt bekannte Testbefehle, ist aber eine Leitplanke, kein Tresor.
- Die Sperre wurde mit simulierten Ereignissen für die drei Werkzeuge getestet, noch nicht in jedem davon.
- Das Re-Audit ist nur unabhängig, wenn das Werkzeug Subagenten unterstützt.
- Mit dieser Version wurde noch keine vollständige Kampagne abgeschlossen und keine Prüfungsnote veröffentlicht.
- Mit Codex CLI 0.166 wurden das Laden von `AGENTS.md` und die Erkennung des Skills geprüft. Die Antigravity-Dateien folgen der Dokumentation, wurden dort aber noch nicht ausgeführt.
- Der Agent ersetzt weder Playtests mit Menschen noch eine Plattformzertifizierung.

## Lizenz

[MIT](../../LICENSE). Entwickelt von [Paria-hub](https://github.com/Paria-hub), Dead Stump Studio, mit Hilfe von Claude.
