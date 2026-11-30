# CLAUDE.md : portfolio comtesse.me

## BUILD.md (accueil, branche `redesign/build-md`)

`index.html` est BUILD.md : un film interactif piloté par le défilement, le manifeste professionnel de Mathieu Comtesse. L'ancien accueil vit dans `classique.html`, avec tous ses projets, démonstrateurs, gains et son parcours.

### Règles

1. **Texte.** La seule source est `bmd/js/content.js`. Ne jamais modifier à la main le bloc `#read` d'`index.html`, `MANIFESTE_BUILD.md`, `bmd/js/projects.gen.js` ni `bmd/assets.lock.json` : `node tools/build-md/build.mjs` les régénère.
2. **Faits.** Aucune expérience, aucun chiffre ni aucun outil absent du dépôt (`js/projects-data.js`, `classique.html`). Les gains gardent leur qualification : mesuré, constaté ou estimé.
3. **Ressources.** Uniquement des ressources propres au dépôt, déclarées dans `bmd/js/assets.js` (`rights: 'own'`). Aucune image, aucun texte ni aucun code d'un site tiers. `build.mjs` refuse toute mention de la source d'inspiration dans les fichiers servis.
4. **Photographies.** Décision du 29/11/2026 : ressources originales de la référence conservées, seule la tête de la protagoniste est remplacée. Les images à texte de la référence sont remplacées par des équivalents BUILD.md rendus localement (`text_equivalent: true` dans `assets.lock.json`, droits propres). Droits confirmés le 29/11/2026 (`CLEARED`). `bmd/img/human/` (couche photographique, `bmd/js/engine/photolayer.js`) est **généré** par `build.mjs` depuis l'espace privé : ne jamais y ajouter d'image à la main ; la protagoniste d'origine n'y entre jamais, seules ses têtes éditées et validées. Ne jamais publier la photographie de référence personnelle.
5. **Réversibilité.** Toute animation liée au défilement passe par `film.tl` (scrub) ou `film.beat()` (déclenchée, rejouée à l'envers). Pas d'animation à sens unique dans le film.
6. **Coordonnées.** Remplacer une image ne doit pas changer la mise en page : les dimensions viennent du registre.
7. **Données SNCF.** Aucune donnée confidentielle, aucun rapport réel, aucun identifiant interne. Les démonstrations utilisent des données fictives signalées.

### Architecture

- `bmd/js/engine/` : film (timeline, pauses, beats, labels, saut direct), point, chargement progressif, HUD, index, panneaux, physique (Matter.js à la demande), texte.
- `bmd/js/scenes/` : ouverture, table, dix chapitres, listes, fin. Une scène reçoit un instant de départ et renvoie son instant de fin.
- `bmd/css/build-md.css` : jetons typographiques (échelle en `clamp()`), HUD, scènes, mobile.
- Empilement avec la couche photographique : pièces 10–30, images de la couche 100 + rang relevé sur la référence, textes et dispositifs 300, iris et rideaux 400. Un dispositif se place entre deux images avec `data-depth` (rang) et `--depth`.
- Ancrage dans les décors d'origine : `engine/place.js` (un dispositif déclare son intervalle et ses positions candidates, il prend la moins encombrée par les images visibles), `table.placeGuests` (machines sur la nappe), règles `html.has-photolayer` en fin de `build-md.css` (échelle du texte, ancrages par scène). Tout ajout de texte ou de dispositif dans une pièce se vérifie avec la mesure de collisions de l'espace privé (`fidelity.mjs`, `ONLY=bmd`).
- `bmd/vendor/` (GSAP, ScrollTrigger, Lenis, Matter.js) et `bmd/fonts/` (OFL) : versions figées, licences jointes.

### Commandes

```
npm ci
node tools/build-md/build.mjs            # génère et vérifie
node tools/build-md/build.mjs --check    # échoue si un fichier généré n'est pas à jour (CI)
python -I tools/build-md/prepare_images.py
node tools/build-md/serve.mjs 4173       # prévisualisation locale
node tools/build-md/serve.mjs 4174 --private <espace de travail privé>   # avec la couche photographique
node tools/build-md/test-build-md.mjs --shots <dossier hors dépôt>
```

Sous Windows avec `core.autocrlf=true`, `tools/seo-build.mjs --check` signale des fins de ligne CRLF dans la copie de travail. La vérification fait foi en CI (Linux).

### Documents

`docs/build-md/` : PROJECT_STATUS.json, DECISIONS.md, BLOCKERS.md, SCENE_MAP.json, QA_REPORT.md, PARITY_REPORT.md, PERFORMANCE_REPORT.md, RELEASE_CHECKLIST.md, CHANGELOG.md, test-results.json. Les analyses de la référence, l'inventaire de ses ressources et la file de production photographique restent dans l'espace de travail privé, hors dépôt.
