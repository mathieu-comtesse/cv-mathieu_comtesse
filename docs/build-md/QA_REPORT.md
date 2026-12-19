# BUILD.md : rapport qualité

## Résultat

`node tools/build-md/test-v2.mjs` : **86 vérifications sur 86 réussies** (accueil v2, 2.0.0-beta, 30/11/2026). `node tools/build-md/test-build-md.mjs` : **612 vérifications sur 612 réussies** (premier film en `?v1`, v1.4.0, 30/11/2026 ; 608/608 en v1.3.0, 604/604 en v1.2.0, 592/592 en v1.0.0) (résultats bruts : `test-results.json`). Formats 1920×1080, 1440×900, 1280×720 et 390×844 (tactile), plus mouvement réduit, téléphone couché, lien direct et page classique.

`node tools/build-md/build.mjs --check` : OK. 21 modules à la syntaxe valide, 44 ressources propres présentes et hachées, 658 images de la couche photographique (653 originaux autorisés et 5 équivalents texte, empreintes vérifiées), 12 projets, 14 expérimentations, manifeste de 1 123 mots, aucune mention de la source tierce dans les fichiers servis.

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

Depuis la v1.3.0, une quatrième vérification par format : aucune image à texte d'origine n'est publiée. Depuis la v1.4.0, une cinquième : les dispositifs sont ancrés dans les décors d'origine (10 machines posées sur la table ; fenêtres de projet placées en espace libre en paysage, à leur place d'origine en portrait). Les 5 équivalents BUILD.md ont des droits propres et une empreinte différente de l'image remplacée.

| # | Défaut | Cause | Preuve | Correction | Résultat |
|---|---|---|---|---|---|
| D-QA-14 | Images d'origine visibles alors que la référence les cachait (bloc-notes sur la page des listes, objets de la table sous les pièces, barre sur l'œuf du chapitre 02) | relevé limité aux images, aveugle au décor HTML opaque et aux rognages | captures aux mêmes instants ; 27 % des apparitions relevées étaient cachées | relevé v2 avec visibilité réelle (D15) | défauts disparus aux mêmes instants |
| D-QA-15 | Mot en relief de la scène `file` sur la phrase « Entièrement le même problème » | texte placé en haut, là où montent les lettres | capture et mesure de collision | fragments placés sous la rampe des cames, comme le texte d'origine | 0 collision mesurée dans la scène |
| D-QA-16 | La couche passait de la table à la pièce avant l'iris de BUILD.md | recalage limité aux débuts de chapitre | captures ch02 | 20 repères intermédiaires par format (`film.mark`) | transitions alignées |
| D-QA-17 | Machines des projets absentes de la table quand la couche est active | `.tb-guest` masqué pour éviter le doublon avec les invités d'origine | captures des 10 arrêts | machines posées sur la nappe dans l'espace libre (`table.placeGuests`) | 10 machines visibles, derrière les personnages d'origine |
| D-QA-18 | Mémoire graphique : images de la couche jamais libérées | préchargement en avant seulement | `photolayer.stats()` | fenêtre glissante dans les deux sens (D16) | mémoire JS en fin de tests : 25–44 Mo selon l'exécution (39–43 avant) |
| D-QA-19 | Texte BUILD.md posé sur les personnages et objets d'origine | échelle de texte de BUILD.md (jusqu'à 92 px) bien plus grande que celle de la référence ; fenêtres de projet à place fixe | mesure de collision à 7 instants par scène (alpha lu sur les images) | texte des pièces à l'échelle de la référence, fenêtres en espace libre, ancrages par scène (D17) | texte nu sur photo : 4 instants en 1440×900 (tous voulus), 8 en 390×844 (écarts acceptés) |
| D-QA-20 | Décor photographique de ch07 rejoué 2,3 fois trop vite | chapitre BUILD.md de 17 s contre 40 s dans la référence | mesure du rythme par scène | 12 s de film ajoutées à ch07, 3 s à ch09 | parts de film à 0,96 % près en moyenne |

Pipeline photographique (espace privé) : `test_pipeline.py` **18/18**, dont les cinq nouvelles vérifications de l'import : identification par contenu, recomposition, archivage d'une tentative précédente, page de revue, idempotence.

## CI de la PR

Au vert : BUILD.md (build `--check` et tests de bout en bout), Site integrity, THALEOLITHIC Web publication. Deux régressions venaient de la branche (`test-entrypoints`, `test-project-scroll`, qui visaient l'ancien accueil dans `index.html`) : corrigées en visant `classique.html`. « Scene smoke check » et « Machines 3D » échouaient à l'identique sur `main` depuis le 23/11/2026, parce que `main` a supprimé les pages qu'ils testaient. Ils sont reciblés vers l'accueil actuel, sans désactivation : `test-ux` 44/44 en local, `test-annual-gains-browser` au vert en local (DECISIONS.md, D18).

## Ce que les tests ne couvrent pas

- Appareils réels (Safari iOS, Android d'entrée de gamme), lecteurs d'écran réels (VoiceOver, NVDA) : à faire avant la mise en ligne.
- Comparaison visuelle aux têtes validées : il n'en existe pas encore (BLOCKERS.md, B2).
- Fidélité scène par scène : mesurée à 7 instants par scène (PARITY_REPORT.md, section 9), sans seuil bloquant ; les collisions restantes sont à arbitrer.
- Le contrôle « aucun mot hors cadre » porte sur la largeur ; les chevauchements verticaux entre lignes et objets sont vérifiés par lecture des planches, pas par un test automatique.
