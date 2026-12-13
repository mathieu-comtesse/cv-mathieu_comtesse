import { shuffle } from './context-sort.js';

const scopeExamples = [
  ['office', 'La tribu planifie un nouvel atelier hors des palissades et organise le travail des bâtisseurs.', true, 'Les activités planifiées sous le contrôle du village comptent aussi.'],
  ['quarry', 'La tribu exploite la carrière et fixe les horaires des tailleurs.', true, 'La carrière est sous le contrôle du village et expose ses équipes.'],
  ['delivery', 'Une équipe extérieure livre les huttes. La tribu fixe son accès et les zones de déchargement.', true, 'La tribu peut agir sur les conditions de livraison et les risques de coactivité.'],
  ['reserve', 'Les réserves du village surplombent le passage de ses porteurs.', true, 'Le stockage organisé par le village peut affecter les porteurs.'],
  ['route', 'La tribu impose le trajet de ses équipes entre deux chantiers éloignés.', true, 'Le trajet de travail organisé par la tribu dépasse les limites du village.'],
  ['flood', 'Les porteurs signalent des crues sur la berge où la tribu organise ses chargements.', true, 'Les alertes des porteurs et le contexte climatique éclairent le périmètre de cette activité.'],
  ['valley', 'Une autre vallée exploite sa carrière pour ses propres besoins, sans lien ni risque partagé avec le village.', false, 'Le village ne contrôle ni n’influence cette exploitation indépendante.'],
  ['private', 'Une famille éloignée construit sa propre hutte, sans contrat, intervention ni interaction avec les équipes du village.', false, 'Ce chantier indépendant ne relève pas des activités du village et ne les affecte pas.'],
  ['market', 'Un marché distant organise ses livraisons seul. Aucun travailleur, fournisseur ni trajet du village n’est concerné.', false, 'Le village ne contrôle ni n’influence ces livraisons et ses équipes ne sont pas exposées.'],
].map(([id, question, include, explanation]) => ({
  id, question, explanation, correct: include ? 0 : 1,
  choices: ['Intégrer cette activité au périmètre', 'La laisser hors du périmètre'],
}));

const varyQuestions = new Set(['V17_SKILLS', 'V17_COMMUNICATION', 'V17_DOCUMENTS', 'V17_OBJECTIVES']);
const varyChoices = new Set(['risk', 'scope', 'vote', 'briefing', 'differences', 'assemble', 'pair']);

export function orderQuestions(activity, progress) {
  let cards = activity.cards;
  const fresh = !progress.card && !progress.answers.length && !progress.choiceOrders;
  if (activity.mode === 'scope' && (progress.scopeIds || fresh)) {
    if (!progress.scopeIds) {
      // Both outcomes must be represented, with no fixed quota to count down.
      const included = shuffle(scopeExamples.filter((card) => card.correct === 0));
      const outside = shuffle(scopeExamples.filter((card) => card.correct === 1));
      const count = 1 + Math.floor(Math.random() * outside.length);
      progress.scopeIds = shuffle([...included.slice(0, 6 - count), ...outside.slice(0, count)]).map((card) => card.id);
    }
    cards = progress.scopeIds.map((id) => scopeExamples.find((card) => card.id === id));
  }
  if (varyChoices.has(activity.mode)) {
    progress.choiceOrders ??= cards.map((card) => shuffle(card.choices.map((_, index) => index)));
    cards = cards.map((card, index) => {
      const order = progress.choiceOrders[index];
      return { ...card, choices: order.map((i) => card.choices[i]), correct: order.indexOf(card.correct) };
    });
  }
  if (varyQuestions.has(activity.id)) {
    // Older games already consumed the first cards in authored order.
    if (!progress.questionOrder) {
      const indices = cards.map((_, index) => index);
      progress.questionOrder = [...indices.slice(0, progress.card), ...shuffle(indices.slice(progress.card))];
    }
    cards = progress.questionOrder.map((index) => cards[index]);
  }
  return cards === activity.cards ? activity : { ...activity, cards };
}
