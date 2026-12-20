# BUILD.md : journal des décisions

Chaque décision indique son motif et ce qu'il faudrait pour la revoir. Les décisions marquées « à valider » attendent l'avis de Mathieu.

## D1. Aucune ressource de la référence n'est publiée

- **Décision.** Les images, textes et le code de HUMAN.md restent dans l'espace de travail privé (`BUILD_MD_WORKSPACE`, hors dépôt). Le site ne référence que des ressources du dépôt, propres à Mathieu Comtesse, inventoriées dans `bmd/assets.lock.json`.
- **Motif.** HUMAN.md est le manifeste personnel d'une autrice identifiée. Ses photographies représentent une personne réelle. Aucune licence ni autorisation n'accompagne le pack. Le protocole (§0, §6, §19) interdit de confondre accessibilité publique et droit de republication. `build.mjs` refuse toute mention de la source tierce dans les fichiers servis.
- **Pour revoir.** Une autorisation écrite de la titulaire des droits, **et** le consentement de la personne représentée pour l'édition de son image. Le pipeline d'intégration est prêt (D7).

## D2. Reproduire les mécanismes mesurés, pas l'expression graphique

- **Décision.** Le moteur est une implémentation originale. Les paramètres repris sont des mesures fonctionnelles relevées sur la référence rejouée en local : correspondance défilement/temps, pauses, beats réversibles, scrub de 1,1, 0,78 écran par seconde de film (0,62 sous 760 px), retour des beats à ×1,6, échelle typographique en `clamp()`, pastilles de 42 px, rayon du point. Les compositions, la distribution des personnages et les décors sont propres à BUILD.md.
- **Motif.** Les idées, les rythmes et les paramètres techniques ne sont pas protégés ; l'expression (photographies, mises en scène, textes) l'est.
- **Écart assumé.** La parité visuelle « photographique » n'est pas recherchée. Voir PARITY_REPORT.md.

## D3. La protagoniste provisoire : le portrait déjà publié, encadré

- **Décision.** Faute de photographies autorisées, Mathieu apparaît par `assets/portrait.jpg`, déjà publié sur le site. Il est accroché au mur d'ouverture, posé sur un chevalet en bout de table et présent à la fin. La photographie de référence personnelle reste privée (§19).
- **Motif.** Ne pas inventer de corps ni de pose (§7). Ne publier aucun portrait non publié. Garder le décalage théâtral (le portrait assiste à la réunion).
- **Pour revoir.** Des photographies validées (production photographique ou séance réelle en pyjama rayé) remplacent l'emplacement `portrait` ou de nouveaux emplacements sans toucher aux coordonnées du moteur (D7).

## D4. Les invités de la table : les machines des projets

- **Décision.** Chaque chapitre est « présidé » par le rendu 3D du projet qui l'illustre (`assets/figures/*-light.webp`), posé sur la nappe, avec son carton numéroté. Une fenêtre narrative ouvre la fiche complète du projet, dont les données viennent de `js/projects-data.js`.
- **Motif.** Les projets deviennent des personnages du film plutôt qu'une grille de cartes (§12), et la source de vérité des gains reste unique.

## D5. L'ancien accueil est conservé en `classique.html`

- **Décision.** `index.html` devient BUILD.md. L'ancien accueil est déplacé par `git mv` vers `classique.html`, avec un titre, une description et une canonique propres. Tous ses projets, démonstrateurs, le parcours et les gains y restent accessibles. BUILD.md y renvoie depuis chaque fiche, l'index et la fin.
- **Motif.** Ne rien perdre (§12), garder les tests et les ancres existantes, rester réversible.
- **À valider.** Faut-il conserver `classique.html` au lancement public ?

## D6. Le texte est la source, le film en dérive

