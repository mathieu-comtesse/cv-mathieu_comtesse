# BUILD.md v2 : contrôle visuel

## Montage complet du cycle 3

Le parcours contient 53 plans, dont 20 inserts. Les enregistrements Chrome parcourent le film entier jusqu’à la carte finale. Ils sont conservés dans le workspace QA en 1440 × 900 et 390 × 844. Les vidéos sont accélérées et durent 95,4 s chacune.

| Revue | Résultat |
|---|---|
| R01 après S10 | La corde, les poteaux et les chapeaux se voient dans la plage originale. Le plan suivant coupe sur le plateau bleu et rose et les trois assises synchrones. Les calages correspondent à l’écart d’appui de 0 px mesuré sur la livraison. |
| Profondeur des raccords | La première review a révélé un débordement sous R01E. Les images du plan original forment désormais un plan sous les inserts et les textes. La CI mesure cet ordre et contrôle la géométrie des calques visibles. |
| Atelier et salle japonaise | Le mur violet et le sol vert restent raccord d’une coupe à la suivante dans l’atelier. R02 garde le décor vide, les accessoires et l’espace d’assise. R19 ménage un silence. |
| Contrôle en navigateur | 124 états par format et par sens, arrêt et reprise, retour à la molette, retour au fond d’origine et libération des images hors de leur plage. 86/86 tests v2. Le film v1 a passé 612/612 tests. |

Les cadrages mobile et paysage ont été examinés dans Chrome. Safari iOS et la mémoire graphique sur appareil physique restent à contrôler. Les prises approuvées de Mathieu conditionnent encore les réactions dans R01 et la pose japonaise.

[Storyboard complet](FULL_FILM_STORYBOARD.md) · [Rapport d’intégration](CYCLE_03_INTEGRATION_REPORT.md)

État au 30/11/2026, sur l'accueil (v2), en 1440×900 et 390×844 (Chromium, émulation ; aucun appareil physique, voir B6).

## Ce qui a été contrôlé

| Contrôle | Méthode | Résultat |
|---|---|---|
| Ouverture du fichier (0,6 à 15,7 s), paysage | captures à 5 ; 8,5 ; 10,4 ; 11,8 ; 14 s, comparées à la référence | quatre plans en place : personnages derrière la nappe, mannequins sur sol vert, cloches qui se soulèvent, gros plan |
| Ouverture du fichier, portrait | mêmes instants, comparés à la référence en 390×844 | corrigé : chaque plan était réduit au cadre paysage (bande de 244 px) ; il est maintenant recadré comme dans la référence (caméra par plan, horizon de la pièce propre au portrait, panoramique sur les cloches) ; le gros plan a été remonté pour ne plus couvrir la phrase |
| Sept inserts de studio, deux formats | captures à 80 % de chaque insert | fonds, états et texte en place ; mur libre pour le texte ; pièce peinte autour du cadre à la couleur mesurée du fond |
| Treize prises du troisième cycle (Codex) | captures de R01E, R09, R11, R17, R21 en paysage ; test de chaque insert dans les deux formats | les trois hommes en beige s'assoient ensemble, l'Ekstrem reste libre ; établi, diamètres, tampon, engrenages dans la palette d'origine ; mesure de collisions faite avant leur intégration |
| Emphase après une apostrophe | lecture des captures | corrigé (« *l’un à l’autre* ») |
| Liste « faire plus » pendant l'insert du bonsaï | capture à 298,6 s | corrigé : une séquence interrompue par un insert s'arrête à son début |
| Items de liste longs réduits à l'excès | capture à 291,4 s | corrigé : items raccourcis (40 caractères au plus) |
| Créneaux de texte éclair | relevé des blocs | corrigé : aucun bloc de moins de 1,2 s hors listes (« font presque tout seuls » durait 0,2 s, le mot du terrain 0,1 s) |
| Blocs de quatre lignes sur des personnages (conformisme, S21, S25) | mesure de collisions | corrigé (D24) : deux lignes au plus, en paquets successifs ; plus de texte sur les chapeaux levés |
| Phrase coupée entre deux blocs | relevé des blocs | corrigé : unités insécables (une ligne sans ponctuation finale reste avec la suivante) |
| Titre d'affichage hors écran en portrait (S26) | capture à 180,5 s | corrigé : retour à la ligne sur la largeur du cadre quand la réduction ne suffit pas |
| Dernière phrase sur la lampe en portrait (S33) ; lignes mono d'ouverture sur le tabouret | captures | corrigé : boîtes imposées (ciel libre sous la lampe ; bas de l'écran, comme les lignes mono d'origine) |

## Collisions entre texte et photographie

Mesure privée (`fidelity.mjs`, `ONLY=bmd`) : 7 instants par scène, texte nu posé sur des pixels opaques d'une image de la couche (hors fonds). Les inserts ne sont pas comptés (le texte y est posé sur un mur libre, contrôlé à l'œil).

| Mesure | 1440×900 | 390×844 |
|---|---|---|
| Première mesure de la v2 | 19 instants sur 119 | 11 |
| Après corrections (deux lignes au plus, phrases insécables, boîtes imposées, retour à la ligne) | **13** | **10** |

Instants restants, examinés un à un :

| Scène | Ce qui se recouvre | Verdict |
|---|---|---|
| ch5 (S23), 3 instants dans chaque format | « une pièce disponible mais introuvable » tombe avec les objets | voulu : la phrase tombe avec eux, comme le texte d'origine |
| stop, more | la main en manche rayée barre et surligne les items | voulu |
| outro | la signature « — m. » sur un nuage, « Mon travail non plus » parmi les étoiles | voulu (ciel de la fin) |
| ch7 (S26, S27) | grand titre sur le miroir ; en portrait, texte sur le disque blanc du projecteur | voulu : titre d'affichage du créneau d'origine, contraste conservé |
| open, en portrait | les deux lignes mono pendant la sortie du tabouret (0 à 0,6 s) | accepté : emplacement des lignes mono d'origine, 0,6 s |
| ch4 (S21), ch6 (S25), ch9 (S29) | une ligne effleure un chapeau, une épaule, un ballon | mineur ; lisible |
| file, en portrait | la première phrase effleure la main et l'engrenage | mineur |

## Performances

Voir `PERFORMANCE_REPORT.md` (section v2). Film prêt en moins de 0,3 s, JavaScript initial 347 Ko (budget 400 Ko), mémoire JS 14 à 15 Mo, aucune tâche longue. Seul le premier chargement total dépasse son budget, comme avant la v2 (`layer.json`).

## Ce qui n'est pas couvert

- Appareils physiques (B6) : fluidité perçue, mémoire graphique réelle, Safari iOS.
- Les têtes de Mathieu ne sont pas encore publiées : la protagoniste est absente des scènes où elle figure dans la référence.
