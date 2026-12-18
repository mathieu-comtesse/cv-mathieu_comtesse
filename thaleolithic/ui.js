// THALEOLITHIC papier : l'interface en papier découpé. Elle affiche l'état de campaign.js et lui transmet les gestes ;
// aucune règle n'est décidée ici. Un rendu par mécanique : cartes à choix (tri, paires, périmètre, vote, glissement,
// préparation, retour d'expérience, tableau, audit, revue, correction, amélioration), analyse de risque (mesure puis
// vérification), répartition, assemblage des tablettes, 15 différences, point sécurité sous les projectiles, course au
// rassemblement, Duel des menhirs, dialogues à choix, Quêtes et Carnet des Crânes.
import { STAGES, ITEMS, RECIPES, PRODUCTIONS, BEHAVIOUR } from './campaign.js';
import { BASKETS, BASKET_CLUES, CONTEXT_SORT } from './context-sort.js';
import { CONTEXT_PARTIES, partiesDossier } from './context-parties.js';
import { FIELD_SURVEY, INSPECT_RANGE, REVEAL_RANGE, surveyPoint } from './field-survey.js';
import { CHECKPOINT_RADIUS, EVACUATION, EVACUATION_ROUTES, GATHERING } from './evacuation.js';
import { FIRE_PLAN, FIRE_PLAN_BOUNDS, FIRE_STATIONS, FIRE_SUPPLIES } from './fire-plan.js';
import { DEBRIEF_CASES, DEBRIEF_SLOTS, FIRE_DEBRIEF, fireDebriefFacts } from './fire-debrief.js';
import { CORRECTIVE, IMPROVE, CELLS, COLUMNS, DIRECTIONS, OBSERVATIONS, coveredCells } from './cycle.js';
import { REVIEW, REVIEW_SUMMARY, remainingDays } from './review.js';
import { AUDIT, AUDIT_CRITERIA, AUDIT_SCOPE, MISSING, auditRecord, auditFindings } from './audit.js';
import { PERFORMANCE_BOARD, VERDICTS } from './performance-board.js';
import { benches, workbench } from './workbench.js';
import { installRelief } from './relief-ui.js?v=accueil-2';
import { faceSvg } from './dylan-face.js';
import { CLAUSES } from './knowledge.js';
import { cutLetters } from './paper-ui.js';
import { voiceOf } from './talk.js';

const MODE_LABEL = { sort: 'Classer', pair: 'Associer', scope: 'Délimiter', assemble: 'Assembler', risk: 'Analyser le risque', vote: 'Voter', allocation: 'Répartir', briefing: 'Point sécurité',
  swipe: 'Trier les tablettes', differences: '15 différences', prepare: 'Préparer', runner: 'Évacuer', debrief: 'Retour d’expérience', dashboard: 'Mesurer', audit: 'Auditer', review: 'Revue', corrective: 'Corriger', improvement: 'Améliorer' };
