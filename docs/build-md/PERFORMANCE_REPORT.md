# BUILD.md : performance

Mesures du 29/11/2026, par `node tools/build-md/perf.mjs` (détail : `perf.json`) et `test-build-md.mjs` (`test-results.json`). Serveur local, Chrome headless : les octets et le nombre de requêtes font foi ; les durées absolues dépendent de la machine.

## Budget et mesures

| Poste | Budget | 1440×900 | 390×844 |
|---|---|---|---|
| Premier chargement (sans défilement) | ≤ 2 Mo | 1,37 Mo, 42 requêtes | 1,37 Mo, 42 requêtes |
| dont JavaScript (GSAP, ScrollTrigger, Lenis, modules) | ≤ 400 Ko | 315 Ko | 315 Ko |
| dont polices (2 préchargées) | ≤ 150 Ko | 121 Ko | 121 Ko |
| dont images | ≤ 1,2 Mo | 836 Ko (15 images sur 59 déclarées) | 836 Ko |
| Film prêt (`data-film="ready"`) | ≤ 1 s en local | 245 ms | 208 ms |
| Tâches longues au démarrage | 1 tolérée (construction du film) | 1 (149 ms) | 1 (120 ms) |
| Tâches longues pendant 40 s de lecture continue | 0 | 0 (CPU ×1 et ×4) | 0 (CPU ×1 et ×4) |
| Mémoire JS après 40 s de lecture | ≤ 50 Mo | 8 à 9 Mo | 8 Mo |
| Mémoire JS après le parcours complet des tests | ≤ 50 Mo | 30 Mo (39 Mo avec la couche, v1.2.0) | 28 Mo (40 Mo avec la couche) |
| Images gardant leur source pendant la lecture | ≤ 20 | 17 | 17 |
| Nœuds DOM | ≤ 3 000 | 1 911 | 1 911 |

Parcours complet (chaque chapitre visité deux fois) : environ 8 Mo transférés, dont 1,68 Mo pour la vidéo du hublot, chargée seulement au chapitre 07, et 3,7 Mo pour l'ensemble des ressources du registre (`bmd/assets.lock.json`).

## Dispositifs

- **Chargement progressif.** Chaque scène déclare ses images. Seules la scène courante, la précédente et les deux suivantes sont chargées et décodées (`img.decode()`). Les autres rendent leur source pour libérer la mémoire graphique. Les invités de la table restent chargés (groupe persistant).
- **Mur de préchargement.** Le défilement ne dépasse pas un chapitre dont les images ne sont pas prêtes. Il est suspendu après un saut direct.
- **Matter.js.** Chargé seulement à l'arrivée au chapitre 10 ; simulation arrêtée hors de la scène.
- **Vidéo du hublot.** `preload="none"`, lecture seulement pendant la scène et quand l'onglet est visible.
- **Mode économie.** `?eco`, `saveData`, ≤ 2 cœurs ou ≤ 2 Go : cartes rangées sans physique, une seule scène chargée à l'avance.
- **Mouvement réduit.** Mode lecture d'office, sans grain ni animation.
- **Erreurs réseau.** Une image en erreur devient invisible sans bloquer le film. Le mur laisse passer une scène dont les images sont en erreur. Si le film ne démarre pas, un filet de sécurité affiche le texte au bout de 9 s.

## Limites de la mesure

- En Chrome headless, `requestAnimationFrame` n'est pas calé sur un écran réel (environ 180 images/s) et le rendu se fait sans GPU. Les durées d'image mesurées ne reflètent pas la fluidité perçue sur un appareil réel. Seules les tâches longues et la mémoire sont exploitables.
- À compléter sur appareils réels avant la mise en ligne : un téléphone Android d'entrée de gamme et Safari iOS (voir RELEASE_CHECKLIST.md).

## Couche photographique (v1.2.0)

