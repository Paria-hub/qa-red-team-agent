# Reading the project

[Version française](../fr/ARCHITECTURE.md)

## Where to start

| You want to… | Read |
|---|---|
| Understand the idea | The [README](../../README.md) |
| Know what the project must do | The [specification](SPECIFICATION.md) |
| See the instructions the AI receives | [AGENTS.md](../../AGENTS.md), then the [mandate](../../QA/MANDAT_RED_TEAM.md) (both in French) |
| Read code | [lock.js](../../QA/lock/lock.js), [robot.js](../../QA/robot/robot.js), then [exam.js](../../exam/exam.js) |
| Suggest a change | [CONTRIBUTING.md](../../CONTRIBUTING.md) |

## The four parts

```mermaid
flowchart LR
    E["Entry points<br/>AGENTS.md, CLAUDE.md, GEMINI.md,<br/>.claude, .codex, .agents, .github"] --> M["Method<br/>QA/"]
    H["Lock<br/>QA/lock/"] -->|"blocks tests<br/>without approval"| E
    X["Exam<br/>exam/"] -->|"measures"| M
    I["install.js"] -->|"copies into<br/>your project"| E
    I --> M
```

1. **Entry points**: each AI tool looks for its instructions in a different place. These small files all lead to the same method.
2. **Method** (`QA/`): text, not code. Edit it to change how the agent behaves.
3. **Lock** (`QA/lock/`) and **robot player** (`QA/robot/`): the only two programs installed in a user's project.
4. **Exam** (`exam/`): stays in this repository. `game/` is the trapped game, `key/` the answer key.

## The QA folder

| File | Content | Written by |
|---|---|---|
| `MANDAT_RED_TEAM.md` | The whole method | This project |
| `EQUIPE.md` | Number of agents and roles | This project |
| `BILAN.md` | PRO and EASY reports | This project |
| `SOCLE_PROJET.md` | Expected foundation documents | This project, then the AI |
| `MATRICE_REGRESSION.md` | Features to test again | The AI, in each game |
| `CARTE_PROJET.md` | Project summary, read instead of the documents | The AI, in each game |
| `RELAIS.md` | Handoff note left by each chat after a change | The AI, in each game |
| `MEMOIRE_BUGS.md` | Mistakes that come back | The AI, in each game |
| `JOURNAL_QA.md` | Approvals and verdicts | The AI, in each game |
| `PROGRESSION.md` | Preferences and terms learned | The AI and the user |

## How the lock works

1. When the AI finishes a message, the lock notes whether it was a "QA RED TEAM" request.
2. When the user answers, it reads the answer. "YES" only counts after that request; "Run QA" always counts.
3. Before each command, it checks whether it is a test. Without approval, it refuses and explains what to do.
4. Approval closes after a "no", a commit, 12 hours, or `node QA/lock/lock.js close`.

State is kept outside the project, in `~/.qa-red-team`. Antigravity does not give the lock the AI's last message, so answer "YES + FIX", "YES QA" or "Run QA" there.

**Limits**: it is a guard rail, not a safe. A test hidden inside another script gets through, and so does an unknown test tool. Without Node.js, the lock blocks nothing.

## Main choices

| Choice | Reason |
|---|---|
| One method, several entry points | A rule is fixed in one place |
| Text rather than a program | Anyone can read and change it |
| The lock is a program | An instruction can be forgotten, a program cannot |
| No dependency | Nothing to update, nothing hidden |
| The method is in French | It is its author's language; the agent answers in the user's |
