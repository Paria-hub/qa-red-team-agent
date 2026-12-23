# QA Red Team Agent

[English](README.md) · [Français](README.fr.md) · [Español](README.es.md) · **Deutsch**

Adversarialer QA-Agent für Spieleprojekte, vollständig in Markdown definiert und modellunabhängig. Er führt die Regression aus, greift neue Features an und liefert ein belegtes Release-Urteil. Vor jeder Kampagne muss ein Mensch zustimmen.

**Status**: v1.2, experimentell · **Abhängigkeiten**: keine · **Lizenz**: MIT

## Warum

Ein KI-Assistent, der gerade Code geschrieben hat, kann ihn schlecht beurteilen: Er testet vor allem den Normalfall, vergisst bestehende Features und meldet manchmal „getestet“, ohne etwas ausgeführt zu haben.

| Problem | Antwort |
|---|---|
| Befangenheit des Autors | Adversariale Haltung, danach Re-Audit durch eine Instanz mit frischem Kontext |
| Stille Regressionen | Versionierte Regressionsmatrix, bei jedem Update erneut geprüft |
| Falsches „getestet“ | Kein PASS ohne Ausführungsnachweis; alles andere gilt als nicht getestet |

## Ablauf

```mermaid
flowchart LR
    A[Änderung fertig] --> B[Impact-Analyse<br/>nur lesend]
    B --> C{Menschliche Zustimmung}
    C -->|NEIN| N[Journal]
    C -->|JA| D[Smoke +<br/>Regression]
    D --> E[Neue Features +<br/>Angriffe]
    E --> F[Re-Audit]
    F --> G{{GO · MIT VORBEHALT · NO-GO}}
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
| **Claude Code** | `CLAUDE.md` | | `.claude/agents/` | „Run QA“ |
| **Gemini CLI** | `GEMINI.md` | | | „Run QA“ |
| **GitHub Copilot** | `.github/copilot-instructions.md` | | | „Run QA“ |
| **Cursor** | `AGENTS.md` | | | „Run QA“ |

Die Methode ist auf Französisch geschrieben. Der Agent antwortet in deiner Sprache.

## Installation

Im Stammverzeichnis dieses Repositorys, unter Windows. Bereits vorhandene Dateien im Projekt werden nicht ersetzt:

```powershell
robocopy . "C:\pfad\zum\projekt" /E /XC /XN /XO /XD .git /XF README*.md CLAUDE.md LICENSE
```

`robocopy` gibt bei erfolgreicher Kopie den Code 1 zurück. Danach:

1. Für Claude Code die Zeile `@AGENTS.md` in die `CLAUDE.md` des Projekts einfügen.
2. Falls `AGENTS.md`, `GEMINI.md` oder `copilot-instructions.md` schon vorhanden waren, den Inhalt von Hand übernehmen.
3. Bei einer Weitergabe des Agenten eine Kopie von `LICENSE` beilegen.

## Bekannte Grenzen

- Die Zustimmung beruht auf Anweisungen, nicht auf einer technischen Sperre. Ein Modell kann davon abweichen.
- Das Re-Audit ist nur unabhängig, wenn das Werkzeug Subagenten unterstützt.
- Mit dieser Version wurde noch keine vollständige Kampagne abgeschlossen.
- Mit Codex CLI 0.166 wurden das Laden von `AGENTS.md` und die Erkennung des Skills geprüft. Die Antigravity-Dateien folgen der Dokumentation, wurden dort aber noch nicht ausgeführt.
- Der Agent ersetzt weder Playtests mit Menschen noch eine Plattformzertifizierung.

## Lizenz

[MIT](LICENSE). Entwickelt von [Paria-hub](https://github.com/Paria-hub), Dead Stump Studio, mit Hilfe von Claude.
