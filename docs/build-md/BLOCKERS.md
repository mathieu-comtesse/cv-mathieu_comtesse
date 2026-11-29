# BUILD.md : blocages

Les blocages sont externes : aucun ne peut être levé par du développement. Le reste du projet a été mené sans les attendre.

| # | Blocage | Effet | Ce qui le lève | Statut |
|---|---|---|---|---|
| B1 | **Droits des ressources de la référence.** Aucune licence ni autorisation de l'autrice de HUMAN.md pour republier ou modifier ses photographies. | Les 66 travaux d'édition de la file photographique sont en `RIGHTS_PENDING`. Aucune image tierce n'est publiée. | Autorisation écrite de la titulaire des droits, précisant l'usage (modification, publication, durée). | ouvert |
| B2 | **Consentement de la personne représentée.** Le remplacement de la tête porte sur l'image d'une personne réelle. | Même effet que B1. Lever B1 ne suffit pas. | Accord explicite de la personne photographiée. | ouvert |
| B3 | **Budget de génération.** Aucun budget autorisé pour l'API d'images. `OPENAI_API_KEY` est absente de la session. | Aucune édition, même pilote. | Budget chiffré par Mathieu, clé fournie dans l'environnement de la production (jamais dans le dépôt). | ouvert |
| B4 | **Modèle demandé.** Les paramètres et le tarif de `gpt-image-2.6-sunburst` n'ont pas pu être vérifiés dans une documentation officielle depuis cette session. | Le coût par image ne figure pas dans le rapport de coût. | Vérification au moment de la production (BUILD.md §5). | ouvert |
| B5 | **Projets non retrouvés dans le dépôt.** Pas de trace de QR codes, de gestion des stocks, de Power Apps (hors une mention), ni d'articles ou de blog publiés. | Ces réalisations ne figurent pas dans le film : rien n'est inventé. | Mathieu fournit descriptions et preuves publiables. | ouvert |

## Voie sans blocage (recommandée pour le personnage)

Une séance photo réelle de Mathieu en pyjama rayé bleu et blanc, avec ses propres poses, lèverait B1 à B3 d'un coup : pas de droits tiers, pas d'édition générative. Le moteur accepte ces images sans changement de coordonnées (DECISIONS.md, D7).
