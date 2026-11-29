# Architecture

| Fichier | Rôle |
|---|---|
| [`src/index.js`](../src/index.js) | Point d’entrée Vue et cycle `onLoad` / `onUnload` |
| [`src/viewer-hook.js`](../src/viewer-hook.js) | Interception de `makeViewerObj`, suivi par store, restauration et diagnostics |
| [`src/customize.js`](../src/customize.js) | Transformation des objets de présentation |
| [`src/button-mapping.js`](../src/button-mapping.js) | Référence des identifiants, inscriptions et libellés |
| [`src/config.js`](../src/config.js) | Identité et packs ciblés, activation des diagnostics |
| [`scripts/`](../scripts) | Aperçu, packaging et gestion du ZIP utilisateur |
| [`tests/`](../tests) | Contrats JavaScript et essais PowerShell |

`onLoad` obtient le store via `@/services/controls`. L’interception transmet le contexte d’appel et les arguments à la méthode native. Elle relit ensuite `store.controllers` pour reconnaître le périphérique au moment du rendu. Un registre privé par symbole empêche une deuxième interception sur le même store. Le déchargement restaure la méthode précédente si l’interception est au sommet. Si une fonction tierce s’est intercalée, le déchargement la conserve et l’ancienne interception relaie les appels sans les transformer.

Pour un bouton connu du périphérique cible, la transformation copie l’objet, renseigne `control` et `ownLabel` et retire le cache `controlSegments`. BeamNG reconstruit les segments au rendu. Le parcours récursif traite `variants` et `multiControls`. Il conserve les références des objets et branches inchangés, ainsi que les propriétés graphiques et l’action originale. Les métadonnées d’un périphérique peuvent arriver après le chargement du mod. Le premier appel qui les voit peut alors appliquer les libellés.

## Réglages

Modifier `label` dans `src/button-mapping.js` pour personnaliser une inscription. Utiliser la clé numérique sans préfixe pour un bouton et garder la clé POV pour une direction. Régénérer l’aperçu, lancer les tests et reconstruire le ZIP. Les tests de référence couvrent les libellés physiques du P1 V2 et doivent évoluer avec une modification voulue de cette référence.

Dans `src/config.js`, passer `diagnostics` à `true` pour journaliser le chargement, le déchargement et le premier affichage de chaque couple périphérique/bouton dans la console Vue. La distribution par défaut désactive ces notifications.
