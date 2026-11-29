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

`lua/ge/extensions/ui/uiMods.lua` découvre les mods sous `/ui/ui-vue/mods/` dans le système de fichiers virtuel (`FS:findFiles`). `lua/ge/extensions/core/modmanager.lua` découvre les ZIP sous `/mods/` et monte normalement les archives à la racine virtuelle. Cela justifie le chemin `ui/ui-vue/mods/fanatec_p1_v2_imagepack/index.js` dans le ZIP utilisateur. Il reste à confirmer que la découverte et la compilation s’enchaînent au lancement sur cette version. [Installation manuelle des mods BeamNG](https://documentation.beamng.com/tutorials/mods/installing-mods/)

## Premier essai SVG pour la 0.2

`BngIcon` exporte un registre gelé de glyphes issus de la police `bngIcons`. `ownIcon` est une clé de ce registre dans les composants natifs. Une URL SVG dans `ownIcon` serait donc traitée comme une clé. `BngIcon` possède aussi une voie image via `image` et `externalImage`, et `BngImageAsset` accepte une URL externe directe. `getAssetURL` préfixe les chemins internes avec `/ui/ui-vue/src/assets`, ce qui rend `externalImage` ou une balise `<img>` plus indiqués pour une ressource du dossier du mod. Le runtime prend en charge les imports d’assets. Le composant `BngControllerHint` utilise déjà un SVG natif importé via `?raw`.

Pour isoler le test, ajouter un SVG original monochrome de l’œil (`button1`) et un petit composant Vue temporaire monté dans un slot. Vérifier le chargement depuis le ZIP par un import local et via une balise `<img>`. Tester ensuite `BngIcon` avec `externalImage` et `:as-image="false"`. Vérifier le rendu en petite taille sur les deux fonds, le repli texte `VUE` en cas d’échec, puis examiner séparément le raccord aux indications natives. Les sources contrôlées ne fournissent pas de registre extensible de glyphes natifs. Intégrer les SVG dans toutes les indications existantes nécessite donc une adaptation du rendu à valider avant de produire le jeu complet de pictogrammes.
