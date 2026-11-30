# BUILD.md : journal des modifications

## 2.0.0-beta (30/11/2026) : la v2 devient l'accueil ; positionnement méthodes, qualité, maintenance

- Accueil : la v2 est servie sur `/` ; le premier film reste servi avec `?v1` (612/612 tests inchangés).
- Récit réécrit (D21, D23) : textes originaux partout (l'ouverture, plusieurs chapitres, les listes et la signature reprenaient des lignes d'origine) ; positionnement méthodes, qualité, maintenance, en équilibre avec la donnée et le logiciel ; nouveau titre du métier et de ch5 ; version de lecture en prose réécrite.
- Sept inserts de studio de la livraison de Codex (I1 à I7 : l'assise, le détail observé, une adresse pour le rapport, le contrôle à l'établi, une feuille avance, le même sillon, le temps long) : `pipeline/inserts.py` (statut, droits, empreintes), `bmd/img/inserts/`, `bmd/js/scenes/v2-inserts.js` ; la couche d'origine est figée pendant chaque insert ; attributions CC BY dans `NOTICES.md` (D22).
- Ouverture : cadrage portrait relevé sur la référence ; créneaux de texte trop brefs supprimés (aucun bloc de moins de 1,2 s hors listes).
- Profil en clair : panneau à la demande (index, carte finale) et section en fin de mode lecture ; faits du CV du dépôt.
- Livrables : `ENGINEERING_METHODS_PROFILE.md`, `PROFESSIONAL_COMPETENCY_MAP.csv`, `EXPERIENCE_EVIDENCE_MATRIX.csv`, `INDUSTRIAL_METHODS_STORYBOARD.md`, `DELIVERY_REGISTER.json`, `VISUAL_QA_REPORT.md` ; fiches privées EJ01 à EJ13 pour Codex.
- Troisième cycle de Codex (13 prises : maintenance, métrologie, traçabilité, transmission, automatisation) intégré par Codex, vérifié ; 53 séquences, film de 345,7 s.
- Tests : `test-v2.mjs` 86/86 (20 inserts, profil, texte obligatoire, garde-fou d'originalité).
- Performances (D25) : profil dans son module, scènes du premier film chargées seulement avec `?v1`, calage servi allégé ; images de l'ouverture et des inserts libérées à plus de 8 s de film.
- Typographie : espaces insécables avant « : » et « » », espaces fines avant « ; ? ! » dans tout le récit.

## 2.0.0-alpha (30/11/2026) : refonte narrative et photographique (`?v2`)

- Film v2 calé sur la référence photographique : durée, étiquettes et pauses d'origine ; images rejouées à leur vitesse d'origine ; pièces et texte de Mathieu posés par BUILD.md (`bmd/js/scenes/v2.js`, `bmd/js/timelines.gen.js`).
- Récit en 33 séquences (`bmd/js/narrative.js`), séquence obligatoire du conformisme synchronisée sur la rangée d'hommes identiques.
- Livrables : `NARRATIVE_SCENE_MAP.md`, `STORYBOARD_BUILD_MD.md`, `SCROLL_TIMELINES.json`, `MANIFESTE_BUILD_V2.md`, `NARRATIVE_QA_REPORT.md`, `VISUAL_PARITY_REPORT.md` ; dans l'espace privé : `VISUAL_REUSE_MAP.csv`, `IMAGE_CREATION_JOBS.json`, `IMAGE_CREATION_PROMPTS.md`, planche du storyboard.
- Couche photographique : une piste par copie simultanée d'une même image (rangée d'hommes, cadres, étoiles).
- Tests : `test-v2.mjs` (39/39), ajouté au workflow BUILD.md ; film v1 inchangé (612/612).

## 1.4.0 (30/11/2026) : ancrage cinématographique

- Texte des pièces des chapitres à l'échelle de la référence quand la couche est active : il loge dans le mur, au-dessus des personnages d'origine (D17).
- `engine/place.js` : placement des dispositifs en espace libre, calculé sur leur intervalle d'apparition. Fenêtres de projet placées en paysage.
- Ancrages ciblés en paysage et en portrait : titre d'ouverture, réplique de ch01, questions du bas de ch02 à ch05, phrase de ch04, liste de ch07, verbes de ch10, texte de fin.
- Mesure : 36 instants sur 119 avec collision avant (texte nu et panneaux confondus) ; texte nu sur photo ramené à 4 en 1440×900 (tous voulus) et à 8 en 390×844 (écarts acceptés, PARITY_REPORT section 9).
- Rythme : ch07 et ch09 reçoivent 12 et 3 s de film pour retrouver leur durée relative dans la référence ; le film passe de 242 à 257 s.
- Test : dispositifs ancrés dans les décors d'origine (10 machines sur la table, fenêtres placées en paysage), à chaque format.
- `SCENE_MAP.json` et `PARITY_REPORT.md` (sections 3, 4, 8 et 9) mis à jour.

## 1.3.0 (30/11/2026) : visibilité réelle, équivalents texte, profondeur, mémoire

- Équivalents BUILD.md des images à texte (D14) : le mot en relief de la scène `file` devient « texte ». Rendu local à partir d'Instrument Serif Italic, dimensions et pistes inchangées. Le bloc-notes et l'œuf (sans texte) sont publiés comme décor. Test : aucune image à texte d'origine publiée.
- Visibilité réelle (D15) : la couche ne montre plus les images que la référence cachait derrière son décor opaque ou rognait. Les images partiellement visibles sont rognées, et les pistes jamais visibles ne sont plus publiées.
- Profondeur : les images de la couche entrent dans l'empilement commun des scènes (z = 100 + rang relevé). Un dispositif BUILD.md peut s'insérer entre deux images (`data-depth`).
- Mémoire graphique (D16) : fenêtre glissante dans les deux sens (préchargement et libération) ; `photolayer.stats()` ; mesures d'aller-retour dans `perf.mjs`.
- `MOBILE_TEST_PROTOCOL.md` : protocole de test sur iPhone et Android réels.
- CI : tests de l'ancien accueil recâblés vers `classique.html` (`test-entrypoints`, `test-project-scroll`).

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
