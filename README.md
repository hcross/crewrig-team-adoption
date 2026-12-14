# crewrig-team-adoption

Présentation : **« Du bricolage individuel à l’équipe augmentée : ce que crewrig résout »**.

Dix-sept diapositives, environ 18 minutes de contenu puis 10 minutes de questions, pour toute personne qui accompagne ou vit l’adoption des agents de code en équipe (développeur, tech lead, manager, PO). Elle pose huit problèmes observés en mission d’adoption, montre la réponse de [crewrig](https://github.com/crewrig/crewrig) à chacun, et présente honnêtement ce qui reste à faire (sécurité et cloisonnement).

- **En ligne :** https://hcross.github.io/crewrig-team-adoption/
- **PDF de secours :** [`pdf/crewrig-team-adoption.pdf`](pdf/crewrig-team-adoption.pdf), et la version avec notes orateur [`pdf/crewrig-team-adoption-notes.pdf`](pdf/crewrig-team-adoption-notes.pdf)

## Lancer en local

Aucune dépendance réseau : reveal.js 5.2.0 et les polices sont embarqués.

```bash
./serve.sh            # http://127.0.0.1:61300/index.html (python3 requis)
```

| Touche | Effet |
|---|---|
| `S` | vue orateur : notes complètes, minutage par diapositive (`data-timing`), chronomètre |
| `T` | bascule thème clair / sombre (aussi `?theme=dark` dans l’URL) |
| `F` | plein écran |
| `Échap` | vue d’ensemble |

## Exporter le PDF

Les scripts pilotent un Chrome ou Chromium sans interface (`puppeteer-core`). Le navigateur est cherché aux emplacements usuels, ou indiqué par `CHROME_PATH`.

```bash
npm install
npm run pdf                                                   # pdf/crewrig-team-adoption.pdf
node scripts/export-pdf.mjs pdf/crewrig-team-adoption-notes.pdf --notes   # une page de notes après chaque diapositive
node scripts/export-pdf.mjs sombre.pdf --dark                 # thème sombre
```

Sans Node.js : ouvrir `index.html?print-pdf` dans Chrome, puis Imprimer, destination « Enregistrer au format PDF », marges « Aucune », graphiques d’arrière-plan activés.

## Vérifier le rendu

```bash
npm run check         # captures de chaque diapositive, clair et sombre, dans build/screenshots/
```

Le script lance aussi un contrôle de débordement (`?audit`) : tout élément qui sort du cadre 1280 × 720 fait échouer la commande.

## Organisation

| Chemin | Contenu |
|---|---|
| `index.html` | les 17 diapositives et leurs notes orateur (`<aside class="notes">`) |
| `assets/css/deck.css` | direction artistique : grille, typographie, palette à une couleur d’accent, thèmes clair et sombre |
| `assets/js/deck.js` | en-têtes et pieds de page, thème, options d’impression, contrôle de débordement |
| `assets/fonts/` | Fraunces, Inter, JetBrains Mono (SIL Open Font License 1.1) |
| `vendor/reveal/` | reveal.js 5.2.0 et son greffon de notes (licence MIT) |
| `scripts/` | captures et export PDF |
| `.github/workflows/pages.yml` | publication sur GitHub Pages à chaque fusion sur `main` |

## Publication

Chaque fusion sur `main` publie le site par GitHub Actions (`actions/deploy-pages`). Les pull requests construisent l’artefact sans le déployer.

Les commandes `node crewrig init`, `setup` et `update` présentées sont celles de la version 1.0.0 de crewrig, telle que sa spécification les fixe ; au moment de l’écriture, seules des préversions (`1.0.0-next.N`) sont publiées. À revérifier contre la version publiée juste avant la présentation.
