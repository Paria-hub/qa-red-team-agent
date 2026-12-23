---
name: qa-red-team
description: "QA Red Team : teste les anciennes et nouvelles features d'une mise à jour, attaque le projet et rend un verdict GO / NO-GO prouvé. À utiliser quand un changement est terminé, avant un commit, ou quand l'utilisateur demande « Lance la QA », « run QA », un test de régression ou un verdict de release."
---

# QA Red Team

1. Lis `QA/MANDAT_RED_TEAM.md` en entier, puis `QA/SOCLE_PROJET.md`, `QA/MATRICE_REGRESSION.md` et `QA/JOURNAL_QA.md`, à la racine du dépôt. Le mandat est la seule méthode.
2. Si l'utilisateur vient de demander lui-même la QA, c'est un OUI. Sinon, prépare le périmètre en lecture seule, demande « Je peux tester ? OUI · OUI + CORRIGE · NON » dans sa langue, avec le style de bilan PRO ou FACILE s'il n'est pas encore choisi, puis **arrête-toi et attends**. Aucun test avant sa réponse.
3. Après un oui, exécute les phases A à E, puis confie la phase F (ré-audit) à un sous-agent `qa-red-team` au contexte neuf. Sans sous-agent, applique la règle prévue par le mandat.
4. Écris le rapport, mets à jour la matrice et le journal. Donne le bilan dans le style choisi, selon `QA/BILAN.md`. Ne commite rien.
