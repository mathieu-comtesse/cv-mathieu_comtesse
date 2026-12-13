// The context exercise always includes a climate observation and samples the other situations independently.
export const CONTEXT_SORT = 'V17_SWOT';
export const BASKETS = ['Force', 'Faiblesse', 'Opportunité', 'Menace'];
export const BASKET_CLUES = ['Atout interne', 'Fragilité interne', 'Possibilité externe', 'Pression externe'];
const variants = [
  ['mentors', 'Deux anciennes accompagnent déjà chaque nouvel artisan à l’atelier.', 0, 'Ce tutorat existe dans la tribu. C’est une capacité interne.', 'atelier'],
  ['signals', 'Les équipes du foyer et du stockage utilisent les mêmes signaux d’alerte.', 0, 'Des signaux déjà partagés facilitent la coordination interne.', 'foyer'],
  ['reserve', 'La tribu possède déjà des outils de réserve inspectés et prêts à servir.', 0, 'La réserve est disponible au sein du village. C’est un atout déjà maîtrisé.', 'stockage'],
  ['ledgers', 'Chaque équipe de stockage note les incidents sur une tablette différente.', 1, 'La tribu maîtrise la façon d’enregistrer ses incidents. Leur dispersion est une fragilité interne.', 'stockage'],
  ['lone', 'Une seule villageoise sait identifier les passages praticables de la berge.', 1, 'Le savoir dépend d’une seule personne. Cette fragilité relève de l’organisation du village.', 'berge'],
  ['training', 'Les consignes d’atelier ne sont expliquées qu’aux artisans expérimentés.', 1, 'L’accès aux consignes relève de l’organisation interne de la tribu.', 'atelier'],
  ['forecast', 'Des voisins proposent de partager leurs repères de montée des eaux.', 2, 'Les repères viennent de l’extérieur et pourraient améliorer l’anticipation des crues.', 'berge'],
  ['training-exchange', 'Des artisans de passage proposent de montrer une méthode de taille moins exposée aux éclats.', 2, 'La méthode offerte par des intervenants extérieurs est une possibilité à évaluer.', 'atelier'],
  ['route', 'Une coulée de boue coupe la piste utilisée par les livreurs de bois.', 3, 'La coulée vient de l’environnement du village et perturbe les accès.', 'stockage'],
  ['heat', 'Les périodes de forte chaleur durent désormais plus longtemps près de la carrière.', 3, 'Cette évolution du climat vient de l’extérieur et peut modifier l’exposition des équipes.', 'climat'],
  ['storms', 'Les orages sont devenus plus fréquents pendant les trajets hors de la palissade.', 3, 'L’évolution du climat modifie les conditions des trajets et doit être prise en compte.', 'climat'],
];

export function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function contextCards(original) {
  const places = { builders: 'atelier', novices: 'atelier', transport: 'stockage', climate: 'climat' };
  return [
    ...original.map((card) => ({ ...card, place: places[card.id] })),
    ...variants.map(([id, question, correct, explanation, place]) => ({ id, question, correct, explanation, place, choices: BASKETS })),
  ];
}

export function contextRound(cards) {
  const climate = shuffle(cards.filter((card) => card.place === 'climat'))[0];
  const base = shuffle(cards.filter((card) => card.place !== 'climat'));
  // Include two distinct categories besides the climate item, without fixing the fourth category.
  const second = base.find((card) => card.correct !== 3);
  const third = base.find((card) => card.correct !== 3 && card.correct !== second.correct);
  const fourth = base.find((card) => card !== second && card !== third);
  return { ids: shuffle([climate.id, second.id, third.id, fourth.id]), baskets: shuffle([0, 1, 2, 3]), placements: {}, checked: {}, attempts: 0 };
}
