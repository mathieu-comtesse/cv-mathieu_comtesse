// Couche photographique : adresse des données (compositions et ressources autorisées).
// null dans le dépôt public : la couche n'est publiée qu'après confirmation des droits de publication
// (voir docs/build-md/BLOCKERS.md). La prévisualisation privée remplace ce module à la volée
// (node tools/build-md/serve.mjs 4173 --private <espace de travail>).
export const PHOTO_LAYER = null;
