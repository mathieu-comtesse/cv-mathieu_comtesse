// Généré par tools/build-md/build.mjs depuis js/projects-data.js et bmd/js/content.js. Ne pas modifier à la main.
export const PROJECTS = {
 "finance": {
  "id": "finance",
  "kicker": "Projet professionnel",
  "title": "Point financier · Power Automate",
  "sub": "CS, Locatif, MEC et PPTM",
  "time": "25 min / jour",
  "timeCtx": "5 minutes de vérification par périmètre et par jour évitées, sur cinq périmètres de suivi",
  "money": "≈ 9 800 € / an",
  "moneyCtx": "93,75 heures de contrôle libérées sur 225 jours. Valorisées à 104,74 €/h",
  "status": "time-value",
  "lead": "Quatre flux CS, Locatif, MEC et PPTM contrôlent les lignes du point financier. Ils appliquent les règles PRG, PSE et GLOBAL, excluent les lignes KO et signalent les dépassements de seuil. Le paramétrage des seuils reste dans Excel.",
  "gain": "25 minutes de contrôle manuel évitées par jour : 5 minutes pour chacun des cinq périmètres de suivi. Sur 225 jours/an, 93,75 heures valorisées à 104,74 €/h représentent 9 819,38 €, soit environ 9 800 € par an. Les dépassements sont signalés le matin même, sans attendre une consultation du rapport.",
  "note": "Une alerte indique le dépassement à examiner. Les exemples du portfolio utilisent uniquement des données fictives.",
  "steps": [
   [
    "Suivi Excel",
    "Les fonds, dépenses et seuils configurés sont lus dans le classeur."
   ],
   [
    "Déclenchement",
    "Les flux CS, Locatif, MEC et PPTM déclenchent le contrôle financier."
   ],
   [
    "Lecture structurée",
    "Les données Excel deviennent une table exploitable par les règles."
   ],
   [
    "PRG · PSE · GLOBAL",
    "Les périmètres sont appliqués et les lignes KO sont exclues."
   ],
   [
    "Seuil modulable",
    "Le repère rouge de la jauge règle le seuil, ici calé à 80 % des fonds du compte. Le volant de la vanne attend qu’il soit atteint."
   ],
   [
    "Consommation du compte",
    "La jauge montre le ratio entre dépenses et fonds. Les valeurs de cette démonstration sont illustratives."
   ],
   [
    "Alerte préventive",
    "Le seuil atteint, le volant fait tourner la vis : l’opercule monte à mi-course et le mail d’alerte préventive sort vers son panneau."
   ],
   [
    "Dépassement des fonds",
    "La vis ouvre complètement la vanne et un second mail signale des dépenses supérieures aux fonds disponibles : le TND devient négatif."
   ],
   [
    "Historique des alertes",
    "Les mails envoyés restent affichés dans l’historique pour éviter les doublons. La vis referme la vanne. Elle ne signifie pas que les dépenses sont bloquées."
   ]
  ],
  "dio": "dio-finance",
  "chapter": "ch5",
  "badge": "gain mesuré",
  "links": [
   {
    "text": "fiche complète",
    "href": "classique.html#cv-7-0-point-financier-power-automate"
   }
  ],
  "value": 9819.38,
  "valueText": "9 819,38 €",
  "timeCtx2": "93,75 h × 104,74 €/h"
 },
 "vmvre": {
  "id": "vmvre",
  "kicker": "Projet professionnel",
  "title": "VRE · des rapports SharePoint au suivi Excel",
  "sub": "Rapports, OT, liens Excel et récapitulatif",
  "time": "30 min / rapport",
  "timeCtx": "2 000 à 2 500 h par an pour 4 000 à 5 000 rapports VRE : rapprochement de l’OT, inscription du lien et vérification dans Excel",
  "money": "209 480 à 261 850 € / an",
  "moneyCtx": "temps de traitement libéré, valorisé à 104,74 €/h, soit 52,37 € par rapport",
  "status": "time-value",
  "lead": "Un dépôt sur SharePoint crée une demande. Une VM Windows relève les demandes toutes les deux minutes, contrôle le code final du rapport et le numéro d’OT, inscrit le lien dans le classeur, puis vérifie l’enregistrement.",
  "gain": "30 minutes de traitement économisées par rapport VRE, sur 4 000 à 5 000 rapports par an : 2 000 à 2 500 heures, valorisées à 104,74 €/h, soit 209 480 à 261 850 € par an de temps libéré. Un historique évite les doublons. Le récapitulatif de 17 h ne reprend que les nouvelles intégrations confirmées.",
  "note": "Une architecture de reprise entre deux VM est à concevoir avec un seul droit d’écriture, verrou partagé et reprise de l’historique. Le raccordement reste à valider dans l’environnement restreint.",
  "steps": [
   [
    "Dépôt SharePoint",
    "Le PDF est déposé dans SharePoint. Une unité représente un rapport et sa demande."
   ],
   [
    "Demande de traitement",
    "Power Automate crée la demande de traitement."
   ],
   [
    "File d’attente",
    "Les demandes attendent leur prise en charge. Le portique se positionne sur l’unité."
   ],
   [
    "Relevé par la VM",
    "La VM Windows relève les demandes toutes les deux minutes."
   ],
   [
    "Contrôle R004 et OT",
    "Le code final R004 et le numéro OT à sept chiffres sont contrôlés."
   ],
   [
    "Recherche dans Excel",
    "Le classeur de suivi et l’OT correspondant sont retrouvés."
   ],
   [
    "Inscription vérifiée",
    "Le lien du rapport est écrit. Le classeur est enregistré puis vérifié."
   ],
   [
    "Historique confirmé",
    "Seuls les résultats confirmés rejoignent l’historique pour éviter les doublons."
   ],
   [
    "Récapitulatif de 17 h",
    "Le récapitulatif rassemble les nouvelles intégrations confirmées. La reprise entre deux VM reste un chantier à concevoir."
   ]
  ],
  "dio": "dio-vmvre",
  "chapter": "ch2",
  "badge": "gain mesuré",
  "links": [
   {
    "text": "fiche complète",
    "href": "classique.html#cv-7-1-vre-traitement-par-vm"
   }
  ]
 },
 "moteur44": {
  "id": "moteur44",
  "kicker": "Projet professionnel",
  "title": "Reporteur Q18",
  "sub": "SharePoint → bonne ligne Excel · Q18 visibles",
  "time": "15 min / rapport",
  "timeCtx": "4 000 à 5 000 rapports/an : 1 000 à 1 250 h libérées sur le report SharePoint vers la bonne ligne Excel. Q18 désormais visibles",
  "money": "104 740 à 130 925 € / an",
  "moneyCtx": "15 min × 4 000 à 5 000 rapports à 104,74 €/h, soit 26,19 € par rapport",
  "status": "time-value",
  "lead": "Le Reporteur Q18 rend les Q18 visibles dans une colonne Excel. Le classeur alimente Power BI, qui apporte une nouvelle visibilité répondant aux besoins des COSI (Correspondants en Sécurité incendie) et des clients de l’ABE SUD IdF. Il remplace le copier-coller depuis SharePoint vers la bonne ligne du classeur Excel.",
  "gain": "15 minutes économisées par rapport sur le report SharePoint → Excel. Sur 4 000 à 5 000 rapports/an : 1 000 à 1 250 heures libérées, soit 104 740 à 130 925 € par an à 104,74 €/h. Les Q18 sont désormais visibles.",
  "note": "Les données arrivent à la bonne ligne. Les Q18 deviennent visibles dans Excel puis dans Power BI, pour les COSI et les clients de l’ABE SUD IdF.",
  "steps": [
   [
    "Rapports SharePoint",
    "Les rapports sont pris en charge depuis SharePoint. C’est la source du suivi."
   ],
   [
    "Prise en charge",
    "Le rapport entre dans le parcours du Reporteur Q18. Les vues suivantes détaillent son rapprochement avec le suivi."
   ],
   [
    "Reporteur Q18",
    "Le moteur rapproche les données du rapport de la bonne ligne Excel. La transformation reste liée à ce document."
   ],
   [
    "La bonne ligne",
    "L’information doit rejoindre la ligne correspondante du classeur. Le report remplace le copier-coller manuel depuis SharePoint."
   ],
   [
    "Report dans Excel",
    "Les données du rapport sont reportées dans le suivi Excel. Elles restent organisées au bon emplacement."
   ],
   [
    "Q18 visibles",
    "Une colonne Excel rend les Q18 visibles. Cette information devient consultable dans le suivi. Le classeur nourrit Power BI et cette visibilité répond aux COSI ainsi qu’aux clients de l’ABE SUD IdF."
   ],
   [
    "Suivi consolidé",
    "Le classeur regroupe les données du rapport et les Q18. Ce suivi nourrit le rapport Power BI."
   ],
   [
    "Visibilité Power BI",
    "Power BI exploite le classeur Excel et apporte une nouvelle visibilité aux équipes."
   ],
   [
    "COSI et équipes",
    "Cette visibilité répond aux besoins des COSI, Correspondants en Sécurité incendie, et des clients de l’ABE SUD IdF."
   ]
  ],
  "dio": "dio-moteur44",
  "chapter": "ch5",
  "badge": "gain mesuré",
  "links": [
   {
    "text": "fiche complète",
    "href": "classique.html#cv-7-2-reporteur-q18"
   }
  ]
 },
 "pa": {
  "id": "pa",
  "kicker": "Projet professionnel",
  "title": "Power Automate · chaîne des PP",
  "sub": "Dépôt, classement, alerte, relance",
  "time": "40 min",
  "timeCtx": "de contrôles et de saisie rendues chaque jour",
  "money": "15 700 €",
  "moneyCtx": "par an, soit ≈ 17 € et 10 min par plan de prévention",
  "status": "time-value",
  "lead": "La VM extrait automatiquement les champs des plans de prévention, puis les range dans SharePoint avec archivage automatique. Le portail PP & MOSO permet ensuite de consulter les plans, leurs échéances et les données des marchés.",
  "gain": "15 à 20 minutes économisées par plan de prévention × 400 à 500 plans/an : 100 à 166,67 heures, soit 10 474 à 17 456,67 € par an à 104,74 €/h. Le traitement va de l’extraction VM au rangement SharePoint et à l’archivage automatique.",
  "note": "",
  "steps": [
   [
    "Dépôt SharePoint",
    "Le plan de prévention arrive dans la bibliothèque. Le bac d’entrée représente ce dépôt."
   ],
   [
    "Prise en charge",
    "Power Automate déclenche le flux : le plan quitte le bac, la première vanne tourne et le circuit rouge se met à circuler."
   ],
   [
    "Lecture des champs",
    "Les champs utiles du plan sont lus : le circuit jaune alimente le corps central, l’anneau de lecture le parcourt et la soupape lâche sa vapeur, sans intervention manuelle."
   ],
   [
    "Contrôle et échéance",
    "Les données et l’échéance sont vérifiées. Les manomètres représentent ces contrôles, avec des valeurs illustratives."
   ],
   [
    "Listing Excel",
    "Les données contrôlées alimentent le listing Excel : la vanne verte tourne et le circuit vert, le suivi structuré, se met à circuler."
   ],
   [
    "Classement SharePoint",
    "Le plan est rangé dans la bibliothèque et son lien reste associé au suivi : les deux régulateurs de la branche rouge tournent et son flux s’accélère."
   ],
   [
    "Archivage",
    "Le document traité sort du circuit et rejoint son rangement final : le bac de sortie représente le plan classé."
   ],
   [
    "Surveillance des échéances",
    "Les échéances sont surveillées pour repérer les plans nécessitant une alerte : l’aiguille du cadran de contrôle balaie les échéances."
   ],
   [
    "Alertes et relances",
    "Les échéances déclenchent les alertes et relances : la dernière vanne tourne, l’évent souffle et les mails de relance s’envolent, sans bloquer le processus métier."
   ]
  ],
  "dio": "dio-pa",
  "chapter": "ch7",
  "badge": "gain mesuré",
  "links": [
   {
    "text": "fiche complète",
    "href": "classique.html#cv-7-3-power-automate-chaine-des-pp"
   }
  ]
 },
 "cerfa": {
  "id": "cerfa",
  "kicker": "Projet professionnel",
  "title": "CERFA v3",
  "sub": "Fiches et attestations devenues données du parc",
  "time": "20 à 25 h → 1 min 20 s",
  "timeCtx": "pour traiter un lot de 300 fiches CERFA et attestations",
  "money": "Audit national",
  "moneyCtx": "sur les CERFA fluides frigorigènes. Pénalités applicables et non-conformités remontées",
  "status": "result",
  "lead": "Les fiches d’intervention sur les équipements contenant des fluides frigorigènes (formulaire CERFA) arrivent par centaines, en PDF. La première version de l’extracteur lisait une fiche à la fois. La v2 lit, extrait et analyse un large panel de fiches en lot, sur une masse de documents que personne ne pouvait dépouiller page par page. La v3, dernière version, traite aussi plusieurs autres types d’attestations dans le même lot : chaque document est reconnu, lu et contrôlé avec ses propres règles.",
  "gain": "Un lot de 300 fiches CERFA et attestations traité en 1 minute 20 secondes, contre 20 à 25 heures à la main. Le temps libéré par lot représente 2 092,47 à 2 616,17 € à 104,74 €/h. L’extracteur permet d’appliquer des pénalités, fait remonter les non-conformités et a permis de réaliser un audit national sur les CERFA fluides frigorigènes.",
  "note": "Ne plus dépouiller : superviser un lot entier, concentrer l’analyse sur les doublons, non-conformités et retards, et repartir avec un Excel déjà filtré et surligné.",
  "steps": [
   [
    "Lot de PDF",
    "Les fiches CERFA et attestations arrivent en lot. La trémie représente cette entrée documentaire."
   ],
   [
    "Fiches et attestations",
    "Les catégories documentaires sont identifiées avant la lecture."
   ],
   [
    "Lecture des pages",
    "Les pages 1 et 2 sont rendues pour être lues. Le tambour représente le traitement du lot."
   ],
   [
    "Lecture des cases",
    "Les cases utiles sont repérées et leurs valeurs deviennent des données structurées."
   ],
   [
    "Contrôles",
    "Doublons, non-conformités et retards ressortent. Tous restent consultables."
   ],
   [
    "Consultation HTML",
    "L’interface permet de consulter les documents et leurs résultats."
   ],
   [
    "KPI et filtres",
    "Les indicateurs et filtres permettent de retrouver les anomalies du lot."
   ],
   [
    "Excel préparé",
    "Le tableau filtré est préparé avec les surlignages utiles."
   ],
   [
    "Export sélectionné",
    "Le lot choisi est exporté pour être exploité. Le cycle suivant reprend à l’entrée."
   ]
  ],
  "dio": "dio-cerfa",
  "chapter": "ch6",
  "badge": "résultat",
  "links": [
   {
    "text": "fiche complète",
    "href": "classique.html#cv-7-4-cerfa-v3"
   }
  ]
 },
 "vre": {
  "id": "vre",
  "kicker": "Projet professionnel",
  "title": "Extracteur VRE",
  "sub": "Rapports de vérification électrique",
  "time": "1 667 à 2 083 h / an",
  "timeCtx": "25 min de comptage évitées par rapport × 4 000 à 5 000 rapports/an. Capacité théorique rendue disponible",
  "money": "174 566,67 à 218 208,33 € / an",
  "moneyCtx": "25 min × 4 000 à 5 000 rapports à 104,74 €/h, ≈ 43,64 € par rapport",
  "status": "estimated",
  "lead": "Les rapports de vérification des installations électriques, produits par les organismes de contrôle, servent à tenir le plan annuel de maintenance (PAM SSI) : il faut compter, bâtiment par bâtiment et local par local, les disjoncteurs (BT31), les fusibles (BT33), les blocs autonomes d’éclairage de sécurité (BT21) et les candélabres (BT11).",
  "gain": "25 minutes de comptage évitées par rapport × 4 000 à 5 000 rapports/an : 1 666,67 à 2 083,33 heures, soit 174 566,67 à 218 208,33 € par an à 104,74 €/h. Il s’agit de capacité théorique : le comptage complet était auparavant trop long pour être réalisé.",
  "note": "Mettre à jour le plan annuel de maintenance à partir des rapports de contrôle sans les relire ligne à ligne, et garder la main sur chaque total.",
  "steps": [
   [
    "Rapport électrique",
    "Le rapport PDF fournit les équipements, les départs et les écarts à examiner."
   ],
   [
    "Bâtiment et local",
    "Les résultats sont rattachés au bâtiment et au local concernés."
   ],
   [
    "BT31 · disjoncteurs",
    "Les disjoncteurs sont repérés dans le rapport et comptés par famille."
   ],
   [
    "BT33 · fusibles",
    "Les fusibles sont identifiés et leurs totaux restent distincts."
   ],
   [
    "BT21 · éclairage de sécurité",
    "Les équipements d’éclairage de sécurité font également partie du comptage."
   ],
   [
    "BT11 · candélabres",
    "Les candélabres constituent une autre famille, sans être confondus avec les coffrets."
   ],
   [
    "Totaux contrôlés",
    "Les quantités sont vérifiées avant de rejoindre le suivi."
   ],
   [
    "Structure Excel",
    "Chaque total retrouve sa place dans le classeur de suivi."
   ],
   [
    "Suivi et PAM SSI",
    "Les résultats alimentent le suivi, avec des repères bâtiment et local pour leur exploitation."
   ]
  ],
  "dio": "dio-vre",
  "chapter": "ch9",
  "badge": "estimation",
  "links": [
   {
    "text": "fiche complète",
    "href": "classique.html#cv-7-5-extracteur-vre"
   }
  ]
 },
 "studio": {
  "id": "studio",
  "kicker": "Projet professionnel",
  "title": "Studio d’extracteurs PDF",
  "sub": "Un extracteur sans coder",
  "time": "5 à 10 jours → 4 h",
  "timeCtx": "pour disposer d’un extracteur opérationnel",
  "money": "3 200 à 6 900 €",
  "moneyCtx": "évités par famille de documents",
  "status": "time-value",
  "lead": "Chaque famille de documents (CERFA, plans de prévention, rapports de contrôle) mérite son extracteur, mais personne ne peut en développer un à la main à chaque fois. Le Studio d’extracteurs PDF est l’application qu’il a conçue pour ça : une page unique, livrée aussi en exécutable autonome, qui tourne entièrement en local, aucun document ne quitte le poste.",
  "gain": "Un extracteur opérationnel en quelques heures, contre plusieurs jours de développement et de recette pour un lecteur codé à la main. Valorisé au taux horaire de 104,74 € : 5 à 10 jours de 7 h moins ≈ 4 h de Studio, soit ≈ 3 200 à 6 900 € de temps évité par famille de documents (l’estimation ci-dessous, 2 500 à 6 500 € HT, part…",
  "note": "Un besoin d’extraction nouveau ne dépend plus d’un développement : on ouvre le Studio, on trace, on teste, on distribue.",
  "steps": [
   [
    "Exemple PDF",
    "Un exemple du document sert de modèle pour créer l’extracteur."
   ],
   [
    "Page de référence",
    "La page rendue sert de support à la configuration."
   ],
   [
    "Tracé des zones",
    "Les zones à lire sont tracées directement sur le document."
   ],
   [
    "Champs à extraire",
    "Les champs sont définis sans écrire le code de l’extracteur."
   ],
   [
    "Règles de lecture",
    "Les règles précisent comment lire et structurer chaque champ."
   ],
   [
    "Essai réel",
    "La configuration est testée sur des documents réels avant la livraison."
   ],
   [
    "Page autonome",
    "Une page HTML autonome porte l’extracteur et sa configuration."
   ],
   [
    "Export de l’outil",
    "Le fichier ou l’exécutable est livré. Le casier de la famille choisie s’ouvre."
   ],
   [
    "Utilisation locale",
    "L’outil traite les documents sur l’appareil. Aucun PDF ne quitte l’appareil pour être traité."
   ]
  ],
  "dio": "dio-studio",
  "chapter": "ch5",
  "badge": "gain mesuré",
  "links": [
   {
    "text": "fiche complète",
    "href": "classique.html#cv-7-8-studio-d-extracteurs-pdf"
   }
  ]
 },
 "powerbi": {
  "id": "powerbi",
  "kicker": "Projet professionnel",
  "title": "Power BI · PP & MOSO",
  "sub": "VM · extraction, rangement SharePoint et archivage auto",
  "time": "100 à 167 h / an",
  "timeCtx": "15 à 20 min × 400 à 500 PP/an : extraction VM, rangement SharePoint et archivage automatique",
  "money": "10 474 à 17 456,67 € / an",
  "moneyCtx": "400 à 500 plans par an, valorisés à 104,74 €/h, 26,19 à 34,91 € par PP",
  "status": "time-value",
  "lead": "Concevoir des interfaces Power BI sur mesure en intégrant du HTML et du CSS dans les mesures DAX : tableaux de consultation, indicateurs et navigation adaptés aux besoins des équipes.",
  "gain": "15 à 20 minutes de traitement par PP × 400 à 500 plans/an : 100 à 166,67 heures et 10 474 à 17 456,67 €/an. Consultation distincte : 10 minutes × environ 40 consultations/jour = 6 h 40 et 698,27 €/jour à 104,74 €/h.",
  "note": "Consulter les PP valides ou archivés, les échéances et les données marché dans une interface lisible et personnalisée.",
  "steps": [
   [
    "Dépôt du PDF",
    "Le plan de prévention arrive dans le dossier de dépôt. C’est le document source du parcours."
   ],
   [
    "Extraction par VM",
    "La machine virtuelle extrait automatiquement les champs utiles du plan de prévention."
   ],
   [
    "Rangement SharePoint",
    "Le PDF est rangé automatiquement dans le bon dossier SharePoint. Son emplacement devient fiable."
   ],
   [
    "Archivage automatique",
    "Le plan de prévention est archivé automatiquement. Le document reste conservé et accessible."
   ],
   [
    "Alimentation Excel",
    "Les champs extraits alimentent le suivi Excel. Les données utiles remplacent la ressaisie du document."
   ],
   [
    "Préparation Power Query",
    "Power Query prépare les données du suivi pour le portail. Cette vue détaille la préparation déjà incluse dans le projet."
   ],
   [
    "Modèle Power BI",
    "Power BI et les mesures DAX rendent les plans, leurs échéances et les marchés MOSO exploitables."
   ],
   [
    "Portail HTML",
    "Les pages HTML présentent les informations du portail PP + MOSO. La chaîne devient une interface consultable."
   ],
   [
    "Consultation des équipes",
    "Le plan, son PDF et son échéance se retrouvent en quelques secondes. Les informations arrivent jusqu’aux agents."
   ]
  ],
  "dio": "dio-powerbi",
  "chapter": "ch4",
  "badge": "gain mesuré",
  "links": [
   {
    "text": "fiche complète",
    "href": "classique.html#cv-7-7-power-bi-pp-moso"
   }
  ]
 },
 "suivi": {
  "id": "suivi",
  "kicker": "Projet professionnel",
  "title": "Retrouver tout le suivi",
  "sub": "OT, équipement, bâtiment",
  "time": "10 à 15 min",
  "timeCtx": "gagnées par recherche (≈ 1 h quand elle passe par d’autres outils)",
  "money": "118 à 589 k€",
  "moneyCtx": "par an, estimation à confirmer (14 utilisateurs, ≈ 26 € la recherche)",
  "status": "estimated",
  "lead": "Pour un ordre de travail (OT), un équipement ou un bâtiment, une interface rassemble les accès aux informations et au suivi répartis entre plusieurs outils internes SNCF. Les liens directs, extraits depuis la console du navigateur, permettent de rediriger automatiquement vers les pages concernées.",
  "gain": "",
  "note": "Accéder au bon dossier depuis une seule interface, sans rechercher manuellement dans chaque outil.",
  "steps": [
   [
    "Ordres de travail",
    "Les OT de la GMAO constituent le point de départ."
   ],
   [
    "Exports des sources",
    "Les autres logiciels et sites fournissent les informations utiles."
   ],
   [
    "Informations utiles",
    "Les éléments utiles sont isolés pour être retrouvés dans l’interface."
   ],
   [
    "Équipement",
    "Chaque ligne est rattachée à son équipement."
   ],
   [
    "Bâtiment",
    "Le bâtiment fournit un autre accès au même suivi."
   ],
   [
    "Interface commune",
    "Les différents accès se rassemblent dans un point d’entrée commun."
   ],
   [
    "Recherche OT",
    "Une recherche par OT retrouve le contexte et l’accès pertinent."
   ],
   [
    "Lien direct",
    "Le bon écran s’active et conduit vers la source concernée."
   ],
   [
    "Suivi retrouvé",
    "Les outils restent distincts. L’interface facilite leur navigation sans répliquer toutes leurs données."
   ]
  ],
  "dio": "dio-suivi",
  "chapter": "ch1",
  "badge": "estimation",
  "links": [
   {
    "text": "fiche complète",
    "href": "classique.html#cv-7-9-retrouver-tout-le-suivi"
   }
  ]
 },
 "gares": {
  "id": "gares",
  "kicker": "Projet professionnel",
  "title": "Gares prioritaires",
  "sub": "Vigilance et criticité des gares",
  "time": "750 à 1 687,5 h / an",
  "timeCtx": "10 à 15 min × 20 à 30 consultations/jour × hypothèse de 225 jours/an",
  "money": "78 555 à 176 748,75 € / an",
  "moneyCtx": "4 500 à 6 750 consultations/an à 104,74 €/h. Valorisation estimative du temps",
  "status": "estimated",
  "lead": "Un nouveau rapport Power BI pour suivre les gares à surveiller : classement de criticité, conformité de la source normale, équipements sous vigilance, maintenance préventive et mises en conformité, dans une interface HTML/CSS générée par des mesures DAX.",
  "gain": "10 à 15 minutes économisées par consultation × 20 à 30 consultations/jour × hypothèse de 225 jours/an : 750 à 1 687,5 heures, soit 78 555 à 176 748,75 € par an à 104,74 €/h.",
  "note": "Repérer en quelques secondes les gares à traiter en priorité, ouvrir la fiche d’un équipement et vérifier d’un coup d’œil sa maintenance préventive et ses mises en conformité.",
  "steps": [
   [
    "Sources du suivi",
    "Les sources GMAO, référentiel et SharePoint sont réunies."
   ],
   [
    "Préparation",
    "Les données sont préparées et contrôlées."
   ],
   [
    "Rapprochement",
    "Les données retrouvent les gares et équipements concernés."
   ],
   [
    "Modèle Power BI",
    "Le modèle comporte 19 tables et 159 mesures."
   ],
   [
    "Criticité",
    "Les mesures permettent de hiérarchiser les situations à surveiller."
   ],
   [
    "Conformité source normale",
    "La conformité et les équipements demandant de la vigilance deviennent visibles."
   ],
   [
    "Gares prioritaires",
    "Les priorités ressortent selon les mesures, sans dépendre de leur distance au centre du radar."
   ],
   [
    "Détail maintenance",
    "La vue gare ouvre le détail des équipements et de leur maintenance préventive."
   ],
   [
    "Suivi consolidé",
    "L’ensemble devient consultable pour orienter les actions. Le radar symbolise la vigilance, sans surveillance en temps réel."
   ]
  ],
  "dio": "dio-gares",
  "chapter": "ch3",
  "badge": "estimation",
  "links": [
   {
    "text": "fiche complète",
    "href": "classique.html#cv-7-10-gares-prioritaires"
   }
  ]
 },
 "nisaru": {
  "id": "nisaru",
  "kicker": "Projet professionnel",
  "title": "Nisaru",
  "sub": "Intelligence documentaire et apprentissage supervisé",
  "lead": "Extrait les données des rapports et vérifie chaque champ dans le PDF. Import, analyse documentaire, assistance, contrôle humain, mémoire partagée, export.",
  "gain": "La validation humaine est une étape de la séquence : les corrections validées par l’utilisateur alimentent l’apprentissage supervisé, jamais un réentraînement automatique des poids.",
  "steps": [
   [
    "Lire la page",
    "un chargeur amène la page, elle est lue, interprétée et classée."
   ],
   [
    "Décider",
    "la fiche est validée, corrigée ou rejetée par la main."
   ],
   [
    "Mémoriser",
    "les fiches validées s’archivent dans la mémoire partagée."
   ],
   [
    "Reconfigurer",
    "seul un réentraînement explicite prépare un modèle candidat, évalué puis activé."
   ]
  ],
  "status": "authentic",
  "note": "Capture de l’interface locale sans rapport chargé : elle ne prouve pas un traitement.",
  "shot": "shot-nisaru",
  "chapter": "ch9",
  "badge": "interface locale",
  "links": [
   {
    "text": "fiche complète",
    "href": "classique.html#cv-7-6-lecteur-vre-modele-multimodal"
   }
  ]
 },
 "talas": {
  "id": "talas",
  "kicker": "Jeu sérieux · expérimentation",
  "title": "THALEOLITHIC",
  "sub": "Jeu ISO 45001",
  "lead": "Dylan découvre le village des Crânes Fendus, accompagné de Mathieu, son mentor. Dans cette aventure préhistorique en 3D, la prévention passe par des gestes concrets : observer un danger, consulter les habitants, préparer une intervention et vérifier les protections.",
  "gain": "Six écrans (Peuple, Carte, Inventaire, Technologie, Quêtes et Codex) relient la gestion du village aux décisions de prévention. Les habitants reçoivent des tâches, rejoignent leur poste et réalisent leur travail, et les ateliers évoluent avec l’arbre de connaissances qui donne du sens aux principes de l’ISO 45001.",
  "note": "Le jeu propose des commandes au clavier et à la souris ainsi qu’une interface tactile en mode paysage. La sauvegarde reste dans le navigateur utilisé. La campagne est conçue pour une session de 45 minutes et peut être reprise.",
  "status": "experiment",
  "shot": "shot-talas",
  "chapter": "ch10",
  "badge": "jeu",
  "links": [
   {
    "text": "jouer",
    "href": "thaleolithic/"
   }
  ]
 }
};
export const EXPERIMENTS = [
 {
  "id": "talas",
  "kicker": "Jeu sérieux · expérimentation",
  "title": "THALEOLITHIC",
  "sub": "Jeu ISO 45001",
  "lead": "Dylan découvre le village des Crânes Fendus, accompagné de Mathieu, son mentor. Dans cette aventure préhistorique en 3D, la prévention passe par des gestes concrets : observer un danger, consulter les habitants, préparer une intervention et vérifier les protections.",
  "gain": "Six écrans (Peuple, Carte, Inventaire, Technologie, Quêtes et Codex) relient la gestion du village aux décisions de prévention. Les habitants reçoivent des tâches, rejoignent leur poste et réalisent leur travail, et les ateliers évoluent avec l’arbre de connaissances qui donne du sens aux principes de l’ISO 45001.",
  "note": "Le jeu propose des commandes au clavier et à la souris ainsi qu’une interface tactile en mode paysage. La sauvegarde reste dans le navigateur utilisé. La campagne est conçue pour une session de 45 minutes et peut être reprise.",
  "status": "experiment",
  "shot": "shot-talas",
  "chapter": "ch10",
  "badge": "jeu",
  "links": [
   {
    "text": "jouer",
    "href": "thaleolithic/"
   }
  ]
 },
 {
  "id": "villepliee",
  "kicker": "Expérimentation personnelle",
  "title": "La Ville pliée",
  "sub": "Pop-up noir",
  "lead": "Une ville de papier où il fait toujours nuit : Erratum, une coquille échappée de la presse, rallume cinq relais sous les projecteurs avant que le Bureau des Plis ne replie tout.",
  "status": "experiment",
  "shot": "shot-villepliee",
  "links": [
   {
    "text": "ouvrir",
    "href": "jeux/ligne-papier/"
   }
  ]
 },
 {
  "id": "lettres",
  "kicker": "Expérimentation personnelle",
  "title": "Lettres machines",
  "sub": "Lettres-machines",
  "lead": "Un alphabet de machines dessiné à la manière des illustrations de David Macaulay : chaque lettre est un mécanisme (grue, engrenage, aimant, montgolfière, platine vinyle, fermeture éclair, trébuchet…), avec quatre à sept dessins par lettre. Saisir un mot, survoler ou toucher une lettre pour la mettre en marche, changer son dessin d’un maj + clic, puis exporter chaque lettre en PNG transparent, sans fond.",
  "status": "experiment",
  "shot": "shot-lettres",
  "links": [
   {
    "text": "ouvrir",
    "href": "jeux/lettres-machines-scene.html"
   }
  ]
 },
 {
  "id": "ligne",
  "kicker": "Expérimentation personnelle",
  "title": "Contrôle de ligne",
  "sub": "Vision par ordinateur",
  "lead": "Une caméra regarde une ligne de production : chaque pièce est repérée, suivie, comptée quand elle franchit une ligne virtuelle, puis jugée conforme ou non conforme par des règles réglables en direct. La démonstration tourne sur la vidéo d’une vraie chaîne d’embouteillage, ou sur ta propre caméra, sans qu’aucune image ne quitte ton navigateur.",
  "status": "experiment",
  "shot": "shot-ligne",
  "links": [
   {
    "text": "Essayer",
    "href": "ligne-controle.html"
   }
  ]
 },
 {
  "id": "limen",
  "kicker": "Expérimentation personnelle",
  "title": "LIMEN",
  "sub": "Traversée",
  "lead": "Porter une braise à travers trois zones : Averse, où la pluie use la flamme, Prisme, où il faut guider la lumière entre des miroirs de cristal, et Étale, où l’estran ne se traverse qu’à marée basse. Le rendu est tramé en pixels, avec une palette réduite par zone, et le monde est généré par code. Compter une heure à une heure et demie.",
  "status": "experiment",
  "shot": "shot-limen",
  "links": [
   {
    "text": "ouvrir",
    "href": "veilleuse/index.html"
   }
  ]
 },
 {
  "id": "atlas",
  "kicker": "Expérimentation personnelle",
  "title": "Nacre",
  "sub": "Archipel des marées",
  "lead": "Un archipel des marées où chaque étape du parcours (Sorbonne Paris Nord, SNCF Gares & Connexions, projets) est un bâtiment posé sur une île, à explorer à pied ou en bateau, avec la pêche et vingt et un easter eggs à trouver. Une île à part se modèle : pelle, râteau, murs et tours dans le sable, sous une houle et une marée réglables.",
  "status": "experiment",
  "shot": "shot-atlas",
  "links": [
   {
    "text": "ouvrir",
    "href": "jeux/atlas.html"
   }
  ]
 },
 {
  "id": "labyrinthe",
  "kicker": "Expérimentation personnelle",
  "title": "Labyrinthe",
  "sub": "Exploration",
  "lead": "Explorer un labyrinthe révélé au fil des lignes de visée, choisir dans un menu d’options ou laisser l’exploration automatique.",
  "status": "experiment",
  "shot": "shot-labyrinthe",
  "links": [
   {
    "text": "ouvrir",
    "href": "jeux/labyrinthe-scene.html"
   }
  ]
 },
 {
  "id": "route",
  "kicker": "Expérimentation personnelle",
  "title": "Route & vigilance",
  "sub": "Prévention",
  "lead": "Conduire en 3D dans la circulation : voitures, camions, cycliste, piétons et animaux, pour comprendre ce que l’alcool change et comparer un même trajet à jeun et sous influence.",
  "status": "experiment",
  "shot": "shot-route",
  "links": [
   {
    "text": "ouvrir",
    "href": "jeux/route-scene.html"
   }
  ]
 },
 {
  "id": "arene",
  "kicker": "Expérimentation personnelle",
  "title": "Arène des arcanes",
  "sub": "Combat",
  "lead": "Un jeu de combat en arène en pixel art : six personnages, douze compétences, six ultimes et six arènes animées, contre l’IA, à deux ou en entraînement.",
  "status": "experiment",
  "shot": "shot-arene",
  "links": [
   {
    "text": "ouvrir",
    "href": "jeux/arene-scene.html"
   }
  ]
 },
 {
  "id": "timber",
  "kicker": "Expérimentation personnelle",
  "title": "Timber !",
  "sub": "Jeu 3D",
  "lead": "Une clairière en forêt : fendre des bûches, les empiler, projeter des copeaux et entendre le choc du bois.",
  "status": "experiment",
  "shot": "shot-timber",
  "links": [
   {
    "text": "ouvrir",
    "href": "jeux/timber-scene.html"
   }
  ]
 },
 {
  "id": "rubik",
  "kicker": "Expérimentation personnelle",
  "title": "Rubik’s Cube",
  "sub": "Casse-tête",
  "lead": "Les mathématiques peuvent être amusantes : manipuler le cube, observer ses permutations et découvrir la théorie des graphes.",
  "status": "experiment",
  "shot": "shot-rubik",
  "links": [
   {
    "text": "ouvrir",
    "href": "jeux/rubik-scene.html"
   }
  ]
 },
 {
  "id": "sandboard",
  "kicker": "Expérimentation personnelle",
  "title": "Sandboard",
  "sub": "Sable 3D",
  "lead": "Une expérience Three.js tactile : relief 3D, projection de grains, ombre de palmier et son du dessin dans le sable.",
  "status": "experiment",
  "shot": "shot-sandboard",
  "links": [
   {
    "text": "ouvrir",
    "href": "jeux/sandboard-scene.html"
   }
  ]
 },
 {
  "id": "pixels",
  "kicker": "Expérimentation personnelle",
  "title": "Pixels",
  "sub": "Canvas",
  "lead": "La chaleur naît sous le curseur, diffuse de case en case et s’éteint lentement, en trois palettes.",
  "status": "experiment",
  "shot": "shot-pixels",
  "links": [
   {
    "text": "ouvrir",
    "href": "jeux/pixels-scene.html"
   }
  ]
 },
 {
  "id": "gouache",
  "kicker": "Expérimentation personnelle",
  "title": "Fond d’écran Gouache",
  "sub": "Fond d’écran",
  "lead": "Un aquarium animé pour Windows : poissons, herbes, bulles, nourrissage et installation dans Lively Wallpaper.",
  "status": "experiment",
  "shot": "shot-gouache",
  "links": [
   {
    "text": "ouvrir",
    "href": "jeux/gouache-scene.html"
   }
  ]
 }
];
export const PARCOURS_ROWS = [
 "<b>Ingénieur Maintenance &amp; Qualité, en alternance</b><span>SNCF Gares &amp; Connexions · 2025 → aujourd’hui</span><em>Prévention et sécurité, coactivité, maintenance réglementaire, habilitations, structuration documentaire et exploitation des données.</em>",
 "<b>Technicien supérieur de la circulation ferroviaire</b><span>SNCF Réseau · 2022 → 2025</span><em>Formations ACDV et TTMV obtenues en 2022 et 2023.</em>",
 "<b>Master 2 MQSE</b><span>Université Sorbonne Paris Nord · 2026 → 2027</span><em>Maintenance, qualité, sécurité et environnement.</em>",
 "<b>Master d’histoire</b><span>Avignon Université · 2017 → 2022</span><em>Cinq années d’études d’histoire.</em>",
 "<b>CPGE ECE, après un baccalauréat ES</b><span>Lycée Jean Calvin, Noyon · 2016 → 2017</span>"
];
export const SKILL_ROWS = [
 "<b>Méthodes</b><span>SIPOC · Ishikawa · 5 pourquoi · DMAIC · PDCA · Lean · Six Sigma · analyse de criticité</span>",
 "<b>Terrain</b><span>plans de prévention · coactivité · maintenance réglementaire · habilitations · vérifications périodiques</span>",
 "<b>Outils</b><span>Power Automate · Power BI (HTML et CSS dans les mesures DAX) · scripts Excel · SharePoint · machines virtuelles Windows</span>",
 "<b>Données et IA</b><span>extraction documentaire · OCR · modèles multimodaux · agents LLM · rapprochement de référentiels</span>",
 "<b>Savoir-être</b><span>écoute du terrain · transmission · documentation · pédagogie par le jeu</span>"
];
