# QA Red Team Agent

**🌍 Read this page in**

| **🇬🇧 English** | [🇫🇷 Français](docs/fr/README.md) | [🇪🇸 Español](docs/es/README.md) | [🇩🇪 Deutsch](docs/de/README.md) |
|:-:|:-:|:-:|:-:|

An adversarial QA agent for game projects, written in plain Markdown, with a small consent lock and a robot player in JavaScript, and model-agnostic. It runs the regression suite, attacks new features and returns an evidence-based release verdict, with human approval before every campaign.

**Status**: PRE ALPHA TEST · **Dependencies**: none · **License**: MIT

## Why

An AI assistant that has just written code is a poor judge of it: it mostly tests the happy path, forgets existing features, and sometimes reports "tested" without running anything.

| Problem | Answer |
|---|---|
| Author bias | Adversarial stance, then a re-audit by an instance with a fresh context |
| Silent regressions | Versioned regression matrix, revisited on every update |
| False "tested" | No PASS without proof of execution; everything else is reported as not tested |

## Installation

Requires Node.js 20 or later. From the root of this repository:

```powershell
node install.js "C:\path\to\project"
```

Files that already exist in your project are never replaced: the installer lists them so you can merge them by hand. Then:

- **Claude Code**: if you already had a `CLAUDE.md`, add the line `@AGENTS.md` to it.
- **Codex**: open the project at its root, then review and trust the hooks (`/hooks`), otherwise the lock stays off.
- **Antigravity**: trust the folder, otherwise the lock stays off.

If you redistribute the agent, keep a copy of `LICENSE`. On its first run, the agent fills in the project map and the matrix.

Then finish a change and write this in the chat:

```text
Run QA
```

## How it works

```mermaid
flowchart TB
    subgraph P1["1 · Understand"]
        direction LR
        A["Change<br/>finished"] --> B["Read specs,<br/>workflow, diff"] --> C["Write<br/>missing docs"] --> D["Map<br/>the risks"]
    end
    subgraph P2["2 · Attack · 1 to 6 agents, you choose"]
        direction LR
        S["Smoke<br/>+ build"] --> O["Existing<br/>features"] --> W["New<br/>features"] --> R["Red Team attacks<br/>+ robot player"] --> Q["Performance,<br/>security,<br/>accessibility"]
    end
    subgraph P3["3 · Judge"]
        direction LR
        U["Re-audit by a<br/>fresh agent"] --> V{{"GO · CONDITIONAL<br/>· NO-GO"}}
    end
    subgraph P4["4 · Report and learn"]
        direction LR
        L["PRO or EASY<br/>report"] --> H["Matrix, log and<br/>bug memory updated"] --> K["You decide<br/>the commit"]
    end
    subgraph P5["Exam · measures the agent"]
        direction LR
        E["10 hidden bugs<br/>score out of 100"]
    end
    subgraph P6["Planned, not built yet"]
        direction LR
        F4["Robot player<br/>for Unity"]
    end

    P1 --> G{"Human approval<br/>🔒 tests locked"}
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
    class F4 later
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

## Choose how many agents work

More agents bring more points of view and use more tokens. You decide, and the agent never goes over your number.

| Choice | Agents | Best for | How it works |
|---|:-:|---|---|
| **ECO** | 1 | Small updates, tight budget | One agent does everything; the re-audit is not independent |
| **DUO** (default) | 2 | Most updates | A tester, then a judge who has not seen the work being done |
| **TEAM** | 3 to 6 | Before a demo or a release | Specialists for specs, data, gameplay, performance and the beginner's view, then the judge |

Nobody rereads everything. The chat that made the change already knows it and leaves an 8-line note for the others; each agent gets a brief of 40 lines at most. Change at any time with "eco mode" or "4 agents". Rules: [QA/EQUIPE.md](QA/EQUIPE.md).

## Built to save tokens

Send "Run QA" in the chat where you made the change. The agent starts from that conversation: it already knows the goal, your decisions and the files involved.

| It needs | It uses |
|---|---|
| To understand the change | The current conversation, then an 8-line note if another chat made it |
| The method | One self-contained prompt of about 6,000 characters |
| A detail of the project | A keyword search and the matching passage, not the whole file |
| To brief another agent | 40 lines at most |

It still opens the code it attacks and runs the tests: what goes away is rereading, not proof. A test in this repository fails if the loaded files grow past their limit.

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
| **Claude Code** | `CLAUDE.md` | `.claude/skills/` | `.claude/agents/` | `/qa-red-team` |
| **Gemini CLI** | `GEMINI.md` | | | "Run QA" |
| **GitHub Copilot** | `.github/copilot-instructions.md` | | | "Run QA" |
| **Cursor** | `AGENTS.md` | | | "Run QA" |

The method itself is written in French. The agent answers in your language.

## Robot player

Tests check what someone thought of. The robot plays instead: hundreds of games with the real keys, as four kinds of players (rushed, lost, clumsy, curious). When something breaks, it keeps the shortest path and a code to replay it.

```text
❌ A power cut while saving destroys the previous save
   Clumsy player, 2 keys: F5 → Power cut
