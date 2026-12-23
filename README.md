# QA Red Team Agent

**English** · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md)

An adversarial QA agent for game projects, defined entirely in Markdown and model-agnostic. It runs the regression suite, attacks new features and returns an evidence-based release verdict, with human approval before every campaign.

**Status**: v1.2, experimental · **Dependencies**: none · **License**: MIT

## Why

An AI assistant that has just written code is a poor judge of it: it mostly tests the happy path, forgets existing features, and sometimes reports "tested" without running anything.

| Problem | Answer |
|---|---|
| Author bias | Adversarial stance, then a re-audit by an instance with a fresh context |
| Silent regressions | Versioned regression matrix, revisited on every update |
| False "tested" | No PASS without proof of execution; everything else is reported as not tested |

## How it works

```mermaid
flowchart LR
    A[Change finished] --> B[Impact analysis<br/>read-only]
    B --> C{Human approval}
    C -->|NO| N[Log]
    C -->|YES| D[Smoke +<br/>regression]
    D --> E[New features +<br/>attacks]
    E --> F[Re-audit]
    F --> G{{GO · CONDITIONAL · NO-GO}}
```

1. **Test basis**: finds and reads the specs, workflows, conventions and diff by itself.
2. **Foundations**: writes missing documents (workflow, conventions, risk areas, component catalogue) and marks each statement as decided, observed or proposed.
3. **Consent gate**: presents the scope and waits for an explicit answer.
4. **Campaign**: smoke, regression, new features, attacks, then performance, build, accessibility and security.
5. **Re-audit**: replays every blocking or major defect and challenges every critical pass.
6. **Verdict**: updates the report, matrix and log in the repository.

### Permission levels

| Answer | Tests and report | Code changes | Commit |
|---|---|---|---|
| `YES` | Yes | No | No |
| `YES + FIX` | Yes | Confirmed bugs, within scope | No |
| `NO` | No, the refusal is logged | No | No |

Committing is always a separate human decision. With nobody there to answer (CI, scheduled job), the answer is `NO`.

### Release rules

| Verdict | Condition |
|---|---|
| 🟢 **GO** | Every P0 passes, no open S1 or S2, re-audit done, affected features tested |
| 🟠 **Conditional GO** | Every affected P0 passes, no open S1 or S2; remaining S3s or untested items are all listed |
| 🔴 **NO-GO** | An open S1 or S2, an affected P0 failed, blocked or untested, or old data unreadable |

Severity runs from S1 (blocker) to S4 (cosmetic). Exact definitions are in the [mandate](QA/MANDAT_RED_TEAM.md).

## Two report styles

| Style | For | What you get |
|---|---|---|
| **PRO** | Developers | Verdict, defects with cause and location, measurements, risks |
| **EASY** | People who do not code yet | The same verdict in plain words, a few new terms each time, and one line of the pro report decoded piece by piece |

EASY has five levels that lead gradually to reading the PRO report. The agent suggests the next level but never moves up on its own. Both styles report the same severity and the same gaps. Rules are in [QA/BILAN.md](QA/BILAN.md).

## Supported tools

| Tool | Instructions | Skill | Subagent | Start with |
|---|---|---|---|---|
| **Codex** | `AGENTS.md` | `.agents/skills/` | `.codex/agents/` | `$qa-red-team` (`@` in the app) |
| **Google Antigravity** | `AGENTS.md`, `GEMINI.md` | `.agents/skills/` | `.agents/agents/` | `/qa-red-team` |
| **Claude Code** | `CLAUDE.md` | | `.claude/agents/` | "Run QA" |
| **Gemini CLI** | `GEMINI.md` | | | "Run QA" |
| **GitHub Copilot** | `.github/copilot-instructions.md` | | | "Run QA" |
| **Cursor** | `AGENTS.md` | | | "Run QA" |

The method itself is written in French. The agent answers in your language.

## Installation

From the root of this repository, on Windows. Files that already exist in the target project are not replaced:

```powershell
robocopy . "C:\path\to\project" /E /XC /XN /XO /XD .git /XF README*.md CLAUDE.md LICENSE
```

`robocopy` returns exit code 1 when the copy succeeds. Then:

1. For Claude Code, add the line `@AGENTS.md` to the project's `CLAUDE.md`.
2. If the project already had an `AGENTS.md`, `GEMINI.md` or `copilot-instructions.md`, merge the content by hand.
3. Keep a copy of `LICENSE` if you redistribute the agent.

On its first run, the agent fills in the matrix and the foundation status from your project.

## Architecture

```text
.
├── AGENTS.md                            Shared entry point: trigger and consent gate
├── CLAUDE.md, GEMINI.md                 Adapters that import AGENTS.md
├── .github/copilot-instructions.md      GitHub Copilot adapter
├── .agents/skills/qa-red-team/SKILL.md  Skill for Codex and Antigravity
├── .agents/agents/qa-red-team.md        Antigravity subagent
├── .codex/agents/qa-red-team.toml       Codex subagent
├── .claude/agents/qa-red-team.md        Claude Code subagent
└── QA/
    ├── MANDAT_RED_TEAM.md               Single source for the method
    ├── SOCLE_PROJET.md                  Expected documents and how to create them
    ├── MATRICE_REGRESSION.md            Features, criteria, coverage, verdicts
    ├── JOURNAL_QA.md                    Approvals and verdicts
    ├── BILAN.md                         PRO and EASY report rules
    ├── PROGRESSION.md                   Chosen style, level, terms learned
    └── rapports/                        One report per campaign
```

### Design choices

- **Single source**: adapters point to the mandate instead of copying it. The method changes in one place.
- **State lives in the repository**: the matrix and log are versioned with the code, so another AI can pick up the next campaign.
- **Markdown and configuration only**: nothing to run or install, reviewable in a pull request, no vendor lock-in.
- **Separate roles**: the instance that tests is not the one that signs off, when the tool supports subagents.

## Techniques and references

Risk-based testing, equivalence partitioning, boundary values, state transitions, pairwise, property-based testing, session-based exploratory testing, fault injection and soak testing.

Vocabulary and criteria draw on ISTQB, ISO/IEC 25010, ISO/IEC/IEEE 29119-3, CWE and the Xbox Accessibility Guidelines. They are references: this project claims no certification.

## Known limits

- The consent gate relies on instructions, not on a technical control. A model can deviate from it.
- The re-audit is only independent when the tool supports subagents. Otherwise the report says so.
- No full campaign has been completed with this version yet.
- Codex CLI 0.166 was checked for loading `AGENTS.md` and detecting the skill. The Antigravity files follow its documentation but have not been run there yet.
- It replaces neither human playtesting nor platform certification.

## License

[MIT](LICENSE). Made by [Paria-hub](https://github.com/Paria-hub), Dead Stump Studio, with help from Claude.
