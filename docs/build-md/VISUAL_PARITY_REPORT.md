# BUILD.md v2 : parité visuelle avec la référence photographique

Mesures du 30/11/2026 sur le film v2 (accueil), comparé au film d'origine rejoué en local (privé). Le principe de la v2 : la référence est le médium. Le film BUILD.md en reprend la durée, les étiquettes, les pauses, les décors, les cadrages, les mouvements et l'échelle typographique ; seuls le texte et la tête changent.

## Ce qui est identique par construction

| Élément | Référence | BUILD.md v2 | Comment |
|---|---|---|---|
| Durée du film | 291,35 s | 291,35 s de film d'origine, plus 54,4 s d'inserts de studio (20) et 1,6 s de carte finale (347,3 s) | `SCROLL_TIMELINES.json` ; pendant un insert, la couche d'origine est figée (repères `ins:*`) |
| Étiquettes (chapitres) | 16 | les mêmes 16, décalées de la durée des inserts qui les précèdent, plus `md` | fil d'Ariane et index BUILD.md |
| Pauses (défilement sans avancée du film) | 244 | les mêmes 244, plus une par insert | même longueur de défilement par scène |
| Images rejouées | relevé v2 à visibilité réelle | 912 pistes en paysage, 850 en portrait, 658 images publiées | recalage identité : chaque image à sa vitesse d'origine |
| Copies simultanées d'une même image | 101 images (rangée d'hommes, cadres, étoiles, pieds) | une piste par copie | corrigé le 30/11/2026 ; auparavant fusionnées en une seule |
| Polices | Bricolage Grotesque, Instrument Serif italique, Cutive Mono | les mêmes (OFL) | |
| Créneaux de texte | 259 blocs relevés | 113 lignes de Mathieu dans 77 blocs, dont 71 posés sur un créneau d’origine | même boîte, même corps, même entrée ; corps réduit si la phrase est plus longue que le mot d'origine |

## Ce qui diffère, et pourquoi

| Écart | Cause | Suite |
|---|---|---|
| Moins de texte simultané (environ 3 fois moins de blocs) | choix éditorial : phrases courtes, silences, une idée par plan | conforme à la direction (peu de texte à l'écran) |
| Passage du fichier (0,6 à 15,7 s) | la référence le dessine en WebGL | **fait** : recomposé en HTML avec les mêmes textures (`v2-opening.js`), quatre plans liés au défilement ; en portrait, chaque plan est recadré comme dans la référence (caméra relevée en 390×844) |
| Pièces peintes en CSS par la référence (table, papier des listes, nuit, mur du fichier) | non rejouées | refaites par BUILD.md : calendrier des pièces calé sur les repères mesurés (ouverture de la pièce, retour à la table) |
| Protagoniste absente du site public | têtes d'origine exclues tant que celles de Mathieu ne sont pas validées | présente dans l'aperçu privé ; publiée tête par tête après validation |
| Portrait (390×844) | **fait** : créneaux de texte relevés sur la référence en 390×844 (boîte et corps) | — |
| Sept inserts de studio (I1 à I7) | plans nouveaux, absents de la référence, dans son langage (fonds unis, objets réels, crans) | livraison de Codex, calques validés ; voir `DELIVERY_REGISTER.json` |

## Séquence obligatoire : le conformisme (S08 à S10, 36 à 45,3 s)

Ressources d'origine conservées sans modification : file de personnages, corde rouge, poteaux dorés, mur bleu, sol rose, cinq hommes identiques en costume beige et chapeau (`c1s-avg-*`, cinq copies). Synchronisation mesurée sur la référence :

| Instant | Image | Texte |
|---|---|---|
| 36,0–37,8 s | la file diverse derrière la corde | On m'a appris à respecter les règles. |
| 37,8–39,8 s | les hommes identiques apparaissent | Ce qui ne veut pas dire que je les considère toutes comme *pertinentes*. |
| 39,8–41 s | Mathieu arrive en pyjama, sa tasse à la main | La conformité m'intéresse. |
| 41–43,5 s | les chapeaux se lèvent tous ensemble ; Mathieu s'accroupit, lit | Le conformisme, beaucoup moins. |
| 43,5–45,3 s | Mathieu traverse ; les hommes tournent la tête | Il y a une *différence*. |

Aucune pose n'a été demandée à ChatGPT Image : la référence contient déjà l'entrée, l'accroupissement, la lecture et la traversée de la protagoniste. Seule sa tête sera remplacée (travaux existants de `IMAGE_JOBS.json`).

## Mesures

- Planche : `03_IMAGE_PRODUCTION/CONTACT_SHEETS/STORYBOARD_V2_PRIVE.jpg` (33 séquences).
- Tests : `node tools/build-md/test-v2.mjs` (voir `NARRATIVE_QA_REPORT.md`).
