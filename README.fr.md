# QA Red Team Agent

**🌍 Lire cette page en**

| [🇬🇧 English](README.md) | **🇫🇷 Français** | [🇪🇸 Español](README.es.md) | [🇩🇪 Deutsch](README.de.md) |
|:-:|:-:|:-:|:-:|

Agent de QA adversariale pour projets de jeu vidéo, défini entièrement en Markdown et indépendant du modèle. Il exécute la régression, attaque les nouvelles features et rend un verdict de release argumenté, avec une validation humaine avant chaque campagne.

**Statut** : v1.3, expérimental · **Dépendances** : aucune · **Licence** : MIT

## Pourquoi

Un assistant IA qui vient d'écrire du code est mal placé pour le juger : il teste surtout le cas nominal, oublie les features existantes et annonce parfois « testé » sans avoir rien exécuté. Cet agent répond à ces trois problèmes :

| Problème | Réponse |
|---|---|
| Biais de l'auteur | Posture adversariale, puis ré-audit par une instance au contexte neuf |
| Régressions silencieuses | Matrice de régression versionnée, reprise à chaque mise à jour |
| Faux « testé » | Aucun PASS sans preuve d'exécution ; le reste est déclaré `NON TESTÉ` |

## Fonctionnement

```mermaid
flowchart TB
    subgraph P1["1 · Comprendre"]
        direction LR
        A["Changement<br/>terminé"] --> B["Lire specs,<br/>workflow, diff"] --> C["Écrire les docs<br/>manquantes"] --> D["Repérer<br/>les risques"]
    end
    subgraph P2["2 · Attaquer"]
        direction LR
        S["Smoke<br/>+ build"] --> O["Anciennes<br/>features"] --> W["Nouvelles<br/>features"] --> R["Attaques<br/>Red Team"] --> Q["Performance,<br/>sécurité,<br/>accessibilité"]
    end
    subgraph P3["3 · Juger"]
        direction LR
        U["Ré-audit par un<br/>agent neuf"] --> V{{"GO · RÉSERVE<br/>· NO-GO"}}
    end
    subgraph P4["4 · Expliquer et apprendre"]
        direction LR
        L["Bilan PRO<br/>ou FACILE"] --> H["Matrice et journal à jour<br/>pour la prochaine fois"] --> K["Tu décides<br/>du commit"]
    end
    subgraph P5["Examen · mesure l'agent"]
        direction LR
        E["10 bugs cachés<br/>note sur 100"]
    end
    subgraph P6["Prévu, pas encore construit"]
        direction LR
        F1["Équipe de<br/>spécialistes"] ~~~ F2["Verrou technique<br/>de l'accord"] ~~~ F3["Mémoire des<br/>bugs fréquents"] ~~~ F4["Robot<br/>joueur"]
    end

    P1 --> G{"Accord<br/>humain"}
    G -->|"NON"| N["Noté, rien<br/>n'est lancé"]
    G -->|"OUI ou OUI + CORRIGE"| P2
    P2 --> P3
    P3 <-->|"OUI + CORRIGE"| X["Corriger le bug<br/>et ajouter son test<br/>puis re-tester,<br/>3 tours maximum"]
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

## Deux styles de bilan

| Style | Pour | Ce que tu reçois |
|---|---|---|
| **PRO** | Les développeurs | Verdict, anomalies avec cause et emplacement, mesures, risques |
| **FACILE** | Ceux qui ne savent pas encore coder | Le même verdict en mots simples, quelques mots nouveaux à chaque fois, et une ligne du bilan pro traduite morceau par morceau |

FACILE compte cinq niveaux qui mènent peu à peu à la lecture du bilan PRO. L'agent propose le niveau suivant, sans jamais monter seul. Les deux styles annoncent la même gravité et les mêmes manques. Les règles sont dans [QA/BILAN.md](QA/BILAN.md).

## Outils pris en charge

| Outil | Consignes | Skill | Sous-agent | Lancer |
|---|---|---|---|---|
| **Codex** | `AGENTS.md` | `.agents/skills/` | `.codex/agents/` | `$qa-red-team` (`@` dans l'app) |
| **Google Antigravity** | `AGENTS.md`, `GEMINI.md` | `.agents/skills/` | `.agents/agents/` | `/qa-red-team` |
| **Claude Code** | `CLAUDE.md` | | `.claude/agents/` | « Lance la QA » |
| **Gemini CLI** | `GEMINI.md` | | | « Lance la QA » |
| **GitHub Copilot** | `.github/copilot-instructions.md` | | | « Lance la QA » |
| **Cursor** | `AGENTS.md` | | | « Lance la QA » |

L'agent répond dans la langue de l'utilisateur.

## Examen

Que vaut vraiment l'agent ? `exam/` contient un petit survival horror dont tous les tests passent, mais qui cache 10 bugs. L'agent doit les trouver à partir du cahier des charges.

```powershell
node exam/exam.js start "C:\temp\qa-examen"
```
```powershell
node exam/exam.js score "C:\temp\qa-examen"
```

`start` copie le jeu et l'agent dans un dossier à part, sans le corrigé, et affiche le message à envoyer. `score` donne la note :

- **+10** par bug trouvé, **−5** par fausse alerte ; trois comportements corrects qui ressemblent à des bugs servent de pièges ;
- la justesse des gravités et, en mode `OUI + CORRIGE`, le nombre de bugs vraiment corrigés, contrôlé par des preuves cachées.

`node exam/exam.js selfcheck` vérifie l'examen lui-même : chaque bug est réel, invisible pour les tests fournis et réparé uniquement par sa propre correction. Il faut Node.js 20 ou plus. Le corrigé est public dans `exam/key/` : un agent qui a accès au web pourrait tricher, et une note n'a de sens que s'il n'a pas regardé.

## Installation

Depuis la racine de ce dépôt, sous Windows. Les fichiers déjà présents dans le projet cible ne sont pas remplacés :

```powershell
robocopy . "C:\chemin\vers\projet" /E /XC /XN /XO /XD .git exam /XF README*.md CLAUDE.md LICENSE
```

`robocopy` renvoie le code 1 quand la copie a réussi. Ensuite :

1. Pour Claude Code, ajouter la ligne `@AGENTS.md` dans le `CLAUDE.md` du projet.
2. Si le projet avait déjà un `AGENTS.md`, un `GEMINI.md` ou un `copilot-instructions.md`, y reporter le contenu à la main.
3. Garder une copie de `LICENSE` en cas de redistribution de l'agent.

## Utilisation

L'agent est conçu pour se déclencher à la fin de chaque changement. Pour lancer une campagne à la main, écrire dans le chat :

```text
Lance la QA
```

Au premier passage, il remplit la matrice et l'état du socle à partir du projet.

## Architecture

```text
.
├── AGENTS.md                            Point d'entrée commun : déclencheur et consent gate
├── CLAUDE.md, GEMINI.md                 Adaptateurs qui importent AGENTS.md
├── .github/copilot-instructions.md      Adaptateur GitHub Copilot
├── .agents/skills/qa-red-team/SKILL.md  Skill pour Codex et Antigravity
├── .agents/agents/qa-red-team.md        Sous-agent Antigravity
├── .codex/agents/qa-red-team.toml       Sous-agent Codex
├── .claude/agents/qa-red-team.md        Sous-agent Claude Code
├── exam/                                Jeu aux bugs cachés, corrigé, correcteur
└── QA/
    ├── MANDAT_RED_TEAM.md               Source unique de la méthode
    ├── SOCLE_PROJET.md                  Documents attendus et règles de création
    ├── MATRICE_REGRESSION.md            Features, critères, couverture, verdicts
    ├── JOURNAL_QA.md                    Accords reçus et verdicts
    ├── BILAN.md                         Règles des bilans PRO et FACILE
    ├── PROGRESSION.md                   Style choisi, niveau, mots appris
    └── rapports/                        Un rapport par campagne
