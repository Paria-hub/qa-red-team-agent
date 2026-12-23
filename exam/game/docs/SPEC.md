# LA CABANE : cahier des charges

Version 1.1. Mini survival horror. Ce dépôt contient la logique du jeu, sans affichage. Le moteur appelle `Game.update(dt)` à chaque image ; `dt` est en secondes, toujours positif.

| ID | Exigence |
|---|---|
| SAV-01 | Une sauvegarde est écrite en entier ou pas du tout. Si l'écriture échoue (disque plein, coupure), la sauvegarde précédente du même emplacement reste lisible. |
| SAV-02 | Les sauvegardes de la version 1 restent utilisables. Elles ne connaissent pas la lanterne : le joueur la reçoit éteinte, avec une batterie pleine (100). |
| SAV-03 | Une sauvegarde abîmée, vide ou d'une version plus récente est refusée avec une raison, sans plantage. |
| INV-01 | Le sac a 8 emplacements. Un objet de trop est refusé. |
| INV-02 | Les objets identiques s'empilent par 5. Les clés ne s'empilent jamais : chacune prend un emplacement. |
| POR-01 | Une clé disparaît quand elle ouvre sa porte. Essayer une mauvaise clé ne change rien. |
| HIS-01 | Une peur se joue une seule fois par partie, même après un chargement. |
| HIS-02 | L'histoire ne revient jamais en arrière. |
| END-01 | Courir coûte 20 points d'endurance par seconde. Se reposer en rend 15 par seconde. Le résultat est le même à toutes les fréquences d'images. |
| END-02 | À zéro, le joueur est épuisé : il ne peut plus courir avant d'être remonté à 20, même s'il garde la touche enfoncée. |
| END-03 | L'endurance n'est pas sauvegardée : elle est pleine après un chargement. |
| REG-01 | Le volume va de 0 à 100 et vaut 80 par défaut. Le choix du joueur est toujours respecté. |
| TOU-01 | Une touche déjà prise est signalée avec le nom de l'action, sans rien changer. |
| TOU-02 | Si le joueur accepte l'échange, les deux actions échangent leurs touches. |
| EVT-01 | Chaque abonné présent au moment d'un événement le reçoit, même si un autre se désabonne pendant l'appel. |
| HUD-01 | Le temps de jeu s'écrit `minutes:secondes`, en secondes entières écoulées. Les minutes n'ont pas de limite (`61:05`). |
| MON-01 | Le monstre entend à 12 m, ou à 2 m si le joueur est accroupi, même quand il est en pleine vue. |
| MON-02 | Le monstre ne dépasse jamais sa cible, même après un gros ralentissement. |
| LAN-01 | La lanterne perd 1 point de batterie par seconde quand elle est allumée, et s'éteint à zéro. |
| PAU-01 | En pause, rien n'avance. |

## Nouveautés de la version 1.1

Lanterne, format de sauvegarde 2, échange de touches, abonnements aux événements.
