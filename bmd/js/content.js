// BUILD.md — source unique du texte.
// Le film (scènes), le mode lecture (#read dans index.html) et MANIFESTE_BUILD.md sont produits
// à partir de ce fichier par tools/build-md/build.mjs. Modifier le texte ici, puis relancer le build.
//
// Règles éditoriales : une idée forte par séquence, aucun fait non démontré dans le dépôt,
// typographie française (espace insécable avant « : », espace fine insécable avant « ; ! ? »).

export const META = {
  file: 'BUILD.md',
  author: 'Mathieu Comtesse',
  authorCaps: 'MATHIEU COMTESSE',
  date: '29 NOV. 2026',
  dateISO: '2026-11-29',
  signature: '— m.',
  lastTouched: 'dernière compilation, entre deux trains, tard.',
  quote: [
    'Ce que je construis. Pourquoi je le construis.',
    'Un manifeste professionnel en cours d’écriture.',
    'Dernière compilation : entre deux trains.',
  ],
  contact: 'https://www.linkedin.com/in/mathieu-comtesse-a226a1433/',
};

// room : couleur du mur ; floor : couleur du sol ; hud : couleur du texte des pastilles (light = encre claire).
export const CHAPTERS = [
  {
    label: 'open', num: '', title: 'BUILD.md', crumb: null, room: '#1f3fd1', floor: '#efe9df', hud: 'light',
    index: 'L’ouverture',
  },
  {
    label: 'file', num: '', title: 'ce que ce fichier est', crumb: '## ce que ce fichier est', room: '#e4572e', floor: '#f2ece3', hud: 'light',
    index: 'Ce que ce fichier est',
    read: [
      'Un rappel, en texte brut, de ce que je fais quand on me demande ce que je fais.',
      'Sur le papier, je travaille dans la qualité, la maintenance et la prévention. Dans les faits, je passe aussi une bonne partie de mon temps à construire des outils. On me demande souvent lequel des deux est mon vrai métier. La question me semble mal posée.',
      'Un tableau de bord, c’est la surface. Dessous, il y a des équipements, des ordres de travail, des rapports, des gens qui interviennent la nuit. Et une donnée qui ne dit pas toujours la même chose que le terrain.',
      'D’un côté, la maintenance, la qualité, la prévention, le management des systèmes. De l’autre, la donnée, l’automatisation, l’IA appliquée, l’analyse documentaire. On les présente souvent comme deux carrières. Pour moi, ce sont les deux moitiés d’un même geste : comprendre comment une installation fonctionne, puis faire en sorte que l’information qui la décrit soit juste.',
      'Moitié qualité. Moitié code. Entièrement le même problème. Je ne choisis pas entre les deux. Je travaille à l’endroit où ils se croisent :',
    ],
    film: {
      surface: ['Un tableau de bord,', 'c’est la surface'],
      under: 'Dessous, il y a des équipements, des ordres de travail, des rapports, et une donnée qui ne dit pas toujours la même chose que le',
      underEnd: 'terrain.',
      halves: [['Moitié', 'qualité'], ['Moitié', 'code'], ['Entièrement', 'le', 'même', 'problème']],
      notArg: 'Je ne choisis pas entre les deux',
      this: 'Je travaille là où ils se croisent',
    },
  },
  {
    label: 'job', num: '', title: 'le vrai travail', crumb: '## le vrai travail', room: '#c99a2e', floor: '#f6f2ea', hud: 'dark',
    index: 'Le vrai travail',
    film: { head: ['le', 'vrai', 'travail'], aside: '(de terrain)' },
  },
  {
    label: 'ch1', num: '01', title: 'observer avant de résoudre', crumb: '### 01. observer avant de résoudre', room: '#f2c230', floor: '#f6f2ea', hud: 'dark',
    index: 'Observer avant de résoudre', guest: 'suivi',
    read: [
      'Un problème mal compris produit souvent une solution très efficace au mauvais endroit.',
      'Avant de corriger, je regarde. Qui fournit quoi, à qui, et dans quel état. Le SIPOC pose le décor, l’Ishikawa range les causes, les cinq pourquoi creusent jusqu’à ce que quelqu’un dise « on a toujours fait comme ça ».',
      'C’est en général là que le vrai problème commence.',
      'Quatre ans sur le rail, de la circulation à la sécurité en gare, m’ont appris qu’on ne décide pas bien de ce qu’on n’a pas compris.',
    ],
    film: {
      lead: ['Un problème mal compris', 'produit souvent une solution', 'très efficace'],
      leadEnd: 'au mauvais endroit.',
      causes: ['Méthode', 'Matière', 'Milieu', 'Main-d’œuvre', 'Matériel', 'Mesure'],
      whys: ['pourquoi ?', 'pourquoi ?', 'pourquoi ?', 'pourquoi ?', 'pourquoi ?'],
      answer: '« on a toujours fait comme ça »',
      after: 'C’est là que le vrai problème commence.',
    },
  },
  {
    label: 'ch2', num: '02', title: 'relier les informations', crumb: '### 02. relier les informations', room: '#5b9fd0', floor: '#ebe4d8', hud: 'dark',
    index: 'Relier les informations', guest: 'vmvre',
    read: [
      'Un rapport existe.',
      'Mais est-il relié au bon équipement, au bon ordre de travail et à la bonne échéance ?',
      'Une grande partie de mon travail sur les données consiste à rapprocher ce qui devrait déjà l’être : un référentiel d’équipements, des ordres de travail, des rapports de vérification, des processus EPM et EPTx qui ne parlent pas tout à fait la même langue.',
      'Exemple très concret : un rapport déposé sur SharePoint ne vaut rien tant que personne ne l’a rattaché à son ordre de travail. Une machine virtuelle s’en charge désormais, vérifie le numéro d’OT, inscrit le lien au bon endroit et contrôle que l’enregistrement a bien eu lieu. Personne ne regrette le copier-coller.',
      'Une donnée isolée est une anecdote. Reliée, elle devient une preuve.',
    ],
    film: {
      exists: 'Un rapport existe.',
      but: 'Mais est-il relié',
      links: ['au bon équipement', 'au bon ordre de travail', 'à la bonne échéance'],
      nodes: ['RAPPORT', 'ÉQUIPEMENT', 'OT', 'ÉCHÉANCE'],
      proof: ['Une donnée isolée', 'est une anecdote.', 'Reliée, elle devient', 'une preuve.'],
    },
  },
  {
    label: 'ch3', num: '03', title: 'maintenir autrement', crumb: '### 03. maintenir autrement', room: '#a9bf73', floor: '#efe8dc', hud: 'dark',
    index: 'Maintenir autrement', guest: 'gares',
    read: [
      'Réparer n’est qu’une partie du travail.',
      'Le reste consiste à comprendre pourquoi il a fallu réparer.',
      'Préventif, fiabilité, disponibilité, criticité : derrière ces mots, une question simple. Qu’est-ce qui doit tenir, et combien de temps ?',
      'Classer des gares par criticité ne répare rien. Cela dit seulement où regarder en premier : les équipements sous vigilance, la maintenance préventive en retard, les mises en conformité à venir. C’est déjà beaucoup.',
      'La meilleure intervention est souvent celle qu’on a pu planifier.',
    ],
    film: {
      repair: 'Réparer n’est qu’une partie du travail.',
      rest: ['Le reste consiste', 'à comprendre', 'pourquoi il a fallu', 'réparer.'],
      words: ['préventif', 'fiabilité', 'disponibilité', 'criticité'],
      ask: ['Qu’est-ce qui doit tenir,', 'et combien de temps ?'],
    },
  },
  {
    label: 'ch4', num: '04', title: 'construire la qualité', crumb: '### 04. construire la qualité', room: '#c69cf2', floor: '#e9542f', hud: 'dark',
    index: 'Construire la qualité', guest: 'powerbi',
    read: [
      'Une procédure n’est pas nécessairement un processus maîtrisé.',
      'Un indicateur vert n’est pas nécessairement une preuve.',
      'Lean, Six Sigma, DMAIC, PDCA : j’aime ces méthodes pour une raison peu glamour. Elles obligent à mesurer avant de célébrer.',
      'Dans un rapport, je préfère une échéance lisible à une jauge rassurante. La jauge dit que tout va bien ; l’échéance dit quand ce ne sera plus le cas.',
      'Le vert m’intéresse moins que ce qu’il cache.',
    ],
    film: {
      proc: ['Une procédure', 'n’est pas nécessairement', 'un processus maîtrisé.'],
      green: ['Un indicateur vert', 'n’est pas nécessairement', 'une preuve.'],
      cycle: ['Plan', 'Do', 'Check', 'Act'],
      hides: ['Le vert m’intéresse moins', 'que ce qu’il', 'cache.'],
    },
  },
  {
    label: 'ch5', num: '05', title: 'construire ce qui manque', crumb: '### 05. construire ce qui manque', room: '#1f3fd1', floor: '#e4572e', hud: 'light',
    index: 'Construire ce qui manque', guest: 'studio',
    read: [
      'Si l’outil manque, pourquoi ne pas le construire ?',
      'Pas pour ajouter un logiciel. Pour retirer une difficulté.',
      'Un flux qui contrôle le point financier chaque matin. Un reporteur qui range les Q18 sur la bonne ligne. Une page qui retrouve tout le suivi d’un équipement en quelques secondes.',
      'Et quand chaque famille de documents réclame son propre extracteur, autant construire l’atelier qui les fabrique : le Studio d’extracteurs PDF ramène un développement de cinq à dix jours à quelques heures.',
      'Aucun n’est spectaculaire. Chacun rend du temps à quelqu’un.',
    ],
    film: {
      ask: ['Si l’outil manque,', 'pourquoi ne pas', 'le construire ?'],
      not: 'Pas pour ajouter un logiciel.',
      but: ['Pour retirer', 'une difficulté.'],
      tools: ['finance', 'moteur44', 'suivi'],
      none: ['Aucun n’est spectaculaire.', 'Chacun rend du temps', 'à quelqu’un.'],
    },
  },
  {
    label: 'ch6', num: '06', title: 'structurer avant d’automatiser', crumb: '### 06. structurer avant d’automatiser', room: '#e4572e', photoRoom: '#cb9cf8', floor: '#f2ece3', hud: 'light',
    index: 'Structurer avant d’automatiser', guest: 'cerfa',
    read: [
      'Automatiser une incohérence ne la transforme pas en donnée fiable. Elle va juste plus vite.',
      'Avant l’IA, il faut un format. Avant le format, il faut savoir ce qu’on cherche.',
      'Les fiches CERFA arrivaient par centaines, en PDF. L’extracteur les lit désormais en lot : ce qui prenait 20 à 25 heures tient en 1 minute 20. L’OCR et les modèles multimodaux aident. La structure, elle, reste un choix humain.',
    ],
    film: {
      warn: ['Automatiser une incohérence', 'ne la transforme pas', 'en donnée fiable.'],
      faster: 'Elle va juste plus vite.',
      order: ['Avant l’IA, un format.', 'Avant le format,', 'savoir ce qu’on cherche.'],
      wash: { before: '20 à 25 h', after: '1 min 20 s' },
      human: ['La structure', 'reste un choix', 'humain.'],
    },
  },
  {
    label: 'ch7', num: '07', title: 'voir le risque avant l’événement', crumb: '### 07. voir le risque avant l’événement', room: '#24366e', photoRoom: '#2a4bd0', floor: '#d9d2c4', hud: 'light',
    index: 'Voir le risque avant l’événement', guest: 'pa',
    read: [
      'Ce qui n’arrive pas reste difficile à mesurer.',
      'C’est pourtant une grande partie du travail.',
      'Un plan de prévention bien tenu ne fait jamais la une. Une coactivité anticipée non plus. On ne compte pas les accidents évités ; on compte les plans à jour, les échéances tenues, les habilitations valides.',
      'La prévention, c’est l’art de rendre le pire ennuyeux.',
    ],
    film: {
      lead: ['Ce qui n’arrive pas', 'reste difficile', 'à mesurer.'],
      but: ['C’est pourtant', 'une grande partie', 'du travail.'],
      count: ['plans à jour', 'échéances tenues', 'habilitations valides'],
      art: ['La prévention,', 'c’est l’art de rendre', 'le pire', 'ennuyeux.'],
    },
  },
  {
    label: 'ch8', num: '08', title: 'interroger l’immobilisme', crumb: '### 08. interroger l’immobilisme', room: '#66b386', floor: '#d8402b', hud: 'dark',
    index: 'Interroger l’immobilisme', guest: 'finance',
    read: [
      'Ne rien changer est aussi une décision.',
      'Elle a un coût.',
      'Il ne figure sur aucune facture : vingt-cinq minutes de vérification par jour, un copier-coller par rapport, une relance oubliée. Multiplié par une année, cela devient un budget.',
      'Je préfère le chiffrer que le subir.',
    ],
    film: {
      lead: ['Ne rien changer', 'est aussi', 'une décision.'],
      cost: 'Elle a un coût.',
      items: ['25 min de vérification par jour', 'un copier-coller par rapport', 'une relance oubliée'],
      year: ['Multiplié par une année,', 'cela devient', 'un budget.'],
      rather: ['Je préfère le chiffrer', 'que le', 'subir.'],
    },
  },
  {
    label: 'ch9', num: '09', title: 'transmettre ce qui fonctionne', crumb: '### 09. transmettre ce qui fonctionne', room: '#ffadc6', floor: '#2a49c9', hud: 'dark',
    index: 'Transmettre ce qui fonctionne', guest: 'vre',
    read: [
      'Un outil qui ne survit pas à son créateur reste fragile.',
      'Une documentation, un référent, une procédure de reprise : c’est moins excitant que la première version, et beaucoup plus utile.',
      'Même logique pour l’IA : dans Nisaru, les corrections validées par une personne enrichissent une mémoire partagée, et le modèle ne change que sur un réentraînement explicite. L’humain reste dans la boucle, et la boucle reste documentée.',
      'Je construis des outils en pensant à la personne qui les ouvrira quand je ne serai plus là pour les expliquer.',
    ],
    film: {
      lead: ['Un outil qui ne survit pas', 'à son créateur', 'reste fragile.'],
      kit: ['documentation', 'référent', 'procédure de reprise'],
      less: ['Moins excitant', 'que la première version.', 'Beaucoup plus', 'utile.'],
      person: ['Pour la personne', 'qui l’ouvrira', 'quand je ne serai plus là.'],
    },
  },
  {
    label: 'ch10', num: '10', title: 'expérimenter', crumb: '### 10. expérimenter', room: '#f8d867', floor: '#ffadc6', hud: 'dark',
    index: 'Expérimenter', guest: 'talas',
    read: [
      'Essayer. Échouer. Comprendre. Recommencer.',
      'Des mini-jeux, un village préhistorique pour apprendre l’ISO 45001, une caméra qui compte des pièces sur une ligne : la plupart de ces expériences ne servent à rien. Elles m’apprennent presque tout.',
      'Je les distingue soigneusement de ce qui tourne en production. Un prototype a le droit d’échouer ; un outil qu’une équipe utilise le matin, non.',
    ],
    film: {
      verbs: ['Essayer', 'Échouer', 'Comprendre', 'Recommencer'],
      most: ['La plupart de ces expériences', 'ne servent à rien.'],
      all: ['Elles m’apprennent', 'presque', 'tout.'],
    },
  },
  {
    label: 'stop', num: '', title: 'ce que j’essaie d’arrêter', crumb: '## ce que j’essaie d’arrêter', room: '#e4572e', floor: '#f5f0e6', hud: 'dark',
    index: 'Ce que j’essaie d’arrêter', list: true,
    items: [
      'attendre que ce soit « prêt »',
      'automatiser avant d’avoir compris',
      'confondre un indicateur et une preuve',
      'garder un outil dans ma tête plutôt que dans une documentation',
      'répondre « on verra » à une échéance',
    ],
  },
  {
    label: 'more', num: '', title: 'ce que j’essaie de faire plus', crumb: '## ce que j’essaie de faire plus', room: '#e4572e', floor: '#f5f0e6', hud: 'dark',
    index: 'Ce que j’essaie de faire plus', list: true, sub: true,
    items: [
      'montrer la version imparfaite plus tôt',
      'aller voir sur le terrain avant de modéliser',
      'poser la question naïve en réunion',
      'écrire la procédure de reprise',
      'chiffrer le coût de ne rien faire',
    ],
  },
  {
    label: 'outro', num: '', title: 'conclusion', crumb: '— m.', room: '#14204a', floor: '#e9e2d6', hud: 'light',
    index: 'Conclusion',
    read: [
      'Il restera toujours quelque chose à améliorer.',
      'Ce fichier n’est pas terminé.',
      'Mon travail non plus.',
    ],
    film: { lines: ['Il restera toujours', 'quelque chose à améliorer.', 'Ce fichier n’est pas terminé.', 'Mon travail', 'non plus.'] },
  },
];

