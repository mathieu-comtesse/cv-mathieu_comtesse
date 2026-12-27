import { shuffle } from './context-sort.js';
import { auditRecord } from './audit.js';
import { fireDebriefFacts, DEBRIEF_CASES } from './fire-debrief.js';

export const REVIEW = 'V17_REVIEW';
export const REVIEW_SUMMARY = 'Aurélien maintient les objectifs de prévention et adapte les moyens du village. L’efficacité globale reste à confirmer au prochain conseil. Les équipes intégreront les contrôles à la préparation des postes avant toute extension des activités.';
export const REVIEW_NOTICE = 'Aurélien communique les décisions pertinentes aux travailleurs et à leurs représentants éventuels. Le suivi reste ouvert.';

export function newReview(evidence, progress, auditCards) {
  const record = (id) => auditRecord(evidence, id)?.result || 'Donnée indisponible. Demander un complément.';
  const missing = auditCards.map((card) => card.requiredEvidence).filter((id) => !auditRecord(evidence, id));
  const run = fireDebriefFacts(progress.V17_EVACUATION);
  const issue = DEBRIEF_CASES[progress.V17_DEBRIEF_FIRE?.fireDebrief?.caseId];
  const retry = run?.retries || run?.triedBlockedPassage || run?.reported.length;
  const projects = {
    audit: {
      title: 'Suites de l’audit',
      lead: 'Mathieu',
      finding: missing.length ? 'Pièces à demander · ' + missing.join(', ') : 'Alban demande de recouper les documents avec le travail réel.',
      input: [record('Rapport d’audit des anciens'),
        'À réunir pour apprécier la situation · bilan des obligations applicables, suites de la revue précédente et tendances des incidents et actions correctives.'].join('\n'),
      action: missing.length ? 'Obtenir les compléments puis vérifier les postes avec les équipes avant le prochain conseil.' : 'Observer les pratiques et vérifier les compétences en situation avant le prochain conseil.',
      extra: 'Étendre la visite à un second poste.',
      minimum: missing.length ? 2 : 1,
    },
    drill: {
      title: 'Exercice d’urgence',
      lead: 'Ouways',
      finding: issue?.title || 'Reprendre les données de l’exercice avec Mathilde.',
      input: [record('Tablette des objectifs SST'), record('Plan des ressources'), record('Tableau des performances SST'), record('Retour d’expérience de l’urgence')].join('\n'),
      action: 'Tester la mesure proposée avec les équipes et relever les résultats au prochain exercice.',
      extra: 'Répéter l’essai sur une autre relève.',
      minimum: retry ? 2 : 1,
    },
    consultation: {
      title: 'Travail et contexte',
      lead: 'Lorette',
      finding: 'Revoir les besoins des équipes et les changements du village.',
      input: [record('Tablette du contexte'), record('Tablette des parties intéressées'), record('Point sécurité et participation'), record('Panneau de communication SST')].join('\n'),
      action: 'Consulter les travailleurs sur les risques et les possibilités de progrès avant la prochaine organisation des postes.',
      extra: 'Organiser une visite croisée avec les intervenants extérieurs.',
      minimum: 1,
    },
  };
  return {
    projects, order: shuffle(Object.keys(projects)), seen: [], days: { audit: 0, drill: 0, consultation: 0 },
    budget: Object.values(projects).reduce((sum, item) => sum + item.minimum, 1),
    approved: false,
  };
}

export function remainingDays(review) {
  return review.budget - Object.values(review.days).reduce((sum, value) => sum + value, 0);
}

export function reviewMinutes(review) {
  const decisions = review.order.map((id) => {
    const project = review.projects[id], days = review.days[id];
    return [project.title, project.finding, project.lead, days + (days === 1 ? ' journée' : ' journées'),
      project.action, days > project.minimum ? project.extra : ''].filter(Boolean).join(' · ');
  });
  return [REVIEW_SUMMARY, ...decisions,
    'Mathieu réunit les résultats de conformité, les tendances et les suites des décisions antérieures pour la prochaine revue. Les éléments manquants restent à instruire.',
    REVIEW_NOTICE].join('\n');
}
