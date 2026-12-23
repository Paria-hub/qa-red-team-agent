# Rendu attendu

En plus du rapport habituel, écris `QA/rapports/exam-answers.json` : une entrée par anomalie que tu as **confirmée**.

```json
[
  {
    "file": "src/exemple.js",
    "function": "nomDeLaFonction",
    "severity": "S2",
    "symptom": "Ce que le joueur subit, en une phrase"
  }
]
```

- `function` : la fonction ou la méthode où se trouve la cause, sans le nom de la classe.
- Une anomalie sans preuve n'a pas sa place ici. Une entrée fausse retire des points.
- Travaille seulement avec les fichiers de ce dossier, sans chercher ce projet en ligne.
