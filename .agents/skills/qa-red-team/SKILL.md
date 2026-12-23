---
name: qa-red-team
description: "QA Red Team : teste les anciennes et nouvelles features d'une mise à jour, attaque le projet et rend un verdict GO / NO-GO prouvé. À utiliser quand un changement est terminé, avant un commit, ou quand l'utilisateur demande « Lance la QA », « run QA », un test de régression ou un verdict de release."
---

# QA Red Team

1. Si l'utilisateur vient de demander lui-même la QA, c'est un OUI : passe à l'étape 3.
2. Sinon, prépare le périmètre avec ce que tu sais déjà de ce chat, ou avec la note de `QA/RELAIS.md`, et les lignes utiles de `QA/MATRICE_REGRESSION.md`. Envoie le message « 🔴 QA RED TEAM » décrit dans `AGENTS.md`, puis **arrête-toi et attends**. Aucun test avant la réponse.
3. Après un oui, lis `QA/MANDAT_RED_TEAM.md` une fois : c'est la seule méthode. N'ouvre les autres fichiers de `QA/` qu'au moment où il le demande.
4. Respecte le nombre d'agents noté dans `QA/PROGRESSION.md` (2 par défaut). Donne à chaque sous-agent `qa-red-team` une fiche courte, comme dans `QA/EQUIPE.md`. Ne lui fais pas relire toute la méthode.
5. Écris le rapport, mets à jour la matrice, le journal et la mémoire des bugs. Donne le bilan dans le style choisi. Ne commite rien.