// the game's texts keep no middle dot and no dash: '·' becomes ':', a dash a comma, '5.1–5.4' reads '5.1 à 5.4'
export const clean = (s) => String(s ?? '').replace(/(\d)\s*[–—]\s*(\d)/g, '$1 à $2').replace(/\s*[—–]\s*/g, ', ').replace(/\s*·\s*/g, ' : ');
const esc = (s) => clean(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/\n/g, '<br>');
const $ = (id) => document.getElementById(id);
const ico = (n, cls = '') => `<svg class="ico ${cls}" aria-hidden="true"><use href="#i-${n}"/></svg>`;   // the cut-paper icons of index.html
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createUI(campaign, world) {
  const root = $('panel'), body = $('panel-body');
  const meter = (v, cls = '') => `<span class="meter ${cls}"><i style="width:${Math.max(0, Math.min(100, v))}%"></i></span>`;
  let selectedSupply = null, selectedStone = null;
  let selectedContextCard = null, selectedRequest = null, speakingWitness = null, redrawThreads = null;
  let mode = null;          // 'activity' | 'duel' | 'dialogue' | 'quest' | 'journal' | null
  // the sheet slides up from below with a small rising flap, and slides away with the closing one; the open screen's
  // button stays marked
  const TOOL = { people: 'btn-people', map: 'btn-map', inventory: 'btn-inventory', tech: 'btn-tech', quest: 'btn-quests', journal: 'btn-journal' };
  const flap = (up) => world.H.sound?.flap({ size: 0.3, up, key: 'sheet' });
  const mark = () => { for (const [m, id] of Object.entries(TOOL)) $(id).classList.toggle('sel', m === mode); };
  let markerUpdate = 0;
  let opened = Math.floor(Math.random() * 997);
  const open = (m) => {
    if (m !== 'activity' && mode === 'activity' && campaign.current?.id === EVACUATION) campaign.suspend();
    if (campaign.state.accident?.played) m = 'death';   // a death is answered before anything else: only its button lets Dylan go on
    const fresh = root.hidden || root.classList.contains('out');
    mode = m; root.classList.remove('out'); root.hidden = false;
    if (fresh) { root.classList.remove('in'); void root.offsetWidth; root.classList.add('in'); flap(true); body.scrollTop = 0; root.reseed?.(5 + (opened = (opened + 1) % 997) * 131); }   // never the same bones and feathers twice
    render(); mark();
  };
  // one close button for every screen, top right of the sheet (it was a button at the bottom of each): an activity
  // is set aside (its progress kept), the duel left, any other screen closed; none on a death or a dialogue
  const xBtn = document.createElement('button'); xBtn.type = 'button'; xBtn.className = 'panel-x'; xBtn.setAttribute('aria-label', 'Fermer');
  xBtn.innerHTML = '<svg class="ico"><use href="#i-cross"/></svg>'; root.append(xBtn);
  xBtn.onclick = () => { if (mode === 'activity') suspend(); else if (mode === 'duel') { campaign.duel.close(); close(); } else close(); };
  const markX = () => { xBtn.hidden = !mode || mode === 'death' || mode === 'dialogue' || (mode === 'duel' && root.classList.contains('away')); };
  const close = () => {
    if (!mode || (mode === 'death' && campaign.state.accident)) return; if (mode === 'ending') { campaign.state.flags['ending:seen'] = true; feast(false); } mode = null; selectedStone = selectedSupply = selectedContextCard = selectedRequest = speakingWitness = redrawThreads = null; markX(); $('fight').hidden = true; root.classList.remove('away', 'full'); document.body.classList.remove('dueling', 'context-playing', 'survey-roaming'); root.classList.remove('context-board', 'parties-board', 'fire-plan-board', 'fire-debrief-board', 'performance-board', 'audit-board', 'review-board', 'cycle-board'); mark(); flap(false);
    root.classList.remove('in', 'survey-walk', 'evacuation-walk');
    if (still()) root.hidden = true; else root.classList.add('out');
  };
  root.addEventListener('animationend', (e) => { if (e.target === root && root.classList.contains('out')) { root.hidden = true; root.classList.remove('out'); } });
  const surveying = () => mode === 'activity' && campaign.current?.id === FIELD_SURVEY && !campaign.guideOpen();
  const surveyWalk = () => surveying() && !campaign.progress(FIELD_SURVEY).observed;
  const surveyResume = () => !mode && campaign.nextAction() === FIELD_SURVEY && campaign.progress(FIELD_SURVEY).guideSeen;
  const evacuationRound = () => mode === 'activity' && campaign.current?.id === EVACUATION && !campaign.guideOpen() && !campaign.timedOut
    ? campaign.progress(EVACUATION).evacuation : null;
  const evacuationWalk = () => evacuationRound()?.phase === 'travel';
  const evacuationResume = () => !mode && campaign.nextAction() === EVACUATION && campaign.progress(EVACUATION).guideSeen;
  const rollCallAvailable = () => evacuationWalk() && evacuationRound().checkpoint && world.near(GATHERING, 3.6);
  const modal = () => mode && !surveyWalk() && !evacuationWalk();
  campaign.on(() => { if (mode) render(); hud(); });

  // ---- HUD: act, quest, where to go, the prompt when Dylan stands at the place --------------------------------------
  // the prehistoric timer: a round sun-stone. A twisted fibre wick runs round its rim and burns down (ash behind, an
  // ember that runs and smokes), twelve notches are cut in the rim, the time left is carved in plain figures in the
  // middle; each second a burin taps it (the stone jolts, a chip flies); in the last thirty seconds it shakes and reddens
  const ticks = {};
  // the powder in the groove: grains of charcoal, sulphur and saltpetre cut in paper, each its own shape; ahead of the
  // flame they wait, just behind it they still glow, further back only ash flakes are left
  const GRAINS = Array.from({ length: 96 }, (_, i) => { const h = (n) => { const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); }; return { t: (i + h(1) * 0.8) / 96, dr: (h(2) - 0.5) * 3.4, s: 0.7 + h(3) * 1.1, rot: h(4) * 360, col: h(5) < 0.08 ? 'sul' : h(5) < 0.14 ? 'salt' : h(5) < 0.55 ? 'char' : h(5) < 0.8 ? 'grey' : 'brown', k: Math.floor(h(6) * 3) }; });
  const GRAIN_SHAPE = ['M-1 -.7L.9 -.9L1 .6L-.6 1Z', 'M0 -1.1L1 .5L-.9 .8Z', 'M-1 0L-.3 -1L.9 -.4L.7 .8L-.4 .9Z'];
  function powder(f, R) {
    const burnt = 1 - f; let g = '';
    for (const q of GRAINS) {
      const a = q.t * 2 * Math.PI - Math.PI / 2, x = 40 + Math.cos(a) * (R + q.dr), y = 40 + Math.sin(a) * (R + q.dr), behind = burnt - q.t;
      const cls = behind < 0 ? 'g-' + q.col : behind < 0.05 ? 'g-hot' : 'g-ash', sc = behind < 0 ? q.s : behind < 0.05 ? q.s * 0.9 : q.s * 0.55;
      g += `<path class="${cls}" d="${GRAIN_SHAPE[q.k]}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${q.rot.toFixed(0)}) scale(${sc.toFixed(2)})"/>`;
    }
    return `<g class="powder">${g}</g>`;
  }
  // time is up: the sun-stone bursts into paper rock shards (a cut star of light, shards spinning out and falling, dust)
  function boom(key, size, label) {
    const k = key + ':boom'; if (!ticks[k]) { ticks[k] = performance.now(); const sx = world.H.sfx; sx?.play('rumble', { dur: 1.2 }); sx?.play('hit', { v: 0.7 }); sx?.play('crumple', { v: 0.5, dur: 0.8 }); for (let i = 0; i < 4; i++) setTimeout(() => sx?.play('bone', { f: 900 + Math.random() * 900, v: 0.25 }), 380 + i * 110); }
    const el = -((performance.now() - ticks[k]) / 1000);
    let shards = ''; for (let i = 0; i < 16; i++) { const an = i / 16 * 2 * Math.PI + (i % 3) * 0.2, d = 30 + (i * 13) % 30, sz = 13 + (i * 7) % 14, pts = [[0, 0], [1, 0.15 + (i % 4) * 0.1], [0.75, 1], [0.1, 0.8]].map(([u, v]) => `${(u * 100).toFixed(0)}% ${(v * 100).toFixed(0)}%`).join(','); shards += `<i class="shard" style="--dx:${(Math.cos(an) * d).toFixed(0)}px;--dy:${(Math.sin(an) * d * 0.7 + 18).toFixed(0)}px;--up:${(-10 - (i * 5) % 18)}px;--r:${(i % 2 ? 1 : -1) * (180 + i * 37)}deg;--w:${sz}px;--h:${(sz * 0.8).toFixed(0)}px;clip-path:polygon(${pts})"></i>`; }
    // the blast: jagged layers of cut paper (dark red, orange, yellow, a white heart), spikes of uneven length, a shock
    // ring, then a cloud of grey paper puffs that swells and lingers
    const jag = (R0, R1, n, seed) => { let d = ''; for (let i = 0; i < n * 2; i++) { const h = Math.sin((i + 1) * 12.9898 * seed) * 43758.5453, rr = i % 2 ? R0 * (0.85 + (h - Math.floor(h)) * 0.3) : R1 * (0.6 + (h - Math.floor(h)) * 0.55), an = i / (n * 2) * 2 * Math.PI + (h - Math.floor(h)) * 0.12; d += (i ? 'L' : 'M') + (Math.cos(an) * rr).toFixed(1) + ' ' + (Math.sin(an) * rr).toFixed(1); } return d + 'Z'; };
    let puffs = ''; for (let i = 0; i < 9; i++) { const an = i / 9 * 2 * Math.PI, r = 9 + (i * 5) % 6; puffs += `<g class="puff" style="--d:${(i * 0.04).toFixed(2)}s"><circle cx="${(Math.cos(an) * 11).toFixed(1)}" cy="${(Math.sin(an) * 9 - 4).toFixed(1)}" r="${r}"/><path d="M${(Math.cos(an) * 11 - r * 0.3).toFixed(1)} ${(Math.sin(an) * 9 - 4).toFixed(1)}a${(r * 0.3).toFixed(1)} ${(r * 0.3).toFixed(1)} 0 1 1 ${(r * 0.5).toFixed(1)} ${(r * 0.25).toFixed(1)}"/></g>`; }
    const blast = `<svg class="blast" viewBox="-40 -40 80 80" aria-hidden="true"><circle class="ring" r="20"/><g class="smokecloud">${puffs}</g><g class="fireball"><path class="b1" d="${jag(17, 36, 13, 1.7)}"/><path class="b2" d="${jag(13, 27, 11, 2.3)}"/><path class="b3" d="${jag(9, 18, 9, 3.1)}"/><path class="b4" d="${jag(4.5, 9, 7, 4.7)}"/></g></svg>`;
    let dust = ''; for (let i = 0; i < 5; i++) dust += `<i class="dust" style="--dx:${(i - 2) * 14}px;--dd:${(i * 0.07).toFixed(2)}s"></i>`;
    return `<span class="sunstone boom" role="timer" aria-label="${esc(label)} : temps écoulé" style="--sz:${size}px;--e:${el.toFixed(2)}s">${blast}${shards}${dust}<b>0:00</b></span>`;
  }
  function fuse(frac, secs, label, key, size = 78) {
    const f = Math.max(0, Math.min(1, frac)), s = Math.max(0, Math.ceil(secs)), txt = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    const tick = ticks[key] !== s; ticks[key] = s;
    if (s <= 0 && frac <= 0) return boom(key, size, label);
    if (s > 0) delete ticks[key + ':boom'];
    const R = 34, C = 2 * Math.PI * R, used = (1 - f) * C, rem = f * C, a = (1 - f) * 2 * Math.PI - Math.PI / 2, ex = 40 + Math.cos(a) * R, ey = 40 + Math.sin(a) * R, id = 'pw-' + String(key).replace(/\W/g, '');
    let notches = ''; for (let i = 0; i < 12; i++) { const t = i / 12 * 2 * Math.PI; notches += `<path d="M${(40 + Math.cos(t) * 22).toFixed(1)} ${(40 + Math.sin(t) * 22).toFixed(1)}L${(40 + Math.cos(t) * 26).toFixed(1)} ${(40 + Math.sin(t) * 26).toFixed(1)}"/>`; }
    const start = -90 + (1 - f) * 360, glowLen = Math.min(used, 22);
    // the flame, cut in paper like the village's fires: red outside, orange, a pale heart, each tongue a scrap with its
    // cut edge and its thickness; three cuttings shown in turn (stop motion, 8 a second); the sparks are paper confetti
    // that tumble, the smoke paper discs with a spiral cut
    const tongue = (x, len, lean, w) => `M${x} 0C${(x - w).toFixed(2)} ${(-len * 0.35).toFixed(2)} ${(x - w * 0.45 + lean).toFixed(2)} ${(-len * 0.78).toFixed(2)} ${(x + lean).toFixed(2)} ${(-len).toFixed(2)}C${(x + w * 0.45 + lean).toFixed(2)} ${(-len * 0.78).toFixed(2)} ${(x + w).toFixed(2)} ${(-len * 0.35).toFixed(2)} ${x} 0Z`;
    const POSES = [[[0, 13, 1.2, 4.2], [-3, 7, -1.6, 2.4], [3, 8, 2, 2.6], [0, 9, -0.8, 2.8], [-1.6, 4.5, 0.6, 1.6], [0.2, 4.2, 0.4, 1.3]], [[0, 11.5, -1.4, 4], [-3.2, 8.5, -2.2, 2.3], [3.1, 6.5, 1.2, 2.5], [0, 8, 1.1, 2.7], [1.4, 4.8, -0.5, 1.6], [-0.2, 3.8, -0.4, 1.3]], [[0, 12.5, 0.2, 4.4], [-2.8, 6, -1, 2.5], [3.3, 9, 2.6, 2.3], [0, 9.5, 0, 2.6], [-0.8, 5.4, -0.8, 1.7], [0.3, 4.6, 0.6, 1.4]]];
    const flame = POSES.map((P, k) => `<g class="pose p${k}"><path class="t-red" d="${tongue(...P[0])} ${tongue(...P[1])} ${tongue(...P[2])}"/><path class="t-ora" d="${tongue(...P[3])} ${tongue(...P[4])}"/><path class="t-pale" d="${tongue(...P[5])}"/></g>`).join('');
    let sparks = ''; for (let i = 0; i < 8; i++) { const an = -Math.PI / 2 + (i - 3.5) * 0.45, d = 10 + (i * 7) % 8; sparks += `<path class="spark ${i % 2 ? 'sp-o' : 'sp-r'}" d="M0 -1.4L1.2 0.4L-1 0.8Z" style="--dx:${(Math.cos(an) * d).toFixed(1)}px;--dy:${(Math.sin(an) * d).toFixed(1)}px;--d:${(i * 0.09).toFixed(3)}s;--r:${(i % 2 ? 1 : -1) * (200 + i * 40)}deg"/>`; }
    const puff = (cls, r) => `<g class="smoke ${cls}"><circle r="${r}"/><path d="M0.3 -0.2a0.6 0.6 0 1 1 -1 0.4a1.3 1.3 0 1 1 2.3 -0.8a2 2 0 1 1 -3.4 1.2" transform="scale(${(r / 3).toFixed(2)})"/></g>`;
    return `<span class="sunstone${tick ? ' tick' : ''}${s <= 30 ? ' low' : ''}" role="timer" aria-label="${esc(label)}" style="--sz:${size}px;--t:${(-(performance.now() % 6000) / 1000).toFixed(2)}s">`
      + `<svg viewBox="0 0 80 80" aria-hidden="true">`
      + `<g class="notches">${notches}</g><circle class="groove" cx="40" cy="40" r="${R}"/>`
      + `<circle class="scorch" cx="40" cy="40" r="${R}" stroke-dasharray="${used.toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 40 40)"/>`
      + powder(f, R)
      + (f > 0 ? `<g class="fire" transform="translate(${ex.toFixed(1)} ${ey.toFixed(1)}) scale(1.35)"><circle class="halo" r="8"/>${puff('s1', 3.2)}${puff('s2', 2.5)}${sparks}<g class="paper">${flame}</g></g>` : '')
      + `</svg>`
      + `<b>${txt}</b><i class="chip"></i><i class="chip c2"></i></span>`;
  }
  const TIER = { florissant: 'Florissant', debout: 'Debout', fragile: 'Fragile', delabre: 'Délabré' };
  function hud() {
    const q = campaign.frontier(), act = campaign.act(q);
    $('act').textContent = q ? clean(act ? act.title : '') : 'Le cycle continue';
    const qtitle = q ? clean(q.title) : 'Campagne terminée', qel = $('quest');
    if (qel.dataset.text !== qtitle) { qel.dataset.text = qtitle; qel.textContent = qtitle; delete qel.dataset.cut; cutLetters(qel); }
    const id = campaign.nextAction(), kind = id && campaign.kindOf(id);
    const title = !id ? '' : kind === 'duel' ? 'Le Duel des menhirs' : kind === 'activity' ? campaign.data.activities.get(id).title : campaign.action(id).title;
    $('next').textContent = clean(title);
    const st = campaign.state.player, warn = campaign.warnings();
    $('vitals').innerHTML = [['Vie', st.life], ['Énergie', st.energy], ['Nourriture', st.food], ['Fatigue', st.fatigue]].map(([l, v]) => `<span>${l} ${meter(v, l === 'Fatigue' ? 'cold' : '')}</span>`).join('') + (warn.length ? `<b>${warn.join('  ')}</b>` : '');
    // the village's prosperity: every decision, right or wrong, every villager lost moves it
    const g = campaign.prosperity(), tr = campaign.tier(); $('prosper').innerHTML = `<span>Prospérité du village</span>${meter(g, tr)}<b class="${tr}">${TIER[tr]}</b>`;
    // the Council of the Sages comes in 45 minutes (the Unity game's own countdown, shown as it is there: it does not end the game)
    const left = Math.max(0, (campaign.data.durationSeconds || 2700) - campaign.state.wallSeconds), mins = Math.ceil(left / 60);
    const council = $('council'), secs = Math.ceil(left); if (council && council.dataset.s !== String(secs)) { council.dataset.s = String(secs); council.innerHTML = `${fuse(left / (campaign.data.durationSeconds || 2700), secs, `Le Conseil des Sages arrive dans ${mins} minutes`, 'council', 86)}<small>Conseil des Sages</small>`; }
    const done = campaign.data.quests.filter((x) => campaign.questDone(x)).length;
    $('progress').style.width = (done / campaign.data.quests.length * 100) + '%';
    root.style.setProperty('--top', Math.round($('hud').getBoundingClientRect().bottom + 40) + 'px');   // the sheet sits just under the HUD, whatever its height
  }
  // the exposure points (the accidents of the Unity game): where a studied danger stands, Dylan may look closer
  const exposureHere = () => campaign.exposures().find((x) => world.near(x.site, 3.2)) || null;
  function prompt() {
    const el = $('prompt'), id = campaign.nextAction(), site = campaign.nextSite();
    if (evacuationResume() || evacuationRound()) {
      const exercise = evacuationRound();
      el.hidden = !!exercise && exercise.phase !== 'alarm' && !rollCallAvailable();
      if (!el.hidden) el.querySelector('span').textContent = !exercise ? 'Reprendre l’exercice' : exercise.phase === 'alarm' ? 'Sonner la corne' : 'Faire l’appel';
      return;
    }
    if (surveyWalk() || surveyResume()) {
      const nearby = surveyWalk() ? nearbyObservation() : null;
      el.hidden = surveyWalk() && !nearby;
      if (!el.hidden) el.querySelector('span').textContent = nearby ? 'Examiner : ' + nearby.card.question : 'Reprendre la tournée d’Ouways';
      return;
    }
    if (!mode && !campaign.state.working && !campaign.state.accident && (!id || !site || !world.near(site))) { const x = exposureHere(); if (x) { el.hidden = false; el.querySelector('span').textContent = clean(x.title); return; } }
    if (mode || !id || !site || campaign.state.working || !world.near(site)) { el.hidden = true; return; }
    const kind = campaign.kindOf(id);
    el.hidden = false;
    el.querySelector('span').textContent = clean(kind === 'duel' ? 'Défier Aurélien au Grand Menhir' : kind === 'activity' ? campaign.data.activities.get(id).title : campaign.action(id).title);
  }
  function act() {
    if (document.body.classList.contains('cine-on') || campaign.state.accident?.played) return;
    if (evacuationResume()) {
      if (campaign.current?.id === EVACUATION || campaign.begin(EVACUATION)) open('activity');
      return;
    }
    const exercise = evacuationRound();
    if (exercise) {
      if (exercise.phase === 'alarm') soundAlarm();
      else if (rollCallAvailable()) rollCall();
      return;
    }
    if (surveyWalk()) {
      const match = nearbyObservation();
      if (match) inspectObservation(match);
      return;
    }
    if (surveyResume()) {
      if (campaign.current?.id === FIELD_SURVEY || campaign.begin(FIELD_SURVEY)) open('activity');
      return;
    }
    const id = campaign.nextAction(), site = campaign.nextSite();
    if (!mode && !campaign.state.accident && (!id || !site || !world.near(site))) { const x = exposureHere(); if (x) { campaign.examine(x.id); return; } }
    if (mode || !id || !world.near(site)) return;
    const kind = campaign.kindOf(id);
    if (kind === 'duel') { campaign.duel.start(); open('duel'); }
    else if (kind === 'activity') { if (campaign.current?.id === id || campaign.begin(id)) open('activity'); }   // an activity left open (another screen looked at meanwhile) is picked up again
    else campaign.startAction(id);
  }

  // ---- the activity card -----------------------------------------------------------------------------------------------
  // a spoken line on a slab of stone: the speaker's bone tag, the words painted in ochre as they are said (talk.js);
  // kept across re-renders (the panel is redrawn often) so the line is not restarted
  const speeches = new Map();
  const speech = (key, who, text) => {
    let sp = speeches.get(key);
    if (!sp) {
      sp = document.createElement('div'); sp.className = 'speech';
      sp.innerHTML = `<span class="who">${esc(who)}</span><p class="line"></p>`;
      speeches.clear(); speeches.set(key, sp);
      const run = world.talk?.say(sp.querySelector('.line'), clean(text), { voice: voiceOf(who, campaign.data.characters) });
      if (run && !run.instant) { sp.classList.add('busy'); run.cb = () => { sp.classList.remove('busy'); body.querySelectorAll('.wait').forEach((b) => b.classList.remove('wait')); }; }
      else sp.querySelector('.line').textContent = clean(text);
    }
    return sp;
  };
  const btn = (label, onclick, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + cls; b.innerHTML = label; b.onclick = onclick; return b; };
  function header(a) {
    const actor = campaign.character(a.actor);
    return `<p class="kicker">ISO 45001 ${esc(a.clause)}, ${esc(MODE_LABEL[a.mode] || a.mode)}${actor ? ' avec ' + esc(actor.name) : ''}</p><h2>${esc(a.title)}</h2>`;
  }
  function renderActivity() {
    const a = campaign.current;
    if (!a) {   // finished: the outro and what the Carnet now holds
      const [note, ...outro] = campaign.feedback.split('\n\n'), judged = /^(Bonne réponse|Mauvaise réponse|Répartition corrigée|Temps écoulé)/.test(note);   // the last decision's verdict, coloured, above the outro
      body.innerHTML = `<p class="kicker">Preuve vérifiée</p><h2>Carnet des Crânes</h2>${judged ? `<p class="fb ${/^Bonne/.test(note) ? 'good' : 'bad'}">${esc(note)}</p>` : ''}<p class="said">${esc(judged ? outro.join('\n\n') : campaign.feedback).replace(/\n/g, '<br>')}</p>`;
      body.append(btn('Continuer', close, 'go'));
      const id = campaign.state.done.at(-1);
      const lesson = { SWOT:'context', PARTIES:'voices', SCOPE:'scope', SYSTEM:'lead', OBJECTIVES:'goals', RESOURCES:'participation', SKILLS:'skills', COMMUNICATION:'message', DIFFERENCES:'change', PREPARE_FIRE:'emergency', AUDIT:'audit', REVIEW:'review', CORRECTIVE:'incident', IMPROVE:'improve' }[id?.slice(4)] || (id?.startsWith('V17_RISK_') ? 'control' : null);
      if (lesson) body.append(btn('Prolonger sur le terrain', () => world.openRelief(lesson)));
      return;
    }
    const p = campaign.progress(a.id), tl = a.duration ? Math.max(0, a.duration - p.seconds) : 0, timer = a.duration ? `<p class="timer">${fuse(tl / a.duration, tl, `Il reste ${Math.ceil(tl)} secondes`, a.id, 92)}</p>` : '';
    body.innerHTML = header(a) + timer;
    if (campaign.guideOpen()) {
      body.append(speech('in:' + a.id, campaign.character(a.actor)?.name || 'Mathieu', a.intro || 'Observe, décide, puis vérifie sur le terrain. Les acquis restent conservés si tu t’interromps.'));
      if (a.mode === 'briefing') body.insertAdjacentHTML('beforeend', `<div class="card rules"><p><b>Consigne</b></p><p>Des pierres grises tombent dans trois couloirs. Change de couloir avec <kbd>←</kbd> <kbd>→</kbd> (ou <kbd>Q</kbd> <kbd>D</kbd>) pour les esquiver.</p><p>En même temps, réponds aux ${a.cards.length} cartes du point sécurité, puis tiens jusqu’à la fin du minuteur (${a.duration} s). Une pierre reçue t’étourdit un instant et compte comme une erreur.</p><p class="small">Le minuteur et les pierres ne démarrent qu’au clic sur Commencer.</p></div>`);
      body.append(btn('Commencer', () => campaign.dismissGuide(), 'go'), btn('Plus tard', suspend)); return; }
    if (a.id === EVACUATION) return renderEvacuation(p.evacuation);
    if (a.id === FIRE_PLAN) return renderFirePlan(a, p.firePlan);
    if (a.id === CORRECTIVE) return renderInvestigation(p.investigation);
    if (a.id === IMPROVE) return renderRoute(p.cycle, true);
    if (a.id === REVIEW) return renderReview(p.review);
    if (a.id === AUDIT) return renderAudit(p.audit);
    if (a.id === PERFORMANCE_BOARD) return renderPerformance(p.performanceBoard);
    if (a.id === FIRE_DEBRIEF) return renderFireDebrief(a, p.fireDebrief);
    if (campaign.timedOut) { body.insertAdjacentHTML('beforeend', `<p class="fb bad">${ico('cross', 's')}${esc(campaign.feedback)}</p>`); body.append(btn('Reprendre l’essai', () => campaign.retryTimer(), 'go')); return; }
    if (benches[a.id] && p.card<a.cards.length) return workbench(body,campaign);
    if (a.id === CONTEXT_SORT) return renderContext(a, p.sort);
    if (a.id === CONTEXT_PARTIES) return renderParties(p.consultation);
    const fbCls = campaign.wrongLast ? ' bad' : /^Bonne réponse/.test(campaign.feedback) ? ' good' : '';   // red for a correction, green for a right answer
    const fb = campaign.feedback ? `<p class="fb${fbCls}">${esc(campaign.feedback)}</p>` : '';
    if (a.mode === 'allocation') return allocation(a, p, fb);
    if (a.mode === 'assemble') return assemble(a, p, fb);
    if (a.id === FIELD_SURVEY) return differences(a, p);
    if (p.card >= a.cards.length) {   // modes that hold after the last card
      if (a.mode === 'risk') {
        body.insertAdjacentHTML('beforeend', `<p class="said"><b>Mesure</b> : ${esc(a.measure)}<br><b>Responsable</b> : ${esc(a.responsible || '')}</p>${fb}`);
        if (!p.worked) body.append(btn('Appliquer la mesure sur le terrain', () => campaign.performWork(), 'go'));
        else if (p.workSeconds < 3) body.insertAdjacentHTML('beforeend', `<p class="timer">Mesure en place, contrôle possible dans ${Math.ceil(3 - p.workSeconds)} s</p>`);
        else body.append(btn('Vérifier l’efficacité', () => campaign.verifyWork(), 'go'));
        return;
      }
      if (a.mode === 'briefing') { body.insertAdjacentHTML('beforeend', `<p class="said">Messages transmis. Tiens le point jusqu’à la fin : esquive avec ← →.</p>${fb}`); body.append(lanes(a, p)); return; }
    }
    const card = a.cards[p.card];
    const extra = [card.object && `<b>Objet</b> : ${esc(card.object)}`, card.before && `<b>Avant</b> : ${esc(card.before)}<br><b>Après</b> : ${esc(card.after)}`].filter(Boolean).join('<br>');
    body.insertAdjacentHTML('beforeend', `<p class="count">Carte ${p.card + 1} / ${a.cards.length}</p><div class="card"><p>${esc(card.question).replace(/\n/g, '<br>')}</p>${extra ? `<p class="small">${extra}</p>` : ''}</div>`);
    const row = document.createElement('div'); row.className = 'choices ' + a.mode;
    card.choices.forEach((c, i) => row.append(btn((a.mode === 'swipe' ? ico('arrow', 's' + (i === 0 ? ' left' : '')) : '') + esc(c), () => campaign.submit(i))));
    body.append(row); body.insertAdjacentHTML('beforeend', fb);
    if (a.mode === 'briefing') body.append(lanes(a, p));
  }
  const contextPlaces = {
    atelier: ['Atelier', 'tech'], foyer: ['Foyer', 'tech'], stockage: ['Stockage', 'bag'],
    berge: ['Berge', 'map'], climat: ['Sur plusieurs saisons', 'map'],
  };
  function renderContext(a, round) {
    const cards = round.ids.map((id) => a.cards.find((card) => card.id === id));
    const remaining = cards.filter((card) => round.placements[card.id] == null);
    body.insertAdjacentHTML('beforeend', `<div class="context-intent">
      <p>Saisis une observation et dépose-la dans un panier. Tu peux aussi sélectionner la carte puis le panier.</p>
      <span>${cards.length - remaining.length} / ${cards.length} rangées</span></div>`);
    const board = document.createElement('div');
    board.className = 'context-table';
    board.innerHTML = '<div class="context-tray" role="group" aria-label="Observations à ranger"></div><div class="context-baskets" role="group" aria-label="Paniers"></div>';
    body.append(board);
    const tray = board.querySelector('.context-tray');
    const baskets = board.querySelector('.context-baskets');
    const place = (id, basket) => {
      selectedContextCard = null;
      if (!campaign.placeContextCard(id, basket)) return;
      const moved = body.querySelector(`[data-context-card="${id}"]`);
      moved?.focus({ preventScroll: true });
    };
    const select = (id) => {
      selectedContextCard = selectedContextCard === id ? null : id;
      for (const card of board.querySelectorAll('[data-context-card]')) {
        card.setAttribute('aria-pressed', String(card.dataset.contextCard === selectedContextCard));
      }
      board.classList.toggle('has-card', !!selectedContextCard);
      const putBack = body.querySelector('.context-return');
      putBack.disabled = !selectedContextCard || round.placements[selectedContextCard] == null;
      selection.textContent = selectedContextCard ? 'Carte en main. Choisis un panier ou replace-la sur la table.' : '';
    };
    function paper(card) {
      const [location, icon] = contextPlaces[card.place];
      const verified = round.checked[card.id] === 'ready';
      const correction = Number.isInteger(round.checked[card.id]);
      const label = `<small>${ico(icon, 's')}${esc(location)}</small><span>${esc(card.question)}</span>`;
      const node = document.createElement('div');
      node.className = 'context-paper' + (verified ? ' filed' : '') + (correction ? ' revise' : '');
      if (verified) {
        node.innerHTML = `<div>${label}</div><small class="context-note">Vérifiée</small>`;
        return node;
      }
      let dragged = false;
      const pick = btn(label, (event) => { if (!dragged || event.detail === 0) select(card.id); }, 'context-card');
      pick.dataset.contextCard = card.id;
      pick.setAttribute('aria-pressed', String(selectedContextCard === card.id));
      node.append(pick);
      if (correction) node.insertAdjacentHTML('beforeend', `<small class="context-note">${esc(card.explanation)}</small>`);
      let pointer = null, ghost = null;
      const clearDrag = () => {
        pointer = null;
        ghost?.remove(); ghost = null;
        board.querySelector('.drop-active')?.classList.remove('drop-active');
      };
      pick.addEventListener('pointerdown', (event) => {
        if (!event.isPrimary || event.button !== 0) return;
        dragged = false;
        pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
        pick.setPointerCapture(event.pointerId);
      });
      const dropTarget = (event) => document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-context-drop]');
      pick.addEventListener('pointermove', (event) => {
        if (pointer?.id !== event.pointerId) return;
        if (!ghost && Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) < 9) return;
        if (!ghost) {
          ghost = document.createElement('div'); ghost.className = 'context-ghost';
          ghost.textContent = card.question; ghost.setAttribute('aria-hidden', 'true');
          document.body.append(ghost);
        }
        ghost.style.transform = `translate(${event.clientX + 10}px, ${event.clientY + 10}px)`;
        board.querySelector('.drop-active')?.classList.remove('drop-active');
        dropTarget(event)?.classList.add('drop-active');
      });
      pick.addEventListener('pointerup', (event) => {
        if (pointer?.id !== event.pointerId) return;
        const target = ghost && dropTarget(event);
        dragged = !!ghost;
        clearDrag();
        if (target) place(card.id, target.dataset.contextDrop === 'tray' ? null : Number(target.dataset.contextDrop));
      });
      pick.addEventListener('lostpointercapture', clearDrag);
      return node;
    }
    tray.dataset.contextDrop = 'tray';
    tray.append(...remaining.map(paper));
    if (!remaining.length) tray.innerHTML = '<p>La table est vide. Vérifie le classement ou déplace une carte.</p>';
    for (const index of round.baskets) {
      const basket = document.createElement('section');
      basket.className = 'context-basket';
      basket.dataset.contextDrop = index;
      basket.dataset.category = index;
      const choice = btn(`<b>${BASKETS[index]}</b><small>${BASKET_CLUES[index]}</small>`, () => {
        if (selectedContextCard) place(selectedContextCard, index);
      }, 'context-target');
      basket.append(choice, ...cards.filter((card) => round.placements[card.id] === index).map(paper));
      baskets.append(basket);
    }
    board.classList.toggle('has-card', !!selectedContextCard);
    const selection = document.createElement('p');
    selection.className = 'context-selection';
    selection.setAttribute('aria-live', 'polite');
    const foot = document.createElement('div');
    foot.className = 'context-controls';
    const putBack = btn('Reposer sur la table', () => place(selectedContextCard, null), 'context-return');
    putBack.disabled = !selectedContextCard || round.placements[selectedContextCard] == null;
    const verify = btn(round.attempts ? 'Vérifier à nouveau' : 'Vérifier les paniers', () => {
      if (campaign.checkContext()) {
        (body.querySelector('.context-verdict') || body.querySelector('.go'))?.focus({ preventScroll: true });
      }
    }, 'go');
    verify.disabled = !campaign.canCheckContext();
    foot.append(verify, putBack);
    body.append(selection, foot);
    const wrong = cards.filter((card) => Number.isInteger(round.checked[card.id])).length;
    if (wrong) body.insertAdjacentHTML('beforeend', `<p class="fb bad context-verdict" tabindex="-1">${wrong === 1 ? 'Une carte est à reprendre.' : `${wrong} cartes sont à reprendre.`} Les indices sont inscrits sur les cartes. Celles vérifiées restent en place.</p>`);
  }
  function renderParties(round) {
    const { witnesses, requests } = partiesDossier(round);
    const witnessById = new Map(witnesses.map((w) => [w.id, w]));
    body.insertAdjacentHTML('beforeend', `<div class="context-intent">
      <p>Écoute les témoins. Relie chaque demande à son auteur et indique si elle relève de la prévention.</p>
      <span>${round.heard.length} / ${witnesses.length} écoutés</span></div>`);
    const board = document.createElement('div');
    board.className = 'parties-table';
    board.innerHTML = '<div class="parties-witnesses" role="group" aria-label="Témoins"></div><div class="parties-requests" role="group" aria-label="Demandes"></div><svg class="parties-threads" aria-hidden="true"></svg>';
    body.append(board);
    const people = board.querySelector('.parties-witnesses'), list = board.querySelector('.parties-requests');
    const focusBack = (selector) => body.querySelector(selector)?.focus({ preventScroll: true });
    const link = (requestId, witnessId) => {
      selectedRequest = null;
      if (campaign.recordPartyRequest(requestId, { witness: witnessId })) {
        focusBack(`[data-request-pick="${requestId}"]`);
      }
    };
    for (const w of witnesses) {
      const heard = round.heard.includes(w.id);
      const tile = document.createElement('section');
      tile.className = 'parties-witness';
      tile.dataset.witness = w.id;
      tile.style.setProperty('--thread', w.color);
      const openWitness = speakingWitness === w.id, key = 'party:' + w.id + ':' + w.speech;
      const listen = btn(`${ico(w.icon)}<span><b>${esc(w.name)}</b><small>${esc(w.role)}</small></span><small>${openWitness ? 'Replier' : heard ? 'Réécouter' : 'Écouter'}</small>`, () => {
        speakingWitness = openWitness ? null : w.id;
        if (speakingWitness) speeches.delete(key);
        if (!campaign.hearParty(w.id)) render();
        focusBack(`[data-witness="${w.id}"] .parties-listen`);
      }, 'parties-listen');
      listen.setAttribute('aria-expanded', String(openWitness));
      tile.append(listen);
      if (openWitness) tile.append(speech(key, w.name, w.speech));
      if (selectedRequest && heard) {
        const join = btn('Relier à ' + esc(w.name), () => link(selectedRequest, w.id), 'parties-link');
        tile.append(join);
      }
      people.append(tile);
    }
    for (const request of requests) {
      const { id } = request, decision = round.decisions[id], verdict = round.checked[id];
      const verified = verdict === 'ready', linked = witnessById.get(decision?.witness);
      const tile = document.createElement('section');
      tile.className = 'parties-request' + (verified ? ' filed' : verdict ? ' revise' : '');
      tile.dataset.request = id;
      if (linked) tile.style.setProperty('--thread', linked.color);
      const wrongWitness = verdict && verdict !== 'ready' && !verdict.witnessRight, wrongSort = verdict && verdict !== 'ready' && !verdict.relevantRight;
      const label = `<span>${esc(request.label)}</span>${linked ? `<small class="parties-stamp${wrongWitness ? ' wrong' : ''}">${ico(linked.icon, 's')}${esc(linked.name)}</small>` : ''}`;
      if (verified) {
        tile.innerHTML = `<div class="parties-verified">${label}<small>${ico('check', 's')}${decision.relevant ? 'Retenue pour la SST' : 'Autre demande'}</small></div>`;
      } else {
        const pick = btn(label, (event) => {
          selectedRequest = selectedRequest === id ? null : id;
          render();
          if (selectedRequest && event.detail === 0) {
            const mobile = matchMedia('(max-width: 640px)').matches;
            const target = body.querySelector(mobile ? `[data-request="${id}"] .parties-mobile-links .btn` : '.parties-link');
            if (target) { target.focus(); return; }
          }
          focusBack(`[data-request-pick="${id}"]`);
        }, 'parties-pick');
        pick.dataset.requestPick = id;
        pick.setAttribute('aria-pressed', String(selectedRequest === id));
        pick.setAttribute('aria-label', 'Choisir la demande. ' + request.label + (linked ? ' Reliée à ' + linked.name + '.' : ''));
        tile.append(pick);
        if (selectedRequest === id) {
          const mobile = document.createElement('div');
          mobile.className = 'parties-mobile-links';
          const heard = witnesses.filter((w) => round.heard.includes(w.id));
          mobile.append(...heard.map((w) => btn('Relier à ' + esc(w.name), () => link(id, w.id))));
          tile.append(mobile);
        }
        // one question, two answers: the chosen one is stamped (check) and tinted, the other stays plain paper
        const choices = document.createElement('div');
        choices.className = 'parties-decisions' + (wrongSort ? ' wrong' : '');
        choices.setAttribute('role', 'group');
        choices.setAttribute('aria-label', 'Sur la tablette de prévention ?');
        choices.insertAdjacentHTML('beforeend', '<small class="parties-ask">Sur la tablette ?</small>');
        for (const relevant of [true, false]) {
          const chosen = decision?.relevant === relevant;
          const pickDecision = btn(`${chosen ? ico('check', 's') : ''}${relevant ? 'Oui, besoin SST' : 'Non, autre demande'}`, () => {
            if (campaign.recordPartyRequest(id, { relevant })) focusBack(`[data-request="${id}"] [data-relevant="${relevant}"]`);
          }, relevant ? 'yes' : 'no');
          pickDecision.dataset.relevant = relevant;
          pickDecision.setAttribute('aria-pressed', String(chosen));
          choices.append(pickDecision);
        }
        tile.append(choices);
        if (wrongWitness || wrongSort) {
          const hint = document.createElement('div');
          hint.className = 'parties-hint';
          hint.innerHTML = `<b>${ico('cross', 's')}À reprendre</b>`
            + (wrongWitness ? `<p><b>Témoin :</b> ce n’est pas ${esc(linked?.name || 'ce témoin')} qui a décrit cette situation. Réécoute les témoins.</p>` : '')
            + (wrongSort ? `<p><b>Tablette :</b> ${esc(request.explanation)}</p>` : '');
          tile.append(hint);
        }
      }
      list.append(tile);
    }
    const foot = document.createElement('div');
    foot.className = 'context-controls';
    const verify = btn(round.attempts ? 'Vérifier à nouveau' : 'Vérifier la tablette', () => {
      if (campaign.checkParties()) (body.querySelector('.context-verdict') || body.querySelector('.go'))?.focus({ preventScroll: true });
    }, 'go');
    verify.disabled = !campaign.canCheckParties();
    foot.append(verify);
    body.append(foot);
    if (selectedRequest) body.insertAdjacentHTML('beforeend', '<p class="parties-selection" role="status">Demande sélectionnée. Relie-la à un témoin déjà écouté.</p>');
    if (round.attempts) body.insertAdjacentHTML('beforeend', '<p class="fb bad context-verdict" tabindex="-1">Des demandes sont à reprendre. Les indices figurent sous les cartes concernées.</p>');

    const threads = board.querySelector('.parties-threads');
    redrawThreads = () => {
      if (!board.isConnected || !threads.getClientRects().length) return;
      const frame = board.getBoundingClientRect();
      threads.setAttribute('viewBox', `0 0 ${frame.width} ${frame.height}`);
      threads.replaceChildren();
      const anchors = new Map(witnesses.map((w) => [w.id, board.querySelector(`[data-witness="${w.id}"] .parties-listen`).getBoundingClientRect()]));
      for (const request of requests) {
        const w = witnessById.get(round.decisions[request.id]?.witness);
        if (!w) continue;
        const from = anchors.get(w.id);
        const to = board.querySelector(`[data-request="${request.id}"]`).getBoundingClientRect();
        const x1 = from.right - frame.left, y1 = from.top + from.height / 2 - frame.top;
        const x2 = to.left - frame.left, y2 = to.top + Math.min(to.height / 2, 26) - frame.top, mid = (x1 + x2) / 2;
        const thread = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        thread.setAttribute('d', `M${x1} ${y1} C${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`);
        thread.style.stroke = w.color;
        if (round.checked[request.id] === 'ready') thread.classList.add('filed');
        threads.append(thread);
      }
    };
  }
  function allocation(a, p, fb) {
    const names = a.cards[0].choices, left = a.budget - p.allocation.reduce((s, x) => s + x, 0);
    body.insertAdjacentHTML('beforeend', `<div class="card"><p>${esc(a.cards[0].question)}</p></div><p class="count">Moyens restants : ${left} / ${a.budget}</p>`);
    const row = document.createElement('div'); row.className = 'chests';
    names.forEach((n, i) => { const d = document.createElement('div'); d.className = 'chest'; d.innerHTML = `<b>${esc(n)}</b><span>${p.allocation[i]}</span>`; d.append(btn('−', () => campaign.allocate(i, -1)), btn('+', () => campaign.allocate(i, 1))); row.append(d); });
    body.append(row); body.insertAdjacentHTML('beforeend', fb); body.append(btn('Valider la répartition', () => campaign.confirmAllocation(), 'go'));
  }
  function assemble(a, p, fb) {
    const row = document.createElement('div'); row.className = 'tablets';
    a.cards.forEach((c, i) => { const done = p.answers.includes(c.id); const b = btn(`${done ? ico('check', 's') : ''}${esc(c.question)}`, () => campaign.selectTablet(i), done ? 'done' : i === p.card ? 'sel' : ''); b.disabled = done; row.append(b); });
    body.insertAdjacentHTML('beforeend', `<p class="count">Tablettes reliées : ${p.answers.length} / ${a.cards.length}</p>`); body.append(row);
    const card = a.cards[p.card];
    if (card && !p.answers.includes(card.id)) { const ch = document.createElement('div'); ch.className = 'choices'; card.choices.forEach((c, i) => ch.append(btn(esc(c), () => campaign.submit(i)))); body.insertAdjacentHTML('beforeend', `<p class="small">Fonction de la tablette choisie :</p>`); body.append(ch); }
    body.insertAdjacentHTML('beforeend', fb);
    if (p.answers.length >= a.cards.length) body.append(btn('Vérifier l’ensemble du système', () => campaign.confirmAssembly(), 'go'));
  }
  const surveyLayer = document.createElement('div'), observationPins = new Map();
  surveyLayer.className = 'survey-pins';
  document.body.append(surveyLayer);
  const markerProjection = world.H.THREE && new world.H.THREE.Vector3();
  let surveyCache = { cards: null, done: -1, points: [] };
  function surveyObservations() {
    const cards = campaign.current.cards, answers = campaign.progress(FIELD_SURVEY).answers;
    if (surveyCache.cards === cards && surveyCache.done === answers.length) return surveyCache.points;
    const points = cards.flatMap((card, index) => {
      const point = surveyPoint(card.id, world.SITES);
      return point && !answers.includes(card.id) ? [{ card, index, ...point }] : [];
    });
    surveyCache = { cards, done: answers.length, points };
    return points;
  }
  function nearbyObservation() {
    const hero = world.H.hero.group.position;
    let nearest = null, range = INSPECT_RANGE;
    for (const point of surveyObservations()) {
      const distance = Math.hypot(hero.x - point.x, hero.z - point.z);
      if (distance <= range) { nearest = point; range = distance; }
    }
    return nearest;
  }
  function inspectObservation(point) {
    const hero = world.H.hero.group.position;
    if (!surveyWalk() || Math.hypot(hero.x - point.x, hero.z - point.z) > INSPECT_RANGE) return;
    if (campaign.observe(point.index)) body.querySelector('.survey-subject')?.focus({ preventScroll: true });
  }
  function surveyMarkers() {
    surveyLayer.hidden = !surveyWalk() || !markerProjection || document.body.classList.contains('cine-on');
    if (surveyLayer.hidden) return;
    const hero = world.H.hero.group.position;
    const visible = new Set();
    const width = innerWidth, height = innerHeight;
    const panelBox = root.getBoundingClientRect();
    for (const point of surveyObservations()) {
      const distance = Math.hypot(hero.x - point.x, hero.z - point.z);
      if (distance > REVEAL_RANGE) continue;
      const v = markerProjection.set(point.x, 2.8, point.z).project(world.H.camera);
      if (Math.abs(v.x) > .94 || Math.abs(v.y) > .9 || Math.abs(v.z) > 1) continue;
      let pin = observationPins.get(point.card.id);
      if (!pin) {
        pin = btn(ico('codex', 's'), () => inspectObservation(point), 'survey-pin');
        pin.setAttribute('aria-label', 'Examiner : ' + point.card.question);
        pin.dataset.observation = point.card.id;
        pin.title = point.card.question;
        surveyLayer.append(pin);
        observationPins.set(point.card.id, pin);
      }
      visible.add(pin);
      pin.hidden = false;
      pin.disabled = distance > INSPECT_RANGE;
      const x = (v.x + 1) * width / 2, anchorY = (1 - v.y) * height / 2;
      const covered = x + 24 > panelBox.left && x - 24 < panelBox.right && anchorY + 24 > panelBox.top;
      const y = covered ? Math.min(anchorY, panelBox.top - 27) : anchorY;
      pin.style.setProperty('--pin-lead', Math.max(0, anchorY - y - 22) + 'px');
      pin.style.transform = `translate(${x}px,${y}px) translate(-50%, -50%)`;
    }
    for (const pin of observationPins.values()) if (!visible.has(pin) && !pin.hidden) pin.hidden = true;
  }
  function differences(a, p) {
    const st = campaign.differencesStatus();
    const status = `${st.found}/${st.real} changements inscrits, minimum ${st.minimum} · ${st.critical ? 'Points critiques couverts' : 'Points critiques à compléter'} · ${st.concepts ? '5 notions couvertes' : 'Notions à compléter'}`;
    body.insertAdjacentHTML('beforeend', `<p class="survey-progress">${esc(status)}</p>`);
    if (p.observed) {
      const c = a.cards[p.card], after = p.surveyVersion === 'after';
      const observations = p.surveyViews[c.id];
      body.insertAdjacentHTML('beforeend', `<h3 class="survey-subject" tabindex="-1">${esc(c.question)}</h3>`);
      const compare = document.createElement('div');
      compare.className = 'survey-compare';
      compare.setAttribute('role','group');
      compare.setAttribute('aria-label','Comparer les deux états');
      for (const [version, name, bit] of [['before', 'Peinture d’Ouways', 1], ['after', 'Village actuel', 2]]) {
        const tab = btn((observations & bit ? ico('check', 's') : '') + esc(name), () => {
          if (campaign.showDifferenceVersion(version)) body.querySelector(`[data-version="${version}"]`)?.focus();
        });
        tab.dataset.version = version;
        tab.setAttribute('aria-pressed', String(p.surveyVersion === version));
        compare.append(tab);
      }
      body.append(compare);
      body.insertAdjacentHTML('beforeend', `<div class="survey-picture ${after ? 'after' : 'before'}" role="status">${ico(after ? 'map' : 'codex')}<p>${esc(after ? c.after : c.before)}</p></div>`);
      if (observations === 3) {
        const choices = document.createElement('div');
        choices.className = 'survey-choices';
        c.choices.forEach((choice, i) => choices.append(btn(esc(choice), () => campaign.submit(i), i === c.choices.indexOf('Inscrire au registre') ? 'go' : '')));
        body.append(choices);
      } else body.insertAdjacentHTML('beforeend', '<p class="small">Compare les deux états avant de décider.</p>');
      body.append(btn('Retour sur le terrain', () => campaign.leaveDifference(), 'quiet'));
    } else {
      const route = document.createElement('div');
      route.className = 'survey-route';
      const destinations = [...new Set(surveyObservations().map((point) => point.site))];
      // the sectors as the game's buttons (a native menu cannot be printed on paper): the one the ribbon leads to is
      // pressed in ochre; pressing it again lets the ribbon go
      const sectors = document.createElement('div');
      sectors.className = 'survey-sectors';
      sectors.setAttribute('role', 'group');
      sectors.setAttribute('aria-label', 'Itinéraire de la tournée');
      sectors.insertAdjacentHTML('beforeend', '<small>Guider vers :</small>');
      for (const site of destinations) {
        const sector = btn(esc(world.SITES[site].label), () => {
          world.guide = world.guide === site ? null : site;
          for (const el of sectors.querySelectorAll('[data-site]')) el.setAttribute('aria-pressed', String(el.dataset.site === world.guide));
        });
        sector.dataset.site = site;
        sector.setAttribute('aria-pressed', String(world.guide === site));
        sectors.append(sector);
      }
      route.append(sectors);
      const ready = campaign.differencesReady();
      const deliver = btn('Présenter le registre', () => {
        if (world.near(a.site, INSPECT_RANGE)) { world.guide = null; campaign.validateDifferences(); return; }
        world.guide = a.site;
        const message = body.querySelector('.survey-feedback');
        message.textContent = 'Suis le ruban jusqu’à Ouways pour présenter le registre.';
      }, ready ? 'go' : '');
      deliver.disabled = !ready;
      route.append(deliver);
      body.append(route);
      body.insertAdjacentHTML('beforeend', '<p class="small">Approche des repères. Appuie sur E ou touche un repère pour l’examiner.</p>');
    }
    const feedback = document.createElement('p');
    feedback.className = 'survey-feedback' + (campaign.wrongLast ? ' bad' : '');
    feedback.setAttribute('role','status');
    feedback.textContent = campaign.feedback === a.intro ? '' : campaign.feedback;
    body.append(feedback);
  }
  function renderFirePlan(activity, plan) {
    const cards = new Map(activity.cards.map((card) => [card.id, card]));
    const count = Object.keys(plan.positions).length;
    const placing = plan.phase === 'place';
    const instruction = placing
      ? selectedSupply ? 'En main : ' + cards.get(selectedSupply).question : 'Prends une carte, puis dépose-la sur un poste du plan.'
      : plan.phase === 'test' ? 'Déclenche l’essai depuis la vigie.' : 'Confirme la réception au point de rassemblement.';
    body.insertAdjacentHTML('beforeend', `<div class="context-intent"><p>${esc(instruction)}</p><span>${count} / ${plan.ids.length} placés</span></div>`);
    const board = document.createElement('div');
    board.className = 'fire-plan-table';
    board.innerHTML = '<div class="fire-plan-map" role="group" aria-label="Plan du village"></div><div class="fire-plan-cards" role="group" aria-label="Matériel et consignes"></div>';
    body.append(board);
    const map = board.querySelector('.fire-plan-map'), tray = board.querySelector('.fire-plan-cards');
    const { x0, x1, z0, z1 } = FIRE_PLAN_BOUNDS, width = x1 - x0, height = z1 - z0;
    const village = world.navMap;
    const print = village?.image ? `<image href="${village.image}" x="${village.bounds.x0}" y="${village.bounds.z0}" width="${village.bounds.x1 - village.bounds.x0}" height="${village.bounds.z1 - village.bounds.z0}"/>` : '';
    const from = FIRE_STATIONS.alarm, to = FIRE_STATIONS.assembly;
    map.innerHTML = `<svg viewBox="${x0} ${z0} ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">
      <path class="plan-path" d="M-14 -3Q0 -7 0 7.5L12 10M-8 4L0 7.5"/>
      ${print}
      ${!placing ? `<path class="plan-relay ${plan.phase === 'receive' ? 'transmitting' : ''}" d="M${from.x} ${from.z}Q0 3 ${to.x} ${to.z}"/>` : ''}
    </svg>`;
    map.style.aspectRatio = width + ' / ' + height;
    const focusCard = (id) => body.querySelector(`[data-fire-supply="${id}"]`)?.focus({ preventScroll: true });
    const setPosition = (id, station) => {
      if (!id) return;
      selectedSupply = null;
      if (campaign.placeFireSupply(id, station)) focusCard(id);
    };
    for (const [id, station] of Object.entries(FIRE_STATIONS)) {
      const expected = plan.phase === 'test' ? 'alarm' : plan.phase === 'receive' ? 'assembly' : null;
      const amount = plan.ids.filter((key) => plan.positions[key] === id).length;
      const label = `${ico(station.icon, 's')}<b>${esc(station.short)}</b>${amount ? `<small>${amount}</small>` : ''}`;
      const target = btn(label, () => {
        if (placing) { setPosition(selectedSupply, id); return; }
        if (expected !== id) return;
        if (campaign.testFireSignal(id) && id === 'alarm') {
          world.H.sfx?.play('horn', { f: 92, dur: 0.8 });
          body.querySelector('[data-fire-station="assembly"]')?.focus({ preventScroll: true });
        }
      }, 'fire-plan-station' + (id === expected ? ' relay-target' : ''));
      const action = id === expected ? (id === 'alarm' ? 'Lancer le signal d’essai. ' : 'Confirmer la réception. ') : '';
      target.setAttribute('aria-label', action + station.label + (amount ? ' · ' + amount + ' éléments' : ''));
      target.dataset.fireStation = id;
      target.style.left = 100 * (station.x - x0) / width + '%';
      target.style.top = 100 * (station.z - z0) / height + '%';
      target.disabled = !placing && id !== expected;
      if (placing) {
        target.addEventListener('dragover', (event) => {
          if (!event.dataTransfer.types.includes('text/fire-supply')) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = 'move';
        });
        target.addEventListener('drop', (event) => {
          event.preventDefault();
          setPosition(event.dataTransfer.getData('text/fire-supply'), id);
        });
      }
      map.append(target);
    }
    for (const id of plan.ids) {
      const card = cards.get(id), supply = FIRE_SUPPLIES[id], spot = FIRE_STATIONS[plan.positions[id]], checked = plan.checked[id];
      const label = esc(card.question), verified = checked === 'ready';
      const node = document.createElement('div');
      node.className = 'fire-plan-card' + (verified ? ' filed' : checked ? ' revise' : '');
      const contents = `${ico(supply.icon, 's')}<span>${label}${spot ? `<small>${esc(spot.label)}</small>` : ''}</span>${verified ? ico('check', 's') : ''}`;
      if (verified) node.innerHTML = `<div class="filed-supply">${contents}</div>`;
      else {
        const cardButton = btn(contents, (event) => {
          selectedSupply = selectedSupply === id ? null : id;
          render();
          if (selectedSupply && (event.detail === 0 || matchMedia('(max-width: 640px)').matches)) {
            const target = body.querySelector('.fire-plan-station');
            if (event.detail === 0) target?.focus({ preventScroll: false });
            else target?.closest('.fire-plan-map').scrollIntoView({ block: 'nearest' });
          } else focusCard(id);
        }, 'fire-plan-pick');
        cardButton.dataset.fireSupply = id;
        cardButton.draggable = true;
        cardButton.setAttribute('aria-pressed', String(selectedSupply === id));
        cardButton.addEventListener('dragstart', (event) => {
          event.dataTransfer.setData('text/fire-supply', id);
          event.dataTransfer.effectAllowed = 'move';
        });
        node.append(cardButton);
        if (checked) node.insertAdjacentHTML('beforeend', `<p class="fire-plan-hint">${esc(supply.hint)}</p>`);
      }
      tray.append(node);
    }
    if (placing) {
      const controls = document.createElement('div');
      controls.className = 'context-controls';
      const verify = btn('Vérifier le plan', () => {
        selectedSupply = null;
        if (!campaign.checkFirePlan()) return;
        (body.querySelector('.relay-target') || body.querySelector('.fire-plan-feedback'))?.focus({ preventScroll: false });
      }, 'go');
      verify.disabled = !campaign.canCheckFirePlan();
      const undo = btn('Remettre sur la table', () => setPosition(selectedSupply, null), 'quiet');
      undo.disabled = !selectedSupply || !plan.positions[selectedSupply];
      controls.append(verify, undo);
      body.append(controls);
    }
    const feedback = document.createElement('p');
    feedback.className = 'fire-plan-feedback' + (campaign.wrongLast && placing ? ' bad' : '');
    feedback.tabIndex = -1;
    feedback.setAttribute('role','status');
    feedback.textContent = campaign.feedback === activity.intro ? '' : campaign.feedback;
    body.append(feedback);
  }
  function renderInvestigation(board) {
    if (!board.secured) {
      body.insertAdjacentHTML('beforeend', `<p class="review-intro">Simulation · ${esc(board.priority)}</p>
        <div class="card">Un porteur a failli heurter un piéton. Les flèches ont été déplacées pendant les travaux.</div>`);
      body.append(btn('Arrêter le transport et prendre en charge les personnes', () => campaign.secureTransport(), 'go'));
      return;
    }
    if (board.inspected.length < Object.keys(OBSERVATIONS).length) {
      body.insertAdjacentHTML('beforeend', '<p class="review-intro">Transport suspendu et mauvais fléchage neutralisé. Enquête avec les équipes.</p>');
      for (const [id, [label, finding]] of Object.entries(OBSERVATIONS)) {
        const inspect = btn(esc(label), () => campaign.inspectTransport(id), 'inspect-stop');
        inspect.dataset.inspect = id;
        inspect.disabled = board.inspected.includes(id);
        body.append(inspect);
        if (inspect.disabled) body.insertAdjacentHTML('beforeend', `<p class="review-intro">${esc(finding)}</p>`);
      }
      return;
    }
    renderRoute(board, false);
  }

  function renderRoute(board, improving) {
    const table = document.createElement('div'), grid = document.createElement('div'), aside = document.createElement('section');
    table.className = 'route-table';
    grid.className = 'route-grid';
    const result = board.result, paths = result?.paths || [];
    const lit = improving ? coveredCells(board) : paths.flat();
    const last = result?.error ? paths.at(-1).at(-1) : null;
    for (const cell of CELLS) {
      const row = Math.floor(cell / COLUMNS) + 1, column = cell % COLUMNS + 1;
      const square = btn('', () => {
        const changed = improving ? campaign.toggleMarker(cell) : campaign.rotateSign(cell);
        if (!changed) return;
        const next = body.querySelector('[data-tile="' + cell + '"]');
        next?.focus({ preventScroll: true });
        if (!still() && !improving) {
          next?.querySelector('.ico')?.animate([{ rotate: '-90deg' }, { rotate: '0deg' }], { duration: 160, easing: 'ease-out' });
        }
      }, 'route-square');
      square.dataset.tile = cell;
      let name;
      if (improving) {
        const active = board.route.includes(cell), placed = board.markers.includes(cell);
        square.disabled = !active || board.tested || (!placed && board.markers.length === board.budget);
        square.classList.toggle('outside', !active);
        square.classList.toggle('marked', placed);
        square.setAttribute('aria-pressed', String(placed));
        name = !active ? 'Hors trajet' : placed ? 'Balise' : lit.includes(cell) ? 'Couvert' : 'À couvrir';
        square.innerHTML = active ? `<svg class="ico" aria-hidden="true"><use href="#i-${placed ? 'beacon' : lit.includes(cell) ? 'lit' : 'unlit'}"/></svg>` : '';   // cut-paper pieces, never text glyphs
      } else if (cell === board.goal || board.blocked.includes(cell)) {
        const goal = cell === board.goal;
        square.disabled = true;
        square.classList.add(goal ? 'depot' : 'pedestrian');
        name = goal ? 'Dépôt' : 'Piétons';
        square.textContent = name;
      } else {
        const start = board.starts.indexOf(cell);
        const label = start < 0 ? '' : 'Atelier ' + (start + 1);
        square.disabled = board.tested;
        square.classList.toggle('origin', start >= 0);
        name = label + ' vers ' + DIRECTIONS[board.arrows[cell]];
        square.innerHTML = `<svg class="ico" aria-hidden="true" style="transform:rotate(${90 * board.arrows[cell]}deg)"><use href="#i-arrow"/></svg>${label ? '<small>' + label + '</small>' : ''}`;
      }
      square.setAttribute('aria-label', 'Ligne ' + row + ', colonne ' + column + ' · ' + name);
      square.classList.toggle('lit', lit.includes(cell));
      square.classList.toggle('blocked', cell === last);
      grid.append(square);
    }
    const note = document.createElement('p');
    note.setAttribute('role', 'status');
    note.className = 'route-status';
    if (improving) {
      aside.innerHTML = `<h3>${esc(board.lead)} et les porteurs</h3><p>${board.linked ? 'Reprends les trajets corrigés.' : 'Parcours de démonstration.'} Pose ou retire une balise. Dans ce jeu, elle couvre sa case et ses voisines directes, hors diagonales.</p>
        <b>Balises · ${board.markers.length} / ${board.budget}</b><p>Couverture prévue · ${lit.length} / ${board.route.length}</p>`;
      note.textContent = board.tested ? 'Toutes les cases sont couvertes. La relève suivra les signalements à chaque tournée.'
        : board.measured ? 'Des cases restent vides. Déplace une balise pour refaire l’essai.'
        : board.trials.length ? 'Dernier essai · ' + board.trials.at(-1) + ' cases couvertes.' : 'Départ · aucune case couverte.';
    } else {
      aside.innerHTML = '<h3>Deux ateliers, un dépôt</h3><p>Les équipes ont déplacé les flèches sans contrôler le trajet complet. Tourne les flèches pour relier chaque atelier au dépôt en évitant les piétons.</p>';
      note.textContent = board.tested ? 'Deux trajets sur deux validés sur le plan. Les porteurs les contrôleront après chaque changement.'
        : result?.error ? 'Atelier ' + paths.length + ' · ' + result.error + ' Revois la flèche rouge.' : 'Chaque pression tourne la flèche d’un quart de tour.';
    }
    aside.append(note);
    if (board.tested) {
      aside.append(btn(improving ? 'Partager le bilan et lancer le cycle' : 'Transmettre les résultats', () => campaign.shareResults(), 'go'));
    } else {
      const test = btn(improving ? 'Mesurer avec la relève' : 'Tester les trajets', () => {
        if (improving) campaign.measureCoverage();
        else campaign.testTransport();
        body.querySelector('.route-table .go:enabled, .route-square.blocked')?.focus({ preventScroll: true });
      }, 'go');
      test.disabled = improving ? !board.markers.length || board.measured : !!result;
      aside.append(test);
    }
    table.append(grid, aside);
    body.append(table);
    if (!still() && result) {
      [...new Set(lit)].forEach((cell, index) => {
        grid.children[cell].animate([{ scale: '0.91' }, { scale: '1' }], { delay: index * 65, duration: 210, easing: 'ease-out' });
      });
    }
  }

  function renderReview(review) {
    if (review.approved) {
      body.insertAdjacentHTML('beforeend', `<p class="review-intro">${esc(REVIEW_SUMMARY)}</p>`);
      for (const id of review.order) {
        const project = review.projects[id], days = review.days[id];
        const bonus = days > project.minimum ? ' ' + project.extra : '';
        body.insertAdjacentHTML('beforeend', `<div class="review-decision"><b>${esc(project.lead)} · ${days} j</b><span>${esc(project.action + bonus)}</span></div>`);
      }
      body.insertAdjacentHTML('beforeend', '<p class="review-intro">Mathieu préparera les éléments manquants pour le prochain conseil. Les équipes et leurs représentants éventuels recevront les décisions qui les concernent.</p>');
      body.append(btn('Communiquer les décisions', () => campaign.communicateReview(), 'go'));
      return;
    }
    const balance = remainingDays(review);
    const reserve = document.createElement('div');
    reserve.className = 'review-budget';
    reserve.setAttribute('role', 'status');
    const guidance = review.seen.length < review.order.length ? 'Ouvre chaque dossier pour répartir les journées.'
      : campaign.canApproveReview() ? 'Répartition prête pour le conseil.'
      : balance ? 'Couvre les besoins puis accorde une journée de renfort.' : 'Rééquilibre les moyens entre équipes.';
    reserve.innerHTML = `<b>${balance} / ${review.budget} j disponibles</b><span>${guidance}</span>`;
    body.append(reserve);
    const table = document.createElement('div');
    table.className = 'review-table';
    for (const id of review.order) {
      const project = review.projects[id], days = review.days[id];
      const card = document.createElement('section');
      card.className = 'review-project';
      card.dataset.reviewProject = id;
      const dossier = document.createElement('details');
      dossier.innerHTML = `<summary>${esc(project.title)}</summary><div tabindex="0">${esc(project.input)}</div>`;
      card.append(dossier);
      card.insertAdjacentHTML('beforeend', `<p>${esc(project.finding)}</p><p><b>${esc(project.lead)} · ${project.minimum} j minimum</b><br>${esc(project.action)}</p>`);
      const counter = document.createElement('div');
      counter.className = 'review-counter';
      const shift = (change) => {
        if (!campaign.allocateDay(id, change)) return;
        const updated = body.querySelector('[data-review-project="' + id + '"]');
        const control = updated.querySelector('[data-change="' + change + '"]:enabled') || updated.querySelector('button:enabled');
        control?.focus({ preventScroll: true });
        if (!still()) updated.querySelector('output').animate([{transform:'scale(1.16)'},{transform:'scale(1)'}], {duration:170});
      };
      const minus = btn('−', () => shift(-1)), plus = btn('+', () => shift(1));
      minus.dataset.change = '-1';
      plus.dataset.change = '1';
      minus.setAttribute('aria-label', 'Retirer une journée à ' + project.lead);
      plus.setAttribute('aria-label', 'Attribuer une journée à ' + project.lead);
      minus.disabled = !days;
      plus.disabled = !review.seen.includes(id) || !balance || days > project.minimum;
      dossier.addEventListener('toggle', () => {
        if (!dossier.open || !dossier.isConnected) return;
        if (campaign.readDossier(id)) plus.disabled = !balance;
      });
      const value = document.createElement('output');
      value.textContent = days + ' j';
      counter.append(minus, value, plus);
      card.append(counter);
      const bonus = days > project.minimum;
      card.classList.toggle('reinforced', bonus);
      card.insertAdjacentHTML('beforeend', `<small>${bonus ? 'Renfort retenu' : 'Renfort possible'} · ${esc(project.extra)}</small>`);
      table.append(card);
    }
    body.append(table);
    const controls = document.createElement('div');
    controls.className = 'context-controls';
    const approve = btn('Soumettre à Aurélien', () => {
      if (campaign.approveReview()) body.querySelector('.go')?.focus();
    }, 'go');
    approve.disabled = !campaign.canApproveReview();
    controls.append(approve);
    if (!balance && approve.disabled) {
      controls.insertAdjacentHTML('beforeend', '<p class="review-intro">Retire une journée de renfort pour couvrir les besoins de chaque équipe.</p>');
    }
    body.append(controls);
  }

  function renderAudit(round) {
    const evidence = campaign.state.evidence;
    const label = (id) => id === MISSING ? 'Pièce à demander' : auditRecord(evidence, id)?.name;
    if (!round.reviewed) body.insertAdjacentHTML('beforeend', `<p class="audit-scope">${esc(AUDIT_SCOPE)}</p>`);
    if (round.reviewed) {
      const findings = auditFindings(campaign.current.cards, evidence, round.order);
      const report = document.createElement('section');
      report.className = 'audit-report';
      report.tabIndex = -1;
      for (const finding of findings) {
        const row = document.createElement('details');
        row.open = !finding.available;
        row.classList.toggle('missing', !finding.available);
        row.innerHTML = `<summary>${esc(finding.document)} <small>${finding.available ? 'Examinée' : 'À demander'}</small></summary>
          <p>${esc(finding.criterion)} ${esc(finding.next)}</p>`;
        report.append(row);
      }
      body.append(report);
      body.insertAdjacentHTML('beforeend', '<p class="audit-scope">Présente les résultats pertinents à la direction, aux travailleurs concernés, à leurs représentants éventuels et aux autres parties concernées. Les vérifications sur le terrain restent à suivre.</p>');
      body.append(btn('Présenter les constats au conseil', () => campaign.presentAudit(), 'go'));
      return;
    }
    const desk = document.createElement('div'), folder = document.createElement('section'), rows = document.createElement('section');
    desk.className = 'audit-desk';
    folder.innerHTML = '<h3>Pièces du Carnet</h3>';
    rows.innerHTML = '<h3>Critères à documenter</h3>';
    const pieces = document.createElement('div');
    pieces.className = 'audit-pieces';
    for (const id of [...round.documents, MISSING]) {
      if (!label(id)) continue;
      const piece = btn(esc(label(id)), () => {
        if (campaign.selectAuditDocument(id)) {
          const preview = body.querySelector('.audit-preview');
          if (preview) preview.focus();
          else body.querySelector('.audit-pieces .btn')?.focus({ preventScroll: true });
        }
      }, 'audit-piece');
      piece.dataset.auditSource = id;
      piece.setAttribute('aria-pressed', String(round.selected === id));
      piece.draggable = true;
      piece.addEventListener('dragstart', (event) => {
        event.dataTransfer.setData('application/x-thaleo-audit', id);
        event.dataTransfer.effectAllowed = 'copy';
      });
      pieces.append(piece);
    }
    folder.append(pieces);
    if (round.selected) {
      const entry = auditRecord(evidence, round.selected);
      const note = entry ? entry.result : 'À utiliser uniquement si le Carnet ne contient aucune pièce vérifiée pour ce critère.';
      folder.insertAdjacentHTML('beforeend', `<div class="audit-preview" tabindex="-1"><b>${esc(label(round.selected))}</b><p>${esc(note)}</p></div>`);
    }
    for (const id of round.order) {
      const source = round.links[id], checked = round.checked[id];
      const ready = checked === 'ready', revisit = checked && !ready && checked === source;
      const destination = btn(`<b>${esc(AUDIT_CRITERIA[id])}</b><small>${esc(label(source) || 'Déposer ici')}${revisit ? ' · À reprendre' : ''}</small>`, () => {
        if (campaign.linkAuditDocument(id)) body.querySelector('.audit-pieces .btn')?.focus({ preventScroll: true });
      }, 'audit-target');
      destination.dataset.auditCriterion = id;
      destination.disabled = ready;
      destination.classList.toggle('revisit', !!revisit);
      destination.addEventListener('dragover', (event) => {
        if (!ready && event.dataTransfer.types.includes('application/x-thaleo-audit')) event.preventDefault();
      });
      destination.addEventListener('drop', (event) => {
        event.preventDefault();
        campaign.linkAuditDocument(id, event.dataTransfer.getData('application/x-thaleo-audit'));
      });
      rows.append(destination);
    }
    desk.append(folder, rows);
    body.append(desk);
    const controls = document.createElement('div');
    controls.className = 'context-controls';
    const verify = btn('Contrôler le dossier', () => {
      if (campaign.checkAudit()) body.querySelector('.audit-report, .audit-status')?.focus();
    }, 'go');
    verify.disabled = !campaign.canCheckAudit();
    controls.append(verify);
    const status = document.createElement('p');
    status.className = 'audit-status';
    status.tabIndex = -1;
    status.setAttribute('role', 'status');
    status.textContent = round.selected ? 'Choisis le critère à documenter.' : Object.keys(round.checked).length
      ? 'Les liens annotés restent à contrôler.' : 'Glisse une pièce sur son critère ou sélectionne les deux à la suite.';
    controls.append(status);
    body.append(controls);
  }

  function renderPerformance(board) {
    body.insertAdjacentHTML('beforeend', '<p class="audit-scope">Objectifs internes du village (§ 9.1.1). Le délai est propre à cet exercice. La conformité aux obligations applicables s’évalue séparément (§ 9.1.2).</p>');
    const readings = campaign.performance(), selected = readings[selectedStone];
    const stones = document.createElement('div'), detail = document.createElement('section');
    stones.className = 'performance-stones';
    detail.className = 'performance-reading';
    detail.tabIndex = -1;
    detail.setAttribute('aria-label', 'Lecture de la pierre');
    for (const id of board.order) {
      const placed = board.placements[id], checked = board.checked[id];
      const ready = checked === 'ready', revisit = checked && !ready && checked === placed;
      const status = ready ? 'Classée · ' + VERDICTS[placed] : revisit ? 'À reclasser'
        : placed ? VERDICTS[placed] : board.seen.includes(id) ? 'Relevé lu' : 'Retourner';
      const stone = btn(`<b>${esc(readings[id].title)}</b><small>${esc(status)}</small>`, () => {
        selectedStone = id;
        if (!campaign.readPerformanceStone(id)) render();
        const opened = body.querySelector('.performance-reading');
        opened.focus({ preventScroll: true });
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
          opened.animate([{ opacity: .7, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 160, easing: 'ease-out' });
        }
      }, 'performance-stone');
      stone.dataset.performanceStone = id;
      stone.classList.toggle('ready', ready);
      stone.classList.toggle('revisit', !!revisit);
      stone.setAttribute('aria-pressed', String(id === selectedStone));
      stones.append(stone);
    }
    body.append(stones, detail);
    if (selected) {
      const id = selectedStone, placed = board.placements[id];
      detail.innerHTML = `<h3>${esc(selected.title)}</h3><dl><div><dt>Critère gravé</dt><dd>${esc(selected.rule)}</dd></div><div><dt>Relevé</dt><dd>${esc(selected.reading)}</dd></div></dl>`;
      if (board.checked[id] === 'ready') {
        detail.insertAdjacentHTML('beforeend', `<p class="performance-stamp">${ico('check', 's')}${esc(VERDICTS[placed])}</p>`);
      } else {
        const tray = document.createElement('div');
        tray.className = 'performance-tray';
        for (const [verdict, label] of Object.entries(VERDICTS)) {
          const slot = btn(esc(label), () => {
            if (campaign.placePerformanceStone(id, verdict)) body.querySelector('[data-performance-verdict="' + verdict + '"]')?.focus({ preventScroll: true });
          });
          slot.dataset.performanceVerdict = verdict;
          slot.setAttribute('aria-pressed', String(placed === verdict));
          tray.append(slot);
        }
        detail.append(tray);
      }
    } else detail.innerHTML = '<p>Retourne une pierre pour lire son relevé.</p>';
    const controls = document.createElement('div');
    controls.className = 'context-controls performance-controls';
    const feedback = document.createElement('p');
    feedback.setAttribute('role', 'status');
    feedback.tabIndex = -1;
    feedback.textContent = campaign.feedback === campaign.current.intro ? '' : campaign.feedback;
    const verify = btn('Vérifier le classement', () => {
      if (campaign.checkPerformance()) (body.querySelector('.performance-controls p') || body.querySelector('.go'))?.focus({ preventScroll: true });
    }, 'go');
    verify.disabled = !campaign.canCheckPerformance();
    controls.append(verify, feedback);
    body.append(controls);
  }

  function renderFireDebrief(activity, debrief) {
    const facts = fireDebriefFacts(campaign.state.progress[EVACUATION]), sample = DEBRIEF_CASES[debrief.caseId];
    const record = facts ? [
      ['Passage', facts.route], ...(facts.seconds == null ? [] : [['Alerte → appel', facts.seconds + ' s']]),
      ...(facts.people ? [['Personnes à l’appel', facts.people]] : []),
      ...(facts.reported.length ? [['Absences signalées', facts.reported.map((id) => campaign.character(id)?.name || id).join(', ')]] : []),
      ...(facts.retries ? [['Essais relancés', facts.retries]] : []),
      ...(facts.triedBlockedPassage ? [['Trajet initial', 'Passage enfumé proposé']] : []),
    ] : [];
    body.insertAdjacentHTML('beforeend', `<div class="debrief-record">
      ${record.length ? `<dl>${record.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`
      : '<p>La liste de rassemblement a été validée. Les détails de cet exercice sont indisponibles.</p>'}
    </div><h3 class="debrief-goal">${esc(sample.title)}</h3>`);
    const sheet = document.createElement('div');
    sheet.className = 'debrief-sheet';
    for (const [slot, label] of Object.entries(DEBRIEF_SLOTS)) {
      const row = document.createElement('fieldset');
      row.className = 'debrief-slot';
      row.dataset.debriefSlot = slot;
      const [ready, revise, hint] = sample.slots[slot];
      row.innerHTML = `<legend>${esc(label)}</legend>`;
      if (debrief.checked[slot] === 'ready') {
        row.insertAdjacentHTML('beforeend', `<p class="debrief-ready">${ico('check', 's')}${esc(ready)}</p>`);
      } else {
        for (const key of debrief.orders[slot]) {
          const card = btn(esc(key === 'ready' ? ready : revise), () => {
            if (campaign.chooseDebriefCard(slot, key)) {
              body.querySelector(`[data-debrief-slot="${slot}"] [data-debrief-card="${key}"]`)?.focus({ preventScroll: true });
            }
          });
          card.dataset.debriefCard = key;
          card.setAttribute('aria-pressed', String(debrief.selected[slot] === key));
          row.append(card);
        }
        if (debrief.checked[slot] === 'revise') row.insertAdjacentHTML('beforeend', `<p class="debrief-hint">${esc(hint)}</p>`);
      }
      sheet.append(row);
    }
    body.append(sheet);
    const controls = document.createElement('div');
    controls.className = 'context-controls';
    if (debrief.tested) {
      controls.append(btn('Inscrire l’amélioration', () => campaign.fileFireDebrief(), 'go'));
    } else {
      const control = btn('Tester la fiche', () => {
        if (campaign.testFireDebrief()) (body.querySelector('.debrief-feedback') || body.querySelector('.go'))?.focus({ preventScroll: false });
      }, 'go');
      control.disabled = !campaign.canTestFireDebrief();
      controls.append(control);
    }
    body.append(controls);
    const feedback = document.createElement('p');
    feedback.className = 'debrief-feedback';
    feedback.tabIndex = -1;
    feedback.setAttribute('role','status');
    feedback.textContent = campaign.feedback !== activity.intro ? campaign.feedback : '';
    body.append(feedback);
  }
  let evacuationScene = false;
  function soundAlarm() {
    if (campaign.soundEvacuationAlarm()) {
      world.H.sfx?.play('alarm');
      body.querySelector('.evacuation-options button')?.focus({ preventScroll: true });
    }
  }
  function rollCall() {
    const { expected, present } = world.assemblyRoster();
    const validated = campaign.recordRollCall(rollCallAvailable(), expected, present);
    body.querySelector(validated ? '.go' : '.evacuation-feedback')?.focus({ preventScroll: true });
  }
  function renderEvacuation(exercise) {
    if (campaign.timedOut) {
      body.insertAdjacentHTML('beforeend', `<p class="fb bad">${esc(campaign.feedback)}</p>`);
      body.append(btn('Rejouer l’exercice', () => {
        const { x, z } = world.SITES.foyer;
        world.H.placeHero(x + 2.8, z + 1.8);
        campaign.restartEvacuation();
      }, 'go'));
      return;
    }
    if (exercise.phase === 'alarm') {
      body.insertAdjacentHTML('beforeend', '<p class="said">Une hutte brûle. Préviens les habitants avec la corne.</p>');
      body.append(btn('Sonner la corne', soundAlarm, 'go'));
      return;
    }
    if (exercise.phase === 'route') {
      body.insertAdjacentHTML('beforeend', `<div class="evacuation-map" aria-hidden="true">
        <svg viewBox="0 0 280 118"><path class="ground" d="M37 68Q22 21 73 15H215Q254 18 246 68L197 102H88Z"/><circle class="hearth" cx="139" cy="27" r="8"/><path class="west ${exercise.blocked === 'west' ? 'smoke' : 'clear'}" d="M139 27L72 55L139 86"/><path class="east ${exercise.blocked === 'east' ? 'smoke' : 'clear'}" d="M139 27L210 55L139 86"/><path class="clear" d="M139 86L191 102"/><circle class="assembly" cx="194" cy="103" r="6"/></svg>
      </div>`);
      const routes = document.createElement('div');
      routes.className = 'evacuation-options';
      for (const [id, route] of Object.entries(EVACUATION_ROUTES)) {
        const blocked = exercise.blocked === id;
        const b = btn(`<b>${esc(route.label)}</b><small>${blocked ? 'Enfumé' : 'Dégagé'}</small>`, () => {
          if (campaign.chooseEvacuationRoute(id)) { world.guide = null; body.querySelector('.evacuation-stage')?.focus({ preventScroll: true }); }
          else body.querySelector('.evacuation-feedback')?.focus({ preventScroll: true });
        }, blocked ? 'smoke' : 'clear');
        b.dataset.evacuationRoute = id;
        routes.append(b);
      }
      body.append(routes);
    } else {
      body.insertAdjacentHTML('beforeend', `<p class="evacuation-stage" tabindex="-1">${exercise.checkpoint ? 'Rejoins le point de rassemblement.' : 'Franchis le passage balisé.'}</p><p class="evacuation-count"></p>`);
      body.append(btn('Faire l’appel', rollCall, 'go evacuation-call'));
      updateRollCall();
    }
    const feedback = document.createElement('p');
    feedback.className = 'evacuation-feedback' + (campaign.wrongLast ? ' bad' : '');
    feedback.setAttribute('role','status');
    feedback.tabIndex = -1;
    feedback.textContent = campaign.feedback;
    body.append(feedback);
  }
  function updateRollCall() {
    const count = body.querySelector('.evacuation-count');
    if (!count) return;
    const { expected, present } = world.assemblyRoster();
    const value = `${present.length} / ${expected.length} habitants au rassemblement`;
    if (count.textContent !== value) count.textContent = value;
    body.querySelector('.evacuation-call').disabled = !rollCallAvailable();
  }
  function stepEvacuation() {
    const exercise = evacuationRound();
    if (!exercise) {
      if (evacuationScene) {
        if (world.evacuating) world.sendHome();
        else world.burn.stop(true);
        world.evacuating = false;
        evacuationScene = false;
      }
      return;
    }
    if (!evacuationScene) { world.burn.start(exercise.blocked); evacuationScene = true; }
    if (exercise.phase !== 'travel') return;
    if (!world.evacuating) { world.evacuating = true; world.sendToAssembly(exercise.route); }
    if (!exercise.checkpoint) {
      const [x, z] = EVACUATION_ROUTES[exercise.route].point, hero = world.H.hero.group.position;
      if (Math.hypot(hero.x - x, hero.z - z) <= CHECKPOINT_RADIUS) campaign.reachEvacuationCheckpoint();
    }
  }
  // the safety briefing under projectiles: three lanes under a cliff, paper stones tumbling down faster and faster;
  // ← → moves Dylan, a paper puppet with his own oversized printed head; a hit stuns him. The stage is built once and
  // kept across panel re-renders; everything moves on transforms from the frame loop, so a re-render never freezes it.
  // The rule is the campaign's: a stone reaching HIT_Y in Dylan's lane is one mistake. The rest is feel: the head sits
  // at HIT_Y on screen, missed stones fall on to the ground, near misses say so, dodges count up.
  const STONE_CUTS = ['polygon(18% 8%, 64% 0, 96% 30%, 88% 78%, 46% 100%, 6% 74%, 0 34%)', 'polygon(30% 0, 82% 10%, 100% 56%, 70% 96%, 20% 90%, 0 48%)', 'polygon(10% 20%, 50% 0, 92% 16%, 100% 66%, 60% 100%, 14% 86%)'];
  const HIT_Y = 0.86, laneX = (l) => l * 33.333 + 16.667, calm = matchMedia('(prefers-reduced-motion: reduce)');
  let laneEl = null, laneId = '', falling = [], bits = [], nextDrop = 1, dylanX = laneX(1), vx = 0, tilt = 0, vt = 0;
  let stun = 0, shake = 0, flash = 0, squash = 0, lastLane = 1, leftAt = -9, leftLane = 1, clock = 0, dodged = 0, grin = 0, face = '';
  function lanes(a, p) {
    if (!laneEl || laneId !== a.id) {
      laneId = a.id; falling = []; bits = []; nextDrop = 1; dylanX = laneX(p.lane); vx = tilt = vt = 0;
      stun = shake = flash = squash = grin = 0; face = ''; lastLane = p.lane; leftAt = -9; clock = 0; dodged = 0;
      laneEl = document.createElement('div'); laneEl.className = 'lanes';
      laneEl.innerHTML = '<span class="cliff"></span><span class="ground"></span><i></i><i></i><i></i><b class="tally">Esquives <span>0</span></b><span class="flash"></span>'
        + '<div class="dylan"><u></u><s class="leg l"></s><s class="leg r"></s><span class="torso"></span><s class="arm l"></s><s class="arm r"></s>'
        + '<div class="noggin"><div class="face"><img src="img/dylan-tete.webp" alt="" draggable="false"><span class="expr"></span></div><span class="stars"><s></s><s></s><s></s></span></div></div>';
    }
    drawLanes(p);
    return laneEl;
  }
  const stageH = () => laneEl.clientHeight || 230;
  const headPx = () => stageH() - 112;                       // the centre of Dylan's head on screen
  const groundPx = () => stageH() - 26;
  const toPx = (y) => y <= HIT_Y ? y / HIT_Y * headPx() : headPx() + (y - HIT_Y) / HIT_Y * headPx();
  function addBit(cls, x, y, vx0, vy0, life, size, text) {
    const el = document.createElement('em'); el.className = cls; el.style.setProperty('--w', size + 'px');
    if (cls === 'shard') el.style.clipPath = STONE_CUTS[Math.floor(Math.random() * 3)];
    if (text) el.textContent = text;
    laneEl.append(el); bits.push({ el, cls, x, y, vx: vx0, vy: vy0, life, max: life, r: cls.startsWith('pop') ? (Math.random() - 0.5) * 12 : Math.random() * 360, vr: cls.startsWith('pop') ? 0 : (Math.random() - 0.5) * 900 });
  }
  function burst(lane, y, big) {
    for (let k = 0; k < (big ? 10 : 7); k++) addBit('shard', laneX(lane), y, (Math.random() - 0.5) * 50, -110 - Math.random() * 140, 0.6 + Math.random() * 0.3, 7 + Math.random() * 8);
    for (let k = 0; k < 3; k++) addBit('dust', laneX(lane) + (k - 1) * 3, y + 4, (k - 1) * 12, -18, 0.7, 16 + k * 5);
  }
  function drawLanes(p) {
    if (!laneEl) return;
    const still = calm.matches, dy = laneEl.querySelector('.dylan');
    dy.style.left = dylanX + '%';
    const wob = stun > 0 && !still ? Math.sin(stun * 38) * 9 : 0, sq = 1 - squash * 0.28;
    dy.style.transform = still ? '' : `rotate(${(-vx * 0.05).toFixed(2)}deg) scale(${(1 + squash * 0.18).toFixed(3)}, ${sq.toFixed(3)})`;
    dy.querySelector('.noggin').style.transform = still ? '' : `rotate(${(tilt + wob + Math.sin(clock * 2.6) * 5).toFixed(2)}deg) translateY(${(Math.abs(Math.sin(clock * 5.2)) * -2.5 + (stun > 0 ? 6 : 0)).toFixed(1)}px) scaleY(${stun > 0.6 ? 0.82 : 1})`;
    const run = Math.min(1, Math.abs(vx) / 60), sw = still ? 0 : Math.sin(clock * 22) * 40 * run;
    dy.querySelector('.leg.l').style.transform = `rotate(${sw}deg)`; dy.querySelector('.leg.r').style.transform = `rotate(${-sw}deg)`;
    dy.querySelector('.arm.l').style.transform = `rotate(${stun > 0 ? 150 : 18 - sw}deg)`; dy.querySelector('.arm.r').style.transform = `rotate(${stun > 0 ? -150 : -18 + sw}deg)`;
    dy.classList.toggle('stunned', stun > 0);
    const danger = falling.some((f) => !f.passed && f.lane === p.lane && f.y > 0.4);
    const want = stun > 0 ? 'hit' : grin > 0 ? 'grin' : danger ? 'scared' : Math.abs(vx) > 25 ? 'effort' : '';
    if (want !== face) { face = want; dy.querySelector('.expr').innerHTML = want ? faceSvg(want) : ''; }
    laneEl.style.transform = shake > 0 && !still ? `translate(${((Math.random() - 0.5) * 16 * shake).toFixed(1)}px, ${((Math.random() - 0.5) * 10 * shake).toFixed(1)}px)` : '';
    laneEl.querySelector('.flash').style.opacity = (flash * 2.2).toFixed(2);
    for (const f of falling) {
      if (!f.el) {
        f.el = document.createElement('em'); f.el.className = 'stone' + (f.big ? ' big' : ''); f.el.style.clipPath = STONE_CUTS[f.cut];
        f.sh = document.createElement('em'); f.sh.className = 'warn'; laneEl.append(f.sh, f.el);
      }
      const near = Math.max(0, Math.min(1, (f.y + 0.1) / HIT_Y));
      f.el.style.left = f.sh.style.left = laneX(f.lane) + '%';
      f.el.style.transform = `translateY(${toPx(f.y).toFixed(1)}px) rotate(${f.r.toFixed(1)}deg)`;
      f.sh.style.transform = `scale(${(0.2 + near * 0.95).toFixed(3)})`; f.sh.style.opacity = f.passed ? '0' : (0.2 + near * 0.7).toFixed(2);
      f.sh.classList.toggle('mine', !f.passed && f.lane === p.lane && f.y > 0.25);
    }
    for (const b of bits) {
      const grow = b.cls === 'dust' ? 1 + (1 - b.life / b.max) * 1.4 : b.cls.startsWith('pop') ? Math.min(1, (b.max - b.life) * 9) : 1;
      b.el.style.left = b.x + '%'; b.el.style.transform = `translateY(${b.y.toFixed(1)}px) rotate(${b.r.toFixed(1)}deg) scale(${grow.toFixed(2)})`;
      b.el.style.opacity = Math.min(1, b.life / b.max * 1.8).toFixed(2);
    }
    laneEl.querySelector('.tally span').textContent = dodged;
  }
  function stepLanes(dt) {
    const a = campaign.current; if (mode !== 'activity' || a?.mode !== 'briefing' || campaign.guideOpen() || campaign.timedOut) { falling = []; return; }
    const p = campaign.progress(a.id), heat = Math.min(1, (p.seconds || 0) / (a.duration || 30));   // 0 at the start, 1 at the end
    clock += dt;
    if (p.lane !== lastLane) { leftLane = lastLane; leftAt = clock; squash = 0.6; if (laneEl) for (let k = 0; k < 2; k++) addBit('dust', dylanX - Math.sign(p.lane - lastLane) * (4 + k * 3), groundPx() - 6, -Math.sign(p.lane - lastLane) * 20, -10, 0.45, 10 + k * 4); lastLane = p.lane; }
    if ((nextDrop -= dt) <= 0) {
      nextDrop = 1.2 - 0.6 * heat + Math.random() * 0.35;
      const speed = 0.72 + 0.5 * heat, first = Math.floor(Math.random() * 3), stone = (lane) => ({ lane, y: -0.18, speed: speed * (0.92 + Math.random() * 0.16), r: Math.random() * 360, vr: (Math.random() < 0.5 ? -1 : 1) * (160 + Math.random() * 260), cut: Math.floor(Math.random() * 3), big: Math.random() < 0.25 });
      falling.push(stone(first));
      if (heat > 0.35 && Math.random() < 0.45 * heat) falling.push(stone((first + 1 + Math.floor(Math.random() * 2)) % 3));   // two at once, never three
    }
    for (const f of falling) { f.y += dt * f.speed; f.r += f.vr * dt; }
    for (const f of falling.filter((f) => f.y >= HIT_Y && !f.passed)) {
      f.passed = true;
      if (f.lane === p.lane) {
        f.done = true; stun = 0.9; shake = 0.45; flash = 0.25; dodged = 0;
        if (laneEl) { burst(f.lane, headPx(), true); addBit('pop bad', laneX(f.lane), headPx() - 70, 0, -40, 0.9, 0, 'Aïe !'); }
        campaign.projectileHit();
      } else {
        dodged++;
        if (f.lane === leftLane && clock - leftAt < 0.75) grin = 0.8;
        if (laneEl && f.lane === leftLane && clock - leftAt < 0.75) addBit('pop', laneX(f.lane), headPx() - 50, 0, -55, 0.8, 0, dodged > 2 ? `Esquivé ! x${dodged}` : 'Esquivé !');
      }
    }
    for (const f of falling.filter((f) => !f.done && toPx(f.y) >= groundPx() - 14)) { f.done = true; if (laneEl) burst(f.lane, groundPx() - 6, f.big); }
    for (const f of falling.filter((f) => f.done)) { f.el?.remove(); f.sh?.remove(); }
    falling = falling.filter((f) => !f.done);
    for (const b of bits) { b.life -= dt; if (b.cls === 'shard') b.vy += 520 * dt; if (b.cls === 'dust') b.vy = -14; if (b.cls.startsWith('pop')) b.vy *= 1 - dt * 2; b.x += b.vx * dt * 0.3; b.y += b.vy * dt; b.r += b.vr * dt; }
    for (const b of bits.filter((b) => b.life <= 0)) b.el.remove();
    bits = bits.filter((b) => b.life > 0);
    // the body runs to its lane on a stiff spring; the big head lags behind on a softer one and wobbles back
    const target = laneX(p.lane), k = stun > 0 ? 90 : 420, c = stun > 0 ? 14 : 34, n = Math.ceil(dt / 0.004), h = dt / n;
    for (let i = 0; i < n; i++) {   // small sub-steps keep both springs stable at any frame rate
      vx += ((target - dylanX) * k - vx * c) * h; dylanX += vx * h;
      vt += ((-vx * 0.2 - tilt) * 120 - vt * 5) * h; tilt += vt * h;
    }
    grin = Math.max(0, grin - dt); stun = Math.max(0, stun - dt); shake = Math.max(0, shake - dt); flash = Math.max(0, flash - dt); squash = Math.max(0, squash - dt * 4);
    if (laneEl?.isConnected) drawLanes(p);
  }
  function suspend() { document.querySelector('.context-ghost')?.remove(); campaign.suspend(); close(); }

  // ---- the Duel des menhirs --------------------------------------------------------------------------------------------
  // the fight is played in the village under a fighting-game HUD (#fight): the two lives face to face from the
  // corners, Dylan's energy under his, the trials as stones in the middle, the call of the round in big cut letters,
  // the moves at the bottom. The decisions themselves take the whole screen (#panel.full).
  const fightEl = $('fight');
  function fightHud(s) {
    const d = campaign.duel;
    if (!fightEl.firstChild) {
      fightEl.innerHTML = `<div class="fbar l"><b class="who">Dylan</b><div class="life"><s></s><i></i></div><div class="nrg"><i></i></div><span class="face"><img src="img/combat/dylan.webp" alt=""></span></div>
        <div class="fmid"><p class="pips"></p><small>Épreuves</small></div>
        <div class="fbar r"><b class="who">Aurélien</b><div class="life"><s></s><i></i></div><span class="face"><img src="img/combat/aurelien.webp" alt=""></span></div>
        <p class="call"></p><img class="finale" alt="" hidden><p class="line"></p>
        <div class="fpad"><div class="moves"></div><div class="go-row"></div></div>`;
      const mv = fightEl.querySelector('.moves');
      mv.append(btn('Frapper <kbd>J</kbd>', () => d.attack(false)), btn('Coup de pied <kbd>K</kbd>', () => d.attack(true)), btn('Garde <kbd>L</kbd>', () => d.guard()), btn('Sauter <kbd>Espace</kbd>', () => d.jump()));
    }
    const set = (sel, v) => { for (const el of fightEl.querySelectorAll(sel)) el.style.width = Math.max(0, Math.min(100, v)) + '%'; };
    set('.l .life i', s.dylan); set('.l .life s', s.dylan); set('.l .nrg i', s.energy); set('.r .life i', s.chief); set('.r .life s', s.chief);
    fightEl.querySelector('.l .life').classList.toggle('low', s.dylan < 30);
    // the portrait that takes a blow shakes; the outcome shows the winner's illustration from the old arcade fight
    for (const [side, v] of [['l', s.dylan], ['r', s.chief]]) { const f = fightEl.querySelector(`.${side} .face`); if (f.dataset.v && v < +f.dataset.v) { f.classList.remove('hurt'); void f.offsetWidth; f.classList.add('hurt'); } f.dataset.v = v; }
    const fin = fightEl.querySelector('.finale'), end = s.phase === 'victory' ? 'dylan' : s.phase === 'defeat' ? 'aurelien' : '';
    if (fin.dataset.k !== end) { fin.dataset.k = end; fin.hidden = !end; if (end) { fin.src = `img/combat/victoire-${end}.webp`; fin.alt = end === 'dylan' ? 'Dylan brandit le certificat ISO 45001, Aurélien est sonné' : 'Aurélien triomphe dans son bureau'; } }
    const pips = s.cleared.map((c, i) => `<i class="${c ? 'on' : i === s.question && s.phase === 'combat' ? 'now' : ''}"></i>`).join(''), pe = fightEl.querySelector('.pips'); if (pe.dataset.h !== pips) { pe.dataset.h = pips; pe.innerHTML = pips; }
    const call = fightEl.querySelector('.call'); if (call.dataset.t !== s.banner) { call.dataset.t = s.banner; call.textContent = s.banner; call.classList.remove('pop'); void call.offsetWidth; call.classList.add('pop'); }
    fightEl.querySelector('.line').textContent = s.caption || '';
    fightEl.querySelector('.moves').hidden = s.phase !== 'combat';
    const row = fightEl.querySelector('.go-row'), want = s.phase + (s.phase === 'combat' ? (d.canQuestion ? 1 : 0) : '');
    const label = `L’épreuve s’ouvre dans ${Math.ceil(d.questionIn)} s${d.canQuestion ? ' · tout de suite <kbd>E</kbd>' : ''}`;
    if (row.dataset.k === want && s.phase === 'combat' && row.firstChild && row.dataset.l !== label) { row.dataset.l = label; row.firstChild.innerHTML = label; }   // the countdown, in place
    if (row.dataset.k !== want) {
      row.dataset.k = want; row.innerHTML = '';
      if (s.phase === 'combat') { const q = btn(label, () => d.openQuestion(), 'go'); q.disabled = !d.canQuestion; row.dataset.l = label; row.append(q); }
      else if (s.phase === 'defeat') row.append(btn('Se relever et continuer', () => d.retry(), 'go'));
      else if (s.phase === 'victory') row.append(btn('Continuer', close, 'go'));
      if (s.phase !== 'victory') row.append(btn('Quitter le duel', () => { d.close(); close(); }, 'quiet'));
    }
  }
  function renderDuel() {
    const d = campaign.duel, s = d.s; if (!s) return close();
    const fighting = s.phase === 'combat' || s.phase === 'defeat' || s.phase === 'victory' || s.phase === 'carve';
    root.classList.toggle('away', fighting); root.classList.toggle('full', !fighting); fightEl.hidden = !fighting; document.body.classList.add('dueling');
    if (fighting) { fightHud(s); body.innerHTML = ''; return; }
    body.innerHTML = `<p class="kicker">ISO 45001 5.1 à 5.4, Leadership</p><h2>LA POLITIQUE DU MENHIR</h2>`;
    if (s.phase === 'choose') {
      body.insertAdjacentHTML('beforeend', '<p class="said">Mathieu : « Cinq décisions. Les coups seuls ne valident aucune épreuve. »</p>');
      const row = document.createElement('div'); row.className = 'choices modes';
      ['Arcade : esquive, garde et décisions', 'Pédagogique : sans attaques automatiques', 'Avec indices : aide visible pour chaque décision'].forEach((l, i) => row.append(btn(l, () => d.choose(i), i === 0 ? 'go' : '')));
      body.append(row, btn('Plus tard', () => { d.close(); close(); }, 'quiet')); return;
    }
    const q = d.question();
    body.insertAdjacentHTML('beforeend', `<div class="card ask"><p class="small">Épreuve ${s.question + 1} sur ${s.cleared.length} · ${esc(q.clause)} : ${esc(q.title)}</p><p class="q">${esc(q.question)}</p>${s.mode === 2 && s.phase === 'question' ? `<p class="small">Indice : ${esc(q.hint)}</p>` : ''}</div>`);
    const row = document.createElement('div'); row.className = 'choices answers';
    q.answers.forEach((a, i) => { const b = btn(esc(a.text), () => d.answer(i)); if (s.phase === 'verdict') { b.disabled = true; b.classList.add(a.quality === 2 ? 'right' : i === s.picked ? 'wrong' : 'other'); } row.append(b); });
    body.append(row);
    if (s.phase === 'verdict') {
      body.insertAdjacentHTML('beforeend', `<p class="banner">${esc(s.banner)}</p><p class="fb${q.answers[s.picked]?.quality < 2 ? ' bad' : ' good'}">${esc(s.feedback)}</p>`);
      body.append(btn('Épreuve suivante', () => d.next(), 'go'));
    }
  }

  // ---- the end of the campaign: four endings, by the prosperity the decisions left the village ----------------------
  const ENDINGS = {
    florissant: ['Le village florissant', 'Les huttes sont devenues des maisons, la politique est gravée droite sur le Grand Menhir et plus personne ne se fait écraser par un mammouth. Aurélien s’attribue tout le mérite. Mathieu le laisse dire, et remplit le registre.'],
    debout: ['Le village tient debout', 'Les mesures sont en place, avec quelques ratures sur le menhir. Les accidents se font rares, les palabres aussi. Le Conseil des Sages hoche la tête : on verra à la prochaine lune.'],
    fragile: ['Le village survit, de justesse', 'Des mesures à moitié appliquées, un registre plein de trous, un foyer qui fume encore dans une maison. Aurélien parle déjà de « culture sécurité » en se grattant la tête. Tout reste à refaire, mais tout le monde est là. Presque.'],
    delabre: ['Le village se délabre', 'Les toits fuient, les bêtes rôdent jusqu’aux pieux, le cimetière s’agrandit plus vite que le village. Les derniers Crânes Fendus partent rejoindre la tribu d’à côté, qui, elle, a un registre. Aurélien reste. Seul. Sur son transat.'],
  };
  function renderEnding() {
    const tr = campaign.tier(), [title, text] = ENDINGS[tr], t = campaign.state.tally || { right: 0, wrong: 0 }, lost = campaign.state.deathLog.filter((d) => d.victim !== 'dylan').length;
    const party = tr !== 'delabre';   // a village that held: the feast; one that fell apart: no confetti
    if (party) feast(true);
    body.innerHTML = `${party ? '<p class="kicker">Fête au village des Crânes Fendus</p><h2>L’ISO 45001 est en place !</h2><p class="said fete-msg">Bravo Dylan : la politique est gravée, les risques sont maîtrisés, la tribu sait réagir et s’améliorer. Le système de management de la santé et de la sécurité des Crânes Fendus tourne tout seul. Ou presque.</p>' : '<p class="kicker">Fin de la campagne</p>'}<h3>${esc(title)}</h3>
      <p class="ending-gauge"><span>Prospérité du village</span>${meter(campaign.prosperity(), tr)}<b class="${tr}">${campaign.prosperity()} / 100</b></p>
      <p class="small">Décisions justes : ${t.right} · décisions corrigées : ${t.wrong} · villageois perdus : ${lost} · morts de Dylan : ${campaign.state.dylanDeaths}</p>`;
    body.append(btn('Mon bilan et mes exercices', () => world.openRelief()));
    body.append(speech('end:' + tr, 'Mathieu', text));
    const seen = () => { campaign.state.flags['ending:seen'] = true; campaign.save(); };
    body.append(btn('Continuer à explorer', () => { seen(); feast(false); close(); }, 'go'), btn('Nouvelle partie', () => { seen(); campaign.reset(); location.reload(); }, 'quiet'));
  }
  // the feast: paper confetti over the screen, the tribe dancing round the hearth, drums and a chant, the lens on the square
  let feastOn = false, drums = null;
  function feast(on) {
    if (on === feastOn) return; feastOn = on; const sx = world.H.sfx;
    document.getElementById('fete')?.remove(); clearInterval(drums); world.fete?.(on);
    if (!on) { world.H.unlook(); return; }
    const box = document.createElement('div'); box.id = 'fete'; const cols = ['#e0a24a', '#c8402e', '#6f7fb0', '#7a8a4a', '#f4e6c6', '#9a3328', '#f0c050'];
    for (let i = 0; i < 140; i++) { const c = document.createElement('i'); c.className = 'cf' + (i % 4); c.style.cssText = `left:${Math.random() * 100}%;--c:${cols[i % cols.length]};--d:${(-Math.random() * 6).toFixed(2)}s;--t:${(3.5 + Math.random() * 3).toFixed(2)}s;--x:${((Math.random() - 0.5) * 160).toFixed(0)}px;--r:${(360 + Math.random() * 720).toFixed(0)}deg`; box.append(c); }
    document.body.append(box);
    world.H.look(0, -5, 30, 1.5); sx?.play('ending'); sx?.play('chant', { dur: 2.4 });
    let n = 0; drums = setInterval(() => { n++; sx?.play('drum', { f: n % 4 === 0 ? 62 : n % 2 ? 96 : 80, v: n % 4 === 0 ? 0.3 : 0.15, slap: 0.4 }); if (n % 16 === 0) sx?.play('chant', { dur: 2 }); if (n > 96) clearInterval(drums); }, 320);
  }

  // ---- dialogues with choices (the shelter's roof) and the action in progress ----------------------------------------
  function renderDialogue() {
    const dl = campaign.dialogue(); if (!dl) { close(); return; }
    const sp = speech('dl:' + dl.id, dl.speaker, dl.text); body.innerHTML = ''; body.append(sp);
    for (const c of dl.choices) body.append(btn(esc(c.text), () => campaign.choose(c.id), sp.classList.contains('busy') ? 'wait' : ''));
  }

  // ---- the death screen (AccidentInterface): the analysis of what happened, ISO 45001 clauses, then take up the game
  // again before the decision (Dylan) or open the inquiry and carry on (a villager, who stays in the cemetery)
  function renderDeath() {
    const a = campaign.state.accident, spec = a && campaign.accident(a.id); if (!spec) { close(); return; }
    const hero = a.victim === 'dylan', name = campaign.nameOf(a.victim), n = campaign.state.dylanDeaths;
    body.innerHTML = `<p class="kicker">${hero ? `Dylan est mort${n > 1 ? `, pour la ${n}e fois` : ''}` : `Événement grave : ${esc(name)} est décédé`}</p><h2>${esc(spec.title)}</h2>`
      + `<div class="card death"><p><b>Danger</b> : ${esc(spec.danger)}</p><p><b>Exposition</b> : ${esc(spec.exposure)}</p><p><b>Cause immédiate</b> : ${esc(spec.immediateCause)}</p><p><b>Cause organisationnelle</b> : ${esc(spec.organizationalCause)}</p><p><b>Action corrective</b> : ${esc(spec.correctiveAction)}</p><p class="small">ISO 45001 : ${esc((spec.iso || []).join(', '))}</p></div>`;
    body.append(speech('death:' + a.id + ':' + campaign.state.deathLog.length, spec.speaker || 'Aurélien', `${spec.punchline} ${spec.reply}`));
    body.append(btn(hero ? 'Reprendre avant la mauvaise décision' : 'Ouvrir l’enquête et continuer', () => { world.accident.clear(); campaign.closeAccident(); close(); }, 'go'));
  }

  // ---- screens: the quests and the Carnet des Crânes -----------------------------------------------------------------
  function renderQuests() {
    const f = campaign.frontier();
    body.innerHTML = '<p class="kicker">Écran Quêtes</p><h2>La campagne ISO 45001</h2>';
    for (const q of campaign.data.quests) {
      const done = campaign.questDone(q), now = q === f;
      body.insertAdjacentHTML('beforeend', `<div class="quest ${done ? 'done' : now ? 'now' : 'later'}"><b>${done ? ico('check', 's') : ''}${esc(q.title)}</b><span>${esc(campaign.act(q)?.title || '')} (${esc((q.iso || []).join(', '))})</span>${now ? `<p>${esc(q.description)}</p><p class="small">${esc(q.tip || '')}</p>` : ''}</div>`);
    }
  }
  function renderJournal() {
    const ev = campaign.state.evidence;
    body.innerHTML = `<p class="kicker">Écran Codex</p><h2>Le Carnet des Crânes</h2><p class="count">${ev.length} preuves, ${ev.filter((e) => e.stage === 3).length} vérifiées</p>`;
    body.append(btn('Relèves · Entraînement, examen et bilan', () => world.openRelief(), 'go'));
    if (!ev.length) body.insertAdjacentHTML('beforeend', '<p class="said">Les preuves apparaîtront ici au fil des activités : découvertes, décidées, réalisées puis vérifiées.</p>');
    for (const e of ev.slice().reverse()) body.insertAdjacentHTML('beforeend', `<details class="ev"><summary><b>${esc(e.name)}</b> <span>${esc(e.clause || '')}, ${STAGES[e.stage] || ''}</span></summary><p class="small">${esc(e.result)}</p></details>`);
  }

  // ---- Peuple (TribalPeopleView) : membres, état réel, fiche, responsabilités, repos, activités liées -----------------
  let picker = false, person = 'mathieu', peopleTab = 'TÂCHES', item = 'wood', invTab = 'Objet', clause = '4.1';
  const memberRole = (id, role) => id === 'dylan' ? 'Apprenti, joueur' : id === 'mathieu' ? 'Mentor en prévention' : id === 'aurelien' ? 'Chef de la tribu' : (role || '').split('·')[0].trim();
  function renderPeople() {
    const chars = campaign.data.characters, alive = chars.filter((c) => !campaign.state.dead.includes(c.id)).length;
    body.innerHTML = `<p class="kicker">Écran Peuple</p><h2>La tribu des Crânes Fendus</h2><p class="count">${alive} / ${chars.length} membres</p>`;
    const list = document.createElement('div'); list.className = 'people';
    for (const c of chars) {
      const m = campaign.state.people[c.id], dead = campaign.state.dead.includes(c.id);
      const doing = c.id === 'dylan' ? 'Joueur' : BEHAVIOUR[campaign.brain(c.id)?.behaviour || (dead ? 'DEAD' : 'IDLE')];
      const b = btn(`<b>${esc(c.name)}</b><small>${campaign.memberStatus(c.id)}, ${esc(doing).toLowerCase()}</small><small>${meter(m.competence)}${meter(m.fatigue, 'cold')}</small>`, () => { person = c.id; picker = false; render(); }, (c.id === person ? 'sel ' : '') + (dead ? 'done' : ''));
      list.append(b);
    }
    const c = campaign.character(person), m = campaign.state.people[person], dead = campaign.state.dead.includes(person);
    const tabs = document.createElement('div'); tabs.className = 'tabs';
    for (const t of ['TÂCHES', 'INFORMATIONS', 'RESPONSABILITÉS']) tabs.append(btn(t, () => { peopleTab = t; picker = false; render(); }, t === peopleTab ? 'sel' : ''));
    body.insertAdjacentHTML('beforeend', `<h3>${esc(c.name.toUpperCase())} <small>${esc(memberRole(person, c.role))}</small></h3>`); body.append(tabs);
    if (peopleTab === 'TÂCHES') {
      if (picker) {   // the work that can be given, with the reason it cannot when it cannot
        for (const a of PRODUCTIONS) { const why = campaign.canAssignTask(person, a.id); const b = btn(`<b>${esc(a.title)}</b><small>${why ? esc(why) : `${esc(world.SITES[a.site].label)}, ${a.durationSeconds} s, compétence ${a.minimumCompetence}`}</small>`, () => { if (campaign.queueTask(person, a.id)) picker = false; render(); }, why ? 'done' : ''); body.append(b); }
        body.append(btn('Retour', () => { picker = false; render(); }, 'quiet'));
      } else {
        const all = campaign.tasksOf(person), open_ = all.filter((t) => !['done', 'failed'].includes(t.status)), shown = open_.concat(all.filter((t) => t.status === 'done').slice(-3).reverse());
        const label = { done: 'FAIT', blocked: 'BLOQUÉ', moving: 'EN ROUTE', working: 'EN COURS', queued: 'EN ATTENTE', failed: 'ÉCHOUÉE' };
        for (const t of shown) {
          const a = PRODUCTIONS.find((x) => x.id === t.actionId), pc = t.status === 'done' ? 100 : Math.round(100 * t.workedSeconds / Math.max(1, t.duration));
          body.insertAdjacentHTML('beforeend', `<div class="quest ${t.status === 'done' ? 'done' : 'now'}"><b>${t.status === 'done' ? ico('check', 's') : ''}${esc(a.title)}</b><span>${esc(world.SITES[a.site].label)}, ${pc} % ${meter(pc)} ${label[t.status]}</span>${t.status === 'blocked' ? `<p class="small">${esc(t.reason)}</p>` : ''}</div>`);
          if (!['done', 'failed'].includes(t.status)) body.append(btn(ico('cross', 's') + 'Annuler', () => campaign.cancelTask(t.id), 'quiet'));
        }
        if (!shown.length) body.insertAdjacentHTML('beforeend', `<div class="quest"><b>${person === 'dylan' ? 'DYLAN, CONTRÔLÉ PAR LE JOUEUR' : 'ACTIVITÉ RÉGULIÈRE'}</b><span>${esc(person === 'dylan' ? '' : BEHAVIOUR[campaign.brain(person)?.behaviour || 'IDLE'])}</span></div>`);
        const add = btn('+ Ajouter une tâche', () => { picker = true; render(); }, 'go'); add.disabled = dead || person === 'dylan' || open_.length >= 3; body.append(add);
        if (campaign.feedback && peopleTab === 'TÂCHES') body.insertAdjacentHTML('beforeend', `<p class="fb">${esc(campaign.feedback)}</p>`);
      }
    } else {
      const resp = person === 'aurelien' ? 'Responsabilité : chef de la tribu.' : person === 'mathieu' ? 'Responsabilité : mentor de Dylan et prévention.' : 'Fonction : ' + c.role;
      body.insertAdjacentHTML('beforeend', `<div class="card"><p>${esc(peopleTab === 'RESPONSABILITÉS' ? resp : c.role)}</p><p class="small">${dead ? 'Décédé, aucune affectation possible' : `Vie ${m.life}/100, Énergie ${m.energy}/100, Fatigue ${m.fatigue}/100, Faim ${m.hunger}/100, Moral ${m.morale}/100, Compétence ${m.competence}`}</p><p class="small">État : ${campaign.memberStatus(person)}</p></div>`);
      if (!dead && person !== 'dylan') body.append(btn(m.assignment === 'repos' ? 'Reprendre l’activité' : 'Ordonner un repos', () => campaign.rest(person), 'go'));
    }
    body.insertAdjacentHTML('beforeend', '<p class="count">La tribu : savoir et fatigue</p>'); body.append(list);
  }
  // ---- Carte (TribalMapView) : le village vu de haut, Dylan, l'objectif ; choisir un lieu pose le repère dessus ------
  // the map: the village seen from straight above (the same plate as the minimap, rendered from the scene), the route
  // of the GPS ribbon, the beacons, the villagers, Dylan; zoom with the wheel or the buttons, drag to look around, a
  // place clicked becomes the place to go
  const mv = { cx: null, cz: null, span: 60 };
  function renderMap() {
    const M = world.navMap, A = M?.bounds || { x0: -46, x1: 46, z0: -48, z1: 26 }, S = world.SITES, hero = world.H.hero.group.position, target = world.guide || campaign.nextSite();
    if (mv.cx == null) { mv.cx = hero.x; mv.cz = hero.z; }
    const aspect = 0.72, vw = mv.span, vh = mv.span * aspect, vb = () => `${mv.cx - mv.span / 2} ${mv.cz - mv.span * aspect / 2} ${mv.span} ${mv.span * aspect}`;
    const route = (world.navRoute || []).map(([x, z], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + z.toFixed(1)).join(' ');
    let g = `<svg viewBox="${vb()}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Carte du village vue de dessus">`;
    g += M?.image ? `<image href="${M.image}" x="${A.x0}" y="${A.z0}" width="${A.x1 - A.x0}" height="${A.z1 - A.z0}" preserveAspectRatio="none"/>` : `<rect x="${A.x0}" y="${A.z0}" width="${A.x1 - A.x0}" height="${A.z1 - A.z0}" fill="#c8b48a"/>`;
    if (route) g += `<path d="${route}" fill="none" stroke="#7a2e18" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/><path d="${route}" fill="none" stroke="#ffce60" stroke-width=".5" stroke-dasharray="1.2 .8" stroke-linecap="round"/>`;
    for (const p of Object.values(world.people)) if (!p.dying && !p.h.held) g += `<circle cx="${p.x.toFixed(1)}" cy="${p.z.toFixed(1)}" r=".45" fill="#fbf1de" stroke="#2a1a1e" stroke-width=".12"/>`;
    for (const x of campaign.exposures()) { const sp = S[x.site]; if (sp) g += `<circle cx="${sp.x + 1.6}" cy="${sp.z - 1.2}" r=".8" fill="#e84834" stroke="#fbf1de" stroke-width=".2"/>`; }
    for (const [id, s] of Object.entries(S)) {
      const goal = id === target;
      g += `<g class="site" data-site="${id}" style="cursor:pointer"><circle cx="${s.x}" cy="${s.z}" r="2.2" fill="transparent"/>${goal ? `<circle cx="${s.x}" cy="${s.z}" r="1.6" fill="#ffce60" stroke="#7a2e18" stroke-width=".3"/>` : `<circle cx="${s.x}" cy="${s.z}" r=".7" fill="#2a1a1e" opacity=".7"/>`}${mv.span < 70 ? `<text x="${s.x + 1.2}" y="${s.z - 1.0}" style="font-size:${(mv.span / 46).toFixed(2)}px">${esc(s.label)}</text>` : ''}</g>`;
    }
    g += `<g transform="translate(${hero.x.toFixed(2)} ${hero.z.toFixed(2)}) rotate(${(-world.H.hero.group.rotation.y * 180 / Math.PI + 180).toFixed(0)})"><path d="M0-1.5L1.1 1.1 0 .5-1.1 1.1z" fill="#a83a2a" stroke="#fbf1de" stroke-width=".25"/></g></svg>`;
    body.innerHTML = `<p class="kicker">Écran Carte</p><h2>Le village des Crânes Fendus</h2><div class="bigmap">${g}<div class="zoom"><button class="btn" type="button" data-z="in" aria-label="Zoomer"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3.5v13M3.5 10h13"/></svg></button><button class="btn" type="button" data-z="out" aria-label="Dézoomer"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 10h13"/></svg></button><button class="btn" type="button" data-z="me" aria-label="Revenir sur Dylan"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><circle cx="10" cy="10" r="1.8" fill="currentColor"/></svg></button></div></div><p class="small">La flèche rouge est Dylan, le rond doré la prochaine étape (le ruban y mène), les points rouges les dangers à examiner. Molette ou boutons pour zoomer, glisser pour se déplacer, un lieu choisi devient la destination.</p>`;
    const box = body.querySelector('.bigmap'), svg = box.querySelector('svg'), set = () => svg.setAttribute('viewBox', vb());
    const zoom = (k, fx = 0.5, fy = 0.5) => { const ns = Math.max(14, Math.min(100, mv.span * k)), dx = (fx - 0.5) * (mv.span - ns), dz = (fy - 0.5) * (mv.span - ns) * aspect; mv.span = ns; mv.cx += dx; mv.cz += dz; set(); };
    box.querySelectorAll('[data-z]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); if (b.dataset.z === 'me') { mv.cx = hero.x; mv.cz = hero.z; set(); } else zoom(b.dataset.z === 'in' ? 0.7 : 1.4); }; });
    box.addEventListener('wheel', (e) => { e.preventDefault(); const r = box.getBoundingClientRect(); zoom(e.deltaY < 0 ? 0.85 : 1.18, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); }, { passive: false });
    let drag = null, moved = 0;
    box.addEventListener('pointerdown', (e) => { if (e.target.closest('.zoom')) return; drag = { x: e.clientX, y: e.clientY, cx: mv.cx, cz: mv.cz }; moved = 0; box.setPointerCapture?.(e.pointerId); box.style.cursor = 'grabbing'; });
    box.addEventListener('pointermove', (e) => { if (!drag) return; const r = box.getBoundingClientRect(), k = mv.span / r.width; moved = Math.hypot(e.clientX - drag.x, e.clientY - drag.y); mv.cx = drag.cx - (e.clientX - drag.x) * k; mv.cz = drag.cz - (e.clientY - drag.y) * k; set(); });
    box.addEventListener('pointerup', () => { drag = null; box.style.cursor = ''; });
    body.querySelectorAll('.site').forEach((el) => { el.onclick = () => { if (moved > 6) return; world.guide = el.dataset.site; render(); }; });
    if (world.guide) body.append(btn('Revenir à l’objectif de la quête', () => { world.guide = null; render(); }));
  }
  // ---- Inventaire (TribalInventoryView) : le sac, l'objet choisi, l'atelier et les réserves de Neila -------------------
  function renderInventory() {
    const st = campaign.state, nearShop = world.near('atelier_silex'), nearStore = world.near('stockage');
    body.innerHTML = `<p class="kicker">Écran Inventaire</p><h2>Mes objets</h2>`;
    const grid = document.createElement('div'); grid.className = 'bag';
    for (const it of ITEMS) grid.append(btn(`<b>${esc(it.name)}</b><span>${campaign.quantity(it.id)}</span>`, () => { item = it.id; render(); }, (it.id === item ? 'sel ' : '') + (campaign.quantity(it.id) ? '' : 'done')));
    body.append(grid);
    const tabs = document.createElement('div'); tabs.className = 'tabs';
    for (const t of ['Objet', 'Atelier', 'Réserve']) tabs.append(btn(t.toUpperCase(), () => { invTab = t; render(); }, t === invTab ? 'sel' : ''));
    body.append(tabs);
    if (invTab === 'Objet') {
      const it = ITEMS.find((x) => x.id === item), extra = item === 'tool' ? `<br><br>État : ${st.equipped === 'tool' && st.resources.tool > 0 ? 'équipée dans la main' : 'non équipée'}.<br>L’outil ne valide pas à lui seul une mesure de prévention.` : '';
      body.insertAdjacentHTML('beforeend', `<div class="card"><p><b>${esc(it.name.toUpperCase())}</b> (disponible : ${campaign.quantity(item)})</p><p class="small">${esc(it.description)}${extra}</p></div>`);
      if (item === 'food') body.append(btn('Utiliser', () => campaign.useItem('food'), 'go'));
      else if (item === 'tool') body.append(btn(st.equipped === 'tool' ? 'Ranger l’outil' : 'Équiper', () => campaign.useItem('tool'), 'go'));
      else if (item === 'notebook' || item === 'evidence') body.append(btn('Consulter', () => open('journal'), 'go'));
      else body.append(btn('Voir les recettes', () => { invTab = 'Atelier'; render(); }));
      body.insertAdjacentHTML('beforeend', `<p class="small">Dylan : nourriture ${Math.round(st.player.food)}, énergie ${Math.round(st.player.energy)}, fatigue ${Math.round(st.player.fatigue)}</p>`);
    } else if (invTab === 'Atelier') {
      for (const r of RECIPES) {
        const why = campaign.craftCheck(r, nearShop);
        body.insertAdjacentHTML('beforeend', `<div class="card"><p><b>${esc(r.title)}</b></p><p class="small">${r.costs.map((x) => x.amount + ' ' + ITEMS.find((i) => i.id === x.id).name.toLowerCase()).join(', ')}, ${r.durationSeconds} s, compétence ${r.minimumCompetence}<br>${why ? esc(why) : 'Conditions réunies.'}</p></div>`);
        const b = btn(nearShop ? 'Fabriquer' : 'Rejoindre l’atelier', () => { if (nearShop) campaign.craft(r.id, true); else { world.guide = 'atelier_silex'; close(); } }, why && nearShop ? '' : 'go'); b.disabled = !!why && nearShop; body.append(b);
      }
    } else {
      body.insertAdjacentHTML('beforeend', `<div class="card"><p><b>RÉSERVES DE NEILA</b></p><p class="small">Stockage du village, transfert sur place${nearStore ? '' : ', rejoins le stockage pour transférer'}</p><p class="small">${ITEMS.filter((i) => ['wood', 'stone', 'flint', 'fiber', 'food', 'tool'].includes(i.id)).map((i) => `${i.name} : ${st.reserve[i.id] || 0}`).join(', ')}</p></div>`);
      const row = document.createElement('div'); row.className = 'choices sort';
      row.append(btn('Prendre 1 ' + esc(ITEMS.find((i) => i.id === item).name.toLowerCase()), () => campaign.transfer(item, 1, false, false, nearStore)), btn('Déposer 1', () => campaign.transfer(item, 1, true, false, nearStore)),
        btn('Toute la réserve', () => campaign.transfer(item, 0, false, true, nearStore)), btn('Tout le sac', () => campaign.transfer(item, 0, true, true, nearStore)));
      body.append(row);
    }
    if (campaign.feedback && invTab !== 'Objet') body.insertAdjacentHTML('beforeend', `<p class="fb">${esc(campaign.feedback)}</p>`);
  }
  // ---- Technologie (TribalKnowledgeView) : l'arbre des notions par phase, missions liées, prérequis, savoir -----------
  function renderTech() {
    body.innerHTML = `<p class="kicker">Écran Technologie</p><h2>Les savoirs de la tribu</h2><p class="count">Fragments de savoir : ${campaign.state.resources.knowledge}</p>`;
    const tree = document.createElement('div'); tree.className = 'tree';
    for (const phase of ['Planifier', 'Agir', 'Vérifier', 'Améliorer']) {
      const col = document.createElement('div'); col.innerHTML = `<p class="kicker">${phase.toUpperCase()}</p>`;
      for (const k of CLAUSES.filter((x) => x.phase === phase)) { const pr = campaign.clauseProgress(k.id); col.append(btn(`${esc(k.id)} ${esc(k.title)}${meter(pr * 100)}`, () => { clause = k.id; render(); }, (k.id === clause ? 'sel ' : '') + (pr >= 1 ? 'ok' : ''))); }
      tree.append(col);
    }
    body.append(tree);
    const k = CLAUSES.find((x) => x.id === clause), qs = campaign.clauseQuests(clause), chain = campaign.data.quests;
    const prereq = [...new Set(qs.map((q) => chain[chain.indexOf(q) - 1]).filter(Boolean))].map((q) => q.title);
    body.insertAdjacentHTML('beforeend', `<div class="card"><p><b>${esc(k.id)} ${esc(k.title)}</b></p><p class="small">${esc(campaign.clauseStatus(clause))}</p>
      <p class="small"><b>MISSIONS LIÉES</b><br>${qs.length ? qs.map((q) => (campaign.clauseVerified(q, clause) ? 'Vérifiée : ' : 'À vérifier : ') + esc(q.title)).join('<br>') : 'Aucune mission dans cette campagne.'}</p>
      <p class="small"><b>PRÉREQUIS</b><br>${prereq.length ? prereq.map(esc).join('<br>') : 'Aucun'}</p>
      ${clause === '4.1' || clause === '4.2' ? '<p class="small">Amd 1:2024, examine la pertinence du changement climatique et les attentes associées pour les activités de la tribu.</p>' : ''}
      <p class="small">Une mesure construite doit encore être contrôlée. Les titres sont des repères pédagogiques ; ils ne constituent pas une certification.</p></div>`);
    if (qs.length) body.append(btn('Voir la mission liée', () => open('quest'), 'go'));
  }

  function render() {
    const activityId = mode === 'activity' && !campaign.guideOpen() ? campaign.current?.id : null;
    const boardClasses = {
      [CONTEXT_PARTIES]: 'parties-board',
      [FIRE_PLAN]: 'fire-plan-board',
      [FIRE_DEBRIEF]: 'fire-debrief-board',
      [PERFORMANCE_BOARD]: 'performance-board',
      [AUDIT]: 'audit-board',
      [REVIEW]: 'review-board',
      [CORRECTIVE]: 'cycle-board',
      [IMPROVE]: 'cycle-board',
    };
    const board = boardClasses[activityId];
    const contextBoard = activityId === CONTEXT_SORT || !!benches[activityId] || !!board;
    const scroll = board && root.classList.contains(board) ? body.scrollTop : 0;
    redrawThreads = null;
    root.classList.toggle('context-board', contextBoard);
    for (const name of Object.values(boardClasses)) root.classList.toggle(name, board === name);
    document.body.classList.toggle('context-playing', contextBoard);
    root.classList.toggle('survey-walk', surveyWalk());
    document.body.classList.toggle('survey-roaming', surveyWalk());
    root.classList.toggle('evacuation-walk', evacuationWalk());
    if (mode !== 'duel') { fightEl.hidden = true; root.classList.remove('away', 'full'); document.body.classList.remove('dueling'); }
    if (mode === 'activity') renderActivity(); else if (mode === 'duel') renderDuel(); else if (mode === 'dialogue') renderDialogue(); else if (mode === 'death') renderDeath(); else if (mode === 'ending') renderEnding();
    else if (mode === 'quest') renderQuests(); else if (mode === 'journal') renderJournal();
    else if (mode === 'people') renderPeople(); else if (mode === 'map') renderMap(); else if (mode === 'inventory') renderInventory(); else if (mode === 'tech') renderTech();
    for (const h of body.querySelectorAll('h2')) cutLetters(h);   // titles cut out letter by letter
    fit();
    if (board) body.scrollTop = scroll;
    if (activityId === CONTEXT_PARTIES) redrawThreads?.();
    markX();
  }
  // never a scroll bar: a sheet whose content would overflow is set a little smaller until it fits
  function fit() { body.style.zoom = ''; if (root.classList.contains('context-board') || surveyWalk() || evacuationWalk()) return; let k = 1; while (k > 0.62 && body.scrollHeight > body.clientHeight + 2) { k -= 0.05; body.style.zoom = k; } }
  addEventListener('resize', () => { if (mode) { fit(); redrawThreads?.(); } });

  // ---- keys: E acts, arrows during the briefing move the lanes, J K L Espace in the duel; WASD blocked behind a modal -
  addEventListener('keydown', (e) => {
    if ($('intro') && !$('intro').hidden) return;
    const k = e.code;
    if (mode === 'duel' && campaign.duel.s?.phase === 'combat') {
      const d = campaign.duel;
      if (k === 'KeyJ') d.attack(false); else if (k === 'KeyK') d.attack(true); else if (k === 'KeyL') d.guard(); else if (k === 'Space') d.jump(); else if (k === 'KeyE') d.openQuestion();
      e.stopImmediatePropagation(); e.preventDefault(); return;
    }
    if (mode === 'activity' && campaign.current?.mode === 'briefing' && (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'KeyA' || k === 'KeyD')) { campaign.moveLane(k === 'ArrowLeft' || k === 'KeyA' ? -1 : 1); e.stopImmediatePropagation(); e.preventDefault(); return; }
    if ((k === 'KeyE' || k === 'Enter') && (!mode || ((surveyWalk() || evacuationRound()) && (k === 'KeyE' || e.target === document.body)))) { act(); e.preventDefault(); return; }
    if (!mode && (k === 'KeyI' || k === 'KeyM')) { open(k === 'KeyI' ? 'inventory' : 'map'); return; }
    if (k === 'Escape' && mode && mode !== 'dialogue' && mode !== 'death') { if (mode === 'activity') suspend(); else if (mode === 'duel') { campaign.duel.close(); close(); } else close(); return; }
    if ((modal() || (surveyWalk() && e.target instanceof HTMLSelectElement)) && /^(Key[WASD]|Arrow)/.test(k)) e.stopImmediatePropagation();
  }, true);
  $('prompt').onclick = act;
  for (const [id, m] of [['btn-people', 'people'], ['btn-map', 'map'], ['btn-inventory', 'inventory'], ['btn-tech', 'tech'], ['btn-quests', 'quest'], ['btn-journal', 'journal']]) $(id).onclick = () => open(m);

  let refresh = 0, lastNow = 0;
  installRelief(campaign, world, { resetClock() { lastNow = 0; } });
  hud();
  return {
    resetClock() { lastNow = 0; },
    step(dt) {
      if (world.H.training) return;
      // the game's clocks follow real time: when the frame rate drops, the render step is clamped and a timed
      // mini-game would run in slow motion; a fixed-step capture (no real time passing) keeps its own steps
      const now = performance.now(); dt = Math.max(dt, lastNow ? Math.min(0.25, (now - lastNow) / 1000) : dt); lastNow = now;
      campaign.tick(dt); campaign.duel.tick(dt); stepLanes(dt);
      if (mode === 'duel' && !fightEl.hidden && campaign.duel.s) fightHud(campaign.duel.s);   // the fight's bars and its call follow every frame
      if (campaign.state.dialogue && mode !== 'dialogue') open('dialogue');
      if (campaign.state.ending && !campaign.state.flags['ending:seen'] && !mode && !document.body.classList.contains('cine-on')) open('ending');   // the end, once its cinematic is over
      const w = campaign.state.working; $('work').hidden = !w; if (w) $('work').querySelector('i').style.width = ((1 - w.left / w.total) * 100) + '%';
      const a = campaign.current;
      stepEvacuation();
      // timers and the duel's bars: redrawn ~3 times a second (rebuilding buttons every frame would swallow clicks)
      // the panel is redrawn only when the game's state changes (campaign.on): redrawing it on a clock replaced the buttons
      // under the pointer and clicks were lost; on the clock only the sun-stone timer is updated, in place
      if ((refresh += dt) > 0.3) { refresh = 0; hud(); updateRollCall();
        if (mode === 'activity' && a?.duration && !campaign.guideOpen()) { const t = body.querySelector('.timer'), pr = campaign.progress(a.id), tl = Math.max(0, a.duration - pr.seconds); if (t) t.innerHTML = fuse(tl / a.duration, tl, `Il reste ${Math.ceil(tl)} secondes`, a.id, 92); } }
      if (surveyWalk() || !surveyLayer.hidden) surveyMarkers();
      if ((markerUpdate -= dt) <= 0) { prompt(); markerUpdate = 0.06; }
    },
    open, close, act, get evacuationActive() { return !!evacuationRound(); },
    get evacuationTarget() {
      const exercise = evacuationRound();
      if (exercise?.phase !== 'travel') return null;
      if (exercise.checkpoint) return world.SITES[GATHERING];
      const route = EVACUATION_ROUTES[exercise.route];
      return { x: route.point[0], z: route.point[1], label: route.label };
    },
    get surveyActive() { return surveying(); }, get surveyWalk() { return surveyWalk(); },
    get surveyFocus() {
      if (!surveying() || surveyWalk()) return null;
      const card = campaign.current.cards[campaign.progress(FIELD_SURVEY).card];
      return card ? surveyPoint(card.id, world.SITES) : null;
    },
    get mode() { return mode; },
  };
}