// Parcours : faits repris du site existant (index.html, section « Mon parcours »).
export const PARCOURS = [
  { when: '2025 → aujourd’hui', what: 'Ingénieur Maintenance & Qualité, en alternance', where: 'SNCF Gares & Connexions', note: 'Prévention et sécurité, coactivité, maintenance réglementaire, habilitations, structuration documentaire et exploitation des données.' },
  { when: '2022 → 2025', what: 'Technicien supérieur de la circulation ferroviaire', where: 'SNCF Réseau', note: 'Formations ACDV et TTMV obtenues en 2022 et 2023.' },
  { when: '2026 → 2027', what: 'Master 2 MQSE', where: 'Université Sorbonne Paris Nord', note: 'Maintenance, qualité, sécurité et environnement.' },
  { when: '2017 → 2022', what: 'Master d’histoire', where: 'Avignon Université', note: 'Cinq années d’études d’histoire.' },
  { when: '2016 → 2017', what: 'CPGE ECE, après un baccalauréat ES', where: 'Lycée Jean Calvin, Noyon', note: '' },
];

// Compétences, classées par nature d’usage (aucune n’est revendiquée hors de ce que montrent les projets).
export const SKILLS = {
  methode: ['SIPOC', 'Ishikawa', '5 pourquoi', 'DMAIC', 'PDCA', 'Lean', 'Six Sigma', 'analyse de criticité'],
  terrain: ['plans de prévention', 'coactivité', 'maintenance réglementaire', 'habilitations', 'vérifications périodiques'],
  outils: ['Power Automate', 'Power BI (HTML et CSS dans les mesures DAX)', 'scripts Excel', 'SharePoint', 'machines virtuelles Windows'],
  data: ['extraction documentaire', 'OCR', 'modèles multimodaux', 'agents LLM', 'rapprochement de référentiels'],
  humain: ['écoute du terrain', 'transmission', 'documentation', 'pédagogie par le jeu'],
};