- `bmd/img/human/layer.json` : 2,7 Mo, **369 Ko compressé** (gzip, comme le sert GitHub Pages). Chargé après le démarrage du film, il ne bloque pas le premier affichage.
- 644 images (29 Mo au total), chargées à la demande : chaque piste est préchargée 4 s de film avant sa première apparition. Une session ne télécharge donc que les images des scènes parcourues.
- À mesurer sur appareil réel : mémoire graphique en fin de parcours complet. Les images de la couche ne sont pas encore libérées après leur dernière apparition, contrairement à celles des scènes BUILD.md.
- Mémoire JS : avec la couche gardée en tableaux ordinaires, le parcours complet des tests montait à 52–63 Mo, au-delà du budget de 50 Mo. Les pistes sont maintenant compactées en tableaux typés (`Float32Array`, 6 valeurs par échantillon). Mesure après un passage par tous les chapitres : **11 Mo**. Parcours complet des tests (exécution finale, `test-results.json`) : **39 à 43 Mo** selon le format, sous le budget de 50 Mo.

## v1.3.0 et v1.4.0 (30/11/2026) : visibilité réelle et libération des images

La v1.4.0 allonge le film de 15 s (257 s au lieu de 242 s, D17). Les mesures ci-dessous sont celles de la v1.4.0, sauf mention contraire.

Mesures `perf.mjs` (détail : `perf.json`), Chrome headless, serveur local.

| Poste | 1440×900 | 390×844 | Commentaire |
|---|---|---|---|
| Lecture continue 40 s, CPU ×1 et ×4 | 0 tâche longue ; image p95 5,7 ms (×1) et 11,2 ms (×4) | identique | inchangé |
| Mémoire JS en lecture | 11 Mo | 12 Mo | budget 50 Mo |
| Mémoire JS après aller-retour complet et ramassage | 10 Mo | 10 Mo | |
| Mémoire JS en fin de parcours complet des tests | 25 à 42 Mo selon le format (v1.4.0 ; 25 à 44 Mo selon les exécutions) | | 39 à 43 Mo en v1.2.0 ; budget 50 Mo |
| Images de la couche présentes au plus (aller / retour) | 107 / 104 | 107 / 103 | 133 avant les intervalles visibles (D16) |
| Images de la couche visibles au plus | 48 / 54 | 48 / 54 | |
| Mémoire décodée estimée au plus (largeur × hauteur × 4) | 215 Mo | 213 Mo | plafond, voir ci-dessous ; 269 Mo avant |
| Images présentes en fin d'aller | 23 (35 Mo) | 16 (22 Mo) | 42 (113 Mo) avant |
| Images présentes en fin de retour | 6 (3,8 Mo) | 3 (3 Mo) | libérées en remontant |
| Couche téléchargée sur un aller-retour complet | 12,8 Mo, 200 images | 12,3 Mo, 200 images | à la demande |
| Premier chargement (4 s après le démarrage) | 4,3 Mo, 52 requêtes | 4,3 Mo, 49 requêtes | dont `layer.json` non compressé (2,8 Mo) ; 381 Ko compressé tel que servi par GitHub Pages, soit environ 1,9 Mo réels |

Ce qui a changé :

- **Fenêtre glissante dans les deux sens**, limitée aux intervalles où chaque image est réellement visible. Une image cachée par le décor d'origine, comme un objet de la table pendant un chapitre, n'est plus gardée.
- **Libération à 8 s.** Une image est retirée du document à plus de 8 s de film de sa prochaine apparition ; le navigateur libère sa texture. Elle est recréée en revenant.

Limites et pistes :

- **Mémoire décodée.** Le chiffre est un plafond. Il compte toutes les images chargées. Or une image masquée (`visibility: hidden`) n'est pas peinte, donc en principe pas décodée. La mémoire graphique réelle n'est mesurable que sur appareil (`MOBILE_TEST_PROTOCOL.md`, M16).
- **Premier chargement.** Il passe au-dessus du budget de 2 Mo en local, car `layer.json` réunit les deux variantes (paysage et portrait). Piste : un fichier par variante, l'autre chargé seulement en tournant l'appareil (environ −190 Ko compressés), ou un découpage par chapitre si la couche grossit avec les têtes validées.
- **Têtes à venir.** Les têtes validées remplaceront des images existantes, aux mêmes dimensions. Elles n'ajoutent ni piste ni requête.
- **Durées d'image.** Les mesures headless (environ 180 images/s, sans GPU) ne reflètent pas la fluidité perçue.

