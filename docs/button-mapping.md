# Correspondance physique des boutons

L’[aperçu local](../preview/index.html) présente les 20 associations avec l’identifiant BeamNG, l’inscription physique, le libellé de secours et le SVG sur fonds clair et sombre. Il est généré depuis [`src/button-mapping.js`](../src/button-mapping.js). Les SVG monochromes sont des interprétations des inscriptions relevées sur le volant.

`button4` est la palette droite. L’inputmap fourni par BeamNG lui attribue `shiftUp`. `button5` est la palette gauche et reçoit `shiftDown`. Les autres associations proviennent du relevé sur le volant fourni par l’utilisateur. Le libellé suit l’inscription physique, même si l’action change. Par exemple, `button10` conserve `↑` pour une affectation au klaxon.

Les boutons acceptent `button9`, `"9"` et `9`. Les directions du joystick utilisent `rpov`, `lpov`, `dpov` et `upov`. Le rendu générique du jeu s’applique aux boutons inconnus.

`button27` est la clé plate du menu de réglages Fanatec, d’après le relevé de l’utilisateur dans BeamNG.

## Packs CSL GT3 et MOZA

Les correspondances de ces quatre packs ont été déduites hors jeu. Elles n’ont pas été contrôlées dans BeamNG avec les jantes concernées. Le P1 V2 a fait l’objet d’un relevé en jeu par l’utilisateur.

Dans **Wheel Hub → Profils → Affecter**, sélectionner la base, choisir la jante, puis cliquer sur **Appliquer**. La base identifie les modèles compatibles. Le choix de la jante est manuel. BeamNG conserve son affichage d’origine pour les entrées sans correspondance.

Le schéma reprend la disposition de face de chaque jante. Un clic sur un point ouvre le détail de la commande et ses actions lorsque son identifiant est disponible. Les commandes visibles dont l’identifiant reste à confirmer sont sélectionnables, notamment le clic du FunkySwitch du CSL GT3. Sur l’ESX, les deux palettes sont représentées une seule fois. LB et RB sont leurs désignations en mode Xbox et restent visibles dans le tableau du profil. [FAQ Xbox de MOZA](https://support.mozaracing.com/en/support/solutions/articles/70000663979-xbox%E4%B8%8A%E7%9A%84%E5%B8%B8%E8%A7%81%E9%97%AE%E9%A2%98)

- **Fanatec CSL Steering Wheel GT3**. Sur la base `00200EB7`, le pack est proposé avec `fanatec_generic`, `fanatec_p1_v2` ou `ps_wheel_fanatec`. Le tableau PC du constructeur est converti en indices BeamNG en soustrayant 1, comme pour les palettes du P1 V2 et du profil Fanatec d’usine. Le FunkySwitch, les bascules, les sélecteurs rotatifs et le bouton de réglages restent à contrôler. [Guide Fanatec](https://www.fanatec.com/eu/en/explorer/products/steering-wheel/csl-sw-gt3-s/)
- **MOZA ES Lite · R3 PC** et **MOZA ES · R5**. Le relevé ES Lite reprend la numérotation du schéma ES. Les profils d’usine R3 (`0005346E`) et R5 (`0004346E`) associent les palettes aux entrées `button12` et `button13`, soit 1 de moins que les numéros 13 et 14 du constructeur. BeamNG précise que le profil R5 a été configuré avec une jante CS V2. La croix reste à contrôler dans ses différents modes. [Guide de numérotation MOZA](https://support.mozaracing.com/en/support/solutions/articles/70000679639-button-numbering-guide) · [Relevé ES Lite](https://www.reddit.com/r/moza/comments/1y8ehgo/es_lite_steering_wheel_buttons_vs_number_made/) · [Compatibilité BeamNG](https://docs.beamng.com/support/hardware/)
- **MOZA ESX · R3 Xbox**. Le pack cible la base R3 en mode PC DirectInput et utilise le schéma ESX avec les inscriptions de la jante. La croix et les commandes LB/RB restent à contrôler. Les entrées XInput conservent l’affichage du jeu. [Guide de numérotation MOZA](https://support.mozaracing.com/en/support/solutions/articles/70000679639-button-numbering-guide) · [MOZA ESX](https://mozaracing.com/products/esx-steering-wheel)