```

*(translated: the robot writes in French)*

On the exam game it finds 8 of the 10 bugs in a few seconds, and reports nothing on the repaired version. Each game needs a small adapter that says which keys exist and which rules must hold. The one for Unity is designed, not built yet. [How to connect a game](QA/robot/README.md) (in French).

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

## Architecture

```text
.
├── README.md             This page
├── AGENTS.md             Entry point shared by the AI tools
├── CLAUDE.md, GEMINI.md  Entry points that import AGENTS.md
├── install.js            Copies the agent into your project
├── QA/                   The method: this is the agent
│   ├── lock/             The consent lock
│   └── robot/            The robot player
├── exam/                 Game with hidden bugs, answer key, grader
├── docs/                 Specification, architecture, translations
├── tests/                Checks for the lock and the installer
└── .claude/ .codex/ .agents/ .github/   One adapter per tool
```

### Design choices

- **Single source**: adapters point to the mandate instead of copying it. The method changes in one place.
- **State lives in the repository**: the matrix and log are versioned with the code, so another AI can pick up the next campaign.
- **Markdown and configuration only** for the agent: nothing to run or install, reviewable in a pull request, no vendor lock-in.
- **Separate roles**: the instance that tests is not the one that signs off, when the tool supports subagents.

## Project documents

| Document | What it answers |
|---|---|
| [Specification](docs/en/SPECIFICATION.md) | What must the project do, and what is really built? |
| [Architecture](docs/en/ARCHITECTURE.md) | Where do I start reading, and how do the parts fit? |
| [Contributing](CONTRIBUTING.md) | How do I suggest a change? |
| [Changelog](CHANGELOG.md) | What changed in each version? |

## Techniques and references

Risk-based testing, equivalence partitioning, boundary values, state transitions, pairwise, property-based testing, session-based exploratory testing, fault injection and soak testing.

Vocabulary and criteria draw on ISTQB, ISO/IEC 25010, ISO/IEC/IEEE 29119-3, CWE and the Xbox Accessibility Guidelines. They are references: this project claims no certification.

## Known limits

- The lock blocks known test commands, but it is a guard rail, not a safe: a test hidden inside another script gets through. [How it works](docs/en/ARCHITECTURE.md#how-the-lock-works).
- The lock is tested with simulated events for the three tools, not yet inside each of them.
- The re-audit is only independent when the tool supports subagents. Otherwise the report says so.
- No full campaign has been completed with this version yet, and no exam score has been published.
- Codex CLI 0.166 was checked for loading `AGENTS.md` and detecting the skill. The Antigravity files follow its documentation but have not been run there yet.
- It replaces neither human playtesting nor platform certification.

## License

[MIT](LICENSE). Made by [Paria-hub](https://github.com/Paria-hub), Dead Stump Studio, with help from Claude.
