# BUILD.md : checklist de livraison

Cochée le 29/11/2026 sur la branche `redesign/build-md`. ☑ fait et vérifié · ☐ à faire · ⛔ bloqué (BLOCKERS.md).

## Definition of Done (MASTER_PLAN §20)

- ☑ Toutes les scènes prévues sont fonctionnelles : 17 étiquettes, ouverture, « ce que ce fichier est », table, 10 chapitres, deux listes, fin, carte du fichier.
- ☑ Le contenu est intégralement adapté : manifeste original de 1 123 mots, parcours, compétences, 12 projets, 14 expérimentations.
- ⏳ Le personnage correspond à Mathieu : 79 têtes prêtes pour l'édition (masques, toiles, prompts, pilote de 10) ; aucune éditée (B2).
- ⏳ Pyjama, chaussons et poses d'origine préservés : garanti par construction (masque limité à la tête, pixels hors masque identiques et vérifiés) ; en attente des éditions, puis de la confirmation de publication (B1).
- ☑ Les animations principales sont fonctionnelles et réversibles (tests de réversibilité verts sur 4 formats).
- ☑ Les projets existants sont accessibles : fiches dans le film, index, `classique.html`.
- ☑ Les démonstrateurs sont testés : liens vérifiés (14 expérimentations, THALEOLITHIC), physique, hublot.
- ☑ Le manifeste est disponible : mode lecture et `MANIFESTE_BUILD.md`.
- ☑ La navigation est complète : retour au début, index, progression, saut direct, fil d'Ariane, mode lecture, clavier, lien direct.
- ☑ Le responsive est validé sur 1920×1080, 1440×900, 1280×720, 390×844 et téléphone couché. ☐ Reste à vérifier sur appareils réels.
- ☑ Les tests passent : 592/592, build `--check`, tests existants du dépôt.
- ☑ Les ressources sont cohérentes : 44 ressources propres et 644 ressources originales autorisées, toutes hachées ; aucune tête d'origine publiée.
- ☑ Le budget de performance est mesuré (PERFORMANCE_REPORT.md).
- ☑ Les droits sont documentés : NOTICES.md, DECISIONS.md D1, inventaire privé des droits.
- ☑ Aucun blocage critique n'est dissimulé (BLOCKERS.md).
- ☑ La branche est propre : commits atomiques, aucun fichier privé.
- ☑ Une prévisualisation est disponible : `node tools/build-md/serve.mjs 4173`.
- ☑ Une pull request est prête, en brouillon tant que les points bloqués restent ouverts.

## Avant la mise en ligne (décisions de Mathieu)

- ☐ Relire le manifeste ; valider D10 (image d'ouverture « surface et dessous »).
- ☑ Voie photographique décidée : ressources originales, remplacement de la tête.
- ☐ Éditer et valider le lot pilote, puis la production.
- ☑ Périmètre des autorisations confirmé (modification, droit à l'image, publication).
- ☐ Arbitrer, scène par scène, décor d'origine et dispositifs BUILD.md (DECISIONS.md, D12).
- ☐ Fournir, s'il le souhaite, les projets non retrouvés (B5 : QR codes, gestion des stocks, Power Apps, articles).
- ☐ Vérifier sur iPhone (Safari) et sur un Android d'entrée de gamme ; passer VoiceOver sur le mode lecture. Protocole : `MOBILE_TEST_PROTOCOL.md` (17 manipulations, critères de réussite, mesures ; M1, M2, M4 et M16 bloquants). Les tests Playwright émulent un téléphone, ils ne remplacent pas ce passage.
- ☐ Décider du sort de `classique.html` (conserver, renommer ou retirer).
- ☐ Fusionner la pull request (déploiement GitHub Pages sur comtesse.me).
