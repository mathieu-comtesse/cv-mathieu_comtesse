# BUILD.md v2 : rapport qualité narratif

État au 30/11/2026. La refonte narrative est accessible avec `?v2`. Le film actuel (v1) reste celui par défaut tant que la v2 n'est pas complète : recomposition du passage WebGL, têtes de Mathieu, version de lecture définitive.

## Tests

| Commande | Résultat |
|---|---|
| `node tools/build-md/test-v2.mjs` | **39/39** : film prêt, durée et étiquettes du film d'origine, un bloc par créneau (77), couche active, texte visible aux instants clés de 9 séquences dont l'obligatoire, rangée d'hommes identiques démultipliée (5 en paysage, 3 en portrait comme la référence), registre et têtes, réversibilité, carte finale, aucune erreur, lien direct ; en 1440×900 et 390×844 |
| `node tools/build-md/test-build-md.mjs` | **612/612** (film v1, inchangé) |
| CI | étape « Refonte narrative v2 » ajoutée au workflow BUILD.md |

## Contrôle de la direction rédactionnelle

| Exigence | État |
|---|---|
| Phrases courtes, peu de texte simultané | 113 lignes en 77 blocs sur 293 s ; un bloc à la fois, 1 à 5 lignes |
| Alternance questions et affirmations, humour sec, chutes | « Le tableau de bord était vert. La réalité avait manifestement oublié de le consulter. » ; « Mille rapports. Combien d'informations ? » ; « Il y a une différence. » |
| Première personne | oui, sur tout le film |
| Décalage entre image et texte | caniche retaillé / procédure impeccable ; cadres identiques / rapport dupliqué ; homme au pop-corn / décision automatisée ; miroir qui coche / responsabilité |
| Pas de copie du manifeste d'origine | textes écrits pour BUILD.md ; le texte d'origine a seulement servi à relever la géométrie des créneaux (privé), jamais repris ni traduit |
| Non-conformisme sans rébellion ni mépris | conformité contre conformisme, règle contre habitude, mesure contre performance, automatisation contre amélioration ; aucune personne ni organisation visée |
| Projets comme conséquences | CERFA (le même contrôle vingt fois), VRE et Nisaru (un rapport qui n'est rattaché à rien), référentiel (plusieurs systèmes, même patrimoine), pilotage financier (un indicateur exact peut rester incomplet), Studio d'extracteurs, Power Automate (responsabilité), THALEOLITHIC (un jeu pour apprendre l'ISO 45001) |
| Aucun fait inventé | parcours (rail, puis qualité et maintenance, histoire) et projets repris de `content.js` et `js/projects-data.js` ; « une pièce disponible mais introuvable » est une conviction, pas un projet revendiqué (B5) |
| Personnalité avant compétences | les compétences et projets restent dans l'index et la carte finale ; le film ne présente pas de catalogue |

## Séquences et quatre questions

Les 33 séquences de `NARRATIVE_SCENE_MAP.md` répondent chacune à : ce que voit le visiteur, ce qui change au défilement, ce que raconte la transformation, ce qu'apporte le texte.

## Points ouverts

| Point | Effet | Suite |
|---|---|---|
| Passage du fichier (S02 à S05) | pièces sans images (rendu WebGL dans la référence) | recomposition HTML des textures d'origine (NC01) |
| Têtes de Mathieu | protagoniste absente du site public | production ChatGPT Image en cours ; 10 fiches complémentaires (`IMAGE_CREATION_JOBS.json`) |
| Portrait | texte en corps minimal sur la géométrie paysage | relevé des créneaux de texte en 390×844 |
| Version de lecture | `MANIFESTE_BUILD_V2.md` (591 mots) suit le film ligne à ligne | à développer en prose avant de remplacer `MANIFESTE_BUILD.md` |
| Bascule par défaut | v1 reste l'accueil | après les trois points ci-dessus et une relecture de Mathieu |
