# Architecture

| Fichier | Rôle |
|---|---|
| [`src/index.js`](../src/index.js) | Point d’entrée Vue et cycle `onLoad` / `onUnload` |
| [`src/viewer-hook.js`](../src/viewer-hook.js) | Interception de `makeViewerObj`, suivi par store, restauration et diagnostics |
| [`src/customize.js`](../src/customize.js) | Transformation des objets de présentation |
| [`src/button-mapping.js`](../src/button-mapping.js) | Référence des identifiants, inscriptions et libellés |
| [`src/config.js`](../src/config.js) | Ciblage, mode d’affichage, sélection des pictogrammes et diagnostics |
| [`src/pictograms.js`](../src/pictograms.js) et [`src/icons/`](../src/icons) | Chargement des SVG et feuille de style du mod |
| [`src/wheel-panel.js`](../src/wheel-panel.js) | Interface commune à l’aperçu et au panneau BeamNG |
| [`src/beamng-wheel-ui.js`](../src/beamng-wheel-ui.js) | Accès depuis les options de commandes et gestion du focus clavier |
| [`src/wheel-language.js`](../src/wheel-language.js) | Textes du panneau en français et en anglais |
| [`src/wheel-profiles.js`](../src/wheel-profiles.js) | Sélection des profils, pictogrammes personnalisés et stockage local |
| [`src/beamng-wheel-data.js`](../src/beamng-wheel-data.js) et [`src/wheel-bindings.js`](../src/wheel-bindings.js) | Adaptateur du store et regroupement des actions par bouton |
| [`scripts/`](../scripts) | Aperçu, packaging et gestion du ZIP utilisateur |
| [`tests/`](../tests) | Contrats JavaScript et essais PowerShell |

`onLoad` obtient le store via `@/services/controls`. L’interception transmet le contexte d’appel et les arguments à la méthode native. Elle relit ensuite `store.controllers` pour reconnaître le périphérique au moment du rendu. Un registre privé par symbole empêche une deuxième interception sur le même store. Le déchargement restaure la méthode précédente si l’interception est au sommet. Si une fonction tierce s’est intercalée, le déchargement la conserve et l’ancienne interception relaie les appels sans les transformer.

Pour un bouton connu du périphérique cible, la transformation copie l’objet, renseigne `control` et `ownLabel` et retire le cache `controlSegments`. BeamNG reconstruit les segments au rendu. Le parcours récursif traite `variants` et `multiControls`. Il conserve les références des objets et branches inchangés, ainsi que les propriétés graphiques et l’action originale. Les métadonnées d’un périphérique peuvent arriver après le chargement du mod. Le premier appel qui les voit peut alors appliquer les libellés.

Pour chaque SVG, le mod lit la ressource depuis le système de fichiers virtuel, la convertit en URL de données et la fait décoder par le navigateur. Lorsque les règles de style sont également installées, un ensemble réactif signale à `BngBinding` que son segment peut recevoir la classe du pictogramme. Le segment prêt s’affiche seul et le mod retire `labelIcon` de la copie. Le masque reprend `currentColor` et le texte du segment reste accessible. Les boutons dont le SVG échoue gardent le rendu texte natif avec leur `labelIcon` d’origine. Le déchargement interrompt les requêtes, vide l’ensemble et retire la feuille de style.

Le point d’entrée Vue ajoute la ligne **Wheel Hub** après **Matériel**. Lorsqu’elle est sélectionnée, le panneau occupe la zone de contenu des options. Un clic sur une catégorie du jeu, un changement de sélection ou le démontage des options rétablit le contenu natif. Le pont Lua de BeamNG active la saisie clavier du navigateur intégré au focus du champ de nom et la désactive lorsque le champ perd le focus ou que le panneau est quitté. Wheel Hub demande les affectations à l’ouverture et via **Actualiser** avec `core_input_bindings.notifyUI`. Le panneau reçoit les mises à jour via `InputBindingsChanged`, identifie les affectations par `devname` et traduit les titres avec la langue de BeamNG. Une liste de commandes reçue et vide permet d’afficher « Aucune action ». En l’absence de données pour le périphérique, le panneau affiche « Indisponible ». L’aperçu utilise des actions simulées.

Les associations, les profils personnalisés et le choix de langue sont stockés sous la clé historique `mon-volant.profiles.v1`. Un volant unique est reconnu par son VID/PID et son nom. Si deux volants ont la même identité, leurs associations restent séparées pendant la session tant que les objets de contrôleur restent stables. Les boutons ajoutés sont stockés par profil et fusionnés avec ceux du pack dans Wheel Hub. Le panneau et le hook utilisent le même filtre de compatibilité par type de périphérique, VID/PID et pack d’images BeamNG. Le hook consulte le profil sélectionné pour résoudre les libellés et les pictogrammes dans `BngBinding`. Lors du chargement des profils existants, les anciennes clés des pictogrammes personnalisés sont converties vers les clés actuelles.

## Réglages

Modifier `label` dans `src/button-mapping.js` pour personnaliser une inscription. Utiliser la clé numérique sans préfixe pour un bouton et garder la clé POV pour une direction. Régénérer l’aperçu, lancer les tests et reconstruire le ZIP. Les tests de référence couvrent les libellés physiques du P1 V2 et doivent évoluer avec une modification voulue de cette référence.

Dans `src/config.js`, `displayMode: "pictogrammes"` affiche les SVG. Choisir `"texte"` pour reprendre l’affichage de la 0.1. Avec `pictogramButtons: null`, tous les boutons connus sont candidats. Passer `pictogramButtons: ["1"]` pour isoler l’essai de l’œil. Les autres boutons gardent alors leur libellé.

Passer `diagnostics` à `true` pour journaliser le chargement, le déchargement, les SVG prêts ou indisponibles et le premier affichage de chaque couple périphérique/bouton. La distribution par défaut désactive ces notifications.
