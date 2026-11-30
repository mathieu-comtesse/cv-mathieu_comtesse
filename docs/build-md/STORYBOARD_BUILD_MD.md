# BUILD.md v2 : storyboard

Le film se lit avant même d'ouvrir le moteur. 33 séquences, dans l'ordre du défilement, posées sur le film photographique d'origine (291 s, mêmes décors, mêmes cadrages, mêmes mouvements, même rythme). Le sujet change : c'est Mathieu Comtesse, sa façon d'observer les systèmes, de questionner les habitudes et de construire des outils.

- **Planche** : `03_IMAGE_PRODUCTION/CONTACT_SHEETS/STORYBOARD_V2_PRIVE.jpg` (espace privé). Une image par séquence, rendue par le moteur v2 avec les ressources d'origine. Privée, parce qu'elle montre encore la tête d'origine de la protagoniste, en attendant les têtes validées.
- **Détail par séquence** : `NARRATIVE_SCENE_MAP.md` (ce que voit le visiteur, ce qui change, ce que raconte la transformation, ce qu'apporte le texte, ressources, transition).
- **Calage** : `SCROLL_TIMELINES.json` (créneaux de texte, pièces, pauses, étiquettes).
- **Voir le film** : `node tools/build-md/serve.mjs 4174 --private <espace>`, puis `http://localhost:4174/?v2`.

## Le film en sept mouvements

1. **Le réveil** (S01–S06, 0–29 s). Mathieu en pyjama, une tasse, la pièce bleue du matin. « Un rappel, en texte brut. » Des personnages en rang, chacun avec son outil ; des mannequins sur des gâteaux sous cloche (« les indicateurs sont excellents ») ; le mot « texte » en relief sur un comptoir, et dessous la mécanique : équipements, ordres de travail, rapports, et des gens qui interviennent la nuit.
2. **Le vrai travail** (S07, 29–35 s). La longue table nappée, Mathieu au centre, les invités autour. Une parenthèse « (de terrain) » se glisse dans le titre.
3. **Les règles et le conformisme** (S08–S13, 35–58 s). La file derrière la corde rouge. Puis cinq hommes identiques en costume beige : ils lèvent leur chapeau tous ensemble, Mathieu boit son café. Il traverse ; les hommes tournent la tête. « Il y a une différence. » Le caniche qu'on retaille, le manteau trop grand de l'habitude (« On a toujours fait comme ça »), la flèche qui rate la cible.
4. **L'information** (S14–S18, 58–97 s). Un rapport, dix fois le même tableau dans dix cadres (« Il vit dans : une boîte mail, un dossier partagé… »). La galerie des statues qui lisent. La machine à laver : le même contrôle vingt fois par semaine. La réunion et son invité invisible, le tableau de bord.
5. **La mesure** (S19–S23, 97–137 s). Le carlin en équilibre (« Mesurer. Puis attendre un peu »), le métronome (« une cadence régulière n'est pas une performance »), la haie posée au sol (« Le tableau de bord était vert »). Le train rouge : « J'ai d'abord fait circuler des trains. » Les objets qui tombent : une pièce introuvable n'est pas disponible.
6. **Construire et assumer** (S24–S30, 137–259 s). Le croquis et le chevalet ; les essais déchirés. Le miroir qui coche à la place de Mathieu : automatiser ne retire pas la responsabilité. L'homme au pop-corn devant les écrans : une mauvaise décision automatisée reste une mauvaise décision. L'enfant à la toupie : un jeu pour apprendre l'ISO 45001. Le mur coupé en deux : qualité d'un côté, code de l'autre ; le mur n'existe que dans l'organigramme.
7. **L'inachevé** (S31–S33, 259–293 s). La main en manche rayée barre ce qu'il faut arrêter, surligne ce qu'il faut faire plus. La nuit, la lune, les nuages roses : « Si mon absence suffit à arrêter un système que j'ai construit, alors je ne l'ai probablement pas terminé. » Signature, carte du fichier.

## Ce qui reste à produire avant que la planche soit définitive

- Les têtes de Mathieu (en production dans ChatGPT Image), dont les dix nouvelles fiches de `IMAGE_CREATION_JOBS.json` (chef de gare, juge, rangée du réveil).
- La recomposition HTML du passage que la référence dessine en WebGL (S02 à S05, fiche NC01) : les pièces y sont posées, les images pas encore.
