# Mosquito Simulator • 3 AM

## Jouer

Ouvrir `index.html` dans un navigateur avec WebGL. Tout est inclus. Cliquer sur Jouer, choisir un mode et un dormeur, puis Voler. Les records sont locaux au navigateur et peuvent dépendre de l’emplacement du fichier.

- **Nightmare** enchaîne cinq paliers en trois minutes. Atteindre 5, 6, 7, 8 puis 9 cibles. Trois cibles de plus rendent une vie au changement de palier. Chaque victoire marque le dormeur comme vaincu. « Nuit suivante » passe au suivant. Tous restent sélectionnables.
- **Blitz** propose cinq paliers de 12 secondes sans quota. Survivre et marquer un maximum de points.
- **Endless** change de dormeur toutes les 25 secondes. Les attaques s’accélèrent après la cinquième vague jusqu’aux limites définies dans le jeu.

Les flèches, la souris ou le doigt guident le moustique. La profondeur est assistée. Z accélère l’approche, S recule face aux claques, Maj ou Frein stabilise presque trois secondes et Espace ou Éclair esquive. Échap suspend la partie et M coupe le son.

Rester dans un cercle. Le bras rapporte 100 points, le front 150, la joue 250, l’oreille 400, le nez 600 et la paupière 1 000. Les zones à forte valeur demandent davantage de précision. Les cibles utilisées reviennent après quelques secondes. Sortir du danger dans les 200 dernières millisecondes rapporte 250 points. Dans les 100 dernières, une esquive parfaite rapporte 500 points. Trois parfaites de suite déclenchent cinq secondes de frénésie.

## Organisation du dépôt

| Chemin | Contenu |
| --- | --- |
| [index.html](index.html) | Jeu autonome prêt à ouvrir dans un navigateur. |
| [src/](src/) | Modèle HTML, rendu WebGL, son, logique du jeu, interface et commandes. |
| [assets/](assets/) | Polices et sons intégrés au jeu lors de la compilation. |
| [build.cjs](build.cjs) | Script qui assemble les sources et les ressources dans `index.html`. |
| [tests/check.cjs](tests/check.cjs) | Tests de logique et simulations d’équilibrage. |
| [AGENTS.md](AGENTS.md) | Consignes de développement pour les agents. |
| [LIRE-MOI.txt](LIRE-MOI.txt) | Guide de démarrage pour la version ZIP. |

## Compiler et tester

Depuis la racine du dépôt, utiliser Node.js 18 ou plus récent. Aucune installation npm requise.

```sh
node build.cjs
node tests/check.cjs
node tests/check.cjs --balance
```

La troisième commande simule 140 parties. Chaque ligne donne le délai de réaction de référence en secondes, les défaites aux cinq paliers suivies des victoires, puis les coups reçus par palier. Les profils automatisés ne représentent pas des joueurs réels.

Le code modifiable se trouve dans `src`. Le script de compilation assemble les fichiers et les ressources dans `index.html`. Ne pas éditer le fichier généré à la main. Les polices Barlow Condensed et Nunito sont distribuées avec leurs licences dans le modèle HTML. Les deux sons PCM sont en mono 16 kHz signé 16 bits, petit-boutiste.

## Limites

Les réactions utilisent des bulles et des animations procédurales. Les personnages partagent une chambre dont les accessoires varient. Les tests de logique ne mesurent pas les performances réelles du navigateur. Avant publication, tester le son, les contrôles tactiles, la stabilité des images et la difficulté avec plusieurs joueurs.
