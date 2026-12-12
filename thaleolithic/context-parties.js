import { shuffle } from './context-sort.js';

export const CONTEXT_PARTIES = 'V17_PARTIES';

// Each witness brings a prevention need and another request that may be useful to the village.
export const WITNESSES = [
  { id: 'workshop', name: 'Mathilde', role: 'Atelier', icon: 'tech', color: '#81382d', variants: [
    { speech: 'Près des meules, on n’entend plus les signaux. Au conseil, on aimerait aussi présenter nos nouvelles pointes en premier.',
      requests: [['signal', 'Un signal perceptible malgré le bruit de l’atelier.', 'Il faut que les travailleurs puissent percevoir une alerte dans leurs conditions réelles.'],
        ['display', 'Présenter les nouvelles pointes en premier au conseil.', 'Cette demande concerne l’ordre des présentations. Elle ne modifie ni une exposition ni une mesure de prévention.']] },
    { speech: 'Les nouveaux utilisent la meule sans avoir vu le geste. Notre équipe voudrait aussi recevoir les visiteurs avant les autres ateliers.',
      requests: [['training', 'Une démonstration du geste sûr avant la première utilisation de la meule.', 'Le besoin concerne la compétence des nouveaux travailleurs et leur première exposition.'],
        ['visitors', 'Recevoir les visiteurs avant les autres ateliers.', 'Ici, l’ordre des visites est une préférence de présentation. Aucun enjeu de sécurité associé n’est décrit.']] },
  ] },
  { id: 'visiting', name: 'Tarek', role: 'Équipe de passage', icon: 'bag', color: '#385a70', variants: [
    { speech: 'Notre chariot arrive quand les tailleurs traversent la piste. On voudrait aussi renégocier le prix des peaux qu’on apporte.',
      requests: [['crossing', 'Coordonner les horaires et le trajet du chariot avec les tailleurs.', 'Les équipes doivent convenir ensemble des mesures qui évitent les conflits de circulation.'],
        ['skins', 'Renégocier le prix des peaux livrées.', 'La négociation porte sur le tarif. Elle ne résout pas la coactivité sur la piste.']] },
    { speech: 'On nous a indiqué le chantier, sans nous dire où aller si le feu prend. On discute aussi du prix auquel la tribu reprendra nos pierres.',
      requests: [['meeting', 'Connaître l’alerte et le point de rassemblement avant d’entrer.', 'Les personnes extérieures exposées doivent pouvoir suivre les consignes d’urgence du village.'],
        ['stones', 'Fixer le prix de reprise des pierres rapportées.', 'C’est une condition commerciale qui, dans cette situation, ne détermine pas une mesure de protection.']] },
  ] },
  { id: 'riverside', name: 'Alban', role: 'Habitations de la berge', icon: 'map', color: '#526539', variants: [
    { speech: 'La rivière monte plus vite que quand j’étais petit. Les porteurs empruntent toujours le chemin bas. Et pour la halte, on préférerait que le marché se tienne en amont.',
      requests: [['flood', 'Prévoir une déviation pour les porteurs quand les crues coupent le chemin bas.', 'L’évolution des crues modifie l’exposition des porteurs. Les habitants peuvent signaler cette évolution.'],
        ['market', 'Réserver la halte en amont pour le marché.', 'Le lieu du marché est ici une préférence locale. Aucun lien avec les trajets de travail ou l’évacuation n’est établi.']] },
    { speech: 'Depuis quelques saisons, les pluies creusent nos sentiers et l’équipe de soins met plus de temps à arriver. Les familles aimeraient aussi choisir le nom du nouveau pont.',
      requests: [['rescue', 'Vérifier que l’accès des secours reste praticable pendant les fortes pluies.', 'La fréquence des fortes pluies peut compromettre le secours aux personnes exposées. Il faut vérifier un accès de repli.'],
        ['bridge', 'Permettre aux familles de choisir le nom du pont.', 'La consultation sur le nom concerne la vie du village. Elle ne règle pas l’accès des secours.']] },
  ] },
];

export function partiesRound() {
  const witnesses = shuffle(WITNESSES.map(({ id, variants }) => ({ id, variant: Math.floor(Math.random() * variants.length) })));
  const requests = shuffle(witnesses.flatMap(({ id, variant }) => WITNESSES.find((w) => w.id === id).variants[variant].requests.map(([request]) => request)));
  return { witnesses, requests, heard: [], decisions: {}, checked: {}, attempts: 0 };
}

export function partiesDossier(round) {
  const witnesses = round.witnesses.map(({ id, variant }) => {
    const { variants, ...witness } = WITNESSES.find((w) => w.id === id);
    return { ...witness, ...variants[variant] };
  });
  const requests = new Map(witnesses.flatMap((w) => w.requests.map(([id, label, explanation], i) => [id, { id, label, explanation, witness: w.id, relevant: i === 0 }])));
  return { witnesses, requests: round.requests.map((id) => requests.get(id)) };
}