## v2 (2.0.0-beta, 30/11/2026) : accueil v2

Mesures `perf.mjs` sur l'accueil v2 avec les 20 inserts (troisième cycle de Codex compris ; détail : `perf.json`), Chrome headless, serveur local.

| Poste | Budget | 1440×900 | 390×844 | Commentaire |
|---|---|---|---|---|
| Film prêt | ≤ 1 s en local | 270 ms | 287 ms | 341 et 293 ms avant |
| Premier chargement | ≤ 2 Mo | 4,6 Mo, 50 requêtes | 4,6 Mo, 47 requêtes | 4,3 Mo avant ; dont `layer.json` 2,8 Mo non compressé (inchangé, environ 380 Ko servis compressés) |
| dont JavaScript | ≤ 400 Ko | 347 Ko | 347 Ko | dans le budget après D25 (466 Ko au premier essai de la v2) |
| dont images | ≤ 1,2 Mo | 1,18 Mio (1,23 Mo décimaux) | 1,15 Mio | à la limite : textures de l'ouverture chargées d'emblée (+270 Ko) |
| Lecture continue 40 s, CPU ×4 | 0 tâche longue | 0 ; image p95 11,1 ms | 0 ; image p95 11 ms | |
| Mémoire JS en lecture | ≤ 50 Mo | 14 Mo | 15 Mo | |
| Images de la couche présentes au plus | | 154 | 156 | 107 en v1 : la v2 rejoue le film d'origine en entier |
| Mémoire décodée estimée au plus | | 257 Mo | 248 Mo | plafond (voir plus haut) ; 215 Mo en v1 |

Ce qui a changé : profil dans son module, scènes du premier film chargées seulement avec `?v1`, calage servi allégé (D25) ; l'ouverture et les inserts libèrent leurs images à plus de 8 s de film (même règle que la couche) ; les inserts ne sont chargés qu'à l'approche (5 s avant).

Pistes, par ordre d'effet : un `layer.json` par variante (environ −190 Ko compressés) ; textures de l'ouverture chargées après le premier affichage ; calage `timelines.gen.js` encore allégeable (les boîtes portrait et paysage y sont toutes deux). La mémoire graphique réelle reste à mesurer sur appareil (B6).
# Mesure du montage du cycle 3

Émulation Chrome locale en 1440 × 900 et 390 × 844. La mesure de lecture couvre huit secondes à l’établi, avec le processeur ralenti quatre fois. Les chiffres d’octets du serveur local sont relevés sans compression HTTP.

| Mesure | 1440 × 900 | 390 × 844 | Budget |
|---|---:|---:|---:|
| Film prêt | 296 ms | 321 ms | 1 s |
| JavaScript initial | 347 Ko | 347 Ko | 400 Ko |
| Images d’insert au chargement initial | 0 octet | 0 octet | à la demande |
| Chargement initial total | 4,59 Mo | 4,56 Mo | 2 Mo, dépassé localement |
| Tas JS pendant la lecture de l’atelier | 17,16 Mio | 10,57 Mio | 50 Mio |
| Temps d’image p95 et tâches longues | 5,7 ms, 0 | 11,2 ms, 0 | 0 tâche longue |

Le manifeste des inserts et leurs images sont chargés à l’approche du premier plan concerné. Mesure sur les 20 inserts : 39 images superposées ou préchargées au maximum, 0 au retour à l’ouverture. Le dépassement du budget initial vient surtout des 2,8 Mo de la couche photographique historique servie sans compression.
