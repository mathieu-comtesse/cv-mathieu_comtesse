// Joue toute la campagne de THALEOLITHIC papier avec la logique portée (thaleolithic/campaign.js) et les
// données du jeu Unity : chaque quête s'ouvre, chaque mini-jeu se termine selon ses propres règles, le duel se gagne.
// Vérifie aussi quelques refus attendus (mauvaise réponse, budget, différences incomplètes, rassemblement incomplet).
import { readFileSync } from 'node:fs';
import { createCampaign, MENHIR_ACTION } from '../thaleolithic/campaign.js';
import { CONTEXT_PARTIES, partiesDossier } from '../thaleolithic/context-parties.js';
import { FIRE_PLAN, FIRE_SUPPLIES } from '../thaleolithic/fire-plan.js';
import { DEBRIEF_SLOTS, FIRE_DEBRIEF, fireDebriefFacts, newFireDebrief } from '../thaleolithic/fire-debrief.js';
import { solveTransport, solveCoverage } from './thaleolithic-cycle-check.mjs';
import { OBSERVATIONS, newCycle } from '../thaleolithic/cycle.js';
import { AUDIT, MISSING } from '../thaleolithic/audit.js';
import { PERFORMANCE_BOARD, performanceReadings } from '../thaleolithic/performance-board.js';
const R = (f) => JSON.parse(readFileSync(new URL('../thaleolithic/Source/Resources/' + f, import.meta.url), 'utf8'));
const c = createCampaign({ v17: R('CampaignV17.json'), menhir: R('MenhirDuel.json'), base: R('UngaBungaCampaign.json'), legacy: R('UngaBungaQuests.json') });
const fail = [], check = (ok, msg) => { if (!ok) fail.push(msg); };
const modes = new Set();
let guard = 0;
while (c.nextAction() && guard++ < 60) {
  const id = c.nextAction();
  if (id === MENHIR_ACTION) {
    c.duel.start(); c.duel.choose(1);
    check(c.duel.s.phase === 'combat', 'duel : chaque épreuve commence par le combat');
    for (let n = 0; n < 40 && c.duel.s.phase !== 'victory'; n++) {
      for (let k = 0; k < 40 && c.duel.s.phase === 'combat'; k++) c.duel.tick(0.25);
      check(c.duel.s.phase === 'question', 'duel : la question s’ouvre seule après le combat');
      const q = c.duel.question(), wrong = q.answers.findIndex((a) => a.quality === 0);
      // sans réessai : une mauvaise décision coûte de la vie, montre la bonne réponse, puis l'épreuve suivante vient
      if (n === 0 && wrong >= 0) { const life = c.duel.s.dylan, k = c.duel.s.question; c.duel.answer(wrong); check(c.duel.s.dylan === Math.max(8, life - 15) && c.duel.s.phase === 'verdict' && c.duel.s.cleared[k] && /bonne décision/.test(c.duel.s.feedback), 'duel : une mauvaise réponse doit être corrigée puis passer'); }
      else c.duel.answer(q.answers.findIndex((a) => a.quality === 2));
      c.duel.next(); if (c.duel.s.phase === 'carve') c.duel.tick(3);
    }
    check(c.duel.s.phase === 'victory', 'duel non gagné'); modes.add('duel');
    continue;
  }
  if (c.kindOf(id) === 'action') {   // l'abri : action minutée, puis le dialogue de la toiture (choix C, la bonne pratique)
    check(c.startAction(id), 'action refusée : ' + id); for (let t = 0; t < 10 && c.state.working; t++) c.tick(0.5);
    if (c.state.dialogue) { const d = c.dialogue(); check(c.choose(d.choices.find((x) => x.id.endsWith('_C'))?.id || d.choices[0].id), 'choix refusé'); }
    check(c.state.done.includes(id), 'action non terminée : ' + id); modes.add('action'); continue;
  }
  if (!c.begin(id)) { fail.push('begin refusé : ' + id); break; }
  c.dismissGuide();
  const a = c.current;
  if (['scope', 'assemble', 'pair', 'vote', 'swipe'].includes(a.mode)) {
    const cards = JSON.stringify(a.cards);
    c.suspend();
    check(c.begin(id) && JSON.stringify(c.current.cards) === cards, 'tirage perdu à la reprise de ' + id);
    if (a.mode === 'scope') {
      check(new Set(a.cards.map((card) => card.id)).size === 6, 'périmètre : cartes en double');
      check(new Set(a.cards.map((card) => card.choices[card.correct])).size === 2, 'périmètre : décision unique');
    }
  }
  modes.add(a.mode);
  const right = (card) => card.correct;
  if (a.id === 'V17_SWOT') {
    const { ids, baskets } = c.progress(id).sort;
    const cards = ids.map((cardId) => a.cards.find((card) => card.id === cardId));
    check(cards.length === 4 && cards.some((card) => card.place === 'climat') && new Set(baskets).size === 4, 'contexte : tirage incomplet');
    check(!c.checkContext(), 'contexte : vérifié sans placement');
    const [first, ...others] = cards;
    for (const card of cards) c.placeContextCard(card.id, card === first ? (right(card) + 1) % 4 : right(card));
    check(c.checkContext() && c.nextAction() === id && !c.verified(a.evidence), 'contexte : une erreur ouvre la suite ou produit une preuve');
    check(!c.checkContext() && !c.placeContextCard(others[0].id, (right(others[0]) + 1) % 4), 'contexte : revérification sans correction ou carte vérifiée modifiable');
    c.placeContextCard(first.id, right(first));
    check(c.checkContext() && c.verified(a.evidence), 'contexte : correction non vérifiée');
  } else if (a.id === CONTEXT_PARTIES) {
    const round = c.progress(id).consultation;
    const { requests, witnesses } = partiesDossier(round);
    check(requests.length === 6 && witnesses.length === 3 && !c.checkParties(), 'consultation : tirage incomplet ou vérification à vide');
    check(!c.recordPartyRequest(requests[0].id, { witness: witnesses[0].id }), 'consultation : témoin relié sans avoir été écouté');
    for (const w of witnesses) c.hearParty(w.id);
    for (const [i, request] of requests.entries()) c.recordPartyRequest(request.id, { witness: request.witness, relevant: i ? request.relevant : !request.relevant });
    check(c.checkParties() && !c.checkParties() && !c.verified(a.evidence), 'consultation : une demande mal classée n’a pas bloqué la preuve');
    c.recordPartyRequest(requests[0].id, { relevant: requests[0].relevant });
    check(c.checkParties() && c.verified(a.evidence), 'consultation : après correction, la preuve reste bloquée');
  } else if (a.mode === 'differences') {
    check(!c.validateDifferences(), 'différences validées sans observation');
    check(a.cards.filter((card) => card.decoy).length === 5 && a.cards.length === 20, 'écarts réels et leurres incomplets');
    for (const [i, card] of a.cards.entries()) {
      c.observe(i);
      check(!c.submit(right(card)), 'une seule version suffit à décider : ' + card.id);
      c.showDifferenceVersion('after');
      if (i === 0) {
        check(c.submit(1 - right(card)) && !c.progress(id).answers.includes(card.id) && !c.verified('difference:' + card.id), 'une erreur produit une preuve');
        check(c.progress(id).observed, 'la correction ne reste pas sur la fiche');
      }
      check(c.submit(right(card)), 'différence refusée : ' + card.id);
      check(c.verified('difference:' + card.id) === !card.decoy, 'preuve incohérente : ' + card.id);
    }
    check(c.differencesStatus().found === 15 && c.differencesReady() && !c.state.done.includes(id), 'la tournée doit attendre la présentation du registre');
    check(c.validateDifferences(), 'différences non validées');
  } else if (a.id === FIRE_PLAN) {
    const plan = c.progress(id).firePlan, [first] = plan.ids;
    check(plan.ids.length === 8 && !c.checkFirePlan() && !c.testFireSignal('alarm'), 'préparation : validation du plan vide');
    for (const cardId of plan.ids) {
      const expected = FIRE_SUPPLIES[cardId].station;
      c.placeFireSupply(cardId, cardId === first ? (expected === 'alarm' ? 'aid' : 'alarm') : expected);
    }
    check(c.checkFirePlan() && !c.verified(a.evidence), 'préparation : une erreur valide le plan');
    check(!c.checkFirePlan() && !c.testFireSignal('alarm'), 'préparation : essai avant correction');
    c.placeFireSupply(first, FIRE_SUPPLIES[first].station);
    check(c.checkFirePlan() && !c.verified(a.evidence), 'préparation : dispositif validé sans essai');
    check(!c.testFireSignal('assembly') && c.testFireSignal('alarm') && !c.verified(a.evidence), 'préparation : réception ou preuve sans confirmation');
    check(c.testFireSignal('assembly') && c.verified(a.evidence), 'préparation : signal essayé et confirmé, preuve manquante');
  } else if (a.mode === 'runner') {
    const run = c.progress(id).evacuation, [safe] = ['west', 'east'].filter((side) => side !== run.blocked);
    c.tick(a.duration + 1);
    check(!c.timedOut && c.progress(id).seconds === 0, 'évacuation : la lecture de la consigne consomme le temps de l’exercice');
    check(!c.chooseEvacuationRoute(safe) && c.soundEvacuationAlarm(), 'évacuation : route autorisée avant l’alerte');
    check(!c.chooseEvacuationRoute(run.blocked) && !run.route, 'évacuation : passage enfumé accepté');
    check(c.chooseEvacuationRoute(safe), 'évacuation : passage dégagé refusé');
    check(!c.recordRollCall(true, ['mathilde', 'tarek'], ['mathilde', 'tarek']), 'évacuation : appel avant le passage balisé');
    check(c.reachEvacuationCheckpoint(), 'évacuation : balise refusée');
    check(!c.recordRollCall(false, ['mathilde', 'tarek'], ['mathilde', 'tarek']), 'évacuation : appel hors rassemblement');
    check(!c.recordRollCall(true, ['mathilde', 'tarek'], ['mathilde']) && run.reported.includes('tarek') && !c.verified(a.evidence), 'évacuation : un absent compte comme présent');
    c.tick(a.duration);
    check(c.timedOut && c.nextAction() === id && !c.verified(a.evidence), 'évacuation : délai écoulé validé comme réussite');
    check(c.restartEvacuation() && !c.timedOut && !c.progress(id).evacuation.checkpoint, 'évacuation : nouvel essai impossible');
    c.soundEvacuationAlarm(); c.chooseEvacuationRoute(safe); c.reachEvacuationCheckpoint();
    check(c.recordRollCall(true, ['mathilde', 'tarek'], ['mathilde', 'tarek']), 'évacuation : appel complet refusé');
  } else if (a.id === FIRE_DEBRIEF) {
    const facts = fireDebriefFacts(c.progress('V17_EVACUATION'));
    check(facts?.retries === 1 && facts.people === 2, 'débriefing : faits de l’exercice incomplets');
    check(c.progress(id).fireDebrief.caseId === 'delay', 'débriefing : priorité non adaptée au délai dépassé');
    check(newFireDebrief({retries: 0, triedBlockedPassage: true, reported: []}).caseId === 'passage'
      && newFireDebrief({retries: 0, triedBlockedPassage: false, reported: ['mathilde']}).caseId === 'count'
      && newFireDebrief(null).caseId === 'followup', 'débriefing : variantes de reprise et de bilan incomplètes');
    check(!c.testFireDebrief() && !c.fileFireDebrief(), 'débriefing : preuve sans fiche');
    for (const slot of Object.keys(DEBRIEF_SLOTS)) c.chooseDebriefCard(slot, slot === 'check' ? 'revise' : 'ready');
    check(c.testFireDebrief() && !c.fileFireDebrief() && !c.chooseDebriefCard('action', 'revise'), 'débriefing : une erreur valide la fiche ou déverrouille une ligne');
    check(c.chooseDebriefCard('check', 'ready') && c.testFireDebrief() && !c.verified(a.evidence), 'débriefing : test incomplet ou preuve anticipée');
    check(c.fileFireDebrief() && c.verified(a.evidence), 'débriefing : fiche éprouvée non inscrite');
  } else if (id === PERFORMANCE_BOARD) {
    const readings = c.performance(), round = c.progress(id).performanceBoard;
    check(readings.pace.verdict === 'met' && readings.roster.verdict === 'met' && readings.route.verdict === 'met'
      && readings.followup.verdict === 'pending', 'indicateurs : faits du dernier essai mal interprétés');
    const unknown = performanceReadings({ completed: true }, 85);
    check(Object.values(unknown).every((reading) => reading.verdict === 'pending'), 'indicateurs : résultat fabriqué sur une ancienne sauvegarde');
    const incident = performanceReadings({ completed: true, seconds: 85.1, people: ['mathilde'], evacuation: { route: 'east', reported: ['mathilde'], wrongPassage: true } }, 85);
    check(incident.pace.verdict === 'gap' && incident.roster.verdict === 'gap' && incident.route.verdict === 'gap', 'indicateurs : écarts masqués');
    check(!c.placePerformanceStone('pace', 'met') && !c.checkPerformance() && !c.submit(0), 'indicateurs : accès sans lecture');
    for (const key of round.order) {
      check(c.readPerformanceStone(key) && c.placePerformanceStone(key, key === 'followup' ? 'met' : readings[key].verdict), 'indicateurs : pierre impossible à déplacer');
    }
    check(c.checkPerformance() && c.wrongLast && !c.verified(a.evidence) && !c.checkPerformance(), 'indicateurs : contrôle erroné ou répétable');
    c.suspend();
    check(c.begin(id) && c.progress(id).performanceBoard.order.join() === round.order.join()
      && !c.placePerformanceStone('pace', 'gap') && c.placePerformanceStone('followup', 'pending'), 'indicateurs : reprise ou classement conservé incorrect');
    check(c.checkPerformance() && c.verified(a.evidence), 'indicateurs : tableau final non validé');
  } else if (id === AUDIT) {
    const round = c.progress(id).audit, [first, second] = a.cards;
    check(!c.submit(0) && !c.presentAudit() && !c.checkAudit(), 'audit : validation anticipée');
    check(!c.linkAuditDocument(first.id, 'hors dossier'), 'audit : pièce inventée');
    for (const card of a.cards) {
      const source = card === first ? second.requiredEvidence : card.requiredEvidence;
      check(c.selectAuditDocument(source) && c.linkAuditDocument(card.id), 'audit : lien refusé ' + source);
    }
    check(c.checkAudit() && !c.checkAudit() && !c.presentAudit() && !c.verified(a.evidence), 'audit : erreur ignorée');
    check(!c.linkAuditDocument(second.id, MISSING), 'audit : lien contrôlé modifiable');
    c.suspend();
    check(c.begin(id) && c.progress(id).audit.order.join() === round.order.join(), 'audit : ordre perdu');
    check(c.linkAuditDocument(first.id, MISSING) && c.checkAudit() && !c.presentAudit(), 'audit : pièce présente signalée manquante');
    check(c.linkAuditDocument(first.id, first.requiredEvidence) && c.checkAudit() && !c.verified(a.evidence), 'audit : restitution anticipée');
    c.suspend();
    check(c.begin(id) && c.presentAudit() && c.verified(a.evidence) && c.state.flags.audit_performed, 'audit : restitution impossible');
  } else if (id === 'V17_REVIEW') {
    const plan = c.progress(id).review;
    check(plan.projects.audit.minimum === 1 && plan.projects.drill.minimum === 2, 'revue : données de la partie ignorées');
    check(!c.submit(0) && !c.approveReview() && !c.communicateReview() && !c.allocateDay('audit', 1), 'revue : décision sans examen');
    for (const project of plan.order) {
      check(c.readDossier(project) && !c.allocateDay(project, -1), 'revue : journée négative');
      for (let n = 0; n < plan.projects[project].minimum; n++) check(c.allocateDay(project, 1), 'revue : allocation refusée');
    }
    check(!c.approveReview() && c.allocateDay('consultation', 1) && !c.allocateDay('audit', 1), 'revue : dépassement du budget');
    check(c.allocateDay('drill', -1) && c.allocateDay('audit', 1) && !c.approveReview(), 'revue : équipe sans moyens');
    check(c.allocateDay('consultation', -1) && c.allocateDay('drill', 1) && c.approveReview(), 'revue : arbitrage refusé');
    check(!c.allocateDay('audit', -1) && !c.verified(a.evidence), 'revue : décision modifiable ou preuve anticipée');
    c.suspend();
    check(c.begin(id) && c.communicateReview() && c.verified(a.evidence) && !c.communicateReview(), 'revue : reprise et communication');
    const minutes = c.state.evidence.find((e) => e.id === a.evidence).result;
    check(minutes.includes(plan.projects.audit.extra) && !minutes.includes(plan.projects.drill.extra), 'revue : arbitrage perdu');
  } else if (id === 'V17_CORRECTIVE') {
    const board = c.progress(id).investigation;
    check(board.priority.includes('second poste'), 'correction : renfort du conseil perdu');
    check(!c.submit(0) && !c.rotateSign(0) && !c.testTransport() && !c.shareResults(), 'correction : raccourci');
    check(c.secureTransport() && !c.secureTransport(), 'correction : sécurisation');
    for (const key of Object.keys(OBSERVATIONS)) check(c.inspectTransport(key), 'correction : enquête');
    check(!c.rotateSign(board.goal) && !c.rotateSign(board.blocked[0]), 'correction : zone protégée modifiable');
    check(c.testTransport() && board.result.error && !c.shareResults() && !c.testTransport(), 'correction : essai invalide accepté');
    for (const cell of solveTransport(board)) check(c.rotateSign(cell), 'correction : rotation refusée');
    check(c.testTransport() && board.tested && !c.verified(a.evidence), 'correction : essai ou preuve anticipée');
    c.suspend();
    check(c.begin(id) && c.shareResults() && c.state.flags.events_analyzed, 'correction : reprise impossible');
  } else if (id === 'V17_IMPROVE') {
    const board = c.progress(id).cycle;
    check(board.linked && !newCycle({}).linked && !c.submit(0) && !c.shareResults(), 'cycle : lien avec le trajet');
    check(!c.measureCoverage() && !c.toggleMarker(-1), 'cycle : mesure à vide');
    const markers = solveCoverage(board);
    check(c.toggleMarker(markers[0]) && c.measureCoverage() && !c.measureCoverage() && !c.shareResults(), 'cycle : couverture partielle');
    for (const cell of markers.slice(1)) check(c.toggleMarker(cell), 'cycle : balise refusée');
    check(!c.toggleMarker(board.route.find((cell) => !markers.includes(cell))), 'cycle : dépassement du budget');
    check(c.measureCoverage() && board.tested && !c.verified(a.evidence) && !c.toggleMarker(markers[0]), 'cycle : gel après essai');
    check(c.shareResults() && c.verified(a.evidence) && !c.shareResults(), 'cycle : restitution');
  } else if (a.mode === 'allocation') {
    c.allocate(0, 3); c.allocate(1, 3); c.allocate(2, 3); check(c.confirmAllocation() && c.progress(id).mistakes === 1 && /Répartition corrigée/.test(c.feedback), 'répartition fausse : elle doit être corrigée, comptée et validée');
  } else if (a.mode === 'assemble') {
    a.cards.forEach((card, i) => { c.selectTablet(i); check(c.submit(right(card)), 'tablette refusée : ' + card.id); });
    check(c.confirmAssembly(), 'assemblage non validé');
  } else {
    const first = a.cards[0], bad = first.choices.findIndex((_, i) => i !== first.correct);
    const gated = first.requiredEvidence && !c.verified(first.requiredEvidence);
    if (bad >= 0 && !gated) check(c.submit(bad) && c.progress(id).mistakes === 1 && c.wrongLast && /bonne réponse/.test(c.feedback), 'mauvaise réponse : elle doit être corrigée et passer : ' + id);
    for (const card of a.cards.slice(bad >= 0 && !gated ? 1 : 0)) check(c.submit(right(card)), `carte refusée : ${id}/${card.id} (${card.requiredEvidence || 'sans preuve'})`);
    if (a.mode === 'risk') { check(!c.verifyWork(), 'vérifié avant la mesure'); c.performWork(); c.tick(3.1); check(c.verifyWork(), 'vérification refusée : ' + id); }
    if (a.mode === 'briefing') { for (let t = 0; t < a.duration + 1 && c.current; t++) c.tick(1); }
  }
  check(c.state.done.includes(id), 'activité non terminée : ' + id + ' : ' + c.feedback.slice(0, 80));
  if (!c.state.done.includes(id)) break;
}
check(c.verified('verified:M_V_ABRI') && c.state.flags['effective:M_V_ABRI'] && c.state.risks.abri === 0, 'abri : vérification ou efficacité manquante');
check(c.state.ending, 'la campagne ne se termine pas (reste ' + c.nextAction() + ')');
check(c.state.tally.wrong > 0 && c.prosperity() >= 0 && c.prosperity() <= 100 && ['florissant', 'debout', 'fragile', 'delabre'].includes(c.tier()), 'prospérité : jauge ou palier invalide');
check(c.state.evidence.filter((e) => e.stage === 3).length >= 22, 'preuves vérifiées insuffisantes : ' + c.state.evidence.length);
// écrans de la tribu : savoir crédité, notions vérifiées, atelier, sac, réserves, repos
check(c.state.resources.knowledge > 0, 'aucun fragment de savoir crédité');
check(c.clauseStatus('5.1') === 'Vérifié dans les missions liées' && c.clauseProgress('6.1') === 1, 'notions non vérifiées en fin de campagne');
check(!c.craft('craft:tool', true) && /Il manque/.test(c.feedback), 'hache fabriquée sans silex');
check(!c.craft('craft:flint', false), 'silex débité hors de l’atelier');
const stone = c.state.resources.stone; check(c.craft('craft:flint', true), 'débitage refusé'); c.tick(3.1);
check(c.state.resources.flint === 2 && c.state.resources.stone === stone - 1, 'débitage : coûts ou produit faux');
check(c.craft('craft:tool', true), 'hache refusée'); c.tick(3.1); check(c.state.resources.tool === 1, 'hache non fabriquée');
check(c.useItem('tool') && c.state.equipped === 'tool', 'hache non équipée');
const food = c.state.resources.food; c.state.player.food = 50; check(c.useItem('food') && c.state.resources.food === food - 1 && c.state.player.food === 75, 'ration mal consommée');
check(!c.transfer('wood', 1, true, false, false), 'transfert hors des réserves accepté');
check(c.transfer('tool', 1, true, false, true) && c.state.equipped === '', 'dépôt de la hache : elle reste équipée');
check(!c.transfer('notebook', 1, true, false, true), 'le carnet a été transféré');
check(c.rest('tarek') && c.memberStatus('tarek') === 'Au repos' && !c.rest('dylan'), 'repos mal géré');
// file de tâches, besoins des habitants, survie de Dylan
check(!c.queueTask('petit_os', 'work:stone') && /Compétence/.test(c.feedback), 'le Petit Os extrait de la pierre (compétence 10 < 25)');
check(!c.queueTask('dylan', 'work:wood'), 'tâche confiée à Dylan');
check(c.queueTask('tarek', 'work:wood') && c.queueTask('tarek', 'work:wood') && c.queueTask('tarek', 'work:food'), 'tâches refusées à Tarek');
check(!c.queueTask('tarek', 'work:fiber') && /trois tâches/.test(c.feedback), 'quatrième tâche acceptée');
const w0 = c.state.resources.wood, f0 = c.state.resources.food;
c.state.people.tarek.assignment = ''; c.state.people.tarek.fatigue = 0; c.state.people.tarek.energy = 100; c.state.people.tarek.hunger = 0;
let away = true; const at = (id, place) => !(id === 'tarek' && away && place !== 'home'), still = () => false;
c.villageStep(0.2, at, still); check(c.tasksOf('tarek')[0].status === 'moving', 'la tâche ne part pas vers son poste');
away = false; for (let t = 0; t < 40; t += 0.2) c.villageStep(0.2, at, still);
check(c.state.resources.wood === w0 + 2 && c.state.resources.food === f0 + 1, 'tâches terminées sans produire');
c.state.people.orok.fatigue = 70; c.villageStep(0.2, at, still); check(c.brain('orok').behaviour === 'REST', 'un habitant fatigué ne se repose pas');
c.state.people.sila.hunger = 80; for (let t = 0; t < 5.4; t += 0.2) c.villageStep(0.2, at, still); check(c.state.people.sila.hunger < 40, 'un habitant affamé ne mange pas');
const e = c.state.player.energy; c.state.player.fatigue = 50; c.survive(1, true, false); check(c.state.player.energy === e - 0.25, 'marcher n’use pas l’énergie');
c.survive(1, false, true); check(c.state.player.fatigue === 50.07 - 1 && c.warnings().length >= 0, 'l’infirmerie ne repose pas');
if (fail.length) { console.error(fail.join('\n')); process.exit(1); }
console.log(`PASS : ${c.data.quests.length} quêtes, ${c.state.done.length} actions, ${modes.size} mécaniques (${[...modes].join(', ')}), ${c.state.evidence.length} preuves au Carnet.`);

