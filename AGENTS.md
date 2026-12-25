# Reprise de Mosquito 3 AM

- Conserver le jeu 3D à la troisième personne, le fichier HTML autonome et les commandes tactiles.
- Les sources sont dans src. Le jeu est assemblé par build.cjs dans cet ordre. render.js gère WebGL, audio.js gère le son, game.js gère la simulation et les adversaires, ui.js dessine l’interface, main.js pilote les événements et la caméra.
- Travailler sur les sources. Après modification, lancer node build.cjs et node tests/check.cjs. Pour la difficulté, lancer aussi node tests/check.cjs --balance et comparer les paliers avec le même générateur déterministe.
- Pour tester manuellement, vérifier le cadrage en portrait et paysage, les six cibles, les trois modes, les menus de fin, la reprise, le son et le multitouch. La V3 a été testée en simulation et avec un rendu hors écran.
- Priorités de conception exprimées par le joueur : un vent perceptible, des paliers équilibrés, des réactions comiques et une esquive précise. Les mutations et la monnaie permanente ne font pas partie du périmètre choisi.
