# Mosquito Simulator • 3 AM — V3.1 Stable

## Jouer

Ouvrir `index.html` dans un navigateur avec WebGL. Tout est inclus. Cliquer sur Jouer, choisir un mode et un dormeur, puis Voler. Les records sont locaux au navigateur et peuvent dépendre de l’emplacement du fichier.

- **Nightmare** enchaîne cinq paliers en trois minutes. Atteindre 5, 6, 7, 8 puis 9 cibles. Trois cibles de plus rendent une vie au changement de palier. Chaque victoire marque le dormeur comme vaincu. « Nuit suivante » passe au suivant. Tous restent sélectionnables.
- **Blitz** propose cinq paliers de 12 secondes sans quota. Survivre et marquer un maximum de points.
- **Endless** change de dormeur toutes les 25 secondes. Les attaques s’accélèrent après la cinquième vague jusqu’aux limites définies dans le jeu.

Les flèches, la souris ou le doigt guident le moustique. La profondeur est assistée. Z accélère l’approche, S recule face aux claques, Maj ou Frein stabilise presque trois secondes et Espace ou Éclair esquive. Échap suspend la partie et M coupe le son.

Rester dans un cercle. Le bras rapporte 100 points, le front 150, la joue 250, l’oreille 400, le nez 600 et la paupière 1 000. Les zones à forte valeur demandent davantage de précision. Les cibles utilisées reviennent après quelques secondes. Sortir du danger dans les 200 dernières millisecondes rapporte 250 points. Dans les 100 dernières, une esquive parfaite rapporte 500 points. Trois parfaites de suite déclenchent cinq secondes de frénésie.

## Changements de la V3.1

Voir le [rapport de vérification](VERIFICATION.md) pour les scénarios reproduits, les mesures et les limites.

- Le jeu projette les six points du modèle 3D sur le même plan que le pointeur et les collisions. Le cadrage tient compte de la profondeur.
- La pause libère les commandes et coupe le son. Une perte du contexte WebGL suspend la partie et la reconstruction des ressources permet de reprendre.
- Les éclairs restent dans la zone de vol. Les attaques détournées par une invasion ne balayent plus la pièce. Les transitions conservent la fraction de seconde restante.
- Le navigateur conserve le meilleur score déjà enregistré et les médailles. Rejouer en Endless reprend avec le dormeur initial.
- Le rendu regroupe les formes similaires quand WebGL le permet. Si la cadence baisse, le jeu réduit la résolution 3D tout en gardant les textes nets.

## Organisation du dépôt

| Chemin | Contenu |
| --- | --- |
| [index.html](index.html) | Jeu autonome prêt à ouvrir dans un navigateur. |
| [src/](src/) | Modèle HTML, rendu WebGL, son, logique du jeu, interface et commandes. |
| [assets/](assets/) | Polices et sons intégrés au jeu lors de la compilation. |
| [build.cjs](build.cjs) | Script qui assemble les sources et les ressources dans `index.html`. |
| [tests/check.cjs](tests/check.cjs) | Tests de logique et simulations d’équilibrage. |
| [tests/regressions.js](tests/regressions.js) | Scénarios communs aux tests Node et Chromium. |
| [tests/browser.cjs](tests/browser.cjs) | Intégration WebGL, Web Audio, stockage, entrées et parties automatisées. |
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

### Tests facultatifs dans Chromium

Les tests navigateur demandent Playwright et Chromium. Si nécessaire, lancer `npm install --no-save --package-lock=false playwright` et `npx playwright install chromium`. Le script utilise `CHROMIUM_PATH`, puis le binaire système `/usr/bin/chromium` s’il existe, sinon celui de Playwright.

```sh
node tests/browser.cjs
node tests/browser.cjs --runs
node tests/browser.cjs --live
```

La première commande vérifie notamment les menus, le signal audio, les commandes tactiles, le cadrage et la restauration WebGL. Elle utilise un profil de navigateur isolé et charge le HTML local en mémoire.

Le mode `--runs` fait avancer la simulation par pas de 1/30 s dans Chromium. Le pilote vise les cibles et évite les attaques. Il ne modifie ni le score ni les vies. Le scénario Endless cesse de piloter après sept vagues pour atteindre le menu de défaite. Le mode `--live` lance deux Blitz avec la boucle de rendu normale, en paysage puis en portrait. Le rendu de ces tests utilise SwiftShader.

## Limites

Les réactions utilisent des bulles et des animations procédurales. Les personnages partagent une chambre dont les accessoires varient. Les tests de logique ne mesurent pas les performances réelles du navigateur. Avant publication, tester le son, les contrôles tactiles, la stabilité des images et la difficulté avec plusieurs joueurs.
