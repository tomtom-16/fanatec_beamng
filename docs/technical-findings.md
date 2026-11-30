# Constats techniques sur BeamNG.drive

## Installation inspectée

- BeamNG.drive Steam `0.40.6.0.312033`, build Steam `26758896`. Le fichier versionné de l’exécutable et le dernier `beamng.log` concordent.
- Installation sous `D:\Steam\steamapps\common\BeamNG.drive`. La clé `UserPath` de `startup.ini` est vide. Le dernier journal indique `%LOCALAPPDATA%\BeamNG\BeamNG.drive\current`.
- Le fichier `settings/inputmaps/00200eb7.diff` du dossier utilisateur utilise `fanatec_generic`. Le journal identifie `wheel0` et `wheel1` avec le même VID/PID `00200EB7`. Le filtre utilise le VID/PID du `devName` courant et s’applique à chaque instance compatible, indépendamment du numéro d’instance. Le VID/PID identifie le périphérique déclaré par la base. Le choix du pack indique que les inscriptions correspondent à la jante P1 V2.
- Le `fanatec_test/index.js` installé a été lu. Son message d’activation figure dans le dernier journal. La copie effectuée dans le projet et l’original ont la même empreinte SHA-256 `40FD0020DC8B416811CB8A36DA945D2304B05D5F094A7EC3926D593AC1883CB3`.

## Rendu des commandes

| Source locale | Constat |
|---|---|
| `ui/ui-vue/src/services/controls.js` | `CONTROL_ICONS` est interne et définit `ps_wheel_fanatec`. `makeViewerObj` est exposée par le store. `_addCustomInfo` peut convertir `button9` en `"9"` en conservant une icône de libellé. Le store expose `controllers`, indexé par `devName` avec `vidpid`. |
| `ui/ui-vue/src/common/components/base/bngBinding.vue` | Appelle `Controls.makeViewerObj`. Regroupe les variantes et commandes multiples et calcule `controlSegments` depuis `ownLabel` ou `control`. Le chemin des icônes résout `ownIcon` via `icons`. |
| `ui/ui-vue/src/common/components/base/bngControllerHint.vue` | Utilise aussi `makeViewerObj`. Ses fonctions de résolution d’icône consultent `ownIcon` et le registre, avec un repli dédié PlayStation. Le rendu du libellé 0.1 est celui des vues utilisant `BngBinding`. |
| `ui/ui-vue/src/common/components/appsUtilities/bngHudGlyph.vue` | Rend un `BngIcon` via la prop `type`. |
| `ui/ui-vue/dist/rt-base.js`, `rt-base.json`, `rt-base.dbg.json` | Couche de base compilée, données du cache et données de débogage. Le service Controls, les composants cités et les glyphes `bngIcons` figurent dans le cache. |
| `lua/ge/extensions/core/input/bindings.lua` | `applyInputmapDiff` fusionne les métadonnées comme `imagePack`, en plus des modifications de bindings traitées par le moteur. `notifyUI` publie les métadonnées des contrôleurs. |

## Chargement des mods Vue

Le `README.md` embarqué dans `ui/ui-vue/mods` décrit les imports `@/…`, les modules locaux, les slots et les exports `onLoad` et `onUnload` du `index.js` racine. `src/services/uiMods/manager.js` charge ce point d’entrée et appelle `onUnload` avant un rechargement ou retrait. La documentation cite *Anna’s Toolbox* et `RuntimeRouteTest`. Leurs sources n’ont pas été trouvées dans les dossiers Vue, `gameengine.zip` et les ZIP à la racine de `content` examinés. Le seul exemple local identifié est `fanatec_test`.

