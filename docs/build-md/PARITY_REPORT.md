# BUILD.md : rapport de parité

Mesures du 29/11/2026. La référence (HUMAN.md) a été **rejouée en local** à partir des réponses réseau capturées. Son moteur, exposé par le bundle, a été interrogé directement. Le site tiers n'a reçu aucune requête pendant les mesures. Les captures comparatives contiennent des images tierces : elles restent dans l'espace privé (`04_QA/parity/`) et ne figurent pas dans ce dépôt.

Méthode : mêmes formats (1440×900, puis 390×844, 1920×1080, 1280×720), mêmes positions relatives. Un score global de similarité n'est volontairement pas calculé (protocole §16) : chaque famille d'écart est rapportée séparément.

## 1. Mécanismes : reproduits

| Mécanisme | Référence (mesuré) | BUILD.md | Statut |
|---|---|---|---|
| Timeline maîtresse en pause, pilotée par le défilement | oui | oui (`engine/film.js`) | identique |
| Amorti ScrollTrigger (`scrub`) | 1,1 | 1,1 | identique |
| Hauteur de défilement par seconde de film | 0,78 écran (0,62 sous 760 px) | 0,78 / 0,62 | identique |
| Pauses (le défilement avance, le temps non) | oui | oui | identique |
| Beats déclenchés, rejoués à l'envers en reculant | ×1,6 au retour | ×1,6 | identique |
| Étiquettes et fil d'Ariane | 16 | 17 (dont `md`) | équivalent |
| Point orange qui saute d'ancre en ancre (ressort, saut parabolique, écrasement) | oui | oui (`engine/dot.js`) | réimplémenté |
| Rayon du point | max(5, min(9,5, 0,85 % du petit côté)) | idem | identique |
| Lenis (défilement doux) + ScrollTrigger | oui | oui (sauf tactile et mouvement réduit) | identique |
| Matter.js (objets physiques) | oui | oui (chapitre 10, chargé à la demande) | équivalent |
| Mode « regarder » (le film défile seul, le défilement rend la main) | oui | oui | identique |
| Index : une carte par chapitre, couleur de la pièce, saut direct | oui | oui, plus les cartes du fichier | équivalent + |
| Mode lecture sémantique (lecteurs d'écran, mouvement réduit) | oui | oui, généré depuis la source du texte | identique |
| Lien d'évitement « aller au texte » | oui | oui | identique |
| Téléphone couché : invitation à le redresser | oui | oui | identique |
| « Mur » : attendre les images de la scène suivante | oui (frein) | oui (frein + chargement progressif) | équivalent |
| Grain photographique en surimpression | oui | oui (SVG, animation en pas) | équivalent |
| WebGL | un appel `getContext('webgl')` et un `createShader` dans le bundle (usage non déterminé) | aucun | écart non qualifié, sans effet visible identifié sur les captures |

## 2. Typographie et interface : reprises à l'identique

| Jeton | Valeur |
|---|---|
| Familles | Bricolage Grotesque Variable (opsz 24), Instrument Serif (romain et italique), Cutive Mono : mêmes familles, mêmes sous-ensembles Fontsource, licence OFL |
| `--fs-word` | clamp(48px, 7vw, 140px) ; portrait clamp(40px, 13vw, 90px) |
| `--fs-say` | clamp(36px, 5vw, 100px) ; portrait clamp(34px, 9.6vw, 64px) |
| `--fs-head` / `--fs-cap` / `--fs-note` / `--fs-mono` | 4,6 vw / 2,6 vw / 1,6 vw / 1,45 vw (mêmes bornes) |
| Marges | `--pad` clamp(16px, 2.4vw, 40px) ; `--top` max(15vh, 112px) |
| Pastilles | 42 px de haut, 15 px gras 700, 17 px de marge, rayon complet |
| Courbe d'interface | cubic-bezier(0.16, 1, 0.3, 1) |
| Titre d'ouverture | clamp(64px, 12vw, 180px), interlignage 0,9, approche −0,04 em, extension en serif italique 1,12 em |

Écart intentionnel : couleurs. Même famille de pièces franches (cobalt, orange, moutarde, jaune, ciel, sauge, lilas, vert, rose, beurre, nuit), mais avec des valeurs et un accent propres (`#ff4a12`, la lanterne d'un signal ferroviaire).

## 3. Structure narrative : très proche

Position de chaque chapitre en part de la durée du film :

| Étiquette | Référence | BUILD.md | Écart |
|---|---|---|---|
| open | 0,000 | 0,000 | 0 |
| file | 0,002 | 0,002 | 0 |
| job | 0,101 | 0,098 | −0,003 |
| ch1 | 0,121 | 0,114 | −0,006 |
| ch2 | 0,199 | 0,197 | −0,003 |
| ch3 | 0,276 | 0,269 | −0,007 |
| ch4 | 0,334 | 0,334 | +0,001 |
| ch5 | 0,413 | 0,414 | +0,001 |
| ch6 | 0,471 | 0,490 | +0,019 |
| ch7 | 0,539 | 0,578 | +0,038 |
| ch8 | 0,676 | 0,649 | −0,027 |
| ch9 | 0,741 | 0,724 | −0,016 |
| ch10 | 0,830 | 0,801 | −0,029 |
| stop | 0,890 | 0,863 | −0,027 |
| more | 0,918 | 0,912 | −0,006 |
| outro | 0,946 | 0,959 | +0,013 |

Écart absolu moyen : 0,012 de la durée. Le plus grand écart (chapitre 07, +0,038) vient du hublot, plus long que la scène de la référence.

## 4. Densité : écart localisé, documenté

| Mesure (1440×900) | Référence | BUILD.md | Rapport |
|---|---|---|---|
| Durée de la timeline | 291,35 s | 242,23 s | 0,83 |
| Longueur virtuelle (durée + pauses) | 681,98 | 397,93 | 0,58 |
| Hauteur de défilement | 479 647 px | 280 264 px | 0,58 |
| Pauses | 244 (390,6 s) | 89 (155,7 s) | 0,36 / 0,40 |
| Beats | 661 | 188 | 0,28 |
| Texte visible par écran (moyenne de 32 positions) | 69,5 car. / 19,0 mots | 63,9 car. / 14,6 mots | 0,92 / 0,77 |
| Texte visible (médiane) | 54 car. | 42 car. | 0,78 |
| Écrans sans texte | 5 sur 32 | 0 sur 32 | — |

Lecture : la quantité de texte simultanément visible est proche de la référence (protocole §9). En revanche, le film est plus court et compte trois fois moins de beats. La référence multiplie les micro-animations photographiques image par image (marches, gestes, objets) ; BUILD.md les remplace par un dispositif par chapitre. C'est l'écart principal, et il découle directement du blocage B1 : sans séquences photographiques autorisées, il n'y a rien à animer image par image.

## 5. Écarts intentionnels

1. **Personnage.** Aucune photographie de la protagoniste d'origine. Mathieu apparaît par son portrait déjà publié (D3). Le pyjama, les chaussons et les poses d'origine ne figurent donc dans aucune ressource : critère du protocole non atteint, bloqué par B1 et B2.
2. **Distribution et décors.** Les objets photographiques détourés de la référence sont remplacés par les machines 3D des projets, les dioramas et des dispositifs dessinés en code : arête d'Ishikawa, graphe de liens, jauge de criticité, roue PDCA calée, pile « difficulté », machine à laver CERFA, hublot, compteur, passage de relais, fosse physique.
3. **Contenu.** Manifeste original en français, sur le parcours de Mathieu (D6).
4. **Navigation.** L'index ajoute les cartes Projets, Expérimentations, Parcours, Compétences, Contact et Version classique.

## 6. Pour aller plus loin

- Porter la densité de beats vers la référence dès que des séquences photographiques autorisées existent : marches, gestes, objets image par image.
- Allonger les pauses de lecture sur les chapitres 06 à 10 si les tests utilisateurs montrent une lecture trop rapide.

## 7. Parité photographique (v1.2.0, ressources originales publiées)

Mesure : 48 points (20 %, 50 % et 80 % de chaque chapitre), 1440×900. Pour chacun, l'instant du film est ramené à l'instant de la référence (`photo.refTime`). Les images visibles dans la référence à cet instant sont comparées à celles visibles dans BUILD.md.

| Mesure | Résultat |
|---|---|
| Images publiables de la référence visibles aux mêmes instants | **471 sur 471 (100 %)**, chaque chapitre à 100 % (« file » : aucune image publiable à ces instants) |
| Images exclues volontairement | protagoniste d'origine (en attente des têtes éditées), 7 images à texte de l'original |
| Inscription | uniforme et centrée, sans déformation ; variante portrait relevée en 390×844 |

Ce que la mesure ne dit pas :
- Le recalage temporel est linéaire entre deux étiquettes. Un geste dont l'instant compte (une main qui se pose au moment d'un mot) peut tomber légèrement avant ou après le mot correspondant de BUILD.md.
- Dans les pièces de chapitre, les dispositifs de BUILD.md se superposent aux décors d'origine. C'est un arbitrage scène par scène (DECISIONS.md, D12 et D13).
- La protagoniste, cœur de la référence, manque jusqu'aux premières têtes validées. Le portrait provisoire de Mathieu tient sa place.
