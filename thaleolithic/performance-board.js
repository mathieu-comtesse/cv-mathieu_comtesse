import { shuffle } from './context-sort.js';
import { fireDebriefFacts } from './fire-debrief.js';

export const PERFORMANCE_BOARD = 'V17_DASHBOARD';
export const VERDICTS = {
  met: 'Critère atteint',
  gap: 'Écart constaté',
  pending: 'À vérifier',
};

export function performanceReadings(progress, limit) {
  const facts = fireDebriefFacts(progress);
  const timed = facts && Number.isFinite(progress.seconds) && Number.isFinite(limit);
  return {
    pace: {
      title: 'Temps de mise en sécurité',
      rule: 'Appel complet dans les ' + limit + ' secondes du dernier essai.',
      reading: timed ? 'Appel complet à ' + Math.ceil(progress.seconds) + ' s.' : 'Le temps du dernier essai est indisponible.',
      verdict: timed ? (progress.seconds <= limit ? 'met' : 'gap') : 'pending',
    },
    roster: {
      title: 'Premier appel',
      rule: 'Toutes les personnes attendues répondent au premier appel du dernier essai.',
      reading: !facts?.people ? 'Le relevé nominatif est indisponible.' : facts.reported.length
        ? facts.reported.length + ' absence(s) avant le retour de tous au rassemblement.'
        : facts.people + ' personnes présentes au premier appel.',
      verdict: !facts?.people ? 'pending' : facts.reported.length ? 'gap' : 'met',
    },
    route: {
      title: 'Choix du passage',
      rule: 'Proposer le passage dégagé dès le premier choix du dernier essai.',
      reading: !facts ? 'Le choix de passage est indisponible.' : facts.triedBlockedPassage
        ? 'Le passage enfumé a été proposé avant de retenir le passage dégagé.'
        : facts.route + ' choisi dès le départ.',
      verdict: !facts ? 'pending' : facts.triedBlockedPassage ? 'gap' : 'met',
    },
    followup: {
      title: 'Efficacité de l’amélioration',
      rule: 'Observer l’effet de l’amélioration retenue lors d’un nouvel exercice.',
      reading: 'La fiche d’Ouways est classée. Le nouvel exercice reste à faire.',
      verdict: 'pending',
    },
  };
}

export function newPerformanceBoard(readings) {
  return { order: shuffle(Object.keys(readings)), seen: [], placements: {}, checked: {} };
}
