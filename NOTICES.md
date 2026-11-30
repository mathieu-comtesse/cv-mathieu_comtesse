# Composants tiers

La démonstration de contrôle de ligne (`ligne-controle.html`, `js/ligne-controle.js`, `tools/controle-ligne/`) s'appuie sur les composants suivants, redistribués avec leurs licences.

| Composant | Rôle | Licence |
|---|---|---|
| Ultralytics YOLO26 (poids et bibliothèque) | détecteur d'objets, entraînement, suivi | AGPL-3.0, <https://github.com/ultralytics/ultralytics> |
| ONNX Runtime Web (`vendor/vision/moteur*`) | exécution du détecteur dans le navigateur | MIT, <https://github.com/microsoft/onnxruntime> |
| hls.js (`vendor/vision/flux-direct.js`) | lecture des flux HLS | Apache-2.0, <https://github.com/video-dev/hls.js> |

Les poids du détecteur (`assets/vision/*.bin`) sont ceux publiés par Ultralytics, exportés au format ONNX. Le code source de ce dépôt est public, conformément à la licence AGPL-3.0.

## Vidéo de démonstration

« Chaîne d'embouteillage de vin effervescent » (2019), Olivier Lemoine, CC BY-SA 4.0, <https://commons.wikimedia.org/wiki/File:Cha%C3%AEne_embouteillage_effervescent.ogv>. La vidéo est lue depuis Wikimedia Commons et n'est pas copiée dans ce dépôt.

## Lettres machines

Les lettres de `jeux/lettres-machines-scene.html` (`jeux/lettres-machines.js`) sont dessinées par le code de ce dépôt, sans composant tiers. Le style (trait d'encre, hachures, lavis, alphabet fait de mécanismes) s'inspire des illustrations de David Macaulay dans « The Way Things Work » ; aucune image de l'ouvrage n'est reproduite.

## La Ville pliée

Le jeu « La Ville pliée » (`jeux/ligne-papier/`) s'appuie sur le kit du skill « papercraft » (`jeux/ligne-papier/papercraft/lib/`, `jeux/ligne-papier/harness.js`, légèrement adapté), Copyright (c) 2026 Shikhar, licence MIT, <https://github.com/xikhar/papercraft>. Le skill complet est installé dans `.claude/skills/papercraft/`. La ville, les pièces, l'héroïne et la logique de jeu (`scene.js`) sont propres à ce dépôt.

## THALEOLITHIC · papier

`jeux/thaleolithic-papier/` rejoue la campagne ISO 45001 de THALEOLITHIC avec un rendu en papier découpé. Les contenus (quêtes, activités, dialogues, Duel des menhirs) sont lus tels quels dans `thaleolithic/Source/Resources/` ; la logique de jeu est portée en JavaScript depuis `thaleolithic/Source/Runtime/` (`campaign.js`). Le rendu s'appuie sur le kit du skill « papercraft » (`jeux/thaleolithic-papier/papercraft/lib/`, `harness.js`), Copyright (c) 2026 Shikhar, licence MIT, <https://github.com/xikhar/papercraft>.

Polices de l'interface (`thaleolithic/fonts/`), SIL Open Font License 1.1 (texte et mentions dans `fonts/OFL.txt`), fichiers WOFF2 de Fontsource : Henny Penny, Copyright (c) 2012 Brownfox ; Chicle, Copyright (c) 2007 Angel Koziupa et Alejandro Paul ; Shantell Sans, Copyright 2022 The Shantell Sans Project Authors ; Kavoon, Copyright (c) 2011-2012 Sorkin Type Co ; Caveat Brush, Copyright 2015 Google Inc.

## BUILD.md (accueil)

| Composant | Rôle | Licence |
|---|---|---|
| GSAP 3.15.1 et ScrollTrigger (`bmd/vendor/gsap.min.js`, `bmd/vendor/ScrollTrigger.min.js`) | timeline du film, défilement lié | licence standard « no charge » de GreenSock, <https://gsap.com/standard-license> |
| Lenis 1.3.27 (`bmd/vendor/lenis.js`) | défilement doux | MIT, `bmd/vendor/LENIS-LICENSE.txt` |
| Matter.js 0.20.0 (`bmd/vendor/matter.min.js`) | physique des cartes du chapitre 10 | MIT, `bmd/vendor/MATTER-LICENSE.txt` |
| axe-core (développement uniquement) | tests d'accessibilité | MPL-2.0, non distribué |

Polices (`bmd/fonts/`), SIL Open Font License 1.1 (textes dans `bmd/fonts/OFL.txt`), fichiers WOFF2 de Fontsource : Bricolage Grotesque, Copyright 2022 The Bricolage Grotesque Project Authors ; Cutive Mono, Copyright 2012 The Cutive Project Authors ; Instrument Serif, Copyright 2022 The Instrument Serif Project Authors.

La mécanique de défilement (timeline pilotée par le défilement, pauses, beats réversibles, point qui ponctue, index des pièces, mode lecture) s'inspire du site HUMAN.md (human-md.ai). Son fonctionnement a été mesuré pour en reprendre les paramètres. Le code et les textes de HUMAN.md ne sont pas repris : le moteur, les scènes et le manifeste sont écrits pour ce dépôt.

Images photographiques de HUMAN.md (`bmd/img/human/`) : ressources originales reprises et adaptées avec l'autorisation déclarée par Mathieu Comtesse le 29/11/2026, couvrant la modification, le droit à l'image et la publication sur ce site. Les images de la protagoniste ne sont publiées qu'après remplacement de sa tête. La liste, les empreintes et le statut de chaque image figurent dans `bmd/img/human/assets.lock.json`. Ces images ne sont pas couvertes par la licence du code de ce dépôt.

Inserts photographiques de BUILD.md (`bmd/img/inserts/`) : prises de studio produites pour BUILD.md à partir des décors originaux autorisés et des objets personnels de Mathieu Comtesse, contrôlées puis publiées par la chaîne privée (statut, droits, empreinte). Trois objets ont été reconstruits en s'appuyant sur des modèles 3D publiés sous licence Creative Commons Attribution 4.0 (<https://creativecommons.org/licenses/by/4.0/>) :

- « Mamiya 645 1000S », Forpinik, <https://sketchfab.com/3d-models/mamiya-645-1000s-d258846216a14ea3893bb561d5ac7d6d> (insert R06) ;
- « Olivetti Underwood 280 », modeldump, <https://sketchfab.com/3d-models/olivetti-underwood-280-5a942f9025b3481a9077840b690b0066> (insert R05) ;
- « Bonsai_Tree », Mermaid (inserts R02 et R19).

Ces prises sont des images nouvelles (photographie, pas de rendu 3D) ; les modèles ont servi de gabarit de forme.
