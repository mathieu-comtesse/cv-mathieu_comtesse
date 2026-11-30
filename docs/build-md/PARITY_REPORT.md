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
| job | 0,101 | 0,092 | −0,008 |
| ch1 | 0,121 | 0,108 | −0,013 |
| ch2 | 0,199 | 0,185 | −0,014 |
| ch3 | 0,276 | 0,254 | −0,023 |
| ch4 | 0,334 | 0,315 | −0,019 |
| ch5 | 0,413 | 0,390 | −0,023 |
| ch6 | 0,471 | 0,461 | −0,009 |
| ch7 | 0,539 | 0,544 | +0,005 |
| ch8 | 0,676 | 0,658 | −0,018 |
| ch9 | 0,741 | 0,729 | −0,012 |
| ch10 | 0,830 | 0,812 | −0,017 |
| stop | 0,890 | 0,871 | −0,019 |
| more | 0,918 | 0,917 | −0,001 |
| outro | 0,946 | 0,961 | +0,015 |

Écart absolu moyen : 0,012 de la durée (mesure du 30/11/2026, v1.3.0). Le plus grand écart est de 0,023 (chapitres 03 et 05). Depuis la v1.3.0, ch07 et ch09 ont reçu du temps de film (12 et 3 s) pour retrouver leur durée relative dans la référence : le décor photographique n'y est plus rejoué en accéléré (section 9).

## 4. Densité : écart localisé, documenté

| Mesure (1440×900) | Référence | BUILD.md | Rapport |
|---|---|---|---|
| Durée de la timeline | 291,35 s | 257,23 s | 0,88 |
| Longueur virtuelle (durée + pauses) | 681,98 | 412,93 | 0,61 |
| Hauteur de défilement | 479 647 px | 290 794 px | 0,61 |
| Pauses | 244 (390,6 s) | 89 (155,7 s) | 0,36 / 0,40 |
| Beats | 661 | 188 | 0,28 |
| Texte visible par écran (moyenne de 32 positions) | 69,5 car. / 19,0 mots | 64,5 car. / 14,2 mots | 0,93 / 0,75 |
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

## 8. Intégration des dispositifs BUILD.md dans les décors d'origine (P1, v1.3.0)

Mécanismes mis en place :

- **Empilement commun.** Les images de la couche ne forment plus un plan à part. Chacune prend `z = 100 + rang` relevé sur la référence, dans l'empilement des scènes. Un dispositif se place entre deux images avec `data-depth` (rang) et `--depth`. Sans cela, il passe devant toutes les images (`z = 300`).
- **Visibilité réelle** (D15). Les images que la référence cachait derrière son décor HTML opaque, ou rognait, ne sont plus montrées. Cela supprime les superpositions fantômes : objets de la table sous les pièces des chapitres, bloc-notes sous la page des listes, barre du chapitre 2 sur l'œuf.
- **Machines des projets posées sur la table.** À chaque arrêt de la table, la machine du projet (illustration isométrique) est posée sur la nappe, à la hauteur des assiettes d'origine. Sa place est l'espace libre le moins encombré, calculé sur toute la durée de l'arrêt à partir des boîtes des images visibles (`photolayer.boxesAt`, `table.placeGuests`), et recalculé au redimensionnement. Elle reste dans le plan de la table, donc derrière les invités et les objets d'origine, avec son ombre de contact. Auparavant, ces machines étaient masquées dès que la couche était active.
- **Couleur des pièces.** Pour ch06 et ch07, dont la couleur BUILD.md diffère de la pièce photographique d'origine, l'iris et le mur prennent la couleur d'origine quand la couche est active (`photoRoom`).

