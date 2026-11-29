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
