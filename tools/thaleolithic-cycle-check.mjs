import { CELLS, DIRECTIONS, neighbor, coveredCells } from '../thaleolithic/cycle.js';

// Search from the depot backwards. Both starts then follow decreasing distances.
export function solveTransport(board) {
  const distance = new Map([[board.goal, 0]]);
  const turns = [];
  for (const [cell, depth] of distance) {
    for (let direction = 0; direction < DIRECTIONS.length; direction++) {
      const next = neighbor(cell, direction);
      if (next === null || board.blocked.includes(next) || distance.has(next)) continue;
      distance.set(next, depth + 1);
    }
  }
  const done = new Set([board.goal]);
  for (let cell of board.starts) {
    while (!done.has(cell)) {
      const direction = DIRECTIONS.findIndex((_, d) => distance.get(neighbor(cell, d)) === distance.get(cell) - 1);
      if (direction < 0) throw new Error('Dépôt inaccessible');
      const count = (direction - board.arrows[cell] + 4) % 4;
      for (let i = 0; i < count; i++) turns.push(cell);
      done.add(cell);
      cell = neighbor(cell, direction);
    }
  }
  return turns;
}

export function solveCoverage(board) {
  for (let mask = 1; mask < 2 ** CELLS.length; mask++) {
    const markers = board.route.filter((cell) => mask & (1 << cell));
    if (markers.length !== board.budget) continue;
    if (coveredCells({ ...board, markers }).length === board.route.length) return markers;
  }
  throw new Error('Couverture impossible');
}
