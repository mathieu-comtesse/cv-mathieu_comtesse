import { shuffle } from './context-sort.js';

export const AUDIT = 'V17_AUDIT';
export const AUDIT_SCOPE = 'Audit interne du village après l’exercice. Alban examine les pièces des équipes dont il ne dirige pas le travail. Dylan rassemble les relevés.';
export const AUDIT_CRITERIA = {
  spirit1: 'Retrouver l’évaluation du risque de projection à l’atelier.',
  spirit2: 'Retrouver les rôles attribués et les besoins de supervision.',
  spirit3: 'Retrouver les changements observés pendant la tournée des postes.',
  spirit4: 'Identifier la suite proposée après l’exercice d’urgence.',
  spirit5: 'Retrouver les résultats comparés aux objectifs du village.',
};
export const MISSING = 'missing';

export function auditRecord(evidence, id) {
  return evidence.find((item) => item.id === id && item.stage === 3);
}

export function newAudit(cards, evidence) {
  const sources = cards.map((card) => card.requiredEvidence);
  const extra = evidence.filter((entry) => entry.stage === 3 && !sources.includes(entry.id)
    && !entry.id.startsWith('difference:') && entry.activity);
  return {
    order: shuffle(cards.map((card) => card.id)),
    documents: shuffle([...sources, ...shuffle(extra).slice(0, 2).map((entry) => entry.id)]),
    links: {}, checked: {}, selected: null, reviewed: false,
  };
}

export function auditFindings(cards, evidence, order) {
  const followup = {
    spirit1: 'Recouper l’évaluation avec les conditions de travail à l’atelier.',
    spirit2: 'L’attribution d’un rôle ne démontre pas à elle seule la compétence. Examiner les évaluations en situation.',
    spirit3: 'Vérifier sur les postes si les changements recensés sont maîtrisés.',
    spirit4: 'La fiche consigne une décision. Contrôler son effet au prochain exercice.',
    spirit5: 'Examiner les écarts aux objectifs internes avec les équipes. Évaluer séparément les obligations applicables.',
  };
  return order.map((id) => {
    const source = cards.find((card) => card.id === id).requiredEvidence;
    const record = auditRecord(evidence, source);
    return {
      criterion: AUDIT_CRITERIA[id],
      document: source,
      available: !!record,
      next: record ? followup[id] : 'Demander un complément à l’équipe concernée.',
    };
  });
}

export function auditReport(cards, evidence, order) {
  const lines = auditFindings(cards, evidence, order).map((finding) => [
    finding.criterion,
    finding.available ? 'Pièce examinée' : 'Pièce indisponible',
    finding.document,
    finding.next,
  ].join(' · '));
  return [
    AUDIT_SCOPE, ...lines,
    'Ces constats portent sur les pièces consultées. Vérifier la mise en pratique avec les équipes et suivre les suites en revue de direction.',
    'Restitution simulée à la direction et aux travailleurs concernés, ainsi qu’à leurs représentants éventuels et aux autres parties concernées pour les résultats pertinents.',
  ].join('\n');
}
