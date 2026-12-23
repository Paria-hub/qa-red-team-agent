# QA Red Team Agent

**🌍 Read this page in**

| **🇬🇧 English** | [🇫🇷 Français](README.fr.md) | [🇪🇸 Español](README.es.md) | [🇩🇪 Deutsch](README.de.md) |
|:-:|:-:|:-:|:-:|

An adversarial QA agent for game projects, defined entirely in Markdown and model-agnostic. It runs the regression suite, attacks new features and returns an evidence-based release verdict, with human approval before every campaign.

**Status**: v1.3, experimental · **Dependencies**: none · **License**: MIT

## Why

An AI assistant that has just written code is a poor judge of it: it mostly tests the happy path, forgets existing features, and sometimes reports "tested" without running anything.

| Problem | Answer |
|---|---|
| Author bias | Adversarial stance, then a re-audit by an instance with a fresh context |
| Silent regressions | Versioned regression matrix, revisited on every update |
| False "tested" | No PASS without proof of execution; everything else is reported as not tested |

## How it works

```mermaid
flowchart TB
    subgraph P1["1 · Understand"]
        direction LR
        A["Change<br/>finished"] --> B["Read specs,<br/>workflow, diff"] --> C["Write<br/>missing docs"] --> D["Map<br/>the risks"]
    end
    subgraph P2["2 · Attack"]
        direction LR
        S["Smoke<br/>+ build"] --> O["Existing<br/>features"] --> W["New<br/>features"] --> R["Red Team<br/>attacks"] --> Q["Performance,<br/>security,<br/>accessibility"]
    end
    subgraph P3["3 · Judge"]
        direction LR
        U["Re-audit by a<br/>fresh agent"] --> V{{"GO · CONDITIONAL<br/>· NO-GO"}}
    end
    subgraph P4["4 · Report and learn"]
        direction LR
        L["PRO or EASY<br/>report"] --> H["Matrix and log updated<br/>for next time"] --> K["You decide<br/>the commit"]
    end
    subgraph P5["Exam · measures the agent"]
        direction LR
        E["10 hidden bugs<br/>score out of 100"]
    end
    subgraph P6["Planned, not built yet"]
        direction LR
        F1["Specialist<br/>team"] ~~~ F2["Technical<br/>approval lock"] ~~~ F3["Recurring bug<br/>memory"] ~~~ F4["Robot<br/>player"]
    end

    P1 --> G{"Human<br/>approval"}
    G -->|"NO"| N["Logged,<br/>nothing runs"]
    G -->|"YES or YES + FIX"| P2
    P2 --> P3
    P3 <-->|"YES + FIX"| X["Fix the bug<br/>and add its test<br/>then test again,<br/>3 rounds max"]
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
    class F1,F2,F3,F4 later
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

## Exam

How good is the agent, really? `exam/` holds a small survival horror game whose own tests all pass, yet it hides 10 bugs. The agent has to find them from the specification.

```powershell
node exam/exam.js start "C:\temp\qa-exam"
```
```powershell
node exam/exam.js score "C:\temp\qa-exam"
```

`start` copies the game and the agent to a separate folder, without the answer key, and prints the message to send. `score` marks the result:

- **+10** per bug found, **−5** per false alarm; three correct behaviours that look like bugs act as traps;
- severity accuracy, and in `YES + FIX` mode the number of bugs really fixed, checked by hidden proofs.

`node exam/exam.js selfcheck` verifies the exam itself: each bug is real, invisible to the visible tests and repaired only by its own fix. Requires Node.js 20 or later. The key is public in `exam/key/`, so an agent with web access could cheat: a score is only meaningful if it did not look.

## Installation

From the root of this repository, on Windows. Files that already exist in the target project are not replaced:

```powershell
robocopy . "C:\path\to\project" /E /XC /XN /XO /XD .git exam /XF README*.md CLAUDE.md LICENSE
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
├── exam/                                Game with hidden bugs, answer key, grader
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
- **Markdown and configuration only** for the agent: nothing to run or install, reviewable in a pull request, no vendor lock-in.
- **Separate roles**: the instance that tests is not the one that signs off, when the tool supports subagents.

## Techniques and references

Risk-based testing, equivalence partitioning, boundary values, state transitions, pairwise, property-based testing, session-based exploratory testing, fault injection and soak testing.

Vocabulary and criteria draw on ISTQB, ISO/IEC 25010, ISO/IEC/IEEE 29119-3, CWE and the Xbox Accessibility Guidelines. They are references: this project claims no certification.

## Known limits

- The consent gate relies on instructions, not on a technical control. A model can deviate from it.
- The re-audit is only independent when the tool supports subagents. Otherwise the report says so.
- No full campaign has been completed with this version yet, and no exam score has been published.
- Codex CLI 0.166 was checked for loading `AGENTS.md` and detecting the skill. The Antigravity files follow its documentation but have not been run there yet.
- It replaces neither human playtesting nor platform certification.

## License

[MIT](LICENSE). Made by [Paria-hub](https://github.com/Paria-hub), Dead Stump Studio, with help from Claude.
