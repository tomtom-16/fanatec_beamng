# Fanatec P1 V2 ImagePack pour BeamNG.drive

Le mod affiche les pictogrammes du Fanatec P1 V2 dans les indications de commande qui utilisent le composant Vue `BngBinding`. Il cible le volant `00200EB7` avec le pack `fanatec_generic` ou `fanatec_p1_v2`. Les pictogrammes et les libellés suivent les boutons physiques, quelle que soit l’action associée.

Sur BeamNG.drive Steam `0.40.6.0.312033`, le journal confirme le chargement de la 0.2.1 et de ses 19 SVG depuis le ZIP utilisateur. La présentation agrandie a été validée en jeu par l’utilisateur.

**Wheel Hub** affiche les actions par bouton et permet de choisir et de personnaliser les profils d’icônes en français et en anglais. Dans **Options → Contrôles**, la ligne **Wheel Hub**, juste sous **Matériel**, ouvre le panneau dans la page des options. Le sélecteur de pictogrammes affiche chaque icône à côté de son libellé. L’aperçu interactif utilise des contrôleurs simulés. Les packs CSL GT3, MOZA ES Lite, ES et ESX peuvent être sélectionnés sur les bases compatibles. Leurs correspondances issues des sources sont détaillées dans la [documentation des boutons](docs/button-mapping.md).

- [Aperçu Wheel Hub hors ligne](preview/index.html)

Dans **Gérer**, ouvre un profil personnalisé et choisis **Ajouter un bouton**. Sélectionne un bouton détecté dans les affectations du volant ou saisis son identifiant BeamNG, par exemple `button12`. Donne-lui un libellé et, si tu le souhaites, un pictogramme. **Retirer du profil** restaure sa présentation native. Les affectations se règlent dans BeamNG.

Dans **Profils → Affecter**, choisis le volant et le profil de sa jante. Les cinq modèles ont un schéma interactif. Clique sur un bouton pour consulter ses actions et ouvrir l’éditeur de pictogramme. **Appuie pour identifier** affiche l’identifiant reçu de BeamNG et surligne la ligne du tableau ainsi que le point correspondant sur le schéma lorsqu’il est connu. Pour un profil de base, Wheel Hub propose de créer une copie personnalisée puis de l’appliquer dans **Affecter**. Dans l’aperçu hors jeu, **Simuler un appui** et **Simuler un bouton libre** permettent d’essayer les deux parcours.

- [Installation, vérification en jeu et retour arrière](docs/installation.md)
- [Correspondance des boutons](docs/button-mapping.md)
- [Architecture et configuration](docs/architecture.md)
- [Constats sur BeamNG et pistes SVG](docs/technical-findings.md)
- [Historique des versions](CHANGELOG.md)

## Développement local

Utiliser PowerShell 7 et Node.js 22.15 ou ultérieur. Le projet ne dépend d’aucun paquet npm.

Pour essayer **Wheel Hub** depuis VS Code sans BeamNG, ouvrir le dépôt, puis exécuter ces commandes dans le terminal PowerShell intégré.

```powershell
npm run preview
Invoke-Item .\preview\index.html
npm test
```

Le navigateur permet d’essayer les profils d’icônes, les affectations simulées et le changement de langue. BeamNG reste nécessaire pour vérifier les affectations actives et les identifiants des boutons physiques.

Dans **Profils → Affecter**, sélectionner le contrôleur et appliquer un profil. Les éventuelles combinaisons de touches et de boutons s’affichent directement sous les actions concernées.

Dans **Profils → Créer**, sélectionner un modèle de base et donner un nom au profil personnalisé. Dans **Profils → Gérer**, sélectionner le profil personnalisé pour voir son modèle de base et les icônes marquées **Modifiée**. Le bouton **Modifier** permet de choisir une icône et **Rétablir** réapplique l’icône de base affichée sur le bouton. **Rétablir les icônes de base** remet toutes les icônes d’origine après confirmation et conserve le profil personnalisé et ses associations aux contrôleurs. La suppression d’un profil remet en mode automatique les contrôleurs qui l’utilisaient.

Les tableaux affichent les identifiants BeamNG connus, comme `button0` et `upov`, ainsi que le pictogramme et son libellé texte dans deux colonnes. Un tiret indique un identifiant à relever.

```powershell
npm test
npm run preview
./scripts/build.ps1
./tests/package.ps1
./scripts/diagnose.ps1
```

Le build produit `dist/fanatec_p1_v2_imagepack-0.4.1.zip`. Le test PowerShell exécute le cycle d’installation dans un dossier temporaire avec le jeu fermé. La page d’aperçu s’ouvre directement dans un navigateur et utilise son stockage local si celui-ci est disponible.