```

### Choix de conception

- **Source unique** : les adaptateurs renvoient au mandat au lieu de le recopier. La méthode se modifie à un seul endroit.
- **État dans le dépôt** : la matrice et le journal sont versionnés avec le code. Une autre IA peut reprendre la campagne suivante.
- **Markdown et configuration seulement** pour l'agent : rien à exécuter ni à installer, relecture possible en pull request, aucun verrouillage chez un fournisseur.
- **Séparation des rôles** : l'instance qui teste n'est pas celle qui valide, quand l'outil permet les sous-agents.

## Techniques et références

Risk-based testing, partitions d'équivalence, valeurs limites, transitions d'états, pairwise, property-based testing, tests exploratoires par charte (SBTM), injection de fautes et soak testing.

Le vocabulaire et les critères s'appuient sur l'ISTQB, ISO/IEC 25010, ISO/IEC/IEEE 29119-3, CWE et les Xbox Accessibility Guidelines. Ce sont des repères : le projet ne revendique aucune certification.

## Limites connues

- Le consent gate repose sur des instructions, pas sur un contrôle technique. Un modèle peut s'en écarter.
- Le ré-audit n'est indépendant que si l'outil prend en charge les sous-agents. Sinon, le rapport le signale.
- Aucune campagne complète n'a encore été menée à terme avec cette version, et aucune note d'examen n'est publiée.
- Avec Codex CLI 0.166, le chargement d'`AGENTS.md` et la détection du skill ont été vérifiés. Les fichiers Antigravity suivent sa documentation, mais n'y ont pas encore été exécutés.
- L'agent ne remplace ni un playtest humain, ni une certification de plateforme.

## Licence

[MIT](LICENSE). Créé par [Paria-hub](https://github.com/Paria-hub), Dead Stump Studio, avec l'aide de Claude.
