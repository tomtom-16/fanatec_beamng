# Consignes du projet

- Réponses, documentation et messages utilisateur en français. Fichiers texte en UTF-8.
- Développer dans ce dépôt. Utiliser les fichiers de BeamNG en lecture seule. Vérifier les capacités de chaque version dans les sources locales et la documentation embarquée.
- Obtenir l’accord de l’utilisateur avant tout déploiement ou changement dans son installation. Les fichiers et ZIP officiels sont en lecture seule.
- Préserver le prototype `fanatec_test` et sa sauvegarde locale. Exclure `.local-backups/` du dépôt et de la distribution. Les journaux, fichiers de réglage utilisateur et sources complètes du jeu restent hors du dépôt et de l’archive.
- Le mod agit sur les objets de présentation. Les affectations, le FFB, les axes, les pédales, et les autres périphériques conservent leur configuration. Identifier la cible par le VID/PID `00200EB7`, le type de périphérique et le pack.
- Maintenir les libellés dans `src/button-mapping.js`. Après une modification, régénérer `preview/index.html` avec `npm run preview` et lancer `npm test`. Vérifier le build et l’installation sur dossier temporaire avec `./scripts/build.ps1` et `./tests/package.ps1`.
- Version locale analysée et interfaces contrôlées dans [les constats techniques](docs/technical-findings.md). Les résultats hors jeu et les essais effectués par l’utilisateur dans BeamNG doivent être identifiés explicitement.
