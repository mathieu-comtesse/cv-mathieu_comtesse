import { shuffle } from './context-sort.js';
import { REVIEW } from './review.js';

export const CORRECTIVE = 'V17_CORRECTIVE';
export const IMPROVE = 'V17_IMPROVE';
export const DIRECTIONS = ['haut', 'droite', 'bas', 'gauche'];
export const COLUMNS = 4;
export const CELLS = Array.from({ length: 12 }, (_, i) => i);

export function neighbor(cell, direction) {
  const next = cell + [-COLUMNS, 1, COLUMNS, -1][direction];
  if (!CELLS.includes(next)) return null;
  if (direction % 2 && Math.floor(next / COLUMNS) !== Math.floor(cell / COLUMNS)) return null;
  return next;
}

export function newInvestigation(progress) {
  const review = progress[REVIEW]?.review;
  const priority = review?.order.find((id) => review.days[id] > review.projects[id].minimum);
  const team = priority ? review.projects[priority] : null;
  const flip = Math.random() < 0.5;
  const mirror = (cell) => flip ? cell + 3 - 2 * (cell % COLUMNS) : cell;
  const blocked = [mirror(shuffle([1, 2, 5, 6, 9, 10])[0])];
  const starts = shuffle([mirror(0), mirror(8)]);
  const goal = mirror(shuffle([3, 7, 11])[0]);
  const arrows = CELLS.map(() => Math.floor(Math.random() * 4));
  // Start with at least one defective route while keeping both departures unpredictable.
  if (!tracePaths({ starts, goal, arrows, blocked }).error) {
    const start = shuffle(starts)[0];
    arrows[start] = shuffle([flip ? 1 : 3, start < COLUMNS ? 0 : 2])[0];
  }
  return {
    priority: team ? team.lead + ' · ' + team.extra : 'Visite avec les équipes du village.',
    starts, goal, blocked, arrows, secured: false, inspected: [], attempts: 0, tested: false, result: null,
  };
}

export const OBSERVATIONS = {
  team: ['Écouter les porteurs', 'Les porteurs signalent que les flèches ont été replacées séparément après les travaux. Personne ne vérifiait le parcours complet.'],
  other: ['Examiner le second départ', 'Le second atelier partage les mêmes repères. Les deux départs doivent être éprouvés ensemble.'],
  risk: ['Revoir les risques', 'Les équipes réservent la case hachurée aux piétons. Vérifie le nouveau tracé sur le plan avant de le mettre en service.'],
};

export function tracePaths(board) {
  const paths = [];
  for (const start of board.starts) {
    const path = [start];
    paths.push(path);
    let cell = start;
    while (cell !== board.goal) {
      const next = neighbor(cell, board.arrows[cell]);
      if (next === null) return { paths, error: 'Le trajet sort du plan.' };
      if (board.blocked.includes(next)) return { paths, error: 'Le trajet rejoint la zone piétonne.' };
      if (path.includes(next)) return { paths, error: 'Les porteurs tournent en rond.' };
      path.push(next);
      cell = next;
    }
  }
  return { paths, error: '' };
}

export function correctiveReport(board) {
  return [
    'Simulation · Après les travaux, un porteur a failli heurter un piéton. Transport interrompu, personnes prises en charge et fléchage erroné neutralisé.',
    board.priority, ...Object.values(OBSERVATIONS).map((item) => item[1]),
    'Les équipes séparent les flux et réorientent les repères. Après chaque changement, elles contrôlent les deux parcours avant la reprise.',
    'Essais simulés · ' + board.attempts + '. Deux départs sur deux rejoignent le dépôt sans boucle ni traversée de la zone piétonne.',
    'Résultats partagés avec les travailleurs concernés, leurs représentants éventuels et les parties concernées. Suivi en conditions réelles à prévoir.',
  ].join('\n');
}

// A marker covers its own tile and the four adjacent tiles in this tabletop exercise.
export function coveredCells(board) {
  return board.route.filter((cell) => board.markers.some((mark) =>
    mark === cell || DIRECTIONS.some((_, direction) => neighbor(mark, direction) === cell)));
}

function markerBudget(route) {
  for (let count = 1; count <= route.length; count++) {
    function fits(markers, from) {
      if (markers.length === count) return coveredCells({ route, markers }).length === route.length;
      for (let i = from; i <= route.length - count + markers.length; i++) {
        if (fits([...markers, route[i]], i + 1)) return true;
      }
      return false;
    }
    if (fits([], 0)) return count;
  }
}

export function newCycle(progress) {
  const prior = progress[CORRECTIVE]?.investigation;
  const linked = prior?.tested && prior.result?.paths?.length === 2;
  const paths = linked ? prior.result.paths : [[0, 1, 2, 3, 7], [8, 9, 10, 11, 7]];
  const route = [...new Set(paths.flat())];
  return {
    route, linked, budget: markerBudget(route), markers: [], trials: [], tested: false,
    lead: shuffle(['Lorette', 'Mathieu', 'Ouways'])[0],
  };
}

export function cycleReport(board) {
  return [
    board.linked ? 'Suivi des trajets corrigés avec les porteurs.' : 'Atelier sur un parcours de démonstration.',
    board.lead + ' et les porteurs ont testé des repères de visibilité sur le plan.',
    'Simulation · Cases couvertes sur ' + board.route.length + ' · départ à 0, essais successifs · ' + board.trials.join(', ') + '.',
    'Résultats communiqués aux travailleurs et à leurs représentants éventuels. Les équipes intègrent le contrôle des repères aux tournées et recueillent les nouveaux signalements.',
    'Prochaine revue · comparer les retours des porteurs sur chaque relève et revoir les emplacements si nécessaire.',
  ].join('\n');
}
