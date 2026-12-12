# BUILD.md : protocole de test sur appareils réels

Les tests automatiques (`test-build-md.mjs`) tournent dans Chrome sans interface, avec un téléphone **émulé** (390×844, tactile). Ils ne remplacent pas un appareil physique. L'émulation ne reproduit ni le moteur WebKit d'iOS, ni le GPU, ni la mémoire graphique réelle, ni la barre d'adresse qui se replie, ni l'inertie du défilement au doigt, ni le bridage thermique. Ce protocole décrit le test à mener à la main, avant la mise en ligne, sur au moins :

| Appareil | Navigateur | Pourquoi |
|---|---|---|
| iPhone récent (iOS 17 ou 18) | Safari | moteur WebKit, défilement inertiel, barre d'adresse dynamique, plafond mémoire des onglets |
| Android d'entrée de gamme (4 Go de RAM au plus, 2020 ou après) | Chrome | GPU et CPU modestes, mode économie (`saveData`, ≤ 2 Go) |
| Facultatif : iPad ou tablette Android | navigateur par défaut | format intermédiaire, rotation |

## Préparation

1. Sur le PC, dans le dépôt : `node tools/build-md/build.mjs`, puis `node tools/build-md/serve.mjs 4173`. Le serveur écoute sur toutes les interfaces.
2. Relever l'adresse IP locale du PC (`ipconfig`, ligne IPv4). Le téléphone doit être sur le même réseau Wi-Fi. Autoriser Node.js dans le pare-feu Windows si la page ne s'ouvre pas.
3. Sur le téléphone : ouvrir `http://<IP du PC>:4173/`. Navigation privée, pour un cache vide.
4. Mesures (facultatives, recommandées) :
   - **iPhone** : Réglages > Safari > Avancé > Inspecteur web, puis Safari sur un Mac > Développement > [iPhone] : chronologie, mémoire, console.
   - **Android** : Options pour les développeurs > Débogage USB, puis `chrome://inspect` sur le PC : Performance, Memory, console.
5. Noter pour chaque appareil : modèle, version du système, navigateur, niveau de batterie, mode économie d'énergie actif ou non.

La couche photographique publiée (ressources autorisées) est servie par le dépôt. Les têtes de la protagoniste n'y entrent qu'une fois validées. Refaire ce protocole après leur intégration.

## Manipulations et critères de réussite

| # | Manipulation | Critère de réussite |
|---|---|---|
| M1 | Ouvrir la page, attendre l'ouverture | Ouverture affichée en moins de 3 s en Wi-Fi ; aucune page blanche ; le texte de secours n'apparaît pas |
| M2 | Défiler au doigt, lentement, du début à la fin (17 étiquettes) | Chaque chapitre apparaît avec son titre dans le fil d'Ariane ; aucun saut, aucun écran vide plus d'une demi-seconde ; aucun mot coupé par le bord |
| M3 | Défilement rapide (lancers successifs) sur trois chapitres | Le film suit sans à-coup visible ; le mur de préchargement retient au plus 1 s ; pas de rechargement de l'onglet |
| M4 | Remonter jusqu'au début, au doigt | Chaque scène revient dans l'état vu à l'aller (réversibilité) ; aucune image restée affichée hors de sa scène |
| M5 | Index : ouvrir, aller au chapitre 04, fermer | Saut direct sans rejouer le film en accéléré ; fermeture par le bouton ; le focus revient au bouton d'index |
| M6 | Lien direct : ouvrir `/#ch8` dans un nouvel onglet | Ouverture directe au chapitre 08 |
| M7 | Chapitre 06 : ouvrir la fiche CERFA, la fermer | Fiche lisible sans zoom, fermeture au doigt, retour au film à la même position |
| M8 | Chapitre 07 : manipuler le volet du hublot | Le volet suit le doigt ; la vidéo se lance seulement dans la scène |
| M9 | Chapitre 10 : lancer les expérimentations (physique) | Les cartes tombent et se lancent au doigt ; pas de ralentissement durable ; la simulation s'arrête en quittant la scène |
| M10 | Bouton « regarder » | Le film défile seul ; un toucher rend la main |
| M11 | Tourner le téléphone en paysage, puis revenir | La mise en page se recale sans rechargement ; aucun chevauchement durable |
| M12 | Mode lecture (« Aller au texte »), puis « voir le film » | Texte complet lisible, un seul titre principal ; retour au film à la bonne position |
| M13 | Réglage « Réduire les animations » du système activé, puis recharger | Mode lecture d'office, sans animation |
| M14 | Mode économie d'énergie (iOS) ou Économiseur de données (Android), puis recharger | Film utilisable ; cartes rangées sans physique si le mode économie est détecté |
| M15 | Passer l'onglet en arrière-plan 30 s, revenir | Reprise sans erreur ; la vidéo du hublot ne joue pas en arrière-plan |
| M16 | Parcours complet aller-retour, deux fois de suite | Pas de rechargement de l'onglet (signe d'un dépassement mémoire sur iOS) ; mémoire JS sous 50 Mo si mesurée |
| M17 | Lecteur d'écran (VoiceOver ou TalkBack) en mode lecture | Titres annoncés dans l'ordre ; liens nommés ; le film est ignoré (`aria-hidden`) |

## Mesures à relever (si l'inspecteur est branché)

| Mesure | Où | Seuil |
|---|---|---|
| Mémoire JS après le parcours complet | Memory (Android) / Chronologie > Mémoire (Safari) | ≤ 50 Mo |
| Images décodées en même temps | Performance, onglet Images | ≤ 20 hors couche photographique |
| Images par seconde pendant M2 | Performance (Android) ; Safari : Rendering Frames | ≥ 50 la plupart du temps ; aucune image au-delà de 100 ms hors ouverture |
| Erreurs console | Console | aucune |

## Compte rendu

Un tableau par appareil : manipulation, résultat (réussi, échec, réserve), capture ou vidéo d'écran pour chaque échec, et mesures. À joindre à `RELEASE_CHECKLIST.md`, section appareils réels. Un échec M1, M2, M4 ou M16 bloque la mise en ligne. Les autres échecs sont corrigés, ou consignés avec une justification.
