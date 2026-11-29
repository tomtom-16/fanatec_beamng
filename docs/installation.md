# Installer et retirer la version 0.1

La méthode proposée utilise un ZIP à la racine du dossier utilisateur `mods`. La prise en charge de ce format est documentée par BeamNG. Le chargement du point d’entrée Vue de ce ZIP reste à vérifier sur la version installée. [Installation manuelle des mods BeamNG](https://documentation.beamng.com/tutorials/mods/installing-mods/)

## Préparer l’essai

1. Vérifier le dossier utilisateur et le pack avec `./scripts/diagnose.ps1`. La cible utilise `fanatec_generic` ou `fanatec_p1_v2`. Le profil actuel est déjà compatible. Pour un profil d’origine qui utilise `ps_wheel_fanatec`, l’activation via un pack compatible reste un changement de configuration à traiter séparément après sauvegarde et accord.
2. Fermer BeamNG. Si le prototype `fanatec_test` est présent, déplacer son `index.js` hors de `ui/ui-vue/mods` après accord de l’utilisateur et vérification de la sauvegarde locale. Les deux versions interceptent la même méthode et risquent de remapper deux fois les libellés numériques. Le script détecte le prototype installé dans Steam.
3. Construire le ZIP avec `./scripts/build.ps1`. Pour un build de validation, activer `diagnostics` dans `src/config.js` avant de construire.
4. Examiner la destination avec `./scripts/install.ps1 -WhatIf`, puis exécuter `./scripts/install.ps1` une fois le déploiement autorisé. La pose manuelle équivalente consiste à copier le ZIP sans l’extraire dans `<dossier utilisateur>/mods/fanatec_p1_v2_imagepack.zip`.

Les scripts lisent `installPath` et `userFolder` dans l’INI du lanceur et utilisent le dossier `current` par défaut. Passer `-UserPath` pour une session lancée avec un chemin différent, et `-GamePath` pour désigner explicitement l’installation à protéger. Aucun droit administrateur n’est requis pour le ZIP utilisateur. L’installation refuse de remplacer un fichier différent à la destination. [Détection du dossier utilisateur et de la version](https://documentation.beamng.com/support/version/)

## Vérifier dans BeamNG

1. Lancer le jeu avec les mods activés et vérifier la présence du ZIP dans le gestionnaire. Avec les diagnostics activés, chercher `[Fanatec P1 V2 FR] Pack texte actif.` dans la console Vue ou le journal de la session.
2. Contrôler les libellés `VUE`, `PAL+`, `PAL−`, `J→` et un bouton à libellé numérique dans les écrans de commandes concernés et dans une indication en jeu. Vérifier aussi une combinaison, un bouton non répertorié, un axe, et une indication clavier ou manette.
3. Décharger le mod via le panneau de débogage Vue ou désactiver le ZIP et redémarrer. Vérifier que l’affichage redevient générique. Si le point d’entrée ne se charge pas, recueillir le journal et le statut du mod avant d’envisager une autre méthode.

## Revenir à l’état précédent

Fermer le jeu et exécuter `./scripts/uninstall.ps1 -WhatIf` pour simuler la désinstallation. Exécuter `./scripts/uninstall.ps1` pour déplacer le ZIP hors de `mods` vers `fanatec-p1-v2-backups` dans le dossier utilisateur. Le script compare l’empreinte au ZIP de distribution. Si le ZIP a été créé à partir d’une autre version ou configuration, passer son archive d’origine avec `-Archive`. `00200eb7.diff` et les autres fichiers de réglage restent intacts pendant le cycle.

Pour retrouver le prototype texte, remettre son `index.js` sauvegardé à son emplacement initial après accord. Le premier redémarrage confirme le retour de ses libellés. La copie locale initiale se trouve sous `.local-backups/fanatec_test.index.js`.
