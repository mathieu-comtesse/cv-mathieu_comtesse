# BUILD.md

MATHIEU COMTESSE · 29 NOV. 2026

> Ce que je construis. Pourquoi je le construis.
> Notes de travail : méthodes, qualité, maintenance.
> Dernière compilation : entre deux trains.

## ce que ce fichier est

Ce fichier rassemble des notes de travail. Elles tournent autour d’une question qui revient depuis le poste d’aiguillage jusqu’aux rapports de maintenance : comment un système tient-il debout, et qu’est-ce qui le fait tomber ?

Je suis ingénieur maintenance et qualité en alternance, en Master 2 MQSE. Mon métier se joue entre les méthodes, la qualité, la maintenance et la donnée. Les outils arrivent vite ; la bonne question, moins. Sous la cloche, tout a souvent l’air conforme. Je soulève quand même.

Un indicateur, c’est ce qui dépasse. Le reste est une mécanique : des équipements, des ordres de travail, des historiques, des rapports de vérification, des échéances. Elle tourne aussi la nuit, avec des gens dedans. C’est là que je travaille.

## méthodes, qualité, maintenance

Méthodes, qualité, maintenance. Concrètement : comprendre comment une installation est suivie, où l’information se perd, ce qui doit être contrôlé, et comment le rendre fiable sans alourdir le travail de ceux qui interviennent.

### 01. connaître la règle, questionner l’habitude

On m’a appris à respecter les règles. Ce qui ne veut pas dire que je les considère toutes comme pertinentes. La conformité m’intéresse. Le conformisme, beaucoup moins. Il y a une différence.

Trois hommes s’assoient en même temps. La quatrième place attend : l’exigence est la même, la méthode diffère. Quatre axes suivent. Je contrôle le diamètre. La cote attendue me dit ce qui compte. « On a toujours fait comme ça » mérite encore quelques pourquoi.

Standardiser une méthode ne devrait pas standardiser la pensée. S’écarter d’une règle demande une raison, et une bonne de préférence. Changer de cadre aide : une rayure sur un axe, c’est déjà une donnée.

### 02. chercher l’information là où elle vit

Où est le rapport ? Dans une boîte mail, un dossier partagé, un classeur, une clé USB. Souvent en plusieurs exemplaires, sans que l’on sache lequel fait foi. Mille rapports ne font pas mille informations.

Le rapport était sous le mauvais onglet. Quand je retrouve l’équipement à partir de la fiche, je peux rattacher l’écart à une intervention. J’ai construit des outils pour retrouver l’ordre de travail et compter les équipements à suivre. Je développe aussi Nisaru, pour relire chaque champ extrait dans le PDF.

Les fiches sur les fluides frigorigènes m’ont appris la même chose : le même contrôle, vingt fois par semaine, devient un processus à fiabiliser. La machine trie, repère les doublons et les non-conformités ; une personne valide.

### 03. ramener le terrain à la table

Autour d’une table, chacun tient une partie de l’information : l’exploitation, la maintenance, la prévention, le suivi financier. Plusieurs systèmes décrivent le même patrimoine sans se comprendre pour autant. La question utile n’est pas de savoir si l’indicateur est vert, mais ce qui bloque sur place. Nous avions souvent toutes les informations. Il fallait simplement les réunir, puis faire en sorte que chacun puisse les retrouver seul.

### 04. mesurer sans se raconter d’histoires

Mesurer, au dixième près, puis se demander ce que l’on mesure. La précision ne garantit pas la pertinence, et une cadence régulière n’est pas une performance. Un tableau de bord peut être vert pendant que l’installation souffre : un indicateur n’est pas le système qu’il représente. Je préfère un indicateur qui dérange à un indicateur qui rassure.

### 05. comprendre l’usure avant la panne

J’ai d’abord fait circuler des trains, dans un poste d’aiguillage. On n’y improvise pas ; on y apprend pourquoi la règle existe, et ce que coûte une coactivité mal préparée.

La maintenance m’a appris l’autre moitié : une pièce disponible mais introuvable n’est pas disponible, et une panne évitée se remarque beaucoup moins qu’une panne. Contrôler un palier avant de l’assembler n’a rien de spectaculaire. C’est précisément l’intérêt.

### 06. construire pour comprendre

Je dessine le processus avant l’outil : fournisseurs, entrées, étapes, sorties, clients. Ensuite seulement, je construis. Un rapport PDF n’est pas encore une donnée : il faut l’extraire, la contrôler, la rapprocher, puis la faire valider. Un extracteur réutilisable vaut mieux que dix scripts jetables.

Et j’écris ce que fait l’outil, pour qu’il continue sans moi.

### 07. assumer ce que l’on automatise

Un contrôle automatique coche des cases ; il ne signe pas à ma place. Supprimer une tâche répétitive ne supprime pas la responsabilité de celui qui l’effectuait. Une défaillance en cache rarement une seule : mode, effet, criticité, il faut chercher ce qui tombe ensuite. Un plan de prévention doit protéger quelqu’un, pas seulement exister.

### 08. automatiser avec le terrain, pas à côté

Regarder un flux tourner, ce n’est pas encore l’améliorer. Une mauvaise méthode automatisée reste une mauvaise méthode : elle est simplement appliquée plus vite. Le même geste répété à chaque tour ne devient pas utile pour autant. Avant d’automatiser, il faut ouvrir le processus, retirer ce qui ne produit rien, et garder le terrain dans la boucle.

### 09. essayer, sérieusement

J’ai construit un jeu pour apprendre l’ISO 45001, dans le cadre de ma formation. Ce n’était pas une distraction : c’était une méthode. Un essai sans question ne m’apprend pas grand-chose ; un essai bien posé m’apprend souvent plus qu’une réunion.

### 10. penser et construire

Méthodes d’un côté, données de l’autre : sur le terrain, c’est le même problème. La technologie sert le processus ; le processus donne un sens à la technologie. Je préfère comprendre pourquoi un système fonctionne plutôt que constater qu’il fonctionne.

---

## ce que j’essaie d’arrêter

- lancer un outil sans repreneur
- automatiser avant d’avoir compris
- confondre un indicateur et une preuve
- garder un outil dans ma tête
- répondre « on verra » à une échéance

## ce que j’essaie de faire plus

- relire l’historique avant de planifier
- aller voir sur le terrain avant de modéliser
- demander à l’équipe de nuit ce qui bloque
- écrire la procédure de reprise
- chiffrer le coût de ne rien faire

---

Un bonsaï ne s’améliore pas en une fois. Un processus non plus : on revient, on entretient.

Si mon absence suffit à arrêter un système que j’ai construit, alors je ne l’ai probablement pas terminé. Ce fichier n’est pas terminé. Mon travail non plus.

— m.
révision C, à valider.


---

Version lisible du film BUILD.md (https://comtesse.me/). Texte : Mathieu Comtesse. Projets et chiffres : 11 outils professionnels décrits sur le site ; chaque gain y est qualifié (mesuré, constaté ou estimé).
