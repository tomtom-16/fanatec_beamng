# Fanatec P1 V2 ImagePack pour BeamNG.drive

La version 0.1.0 affiche les inscriptions du volant Fanatec CSL Steering Wheel P1 V2 dans les indications de commande qui utilisent le composant Vue `BngBinding`. Elle cible le périphérique `00200EB7` lorsque le profil utilise `fanatec_generic` ou `fanatec_p1_v2`. Les libellés suivent les boutons physiques, quelle que soit l’action associée.

Les sources de BeamNG.drive Steam `0.40.6.0.312033` ont été examinées. Le prototype texte a été testé en jeu par l’auteur. La nouvelle version et son chargement depuis le dossier utilisateur restent à vérifier dans BeamNG.

- [Aperçu HTML hors ligne](preview/index.html)
- [Installation, vérification en jeu et retour arrière](docs/installation.md)
- [Correspondance des boutons](docs/button-mapping.md)
- [Architecture et configuration](docs/architecture.md)
- [Constats sur BeamNG et pistes SVG](docs/technical-findings.md)
- [Historique des versions](CHANGELOG.md)

## Développement local

Utiliser PowerShell 7 et Node.js 22.15 ou ultérieur. Le projet ne dépend d’aucun paquet npm.

```powershell
npm test
npm run preview
./scripts/build.ps1
./tests/package.ps1
./scripts/diagnose.ps1
```

Le build produit `dist/fanatec_p1_v2_imagepack-0.1.0.zip`. Le test PowerShell exécute le cycle d’installation dans un dossier temporaire avec le jeu fermé. La page d’aperçu s’ouvre directement dans un navigateur.