- **Décision.** `bmd/js/content.js` est l'unique source du texte. `tools/build-md/build.mjs` en tire le mode lecture (`#read`), `MANIFESTE_BUILD.md` et contrôle la longueur (1 000 à 1 250 mots ; 1 123 actuellement).
- **Motif.** Accessibilité (lecteurs d'écran, mouvement réduit), téléchargement, cohérence.

## D7. Intégration future des photographies sans toucher au moteur

- **Décision.** Les scènes désignent leurs images par identifiant (`bmd/js/assets.js`). Les dimensions déclarées pilotent la mise en page. `build.mjs` lit `IMAGE_RESULTS.json` (espace privé) et n'écrit dans `bmd/js/assets.validated.js` que les entrées `VALIDATED`, dont les droits commencent par `CLEARED` et qui désignent un emplacement du registre.
- **Motif.** §13 : « Les nouvelles ressources photographiques doivent s'intégrer sans changement arbitraire des coordonnées du moteur. »

## D8. Pas d'étape de compilation pour le site

- **Décision.** Modules ES servis tels quels (GitHub Pages), bibliothèques vendorisées avec leurs licences dans `bmd/vendor/` : GSAP 3.15.1 et ScrollTrigger (licence standard « no charge »), Lenis 1.3.27 (MIT), Matter.js 0.20.0 (MIT). Polices OFL dans `bmd/fonts/` : Bricolage Grotesque Variable, Instrument Serif, Cutive Mono.
- **Motif.** Cohérence avec le reste du dépôt, aucune chaîne de build fragile en production. Le « build » génère et vérifie, il ne transpile pas.

## D9. Saut direct : l'amorti est soldé immédiatement

- **Décision.** `film.seek()` fait défiler, appelle `ScrollTrigger.update()`, termine aussitôt le tween d'amorti, puis rend l'instant exact. Le « mur » de préchargement est suspendu 1,5 s après un saut.
- **Motif.** Défaut constaté en test (D-QA-1) : après un saut, l'amorti repartait de l'ancienne position, faisait rejouer le film en accéléré, et le mur ramenait le défilement en arrière.

## D10. Écho de structure assumé dans « ce que ce fichier est » (à valider)

- **Décision.** La séquence « Un tableau de bord, c'est la surface. Dessous… » reprend le principe d'une surface et de ce qu'il y a dessous. Le texte, l'objet (tableau de bord, équipements, ordres de travail) et la mise en scène (engrenages sous le sol) sont propres à BUILD.md.
- **À valider.** Mathieu peut préférer une autre image d'ouverture pour s'éloigner davantage de la structure d'origine.

## D11. Orchestration et niveaux d'effort

La session n'expose pas de réglage dynamique du niveau de raisonnement. Le travail a tourné à un niveau constant, et les opérations déterministes ont été confiées à des scripts : inventaire, empreintes, conversions, captures, tests. Aucun sous-agent n'a été lancé, et aucun changement de niveau n'est revendiqué.

## D12. Retour aux ressources originales, remplacement exclusif de la tête (29/11/2026)

- **Décision de Mathieu.** Conserver les ressources photographiques originales de HUMAN.md et remplacer **uniquement** la tête de la protagoniste, d'après la photographie de référence personnelle. Pas de nouveau personnage, pas de nouveau pyjama, pas de nouveau décor quand l'original autorisé existe. Les autorisations sont déclarées, sous réserve de leur périmètre (BLOCKERS.md, B1).
- **Conséquences techniques.**
  - Masques limités à la tête, aux cheveux, à la barbe et au raccord du cou, avec un halo réservé au transparent pour une chevelure plus volumineuse ; mains, tasses et pyjama exclus.
  - Toiles de travail au format exact de sortie de ChatGPT Image, sur fond vert.
  - Recomposition déterministe : pixels et alpha hors masque strictement identiques, WebP sans perte.
  - Têtes identiques des atlas recopiées plutôt que rééditées.
- **Intégration.** Le moteur gagne une couche photographique générique (`bmd/js/engine/photolayer.js`). Elle rejoue des pistes d'images (positions, tailles, opacités) relevées sur la référence, en recalant chaque chapitre sur son étiquette. Dans le dépôt public, la couche est inerte (`bmd/js/assets.human.js` vaut `null`). Seule la prévisualisation privée (`serve.mjs --private`) la charge, avec les ressources originales et, dès qu'elles existent, les têtes validées. D1 et D3 sont suspendues pour la prévisualisation privée et restent en vigueur pour la publication jusqu'à la levée de B1.
- **À arbitrer (avec Mathieu).** Dans les pièces de chapitre, les dispositifs de BUILD.md (Ishikawa, machine à laver, hublot…) se superposent aux décors d'origine. Pour chaque scène, il faut choisir entre le décor d'origine, le dispositif BUILD.md, ou une composition des deux. La table, l'ouverture et la fin reprennent déjà fidèlement la référence.

## D13. Publication des ressources originales autorisées (29/11/2026)

- **Fait déclencheur.** Mathieu confirme que les autorisations couvrent la modification, le droit à l'image et la publication (« Oui, tout couvert »). `ASSET_RIGHTS.csv` passe entièrement à `CLEARED`.
- **Décision.** La couche photographique est publiée.
  - `bmd/img/human/` contient 644 images originales qui ne demandent aucune modification : décors, objets, autres personnages, bras en manche de pyjama.
  - `bmd/img/human/layer.json` contient les pistes relevées sur la référence, en variantes paysage (1440×900) et portrait (390×844).
  - `bmd/img/human/assets.lock.json` donne l'empreinte de chaque image.
- **Exclusions maintenues.**
  - La protagoniste d'origine : ses 79 têtes n'entrent qu'éditées et validées. Le build les exclut, et un test le vérifie à chaque exécution.
  - Les 7 images portant du texte de l'original.
  - Le code de la référence (P5 non couvert).
- **Rendu.**
  - La scène de référence est inscrite sans déformation dans l'écran (mise à l'échelle uniforme, centrée).
  - Les invités d'origine reprennent la table, qui n'affiche plus de titre de chapitre (comme la référence : le titre reste dans le fil d'Ariane).
  - Les textes et dispositifs de BUILD.md passent au-dessus des images.
  - Le portrait provisoire de Mathieu reste en place jusqu'aux premières têtes validées.
- **Révise D1 et D3** pour les ressources autorisées.

## D14. Équivalents BUILD.md des images à texte (30/11/2026)

- **Constat.** Sur les 7 images classées « texte », seules les 5 lettres en relief de la scène `file` portent un texte. Le bloc-notes (`skhub-notepad`) et l'œuf à hublot (`skhub-ticket`) avaient été classés sur leur seul nom. Une revue visuelle les reclasse en décor : originaux autorisés, publiés sans modification.
- **Lettres.** Le mot d'origine est remplacé par « texte », tiré de la scène (« Un rappel, en texte brut… »). Son profil de lettres (étroite, large, moyenne, étroite, moyenne) épouse les 5 emplacements. Chaque lettre garde la toile de l'emplacement d'origine (dimensions, ligne de base, centrage), donc les pistes mesurées (position, taille, animation) s'appliquent sans changement.
- **Rendu.** Rendu local et déterministe, sans appel payant (`03_IMAGE_PRODUCTION/pipeline/text_equivalents.py`, espace privé) :
  - glyphe Instrument Serif Italic (police OFL de BUILD.md), épaissi en gardant ses contre-formes ;
  - relief gonflé par champ de distance ;
  - matière céramique crème proche de l'original, avec reflets et occlusion des creux.
- **Publication.** Droits propres (`rights: 'own'`, `text_equivalent: true`, empreinte de l'image remplacée dans `replaces_sha256`). Un test vérifie à chaque format qu'aucune image à texte d'origine n'est publiée.

## D15. Visibilité réelle des images de la référence (30/11/2026)

- **Constat.** Le relevé des compositions ne voyait que les images. Il ignorait le décor HTML et SVG opaque de la référence (pages, murs, panneaux) qui en recouvrait certaines, et les rognages (`overflow`, `clip-path`). La couche rejouait donc des images que la référence cachait : bloc-notes sur la page des listes, objets de la table sous les pièces des chapitres, barre du chapitre 2 sur l'œuf.
- **Correction.** Relevé v2 (`compositions.mjs`, `VIS=1`) : une grille de points par image, testée avec `elementsFromPoint`. Un point compte comme visible si l'image y est touchée (pas de rognage) et qu'aucun élément opaque du décor n'est au-dessus. Les autres images de la couche ne comptent pas : leur ordre est déjà relevé. Chaque image porte sa part visible `v` et, si elle est partielle, sa zone visible.
- **Rendu.** Sous 12 % de part visible, l'image devient transparente. Partiellement visible, elle est rognée (`clip-path: inset`). Les pistes jamais visibles ne sont plus publiées.
- **Limite.** Une occlusion de forme quelconque (non rectangulaire) n'est pas reproduite : l'image reste entière si plus de 12 % en est visible.

## D16. Libération de la mémoire graphique de la couche (30/11/2026)

- Fenêtre glissante dans les deux sens. Une image est créée (préchargée) 4 s de film avant sa première apparition, ou 4 s après sa dernière quand on remonte. Elle est retirée du document au-delà de 8 s, et le navigateur libère alors sa texture.
- `photolayer.stats()` donne les images présentes, les images visibles et la mémoire décodée estimée. `perf.mjs` mesure un aller-retour complet.

## D17. Ancrage des textes et dispositifs dans les décors d'origine (30/11/2026)

- **Mesure.** `fidelity.mjs` (privé) relève, à 7 instants par scène, le texte BUILD.md posé sur des pixels opaques des images de la couche (alpha lu sur l'image). Il distingue le **texte nu**, problème de lisibilité, du **texte d'un panneau opaque** (fenêtre, carte, compteur), simple chevauchement de composition.
- **Échelle du texte.** Dans les pièces des chapitres, quand la couche est active, le texte prend l'échelle de la référence (environ 21 à 40 px au lieu de 30 à 92 px). Il loge dans le mur, au-dessus des personnages d'origine, au lieu de les recouvrir.
- **Placement en espace libre.** `engine/place.js` : un dispositif déclare son intervalle d'apparition et des positions candidates. Il prend la moins encombrée par les images visibles sur tout l'intervalle. Les fenêtres de projet l'utilisent en paysage ; les machines de la table suivent le même principe (`table.placeGuests`).
- **Ancrages ciblés** (paysage et portrait) : titre d'ouverture, réplique de ch01, questions du bas de ch02 à ch05 remontées dans le mur, phrase de ch04 entre le ballon et l'invité, liste de ch07 au-dessus des personnages, verbes de ch10, texte de fin sous la lampe.
- **Résultat (1440×900).** Avant : 36 instants sur 119 avec collision, texte nu et panneaux confondus. Texte nu seul : 13 après la mise à l'échelle et le placement des fenêtres, puis 4 après les ancrages (8 en 390×844). Les 4 restants sont voulus : la main d'origine qui barre et surligne les listes, comme dans la référence, et le bloc « difficulté » tiré de la pile vers le dentier.
- **Rythme.** ch07 et ch09 reçoivent du temps de film (12 et 3 s) pour retrouver leur durée relative dans la référence. Sans cela, le décor photographique y était rejoué 2,3 fois plus vite. Le film passe de 242 à 257 s ; l'écart moyen de part par scène est de 0,96 %.
- **Chevauchements acceptés.**
  - Les cartes de la fosse de ch10 tombent au sol devant les personnages, comme les légumes de la référence.
  - Le graphe de ch02 relie les statues.
  - La roue PDCA roule devant l'invité de ch04.
  - Les panneaux opaques (fenêtres, compteurs, carte finale) restent au-dessus du décor.

## D18. Échecs de CI hérités de `main` : tests reciblés vers l'accueil actuel (30/11/2026)

- **Constat.** Deux jobs échouent sur la PR comme sur `main` : « Scene smoke check » (job `runtime`, `test-annual-gains-browser`) et « Machines 3D » (job `ux`, `test-ux`). Sur `main`, ils échouent à chaque exécution depuis le 23/11/2026 (runs 45194841875 et 45194842072 sur 7cf6fed, 45196678708 et 45196678488 sur fc3ad6a, 46166162615 et 46166162556 sur 9ac469b).
- **Cause.** Le commit f1769fb (`main`) a supprimé 45 pages de l'ancien site.
  - `test-annual-gains-browser` vise `gains.html`, supprimée. La tirelire 3D n'est plus affichée nulle part : sur l'accueil, `#work` porte `data-no-piggy` et le tableau des gains se réduit à sa console.
  - `test-ux` ouvre les onze fiches `projet-*.html`, supprimées. Leur moteur (`refonte/post.js` : dock `.rf-cb-dock`, crochets `__rfTest`) n'est plus chargé par aucune page ; l'accueil réimplémente « Voir la magie » et « Explorer la machine » autrement (vue agrandie, `.cv-magic3d`, `.cv-explore3d`).
- **Décision révisée (même jour).** Les deux tests sont reciblés vers les fonctionnalités telles qu'elles existent sur l'accueil, sans désactivation :
  - `test-ux` : les onze machines de l'accueil. Explorer, panneau ou tiroir à crans, capsule, inspection, démonstration guidée (légende, temps, pause, reprise), sortie, réouverture, mouvements réduits, grand écran : 44/44 en local.
  - `test-annual-gains-browser` : la console des gains. Chiffres exacts, rythme d'une pièce égal au calcul, jours et heures qui le modifient, unité, mois, absence de débordement.
  - Les vérifications des fonctionnalités supprimées par `main` (« Voir la magie », tirelire 3D, crochets des fiches) sont marquées « Retiré », avec leur justification, selon la convention du dépôt.
- **Défaut réel corrigé au passage.** À la fermeture de la vue agrandie d'une machine, le focus retombait sur le `body` ; il revient au bouton « Explorer la machine » (`classique.html`).

## D19. Refonte narrative et photographique : la référence devient le médium (30/11/2026)

- **Direction de Mathieu.** BUILD.md n'est plus un portfolio : c'est un manifeste personnel photographique et cinématographique, dans le langage de la référence. On réutilise au maximum les ressources, compositions et mouvements d'origine, et on abandonne les dispositifs des anciens portfolios sans fonction narrative.
- **Construction (v2, `?v2`).**
  - Le film reprend la durée (291,35 s), les étiquettes et les 244 pauses du film d'origine (`SCROLL_TIMELINES.json`). La couche photographique y rejoue chaque image à sa vitesse d'origine.
  - BUILD.md y pose les pièces peintes en CSS par la référence, d'après un calendrier calé sur les repères mesurés, et le texte de Mathieu, créneau par créneau : même boîte, même corps, même style.
- **Récit.** 33 séquences (`bmd/js/narrative.js`, source unique), chacune avec ses quatre questions, ses ressources, ses têtes et sa transition. Textes originaux à la première personne, sans copie ni traduction de l'original.
- **Séquence obligatoire.** Le conformisme (S08 à S10) est synchronisé sur les gestes mesurés de la rangée d'hommes identiques, avec le texte de Mathieu mot pour mot.
- **Production photographique.** Le registre couvre toutes les séquences. Aucune création n'est demandée : 10 retouches de tête et 2 compositions faites en code (`IMAGE_CREATION_JOBS.json`, espace privé).
- **Correctif de la couche (v1 et v2).** Les copies simultanées d'une même image ont désormais une piste chacune (101 images concernées).
- **Bascule.** Faite le 30/11/2026 (D20).

## D20. La v2 devient l'accueil (30/11/2026)

- **Décision.** `/` sert la v2 ; le premier film reste servi avec `?v1`. Les deux restent testés : `test-v2.mjs` sur `/`, `test-build-md.mjs` sur `/?v1` (612 vérifications inchangées).
- **Pourquoi.** Le passage rendu en WebGL est recomposé, les créneaux portrait sont relevés, la version de lecture est en prose. Ce qui manque encore (têtes, poses assises) est isolé et n'empêche pas une expérience complète.
- **Garde-fou.** La PR reste en brouillon : relecture de Mathieu et validation photographique avant toute fusion.

## D21. Originalité du texte : réécriture (30/11/2026)

- **Constat.** Plusieurs lignes de la v2 reprenaient la structure, voire la traduction, de lignes du manifeste d'origine (ouverture, ch1, ch3, ch6, ch7, ch8, deux listes, signature, citation d'ouverture).
- **Décision.** Tout est réécrit en texte original ; seule la grammaire visuelle (créneaux, corps, rythme) reste empruntée. Un garde-fou automatique dans `test-v2.mjs` refuse les tournures identifiées.

## D22. Inserts de studio de Codex (30/11/2026)

- **Intégration.** Sept inserts (R01 à R07) deviennent des séquences propres (I1 à I7), raccordées après une séquence d'origine. Le film s'allonge de leur durée ; pendant un insert, la couche d'origine est figée par deux repères (`ins:R0x:a/b`) et l'insert la couvre (fond opaque, états par crans, `film.tl.set` : réversible).
- **Publication.** `03_IMAGE_PRODUCTION/pipeline/inserts.py` ne retient que les calques `VALIDATED`, aux droits `SOURCE_P1_CLEARED`, dont l'empreinte correspond au registre de livraison ; `build.mjs` les recopie dans `bmd/img/inserts/` et vérifie empreintes et attributions en CI.
- **Crédits.** Trois objets ont été reconstruits à partir de modèles 3D CC BY 4.0 (Mamiya 645 1000S, Forpinik ; Olivetti Underwood 280, modeldump ; Bonsai_Tree, Mermaid) : attribution dans `NOTICES.md`.

## D23. Positionnement méthodes, qualité, maintenance (30/11/2026)

- **Direction de Mathieu.** Renforcer l'ingénierie méthodes, qualité et maintenance, en équilibre avec la donnée et le logiciel, sans faire de BUILD.md un CV ni une candidature.
- **Construction.** Chaque compétence passe par une situation photographique (`ENGINEERING_METHODS_PROFILE.md`). Les faits suivent le CV du dépôt ; les niveaux de preuve (APPLIED, DEVELOPED, ACADEMIC, IN_PROGRESS, TO_VERIFY) sont dans `EXPERIENCE_EVIDENCE_MATRIX.csv`. Ce qui est à vérifier (référentiel de 22 000 équipements, stocks et pièces de rechange, GeoPrism, IGO, Power Apps, Docker, Rust, NoSQL, pratique de l'AMDEC) n'est pas publié.
- **Accès factuel.** Un panneau « Profil, en clair » à la demande et une section en fin de mode lecture ; jamais pendant le film.

## D24. Économie de texte à l'écran (30/11/2026)

- **Règles du calage** (`narrative_build.mjs`, espace privé) : au plus deux lignes à l'écran (un groupe plus long est montré en paquets successifs dans le même créneau) ; une phrase n'est jamais coupée entre deux blocs ; aucun bloc de moins de 1,2 s, hors listes et écran d'accueil ; aucun chevauchement de blocs ; lignes « mono » sur les créneaux mono d'origine.
- **Ajustement** (`v2.js`) : une ligne qui déborde encore, une fois réduite au plancher, passe à la ligne sur la largeur du cadre (titres d'affichage en portrait).
- **Pourquoi.** Le langage de HUMAN.md tient à peu de texte et à des silences ; la mesure de collisions montrait des blocs de quatre lignes posés sur des personnages et sur la rangée d'hommes en beige.

## D25. Ce que l'accueil v2 télécharge (30/11/2026)

- **Constat.** Avec la v2, le JavaScript du premier chargement passait à 466 Ko (budget 400 Ko) : l'accueil chargeait aussi le récit complet (pour le seul profil), les scènes du premier film et un calage chargé de métadonnées de documentation.
- **Décision.** Le profil a son module (`bmd/js/profile.js`) ; les scènes du premier film ne sont importées qu'avec `?v1` ; le calage servi (`timelines.gen.js`) ne garde que ce que le film lit, la version complète restant dans `SCROLL_TIMELINES.json`.

## D26. Intégration du troisième cycle par Codex (30/11/2026)

- **Constat.** Codex a branché lui-même treize prises nouvelles dans le récit et le moteur v2 (`studio-edit.js`, `narrative.js`, `narrative_build.mjs`, `inserts.py`, `v2-inserts.js`), au-delà du partage prévu (Codex produit, Claude intègre).
- **Décision.** Ces changements, délibérés, sont conservés. Ils ont été vérifiés une fois stabilisés (droits, crédits, texte, tests) avant d'être commités. La métaphore centrale de l'assise est rétablie dans le texte de R01E.
- **Suite.** Pour éviter deux écritures simultanées dans les mêmes fichiers, Codex livre dans `ART_DIRECTION/` et `studio-edit.js` ; le moteur (`bmd/js/engine/`, `scenes/v2*.js`) et le calage restent à Claude.
