# BUILD.md v2 : rapport qualité narratif

État au 30/11/2026. La v2 est l'accueil (`/`) ; le premier film, à dispositifs, reste servi avec `?v1`. 33 séquences calées sur le film d'origine (cible : environ trente) et 20 sous-séquences de studio, chacune rattachée à la séquence qui la précède (7 du premier lot, 13 du troisième cycle de Codex, intégrés par Codex et vérifiés ici).

## Tests

| Commande | Résultat |
|---|---|
| `node tools/build-md/test-v2.mjs` | **86/86** en 1440×900 et 390×844 : film prêt, durée et étiquettes, un bloc par créneau, couche active, texte visible aux instants clés, rangée d'hommes identiques, registre et têtes, **20 inserts** (fond et état chargés, décor d'origine figé, texte), insert réversible, **profil en clair** depuis l'index, réversibilité, carte finale, aucune erreur, lien direct ; plus, hors navigateur : texte obligatoire mot pour mot, garde-fou d'originalité, 40 séquences, profil en clair dans le mode lecture |
| `node tools/build-md/test-build-md.mjs` | **612/612** (premier film en `?v1`, mode lecture, téléphone couché, liens) |
| `node tools/build-md/build.mjs --check` | vert (29 modules) |
| tests du pipeline photographique | OK (T1 à T8) |

## Direction rédactionnelle

| Exigence | État |
|---|---|
| Langage de HUMAN.md : phrases courtes, silences, humour sec | « Sous la cloche, tout est conforme. On soulève quand même. » ; « Une rayure, c'est déjà une donnée. » ; « Le même geste, à chaque tour. Le répéter ne le rend pas utile. » |
| Texte original, sans reprise ni traduction du manifeste d'origine | **corrigé le 30/11/2026** : l'ouverture, ch1, ch3, ch6, ch7, ch8, les listes et la signature reprenaient la structure ou la traduction de lignes d'origine ; tout a été réécrit (D21). Garde-fou automatique dans `test-v2.mjs` |
| Texte obligatoire du conformisme | mot pour mot (S08 à S10), vérifié par test |
| Positionnement méthodes, qualité, maintenance | titre du métier (« méthodes, qualité, maintenance »), mécanique sous l'indicateur (S06), GMAO et traçabilité (S15, I3), maintenance préventive (I4), défaillances et criticité (S27), Lean (I6), amélioration continue (I7) ; voir `ENGINEERING_METHODS_PROFILE.md` |
| Équilibre avec la donnée et le logiciel | S25 (du document à la donnée), S26 et S28 (automatisation assumée), S30 (« Méthodes d'un côté. Données de l'autre. Sur le terrain, c'est le même problème. ») |
| Non-conformisme sans mépris | I1 : quatre places, une exigence, une méthode différente ; aucune personne ni organisation visée |
| Aucun fait inventé | faits du CV du dépôt et de `js/data.js` ; niveaux de preuve dans `EXPERIENCE_EVIDENCE_MATRIX.csv` ; ce qui est « à vérifier » n'apparaît ni dans le film ni dans le profil |
| Jamais un CV | le profil factuel est un panneau à la demande (index, carte finale) et une section en fin de mode lecture, jamais à l'écran pendant le film |

## Séquences et quatre questions

Les 33 séquences et 20 sous-séquences de `NARRATIVE_SCENE_MAP.md` répondent chacune à : ce que voit le visiteur, ce qui change au défilement, ce que raconte la transformation, ce qu'apporte le texte.

## Points ouverts

| Point | Effet | Suite |
|---|---|---|
| Têtes de Mathieu | protagoniste absente du site public | production ChatGPT Image en cours |
| Poses assises (AD23, AD24) | I1 et I7 sans Mathieu | Codex, après prises approuvées |
| Scènes d'ingénierie EJ01 à EJ13 | 5S, AMDEC, fiabilité, pièce de rechange, GMAO, qualité des données, métrologie, performance, Lean, automatisation, management transversal, transmission, « nous sommes quatre » | fiches pour Codex (`ENGINEERING_IMAGE_JOBS.json`, privé) ; intégration par `inserts.py` dès validation |
| Relecture de Mathieu | texte et positionnement | avant fusion de la PR |

## Troisième cycle de Codex (30/11/2026, soir)

Codex a intégré lui-même treize prises nouvelles (`bmd/js/studio-edit.js`) : la quatrième place (R01E, les trois hommes en beige assis ensemble, l'Ekstrem vide), la hauteur du lot (R09), le rapport introuvable (R15), suivre la trace (R16), la transmission (R20), la juste mesure (R08), les traces (R10), la maintenance invisible (R11), la dépose (R12), avant que ça roule (R14), la réaction en chaîne (R13), le geste impeccable (R17), le même sillon (R18), le temps long (R19), la machine continue (R21).

Vérifié ici : droits (227 calques `cleared-sources`, crédits CC BY déjà dans `NOTICES.md`), texte (court, à la première personne, aucun chiffre ni projet inventé), tests (v2 86/86, v1 612/612, `build --check`, pipeline). Rétabli : la métaphore centrale demandée (« L’exigence est la même. La méthode diffère. ») sur R01E, que le remplacement de I1 avait fait disparaître.

Le test `tools/build-md/test-cycle3.mjs` compare les calques visibles triés par profondeur et rôle. Derniers regards et regard frontal identiques pendant l’attente de Mathieu. Les 124 états par format passent dans les deux sens et après arrêt. Le même test vérifie la molette, le plateau japonais et la libération des images. Il est ajouté à la CI.
