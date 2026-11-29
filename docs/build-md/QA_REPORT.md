# BUILD.md : rapport qualité

## Résultat

`node tools/build-md/test-build-md.mjs` : **604 vérifications sur 604 réussies** (v1.2.0, couche photographique active ; 592/592 en v1.0.0) (résultats bruts : `test-results.json`). Formats 1920×1080, 1440×900, 1280×720 et 390×844 (tactile), plus mouvement réduit, téléphone couché, lien direct et page classique.

`node tools/build-md/build.mjs --check` : OK. 19 modules à la syntaxe valide, 44 ressources présentes et hachées, 12 projets, 14 expérimentations, manifeste de 1 123 mots, aucune mention de la source tierce dans les fichiers servis.

Tests existants du dépôt (workflow « Site integrity ») : `seo-build --check`, `test-site-consistency` (3 pages), `test-annual-gains`, `test-project-metadata`, `test-indicators` passent.

## Couverture par format

| Vérification | Détail |
|---|---|
| Démarrage | film prêt, 17 étiquettes, Bricolage et Instrument Serif chargées, aucune erreur JS ni ressource 404 |
| Chaque chapitre (34 positions) | chapitre courant, fil d'Ariane exact, une pièce visible, aucun défilement horizontal, aucun mot hors cadre |
| Réversibilité | état identique au même instant après un passage plus loin (ch3↔ch5, file↔ch2, ch10↔outro), défilement aller-retour à la molette ou au toucher |
| Navigation | flèches gauche et droite, index (ouverture, saut direct au chapitre 04, Échap), lien direct `/#ch8`, retour au début |
| Fiches projet | fenêtre du chapitre 06, fiche CERFA ouverte, focus piégé, Échap ferme et rend le focus |
| Interactions | physique Matter.js active (chapitre 10), volet du hublot manipulable, « regarder » défile seul et rend la main |
| Fin | six actions du fichier : lire, télécharger, projets, CV, LinkedIn, version classique |
| Mode lecture | lien « Aller au texte », retour « voir le film », un seul h1, 0 lien cassé, MANIFESTE_BUILD.md téléchargeable |
| Accessibilité (axe-core : WCAG 2 A et AA, plus bonnes pratiques en mode lecture) | **aucune violation**, tous niveaux confondus, en mode film comme en mode lecture, sur les quatre formats |

## Défauts relevés et traités (PDCA)

| # | Défaut | Cause | Preuve | Correction | Résultat |
|---|---|---|---|---|---|
| D-QA-1 | Après un saut (index, flèches, lien direct), le film rejouait en accéléré puis revenait en arrière | l'amorti ScrollTrigger repartait de l'ancienne position ; le mur reprenait la main pendant ce rejeu | instrumentation : temps 23,74 → 13,06 à +100 ms ; défilement ramené au mur | `seek` solde l'amorti après `ScrollTrigger.update()` ; mur suspendu 1,5 s après un saut | stable à +100 ms et +1 s ; tests de navigation verts |
| D-QA-2 | Pièce d'ouverture invisible au chargement | bascule de visibilité placée à t = 0,0001 sur la timeline | capture noire | visibilité initiale posée directement quand la scène commence à 0 | corrigé |
| D-QA-3 | Arête d'Ishikawa et liens en pointillés | `pathLength` combiné à `vector-effect: non-scaling-stroke` | planche ch1 et ch2 | viewBox recalé en pixels réels (`fitLines`) | traits pleins |
| D-QA-4 | Astérisques visibles (« *une preuve.* ») | l'emphase ne gérait qu'un seul mot | planche ch2 | emphase sur plusieurs mots | corrigé |
| D-QA-5 | Invités de la table absents à partir du chapitre 06 | le groupe d'images de la table était libéré | planche ch6 | groupe persistant | corrigé |
| D-QA-6 | Phrase finale illisible sur le sol orange (ch4) | position basse sur le sol | planche ch4 | ligne remontée au-dessus du sol | corrigé |
| D-QA-7 | Cale « standard » visible avant la roue | absente de l'apparition | planche ch4 | ajoutée à l'apparition | corrigé |
| D-QA-8 | Cartes de la fosse démesurées | l'attribut `height` des images s'imposait | planche ch10 | `height: auto` et rapport 4/3 | corrigé |
| D-QA-9 | Volet du hublot visible hors du cadre | découpe appliquée à l'élément animé lui-même | planche ch7 | découpe sur un conteneur fixe | corrigé |
| D-QA-10 | Mobile : citation sur le socle ; verbes du chapitre 10 superposés ou hors écran | positions de bureau reprises telles quelles | planche 390×844 | placements mobiles dédiés, chute d'« Échouer » réduite | test « aucun mot hors cadre » vert |
| D-QA-11 | Le sol se terminait pendant la descente sous la surface | caméra trop courte (170 % de l'écran) | planche « file » | caméra sur 200 %, descente de 50 % | corrigé |
| D-QA-12 | axe : pas de repère `main`, contenu hors repère | article de lecture non contenu dans `main` | `test-results.json`, `axeRead` | `<main id="main">` autour de l'article | 0 violation à l'exécution complète suivante |

## Garde-fous de la couche photographique (v1.2.0)

À chaque format, trois vérifications :
- la couche est active ;
- aucune image chargée n'est absente du registre autorisé (`bmd/img/human/assets.lock.json`, droits `cleared`) ;
- aucune tête d'origine de la protagoniste n'est publiée (classification vérifiée de l'inventaire, champ `protagonist_head`).

Défaut D-QA-13 : la mémoire JS dépassait le budget (52–63 Mo) avec les pistes en tableaux ordinaires. Les pistes sont maintenant compactées en tableaux typés : 39–43 Mo.

## Ce que les tests ne couvrent pas

- Appareils réels (Safari iOS, Android d'entrée de gamme), lecteurs d'écran réels (VoiceOver, NVDA) : à faire avant la mise en ligne.
- Comparaison visuelle aux ressources photographiques validées : il n'en existe pas (BLOCKERS.md, B1 à B3).
- Le contrôle « aucun mot hors cadre » porte sur la largeur ; les chevauchements verticaux entre lignes et objets sont vérifiés par lecture des planches, pas par un test automatique.
