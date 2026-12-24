# Lire le projet

[English version](../en/ARCHITECTURE.md)

## Par où commencer

| Tu veux… | Lis |
|---|---|
| Comprendre l'idée | Le [README](README.md) |
| Savoir ce que le projet doit faire | Le [cahier des charges](CAHIER_DES_CHARGES.md) |
| Voir ce que l'IA reçoit comme consignes | [AGENTS.md](../../AGENTS.md), puis le [mandat](../../QA/MANDAT_RED_TEAM.md) |
| Lire du code | [lock.js](../../QA/lock/lock.js), [robot.js](../../QA/robot/robot.js), puis [exam.js](../../exam/exam.js) |
| Proposer un changement | [CONTRIBUTING.md](../../CONTRIBUTING.md) |

## Les quatre parties

```mermaid
flowchart LR
    E["Portes d'entrée<br/>AGENTS.md, CLAUDE.md, GEMINI.md,<br/>.claude, .codex, .agents, .github"] --> M["Méthode<br/>QA/"]
    H["Verrou<br/>QA/lock/"] -->|"bloque les tests<br/>sans accord"| E
    X["Examen<br/>exam/"] -->|"mesure"| M
    I["install.js"] -->|"copie dans<br/>ton projet"| E
    I --> M
```

1. **Les portes d'entrée** : chaque IA cherche ses consignes à un endroit différent. Ces petits fichiers mènent tous à la même méthode.
2. **La méthode** (`QA/`) : du texte, pas du code. C'est ce qu'il faut modifier pour changer le comportement de l'agent.
3. **Le verrou** (`QA/lock/`) et **le robot joueur** (`QA/robot/`) : les deux seuls programmes installés chez l'utilisateur.
4. **L'examen** (`exam/`) : reste dans ce dépôt. `game/` est le jeu piégé, `key/` le corrigé.

## Le dossier QA

| Fichier | Contenu | Qui l'écrit |
|---|---|---|
| `MANDAT_RED_TEAM.md` | La méthode complète | Le projet |
| `EQUIPE.md` | Nombre d'agents et rôles | Le projet |
| `BILAN.md` | Bilans PRO et FACILE | Le projet |
| `SOCLE_PROJET.md` | Documents de base attendus | Le projet, puis l'IA |
| `MATRICE_REGRESSION.md` | Features à re-tester | L'IA, dans chaque jeu |
| `CARTE_PROJET.md` | Résumé du projet, lu à la place des documents | L'IA, dans chaque jeu |
| `RELAIS.md` | Note laissée par chaque chat après un changement | L'IA, dans chaque jeu |
| `MEMOIRE_BUGS.md` | Erreurs qui reviennent | L'IA, dans chaque jeu |
| `JOURNAL_QA.md` | Accords et verdicts | L'IA, dans chaque jeu |
| `PROGRESSION.md` | Préférences et mots appris | L'IA et l'utilisateur |

## Comment marche le verrou

1. Quand l'IA finit un message, le verrou note si c'était une demande « QA RED TEAM ».
2. Quand l'utilisateur répond, il lit la réponse. « OUI » compte seulement après cette demande ; « Lance la QA » compte toujours.
3. Avant chaque commande, il regarde si c'est un test. Sans accord, il la refuse et explique quoi faire.
4. L'accord se ferme après un « non », un commit, 12 heures, ou `node QA/lock/lock.js close`.

L'état est gardé hors du projet, dans `~/.qa-red-team`. Antigravity n'indique pas au verrou le dernier message de l'IA : il faut y répondre « OUI + CORRIGE », « OUI QA » ou « Lance la QA ».

**Limites** : c'est une barrière, pas un coffre-fort. Un test caché dans un autre script passe, un outil de test inconnu aussi. Si Node.js manque, le verrou ne bloque rien.

## Choix importants

| Choix | Raison |
|---|---|
| Une méthode, plusieurs portes d'entrée | Une règle se corrige à un seul endroit |
| Du texte plutôt qu'un programme | Tout le monde peut le lire et le modifier |
| Le verrou est un programme | Une consigne s'oublie, un programme non |
| Aucune dépendance | Rien à mettre à jour, rien de caché |
| La méthode est en français | C'est la langue de son auteur ; l'agent répond dans celle de l'utilisateur |