`lua/ge/extensions/ui/uiMods.lua` découvre les mods sous `/ui/ui-vue/mods/` dans le système de fichiers virtuel (`FS:findFiles`). `lua/ge/extensions/core/modmanager.lua` découvre les ZIP sous `/mods/` et monte normalement les archives à la racine virtuelle. Le journal confirme que les modules de la 0.1 ont été exécutés depuis `/ui/ui-vue/mods/fanatec_p1_v2_imagepack/` et que le hook a produit les libellés de `wheel0` et `wheel1`. [Installation manuelle des mods BeamNG](https://documentation.beamng.com/tutorials/mods/installing-mods/)

## Intégration SVG dans la 0.2

`BngIcon` exporte un registre gelé de glyphes issus de la police `bngIcons`. `ownIcon` est une clé de ce registre dans les composants natifs. Une URL SVG dans `ownIcon` serait donc traitée comme une clé. `BngIcon` possède aussi une voie image via `image` et `externalImage`, et `BngImageAsset` accepte une URL externe directe. `getAssetURL` préfixe les chemins internes avec `/ui/ui-vue/src/assets`, ce qui rend `externalImage` ou une balise `<img>` plus indiqués pour une ressource du dossier du mod. Le runtime prend en charge les imports d’assets. Le composant `BngControllerHint` utilise déjà un SVG natif importé via `?raw`.

`BngBinding` accepte déjà une classe CSS sur chaque segment de commande. La 0.2 utilise ce point de raccord pour afficher les SVG en masque avec la couleur du thème. La 0.2.1 retire le `labelIcon` ajouté par BeamNG aux boutons numérotés lorsque leur SVG est prêt, ce qui leur donne la même présentation que les commandes POV. Les composants qui passent exclusivement par `ownIcon`, comme certaines vues de `BngControllerHint`, continuent à utiliser le registre natif.

L’œil a été essayé en premier dans Chrome avec un gabarit reproduisant le balisage pertinent de `BngBinding`. Le test a vérifié la couleur du masque sur deux thèmes, le repli texte sur une réponse HTTP 404 et le retrait du style au déchargement. Avec la 0.2.0, l’utilisateur a observé les directions seules et les pictogrammes des boutons à côté du volant. Le journal de la 0.2.1 confirme le chargement des 19 SVG depuis le ZIP utilisateur. L’utilisateur a validé la présentation agrandie en jeu.

## Wheel Hub en 0.3.0

- Hors jeu, Chrome a ouvert l’aperçu depuis un fichier local. Le parcours a couvert les associations simulées, le changement de profil par contrôleur, l’enregistrement d’un pictogramme personnalisé, la restauration de l’icône du pack et la mémorisation après rechargement. Le dialogue a aussi été ouvert, fermé et retiré dans Chrome avec des contrôleurs simulés.
- En jeu, l’utilisateur a vu le bouton **Wheel Hub** en bas à gauche. Il a signalé que les listes ne s’ouvraient pas et que le clavier ne saisissait pas le nom du profil. L’accès aux affectations actives via le store et la durée de vie du stockage local restent à vérifier. Les identifiants d’entrée des nouveaux packs sont à relever sur les volants disponibles.

## Intégration des commandes en 0.3.1

- Sur la même version Steam, `modules/options/runtime/layout.json` définit les catégories `controls`, `ffb` et `hardware`. `OptionsBody.vue` les rend dans `.options-subcategories`. Le registre local des slots de mods ne propose aucun emplacement dans ce menu. Le mod repère **Matériel** par le glyphe de son bouton et celui de l’entrée FFB précédente. Il insère **Wheel Hub** après cette entrée au montage du menu et rétablit le bouton flottant si le menu disparaît.
- `BngTextInput.js` pilote la saisie via `lua.setCEFTyping` et l’événement `CEFTypingLostFocus`. La 0.3.1 raccorde le champ de nom à ce mécanisme et affiche les choix dans le document avec des blocs dépliables. Le composant BeamNG `BngDropdown` affiche ses options dans un conteneur global via `Teleport`, hors du dialogue modal.
- Hors jeu, Chrome a vérifié l’insertion et le remontage du bouton sur un menu simulé, l’ouverture des choix, la création au clavier d’un profil avec accents, l’édition d’un pictogramme et le changement de langue dans l’aperçu. Les appels au jeu ont été simulés. Le comportement des listes et la saisie via le pont Lua restent à valider dans BeamNG.
- En jeu, l’utilisateur a signalé la présence du bouton flottant dans le menu principal et l’ouverture de Wheel Hub en superposition depuis les options. Il a pu ouvrir le sélecteur d’icônes et a constaté que l’image apparaissait après le choix.

## Page Wheel Hub en 0.3.2

- `OptionsBody.vue` place les rubriques à gauche et leur contenu dans `.options-content-main`. La 0.3.2 insère le panneau dans cette zone à partir de l’entrée existante sous **Matériel**. La catégorie de commandes conserve sa route BeamNG et gère le retour aux autres rubriques.
- Hors jeu, Chrome a vérifié l’ouverture dans la zone des options, le retour au contenu natif, le démontage et le remontage du menu, la saisie d’un nom avec accents et l’affichage des SVG avant la sélection. Le menu et le pont Lua étaient simulés. L’intégration de la 0.3.2 reste à vérifier en jeu.

## Boutons ajoutés aux profils personnalisés

- Sur la version locale `0.40.6.0.312033`, `_addCustomInfo` peut retirer le préfixe `button` d’un identifiant numérique. `BngBinding` reconstruit ses segments à partir de `ownLabel`. Le formulaire utilise le même pont de saisie CEF que le champ de création d’un profil.
- Hors jeu, Chrome a vérifié l’ajout depuis une affectation simulée et par saisie manuelle, le rejet d’un doublon, le choix d’un pictogramme, la persistance après rechargement, la modification et le retrait. Des tests Node couvrent le filtrage du rendu par périphérique et par pack, ainsi que le repli texte. Le parcours reste à valider dans BeamNG.

## Actions associées en 0.3.3

- En jeu, l’utilisateur a signalé « Indisponible » sur toutes les lignes de la colonne **Actions associées**.
- Dans les sources de BeamNG `0.40.6.0.312033`, `services/controls.js` utilise des références internes pour `bindings` et `actions`. `core/input/bindings.lua` publie les affectations actives et les actions dans `InputBindingsChanged` via `notifyUI`, déclarée dans `bridge/LuaFunctionSignatures.js`. Le service natif normalise les listes de commandes reçues sous forme d’objets et expose `findBindingForAction` pour retrouver les boutons des modificateurs.
- Hors jeu, les tests simulent la réponse du pont Lua, les combinaisons entre périphériques, le filtrage des axes et le cas d’une liste vide. Avec un pont simulé, Chrome a vérifié le premier chargement, l’affichage d’une action et d’un bouton libre, l’actualisation et le déchargement. L’affichage avec le matériel reste à vérifier dans BeamNG.

## Correspondances des packs CSL GT3 et MOZA

- Dans l’installation `0.40.6.0.312033`, `settings/inputmaps/00200eb7.json` déclare le type `wheel` et le pack `ps_wheel_fanatec`. Le profil utilisateur du P1 V2 utilise `fanatec_generic`. Les profils d’usine MOZA `0005346e.json` et `0004346e.json` donnent les mêmes identifiants pour les palettes et contiennent à la fois des entrées numériques et POV pour la navigation. Le fichier R3 déclare le type `joystick`. Les sources locales de `services/controls.js` distinguent `wheel`, `joystick` et `xinput`.
- Hors jeu, les tests simulent le choix des quatre packs, le rendu des raccourcis, les actions associées et le chargement d’anciens profils. Chrome a vérifié dans l’aperçu les identifiants et pictogrammes des quatre packs ainsi que l’absence de mentions de validation en français et en anglais. Le ZIP a été installé et désinstallé sur un dossier temporaire.
- La déduction des identifiants est documentée pour chaque modèle. Les quatre jantes restent à valider avec le matériel dans BeamNG. [Correspondance des boutons](button-mapping.md)

## Identification des boutons et schéma du P1 V2 en 0.4.0

- Wheel Hub écoute `RawInputChanged` pendant l’identification. Le code publié de l’application Bobab UI utilise cet événement avec `devName`, `controlType`, `control` et `value`, et commande le relais avec `WinInput.setForwardRawEvents`. Wheel Hub filtre l’instance choisie et les entrées numériques ou POV. L’écoute s’arrête après un appui reconnu, une annulation, un changement de volant ou d’écran, la fermeture du panneau ou quinze secondes. Les sources embarquées de l’installation Windows restent à consulter pour confirmer cette interface sur la version `0.40.6.0.312033`. [Code publié de Bobab UI](https://git.amendedservers.com/bobab/SWAN/src/commit/b1b9ade65185715a2ecf64a54ed546ef6cc71f8e/mods/ui-apps/bobab-ui-pack/ui/modules/apps/Bobab%20UI/app.js)
- Le schéma reprend la disposition de face du guide Fanatec et les identifiants BeamNG déjà relevés pour le P1 V2. Les points du schéma reprennent les pictogrammes du profil affiché. [Guide Fanatec, section I](https://www3.corsair.com/Files/Fanatec/Documentation/CSL-SW-P1-V2R-QG-Global-Web.pdf)
- Hors jeu, les tests Node couvrent les boutons libres, les directions, le filtrage des axes et des autres appareils, et le retrait de l’écoute. Dans Chrome, le parcours a vérifié le surlignage du schéma et du tableau, les combinaisons, l’édition des pictogrammes, l’ajout d’un bouton libre et le changement de volant, en fenêtres de 1 160 et 390 px. Le ZIP a passé le cycle d’installation et de désinstallation sur un dossier temporaire. L’essai des appuis physiques reste à effectuer dans BeamNG.

## Schémas du CSL GT3 et des MOZA ES Lite, ES et ESX en 0.4.1

- Les nouveaux schémas reprennent les vues de face des constructeurs. Le CSL GT3 utilise son propre contour et les MOZA partagent une silhouette avec deux dispositions de commandes. Les positions reprennent les identifiants déjà utilisés par les profils. Le détail indique les commandes dont l’identifiant BeamNG reste à confirmer. [Guide Fanatec](https://www.fanatec.com/eu/en/explorer/products/steering-wheel/csl-sw-gt3-s/) · [Guide MOZA](https://support.mozaracing.com/en/support/solutions/articles/70000679639-button-numbering-guide) · [Vue MOZA ES Lite](https://mozaracing.com/products/r3-racing-bundle-pc)
- Hors jeu, le parcours Chromium à 390 et 1 160 px a vérifié les points cliquables des quatre nouveaux schémas, le changement de profil, la sélection dans le tableau, les appuis simulés et la personnalisation d’un pictogramme ESX. Le ZIP a passé le cycle d’installation et de désinstallation sur un dossier temporaire. Les appuis sur le matériel et leurs identifiants restent à valider dans BeamNG.
