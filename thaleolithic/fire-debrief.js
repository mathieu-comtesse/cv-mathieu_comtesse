import { shuffle } from './context-sort.js';
import { EVACUATION_ROUTES } from './evacuation.js';

export const FIRE_DEBRIEF = 'V17_DEBRIEF_FIRE';

export const DEBRIEF_SLOTS = {
  action: 'Action à essayer',
  lead: 'Responsable du prochain essai',
  check: 'Ce qu’il faudra observer',
};

export const DEBRIEF_CASES = {
  delay: {
    title: 'Raccourcir la mise en sécurité',
    slots: {
      action: ['Répéter la chaîne alerte, passage et appel.', 'Allonger le délai de l’exercice.', 'Rejouer les étapes permet de voir où le temps se perd.'],
      lead: ['Mathieu suit les étapes avec les responsables des postes.', 'Le dernier arrivé décide seul de ce qui change.', 'Le suivi associe les personnes qui tiennent chaque poste.'],
      check: ['Relever le délai de chaque étape et vérifier que l’appel est complet.', 'Noter seulement l’heure de fin.', 'Il faut pouvoir identifier l’étape qui a retardé l’appel.'],
    },
  },
  passage: {
    title: 'Rendre le changement de passage plus clair',
    slots: {
      action: ['Préparer un repère de déviation visible au carrefour.', 'Conserver le trajet habituel sur tous les plans.', 'Le trajet de repli doit pouvoir être repéré quand le passage habituel ferme.'],
      lead: ['Le serre-file présente le repère avec Ouways.', 'Le dernier arrivé choisit le nouveau trajet pour les autres.', 'Le relais d’évacuation doit connaître et montrer le passage avant le départ.'],
      check: ['Vérifier au carrefour que le groupe prend le passage dégagé.', 'Vérifier que la flèche est belle dans le Carnet.', 'Installer le repère est une étape. Il faut observer le choix sur place.'],
    },
  },
  count: {
    title: 'Fiabiliser le signalement des absences',
    slots: {
      action: ['Préparer une liste des attendus et un relais pour les absences.', 'Remplacer la liste par un total estimé.', 'La liste permet de dire qui manque et de transmettre l’information.'],
      lead: ['Mathilde tient la liste et relaie les absences.', 'La vigie annonce un total depuis le foyer.', 'Le responsable de l’appel doit pouvoir vérifier qui est au rassemblement.'],
      check: ['Simuler une absence et vérifier que son nom est transmis.', 'Demander si le groupe avait l’air complet.', 'L’essai doit mettre à l’épreuve le signalement nominatif.'],
    },
  },
  followup: {
    title: 'Mettre à l’épreuve un autre scénario',
    slots: {
      action: ['Préparer un nouvel exercice avec un passage différent à fermer.', 'Répéter toujours le passage déjà utilisé.', 'Varier l’exercice vérifie que le dispositif fonctionne dans un autre cas.'],
      lead: ['Ouways prépare le scénario avec les responsables des postes.', 'Une personne découvre son rôle au début de l’alerte.', 'Les rôles et les moyens se préparent avec les personnes concernées.'],
      check: ['Observer le changement de trajet, puis vérifier l’appel nominatif.', 'Consigner seulement le nombre de personnes présentes.', 'Le trajet et la vérification des personnes doivent pouvoir être observés.'],
    },
  },
};

export function fireDebriefFacts(progress) {
  const exercise = progress?.evacuation;
  const route = EVACUATION_ROUTES[exercise?.route]?.label;
  if (!progress?.completed || !route) return null;
  return {
    route,
    seconds: Number.isFinite(progress.seconds) ? Math.ceil(progress.seconds) : null,
    people: progress.people?.length || 0,
    reported: [...(exercise.reported || [])],
    triedBlockedPassage: !!exercise.wrongPassage,
    retries: exercise.retries || 0,
  };
}

export function newFireDebrief(facts) {
  const caseId = facts?.retries ? 'delay' : facts?.triedBlockedPassage ? 'passage' : facts?.reported.length ? 'count' : 'followup';
  return { caseId, orders: Object.fromEntries(Object.keys(DEBRIEF_SLOTS).map((slot) => [slot, shuffle(['ready', 'revise'])])), selected: {}, checked: {}, tested: false };
}