// Additional shifts are independent from the evidence and rewards of a campaign.
import { casesFor, correct, expected, shift } from '../thaleolithic/relief.js';
import { strict as assert } from 'node:assert';
for(let n=0;n<500;n++){
  const seed=shift(), log=[];
  for(let i=0;i<16;i++){
    const round=casesFor(seed,log)[i];
    const goal=expected(round);
    assert.ok(correct(round,goal) && !correct(round,[]));
    if(round.kind==='budget') assert.equal(goal.reduce((a,b)=>a+b),seed.stock);
    if(round.kind==='map') assert.ok(goal.every(x=>round.items.includes(x) && round.facts[x]));
    log.push({id:round.id,ok:n%2===0});
  }
  assert.equal(new Set(log.map(r=>r.id)).size,16);
  assert.equal(casesFor(seed,log).at(-1).target.length,n%2===0?2:3);
}
for(const id of ['V17_SCOPE','V17_SKILLS','V17_COMMUNICATION','V17_OBJECTIVES','V17_DOCUMENTS']){
  c.reset();
  const chain=c.data.quests.flatMap(q=>q.actionIds);
  c.state.done=chain.slice(0,chain.indexOf(id));
  assert.ok(c.begin(id)); c.dismissGuide();
  const a=c.current, p=c.progress(id);
  p.table={placed:{}};
  assert.ok(!c.presentTable());
  if(a.duration>0){
    c.tick(a.duration+1);
    assert.ok(c.timedOut && !c.verified(a.evidence));
    c.suspend();assert.ok(c.begin(id) && c.timedOut);
    c.retryTimer();
  }
  const solve=()=>{ for(const q of a.cards) p.table.placed[q.id]=q.choices[q.correct]; };
  solve();
  const first=a.cards[0];
  p.table.placed[first.id]=first.choices[(first.correct+1)%first.choices.length];
  assert.ok(!c.presentTable() && !c.verified(a.evidence));
  assert.equal(p.mistakes,1);
  solve();assert.ok(c.presentTable() && c.verified(a.evidence) && !c.presentTable());
}
console.log('PASS · 500 tournées, effets différés et cinq plateaux avec erreurs et reprise.');
