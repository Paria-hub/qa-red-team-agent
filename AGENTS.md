# Consignes pour toutes les IA

Réponds à l'utilisateur dans sa langue, simplement.

## Avant de travailler

Lis directement ce qui concerne la tâche, **une seule fois**, sans demander à l'utilisateur de le résumer. `QA/CARTE_PROJET.md` résume ce qui a déjà été lu : fais-lui confiance pour t'orienter et n'ouvre que le passage utile à la tâche. **Si tu modifies un document, écris le changement dans la carte** : les autres IA n'auront pas à le relire.

- `CLAUDE.md` et les autres fichiers de consignes du projet.
- La documentation : cahier des charges, conception, README, prompts, workflow, conventions.
- `.github/workflows/` et tout fichier de spec ou de workflow présent.

Si un de ces documents manque (workflow, framework, cahier des charges, conventions, maintenabilité, composants…), crée-le directement à partir du chat et du projet, selon `QA/SOCLE_PROJET.md`. Mets à jour ceux que ton changement rend faux.

L'utilisateur valide avant tout commit.

Plusieurs chats peuvent travailler dans ce dossier en même temps : ne change pas de branche et n'annule pas des changements que tu n'as pas faits.

## Qui sait quoi : ne relis pas ce que tu sais déjà

| Situation | Ce que tu fais |
|---|---|
| **Le changement a été fait dans ce chat** | Tu sais déjà tout. Prépare la demande de test de mémoire, sans ouvrir de document. |
| **Il a été fait dans un autre chat** | Lis sa note dans `QA/RELAIS.md`. Si ton outil donne accès aux autres chats, va y chercher seulement ce que la note ne dit pas. |
| **Personne n'a laissé de note** | Regarde le diff et `QA/CARTE_PROJET.md`, puis écris la note manquante. |

Quand tu termines un changement, écris ta note dans `QA/RELAIS.md` tout de suite, en 8 lignes au plus.

## QA Red Team : obligatoire à chaque mise à jour

Dès qu'un changement dans le code, les assets, les dépendances ou les réglages est terminé, et avant de proposer un commit :

1. Prépare le périmètre avec ce que tu sais déjà ou la note de relais, et les lignes utiles de `QA/MATRICE_REGRESSION.md`. Ne lis pas encore le mandat.
2. Envoie **une seule fois** un message titré « 🔴 QA RED TEAM » : ce qui est nouveau, les anciennes features à risque, ce que tu lances, puis « Je peux tester ? OUI · OUI + CORRIGE · NON ». Si `QA/PROGRESSION.md` ne contient pas encore ces choix, propose aussi le nombre d'agents (1 à 6) et le bilan (PRO ou FACILE).
3. **Attends la réponse. Sans oui explicite pour cette mise à jour, ne lance aucun test.** Cette règle passe avant toute habitude ou tout skill qui lance des tests automatiquement. Seule la compilation reste libre pendant le développement. Un verrou bloque aussi les commandes de test : ne cherche pas à le contourner.
4. Après un oui, lis `QA/MANDAT_RED_TEAM.md` une fois et exécute-le sans autre question : anciennes features, nouvelles features, attaques, ré-audit, rapport. Si ton outil a des sous-agents, lance `qa-red-team` avec une fiche courte par agent (`QA/EQUIPE.md`), sans dépasser le nombre choisi.
5. Après un non, note-le dans `QA/JOURNAL_QA.md` et ne présente pas la mise à jour comme testée.

Si l'utilisateur écrit « Lance la QA » ou « Run QA », c'est un OUI.

Pose la question et rends le rapport dans la langue de l'utilisateur. Une réponse équivalente dans sa langue compte (« yes », « yes + fix », « no »).
