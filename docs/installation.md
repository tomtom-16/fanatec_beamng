# Installer et retirer le mod

La méthode utilise un ZIP à la racine du dossier utilisateur `mods`. Sur BeamNG `0.40.6.0.312033`, le journal confirme le chargement du point d’entrée Vue et des 19 SVG de la 0.2.1 depuis ce dossier. [Installation manuelle des mods BeamNG](https://documentation.beamng.com/tutorials/mods/installing-mods/)

## Préparer l’essai

1. Vérifier le dossier utilisateur et le pack avec `./scripts/diagnose.ps1`. Pour le P1 V2, l’activation automatique utilise `fanatec_generic` ou `fanatec_p1_v2`. Le CSL GT3 peut également être sélectionné manuellement avec le pack d’origine `ps_wheel_fanatec`.
2. Fermer BeamNG. Si le prototype `fanatec_test` est présent, déplacer son `index.js` hors de `ui/ui-vue/mods` après accord de l’utilisateur et vérification de la sauvegarde locale. Les deux versions interceptent la même méthode et risquent de remapper deux fois les libellés numériques. Le script détecte le prototype installé dans Steam.
3. Construire le ZIP avec `./scripts/build.ps1`. Pour un build de validation, activer `diagnostics` dans `src/config.js` avant de construire. Pour commencer avec l’œil seul, régler aussi `pictogramButtons: ["1"]`.
4. Examiner la destination avec `./scripts/install.ps1 -WhatIf`, puis exécuter `./scripts/install.ps1` une fois le déploiement autorisé. La pose manuelle équivalente consiste à copier le ZIP sans l’extraire dans `<dossier utilisateur>/mods/fanatec_p1_v2_imagepack.zip`.

Pour passer de la 0.1 à la 0.2, désinstaller d’abord la 0.1 avec le ZIP qui a servi à sa pose. Pour la version locale de diagnostic, utiliser `./scripts/uninstall.ps1 -Archive ./dist/fanatec_p1_v2_imagepack-0.1.0-diagnostic.zip`. Le script conserve cette archive hors de `mods`.

Les scripts lisent `installPath` et `userFolder` dans l’INI du lanceur et utilisent le dossier `current` par défaut. Passer `-UserPath` pour une session lancée avec un chemin différent, et `-GamePath` pour désigner explicitement l’installation à protéger. Aucun droit administrateur n’est requis pour le ZIP utilisateur. L’installation refuse de remplacer un fichier différent à la destination. [Détection du dossier utilisateur et de la version](https://documentation.beamng.com/support/version/)

## Vérifier la 0.4.1 dans BeamNG

1. Après accord, installer le ZIP de la 0.4.1 dans le dossier utilisateur. Si la 0.4.0 est installée, la sauvegarder avec `./scripts/uninstall.ps1 -Archive ./dist/fanatec_p1_v2_imagepack-0.4.0.zip`. Pour une autre version, indiquer son ZIP d’origine.
2. Dans **Options → Contrôles**, ouvrir **Wheel Hub** sur la ligne sous **Matériel** et vérifier que le panneau s’affiche à droite du sous-menu. Passer dans **Générales**, puis revenir dans **Wheel Hub**. Sélectionner le P1 V2 et comparer la liste à celle de **Générales** pour un bouton affecté, un bouton libre et une combinaison. Vérifier aussi le bouton **Actualiser**.
3. Dans **Profils → Créer**, créer un profil personnalisé à partir du modèle P1 V2. Dans **Profils → Gérer**, ouvrir la liste des icônes de l’œil et vérifier les pictogrammes affichés à côté des libellés avant de faire un choix. Dans **Profils → Affecter**, choisir ce profil pour le P1 V2 et l’appliquer. Confirmer la nouvelle icône dans une indication de commande qui utilise `BngBinding`. Refaire l’essai après reconnexion et redémarrage. Si BeamNG présente deux instances indiscernables, vérifier le choix par instance pendant la session.
4. Pour chaque CSL GT3 ou MOZA disponible, appliquer le profil de la jante dans Wheel Hub et comparer les libellés du schéma aux entrées de **Matériel**. Cliquer sur un point, puis utiliser **Appuie pour identifier** sur la même commande physique et comparer le point surligné et l’identifiant reçu. Relever le modèle, le mode, le VID/PID et le pack visible. Tester séparément les directions, les sélecteurs et les palettes. Les correspondances issues des sources sont détaillées dans la [documentation des boutons](button-mapping.md).
5. Pour le P1 V2, sélectionner l’œil sur le schéma et comparer le détail au tableau. Relancer **Appuie pour identifier** pour un bouton affecté, un bouton libre et une direction du joystick. Vérifier la ligne surlignée, puis ouvrir le formulaire d’ajout pour un bouton hors profil. Tourner le volant et actionner une pédale pendant l’écoute pour vérifier le filtrage des axes. Tester aussi l’annulation et la sortie de Wheel Hub pendant l’écoute.

## Vérifier le rendu P1 V2

1. Lancer le jeu avec les mods activés et vérifier la présence du ZIP dans le gestionnaire. Avec les diagnostics activés sur la 0.2, chercher `[Fanatec P1 V2 FR] Pack actif (pictogrammes).` et `[Fanatec P1 V2 FR] SVG prêt (button1.svg).` dans la console système ou dans `beamng.log`. Avec le mode texte, l’activation indique `Pack actif (texte).`.
2. Dans **Options → Contrôles → Associations**, chercher **Caméra suivante** et contrôler le pictogramme de l’œil. Le mode texte doit afficher `VUE`. Vérifier des indications en jeu, une combinaison, un bouton non répertorié, un axe, et une indication clavier ou manette.
3. Décharger le mod via le panneau de débogage Vue ou désactiver le ZIP et redémarrer. Vérifier que l’affichage redevient générique. Si le point d’entrée ne se charge pas, recueillir le journal et le statut du mod avant d’envisager une autre méthode.

## Revenir à l’état précédent

Fermer le jeu et exécuter `./scripts/uninstall.ps1 -WhatIf` pour simuler la désinstallation. Exécuter `./scripts/uninstall.ps1` pour déplacer le ZIP hors de `mods` vers `fanatec-p1-v2-backups` dans le dossier utilisateur. Le script compare l’empreinte au ZIP de distribution. Si le ZIP a été créé à partir d’une autre version ou configuration, passer son archive d’origine avec `-Archive`. `00200eb7.diff` et les autres fichiers de réglage restent intacts pendant le cycle.

Pour retrouver le prototype texte, remettre son `index.js` sauvegardé à son emplacement initial après accord. Le premier redémarrage confirme le retour de ses libellés. La copie locale initiale se trouve sous `.local-backups/fanatec_test.index.js`.
