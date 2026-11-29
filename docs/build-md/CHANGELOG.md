# BUILD.md : journal des modifications

## 1.2.0 (29/11/2026) : ressources originales publiées

- Couche photographique publiée : 644 images originales autorisées sans modification (`bmd/img/human/`), pistes en variantes paysage et portrait, empreintes dans `assets.lock.json`.
- Rendu : scène de référence inscrite sans déformation ; préchargement anticipé ; textes et dispositifs au-dessus des images ; invités d’origine à la table.
- Tests : couche active, aucune image hors registre autorisé, aucune tête d’origine de la protagoniste.
- `NOTICES.md` : réutilisation des images originales déclarée.

## 1.1.0 (29/11/2026) : couche photographique

### Ajouté
- `bmd/js/engine/photolayer.js` : rejoue des pistes d'images relevées sur la référence, recalées chapitre par chapitre.
- `bmd/js/assets.human.js` : adresse de la couche, `null` dans le dépôt public.
- `serve.mjs --private <espace de travail>` : prévisualisation privée avec les ressources originales et les têtes validées.
- Test : la couche reste inerte dans le dépôt public, et aucune ressource tierce n'est chargée.

### Hors dépôt (espace privé)
- Masques et ancres des 79 têtes, toiles de travail, prompts, recomposition et contrôles photographiques (13 auto-tests).
- Archives `CHATGPT_IMAGE_PRODUCTION.zip` et `PILOT_10_IMAGES.zip`, et la checklist des 12 éléments.

## 1.0.0 (29/11/2026), branche `redesign/build-md`

### Ajouté
- Accueil BUILD.md : film interactif piloté par le défilement (`index.html`, `bmd/`). Moteur original : timeline maîtresse, pauses, beats réversibles, étiquettes, saut direct, mur de préchargement ; point orange à ressort et sauts paraboliques ; HUD (retour au début et progression, fichier, fil d'Ariane, « regarder », index) ; index des pièces et cartes du fichier ; fiches projet accessibles ; mode lecture ; téléphone couché ; mode économie.
- Scènes : ouverture (signal ferroviaire, portrait encadré), « ce que ce fichier est », la table et ses dix invités, dix pièces de chapitre avec leurs dispositifs, deux listes sur carnet, fin et carte du fichier.
- Manifeste original (1 123 mots), source unique `bmd/js/content.js`, généré en mode lecture et en `MANIFESTE_BUILD.md`.
- Outils : `tools/build-md/build.mjs` (génération et vérification), `prepare_images.py`, `serve.mjs`, `test-build-md.mjs` (592 vérifications), `scene-map.mjs`, `perf.mjs`.
- CI : workflow `BUILD.md` (build `--check`, tests de bout en bout, artefacts).
- Image Open Graph `assets/og/index.jpg`.
- Documentation `docs/build-md/` et `CLAUDE.md`.

### Modifié
- L'ancien accueil devient `classique.html` (titre, description, canonique et Open Graph propres). SEO régénéré (`tools/seo-build.mjs`), `sitemap.xml` mis à jour.
- `NOTICES.md` : composants et polices de BUILD.md, mention de l'inspiration.
- `package.json` (nouveau) : dépendances de développement figées.
