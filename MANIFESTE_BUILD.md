# BUILD.md

MATHIEU COMTESSE · 29 NOV. 2026

> Ce que je construis. Pourquoi je le construis.
> Un manifeste professionnel en cours d’écriture.
> Dernière compilation : entre deux trains.

## ce que ce fichier est

Un rappel, en texte brut, de ce que je fais quand on me demande ce que je fais.

Sur le papier, je travaille dans la qualité, la maintenance et la prévention. Dans les faits, je passe aussi une bonne partie de mon temps à construire des outils. On me demande souvent lequel des deux est mon vrai métier. La question me semble mal posée.

Un tableau de bord, c’est la surface. Dessous, il y a des équipements, des ordres de travail, des rapports, des gens qui interviennent la nuit. Et une donnée qui ne dit pas toujours la même chose que le terrain.

D’un côté, la maintenance, la qualité, la prévention, le management des systèmes. De l’autre, la donnée, l’automatisation, l’IA appliquée, l’analyse documentaire. On les présente souvent comme deux carrières. Pour moi, ce sont les deux moitiés d’un même geste : comprendre comment une installation fonctionne, puis faire en sorte que l’information qui la décrit soit juste.

Moitié qualité. Moitié code. Entièrement le même problème. Je ne choisis pas entre les deux. Je travaille à l’endroit où ils se croisent :

## le vrai travail

### 01. observer avant de résoudre

Un problème mal compris produit souvent une solution très efficace au mauvais endroit.

Avant de corriger, je regarde. Qui fournit quoi, à qui, et dans quel état. Le SIPOC pose le décor, l’Ishikawa range les causes, les cinq pourquoi creusent jusqu’à ce que quelqu’un dise « on a toujours fait comme ça ».

C’est en général là que le vrai problème commence.

Quatre ans sur le rail, de la circulation à la sécurité en gare, m’ont appris qu’on ne décide pas bien de ce qu’on n’a pas compris.

### 02. relier les informations

Un rapport existe.

Mais est-il relié au bon équipement, au bon ordre de travail et à la bonne échéance ?

Une grande partie de mon travail sur les données consiste à rapprocher ce qui devrait déjà l’être : un référentiel d’équipements, des ordres de travail, des rapports de vérification, des processus EPM et EPTx qui ne parlent pas tout à fait la même langue.

Exemple très concret : un rapport déposé sur SharePoint ne vaut rien tant que personne ne l’a rattaché à son ordre de travail. Une machine virtuelle s’en charge désormais, vérifie le numéro d’OT, inscrit le lien au bon endroit et contrôle que l’enregistrement a bien eu lieu. Personne ne regrette le copier-coller.

Une donnée isolée est une anecdote. Reliée, elle devient une preuve.

### 03. maintenir autrement

Réparer n’est qu’une partie du travail.

Le reste consiste à comprendre pourquoi il a fallu réparer.

Préventif, fiabilité, disponibilité, criticité : derrière ces mots, une question simple. Qu’est-ce qui doit tenir, et combien de temps ?

Classer des gares par criticité ne répare rien. Cela dit seulement où regarder en premier : les équipements sous vigilance, la maintenance préventive en retard, les mises en conformité à venir. C’est déjà beaucoup.

La meilleure intervention est souvent celle qu’on a pu planifier.

### 04. construire la qualité

Une procédure n’est pas nécessairement un processus maîtrisé.

Un indicateur vert n’est pas nécessairement une preuve.

Lean, Six Sigma, DMAIC, PDCA : j’aime ces méthodes pour une raison peu glamour. Elles obligent à mesurer avant de célébrer.

Dans un rapport, je préfère une échéance lisible à une jauge rassurante. La jauge dit que tout va bien ; l’échéance dit quand ce ne sera plus le cas.

Le vert m’intéresse moins que ce qu’il cache.

### 05. construire ce qui manque

Si l’outil manque, pourquoi ne pas le construire ?

Pas pour ajouter un logiciel. Pour retirer une difficulté.

Un flux qui contrôle le point financier chaque matin. Un reporteur qui range les Q18 sur la bonne ligne. Une page qui retrouve tout le suivi d’un équipement en quelques secondes.

Et quand chaque famille de documents réclame son propre extracteur, autant construire l’atelier qui les fabrique : le Studio d’extracteurs PDF ramène un développement de cinq à dix jours à quelques heures.

Aucun n’est spectaculaire. Chacun rend du temps à quelqu’un.

### 06. structurer avant d’automatiser

Automatiser une incohérence ne la transforme pas en donnée fiable. Elle va juste plus vite.

Avant l’IA, il faut un format. Avant le format, il faut savoir ce qu’on cherche.

Les fiches CERFA arrivaient par centaines, en PDF. L’extracteur les lit désormais en lot : ce qui prenait 20 à 25 heures tient en 1 minute 20. L’OCR et les modèles multimodaux aident. La structure, elle, reste un choix humain.

### 07. voir le risque avant l’événement

Ce qui n’arrive pas reste difficile à mesurer.

C’est pourtant une grande partie du travail.

Un plan de prévention bien tenu ne fait jamais la une. Une coactivité anticipée non plus. On ne compte pas les accidents évités ; on compte les plans à jour, les échéances tenues, les habilitations valides.

La prévention, c’est l’art de rendre le pire ennuyeux.

### 08. interroger l’immobilisme

Ne rien changer est aussi une décision.

Elle a un coût.

Il ne figure sur aucune facture : vingt-cinq minutes de vérification par jour, un copier-coller par rapport, une relance oubliée. Multiplié par une année, cela devient un budget.

Je préfère le chiffrer que le subir.

### 09. transmettre ce qui fonctionne

Un outil qui ne survit pas à son créateur reste fragile.

Une documentation, un référent, une procédure de reprise : c’est moins excitant que la première version, et beaucoup plus utile.

Même logique pour l’IA : dans Nisaru, les corrections validées par une personne enrichissent une mémoire partagée, et le modèle ne change que sur un réentraînement explicite. L’humain reste dans la boucle, et la boucle reste documentée.

Je construis des outils en pensant à la personne qui les ouvrira quand je ne serai plus là pour les expliquer.

### 10. expérimenter

Essayer. Échouer. Comprendre. Recommencer.

Des mini-jeux, un village préhistorique pour apprendre l’ISO 45001, une caméra qui compte des pièces sur une ligne : la plupart de ces expériences ne servent à rien. Elles m’apprennent presque tout.

Je les distingue soigneusement de ce qui tourne en production. Un prototype a le droit d’échouer ; un outil qu’une équipe utilise le matin, non.

---

## ce que j’essaie d’arrêter

- attendre que ce soit « prêt »
- automatiser avant d’avoir compris
- confondre un indicateur et une preuve
- garder un outil dans ma tête plutôt que dans une documentation
- répondre « on verra » à une échéance

## ce que j’essaie de faire plus

- montrer la version imparfaite plus tôt
- aller voir sur le terrain avant de modéliser
- poser la question naïve en réunion
- écrire la procédure de reprise
- chiffrer le coût de ne rien faire

---

Il restera toujours quelque chose à améliorer.

Ce fichier n’est pas terminé.

Mon travail non plus.

— m.
dernière compilation, entre deux trains, tard.


---

Version lisible du film BUILD.md (https://comtesse.me/). Texte : Mathieu Comtesse. Projets et chiffres : 11 outils professionnels décrits sur le site ; chaque gain y est qualifié (mesuré, constaté ou estimé).