| Dispositif demandé | Dans le dépôt | Scène | État avec la couche photographique (v1.3.0) | Reste |
|---|---|---|---|---|
| Nisaru | oui | ch09 (fenêtre) | fenêtre posée dans l'espace libre (paysage) ; ch09 à sa durée relative d'origine | — |
| Ascenseur | non trouvé | — | absent | à préciser (aucune trace dans `content.js`, `projects-data.js` ni `classique.html`), BLOCKERS B5 |
| Extracteur CERFA, machine à laver | oui | table, ch06 | machine du projet posée sur la nappe ; machine à laver devant le décor ch06, sans recouvrir de personnage aux 7 instants mesurés | — |
| VRE Studio | oui | table, ch05 | machine sur la nappe ; pile « difficulté » tirée vers le dentier d'origine (voulu) | — |
| Power Automate | oui | table, ch07 | machine sur la nappe ; fenêtre en espace libre ; liste au-dessus des personnages ; hublot ouvert pendant l'animation du décor | — |
| Power BI | oui | table, ch04, scène `file` | machine sur la nappe ; phrase de ch04 entre le ballon et l'invité ; tableau de bord de la scène `file` | — |
| Référentiel des équipements (suivi) | oui | table, ch01 | machine sur la nappe ; fenêtre en espace libre ; texte à l'échelle de la référence, réplique au-dessus des vêtements | — |
| Pilotage financier | oui | table, ch08 | machine sur la nappe ; compteur et ticket en panneaux opaques | — |
| Expérimentations, mini-jeux | oui | ch10 (fosse Matter.js) | cartes qui tombent au sol devant les personnages, comme les légumes d'origine ; verbes au-dessus des têtes | — |
| Hublot | oui | ch07 | devant le décor, à gauche des personnages ; reste ouvert 12 s de plus | — |
| Machines 3D (illustrations bleues et blanches) | oui | table, ouverture | posées sur la nappe aux dix arrêts ; la machine sur socle de l'ouverture reste masquée sous la couche (la place est tenue par les objets d'origine) | réintégration possible si Mathieu la souhaite |
| Compétences, parcours | oui | mode lecture, fin | hors des décors photographiques | — |
| Power Apps, gestion des stocks, QR codes, blog, articles | non | — | absents | descriptions et preuves à fournir (BLOCKERS B5) ; rien n'est inventé |

Ancrages et mesures : `DECISIONS.md`, D17, et section 9. Les retours photographiques n'y changent rien : ils ne touchent que les têtes.

## 9. Fidélité scène par scène, mesures intermédiaires (P2, v1.3.0)

Outil privé `fidelity.mjs` : 7 instants par scène (5, 20, 35, 50, 65, 80 et 95 % de la scène), pris à la même fraction de la scène dans la référence rejouée et dans BUILD.md, soit 112 instants pour la référence (16 étiquettes) et 119 pour BUILD.md (17). Les 48 points précédents sont conservés (section 7). Les instants intermédiaires mesurent l'évolution dans la scène, pas seulement la présence d'une image. Planches côte à côte et mesures brutes dans l'espace privé (`04_QA/fidelity/`).

Colonnes :
- **mots** : mots de texte visibles en moyenne (référence / BUILD.md) ;
- **centre** : écart moyen entre les centres du texte, en fraction de la diagonale ;
- **ΔE** : écart de couleur de la pièce (CIE76, médiane ; au-delà de 10, la différence se voit) ;
- **texte nu sur photo** : instants où un texte BUILD.md hors panneau recouvre plus de 8 % de pixels opaques d'une image de la couche (alpha lu sur l'image, images de fond exclues) ;
- **panneaux** : instants où un panneau opaque (fenêtre, carte, compteur) recouvre le décor. C'est un chevauchement de composition, pas de lisibilité.

### 1440×900

| scène | mots | centre | ΔE | texte nu sur photo | panneaux |
|---|---|---|---|---|---|
| open | 37 / 34 | 0,142 | 6,4 | 0/7 | 0/7 |
| file | 15 / 11 | 0,19 | 61,1 | 0/7 | 0/7 |
| job | 4 / 3 | 0,183 | 3,8 | 0/7 | 0/7 |
| ch1 | 33 / 9 | 0,132 | 30,0 | 0/7 | 1/7 |
| ch2 | 3 / 9 | 0,273 | 47,2 | 0/7 | 4/7 |
| ch3 | 26 / 9 | 0,241 | 2,5 | 0/7 | 2/7 |
| ch4 | 15 / 8 | 0,401 | 5,2 | 0/7 | 0/7 |
| ch5 | 7 / 14 | 0,146 | 117,2 | 1/7 | 1/7 |
| ch6 | 9 / 8 | 0,371 | 2,2 | 0/7 | 1/7 |
| ch7 | 14 / 7 | 0,648 | 16,4 | 0/7 | 0/7 |
| ch8 | 38 / 17 | 0,26 | 4,1 | 0/7 | 2/7 |
| ch9 | 9 / 7 | 0,275 | 1,7 | 0/7 | 1/7 |
| ch10 | 11 / 11 | 0,166 | 31,4 | 0/7 | 2/7 |
| stop | 27 / 18 | 0,035 | 2,9 | 1/7 | 0/7 |
| more | 33 / 25 | 0,029 | 2,9 | 2/7 | 0/7 |
| outro | 9 / 9 | 0,19 | 67,0 | 0/7 | 0/7 |

Texte nu sur photo : 4 instants sur 112. Panneaux sur le décor : 14.

### 390×844

