# QA Red Team Agent

**🌍 Lire cette page en**

| [🇬🇧 English](../../README.md) | **🇫🇷 Français** | [🇪🇸 Español](../es/README.md) | [🇩🇪 Deutsch](../de/README.md) |
|:-:|:-:|:-:|:-:|

Agent de QA adversariale pour projets de jeu vidéo, écrit en Markdown, avec un petit verrou et un robot joueur en JavaScript, et indépendant du modèle. Il exécute la régression, attaque les nouvelles features et rend un verdict de release argumenté, avec une validation humaine avant chaque campagne.

**Statut** : PRE ALPHA TEST · **Dépendances** : aucune · **Licence** : MIT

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
    subgraph P2["2 · Attaquer · 1 à 6 agents, au choix"]
        direction LR
        S["Smoke<br/>+ build"] --> O["Anciennes<br/>features"] --> W["Nouvelles<br/>features"] --> R["Attaques Red Team<br/>+ robot joueur"] --> Q["Performance,<br/>sécurité,<br/>accessibilité"]
    end
    subgraph P3["3 · Juger"]
        direction LR
        U["Ré-audit par un<br/>agent neuf"] --> V{{"GO · RÉSERVE<br/>· NO-GO"}}
    end
    subgraph P4["4 · Expliquer et apprendre"]
        direction LR
        L["Bilan PRO<br/>ou FACILE"] --> H["Matrice, journal et<br/>mémoire des bugs à jour"] --> K["Tu décides<br/>du commit"]
    end
    subgraph P5["Examen · mesure l'agent"]
        direction LR
        E["10 bugs cachés<br/>note sur 100"]
    end
    subgraph P6["Prévu, pas encore construit"]
        direction LR
        F4["Robot joueur<br/>pour Unity"]
    end

    P1 --> G{"Accord humain<br/>🔒 tests verrouillés"}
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
    class F4 later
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

Gravité : S1 bloquant, S2 majeur, S3 mineur, S4 cosmétique. Les définitions exactes sont dans le [mandat](../../QA/MANDAT_RED_TEAM.md).

## Choisir combien d'agents travaillent

Plus d'agents apportent plus de regards et utilisent plus de tokens. C'est toi qui décides, et l'agent ne dépasse jamais ton nombre.

| Choix | Agents | Idéal pour | Fonctionnement |
|---|:-:|---|---|
| **ÉCO** | 1 | Petite mise à jour, budget serré | Un agent fait tout ; le ré-audit n'est pas indépendant |
| **DUO** (par défaut) | 2 | La plupart des mises à jour | Un testeur, puis un juge qui n'a pas vu le travail se faire |
| **ÉQUIPE** | 3 à 6 | Avant une démo ou une sortie | Des spécialistes (specs, données, gameplay, lenteurs, regard débutant), puis le juge |

Personne ne relit tout. Le chat qui a fait le changement le connaît déjà et laisse une note de 8 lignes aux autres ; chaque agent reçoit une fiche de 40 lignes au plus. On change quand on veut avec « mode éco » ou « 4 agents ». Règles : [QA/EQUIPE.md](../../QA/EQUIPE.md).

## Conçu pour économiser des tokens

Écris « Lance la QA » dans le chat où le changement a été fait. L'agent part de cette conversation : il connaît déjà l'objectif, tes choix et les fichiers concernés.

| Il a besoin | Il utilise |
|---|---|
| De comprendre le changement | La conversation, puis une note de 8 lignes si un autre chat l'a fait |
| De la méthode | Un seul prompt autonome, d'environ 6 000 caractères |
| D'un détail du projet | Une recherche par mot et le passage trouvé, pas le fichier entier |
| D'informer un autre agent | 40 lignes au plus |

Il ouvre quand même le code qu'il attaque et lance les tests : on supprime la relecture, pas la preuve. Un test de ce dépôt échoue si les fichiers chargés dépassent leur limite.

## Deux styles de bilan

| Style | Pour | Ce que tu reçois |
|---|---|---|
| **PRO** | Les développeurs | Verdict, anomalies avec cause et emplacement, mesures, risques |
| **FACILE** | Ceux qui ne savent pas encore coder | Le même verdict en mots simples, quelques mots nouveaux à chaque fois, et une ligne du bilan pro traduite morceau par morceau |

FACILE compte cinq niveaux qui mènent peu à peu à la lecture du bilan PRO. L'agent propose le niveau suivant, sans jamais monter seul. Les deux styles annoncent la même gravité et les mêmes manques. Les règles sont dans [QA/BILAN.md](../../QA/BILAN.md).

## Outils pris en charge

