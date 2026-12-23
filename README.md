# 🔴 QA Red Team Agent

> Casser le jeu avant les joueurs. À chaque mise à jour, avec ton accord.

Un agent de test pour jeux vidéo, écrit en Markdown et lisible par Claude Code, Codex, Cursor, Gemini CLI et GitHub Copilot. Par **Dead Stump Studio**.

```mermaid
flowchart LR
    A[Mise à jour finie] --> B[L'IA lit specs,<br/>workflow et diff]
    B --> S[Elle écrit la doc<br/>qui manque]
    S --> C{Je peux tester ?}
    C -->|NON| N[Noté au journal]
    C -->|OUI| D[Anciennes +<br/>nouvelles features]
    D --> E[Attaques<br/>Red Team]
    E --> F[Ré-audit<br/>obligatoire]
    F --> G{{GO / RÉSERVE / NO-GO}}
    G --> H[Tu décides<br/>du commit]
```

## Ce qu'il fait

- **Il lit tout seul** le cahier des charges, le workflow, la documentation et les changements.
- **Il crée ce qui manque** : workflow, conventions, maintenabilité, zones à bugs, bibliothèque de composants.
- **Il demande avant de tester**, une seule fois par mise à jour.
- **Il teste l'ancien et le nouveau**, puis attaque : sauvegardes, timing, entrées, physique, affichage, sécurité.
- **Il se fait ré-auditer** et rend un verdict avec des preuves.

| Tu réponds | L'IA fait |
|---|---|
| **OUI** | Teste tout, ré-audite, rend un rapport. Ne touche pas au code. |
| **OUI + CORRIGE** | Teste, corrige les bugs confirmés, re-teste, ré-audite. |
| **NON** | Ne lance rien et le note. |

## Installer dans un projet

1. Copie `QA/`, `AGENTS.md`, `GEMINI.md`, `.github/copilot-instructions.md` et `.claude/agents/qa-red-team.md` à la racine du projet.
2. Si un de ces fichiers existe déjà, ajoute le contenu au tien au lieu de le remplacer.
3. Ajoute la ligne `@AGENTS.md` dans ton `CLAUDE.md`.
4. Écris « **Lance la QA** ». Au premier passage, l'agent remplit la matrice et l'état du socle pour ton projet.

## Les fichiers

| Fichier | Rôle |
|---|---|
| [QA/MANDAT_RED_TEAM.md](QA/MANDAT_RED_TEAM.md) | Le prompt : rôle, méthode, attaques, preuves, verdict |
| [QA/SOCLE_PROJET.md](QA/SOCLE_PROJET.md) | Ce que l'agent crée quand il manque |
| [QA/MATRICE_REGRESSION.md](QA/MATRICE_REGRESSION.md) | Les features à re-tester |
| [QA/JOURNAL_QA.md](QA/JOURNAL_QA.md) | Tes réponses et les verdicts |
| [AGENTS.md](AGENTS.md) | La porte d'entrée commune à toutes les IA |

## Limites

Ce sont des consignes, pas un verrou : une IA peut en oublier une. L'agent n'a pas encore terminé de campagne complète. Il ne remplace ni un vrai playtest, ni une certification de plateforme.
