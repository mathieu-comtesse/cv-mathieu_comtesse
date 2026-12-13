export const FIELD_SURVEY = 'V17_DIFFERENCES';
export const INSPECT_RANGE = 5.3;
export const REVEAL_RANGE = 12;

// Village anchors, indexed by observation ID to keep the route stable across releases.
export const SURVEY_POINTS = {
  difference1: ['foyer', -1.8, 0.8],
  difference2: ['chasse_clairiere', 2, 1],
  difference3: ['nork', 1.5, 0.5],
  difference4: ['bois_construction', -2.5, 2],
  difference5: ['pierre_carriere', -2, 2],
  difference6: ['stockage', 1.5, -2.5],
  difference7: ['grand_menhir', 2.4, 2.5],
  difference8: ['chasse_clairiere', -2.5, -0.5],
  difference9: ['habitations', -3, 0],
  difference10: ['stockage', -1.8, 1.6],
  difference11: ['atelier_silex', 1.5, 1.5],
  difference12: ['stockage', 3.2, 2],
  difference13: ['habitations', 2, 2.4],
  difference14: ['berge_observation', -1.7, 0.6],
  difference15: ['stockage', 0.3, 3.6],
  decoy_paint: ['aurelien', -2.8, -0.9],
  decoy_feathers: ['aurelien', -1.4, -0.5],
  decoy_braids: ['repos', 1, 0.5],
  decoy_flowers: ['repos', -2.1, 1],
  decoy_name: ['chasse_clairiere', 0.3, -2.4],
};

export function surveyPoint(id, sites) {
  const point = SURVEY_POINTS[id];
  const site = point && sites[point[0]];
  return site && { site: point[0], x: site.x + point[1], z: site.z + point[2] };
}
