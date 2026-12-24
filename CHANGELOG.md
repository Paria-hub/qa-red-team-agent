# Changelog

**PRE ALPHA TEST**: no version numbers yet. Changes are listed by date, newest first.

## 2026-12-24

- Robot player (`QA/robot/`): plays with real inputs, four kinds of players, shortest path to each problem, replay codes. Works on the exam game; the Unity adapter is only designed.
- Exam: the old save bug is now visible in the game (the lantern cannot be switched on) and is rated S2.

Lessons from a first real campaign on a Unity game:

- Prove player actions with the real input, not only with a function call.
- After a fix, look for the same bug everywhere else.
- Write evidence as you go, so that an interrupted campaign can resume.
- Nine recurring mistakes added to the attack list.
- Same loss for the player, same severity.
- A test changed after a failure is always explained in the report.
- The judge replays blocking and major bugs on the latest version; reading is not enough.

## 2026-12-23

- One short, self-contained prompt that starts from the conversation, with a size limit checked by a test.
- Handoff notes between chats (`QA/RELAIS.md`) and a project map (`QA/CARTE_PROJET.md`), so that nothing is read twice.
- Choose how many agents work, from 1 to 6, with specialist roles (`QA/EQUIPE.md`).
- Consent lock for Claude Code, Codex and Antigravity (`QA/lock/`).
- Memory of recurring mistakes (`QA/MEMOIRE_BUGS.md`).
- Installer that never replaces a file (`install.js`).
- Specification, architecture, contributing guide and automatic checks.
- Exam with 10 hidden bugs and automatic scoring.
- Native Codex and Antigravity support.
- PRO and EASY reports, with five learning levels.
- English, French, Spanish and German pages. MIT license.
- First public files: mandate, foundation documents, regression matrix and log.