| scène | mots | centre | ΔE | texte nu sur photo | panneaux |
|---|---|---|---|---|---|
| open | 37 / 34 | 0,033 | 37,6 | 1/7 | 1/7 |
| file | 15 / 11 | 0,115 | 61,1 | 0/7 | 0/7 |
| job | 4 / 3 | 0,191 | 3,5 | 0/7 | 0/7 |
| ch1 | 33 / 8 | 0,122 | 35,4 | 1/7 | 2/7 |
| ch2 | 3 / 8 | 0,27 | 64,1 | 0/7 | 1/7 |
| ch3 | 26 / 8 | 0,194 | 5,5 | 1/7 | 1/7 |
| ch4 | 15 / 7 | 0,226 | 5,9 | 1/7 | 0/7 |
| ch5 | 7 / 13 | 0,182 | 38,8 | 1/7 | 1/7 |
| ch6 | 10 / 8 | 0,28 | 19,9 | 0/7 | 2/7 |
| ch7 | 14 / 7 | 0,046 | 88,7 | 3/7 | 0/7 |
| ch8 | 38 / 16 | 0,325 | 3,8 | 0/7 | 2/7 |
| ch9 | 9 / 7 | 0,156 | 2,9 | 0/7 | 1/7 |
| ch10 | 11 / 11 | 0,213 | 36,7 | 0/7 | 3/7 |
| stop | 27 / 18 | 0,039 | 5,1 | 0/7 | 0/7 |
| more | 33 / 25 | 0,06 | 5,1 | 0/7 | 0/7 |
| outro | 9 / 9 | 0,107 | 64,9 | 0/7 | 0/7 |

Texte nu sur photo : 8 instants sur 112. Panneaux sur le décor : 14.

### Rythme par scène (1440×900)

Durée du film : 291,35 s pour la référence, 257,23 s pour BUILD.md.

| scène | part du film (réf. / BUILD.md) | pauses | secondes de pause |
|---|---|---|---|
| open | 0,002 / 0,002 | 0 / 0 | 0 / 0 |
| file | 0,099 / 0,09 | 33 / 9 | 20,11 / 15,9 |
| job | 0,02 / 0,016 | 2 / 1 | 1,75 / 2,4 |
| ch1 | 0,079 / 0,078 | 28 / 6 | 58,27 / 11 |
| ch2 | 0,077 / 0,068 | 17 / 6 | 44,93 / 11 |
| ch3 | 0,057 / 0,061 | 14 / 6 | 30,44 / 11,2 |
| ch4 | 0,079 / 0,075 | 25 / 7 | 38,87 / 12,6 |
| ch5 | 0,057 / 0,071 | 12 / 8 | 23,19 / 14,2 |
| ch6 | 0,069 / 0,083 | 19 / 7 | 23,89 / 13 |
| ch7 | 0,137 / 0,114 | 28 / 6 | 52,07 / 11,8 |
| ch8 | 0,064 / 0,071 | 12 / 7 | 19,8 / 13 |
| ch9 | 0,089 / 0,083 | 20 / 6 | 27,15 / 11,4 |
| ch10 | 0,06 / 0,059 | 14 / 5 | 22,42 / 10,6 |
| stop | 0,028 / 0,046 | 8 / 5 | 9,82 / 3,2 |
| more | 0,028 / 0,044 | 8 / 5 | 9,42 / 3,6 |
| outro | 0,054 / 0,031 | 4 / 4 | 8,49 / 7,8 |

Lecture :
- Avant D17, 36 instants sur 119 présentaient une collision en 1440×900 (27 en 390×844), texte nu et panneaux confondus. Avec la mesure séparée, le texte nu tombe à 13 instants après la mise à l'échelle du texte et le placement des fenêtres, puis à 4 après les ancrages ciblés (8 en 390×844). En paysage, les 4 restants sont voulus : la main d'origine qui barre et surligne les listes, comme dans la référence, et le bloc « difficulté » tiré de la pile vers le dentier. En portrait, les 8 restants sont des écarts acceptés : le titre d'ouverture sur la fougère (1), l'étiquette « effet » d'Ishikawa contre un chapeau (1), l'étiquette de la jauge de ch03 sur la table (1), la roue PDCA qui roule devant l'invité de ch04 (1), le texte de ch05 sur l'image du mur, qui fait office de fond (1), et le numéro « ### 07 » sur le grand disque lumineux du mur (3).
- Les ΔE élevés viennent des pièces que la référence peint en CSS, non rejoué : BUILD.md garde alors sa propre couleur de mur ou de sol. Pour ch06 et ch07, l'iris et le mur prennent la couleur d'origine.
- BUILD.md compte moins de pauses que la référence, car il montre moins de texte à la fois (choix éditorial : un dispositif par chapitre). Les parts de film par scène restent proches (écart moyen inférieur à 1 %) depuis le temps ajouté à ch07 et ch09.
- Recalage : en plus des étiquettes, 20 repères intermédiaires par format (ouverture de la pièce, retour à la table) calent la couche sur les iris de BUILD.md. Mesure sur la référence : la pièce s'ouvre 0,9 à 1 s après le début du chapitre, la table revient 2,3 à 4,2 s avant la fin.
