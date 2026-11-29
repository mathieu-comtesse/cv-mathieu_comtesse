# BUILD.md : journal des modifications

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
