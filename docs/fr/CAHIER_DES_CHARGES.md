# Cahier des charges

[English version](../en/SPECIFICATION.md)

## Le besoin

Quelqu'un qui crée un jeu avec une IA ne sait pas toujours si une mise à jour a cassé quelque chose. L'IA qui a écrit le code est mal placée pour le dire. Ce projet lui donne une équipe de test qui demande son accord, prouve ce qu'elle affirme et s'explique clairement.

**Pour qui** : créateurs de jeux seuls ou en petite équipe, développeurs ou non.

**Hors du projet** : jouer à la place d'un humain, certifier un jeu pour une console, remplacer les tests du projet, attaquer des services extérieurs.

## Exigences

**Priorité** : M = obligatoire, S = souhaitable. **État** : ✅ fait et testé · 📝 écrit dans les consignes, dépend de l'IA · ⏳ prévu.

| ID | Exigence | Priorité | Où | État |
|---|---|:-:|---|:-:|
| **ACC-01** | Aucun test ne se lance sans un oui de l'utilisateur pour cette mise à jour | M | `AGENTS.md`, mandat §2 | 📝 |
| **ACC-02** | Un verrou bloque les commandes de test connues tant que l'accord manque | M | `QA/lock/lock.js` | ✅ |
| **ACC-03** | Un oui à une autre question, ou dans une autre conversation, n'ouvre pas le verrou | M | `tests/lock.test.js` | ✅ |
| **ACC-04** | Aucun commit sans une décision séparée de l'utilisateur | M | Mandat §2 | 📝 |
| **LIR-01** | L'agent trouve et lit seul specs, workflow, conventions et changements | M | Mandat §3 | 📝 |
| **LIR-02** | Il écrit les documents de base qui manquent | M | `QA/SOCLE_PROJET.md` | 📝 |
| **LIR-03** | Un chat ne relit pas ce qu'il sait déjà ; les autres lisent sa note de relais | M | `QA/RELAIS.md`, `QA/CARTE_PROJET.md` | 📝 |
| **TST-01** | Il teste les anciennes et les nouvelles features à chaque mise à jour | M | Mandat §5, matrice | 📝 |
| **TST-02** | Il ré-audite toujours son travail | M | Mandat §5, phase F | 📝 |
| **TST-03** | Un PASS a une preuve d'exécution | M | Mandat §6 | 📝 |
| **TST-04** | Il cherche d'abord les erreurs déjà vues dans le projet | S | `QA/MEMOIRE_BUGS.md` | 📝 |
| **TST-05** | Une action du joueur est prouvée avec la vraie commande, pas seulement par un appel de fonction | M | Skill, mandat §5 | 📝 |
| **TST-06** | Après une correction, le même bug est cherché partout ailleurs | M | Skill, mandat §6 | 📝 |
| **TST-07** | Une campagne coupée garde ses preuves et peut reprendre | M | Skill, mandat §5 | 📝 |
| **TST-08** | Deux bugs qui font perdre la même chose au joueur ont la même gravité | M | Skill, mandat §6 | 📝 |
| **TST-09** | Un test modifié après un échec est raconté dans le rapport | M | Skill, mandat §4 | 📝 |
| **TST-10** | Le juge rejoue lui-même les S1 et S2, sur la dernière version | M | Skill, mandat §5 | 📝 |
| **EQU-01** | L'utilisateur choisit le nombre d'agents, de 1 à 6 | M | `QA/EQUIPE.md` | 📝 |
| **BIL-01** | L'utilisateur choisit un bilan PRO ou FACILE, avec la même vérité | M | `QA/BILAN.md` | 📝 |
| **BIL-02** | Le bilan FACILE apprend peu à peu à lire un bilan PRO | S | `QA/PROGRESSION.md` | 📝 |
| **IA-01** | La méthode est unique et sert à toutes les IA | M | `QA/`, adaptateurs | ✅ |
| **IA-02** | L'installation ne remplace jamais un fichier existant | M | `install.js` | ✅ |
| **MES-01** | Un examen mesure l'agent sur des bugs connus | M | `exam/` | ✅ |
| **ROB-01** | Un robot joue seul avec les vraies touches et donne le chemin de chaque problème | S | `QA/robot/` | ✅ |
| **ROB-02** | Le robot ne signale rien sur une version saine de La Cabane | M | `tests/robot.test.js` | ✅ |
| **ROB-03** | Le robot joue à un jeu Unity | S | `QA/robot/README.md` | ⏳ |

## Comment on sait que ça marche

- `node --test tests/` vérifie le verrou, l'installation, la taille des consignes et le robot.
- `node exam/exam.js selfcheck` vérifie que l'examen est juste.
- La note d'une IA à l'examen mesure les exigences 📝. Aucune note n'est encore publiée.

## Contraintes

- Gratuit, sans dépendance à installer. Le verrou, l'installateur et l'examen demandent Node.js 20 ou plus.
- La méthode reste lisible par quelqu'un qui ne code pas.
- Aucune donnée n'est envoyée par le projet lui-même.