| Outil | Consignes | Skill | Sous-agent | Lancer |
|---|---|---|---|---|
| **Codex** | `AGENTS.md` | `.agents/skills/` | `.codex/agents/` | `$qa-red-team` (`@` dans l'app) |
| **Google Antigravity** | `AGENTS.md`, `GEMINI.md` | `.agents/skills/` | `.agents/agents/` | `/qa-red-team` |
| **Claude Code** | `CLAUDE.md` | `.claude/skills/` | `.claude/agents/` | `/qa-red-team` |
| **Gemini CLI** | `GEMINI.md` | | | « Lance la QA » |
| **GitHub Copilot** | `.github/copilot-instructions.md` | | | « Lance la QA » |
| **Cursor** | `AGENTS.md` | | | « Lance la QA » |

L'agent répond dans la langue de l'utilisateur.

## Robot joueur

Un test vérifie ce que quelqu'un a prévu. Le robot, lui, joue : des centaines de parties avec les vraies touches, comme quatre sortes de joueurs (pressé, perdu, maladroit, curieux). Quand quelque chose casse, il garde le chemin le plus court et un code pour le rejouer.

```text
❌ Une coupure pendant l'écriture détruit la sauvegarde précédente
   Joueur maladroit, 2 touche(s)
   F5 → Coupure de courant
   Rejouer : --replay "7:83.d3"
```

Sur le jeu de l'examen, il trouve 8 des 10 bugs en quelques secondes, et ne signale rien sur la version réparée. Chaque jeu demande un petit adaptateur, qui dit quelles touches existent et quelles règles doivent tenir. Celui de Unity est conçu, pas encore construit. [Brancher un jeu](../../QA/robot/README.md).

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

Il faut Node.js 20 ou plus. Depuis la racine de ce dépôt :

```powershell
node install.js "C:\chemin\vers\projet"
```

Les fichiers déjà présents dans le projet ne sont jamais remplacés : l'installateur les liste pour les fusionner à la main. Ensuite :

- **Claude Code** : si le projet avait déjà un `CLAUDE.md`, y ajouter la ligne `@AGENTS.md`.
- **Codex** : ouvrir le projet à sa racine, puis vérifier et approuver les hooks (`/hooks`), sinon le verrou reste éteint.
- **Antigravity** : approuver le dossier, sinon le verrou reste éteint.

En cas de redistribution de l'agent, garder une copie de `LICENSE`. Au premier passage, l'agent remplit la carte du projet et la matrice.

## Utilisation

L'agent est conçu pour se déclencher à la fin de chaque changement. Pour lancer une campagne à la main, écrire dans le chat :

```text
Lance la QA
```

Au premier passage, il remplit la matrice et l'état du socle à partir du projet.

## Architecture

```text
.
├── README.md             La page d'accueil, en anglais
├── AGENTS.md             Porte d'entrée commune aux IA
├── CLAUDE.md, GEMINI.md  Portes d'entrée qui importent AGENTS.md
├── install.js            Copie l'agent dans ton projet
├── QA/                   La méthode : c'est ça, l'agent
│   ├── lock/             Le verrou de l'accord
│   └── robot/            Le robot joueur
├── exam/                 Jeu aux bugs cachés, corrigé, correcteur
├── docs/                 Cahier des charges, architecture, traductions
├── tests/                Vérifications du verrou et de l'installateur
└── .claude/ .codex/ .agents/ .github/   Un adaptateur par outil
```

### Choix de conception

- **Source unique** : les adaptateurs renvoient au mandat au lieu de le recopier. La méthode se modifie à un seul endroit.
- **État dans le dépôt** : la matrice et le journal sont versionnés avec le code. Une autre IA peut reprendre la campagne suivante.
- **Markdown et configuration seulement** pour l'agent : rien à exécuter ni à installer, relecture possible en pull request, aucun verrouillage chez un fournisseur.
- **Séparation des rôles** : l'instance qui teste n'est pas celle qui valide, quand l'outil permet les sous-agents.

## Documents du projet

| Document | La question à laquelle il répond |
|---|---|
| [Cahier des charges](CAHIER_DES_CHARGES.md) | Que doit faire le projet, et qu'est-ce qui est vraiment construit ? |
| [Lire le projet](ARCHITECTURE.md) | Par où commencer, et comment les parties s'assemblent ? |
| [Contribuer](../../CONTRIBUTING.md) | Comment proposer un changement ? (en anglais) |
| [Historique](../../CHANGELOG.md) | Qu'est-ce qui a changé à chaque version ? (en anglais) |

## Techniques et références

Risk-based testing, partitions d'équivalence, valeurs limites, transitions d'états, pairwise, property-based testing, tests exploratoires par charte (SBTM), injection de fautes et soak testing.

Le vocabulaire et les critères s'appuient sur l'ISTQB, ISO/IEC 25010, ISO/IEC/IEEE 29119-3, CWE et les Xbox Accessibility Guidelines. Ce sont des repères : le projet ne revendique aucune certification.

## Limites connues

- Le verrou bloque les commandes de test connues, mais c'est une barrière, pas un coffre-fort : un test caché dans un autre script passe. [Comment il marche](ARCHITECTURE.md#comment-marche-le-verrou).
- Le verrou est testé avec des événements simulés pour les trois outils, pas encore dans chacun d'eux.
- Le ré-audit n'est indépendant que si l'outil prend en charge les sous-agents. Sinon, le rapport le signale.
- Aucune campagne complète n'a encore été menée à terme avec cette version, et aucune note d'examen n'est publiée.
- Avec Codex CLI 0.166, le chargement d'`AGENTS.md` et la détection du skill ont été vérifiés. Les fichiers Antigravity suivent sa documentation, mais n'y ont pas encore été exécutés.
- L'agent ne remplace ni un playtest humain, ni une certification de plateforme.

## Licence

[MIT](../../LICENSE). Créé par [Paria-hub](https://github.com/Paria-hub), Dead Stump Studio, avec l'aide de Claude.
