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
