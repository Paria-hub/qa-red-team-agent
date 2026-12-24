# Specification

[Version française](../fr/CAHIER_DES_CHARGES.md)

## The need

Someone building a game with an AI cannot always tell whether an update broke something. The AI that wrote the code is badly placed to say. This project gives them a test team that asks for approval, proves what it claims and explains itself clearly.

**For**: solo creators and small teams, whether they code or not.

**Out of scope**: replacing human players, certifying a game for a console, replacing the project's own tests, attacking outside services.

## Requirements

**Priority**: M = must, S = should. **Status**: ✅ built and tested · 📝 written in the instructions, depends on the AI · ⏳ planned.

| ID | Requirement | Priority | Where | Status |
|---|---|:-:|---|:-:|
| **ACC-01** | No test runs without the user's yes for this update | M | `AGENTS.md`, mandate §2 | 📝 |
| **ACC-02** | A lock blocks known test commands until approval is given | M | `QA/lock/lock.js` | ✅ |
| **ACC-03** | A yes to another question, or in another conversation, does not open the lock | M | `tests/lock.test.js` | ✅ |
| **ACC-04** | No commit without a separate decision by the user | M | Mandate §2 | 📝 |
| **LIR-01** | The agent finds and reads specs, workflow, conventions and changes by itself | M | Mandate §3 | 📝 |
| **LIR-02** | It writes the foundation documents that are missing | M | `QA/SOCLE_PROJET.md` | 📝 |
| **LIR-03** | A chat does not reread what it already knows; other chats read its handoff note | M | `QA/RELAIS.md`, `QA/CARTE_PROJET.md` | 📝 |
| **TST-01** | It tests existing and new features on every update | M | Mandate §5, matrix | 📝 |
| **TST-02** | It always re-audits its own work | M | Mandate §5, phase F | 📝 |
| **TST-03** | A PASS has proof of execution | M | Mandate §6 | 📝 |
| **TST-04** | It looks first for mistakes already seen in the project | S | `QA/MEMOIRE_BUGS.md` | 📝 |
| **TST-05** | A player action is proven with the real input, not only with a function call | M | Skill, mandate §5 | 📝 |
| **TST-06** | After a fix, the same bug is looked for everywhere else | M | Skill, mandate §6 | 📝 |
| **TST-07** | An interrupted campaign keeps its evidence and can resume | M | Skill, mandate §5 | 📝 |
| **TST-08** | Two bugs that cost the player the same thing have the same severity | M | Skill, mandate §6 | 📝 |
| **TST-09** | A test changed after a failure is explained in the report | M | Skill, mandate §4 | 📝 |
| **TST-10** | The judge replays every S1 and S2, on the latest version | M | Skill, mandate §5 | 📝 |
| **EQU-01** | The user chooses how many agents work, from 1 to 6 | M | `QA/EQUIPE.md` | 📝 |
| **BIL-01** | The user chooses a PRO or EASY report, with the same truth | M | `QA/BILAN.md` | 📝 |
| **BIL-02** | The EASY report gradually teaches how to read a PRO report | S | `QA/PROGRESSION.md` | 📝 |
| **IA-01** | One method serves every AI tool | M | `QA/`, adapters | ✅ |
| **IA-02** | Installing never replaces an existing file | M | `install.js` | ✅ |
| **MES-01** | An exam measures the agent on known bugs | M | `exam/` | ✅ |
| **ROB-01** | A robot plays alone with the real inputs and gives the path to each problem | S | `QA/robot/` | ✅ |
| **ROB-02** | The robot reports nothing on a healthy version of the exam game | M | `tests/robot.test.js` | ✅ |
| **ROB-03** | The robot plays a Unity game | S | `QA/robot/README.md` | ⏳ |

## How we know it works

- `node --test tests/` checks the lock, the installer, the size of the instructions and the robot.
- `node exam/exam.js selfcheck` checks that the exam is fair.
- An AI's exam score measures the 📝 requirements. No score has been published yet.

## Constraints

- Free, with no dependency to install. The lock, the installer and the exam need Node.js 20 or later.
- The method stays readable by someone who does not code.
- The project itself sends no data anywhere.
