# Consignes pour toutes les IA

Réponds à l'utilisateur dans sa langue, simplement.

## Avant de travailler

Lis directement ce qui concerne la tâche, sans demander à l'utilisateur de le résumer :

- `CLAUDE.md` et les autres fichiers de consignes du projet.
- La documentation : cahier des charges, conception, README, prompts, workflow, conventions.
- `.github/workflows/` et tout fichier de spec ou de workflow présent.

Si un de ces documents manque (workflow, framework, cahier des charges, conventions, maintenabilité, composants…), crée-le directement à partir du chat et du projet, selon `QA/SOCLE_PROJET.md`. Mets à jour ceux que ton changement rend faux.

L'utilisateur valide avant tout commit.

Plusieurs chats peuvent travailler dans ce dossier en même temps : ne change pas de branche et n'annule pas des changements que tu n'as pas faits.

## QA Red Team : obligatoire à chaque mise à jour

Dès qu'un changement dans le code, les assets, les dépendances ou les réglages est terminé, et avant de proposer un commit :

1. Lis `QA/MANDAT_RED_TEAM.md` en entier, puis `QA/MATRICE_REGRESSION.md`.
2. Prépare le périmètre en lecture seule, puis demande **une seule fois** : « Je peux tester ? OUI · OUI + CORRIGE · NON ».
3. **Attends la réponse. Sans oui explicite pour cette mise à jour, ne lance aucun test.** Cette règle passe avant toute habitude ou tout skill qui lance des tests automatiquement. Seule la compilation reste libre pendant le développement.
4. Après un oui, exécute tout le mandat sans autre question : anciennes features, nouvelles features, attaques, ré-audit, rapport.
5. Après un non, note-le dans `QA/JOURNAL_QA.md` et ne présente pas la mise à jour comme testée.

Si l'utilisateur écrit « Lance la QA », c'est un OUI.
