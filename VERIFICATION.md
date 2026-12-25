# Vérification de Mosquito Simulator V3.1

La référence V3 est le commit `7e6fa53`, marqué `checkpoint-v3-avant-stabilisation`.
Les commandes de reproduction figurent dans le [README](README.md). Le jeu est autonome. Les outils ci-dessous ne sont nécessaires que pour les tests.

## Contrôles ciblés

| Situation reproduite dans la V3 | Contrôle de la V3.1 |
| --- | --- |
| Deux appuis sur Pause avant la prochaine image relançaient le jeu. | Un double appui laisse la partie en pause. La reprise conserve le temps de jeu. |
| Une touche maintenue pendant la pause déplaçait le moustique à la reprise. | Les commandes en pause restent sans effet. Z sur AZERTY déclenche la plongée. |
| Un doigt levé ou une interaction annulée laissait son identifiant actif. | Un test Chromium combine pilotage, frein et éclair, annule le geste puis tourne l’écran. |
| La récupération WebGL laissait le contexte indisponible. | Après perte et restauration forcées, le jeu attend la reprise avec la même vie, le même score et le même temps. |
| Une diversion pouvait déclencher un balayage traversant le joueur. | Les balayages normaux restent dangereux. Les attaques détournées visent un leurre. |
| Le temps dépassant la fin du palier était perdu. | La fraction restante est comptabilisée au palier suivant et aucun événement de durée négative ne démarre. |
| Un score ancien écrasait des records et des médailles enregistrés depuis le début de la partie. | Le test simule une mise à jour du stockage pendant une partie, puis vérifie la fusion des résultats. |
| Des cercles étaient coupés au format carré. L’ancrage de l’oreille pouvait se retrouver hors du cercle. | Le test compare les projections des six points sur trois formats, trois paliers et quatre coins du terrain. |

## Difficulté de Nightmare

Chaque délai correspond à 35 parties simulées avec le même générateur pseudo-aléatoire initialisé à 403. Les échecs sont comptabilisés au palier où la partie s’est terminée.

| Réaction | Échecs V3 par palier | Victoires V3 | Échecs V3.1 par palier | Victoires V3.1 |
| --- | --- | ---: | --- | ---: |
| 340 ms | 0 / 0 / 0 / 1 / 1 | 33 | 0 / 0 / 1 / 0 / 2 | 32 |
| 490 ms | 0 / 0 / 0 / 0 / 4 | 31 | 0 / 0 / 0 / 0 / 2 | 33 |
| 600 ms | 0 / 0 / 0 / 1 / 8 | 26 | 0 / 0 / 0 / 0 / 4 | 31 |
| 720 ms | 0 / 0 / 3 / 10 / 15 | 7 | 0 / 0 / 2 / 6 / 24 | 3 |

Les quotas et délais de base des attaques sont inchangés. Le profil le plus lent échoue plus souvent au dernier palier. Il reste à faire évaluer cette difficulté par des joueurs.

## Parties en temps réel

Chromium 156 et Playwright 1.62.1 ont exécuté deux Blitz dans la machine cloud avec SwiftShader. Le pilote automatisé contrôle le pointeur et le frein pendant que la boucle normale du jeu tourne. Les deux parties atteignent 60 secondes de simulation et se terminent sur une victoire au cinquième palier.

| Fenêtre | Adversaire | Piqûres | Score | Durée observée | Cadence moyenne du pilote |
| --- | --- | ---: | ---: | ---: | ---: |
| 844 × 390 | Le salarié | 34 | 77 250 | 60,05 s | 11,6 images/s |
| 390 × 844 | Le scientifique | 32 | 86 100 | 61,19 s | 8,6 images/s |

La cadence reste faible en rendu logiciel. Le jeu limite le rattrapage des images longues à 350 ms par image pour éviter une série de coups lors d’un blocage. La seconde mesure recouvre aussi une partie des simulations Node. Ces mesures ne permettent pas de prévoir les performances sur GPU physique.

Les événements tactiles sont émulés. Le test audio mesure la présence d’un signal dans Web Audio et le gain du mixage. La qualité sonore à l’écoute, le toucher sur téléphone réel, Safari, Firefox et les performances GPU restent à contrôler sur matériel.

## Tests accélérés et régressions

Les 48 contrôles supplémentaires de Node et les 50 de Chromium ont réussi. Les deux contrôles propres à Chromium portent sur le stockage. Les tests d’intégration ont aussi validé le fonctionnement sans stockage, sans audio et sans l’extension d’instanciation.

Dans Chromium, quatre Nightmare et trois Blitz accélérés se sont terminés sur une victoire. Ces parties couvrent les sept dormeurs et les cinq événements. La partie Endless a parcouru sept vagues complètes avant que le pilote cesse de diriger le moustique. La défaite attendue est survenue à la huitième vague. Les parties accélérées simulent le temps entre les rendus et ne servent pas à mesurer la cadence.
