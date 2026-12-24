# Robot joueur

Il joue avec les vraies touches et garde le plus court chemin vers chaque problème. Il demande Node.js 20 ou plus, et c'est un test : il attend donc l'accord de l'utilisateur.

```powershell
node QA/robot/robot.js
```

| Joueur | Comment il joue |
|---|---|
| `presse` | Va très vite, martèle la même touche |
| `perdu` | Garde une direction, attend, revient |
| `maladroit` | Appuie n'importe où, sur un PC lent, avec des accidents (coupure de courant) |
| `curieux` | Essaie dans chaque lieu ce qu'il a le moins essayé |

Il signale un crash, un jeu figé, et tout ce que l'adaptateur vérifie : blocage, sortie de carte, sauvegarde perdue. Même graine, même partie : chaque problème donne un code `--replay` pour le revoir.

Options : `--games 200`, `--steps 1500`, `--seconds 40`, `--seed 1`, `--profile curieux`, `--adapter <fichier>`. Résultat : 0 rien trouvé, 1 problème trouvé, 2 le robot n'a pas pu jouer.

## Brancher un jeu

Écris `QA/robot/adapter.js`. Chaque fonction peut être `async`.

```js
module.exports = {
  name: 'Mon jeu',
  inputs: ['Left', 'Right', 'E', 'Escape'],  // les vraies touches
  accidents: ['Coupure de courant'],         // facultatif, joueur maladroit seulement
  start(seed) {},             // une partie neuve, avec des sauvegardes de test ; rend « world »
  press(world, key, dt) {},   // appuie, puis avance d'une image de dt secondes ; key vaut null pour attendre
  problems(world) {},         // les phrases des règles cassées, sans chiffre qui change
  place(world) {},            // facultatif : où est le joueur ou quel écran est ouvert
  finished(world) {},         // facultatif : vrai quand le jeu est fini
  setup(seed) {},             // facultatif : le départ particulier de cette graine
  stop(world) {},             // facultatif : range derrière lui
};
```

Trois règles pour un bon adaptateur :

1. **Passe par la touche, pas par la fonction.** `press` envoie E au jeu. Il n'appelle jamais `door.Open()`.
2. **Garde ta propre vérité.** Note ce que le joueur a vécu à part, puis compare avec ce que dit le jeu.
3. **Vérifie des règles, pas des positions** : « une clé utile existe toujours », « une peur ne se rejoue pas », « le joueur est dans la carte ».

Avant de croire ses résultats, lance-le sur une version saine : il ne doit rien signaler, et finir au moins une partie.

## Unity : ce que je propose

Pas encore construit. Le même robot, avec un pont en C# actif seulement dans l'éditeur :

| Besoin | Solution |
|---|---|
| Vraies touches | Un clavier et une manette virtuels de l'Input System (`InputSystem.AddDevice`, `QueueStateEvent`) |
| Images identiques à chaque fois | `Time.captureDeltaTime`, réglé sur le `dt` du robot |
| Sauvegardes du joueur intactes | Un dossier de sauvegarde temporaire, comme dans les tests |
| Dialogue avec le robot | Trois commandes : démarrer, appuyer, observer |

La physique de Unity n'est pas toujours identique au détail près. Un problème qui ne revient pas est donc signalé comme **soupçon**. Compte aussi une vitesse bien plus lente que sur un jeu sans affichage.

## Limites

- Il trouve seulement ce que l'adaptateur sait vérifier. Il ne juge ni la peur, ni l'ennui, ni la beauté.
- Rien trouvé ne veut pas dire rien à trouver.
