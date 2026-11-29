# Correspondance physique des boutons

L’[aperçu local](../preview/index.html) présente les 20 associations avec l’identifiant BeamNG, l’inscription physique, le libellé de secours et le SVG sur fonds clair et sombre. Il est généré depuis [`src/button-mapping.js`](../src/button-mapping.js). Les SVG monochromes sont des interprétations des inscriptions relevées sur le volant.

`button4` est la palette droite. L’inputmap fourni par BeamNG lui attribue `shiftUp`. `button5` est la palette gauche et reçoit `shiftDown`. Les autres associations proviennent du relevé sur le volant fourni par l’utilisateur. Le libellé suit l’inscription physique, même si l’action change. Par exemple, `button10` conserve `↑` pour une affectation au klaxon.

Les boutons acceptent `button9`, `"9"` et `9`. Les directions du joystick utilisent `rpov`, `lpov`, `dpov` et `upov`. Le rendu générique du jeu s’applique aux boutons inconnus.

`button27` est la clé plate du menu de réglages Fanatec, d’après le relevé de l’utilisateur dans BeamNG.
