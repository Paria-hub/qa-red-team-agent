# QA Red Team Agent

Agent de QA adversariale pour projets de jeu vidéo, défini entièrement en Markdown et indépendant du modèle. Il exécute la régression, attaque les nouvelles features et rend un verdict de release argumenté, avec une validation humaine avant chaque campagne.

**Statut** : v1.1, expérimental · **Points d'entrée** : Claude Code, Codex, Cursor, Gemini CLI, GitHub Copilot · **Dépendances** : aucune

## Pourquoi

Un assistant IA qui vient d'écrire du code est mal placé pour le juger : il teste surtout le cas nominal, oublie les features existantes et annonce parfois « testé » sans avoir rien exécuté. Cet agent répond à ces trois problèmes :

| Problème | Réponse |
|---|---|
| Biais de l'auteur | Posture adversariale, puis ré-audit par une instance au contexte neuf |
| Régressions silencieuses | Matrice de régression versionnée, reprise à chaque mise à jour |
| Faux « testé » | Aucun PASS sans preuve d'exécution ; le reste est déclaré `NON TESTÉ` |

## Fonctionnement

```mermaid
flowchart LR
    A[Changement terminé] --> B[Analyse d'impact<br/>lecture seule]
    B --> C{Accord humain}
    C -->|NON| N[Journal]
    C -->|OUI| D[Smoke +<br/>régression]
    D --> E[Nouvelles features +<br/>attaques]
    E --> F[Ré-audit]
    F --> G{{GO · RÉSERVE · NO-GO}}
```

1. **Test basis** : l'agent cherche et lit lui-même les specs, workflows, conventions et le diff.
2. **Socle** : il rédige les documents manquants (workflow, conventions, zones à risque, catalogue de composants) et marque chaque affirmation `[décidé]`, `[constaté]` ou `[proposé]`.
3. **Consent gate** : il présente le périmètre et attend une réponse explicite.
4. **Campagne** : smoke, régression, tests des nouvelles features, attaques, puis non fonctionnel (performance, build, accessibilité, sécurité).
5. **Ré-audit** : chaque anomalie bloquante ou majeure est rejouée et chaque succès critique est remis en cause.
6. **Verdict** : rapport, matrice et journal sont mis à jour dans le dépôt.

### Niveaux d'autorisation

| Réponse | Tests et rapport | Modification du code | Commit |
|---|---|---|---|
| `OUI` | Oui | Non | Non |
| `OUI + CORRIGE` | Oui | Bugs confirmés, dans le périmètre | Non |
| `NON` | Non, le refus est noté au journal | Non | Non |

Le commit relève toujours d'une décision humaine séparée. Sans humain pour répondre (CI, tâche planifiée), la réponse est `NON`.

### Règles de release

| Verdict | Condition |
|---|---|
| 🟢 **GO** | Tous les P0 passent, aucun S1 ni S2 ouvert, ré-audit effectué, features touchées testées |
| 🟠 **GO sous réserve** | Tous les P0 touchés passent, aucun S1 ni S2 ouvert ; il reste des S3 ou des lignes non testées, toutes citées |
| 🔴 **NO-GO** | Un S1 ou S2 ouvert, un P0 touché en échec, bloqué ou non testé, ou d'anciennes données illisibles |

Gravité : S1 bloquant, S2 majeur, S3 mineur, S4 cosmétique. Les définitions exactes sont dans le [mandat](QA/MANDAT_RED_TEAM.md).

## Installation

Depuis la racine de ce dépôt, sous Windows. Les fichiers déjà présents dans le projet cible ne sont pas remplacés :

```powershell
robocopy . "C:\chemin\vers\projet" /E /XC /XN /XO /XD .git /XF README.md CLAUDE.md
```

`robocopy` renvoie le code 1 quand la copie a réussi. Ensuite :

1. Pour Claude Code, ajouter la ligne `@AGENTS.md` dans le `CLAUDE.md` du projet.
2. Si le projet avait déjà un `AGENTS.md`, un `GEMINI.md` ou un `copilot-instructions.md`, y reporter le contenu à la main.

## Utilisation

L'agent est conçu pour se déclencher à la fin de chaque changement. Pour lancer une campagne à la main, écrire dans le chat :

```text
Lance la QA
```

Au premier passage, il remplit la matrice et l'état du socle à partir du projet.

## Architecture

```text
.
├── AGENTS.md                        Point d'entrée commun : déclencheur et consent gate
├── CLAUDE.md                        Adaptateur Claude Code (importe AGENTS.md)
├── GEMINI.md                        Adaptateur Gemini CLI (importe AGENTS.md)
├── .github/copilot-instructions.md  Adaptateur GitHub Copilot
├── .claude/agents/qa-red-team.md    Sous-agent Claude Code : campagne ou ré-audit
└── QA/
    ├── MANDAT_RED_TEAM.md           Source unique de la méthode
    ├── SOCLE_PROJET.md              Documents attendus et règles de création
    ├── MATRICE_REGRESSION.md        Features, critères, couverture, verdicts
    ├── JOURNAL_QA.md                Accords reçus et verdicts
    └── rapports/                    Un rapport par campagne
```

### Choix de conception

- **Source unique** : les adaptateurs renvoient au mandat au lieu de le recopier. La méthode se modifie à un seul endroit.
- **État dans le dépôt** : la matrice et le journal sont versionnés avec le code. Une autre IA peut reprendre la campagne suivante.
- **Markdown seul** : rien à installer, relecture possible en pull request, aucun verrouillage chez un fournisseur.
- **Séparation des rôles** : l'instance qui teste n'est pas celle qui valide, quand l'outil permet les sous-agents.

## Techniques et références

Risk-based testing, partitions d'équivalence, valeurs limites, transitions d'états, pairwise, property-based testing, tests exploratoires par charte (SBTM), injection de fautes et soak testing.

Le vocabulaire et les critères s'appuient sur l'ISTQB, ISO/IEC 25010, ISO/IEC/IEEE 29119-3, CWE et les Xbox Accessibility Guidelines. Ce sont des repères : le projet ne revendique aucune certification.

## Limites connues

- Le consent gate repose sur des instructions, pas sur un contrôle technique. Un modèle peut s'en écarter.
- Le ré-audit n'est indépendant que si l'outil prend en charge les sous-agents. Sinon, le rapport le signale.
- Aucune campagne complète n'a encore été menée à terme avec cette version, et tous les points d'entrée n'ont pas été essayés.
- L'agent ne remplace ni un playtest humain, ni une certification de plateforme.

## Auteur

[Paria-hub](https://github.com/Paria-hub), Dead Stump Studio. Conçu avec l'aide de Claude.
