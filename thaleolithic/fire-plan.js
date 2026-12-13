import { shuffle } from './context-sort.js';

export const FIRE_PLAN = 'V17_PREPARE_FIRE';
export const FIRE_PLAN_BOUNDS = { x0: -18, x1: 21, z0: -16, z1: 15 };

export const FIRE_STATIONS = {
  alarm: { label: 'Vigie', short: 'Vigie', icon: 'people', x: 2.4, z: -10.9 },
  exit: { label: 'Porte du village', short: 'Porte', icon: 'map', x: 0, z: 7.5 },
  aid: { label: 'Infirmerie de Mathilde', short: 'Secours', icon: 'bag', x: -8, z: 4 },
  reserve: { label: 'Réserve d’eau', short: 'Eau', icon: 'bag', x: -6.2, z: -2.6 },
  assembly: { label: 'Point de rassemblement', short: 'Rassemblement', icon: 'quests', x: 12, z: 10 },
};

export const FIRE_SUPPLIES = {
  emergency1: { station: 'alarm', icon: 'people', hint: 'La vigie garde le moyen de transmettre l’alerte.' },
  emergency2: { station: 'exit', icon: 'map', hint: 'Le plan doit être disponible au départ des itinéraires d’évacuation.' },
  emergency3: { station: 'exit', icon: 'people', hint: 'Le signe du serre-file doit être prêt au poste où s’organise le départ.' },
  emergency4: { station: 'aid', icon: 'bag', hint: 'Mathilde garde la trousse au poste des premiers secours.' },
  emergency5: { station: 'reserve', icon: 'bag', hint: 'Le sac d’eau rejoint la réserve avant l’exercice.' },
  emergency6: { station: 'assembly', icon: 'quests', hint: 'La liste doit être à portée de main là où Mathilde fait l’appel.' },
  emergency7: { station: 'assembly', icon: 'codex', hint: 'Après l’exercice, les habitants se retrouvent ici pour noter ce qui s’est passé.' },
  emergency8: { station: 'alarm', icon: 'quests', hint: 'La vigie centralise les messages destinés aux tribus voisines.' },
};

export function newFirePlan(cards) {
  return { ids: shuffle(cards.map((card) => card.id)), positions: {}, checked: {}, phase: 'place' };
}
