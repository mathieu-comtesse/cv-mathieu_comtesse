export const EVACUATION = 'V17_EVACUATION';
export const GATHERING = 'rassemblement';
export const EVACUATION_ROUTES = {
  west: { label: 'Passage de l’infirmerie', point: [-5.2, 1.8], fire: [4, 7] },
  east: { label: 'Passage du stockage', point: [5.4, 1], fire: [2, 1] },
};
export const CHECKPOINT_RADIUS = 3.2;

export function newEvacuation(blocked = Math.random() < 0.5 ? 'west' : 'east') {
  return { blocked, phase: 'alarm', route: null, checkpoint: false, reported: [], expired: false };
}
