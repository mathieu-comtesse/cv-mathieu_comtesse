// THALEOLITHIC : papier : le village des Crânes Fendus en pop-up de carton (skill papercraft). Seul le rendu change :
// la campagne, les quêtes, les mini-jeux et les contenus ISO 45001 sont ceux du jeu Unity (campaign.js + ses données).
//
// PAPER SPEC ---------------------------------------------------------------------------------------------------------
// BRIEF    le village préhistorique de l'écran d'accueil du jeu : crépuscule pourpre et orangé, pins rouge sang, huttes de
//          peaux sur arceaux d'os de mammouth, feu de camp, grand menhir veillé par un ancien, rivière, mammouths.
// PALETTE  sol herbe sèche #b9a06a / terre battue #c79a6a ; pins #b8402e #8e2f2a ; peaux #8a5a3a ; os #ead9b8 ;
//          menhir #8f8aa0 ; rivière #6f7fb0 ; accent feu #f0a040 ; encre #2a1a1e ; ombre prune #6a3048.
// LIGHT    soleil bas et orangé (golden hour) venant de la gauche, remplissage mauve, ombres prune, feux qui éclairent.
// TYPES    dômes en tranches (huttes cousues), croix (pins, flammes, fumée), cartes (habitants, palissade, ateliers,
//          greniers, séchoirs), menhir taillé et cromlech, eau imprimée (rivière), voiles (crêtes du fond).
// PLAN     une enceinte ovale de pieux autour de la place du foyer ; huttes en anneau ; sanctuaire au nord ; métiers à
//          l'ouest, réserves à l'est ; porte au sud ; le village change avec les chapitres et les choix (STAGES).
import { createDuelPixels } from './duel-pixels.js';
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, clusterLayout, boxFold, paperMaterial } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import { faceCanvas } from './dylan-face.js';
import { MENHIR_QUEST } from './campaign.js';
import { EVACUATION_ROUTES } from './evacuation.js';
import { PROFILE, DEFAULT, GESTURE, PROPS, dress, dressTop } from './characters.js';
import { BEASTS, HERDS, PIECES, PLANTS } from './fauna.js';
import { createWild, WILD } from './wild.js';

export const C = {
  ground: '#a6a274', dirt: '#c8a47c', grassA: '#9a9a66', grassB: '#aca676', pine: '#b8402e', pineDeep: '#8e2f2a', trunk: '#4a2c24',
  hide: '#8a5a3a', hideB: '#a0683e', bone: '#ead9b8', stone: '#8f8aa0', stoneB: '#a39cb0', water: '#6f7fb0', fire: '#f0a040',
  ink: '#2a1a1e', skin: '#d9a07a', skinB: '#b97a54', hair: '#3a2418', ochre: '#c98a3a', red: '#a83a2a', moss: '#7a8a4a',
};
const sh = P2.shade, rgba = P2.rgba, D = P2.draw2;
const CREPUSCULE = { key: '#ffbe8a', ki: 2.7, dir: [-0.85, 0.48, 0.5], fill: '#8a7ab8', fi: 1.0, sky: '#c8a0c8', skyG: '#6a4a5a', si: 0.55, leak: '#6a3048', wrap: 0.35, glow: 1.0, lamp: 5,
  post: { exposure: 0.9, tint: [1.0, 0.98, 1.02], saturation: 0.95, haze: '#c89aa8', hazeStart: 30, hazeEnd: 90, hazeAmount: 0.3, vignette: 0.08, vignetteColor: '#2a1830', shadowTint: '#3a2040' } };

// ---- the village plan: a palisaded oval round a hearth square ------------------------------------------------------
// the square and its great hearth in the middle; a ring of huts with their doors on the square; the chief's hut to the
// north-west; the sanctuary of the Grand Menhir at the far end; the trades to the west (flint, wood), the stores to the
// east, the infirmary by the gate; a palisade all round, a gate to the south (the gathering point just outside) and two
// gaps, toward the hunting clearing and the quarry; the river beyond the east wall.
export const SITES = {
  foyer: { x: 0, z: -5, label: 'Le foyer' }, grand_menhir: { x: 0, z: -18, label: 'Le Grand Menhir' }, rassemblement: { x: 12, z: 10, label: 'Point de rassemblement' },
  atelier_silex: { x: -15, z: -2, label: 'L’atelier de silex' }, pierre_carriere: { x: 22, z: -28, label: 'La carrière' }, stockage: { x: 14, z: -6, label: 'Le stockage' },
  chasse_clairiere: { x: -22, z: -29, label: 'La clairière de chasse' }, habitations: { x: 13, z: -17, label: 'Les habitations' },
  aurelien: { x: -4, z: -10, label: 'Aurélien' }, mathieu: { x: 5, z: -2, label: 'Mathieu' }, lorette: { x: -11, z: -11.4, label: 'Lorette' },
  nork: { x: -11, z: -20, label: 'Ouways' }, alban: { x: 5, z: -17, label: 'Alban' },
  repos: { x: -8, z: 4, label: 'L’infirmerie' }, bois_construction: { x: -19, z: -11, label: 'Bûcherons' },
  berge_observation: { x: 27.8, z: -12.5, label: 'La berge' }, cimetiere: { x: 21.5, z: 14, label: 'Le cimetière' },
};
export const WALL = { cx: 0, cz: -9, rx: 25, rz: 17.5, gates: [[0, 0.13], [2.41, 0.15], [-2.44, 0.15]] };   // angle 0 = south (toward the camera)
// where each villager stands (the givers stand on their own site)
const HOME = { aurelien: 'aurelien', mathieu: 'mathieu', lorette: 'lorette', nork: 'nork', alban: 'alban', georges: [-13, 0], eliott: [-20, -25], mathilde: [-5.2, 3.9],
  milena: [26.6, -6.2], neila: [16.5, -3.5], orok: [-2.5, -1.5], brok: [-17, 0.5], tarek: [-21, -8.5], uma: [10.5, -20], kora: [-24, -26], sila: [-3.5, 0], varg: [7, 8], grumb: [-6, -19.6], petit_os: [1.5, 0] };

const LOOK = {   // tunic, trim, hair, a prop: each villager in their own colours
  milena: ['#5a6a8a', '#c8d0e8', '#3a2418', null], aurelien: ['#7a3a2a', '#e0b04a', '#5a3a28', null], mathieu: ['#4a6a6a', '#ead9b8', '#2a1a12', 'tablette'], lorette: ['#8a5a8a', '#ead9b8', '#6a2a1a', null],
  nork: ['#5a6a8a', '#e0b04a', '#2a1a12', 'pinceau'], alban: ['#ead9b8', '#8a5a3a', '#d8d0c0', 'baton'], georges: ['#8a6a3a', '#3a2a1a', '#3a2a1a', 'masse'],
  eliott: ['#5a7a4a', '#c98a3a', '#4a2a18', 'lance'], mathilde: ['#c8c0a0', '#a83a2a', '#7a3a1a', null], neila: ['#a0683e', '#4a6a6a', '#1a1210', null],
  orok: ['#6a4a3a', '#f0a040', '#2a1a12', null], brok: ['#7a5a4a', '#ead9b8', '#4a3a2a', null], tarek: ['#5a4a2a', '#c98a3a', '#2a1a12', 'hache'],
  uma: ['#8a7a5a', '#a83a2a', '#5a2a1a', null], kora: ['#7a6a4a', '#ead9b8', '#8a4a1a', 'lance'], sila: ['#a07a5a', '#f0a040', '#3a2418', null],
  varg: ['#4a3a3a', '#a83a2a', '#1a1210', 'lance'], grumb: ['#d8d0c0', '#6a4a8a', '#e8e0d0', 'baton'], petit_os: ['#c98a3a', '#ead9b8', '#3a2418', null],
};

export function buildVillage(campaign) {
  const H = createHarness({ ground: C.ground, stock: '#f6ecdc', mood: 'crepuscule', moods: { crepuscule: CREPUSCULE }, play: true, clickFold: false,
    view: innerWidth < innerHeight ? { pitch: 47, dist: 78, target: [2, 1.5, -7], follow: [-1.5, -8] } : { pitch: 47, dist: 62, target: [0, 1.5, -8], follow: [0, -2.5] },   // Dylan a little below the middle of the frame (the default framing kept him at its bottom edge)
    walkArea: { x0: -58, x1: 58, z0: -53, z1: 33 } });   // the wild reaches the mountains' feet
  const { walk } = H;
  const FIRES = [], TREES = [];   // the flames that flicker (three prints shown in turn), the pines the wind bends
  let rnd = P2.rng(301);
  const between = (a, b) => a + rnd() * (b - a);
  const base2 = (P, c, k = 0.1, felt = 0.5) => { P.gradient(sh(c, k), sh(c, -k), 0.5); P.felt(felt); };
  const shadeIn = (P, c, a = 0.35) => P.innerShade(sh(c, -0.6), { alpha: a, blurPx: 8 });
  const RIVER = P2.pathLine([[37.5, -62], [36, -40], [32, -28], [34, -16], [30.5, -4], [33, 8], [30, 20], [29, 38]], { step: 0.6 });
  // the palisade's oval: a point at angle a (0 = south), whether a point lies on the wall line, inside, in a gap
  const wallAt = (a, k = 1) => [WALL.cx + WALL.rx * k * Math.sin(a), WALL.cz + WALL.rz * k * Math.cos(a)];
  const ovalE = (x, z) => Math.hypot((x - WALL.cx) / WALL.rx, (z - WALL.cz) / WALL.rz);
  const angleOf = (x, z) => Math.atan2((x - WALL.cx) / WALL.rx, (z - WALL.cz) / WALL.rz);
  const inGap = (a) => WALL.gates.some(([g, w]) => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) < w);

  // ---- the printed ground: dry grass, the beaten square, paths, the wall's ditch, garden plots, the river -----------
  const PATHS = [[[0, 11], [0, 4], [0, -5]], [[0, -5], [0, -12], [0, -18]], [[0, -5], [-7, -3], [-15, -2], [-19, -11]], [[0, -5], [7, -4], [14, -6], [13, -17]],
    [[0, 11], [6, 11.2], [12, 10]], [[0, 2], [-8, 4]],   // to the gathering point through the gate, never through the stakes
    // trails beyond the stakes: through the north-west gap to the western clearings, north from the hunt and the quarry, south from the gate
    [[-22, -29], [-30, -33], [-37, -25], [-39, -14]], [[-22, -29], [-14, -37]], [[22, -28], [28, -37]], [[0, 11], [-6, 18], [-20, 21], [-35, 9]], [[12, 10], [20, 13]], [[-39, -14], [-38, 2]], [[13, -17], [18, -22], [22, -28]], [[-19, -11], [-19, -21], [-22, -29]], [[0, -18], [-6, -19], [-11, -20]], [[0, -5], [-4, -9], [-11, -11.4]],
    [[18, -22], [21, -25.5], [26, -20], [27.8, -12.5]]];   // to the bank by the north-east gap (no gate on the river side)
  H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, bandOf, drifts, water }) => {
    washes([C.grassA, C.grassA, C.grassB, '#b8a77a']);
    // inside the wall the grass is trodden paler; the square is beaten earth; a ditch runs outside the stakes
    torn(Array.from({ length: 60 }, (_, i) => wallAt(i / 60 * 6.283, 0.98)), rgba('#c2b080', 0.55));
    torn(Array.from({ length: 40 }, (_, i) => { const a = i / 40 * 6.283; return [SITES.foyer.x + Math.cos(a) * 8.5 * (1 + 0.06 * Math.sin(a * 3)), SITES.foyer.z + Math.sin(a) * 5.8]; }), rgba(C.dirt, 0.9));
    torn(Array.from({ length: 30 }, (_, i) => { const a = i / 30 * 6.283; return [Math.cos(a) * 6, -21 + Math.sin(a) * 4.2]; }), rgba('#b89a78', 0.75));   // the sanctuary
    g.strokeStyle = rgba('#6a5a3a', 0.35); g.lineWidth = 1.1 * ppu; g.beginPath();
    for (let i = 0; i <= 120; i++) { const [x, z] = wallAt(i / 120 * 6.283, 1.035); i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)); } g.stroke();
    for (const pl of PATHS) torn(bandOf(P2.pathLine(pl, { step: 0.5 }).pts, 1.15), rgba('#d8b483', 0.85));
    // ash rings under the hearths, chips by the flint workshop, sawdust at the woodcutters'
    for (const [x, z, rr] of [[SITES.foyer.x, SITES.foyer.z, 2.1], [-11, -4.6, 1.3]]) { g.fillStyle = rgba('#5a4a44', 0.55); g.beginPath(); g.ellipse(X(x), Z(z), rr * ppu, rr * 0.75 * ppu, 0, 0, 7); g.fill(); }
    for (let k = 0; k < 160; k++) { const x = SITES.atelier_silex.x + (r() - 0.5) * 4, z = SITES.atelier_silex.z - 1.4 + (r() - 0.5) * 2.4; g.fillStyle = rgba(r() < 0.5 ? '#8f8aa0' : '#d8d0e0', 0.8); g.fillRect(X(x), Z(z), 0.12 * ppu, 0.08 * ppu); }
    for (let k = 0; k < 220; k++) { const x = SITES.bois_construction.x + (r() - 0.5) * 4.5, z = SITES.bois_construction.z - 1 + (r() - 0.5) * 3; g.fillStyle = rgba('#e0c08a', 0.7); g.fillRect(X(x), Z(z), 0.1 * ppu, 0.06 * ppu); }
    // garden plots behind the huts: rows of sprouts
    for (const [x0, z0] of [[17, 1], [-21, 1.5], [8, -27]]) for (let row = 0; row < 5; row++) for (let k = 0; k < 9; k++) { g.fillStyle = rgba(k % 2 ? '#6a7a3a' : '#8a9a4a', 0.9); g.beginPath(); g.ellipse(X(x0 + k * 0.55), Z(z0 + row * 0.7), 0.16 * ppu, 0.1 * ppu, 0, 0, 7); g.fill(); }
    water(bandOf(RIVER.pts, 3.2), { colors: [C.water, null], rim: '#e8d8b4', rimPts: bandOf(RIVER.pts, 3.75), marks: 'none' });   // one bed: its bank follows the course (a deep band's torn edges drew a second bed)   // its strokes flow on a ribbon above (below)
    drifts((x, y) => { g.strokeStyle = rgba(r() < 0.5 ? '#8a8a4a' : '#a09a5a', 0.75); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 5 - r() * 5); g.stroke(); if (r() < 0.12) { g.fillStyle = r() < 0.5 ? '#c86a8a' : '#e0c050'; g.beginPath(); g.arc(x, y - 6, 1.7, 0, 7); g.fill(); } }, { n: 12000 });
    for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283, x = SITES.rassemblement.x + Math.cos(a) * 2.8, z = SITES.rassemblement.z + Math.sin(a) * 2.2; g.fillStyle = '#efe4cc'; g.beginPath(); g.ellipse(X(x), Z(z), 0.32 * ppu, 0.22 * ppu, 0, 0, 7); g.fill(); }
  }, { seed: 12 });
  // the river can be waded, slowly, waist-deep: the sarcosuchus hunts whoever tries (wild.js)
  const inRiver = (x, z) => RIVER.dist(x, z) < 2.8;
  H.drag = (x, z) => (inRiver(x, z) ? 0.38 : 1);
  walk.block((x, z) => Math.abs(ovalE(x, z) - 1) < 0.035 && !inGap(angleOf(x, z)));   // the palisade, but its gate and gaps

  // ---- pieces ------------------------------------------------------------------------------------------------------
  const pine = (h = between(8, 11)) => {
    const w = h * 0.42, r = P2.rng(Math.floor(rnd() * 1e6)), tiers = 5;
    const pts = P2.roughen(P2.fromDrawing((g) => { D.rect(g, -0.25, 0, 0.5, h * 0.3); for (let k = 0; k < tiers; k++) { const y = h * (0.18 + k * 0.16), ww = w * (1 - k * 0.17); D.poly(g, [[-ww / 2, y], [ww / 2, y], [0, y + h * 0.3]]); } }, { w: w + 1.2, h: h * 1.25, name: 'pine' }), rnd);
    return [pts, (P) => {
      base2(P, C.pine, 0.12);
      for (let k = 0; k < tiers; k++) { const y = h * (0.18 + k * 0.16), ww = w * (1 - k * 0.17); P.layer((g) => { g.fillStyle = sh(k % 2 ? C.pine : C.pineDeep, 0.05 * k); D.poly(g, [[-ww / 2, y], [ww / 2, y], [0, y + h * 0.3]]); }, C.pine, { rim: 0.6 }); }
      P.layer((g) => { g.fillStyle = C.trunk; D.rect(g, -0.25, 0, 0.5, h * 0.2); }, C.trunk);
      P.layer((g) => { for (let k = 0; k < 14; k++) { g.fillStyle = k % 3 ? '#e07a3a' : '#f0b050'; P2.fillLeaf(g, (r() - 0.5) * w * 0.6, h * (0.25 + r() * 0.6), w * 0.12, -Math.PI / 2 + (r() - 0.5), 0.3); } }, '#e07a3a');
      shadeIn(P, C.pine, 0.3);
    }];
  };
  const rock = (w = between(2.4, 3.8)) => {
    const pts = P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.6, lobes: 3, depth: 0.12 }), rnd, { amp: w * 0.03 });
    return [pts, (P) => { const { box } = P; base2(P, C.stone, 0.12); P.layer((g) => { g.fillStyle = sh(C.stone, -0.2); g.beginPath(); g.moveTo(box.x0 + box.w * 0.55, box.y1 + 1); g.lineTo(box.x1 + 1, box.y0 + box.h * 0.4); g.lineTo(box.x1 + 1, box.y0 - 1); g.lineTo(box.x0 + box.w * 0.4, box.y0 - 1); g.closePath(); g.fill(); }, sh(C.stone, -0.2), { lip: 0.7 }); P.layer((g) => { for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? C.moss : '#a0a060'; D.ell(g, box.x0 + box.w * (0.2 + rnd() * 0.6), box.y1 - box.h * 0.1, w * 0.07, w * 0.04); } }, C.moss); shadeIn(P, C.stone, 0.35); }];
  };
  const tuft = () => P2.drawnPiece((g, ink) => { const r = P2.rng(7); g.fillStyle = ink('#9a9a4a'); for (let k = 0; k < 7; k++) P2.fillLeaf(g, (k - 3) * 0.12, 0.05, 0.9 + r() * 0.4, Math.PI / 2 + (k - 3) * 0.25, 0.26); g.fillStyle = ink('#c86a8a', 'print'); D.ell(g, -0.2, 1.0, 0.09, 0.09); D.ell(g, 0.25, 0.9, 0.09, 0.09); }, { w: 2.4, h: 1.5, name: 'tuft' });
  const logs = () => P2.drawnPiece((g, ink) => { for (let k = 0; k < 3; k++) { g.fillStyle = ink(sh('#7a4a2a', k * 0.06)); D.rect(g, -1.1 + k * 0.15, k * 0.36, 2.2, 0.4, 0.18); g.fillStyle = ink('#e0b080', 'print'); D.ell(g, 1.0 + k * 0.15, k * 0.36 + 0.2, 0.14, 0.14); } }, { w: 3.2, h: 1.5, name: 'logs' });
  const pots = () => P2.drawnPiece((g, ink) => { for (const [x, s, c] of [[-0.7, 1, '#b8683a'], [0.2, 1.25, '#a0583a'], [0.9, 0.85, '#c88a4a']]) { g.fillStyle = ink(c); D.ell(g, x, 0.5 * s, 0.42 * s, 0.5 * s); D.rect(g, x - 0.2 * s, 0.85 * s, 0.4 * s, 0.25 * s, 0.05); g.fillStyle = ink(C.ink, 'print'); D.rect(g, x - 0.4 * s, 0.5 * s, 0.8 * s, 0.05 * s); } }, { w: 2.6, h: 1.5, name: 'pots' });
  // a dome hut: hide slices sewn from skins (seams, patches), cream bone arches, smoke-hole poles, and on the front
  // slice the doorway framed by two tusks, a half-drawn curtain and the household's mark (hands, zigzag, a skull)
  const hut = (x, z, r = 2.8, { hide = C.hide, mark = 'hands', open = true, held = false, solid = true } = {}) => {
    const R = P2.rng(Math.floor(x * 131 + z * 17 + 999));
    const slice = (k, n) => (P) => {
      const { box } = P, hc = sh(hide, -0.08 + k * 0.05); base2(P, hc, 0.1);
      P.marks('hatch', { color: sh(hide, -0.35), alpha: 0.3, size: 0.06, angle: 0.4 });
      P.layer((g) => { for (let p = 0; p < 3; p++) { g.fillStyle = sh(hide, (R() - 0.5) * 0.3); D.rect(g, box.x0 + box.w * (0.15 + R() * 0.6), box.y0 + box.h * (0.15 + R() * 0.5), box.w * 0.16, box.h * 0.16, 0.05); } }, hc, { lip: 0.6 });
      P.draw((g) => { g.strokeStyle = rgba(C.bone, 0.75); g.lineWidth = 0.07; g.setLineDash([0.18, 0.14]); for (const s of [-0.33, 0.33]) { g.beginPath(); g.moveTo(s * box.w, box.y0); g.quadraticCurveTo(s * box.w * 0.6, box.y1 * 0.8, 0, box.y1); g.stroke(); } g.setLineDash([]); });
      P.layer((g) => { g.strokeStyle = C.bone; g.lineWidth = 0.3; for (const s of [-0.62, 0, 0.62]) { g.beginPath(); g.ellipse(s * box.w * 0.5, box.y0, box.w * 0.24, box.h * 0.95, 0, Math.PI, 0, true); g.stroke(); } }, C.bone);
      if (k === n - 1 && open) {
        const dw = Math.min(1.1, box.w * 0.2), dh = Math.min(2.3, box.h * 0.62);
        P.layer((g) => { g.strokeStyle = C.bone; g.lineWidth = 0.34; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * (dw + 0.35), box.y0); g.quadraticCurveTo(s * (dw + 0.55), box.y0 + dh, -s * 0.15, box.y0 + dh + 0.55); g.stroke(); } }, C.bone, { rim: 0.6 });
        P.layer((g) => { g.fillStyle = '#2a1a1e'; g.beginPath(); g.ellipse(0, box.y0, dw, dh, 0, Math.PI, 0, true); g.fill(); }, '#2a1a1e', { lip: 0 });
        P.layer((g) => { g.fillStyle = sh(hide, -0.25); D.poly(g, [[-dw, box.y0], [-dw * 0.2, box.y0], [0.1, box.y0 + dh * 0.95], [-dw * 0.6, box.y0 + dh * 0.8]]); }, sh(hide, -0.25));
        P.layer((g) => {
          g.fillStyle = mark === 'skull' ? C.bone : mark === 'zigzag' ? '#e0a24a' : '#c84a2a';
          if (mark === 'hands') for (const [hx, hy] of [[-box.w * 0.3, box.y0 + box.h * 0.45], [box.w * 0.28, box.y0 + box.h * 0.5]]) { D.ell(g, hx, hy, 0.22, 0.26); for (let f = 0; f < 5; f++) { const a = -0.9 + f * 0.45; D.ell(g, hx + Math.sin(a) * 0.36, hy + Math.cos(a) * 0.36, 0.06, 0.15, -a); } }
          if (mark === 'zigzag') { const y = box.y0 + box.h * 0.4; for (let i = 0; i < 10; i++) { const xx = -box.w * 0.42 + i * box.w * 0.09; if (Math.abs(xx) < dw + 0.5) continue; D.poly(g, [[xx, y], [xx + box.w * 0.045, y + 0.35], [xx + box.w * 0.09, y]]); } }
          if (mark === 'spiral') { g.strokeStyle = '#f4ecdc'; g.lineWidth = 0.13; for (const sx of [-box.w * 0.3, box.w * 0.3]) { g.beginPath(); for (let t = 0; t < 14; t += 0.2) { const rr = 0.03 * t; g.lineTo(sx + Math.cos(t) * rr, box.y0 + box.h * 0.5 + Math.sin(t) * rr); } g.stroke(); } }
          if (mark === 'leaf') { for (const [lx, a] of [[-box.w * 0.3, 0.5], [box.w * 0.3, -0.5]]) { g.fillStyle = '#6a8a3a'; P2.fillLeaf(g, lx, box.y0 + box.h * 0.35, 0.9, Math.PI / 2 + a, 0.38); g.fillStyle = '#c84a2a'; D.ell(g, lx, box.y0 + box.h * 0.62, 0.16, 0.18); } }
          if (mark === 'skull') { const y = box.y0 + dh + 0.6; D.ell(g, 0, y + 0.25, 0.42, 0.38); D.rect(g, -0.24, y - 0.15, 0.48, 0.3, 0.06); g.fillStyle = '#6a4a2a'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 0.85, y + 0.55, 0.5, 0.12, s * 0.5, 0, 7); g.fill(); } }
        }, '#c84a2a');
        if (mark === 'skull') P.layer((g) => { const y = box.y0 + dh + 0.6; g.fillStyle = '#2a1a1e'; D.ell(g, -0.15, y + 0.28, 0.1, 0.11); D.ell(g, 0.15, y + 0.28, 0.1, 0.11); }, '#2a1a1e', { lip: 0 });
      }
      shadeIn(P, hide, 0.3);
    };
    const hs = H.dome(x, z, { r, h: r * 1.05, n: 4, paint: [0, 1, 2, 3].map((k) => slice(k, 4)), yaw: 0, flat: held ? FACE_DOWN : null });
    // the smoke-hole poles above the roof, on the middle slice
    hs.push(popup(...P2.drawnPiece((g, ink) => { g.strokeStyle = ink('#5a3a22'); g.lineWidth = 0.14; g.lineCap = 'round'; for (const s of [-1, 0, 1]) { g.beginPath(); g.moveTo(s * 0.5, r * 0.6); g.lineTo(-s * 0.5, r * 1.05 + 0.9); g.stroke(); } g.fillStyle = ink(C.bone); D.ell(g, 0, r * 1.05 + 0.55, 0.12, 0.12); }, { w: 1.6, h: r * 1.05 + 1.1, name: 'poles' }), { x, z: z - 0.2, yaw: 0, flat: held ? FACE_DOWN : null }));
    if (!held && solid) walk.solid(x, z, r * 0.95); return hs;
  };
  // a house of wattle and daub on a timber frame, thatched: while it is being built the wattle shows bare and the roof
  // is half thatched over its rafters; a box fold that rises from the page like the huts
  const daubWall = (wattle, door, seed, sign = 'hand', tint = '#c9a476', band = null) => (P) => {
    const { box } = P, r = P2.rng(seed);
    const weave = (g, x0, x1, y0, y1) => { g.fillStyle = '#7a5a32'; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.strokeStyle = '#d8b880'; g.lineWidth = 0.075; for (let y = y0 + 0.08; y < y1; y += 0.19) { g.beginPath(); for (let x = x0; x <= x1; x += 0.1) g.lineTo(x, y + Math.sin(x * 9 + y * 13) * 0.045); g.stroke(); } g.fillStyle = '#5a3a22'; for (let x = x0 + 0.3; x < x1; x += 0.6) g.fillRect(x, y0, 0.07, y1 - y0); };
    if (wattle) { P.fill('#7a5a32'); P.draw((g) => weave(g, box.x0, box.x1, box.y0, box.y1)); }
    else {
      base2(P, tint, 0.08, 0.6); P.marks('hatch', { color: sh(tint, -0.35), alpha: 0.18, size: 0.05, angle: 0.9 });
      if (band) P.layer((g) => { g.fillStyle = band; D.rect(g, box.x0, box.y0 + box.h * 0.12, box.w, box.h * 0.1, 0.02); D.rect(g, box.x0, box.y0 + box.h * 0.78, box.w, box.h * 0.06, 0.02); }, band, { lip: 0.4 });
      P.draw((g) => { for (let k = 0; k < 2; k++) { const cx = box.x0 + box.w * (0.2 + 0.55 * k + r() * 0.1), cy = box.y0 + box.h * (0.3 + r() * 0.3); g.save(); g.beginPath(); g.ellipse(cx, cy, 0.38, 0.26, r(), 0, 7); g.clip(); weave(g, cx - 0.5, cx + 0.5, cy - 0.4, cy + 0.4); g.restore(); } });
    }
    P.layer((g) => { g.fillStyle = '#5a3a22'; D.rect(g, box.x0, box.y0, 0.24, box.h); D.rect(g, box.x1 - 0.24, box.y0, 0.24, box.h); D.rect(g, box.x0, box.y0, box.w, 0.16); if (door) { D.rect(g, box.x0, box.y1 - 0.22, box.w, 0.22); g.save(); g.translate(box.x0 + 0.2, box.y0 + 0.16); g.rotate(Math.atan2(box.h - 0.4, box.w * 0.28)); D.rect(g, 0, -0.08, Math.hypot(box.w * 0.28, box.h - 0.4), 0.16); g.restore(); } }, '#5a3a22');
    if (door) P.layer((g) => { const dw = 0.55, cx = (box.x0 + box.x1) / 2; g.fillStyle = '#2a1a1e'; D.rect(g, cx - dw, box.y0, dw * 2, box.h * 0.74, 0.25); g.fillStyle = '#7a4a32'; D.poly(g, [[cx - dw, box.y0], [cx - dw * 0.1, box.y0], [cx + 0.15, box.y0 + box.h * 0.72], [cx - dw, box.y0 + box.h * 0.72]]); }, '#2a1a1e', { lip: 0 });
    // the household's sign painted beside the door: the chief's aurochs head, the shaman's eye and spiral, the healer's
    // leaf and hand; any other house, a red hand
    if (door && !wattle && sign !== 'hand') P.layer((g) => { const hx = box.x0 + box.w * 0.8, hy = box.y0 + box.h * 0.55;
      if (sign === 'horns') { g.fillStyle = '#7a3a2a'; D.ell(g, hx, hy, 0.3, 0.36); g.fillStyle = '#ead9b8'; for (const sd of [-1, 1]) P2.fillLimb(g, hx + sd * 0.22, hy + 0.25, hx + sd * 0.7, hy + 0.35, hx + sd * 0.6, hy + 0.75, 0.1, 0.04); g.fillStyle = '#e0a24a'; D.rect(g, box.x0 + box.w * 0.08, box.y0 + box.h * 0.88, box.w * 0.84, 0.12, 0.03); }
      if (sign === 'spiral') { g.strokeStyle = '#f4ecdc'; g.lineWidth = 0.1; g.beginPath(); for (let t = 0; t < 15; t += 0.2) { const rr = 0.025 * t; g.lineTo(hx + Math.cos(t) * rr, hy + 0.1 + Math.sin(t) * rr); } g.stroke(); g.fillStyle = '#f4ecdc'; g.beginPath(); g.moveTo(box.x0 + box.w * 0.08, hy); g.quadraticCurveTo(box.x0 + box.w * 0.18, hy + 0.3, box.x0 + box.w * 0.28, hy); g.quadraticCurveTo(box.x0 + box.w * 0.18, hy - 0.3, box.x0 + box.w * 0.08, hy); g.fill(); g.fillStyle = '#2a1a1e'; D.ell(g, box.x0 + box.w * 0.18, hy, 0.07, 0.07); }
      if (sign === 'leaf') { g.fillStyle = '#5a7a32'; P2.fillLeaf(g, hx, hy - 0.3, 0.8, Math.PI / 2, 0.4); g.fillStyle = '#c84a2a'; D.ell(g, hx, hy + 0.45, 0.14, 0.16); g.fillStyle = '#8a9a4a'; for (let k = 0; k < 3; k++) D.rect(g, box.x0 + box.w * (0.08 + k * 0.06), box.y0 + box.h * 0.55, 0.06, box.h * 0.3, 0.02); }
    }, '#c84a2a');
    if (door && !wattle && sign === 'hand') P.layer((g) => { g.fillStyle = '#c84a2a'; const hx = box.x0 + box.w * 0.8, hy = box.y0 + box.h * 0.55; D.ell(g, hx, hy, 0.18, 0.22); for (let f = 0; f < 5; f++) { const a = -0.9 + f * 0.45; D.ell(g, hx + Math.sin(a) * 0.3, hy + Math.cos(a) * 0.3, 0.05, 0.13, -a); } g.fillStyle = '#e0a24a'; D.rect(g, box.x0 + box.w * 0.12, box.y0 + box.h * 0.5, 0.5, 0.42, 0.06); }, '#c84a2a');
    shadeIn(P, wattle ? '#a07a52' : sh(tint, -0.25), 0.3);
  };
  const thatch = (bare, tint = '#c8a050') => (P) => {
    const { box } = P;
    if (bare) { P.fill('#6a4a2a'); P.draw((g) => { g.fillStyle = '#4a2c1a'; for (let x = box.x0 + 0.3; x < box.x1; x += 0.7) g.fillRect(x, box.y0, 0.12, box.h); }); }
    else base2(P, tint, 0.1, 0.4);
    P.draw((g) => { const top = bare ? box.y0 + box.h * 0.45 : box.y1; g.fillStyle = tint; if (bare) g.fillRect(box.x0, box.y0, box.w, top - box.y0); g.strokeStyle = 'rgba(110,72,26,.55)'; g.lineWidth = 0.05; for (let x = box.x0; x < box.x1; x += 0.085) { g.beginPath(); g.moveTo(x, box.y0); g.lineTo(x + 0.06, top); g.stroke(); } g.fillStyle = 'rgba(130,88,36,.55)'; for (let y = box.y0 + 0.45; y < top; y += 0.55) g.fillRect(box.x0, y, box.w, 0.07); });
    shadeIn(P, tint, 0.25);
  };
  const houseOf = (x, z, { w = 4.4, d = 3.4, wallH = 2.2, roofH = 2.0, wattle = false, seed = 1, sign = 'hand', crest = null, wall = '#c9a476', roof = '#c8a050', band = null } = {}) => {
    const g = boxFold({ w, d, wallH, roofH, overhang: 0.35, paper: H.paper, seed, print: { pxPerUnit: 36 }, paints: { front: daubWall(wattle, true, seed, sign, wall, band), gable: daubWall(wattle, false, seed + 1, 'hand', wall, band), roof: thatch(wattle, roof) } });
    let top = null;
    if (!wattle) {   // a chimney of daubed stones on the ridge: it rides the roof and folds flat with it; the smoke comes from its top
      const chH = roofH * 0.8, [cp, cpaint] = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#8f8aa0'); D.poly(gg, [[-0.32, 0], [0.32, 0], [0.27, chH], [-0.27, chH]]); gg.fillStyle = ink('#c9a476'); for (let k = 0; k < 4; k++) D.rect(gg, -0.3 + (k % 2) * 0.1, k * chH / 4 + 0.05, 0.42, chH / 4 - 0.1, 0.06); gg.fillStyle = ink('#5a5470'); D.rect(gg, -0.36, chH - 0.12, 0.72, 0.18, 0.05); gg.fillStyle = ink('#2a1a1e'); D.ell(gg, 0, chH + 0.02, 0.2, 0.06); }, { w: 0.9, h: chH + 0.3, name: 'chimney' });
      const ch = makeCard(cp, { paint: cpaint, paper: H.paper, thickness: 0.05, edgeWidth: 0.04, pxPerUnit: 48, seed: seed + 11, back: 'mirror', folds: [] });
      ch.position.set(w * 0.24, -roofH * 0.25, 0.02); g.userData.ridge.add(ch); top = new THREE.Object3D(); top.position.set(0, chH + 0.15, 0); ch.add(top);
    }
    if (crest) {   // the household's crest on the ridge: it rides the roof and folds flat with it
      const [cp, cpaint] = crest(), cc = makeCard(cp, { paint: cpaint, paper: H.paper, thickness: 0.05, edgeWidth: 0.04, pxPerUnit: 48, seed: seed + 17, back: 'mirror', folds: [] });
      cc.position.set(-w * 0.12, -0.15, 0.03); g.userData.ridge.add(cc);
    }
    const h = popup(null, null, { node: g, x, z, yaw: 0, height: wallH + roofH });   // lifted from the page like a card, its walls and roof unfolding
    return { h, x, y: wallH + roofH, z, top };
  };
  // the hearth: a ring of stones, a teepee of sticks, the flame, a spit on forked sticks, log seats round it
  // a flame: three or four tongues, red outside, fire inside, a pale heart; three prints of it alternate (stop motion)
  const tongues = (seed, y0 = 0, k = 1) => P2.drawnPiece((g, ink) => { const r = P2.rng(seed);
    g.fillStyle = ink('#c84a2a'); P2.fillLeaf(g, (r() - 0.5) * 0.2 * k, y0, (2.0 + r() * 0.5) * k, Math.PI / 2 + (r() - 0.5) * 0.25, 0.45); for (const sd of [-1, 1]) P2.fillLeaf(g, sd * 0.42 * k, y0, (1.0 + r() * 0.5) * k, Math.PI / 2 + sd * (0.28 + r() * 0.25), 0.4);
    g.fillStyle = ink(C.fire); P2.fillLeaf(g, (r() - 0.5) * 0.3 * k, y0 + 0.1 * k, (1.5 + r() * 0.3) * k, Math.PI / 2 + (r() - 0.5) * 0.4, 0.42);
    g.fillStyle = ink('#f8e08a'); P2.fillLeaf(g, (r() - 0.5) * 0.2 * k, y0 + 0.15 * k, (0.8 + r() * 0.3) * k, Math.PI / 2 + (r() - 0.5) * 0.3, 0.4); }, { w: 2.4 * k, h: y0 + 3.0 * k, name: 'flame' });
  const hearthAt = (x, z, { big = false, lamp = true } = {}) => {
    const hs = [];
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283, front = Math.cos(a) > 0.3; const s = (front ? 0.45 : 0.65) * (big ? 1.2 : 1); hs.push(popup(...rock(1.1), { x: x + Math.sin(a) * 1.5 * (big ? 1.25 : 1), z: z + Math.cos(a) * 1.05 * (big ? 1.25 : 1), scale: s, yaw: 0 })); }
    hs.push(popup(...P2.drawnPiece((g, ink) => { g.strokeStyle = ink('#5a3a22'); g.lineWidth = 0.16; g.lineCap = 'round'; for (const [a, b] of [[-0.9, 0.3], [0.9, -0.3], [-0.5, 0.6], [0.6, -0.5]]) { g.beginPath(); g.moveTo(a, 0); g.lineTo(b, 1.6); g.stroke(); } }, { w: 2.2, h: 1.8, name: 'teepee' }), { x, z: z - 0.25, yaw: 0 }));
    const fl = [0, 1, 2].map((k) => { const [pts, paint] = tongues(31 + k * 7); const f = popup(pts, (P) => { paint(P); P.glow((g) => { g.fillStyle = '#fff'; g.fillRect(-1.2, 0, 2.4, 3); }); }, { x, z, cross: true, sway: 0.6, scale: big ? 1.2 : 0.85 }); H.glowing(f.group); f.flame = true; hs.push(f); return f; });
    FIRES.push(fl); if (lamp) H.lamp(x, 1.6, z, big ? 1.4 : 0.9, big ? 13 : 8);
    if (big) {
      hs.push(popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); for (const s of [-1, 1]) { D.rect(g, s * 1.9 - 0.08, 0, 0.16, 2.3); D.poly(g, [[s * 1.9 - 0.08, 2.2], [s * 1.9 - 0.4, 2.7], [s * 1.9 - 0.25, 2.75], [s * 1.9, 2.4], [s * 1.9 + 0.25, 2.75], [s * 1.9 + 0.4, 2.7], [s * 1.9 + 0.08, 2.2]]); } D.rect(g, -2.1, 2.42, 4.2, 0.13); g.fillStyle = ink('#3a2a2a'); D.ell(g, 0.4, 1.95, 0.42, 0.36); D.rect(g, 0.36, 2.25, 0.06, 0.2); g.fillStyle = ink('#a05a3a'); D.ell(g, -0.6, 2.25, 0.32, 0.18); }, { w: 4.8, h: 2.9, name: 'spit' }), { x, z: z - 0.5, yaw: 0 }));
      for (const a of [-1.9, -1.2, 1.2, 1.9, 2.6, -2.6]) hs.push(popup(...logSeat(), { x: x + Math.sin(a) * 3.4, z: z + Math.cos(a) * 2.6, yaw: a * 0.5, scale: 0.9 }));
    }
    walk.solid(x, z, big ? 1.8 : 1.3);
    return hs;
  };
  const logSeat = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#7a4a2a'); D.rect(g, -1.1, 0, 2.2, 0.55, 0.25); g.fillStyle = ink('#e0b080'); D.ell(g, 1.0, 0.28, 0.24, 0.26); g.fillStyle = ink('#5a3a22', 'print'); for (let k = 0; k < 4; k++) D.rect(g, -0.9 + k * 0.45, 0.2, 0.3, 0.04); }, { w: 2.6, h: 0.7, name: 'log seat' });
  // a palisade panel: pointed stakes of three woods lashed by two bands of fibre
  const stakes = (seed, L = 3.3, Hh = 2.8) => { const r = P2.rng(seed), n = 6, sw = L / n, hs = Array.from({ length: n }, () => Hh * (0.85 + r() * 0.3)), wood = ['#7a4a2a', '#8a5a32', '#6a4024'];
    return P2.drawnPiece((g, ink) => {
      for (let i = 0; i < n; i++) { const x0 = -L / 2 + i * sw + sw * 0.05, x1 = x0 + sw * 0.9, h = hs[i]; g.fillStyle = ink(wood[i % 3]); D.poly(g, [[x0, 0], [x1, 0], [x1, h - 0.35], [(x0 + x1) / 2 + (r() - 0.5) * 0.1, h], [x0, h - 0.35]]); g.fillStyle = ink(sh(wood[i % 3], -0.25), 'print'); D.rect(g, x0 + sw * 0.25, 0.2, 0.04, h * 0.6); D.rect(g, x0 + sw * 0.6, h * 0.3, 0.04, h * 0.4); }
      g.fillStyle = ink('#c8a870'); for (const y of [Hh * 0.22, Hh * 0.66]) D.poly(g, [[-L / 2, y], [L / 2, y + (r() - 0.5) * 0.1], [L / 2, y + 0.16], [-L / 2, y + 0.16]]);
      g.fillStyle = ink('#8a6a3a', 'print'); for (let i = 0; i <= n; i++) for (const y of [Hh * 0.22, Hh * 0.66]) D.rect(g, -L / 2 + i * sw - 0.04, y - 0.04, 0.08, 0.24);
    }, { w: L + 0.2, h: Hh * 1.2, name: 'stakes' }); };
  // a lean-to workshop: two forked posts, a slanted hide roof, a back screen, tools hanging under the eave
  const leanTo = (tools = 'flint') => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#9a7a5a'); D.poly(g, [[-2.1, 0], [2.1, 0], [2.1, 2.2], [-2.1, 2.9]]);
    g.fillStyle = ink('#5a3a22'); for (const s of [-1, 1]) D.rect(g, s * 2.0 - 0.1, 0, 0.2, s < 0 ? 3.1 : 2.4);
    g.fillStyle = ink('#8a5a3a'); D.poly(g, [[-2.5, 3.0], [2.5, 2.25], [2.5, 2.6], [-2.5, 3.5]]);
    g.fillStyle = ink(C.bone, 'print'); for (let k = 0; k < 6; k++) D.rect(g, -2.3 + k * 0.85, 3.15 - k * 0.12, 0.05, 0.3);
    g.fillStyle = ink('#6a4a2a'); for (const hx of [-1.2, -0.2, 0.9]) D.rect(g, hx, 1.75 - (hx + 1.2) * 0.12, 0.05, 0.5);
    if (tools === 'flint') { g.fillStyle = ink(C.stone); D.poly(g, [[-1.4, 1.2], [-1.0, 1.25], [-1.15, 1.75]]); D.ell(g, -0.17, 1.4, 0.22, 0.14); g.fillStyle = ink('#e0a24a'); D.poly(g, [[0.7, 1.1], [1.1, 1.15], [0.95, 1.6]]); }
    else { g.fillStyle = ink('#a05a3a'); D.ell(g, -1.15, 1.2, 0.2, 0.25); g.fillStyle = ink('#e0a24a'); D.ell(g, -0.15, 1.25, 0.18, 0.2); g.fillStyle = ink('#6f7fb0'); D.ell(g, 0.95, 1.1, 0.2, 0.22); }
  }, { w: 5.4, h: 3.7, name: 'lean-to' });
  const anvil = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.stone); D.poly(g, [[-0.9, 0], [0.9, 0], [0.7, 0.9], [-0.8, 0.8]]); g.fillStyle = ink(sh(C.stone, 0.15)); D.poly(g, [[-0.8, 0.8], [0.7, 0.9], [0.5, 1.05], [-0.6, 1.0]]); g.fillStyle = ink('#5a5470'); for (const [x, y] of [[-0.3, 1.08], [0.15, 1.12]]) D.poly(g, [[x, y], [x + 0.25, y], [x + 0.1, y + 0.35]]); g.fillStyle = ink('#7a4a2a'); D.rect(g, 1.2, 0, 1.0, 0.5, 0.15); }, { w: 2.6, h: 1.5, name: 'anvil' });
  const wicker = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#a8885a'); D.rect(g, -1.7, 0, 3.4, 1.8, 0.1); g.strokeStyle = ink('#7a5a32', 'print'); g.lineWidth = 0.09; for (let y = 0.15; y < 1.8; y += 0.22) { g.beginPath(); for (let x = -1.7; x <= 1.7; x += 0.1) g.lineTo(x, y + Math.sin(x * 6 + y * 9) * 0.05); g.stroke(); } g.fillStyle = ink('#5a3a22'); for (let k = 0; k < 6; k++) D.rect(g, -1.7 + k * 0.68 - 0.05, 0, 0.1, 2.0); }, { w: 3.6, h: 2.1, name: 'wicker' });
  const rope = (L = 5, flags = '#e0a24a') => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); const n = Math.round(L / 1.7); for (let k = 0; k <= n; k++) D.rect(g, -L / 2 + k * L / n - 0.07, 0, 0.14, 1.25); g.strokeStyle = ink('#c8a870'); g.lineWidth = 0.07; g.beginPath(); for (let k = 0; k < n; k++) { const a = -L / 2 + k * L / n, b = a + L / n; g.moveTo(a, 1.1); g.quadraticCurveTo((a + b) / 2, 0.85, b, 1.1); } g.stroke(); g.fillStyle = ink(flags); for (let k = 0; k < n * 3; k++) { const x = -L / 2 + (k + 0.5) * L / (n * 3), y = 1.08 - 0.18 * Math.sin(((k % 3) + 0.5) / 3 * Math.PI); D.poly(g, [[x - 0.12, y], [x + 0.12, y], [x, y - 0.32]]); } }, { w: L + 0.4, h: 1.4, name: 'rope' });
  const granary = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); for (const x of [-1.2, -0.4, 0.4, 1.2]) D.rect(g, x - 0.09, 0, 0.18, 1.5); g.fillStyle = ink('#a08860'); D.rect(g, -1.5, 1.4, 3, 1.6, 0.1); g.fillStyle = ink('#7a5a32', 'print'); for (let k = 0; k < 5; k++) D.rect(g, -1.5, 1.6 + k * 0.3, 3, 0.05); g.fillStyle = ink('#c8a050'); D.poly(g, [[-1.9, 2.9], [1.9, 2.9], [0.1, 4.6]]); g.fillStyle = ink('#a8802a', 'print'); for (let k = 0; k < 7; k++) D.rect(g, -1.6 + k * 0.48, 2.9, 0.05, 0.6); g.fillStyle = ink('#5a3a22'); D.poly(g, [[-0.5, 0.2], [-0.2, 0.2], [0.4, 1.45], [0.1, 1.45]]); }, { w: 4.2, h: 4.8, name: 'granary' });
  const rack = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); for (const x of [-1.6, 1.6]) D.rect(g, x - 0.09, 0, 0.18, 2.4); for (const y of [0.3, 1.1, 1.9]) D.rect(g, -1.7, y, 3.4, 0.12); g.strokeStyle = ink('#5a3a22'); g.lineWidth = 0.1; g.beginPath(); g.moveTo(-1.6, 0.3); g.lineTo(1.6, 1.9); g.stroke(); for (const [x, y, c] of [[-1, 0.42, '#b8683a'], [0, 0.42, '#a0583a'], [1, 0.42, '#c88a4a'], [-0.8, 1.22, '#c8b090'], [0.6, 1.22, '#b8683a'], [-0.2, 2.02, '#a0583a'], [0.9, 2.02, '#c8b090']]) { g.fillStyle = ink(c); D.ell(g, x, y + 0.3, 0.32, 0.3); } }, { w: 3.8, h: 2.8, name: 'rack' });
  const wobblyPile = () => P2.drawnPiece((g, ink) => { let x = 0; for (let k = 0; k < 6; k++) { x += 0.22 + k * 0.05; g.fillStyle = ink(k % 2 ? '#c8b090' : '#a0683e'); D.rect(g, x - 0.9, k * 0.55, 1.8 - k * 0.1, 0.55, 0.15); } g.fillStyle = ink('#7a4a2a'); D.ell(g, x + 0.3, 3.5, 0.4, 0.3); }, { w: 4.4, h: 4.0, name: 'pile' });
  const chests = () => P2.drawnPiece((g, ink) => { for (const [x, c] of [[-1.5, '#8a5a32'], [0, '#7a4a2a'], [1.5, '#9a6a3a']]) { g.fillStyle = ink(c); D.rect(g, x - 0.6, 0, 1.2, 0.8, 0.08); g.fillStyle = ink(sh(c, 0.12)); D.rect(g, x - 0.65, 0.75, 1.3, 0.3, 0.12); g.fillStyle = ink('#e0a24a', 'print'); D.rect(g, x - 0.1, 0.55, 0.2, 0.3); } }, { w: 4.0, h: 1.2, name: 'chests' });
  const noticePost = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); D.rect(g, -0.1, 0, 0.2, 3.2); D.rect(g, -1.3, 2.9, 2.6, 0.14); g.fillStyle = ink(C.stoneB); for (const [x, y] of [[-0.95, 2.0], [0, 1.9], [0.95, 2.05]]) D.rect(g, x - 0.36, y, 0.72, 0.86, 0.06); g.fillStyle = ink(C.ink, 'print'); for (const [x, y] of [[-0.95, 2.0], [0, 1.9], [0.95, 2.05]]) for (let k = 0; k < 3; k++) D.rect(g, x - 0.25, y + 0.2 + k * 0.2, 0.5, 0.04); g.fillStyle = ink('#c84a2a', 'print'); D.ell(g, 0, 2.6, 0.08, 0.08); }, { w: 2.8, h: 3.4, name: 'notice' });
  const hornPost = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); D.rect(g, -0.1, 0, 0.2, 2.8); g.fillStyle = ink(C.bone); P2.fillLimb(g, -0.1, 2.5, 0.8, 3.1, 1.4, 2.3, 0.12, 0.35); g.fillStyle = ink('#c84a2a'); D.rect(g, -0.15, 2.3, 0.3, 0.12); }, { w: 3.0, h: 3.3, name: 'horn' });
  const seats = () => P2.drawnPiece((g, ink) => { for (let k = 0; k < 5; k++) { const x = -2.6 + k * 1.3; g.fillStyle = ink(sh(C.stone, (k % 2) * 0.1)); D.poly(g, [[x - 0.5, 0], [x + 0.5, 0], [x + 0.45, 0.9], [x - 0.42, 0.95]]); g.fillStyle = ink('#c84a2a', 'print'); D.ell(g, x, 0.5, 0.12, 0.12); } }, { w: 6.6, h: 1.1, name: 'seats' });
  const bunting = (L = 9) => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); for (const s of [-1, 1]) D.rect(g, s * L / 2 - 0.1, 0, 0.2, 3.6); g.strokeStyle = ink('#c8a870'); g.lineWidth = 0.06; g.beginPath(); g.moveTo(-L / 2, 3.4); g.quadraticCurveTo(0, 2.6, L / 2, 3.4); g.stroke(); const cols = ['#c84a2a', '#e0a24a', '#ead9b8', '#6f7fb0', '#7a8a4a']; for (let k = 0; k < 13; k++) { const t = (k + 0.5) / 13, x = -L / 2 + t * L, y = 3.4 - 0.8 * 4 * t * (1 - t); g.fillStyle = ink(cols[k % 5]); D.poly(g, [[x - 0.25, y], [x + 0.25, y], [x, y - 0.55]]); } }, { w: L + 0.4, h: 3.8, name: 'bunting' });
  const marker = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); D.rect(g, -0.1, 0, 0.2, 2.2); g.fillStyle = ink('#e0a24a'); D.poly(g, [[-0.25, 1.9], [0.25, 1.9], [0, 2.6]]); g.fillStyle = ink(C.bone); D.ell(g, 0, 1.55, 0.25, 0.18); g.fillStyle = ink('#c84a2a'); D.poly(g, [[0.1, 1.2], [0.8, 1.05], [0.1, 0.9]]); }, { w: 1.2, h: 2.7, name: 'marker' });
  const tower = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); for (const s of [-1, 1]) D.poly(g, [[s * 1.3 - 0.1, 0], [s * 1.3 + 0.1, 0], [s * 0.95 + 0.1, 4.2], [s * 0.95 - 0.1, 4.2]]); for (const y of [1.2, 2.6]) D.rect(g, -1.2, y, 2.4, 0.12); g.fillStyle = ink('#8a5a32'); D.rect(g, -1.3, 4.1, 2.6, 0.9, 0.08); g.fillStyle = ink('#8a5a3a'); D.poly(g, [[-1.6, 5.0], [1.6, 5.0], [0, 6.4]]); g.fillStyle = ink('#c84a2a'); D.poly(g, [[0, 6.4], [0.9, 6.15], [0, 5.95]]); }, { w: 3.4, h: 6.6, name: 'tower' });
  const bridge = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); for (const x of [-3.2, -1.1, 1.1, 3.2]) D.rect(g, x - 0.12, 0, 0.24, 1.9); g.fillStyle = ink('#9a6a3a'); D.rect(g, -3.6, 0.8, 7.2, 0.35, 0.05); g.fillStyle = ink('#6a4024', 'print'); for (let k = 0; k < 18; k++) D.rect(g, -3.5 + k * 0.4, 0.82, 0.04, 0.31); g.strokeStyle = ink('#c8a870'); g.lineWidth = 0.08; g.beginPath(); for (const [a, b] of [[-3.2, -1.1], [-1.1, 1.1], [1.1, 3.2]]) { g.moveTo(a, 1.8); g.quadraticCurveTo((a + b) / 2, 1.45, b, 1.8); } g.stroke(); }, { w: 7.6, h: 2.1, name: 'bridge' });
  const hidesRack = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); for (const s of [-1, 1]) D.rect(g, s * 1.3 - 0.08, 0, 0.16, 2.6); D.rect(g, -1.4, 2.45, 2.8, 0.12); g.fillStyle = ink('#b8885a'); D.poly(g, [[-1.1, 2.3], [1.1, 2.3], [1.0, 0.7], [0.3, 0.45], [-0.5, 0.5], [-1.05, 0.8]]); g.strokeStyle = ink('#5a3a22', 'print'); g.lineWidth = 0.04; for (const [a, b] of [[-1.1, 2.3], [1.1, 2.3], [1.0, 0.7], [-1.05, 0.8]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(a * 1.18, b); g.stroke(); } g.fillStyle = ink('#7a8a4a', 'print'); D.poly(g, [[-0.25, 1.4], [-0.1, 1.25], [0.3, 1.7], [0.2, 1.8], [-0.1, 1.45]]); }, { w: 3.0, h: 2.8, name: 'hides' });
  const trough = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); for (const s of [-1, 1]) D.poly(g, [[s * 1.1 - 0.1, 0], [s * 1.1 + 0.1, 0], [s * 0.9 + 0.1, 0.9], [s * 0.9 - 0.1, 0.9]]); g.fillStyle = ink('#8a5a3a'); g.beginPath(); g.moveTo(-1.3, 0.95); g.quadraticCurveTo(0, 0.1, 1.3, 0.95); g.closePath(); g.fill(); g.fillStyle = ink('#6f7fb0'); D.ell(g, 0, 0.92, 1.15, 0.1); g.fillStyle = ink('#e8e0f4', 'print'); D.rect(g, -0.6, 0.9, 0.5, 0.04); }, { w: 2.8, h: 1.2, name: 'trough' });
  const hideHeap = () => P2.drawnPiece((g, ink) => { for (const [x, y, c] of [[-0.6, 0, '#a0683e'], [0.4, 0.15, '#8a5a3a'], [-0.1, 0.45, '#b8885a']]) { g.fillStyle = ink(c); D.poly(g, [[x - 0.9, y], [x + 0.9, y], [x + 0.7, y + 0.45], [x - 0.5, y + 0.5]]); } }, { w: 2.8, h: 1.1, name: 'heap' });
  const rollers = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.stone); D.poly(g, [[-1.6, 0.6], [1.6, 0.6], [1.3, 3.0], [-1.2, 2.8]]); g.fillStyle = ink('#7a4a2a'); for (const x of [-1.1, 0, 1.1]) { D.ell(g, x, 0.3, 0.3, 0.3); } g.strokeStyle = ink('#5a3a22'); g.lineWidth = 0.14; g.beginPath(); g.moveTo(1.4, 1.2); g.lineTo(2.8, 2.6); g.stroke(); g.strokeStyle = ink('#c8a870'); g.lineWidth = 0.07; g.beginPath(); g.moveTo(-1.4, 2.0); g.lineTo(-2.8, 1.0); g.stroke(); }, { w: 6.0, h: 3.2, name: 'rollers' });
  const clutter = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#7a4a2a'); D.rect(g, -1.4, 0, 2.6, 0.32, 0.12); D.poly(g, [[-0.6, 0.3], [1.6, 0.9], [1.5, 1.15], [-0.7, 0.55]]); g.fillStyle = ink(C.stone); D.ell(g, 1.2, 0.3, 0.4, 0.3); D.ell(g, -1.5, 0.25, 0.3, 0.25); }, { w: 3.6, h: 1.4, name: 'clutter' });
  const smoke = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#8a7a7a'); for (const [x, y, rr] of [[0, 0.6, 0.5], [0.3, 1.3, 0.6], [-0.2, 2.1, 0.75], [0.4, 2.9, 0.85]]) D.ell(g, x, y, rr, rr * 0.8); }, { w: 2.2, h: 3.8, name: 'smoke' });
  const rubble = () => P2.drawnPiece((g, ink) => { g.strokeStyle = ink(C.bone); g.lineWidth = 0.28; g.lineCap = 'round'; for (const [a, b, c, d] of [[-2.6, 0.1, -0.4, 1.6], [2.4, 0.1, 0.1, 1.3], [-1.2, 0.2, 1.6, 0.9]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); } g.fillStyle = ink('#7a4a32'); D.poly(g, [[-2.8, 0], [2.8, 0], [2.0, 0.7], [0.2, 1.1], [-1.8, 0.8]]); g.fillStyle = ink('#c84a2a'); D.poly(g, [[-0.2, 1.0], [0.4, 1.0], [0.1, 2.4]]); }, { w: 6.0, h: 2.6, name: 'rubble' });
  const props = () => P2.drawnPiece((g, ink) => { g.lineCap = 'round'; for (const sd of [-1, 1]) { g.strokeStyle = ink('#6a4024'); g.lineWidth = 0.42; g.beginPath(); g.moveTo(sd * 3.9, 0); g.lineTo(sd * 1.2, 3.4); g.stroke(); g.strokeStyle = ink('#c8a870'); g.lineWidth = 0.16; for (const t of [0.35, 0.7]) { g.beginPath(); g.moveTo(sd * (3.9 - 2.7 * t) - 0.25, 3.4 * t); g.lineTo(sd * (3.9 - 2.7 * t) + 0.25, 3.4 * t + 0.1); g.stroke(); } } g.fillStyle = ink('#c8402e'); D.poly(g, [[-2.75, 2.0], [-2.1, 2.1], [-2.3, 1.2], [-2.6, 1.4]]); g.fillStyle = ink('#d8c090'); D.rect(g, -0.9, 2.2, 1.2, 0.8, 0.05); g.fillStyle = ink('#6f7fb0'); D.rect(g, 0.6, 1.5, 0.9, 0.7, 0.05); g.fillStyle = ink('#2a1a1e', 'print'); for (let k = 0; k < 4; k++) D.rect(g, -0.85 + k * 0.3, 2.95, 0.05, 0.1); }, { w: 8.4, h: 3.8, name: 'props' });
  const tablet = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.stoneB); D.poly(g, [[-0.9, 0], [0.9, 0], [0.85, 1.7], [0, 1.95], [-0.85, 1.7]]); g.fillStyle = ink(sh(C.stone, -0.3), 'print'); for (let k = 0; k < 5; k++) D.rect(g, -0.6, 0.3 + k * 0.26, 1.2 - (k % 2) * 0.3, 0.05); g.fillStyle = ink('#c84a2a'); D.ell(g, 0.5, 0.35, 0.16, 0.16); }, { w: 2.0, h: 2.1, name: 'tablet' });
  const stepping = () => P2.drawnPiece((g, ink) => { for (const [x, s] of [[-2.4, 0.5], [-0.8, 0.4], [0.8, 0.45], [2.4, 0.5]]) { g.fillStyle = ink(C.stone); D.ell(g, x, s * 0.6, s * 1.2, s * 0.6); } }, { w: 6, h: 0.8, name: 'stepping' });
  const pigmentHood = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); for (const s of [-1, 1]) D.rect(g, s * 1.3 - 0.08, 0, 0.16, 2.2); g.fillStyle = ink('#b8885a'); D.poly(g, [[-1.7, 2.1], [1.7, 2.1], [0, 3.1]]); g.fillStyle = ink('#2a1a1e'); D.ell(g, 0, 2.55, 0.25, 0.18); for (const [x, c] of [[-0.6, '#c84a2a'], [0, '#e0a24a'], [0.6, '#2a1a1e']]) { g.fillStyle = ink(c); D.ell(g, x, 0.35, 0.28, 0.32); } }, { w: 3.6, h: 3.3, name: 'hood' });
  // the Grand Menhir: carved spirals, red hands, tablets; two lesser stones; a horseshoe of standing stones behind
  const menhir = (x, z) => {
    const hs = [];
    const slab = (h, w, tilt) => { const pts = [[-w / 2, 0], [w / 2, 0], [w * 0.38 + tilt, h * 0.9], [tilt * 0.4, h], [-w * 0.42 + tilt, h * 0.85]]; return P2.roughen(pts, rnd, { amp: w * 0.02 }); };
    const carve = (P) => {
      const { box } = P; base2(P, C.stone, 0.14, 0.6);
      P.layer((g) => { g.fillStyle = sh(C.stone, -0.22); D.poly(g, [[box.x0 + box.w * 0.55, box.y0 - 1], [box.x1 + 1, box.y0 - 1], [box.x0 + box.w * 0.75, box.y1 + 1]]); }, sh(C.stone, -0.22));
      P.draw((g) => { g.strokeStyle = rgba('#3a3448', 0.6); g.lineWidth = 0.1; for (const [cx, cy, n] of [[-0.3, box.h * 0.72, 3.4], [0.5, box.h * 0.58, 2.6]]) { g.beginPath(); for (let t = 0; t < n * 6.283; t += 0.15) { const rr = 0.06 * t; g.lineTo(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr); } g.stroke(); } });
      P.layer((g) => { g.fillStyle = '#b8402e'; for (const [hx, hy] of [[-0.9, box.h * 0.45], [0.95, box.h * 0.82]]) { D.ell(g, hx, hy, 0.2, 0.24); for (let f = 0; f < 5; f++) { const a = -0.9 + f * 0.45; D.ell(g, hx + Math.sin(a) * 0.33, hy + Math.cos(a) * 0.33, 0.055, 0.14, -a); } } }, '#b8402e', { shadow: 0.3 });
      P.marks('tick', { color: sh(C.stone, -0.45), alpha: 0.4, size: 0.05, angle: 1.2 }); P.layer((g) => { for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? C.moss : '#a0a060'; D.ell(g, box.x0 + box.w * (0.2 + rnd() * 0.6), box.y0 + box.h * 0.06, 0.3, 0.12); } }, C.moss); shadeIn(P, C.stone, 0.35);
    };
    hs.push(popup(slab(10, 3.6, 0.3), carve, { x, z, yaw: -0.05, solid: 1.8 }));
    hs.push(popup(slab(6, 2.3, -0.4), (P) => { base2(P, C.stoneB, 0.12); P.marks('tick', { color: sh(C.stone, -0.4), alpha: 0.35, size: 0.05, angle: 1.0 }); shadeIn(P, C.stone, 0.35); }, { x: x - 2.8, z: z + 0.9, yaw: 0.2, solid: 1 }));
    hs.push(popup(slab(4.6, 1.9, 0.3), (P) => { base2(P, sh(C.stone, -0.06), 0.12); shadeIn(P, C.stone, 0.35); }, { x: x + 2.7, z: z + 1.2, yaw: -0.3, solid: 0.9 }));
    for (let k = 0; k < 9; k++) { const a = -1.75 + k * 3.5 / 8, R = 6.2, h = 2.2 + ((k * 7) % 5) * 0.35; hs.push(popup(slab(h, 1.2 + (k % 3) * 0.25, (k % 2 - 0.5) * 0.3), (P) => { base2(P, sh(C.stone, (k % 3) * 0.05 - 0.05), 0.12); shadeIn(P, C.stone, 0.35); }, { x: x + Math.sin(a) * R, z: z - Math.cos(a) * R * 0.7, solid: 0.6 })); }
    hs.push(popup(...pots(), { x: x - 1.2, z: z + 2.3, scale: 0.7 }), popup(...P2.drawnPiece((g, ink) => { g.strokeStyle = ink(C.bone); g.lineWidth = 0.2; g.lineCap = 'round'; for (const [a, b] of [[-0.8, 0.5], [0.7, -0.3]]) { g.beginPath(); g.moveTo(a, 0.1); g.lineTo(b, 0.6); g.stroke(); } g.fillStyle = ink(C.bone); D.ell(g, 0.1, 0.45, 0.32, 0.28); }, { w: 2.0, h: 1.0, name: 'bones' }), { x: x + 1.3, z: z + 2.4 }));
    return hs;
  };

  const totem = (x, z) => popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.trunk); D.rect(g, -0.18, 0, 0.36, 3.6); g.fillStyle = ink(C.bone); D.ell(g, 0, 3.7, 0.55, 0.45); g.fillStyle = ink(C.ink, 'print'); D.ell(g, -0.18, 3.75, 0.1, 0.12); D.ell(g, 0.18, 3.75, 0.1, 0.12); g.fillStyle = ink(C.red); D.poly(g, [[0.18, 3.0], [1.0, 2.8], [0.18, 2.5]]); }, { w: 2.2, h: 4.3, name: 'totem' }), { x, z, cross: 'half-front', second: { ymax: 1.2 } });
  const mammoth = () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#6a4a3a'); D.ell(g, 0, 1.6, 1.7, 1.15); D.ell(g, 1.5, 2.0, 0.85, 0.8); for (const x of [-1.1, -0.5, 0.5, 1.0]) D.rect(g, x - 0.22, 0, 0.44, 1.3, 0.12);
    g.fillStyle = ink('#5a3a2e'); P2.fillLimb(g, 2.1, 1.8, 2.5, 1.0, 2.2, 0.3, 0.32, 0.16);
    g.fillStyle = ink(C.bone); P2.fillLimb(g, 1.9, 1.5, 2.6, 1.2, 2.9, 1.8, 0.14, 0.06);
    g.fillStyle = ink('#8a6a4a', 'print'); for (let k = 0; k < 6; k++) D.rect(g, -1.3 + k * 0.4, 1.0, 0.06, 0.9); g.fillStyle = ink(C.ink, 'print'); D.ell(g, 1.75, 2.25, 0.07, 0.07);
  }, { w: 6.2, h: 3.0, name: 'mammoth' });
  // a villager: one card, hide tunic in their colours, hair, face, a prop of their trade
  const villager = (id) => {
    const [tunic, trim, hair, prop] = LOOK[id] || ['#8a6a4a', '#ead9b8', '#3a2418', null], tall = id === 'petit_os' ? 0.7 : 1;
    const own = PROFILE[id]?.prop;   // an accessory on a pivot is its own card, not printed here
    return P2.drawnPiece((g, ink) => {
      dress(id, g, ink, D, P2, C, tall, 'under');
      if (!own && (prop === 'lance' || prop === 'baton')) { g.fillStyle = ink('#6a4a2a'); D.rect(g, 0.62, 0, 0.1, 3.1 * tall); if (prop === 'lance') { g.fillStyle = ink(C.stone); D.poly(g, [[0.52, 3.05 * tall], [0.82, 3.05 * tall], [0.67, 3.5 * tall]]); } }
      g.fillStyle = ink(C.skinB); D.rect(g, -0.26, 0, 0.2, 0.9 * tall, 0.06); D.rect(g, 0.06, 0, 0.2, 0.9 * tall, 0.06);
      g.fillStyle = ink(tunic); D.poly(g, [[-0.55, 0.65 * tall], [0.55, 0.65 * tall], [0.42, 2.0 * tall], [-0.42, 2.0 * tall]]);
      g.fillStyle = ink(trim, 'print'); for (let k = 0; k < 5; k++) D.poly(g, [[-0.55 + k * 0.22, 0.65 * tall], [-0.44 + k * 0.22, 0.85 * tall], [-0.33 + k * 0.22, 0.65 * tall]]); D.rect(g, -0.45, 1.6 * tall, 0.9, 0.08);
      g.fillStyle = ink(C.skin); D.rect(g, -0.68, 1.15 * tall, 0.18, 0.75 * tall, 0.08); D.rect(g, 0.5, 1.15 * tall, 0.18, 0.75 * tall, 0.08);
      dress(id, g, ink, D, P2, C, tall, 'over');
      g.fillStyle = ink(hair); D.ell(g, 0, 2.42 * tall, 0.4, 0.42); g.fillStyle = ink(C.skin); D.ell(g, 0, 2.32 * tall, 0.32, 0.34);
      g.fillStyle = ink(hair); D.ell(g, 0, 2.6 * tall, 0.36, 0.16);
      if (id === 'aurelien') { g.fillStyle = ink(hair); D.poly(g, [[-0.25, 2.18 * tall], [0.25, 2.18 * tall], [0, 1.75 * tall]]); }
      g.fillStyle = ink(C.ink, 'print'); D.ell(g, -0.12, 2.36 * tall, 0.045, 0.055); D.ell(g, 0.12, 2.36 * tall, 0.045, 0.055); D.rect(g, -0.08, 2.17 * tall, 0.16, 0.03);
      dressTop(id, g, ink, D, P2, C, tall);
      if (!own && prop === 'tablette') { g.fillStyle = ink(C.stoneB); D.rect(g, -0.85, 1.1 * tall, 0.55, 0.7, 0.06); g.fillStyle = ink(C.ink, 'print'); for (let k = 0; k < 3; k++) D.rect(g, -0.78, 1.25 * tall + k * 0.18, 0.4, 0.04); }
      if (!own && (prop === 'masse' || prop === 'hache')) { g.fillStyle = ink('#6a4a2a'); D.rect(g, 0.55, 0.9, 0.09, 1.2); g.fillStyle = ink(C.stone); D.ell(g, 0.6, 2.1, 0.28, 0.2); }
      if (!own && prop === 'pinceau') { g.fillStyle = ink('#6a4a2a'); D.rect(g, 0.55, 1.2, 0.07, 1.0); g.fillStyle = ink(C.red); D.ell(g, 0.58, 2.2, 0.09, 0.14); }
      if (prop === 'transat') { g.fillStyle = ink('#a0683e'); D.poly(g, [[-1.2, 0], [-1.05, 0], [-0.62, 1.3], [-0.8, 1.4]]); D.rect(g, -0.85, 1.15, 0.4, 0.14); }
    }, { w: 3.0, h: 3.9 * tall, name: 'villager ' + id });
  };

  // ---- placement helpers -------------------------------------------------------------------------------------------
  const FACE_DOWN = Math.PI / 2 - 0.02;
  const popup = (pts, paint, o = {}) => H.popup(pts, paint, o);
  const keep = [], mark = (x, z, r) => keep.push([x, z, r]);
  const free = (x, z, m = 0) => RIVER.dist(x, z) > 4.2 + m && keep.every(([a, b, r]) => Math.hypot(x - a, z - b) > r + m) && Object.values(SITES).every((s) => Math.hypot(x - s.x, z - s.z) > 3.2 + m)
    && Math.abs(ovalE(x, z) - 1) > 0.09 && PATHS.every((pl) => P2.pathLine(pl, { step: 1 }).dist(x, z) > 1.6 + m);
  // the village changes with the campaign: pieces built under a condition stay folded flat until it holds (built later
  // in the story), or stand until it holds and then fold away (what the tribe corrects)
  const STAGES = [];
  // a staged piece's solids stand only while it does: a folded-away hearth is no invisible wall
  const staged = (when, make, { undo = false, slot = null } = {}) => { const n0 = H.hinges.length, s0 = walk.solids.length; make(); const hs = H.hinges.slice(n0), sol = walk.solids.slice(s0).map((q) => [q, q.r]); if (!undo) { for (const h of hs) h.held = true; for (const [q] of sol) q.r = 0; } STAGES.push({ when, hs, sol, undo, on: undo, slot }); return hs; };
  const quest = (id) => { const q = campaign.data.quests.find((x) => x.id === id); return () => !!q && campaign.questDone(q); };
  const flag = (k) => () => !!campaign.state.flags[k];
  const any = (...fs) => () => fs.some((f) => f());

  // ---- the square: the great hearth, Aurélien's chair, the notice post (support), the alarm horn (emergency) -----
  const hearth = hearthAt(SITES.foyer.x, SITES.foyer.z, { big: true }); mark(SITES.foyer.x, SITES.foyer.z, 4.5);
  // ---- the huts round the square, doors to the camera; the chief's is the biggest, under a skull -------------------
  const HUTS = [[-7, -14.5, 3.4, '#7a4a32', 'skull'], [7.5, -12.5, 2.8, '#8a5a3a', 'hands'], [10, 0.5, 2.6, '#9a6a42', 'zigzag'], [-11, -7.5, 2.7, '#8a5a3a', 'zigzag'],
    [-8, 1, 2.5, '#a07a52', 'hands'], [-15.5, -16, 2.5, '#7a5236', 'hands'], [8, -23.5, 2.4, '#8a6044', 'zigzag'], [-16.5, 5.5, 2.3, '#946446', 'hands'], [18.5, -13, 2.3, '#7f5a3e', 'zigzag']];
  // the huts become houses of wattle and daub: the hut, then its wattle frame (wave 1 once the tribe has the means, wave 2
  // with the 15 differences), then the daubed and thatched house (the métamorphose, then the next cycle); the chief's last
  const CHIMNEYS = [];
  // three households of standing: the chief Aurélien's (the biggest, under a skull), the shaman Alban's by the sanctuary,
  // the healer Mathilde's at the infirmary; each grows with the others but keeps its signs: the chief's tusk arch, aurochs
  // skull and banner, then a porch on carved posts and horns on the ridge; the shaman's painted cone of hides crowned with
  // antlers, its drum and spirit poles, then the eye and spiral on the daub and antlers on the ridge; the healer's herb rack
  // and hide stretcher, then a lean-to of straw beds and herbs on the ridge
  const crestArt = { horns: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#ead9b8'); D.ell(g, 0, 0.45, 0.42, 0.36); for (const sd of [-1, 1]) P2.fillLimb(g, sd * 0.3, 0.6, sd * 1.2, 0.8, sd * 1.05, 1.5, 0.16, 0.05); g.fillStyle = ink('#2a1a1e', 'print'); D.ell(g, -0.14, 0.48, 0.08, 0.09); D.ell(g, 0.14, 0.48, 0.08, 0.09); g.fillStyle = ink('#c84a2a'); D.poly(g, [[-0.05, 0.1], [0.05, 0.1], [0, -0.3]]); }, { w: 2.8, h: 1.9, name: 'crest horns' }),
    antlers: () => P2.drawnPiece((g, ink) => { g.strokeStyle = ink('#c8a870'); g.lineWidth = 0.13; g.lineCap = 'round'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(sd * 0.6, 0.6, sd * 0.9, 1.6); g.moveTo(sd * 0.45, 0.55); g.lineTo(sd * 0.95, 0.7); g.moveTo(sd * 0.7, 1.0); g.lineTo(sd * 1.2, 1.2); g.moveTo(sd * 0.82, 1.35); g.lineTo(sd * 0.6, 1.75); g.stroke(); } g.fillStyle = ink('#c84a2a'); P2.fillLeaf(g, 0.2, 0.1, 0.5, -1.2, 0.3); g.fillStyle = ink('#e0a24a'); P2.fillLeaf(g, -0.2, 0.1, 0.45, -1.9, 0.3); }, { w: 2.8, h: 2.0, name: 'crest antlers' }),
    herbs: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); D.rect(g, -1.0, 0.0, 2.0, 0.1); for (let k = 0; k < 6; k++) { g.fillStyle = ink(k % 2 ? '#6a8a3a' : '#a0a04a'); P2.fillLeaf(g, -0.85 + k * 0.34, 0.05, 0.7, Math.PI / 2 + (k % 3 - 1) * 0.2, 0.4); } }, { w: 2.4, h: 0.9, name: 'crest herbs' }) };
  // each standing household has its own colours and silhouette, seen from across the village: the chief's red ochre and
  // the biggest of all, the shaman's dark violet and tall, the healer's pale limewash and green
  const OWN = { 0: { who: 'Chez Aurélien, le chef', sign: 'horns', crest: crestArt.horns, hide: '#9a3a2a', r: 4.0, wall: '#c06a44', roof: '#b8603a', band: '#e0a24a', scale: { w: 1.85, d: 1.25, wallH: 1.45, roofH: 1.35 } },
    6: { who: 'Chez Alban, le chaman', sign: 'spiral', crest: crestArt.antlers, mark: 'spiral', wall: '#4e4462', roof: '#5e5068', band: '#f4ecdc', scale: { w: 1.25, d: 1.1, wallH: 1.45, roofH: 2.0 } },
    4: { who: 'Chez Mathilde, la guérisseuse', sign: 'leaf', crest: crestArt.herbs, mark: 'leaf', hide: '#d8c8a0', r: 2.8, wall: '#ece4cc', roof: '#8a9a52', band: '#6a8a3a', scale: { w: 1.35, d: 1.15, wallH: 1.0, roofH: 0.95 } } };
  const SMOKE = { violet: [], steam: [] };   // emitters standing up only while their piece stands
  const emitAt = (kind, h, x, y, z, obj = null) => { const o = obj || new THREE.Object3D(); if (!obj) { o.position.set(x, y, z); H.scene.add(o); } SMOKE[kind].push({ h, o }); };
  const boneFence = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.bone); for (let k = 0; k < 9; k++) { const x = -3.2 + k * 0.8, hh = 0.9 + (k % 2) * 0.35; D.rect(g, x - 0.09, 0, 0.18, hh, 0.06); D.ell(g, x, hh, 0.16, 0.12); } g.fillStyle = ink('#c84a2a'); D.rect(g, -3.3, 0.45, 6.6, 0.08); }, { w: 7.0, h: 1.5, name: 'bone fence' });
  const steamPot = () => P2.drawnPiece((g, ink) => { g.strokeStyle = ink('#5a3a22'); g.lineWidth = 0.1; g.lineCap = 'round'; for (const sd of [-1, 0.1, 1]) { g.beginPath(); g.moveTo(sd * 0.7, 0); g.lineTo(0, 1.7); g.stroke(); } g.fillStyle = ink('#6a4a3a'); D.ell(g, 0, 0.75, 0.5, 0.42); g.fillStyle = ink('#8a9a4a'); D.ell(g, 0, 1.05, 0.42, 0.1); g.fillStyle = ink('#f08a3a'); D.ell(g, 0, 0.15, 0.3, 0.1); }, { w: 1.8, h: 1.9, name: 'steam pot' });
  const herbBeds = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#7a5a3a'); D.rect(g, -2.0, 0, 4.0, 0.22, 0.08); for (let k = 0; k < 11; k++) { g.fillStyle = ink(k % 3 === 0 ? '#c86a8a' : k % 2 ? '#6a8a3a' : '#8aaa4a'); P2.fillLeaf(g, -1.8 + k * 0.36, 0.18, 0.55 + (k % 3) * 0.15, Math.PI / 2 + (k % 2 ? 0.25 : -0.25), 0.4); } }, { w: 4.4, h: 1.1, name: 'herb beds' });
  const tuskArch = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.bone); for (const sd of [-1, 1]) P2.fillLimb(g, sd * 1.9, 0, sd * 2.2, 2.6, sd * 0.15, 3.6, 0.36, 0.1); g.fillStyle = ink('#c84a2a'); D.rect(g, -0.3, 3.3, 0.6, 0.3, 0.05); g.fillStyle = ink('#5a3a22'); D.rect(g, -2.3, 0, 0.5, 0.3, 0.1); D.rect(g, 1.8, 0, 0.5, 0.3, 0.1); }, { w: 5.0, h: 3.9, name: 'tusk arch' });
  const skullPole = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); D.rect(g, -0.1, 0, 0.2, 3.2); g.fillStyle = ink(C.bone); D.ell(g, 0, 3.35, 0.42, 0.36); D.rect(g, -0.2, 2.95, 0.4, 0.3, 0.06); for (const sd of [-1, 1]) P2.fillLimb(g, sd * 0.3, 3.5, sd * 1.1, 3.7, sd * 1.0, 4.3, 0.14, 0.05); g.fillStyle = ink('#2a1a1e', 'print'); D.ell(g, -0.14, 3.38, 0.08, 0.09); D.ell(g, 0.14, 3.38, 0.08, 0.09); g.fillStyle = ink('#c84a2a'); for (let k = 0; k < 3; k++) D.poly(g, [[0.1, 2.6 - k * 0.3], [0.7, 2.45 - k * 0.3], [0.1, 2.4 - k * 0.3]]); }, { w: 2.6, h: 4.5, name: 'skull pole' });
  const banner = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); D.rect(g, -0.08, 0, 0.16, 4.4); D.rect(g, -0.08, 4.0, 1.7, 0.12); g.fillStyle = ink('#9a3328'); D.poly(g, [[0.05, 4.0], [1.55, 4.0], [1.5, 2.3], [0.8, 2.6], [0.1, 2.3]]); g.fillStyle = ink('#e0a24a', 'print'); D.ell(g, 0.8, 3.4, 0.22, 0.26); for (let f = 0; f < 5; f++) { const a = -0.9 + f * 0.45; D.ell(g, 0.8 + Math.sin(a) * 0.36, 3.4 + Math.cos(a) * 0.36, 0.06, 0.15, -a); } }, { w: 2.0, h: 4.6, name: 'banner' });
  const porch = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#6a4024'); for (const sd of [-1, 1]) { D.rect(g, sd * 2.0 - 0.14, 0, 0.28, 2.5); g.fillStyle = ink('#c84a2a', 'print'); for (let k = 0; k < 4; k++) D.rect(g, sd * 2.0 - 0.14, 0.4 + k * 0.5, 0.28, 0.08); g.fillStyle = ink('#6a4024'); } g.fillStyle = ink('#c8a050'); D.poly(g, [[-2.6, 2.4], [2.6, 2.4], [2.3, 3.0], [-2.3, 3.0]]); g.fillStyle = ink('#a8802a', 'print'); for (let k = 0; k < 10; k++) D.rect(g, -2.4 + k * 0.5, 2.4, 0.05, 0.5); g.fillStyle = ink(C.bone); for (const sd of [-1, 1]) P2.fillLimb(g, sd * 2.0, 2.9, sd * 2.6, 3.3, sd * 2.4, 3.8, 0.12, 0.04); }, { w: 5.8, h: 4.0, name: 'porch' });
  const tipi = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#4e4462'); D.poly(g, [[-2.0, 0], [2.0, 0], [0.15, 5.4], [-0.15, 5.4]]); g.fillStyle = ink('#2a1a1e'); D.poly(g, [[-0.55, 0], [0.55, 0], [0, 1.6]]); g.strokeStyle = ink('#f4ecdc', 'print'); g.lineWidth = 0.1; for (const [cx, cy] of [[-0.9, 1.6], [0.9, 1.9], [0, 3.2]]) { g.beginPath(); for (let t = 0; t < 13; t += 0.2) { const rr = 0.022 * t; g.lineTo(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr); } g.stroke(); } g.fillStyle = ink('#c84a2a', 'print'); for (let k = 0; k < 9; k++) D.poly(g, [[-1.7 + k * 0.38, 0.35], [-1.52 + k * 0.38, 0.6], [-1.34 + k * 0.38, 0.35]]); g.strokeStyle = ink('#5a3a22'); g.lineWidth = 0.12; for (const sd of [-1, 0.2, 1]) { g.beginPath(); g.moveTo(sd * 0.1, 5.2); g.lineTo(sd * 0.7, 6.2); g.stroke(); } g.strokeStyle = ink('#c8a870'); g.lineWidth = 0.1; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, 5.5); g.quadraticCurveTo(sd * 0.8, 6.1, sd * 1.0, 6.9); g.moveTo(sd * 0.5, 6.0); g.lineTo(sd * 0.95, 6.15); g.stroke(); } }, { w: 4.4, h: 7.1, name: 'tipi' });
  const drum = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); for (const sd of [-1, 1]) D.poly(g, [[sd * 0.55, 0], [sd * 0.4, 0], [-sd * 0.2, 1.3], [-sd * 0.05, 1.3]]); g.fillStyle = ink('#c8a870'); D.ell(g, 0, 1.6, 0.6, 0.6); g.fillStyle = ink('#9a3328', 'print'); D.ell(g, 0, 1.6, 0.18, 0.18); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; D.rect(g, Math.cos(a) * 0.4 - 0.03, 1.6 + Math.sin(a) * 0.4 - 0.03, 0.06, 0.06); } }, { w: 1.6, h: 2.3, name: 'drum' });
  const spiritPoles = () => P2.drawnPiece((g, ink) => { for (const [x, h] of [[-0.9, 2.6], [0, 3.2], [0.9, 2.3]]) { g.fillStyle = ink('#5a3a22'); D.rect(g, x - 0.07, 0, 0.14, h); g.fillStyle = ink(C.bone); D.ell(g, x, h + 0.15, 0.2, 0.17); g.fillStyle = ink('#e0a24a'); P2.fillLeaf(g, x + 0.05, h - 0.3, 0.55, -1.1, 0.3); g.fillStyle = ink('#f4ecdc'); for (let k = 0; k < 3; k++) D.rect(g, x + 0.12, h - 0.9 - k * 0.25, 0.05, 0.22); } }, { w: 2.6, h: 3.6, name: 'spirit poles' });
  const herbRack = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); for (const sd of [-1, 1]) D.rect(g, sd * 1.3 - 0.07, 0, 0.14, 2.3); D.rect(g, -1.4, 2.2, 2.8, 0.1); for (let k = 0; k < 7; k++) { g.fillStyle = ink(k % 3 === 0 ? '#c8a050' : k % 2 ? '#6a8a3a' : '#8a9a4a'); P2.fillLeaf(g, -1.1 + k * 0.37, 2.2, 0.85, -Math.PI / 2, 0.42); } g.fillStyle = ink('#b8683a'); D.ell(g, -0.5, 0.3, 0.3, 0.3); D.ell(g, 0.4, 0.25, 0.25, 0.25); }, { w: 3.0, h: 2.6, name: 'herb rack' });
  const stretcher = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); for (const sd of [-1, 1]) { D.poly(g, [[sd * 1.2 - 0.1, 0], [sd * 1.2 + 0.1, 0], [sd * 1.0 + 0.05, 0.6], [sd * 1.0 - 0.1, 0.6]]); } D.rect(g, -1.7, 0.6, 3.4, 0.1); g.fillStyle = ink('#b8885a'); D.rect(g, -1.4, 0.68, 2.8, 0.18, 0.05); g.fillStyle = ink('#7a8a4a', 'print'); D.rect(g, -0.4, 0.68, 0.8, 0.18); }, { w: 3.6, h: 1.0, name: 'stretcher' });
  const bedsPorch = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); for (const x of [-2.0, 2.0]) D.rect(g, x - 0.1, 0, 0.2, 2.2); g.fillStyle = ink('#8a5a3a'); D.poly(g, [[-2.4, 2.1], [2.4, 2.3], [2.4, 2.65], [-2.4, 2.45]]); for (const x of [-1.2, 0.2]) { g.fillStyle = ink('#d8b870'); D.rect(g, x - 0.6, 0, 1.2, 0.35, 0.12); g.fillStyle = ink('#a05a3a'); D.rect(g, x - 0.3, 0.25, 0.85, 0.18, 0.06); } g.fillStyle = ink('#6a8a3a'); for (let k = 0; k < 6; k++) P2.fillLeaf(g, -2.0 + k * 0.8, 2.15, 0.55, -Math.PI / 2, 0.4); g.fillStyle = ink('#b8683a'); D.ell(g, 1.6, 0.35, 0.3, 0.35); }, { w: 5.0, h: 2.9, name: 'beds porch' });
  HUTS.forEach(([x, z, r, hide, m], i) => {
    if (OWN[i]?.hide) hide = OWN[i].hide;
    mark(x, z, r + 1.4);
    const [t1, t2] = i === 0 ? [quest('V17_EVALUATION'), quest('V17_IMPROVEMENT')] : i % 2 ? [quest('V17_SUPPORT'), quest('V17_OPERATIONS')] : [quest('V17_OPERATIONS'), quest('V17_IMPROVEMENT')];
    const own0 = OWN[i], k = own0?.scale || { w: 1, d: 1, wallH: 1, roofH: 1 }, size = { w: r * 1.6 * k.w, d: r * 1.15 * k.d, wallH: 2.0 * k.wallH, roofH: 1.9 * k.roofH };
    if (own0?.r) r = own0.r;
    const slot = { i, x, z };
    const own = OWN[i], fz = z + size.d / 2 + 0.9;   // in front of the door
    staged(t1, () => {
      if (i === 6) { const tp = popup(...tipi(), { x, z, cross: true, scale: 1.45 }); emitAt('violet', tp, x, 9.4, z); popup(...drum(), { x: x + 3.0, z: z + 1.8 }); popup(...spiritPoles(), { x: x - 3.2, z: z + 1.2 }); popup(...spiritPoles(), { x: x + 3.4, z: z - 1.0, scale: 0.9 }); walk.solid(x, z, 2.6); }
      else hut(x, z, r, { hide, mark: own?.mark || m });
      if (i === 0) { popup(...tuskArch(), { x, z: z + r * 0.95, yaw: 0, scale: 1.35 }); popup(...skullPole(), { x: x + r + 0.9, z: z + 1.2, scale: 1.5 }); popup(...banner(), { x: x - r - 0.8, z: z + 0.8, scale: 1.3 }); popup(...banner(), { x: x + r + 0.6, z: z - 1.6, scale: 1.1 }); popup(...boneFence(), { x, z: z + r + 2.0, scale: 1.1 }); }
      if (i === 4) { popup(...herbRack(), { x: x + r + 0.6, z: z + 0.8 }); popup(...stretcher(), { x: x - 0.3, z: z + r + 1.4 }); popup(...herbBeds(), { x: x - r - 1.6, z: z + 1.4 }); const sp = popup(...steamPot(), { x: x + r + 0.9, z: z + 2.4 }); emitAt('steam', sp, x + r + 0.9, 1.2, z + 2.4); }
    }, { undo: true, slot: { ...slot, kind: 'hut' } });
    staged(() => t1() && !t2(), () => {
      houseOf(x, z - 0.3, { ...size, wattle: true, seed: 900 + i * 7 });
      if (i === 0) { popup(...skullPole(), { x: x + size.w / 2 + 0.8, z: z + 0.9 }); popup(...banner(), { x: x - size.w / 2 - 0.7, z: z + 0.6 }); }
      if (i === 6) { popup(...spiritPoles(), { x: x - size.w / 2 - 1.0, z: z + 1.0 }); popup(...drum(), { x: x + size.w / 2 + 0.8, z: z + 1.3 }); }
      if (i === 4) popup(...herbRack(), { x: x + size.w / 2 + 0.6, z: z + 0.8 });
    }, { slot: { ...slot, kind: 'wattle' } });
    staged(t2, () => {
      const c = houseOf(x, z - 0.3, { ...size, seed: 950 + i * 7, sign: own?.sign || 'hand', crest: own?.crest || null, wall: own?.wall, roof: own?.roof, band: own?.band });
      if (i === 6) { const v = new THREE.Object3D(); c.top.add(v); emitAt('violet', c.h, 0, 0, 0, v); } else { c.dummy = new THREE.Object3D(); c.top.add(c.dummy); CHIMNEYS.push(c); }
      if (i === 0) { popup(...porch(), { x, z: fz, yaw: 0, scale: 1.3 }); popup(...skullPole(), { x: x + size.w / 2 + 1.2, z: z + 1.2, scale: 1.5 }); popup(...banner(), { x: x - size.w / 2 - 1.1, z: z + 1.0, scale: 1.3 }); popup(...banner(), { x: x + size.w / 2 + 0.5, z: z - 1.8, scale: 1.1 }); popup(...boneFence(), { x, z: fz + 2.2, scale: 1.1 }); }
      if (i === 6) { popup(...spiritPoles(), { x: x - size.w / 2 - 1.0, z: z + 1.0 }); popup(...spiritPoles(), { x: x + size.w / 2 + 1.0, z: z - 1.0, scale: 0.9 }); popup(...drum(), { x: x + size.w / 2 + 0.8, z: z + 1.6 }); }
      if (i === 4) { popup(...bedsPorch(), { x: x + 0.2, z: fz + 0.3 }); popup(...herbRack(), { x: x + size.w / 2 + 0.9, z: z + 0.8 }); popup(...herbBeds(), { x: x - size.w / 2 - 1.8, z: z + 1.4 }); const sp = popup(...steamPot(), { x: x + size.w / 2 + 1.2, z: fz + 1.0 }); emitAt('steam', sp, x + size.w / 2 + 1.2, 1.2, fz + 1.0); }
    }, { slot: { ...slot, kind: 'torchis' } });
  });
  // ---- the sanctuary: the Grand Menhir at the far end; the policy tablet appears once the duel is won ---------------
  const MEN = menhir(0, -22.5); mark(0, -22.5, 7);
  // ---- the trades: the flint workshop (west), the woodcutters, the stores (east) ---------------------------------
  const A = SITES.atelier_silex, B = SITES.bois_construction, S = SITES.stockage;
  popup(...leanTo('flint'), { x: A.x - 1.2, z: A.z - 3.2, yaw: 0.15 }); popup(...anvil(), { x: A.x + 0.4, z: A.z - 1.3 }); mark(A.x, A.z - 2, 3.4);
  popup(...logs(), { x: B.x - 1.8, z: B.z - 2.2 }); popup(...logs(), { x: B.x - 0.6, z: B.z - 2.8, yaw: 0.3 }); popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#7a4a2a'); D.rect(g, -0.6, 0, 1.2, 0.8, 0.1); g.fillStyle = ink('#e0b080'); D.ell(g, 0, 0.8, 0.6, 0.15); g.fillStyle = ink('#5a3a22'); D.poly(g, [[0.1, 0.85], [0.25, 0.85], [0.9, 2.0], [0.75, 2.05]]); g.fillStyle = ink(C.stone); D.poly(g, [[0.6, 1.8], [1.2, 1.6], [1.05, 2.2]]); }, { w: 2.0, h: 2.3, name: 'block' }), { x: B.x + 1.6, z: B.z - 1.2 }); mark(B.x, B.z - 2, 3.4);
  popup(...granary(), { x: S.x + 2.4, z: S.z - 2.6, solid: 1.4 }); popup(...pots(), { x: S.x - 0.4, z: S.z - 1.4 }); mark(S.x + 1, S.z - 2, 3.6);
  popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#c8b090'); D.rect(g, -2, 0, 4, 2.6, 0.1); g.fillStyle = ink(C.red, 'print'); D.ell(g, -0.9, 1.4, 0.45, 0.3); D.poly(g, [[0.2, 0.6], [1.6, 1.0], [0.6, 2.0]]); g.fillStyle = ink(C.ink, 'print'); for (let k = 0; k < 4; k++) D.rect(g, -1.6 + k * 0.9, 0.4, 0.08, 0.5); }, { w: 4.4, h: 2.8, name: 'painted wall' }), { x: SITES.nork.x - 0.8, z: SITES.nork.z - 2, yaw: 0.1 }); mark(SITES.nork.x, SITES.nork.z - 1, 3);
  popup(...pots(), { x: SITES.repos.x + 2.2, z: SITES.repos.z - 1.2 });
  for (const [dx, dz, w] of [[0, -2, 4.2], [3, 0, 3.4], [-2.5, 0.6, 3]]) popup(...rock(w), { x: SITES.pierre_carriere.x + dx, z: SITES.pierre_carriere.z + dz });
  mark(SITES.chasse_clairiere.x, SITES.chasse_clairiere.z, 4); mark(SITES.pierre_carriere.x, SITES.pierre_carriere.z, 4.5);
  totem(SITES.rassemblement.x + 3.2, SITES.rassemblement.z - 1); mark(SITES.rassemblement.x, SITES.rassemblement.z, 3.6);
  // ---- the trades as the Unity game has them: the knapper's bench and heat pit, the woodcutters' sawhorse, woodpile
  // and stump, the quarry's sledge, the tanners' beam and pit outside the wall, the smoking rack, the kitchen's oven and
  // quern, the potter's plank and kiln, the stores' baskets; the folds: the wattle fold of goats and sheep south-west of
  // the gate, the pigs' sty, the hens' coop on stilts by the stores
  const piece = (name) => { const Pc = PIECES[name]; return P2.drawnPiece((g, ink) => Pc.draw(g, ink, D, P2, C), { w: Pc.w, h: Pc.h, name }); };
  const beast = (kind, v) => { if (kind === 'mammoth') return mammoth(); const B = BEASTS[kind]; return P2.drawnPiece((g, ink) => B.draw(g, ink, D, P2, C, v), { w: B.w, h: B.h, name: kind }); };
  popup(...piece('flintBench'), { x: A.x - 3.4, z: A.z - 0.6 }); popup(...piece('heatPit'), { x: A.x + 2.8, z: A.z - 2.8 }); mark(A.x - 3.4, A.z - 0.6, 2.6);
  popup(...piece('sawhorse'), { x: B.x + 0.4, z: B.z + 1.7 }); popup(...piece('woodpile'), { x: B.x - 3.4, z: B.z - 0.6, solid: 1.2 }); popup(...piece('stumpAxe'), { x: B.x + 2.6, z: B.z + 0.6 }); mark(B.x - 3.4, B.z - 0.6, 2.4);
  popup(...piece('quarrySledge'), { x: SITES.pierre_carriere.x - 3.2, z: SITES.pierre_carriere.z + 1.8 });
  popup(...piece('scrapeBeam'), { x: -27.4, z: -12.6 }); popup(...piece('tanPit'), { x: -25.2, z: -14.2 }); mark(-26.5, -13.4, 3);
  const SMOKER = [20.6, -7.6]; popup(...piece('smokeRack'), { x: SMOKER[0], z: SMOKER[1], solid: 1.2 }); mark(SMOKER[0], SMOKER[1], 2.8);
  popup(...piece('oven'), { x: 10.8, z: -9.4, solid: 1 }); popup(...piece('quern'), { x: 12.8, z: -9.0 }); mark(11.8, -9.3, 2.6);
  popup(...piece('pottery'), { x: -21, z: -15.4 }); mark(-21, -15.4, 2.6);
  popup(...piece('baskets'), { x: 12.2, z: -3.4 });
  const FOLD = { x: -17.3, z: 11.1, rx: 3.6, rz: 2.5 };
  for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283, x = FOLD.x + Math.sin(a) * FOLD.rx, z = FOLD.z + Math.cos(a) * FOLD.rz, tx = FOLD.rx * Math.cos(a), tz = -FOLD.rz * Math.sin(a); let yaw = Math.atan2(-tz, tx); if (Math.cos(yaw) < 0) yaw += Math.PI; popup(...piece('hurdle'), { x, z, yaw, scale: Math.cos(a) > 0.5 ? 0.75 : 0.9 }); walk.solid(x, z, 0.5); }
  mark(FOLD.x, FOLD.z, 5);
  popup(...piece('sty'), { x: -25.6, z: 4.4 }); for (const [x, z, yaw] of [[-27.4, 7.6, 0.4], [-24.0, 8.2, -0.3]]) popup(...piece('hurdle'), { x, z, yaw, scale: 0.8 }); mark(-25.6, 6, 3.6);
  popup(...piece('coop'), { x: 21.2, z: -3.6, solid: 1.3 }); mark(21, -2, 3.2);
  // the herds: tame and wild, each a card of its kind (a few coats), set free to graze, peck, nap or keep away
  const HERD = [];
  for (const hd of HERDS) hd.at.forEach(([x, z], v) => { HERD.push({ hd, x, z, h: popup(...beast(hd.kind, v), { x, z, scale: hd.scale }) }); if (hd.wild) mark(x, z, 3.2); });
  // ---- the palisade: four printed panels stamped all round the oval; the gate's posts; the wall grows with the story --
  const PANELS = [0, 1, 2, 3].map((k) => { const [pts, paint] = stakes(700 + k); return [pts, H.printed(pts, paint)]; });
  const segs = [];
  for (let i = 0; i < 44; i++) {
    const a = (i + 0.5) / 44 * 6.283 - Math.PI; if (inGap(a)) continue;
    const [x, z] = wallAt(a), tx = WALL.rx * Math.cos(a), tz = -WALL.rz * Math.sin(a); let yaw = Math.atan2(-tz, tx); if (Math.cos(yaw) < 0) yaw += Math.PI;
    segs.push({ x, z, yaw, k: i, front: Math.cos(a) > 0.55 });
  }
  const panel = (s) => { const [pts, mat] = PANELS[s.k % 4]; popup(pts, null, { materials: mat, x: s.x, z: s.z, yaw: s.yaw, scale: s.front ? 0.7 : 1 }); };
  const growth = [quest('V17_CONTEXT'), quest('V17_SUPPORT'), quest('V17_OPERATIONS'), quest('V17_IMPROVEMENT')];
  segs.forEach((s, i) => { const tier = (i * 7) % 10; if (tier < 5) panel(s); else staged(growth[Math.min(3, tier - 5)] ?? growth[3], () => panel(s)); });
  for (const s of [-1, 1]) popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); D.rect(g, -0.22, 0, 0.44, 4.2); g.fillStyle = ink('#c8a870'); D.rect(g, -0.26, 1.2, 0.52, 0.2); D.rect(g, -0.26, 3.2, 0.52, 0.2); g.fillStyle = ink(C.bone); D.ell(g, 0, 4.35, 0.32, 0.3); }, { w: 1.0, h: 4.8, name: 'gate post' }), { x: s * 3.3, z: 8.3, yaw: 0 });
  staged(quest(MENHIR_QUEST), () => popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#6a4024'); D.rect(g, -3.6, 3.7, 7.2, 0.35, 0.1); g.fillStyle = ink(C.bone); D.ell(g, 0, 4.35, 0.75, 0.6); D.rect(g, -0.4, 3.85, 0.8, 0.4, 0.1); for (const s2 of [-1, 1]) P2.fillLimb(g, s2 * 0.5, 4.5, s2 * 1.8, 5.4, s2 * 1.4, 4.1, 0.22, 0.08); g.fillStyle = ink('#2a1a1e', 'print'); D.ell(g, -0.28, 4.4, 0.16, 0.18); D.ell(g, 0.28, 4.4, 0.16, 0.18); }, { w: 7.6, h: 5.6, name: 'lintel' }), { x: 0, z: 8.25, yaw: 0 }));

  // ---- chapters and choices -----------------------------------------------------------------------------------------
  // I : context: the scope is staked out, ochre-tipped markers round the village
  staged(quest('V17_CONTEXT'), () => { for (const [x, z] of [[-27, -6], [27, -6], [-6, -29.5], [17, 10.5], [-14, 9.5]]) popup(...marker(), { x, z, scale: 1.5 }); });
  // II : the duel won: the policy carved on a tablet at the menhir's foot
  staged(quest(MENHIR_QUEST), () => popup(...tablet(), { x: 0, z: -19.3 }));
  // III : the hunt for risks: the flint workshop, cut too close to the path (difference 11), gets a wicker screen and a roped-off zone
  staged(quest('V17_RISKS'), () => { popup(...wicker(), { x: A.x + 1.2, z: A.z + 0.6, yaw: -0.1 }); popup(...rope(5.5), { x: A.x - 0.5, z: A.z - 5.2, yaw: 0 }); });
  // IV : the means: three chests at the stores, the notice post with the tablets on the square
  staged(quest('V17_SUPPORT'), () => { popup(...chests(), { x: S.x - 2.4, z: S.z - 0.2 }); popup(...noticePost(), { x: 4.6, z: -10.2 }); });
  // V : the shelter: bare arches until the roof is chosen; C (checked) a sound hut; B (makeshift) the hut on props;
  //     A maintained against the alert: the collapse, and a cairn for the builder
  const Hb = SITES.habitations;
  staged(any(flag('choice:D_ABRI_A'), flag('choice:D_ABRI_B'), flag('choice:D_ABRI_C')), () => popup(...P2.drawnPiece((g, ink) => { g.strokeStyle = ink(C.bone); g.lineWidth = 0.3; for (const s of [-1.6, 0, 1.6]) { g.beginPath(); g.ellipse(s, 0, 1.3, 2.9, 0, Math.PI, 0, true); g.stroke(); } g.fillStyle = ink(C.bone); D.rect(g, -3, 0, 6, 0.3); g.fillStyle = ink('#7a4a2a'); D.rect(g, 2.2, 0, 1.4, 0.4, 0.1); }, { w: 6.6, h: 3.2, name: 'frame' }), { x: Hb.x, z: Hb.z - 0.6, yaw: 0 }), { undo: true });
  staged(any(flag('effective:M_V_ABRI'), flag('choice:D_ABRI_B')), () => hut(Hb.x, Hb.z - 1, 2.9, { hide: '#9a6a42', mark: 'hands', solid: false }));
  staged(flag('choice:D_ABRI_B'), () => popup(...props(), { x: Hb.x, z: Hb.z + 1.9 }));
  staged(flag('catastrophe'), () => { popup(...rubble(), { x: Hb.x, z: Hb.z - 0.6 }); popup(...rock(1.6), { x: Hb.x + 3.4, z: Hb.z + 1.2, scale: 0.8 }); });
  // VI : the 15 differences: what the tribe changed
  //   1 : the fire inside the tent: smoke out of the doorway, then the hearth moved outside in its stone ring
  staged(quest('V17_OPERATIONS'), () => popup(...smoke(), { x: -11, z: -5.2, cross: true, sway: 0.4 }), { undo: true });
  staged(quest('V17_OPERATIONS'), () => hearthAt(-11, -3.9, { lamp: false }));
  //   9 : the building site in the walkways: clutter on the path, then a roped-off zone
  staged(quest('V17_OPERATIONS'), () => popup(...clutter(), { x: 11.5, z: -13.2, yaw: 0.4 }), { undo: true });
  staged(quest('V17_OPERATIONS'), () => popup(...rope(6.5, '#c84a2a'), { x: Hb.x, z: Hb.z + 3.1 }));
  //  12 : Neila's stores stacked unsteadily, then a braced rack and clear passages
  staged(quest('V17_OPERATIONS'), () => popup(...wobblyPile(), { x: S.x - 2.6, z: S.z - 2.4 }), { undo: true });
  staged(quest('V17_OPERATIONS'), () => popup(...rack(), { x: S.x - 2.2, z: S.z - 2.8 }));
  //  14 : the river ford grown dangerous, then a footbridge; 5 : the megalith on rollers with levers; 3 : the pigments
  //  under a ventilated hood; 15 : the hides heaped on the square, then racks checked outside the wall
  staged(quest('V17_OPERATIONS'), () => popup(...stepping(), { x: 32, z: -10, yaw: 0 }), { undo: true });
  staged(quest('V17_OPERATIONS'), () => popup(...bridge(), { x: 31.5, z: -10, yaw: 0 }));
  staged(quest('V17_OPERATIONS'), () => popup(...rollers(), { x: SITES.pierre_carriere.x - 4.4, z: SITES.pierre_carriere.z + 1.6 }));
  staged(quest('V17_OPERATIONS'), () => popup(...pigmentHood(), { x: SITES.nork.x + 2.6, z: SITES.nork.z - 1.6 }));
  staged(quest('V17_OPERATIONS'), () => popup(...hideHeap(), { x: -3.6, z: -1.8 }), { undo: true });
  staged(quest('V17_OPERATIONS'), () => { for (const [x, z] of [[-28, -17], [-25.5, -21]]) popup(...hidesRack(), { x, z }); });
  // VII : fire!: the alarm horn on the square and water jars by the huts
  const emergencySetup = () => campaign.state.flags['fire:plan-installed'] || campaign.state.done.includes('V17_PREPARE_FIRE');
  staged(emergencySetup, () => popup(...hornPost(), { x: 2.4, z: -10.9, scale: 1.4 }));
  // the fire's preparation (its game) leaves water jars by the huts and a water point of jars and a hide trough west of
  // the square: the bucket chain draws from it when the fire takes
  const WATER = [-6.2, -2.6];
  staged(emergencySetup, () => { for (const [x, z] of [[-5, 1.5], [12.6, 1.6], [-8.6, -6], [10, -11.5]]) popup(...pots(), { x, z, scale: 0.6 }); popup(...pots(), { x: WATER[0] - 0.6, z: WATER[1] - 0.5, scale: 0.9 }); popup(...trough(), { x: WATER[0] + 0.9, z: WATER[1] + 0.2, scale: 0.9 }); });
  // VIII : the elders' audit: a ring of seats by the sanctuary
  staged(quest('V17_EVALUATION'), () => popup(...seats(), { x: -4.2, z: -18.4, yaw: 0.2, scale: 0.8 }));
  // the métamorphose (C03): Aurélien's own statue, under the awning he "had always planned"
  staged(quest('V17_OPERATIONS'), () => popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.stone); D.rect(g, -0.9, 0, 1.8, 0.8, 0.08); g.fillStyle = ink(C.stoneB); D.poly(g, [[-0.5, 0.8], [0.5, 0.8], [0.42, 2.1], [-0.42, 2.1]]); D.ell(g, 0, 2.5, 0.38, 0.42); D.rect(g, -0.75, 1.35, 0.25, 0.7, 0.08); D.rect(g, 0.5, 1.35, 0.25, 0.7, 0.08); g.fillStyle = ink(sh(C.stone, -0.25), 'print'); D.ell(g, -0.12, 2.55, 0.05, 0.06); D.ell(g, 0.12, 2.55, 0.05, 0.06); D.poly(g, [[-0.25, 2.2], [0.25, 2.2], [0, 1.85]]); g.fillStyle = ink('#5a3a22'); for (const sd of [-1, 1]) D.rect(g, sd * 1.35 - 0.07, 0, 0.14, 3.4); g.fillStyle = ink('#c8402e'); D.poly(g, [[-1.7, 3.2], [1.7, 3.2], [1.5, 3.7], [-1.5, 3.7]]); g.fillStyle = ink('#e0a24a', 'print'); for (let k = 0; k < 6; k++) D.poly(g, [[-1.7 + k * 0.57, 3.2], [-1.42 + k * 0.57, 2.95], [-1.13 + k * 0.57, 3.2]]); }, { w: 3.8, h: 3.9, name: 'statue' }), { x: -5.8, z: -11.6 }));
  // the next cycle (C06): an immense stone wheel stands before the gate
  staged(quest('V17_IMPROVEMENT'), () => popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.stone); D.ell(g, 0, 2.6, 2.5, 2.5); g.fillStyle = ink(sh(C.stone, 0.12)); D.ell(g, -0.2, 2.75, 2.0, 2.0); g.fillStyle = ink('#3a3448'); D.ell(g, 0, 2.6, 0.45, 0.45); g.fillStyle = ink(sh(C.stone, -0.3), 'print'); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; D.poly(g, [[Math.cos(a) * 0.6, 2.6 + Math.sin(a) * 0.6], [Math.cos(a + 0.12) * 1.9, 2.6 + Math.sin(a + 0.12) * 1.9], [Math.cos(a - 0.12) * 1.9, 2.6 + Math.sin(a - 0.12) * 1.9]]); } g.fillStyle = ink('#5a3a22'); D.poly(g, [[-1.6, 0], [-0.6, 0], [-1.1, 0.5]]); D.poly(g, [[0.6, 0], [1.6, 0], [1.1, 0.5]]); }, { w: 5.4, h: 5.4, name: 'wheel' }), { x: -7, z: 10.5 })); mark(-7, 10.5, 5);
  // the village answers its prosperity (campaign.tier: the decisions right or wrong, the dead): kept up it flowers,
  // garlands over the doors and pots by the walls; let go, refuse heaps rot by the huts, hides hang torn on crooked
  // stakes, stumps of cut trees nobody replants
  const T = (...ts) => () => ts.includes(campaign.tier());
  const refuse = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#6a5a42'); D.ell(g, 0, 0.3, 1.1, 0.35); g.fillStyle = ink('#e8dcc0'); for (const [x, y, a] of [[-0.6, 0.55, 0.4], [0.1, 0.7, -0.3], [0.6, 0.5, 0.2]]) { g.save(); g.translate(x, y); g.rotate(a); D.rect(g, -0.32, -0.05, 0.64, 0.1, 0.05); D.ell(g, -0.34, 0, 0.09, 0.09); D.ell(g, 0.34, 0, 0.09, 0.09); g.restore(); } g.fillStyle = ink('#a0583a'); D.poly(g, [[-0.2, 0.3], [0.25, 0.3], [0.3, 0.75], [0.05, 0.62], [-0.15, 0.8]]); g.fillStyle = ink('#3a3020', 'print'); for (let k = 0; k < 7; k++) D.ell(g, -0.8 + k * 0.27, 0.95 + (k % 3) * 0.12, 0.03, 0.03); }, { w: 2.4, h: 1.2, name: 'refuse' });
  const tornHide = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); D.poly(g, [[-0.08, 0], [0.08, 0], [0.22, 2.4], [0.08, 2.4]]); g.fillStyle = ink('#a07a52'); D.poly(g, [[0.1, 2.3], [1.3, 2.1], [1.2, 1.5], [0.95, 1.65], [0.8, 1.1], [0.55, 1.4], [0.35, 0.95], [0.14, 1.3]]); g.fillStyle = ink('#3a2418', 'print'); D.ell(g, 0.7, 1.8, 0.12, 0.09); }, { w: 1.6, h: 2.6, name: 'tornHide' });
  const stump = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#6a4a2a'); D.poly(g, [[-0.45, 0], [0.45, 0], [0.38, 0.6], [0.2, 0.75], [0.05, 0.6], [-0.15, 0.78], [-0.38, 0.6]]); g.fillStyle = ink('#c8a870', 'print'); D.ell(g, 0, 0.62, 0.22, 0.06); }, { w: 1.2, h: 1.0, name: 'stump' });
  const flowerPots = () => P2.drawnPiece((g, ink) => { for (const [x, c] of [[-0.45, '#c84a2a'], [0.05, '#e0a24a'], [0.5, '#ead9b8']]) { g.fillStyle = ink('#a0583a'); D.poly(g, [[x - 0.2, 0], [x + 0.2, 0], [x + 0.25, 0.4], [x - 0.25, 0.4]]); g.fillStyle = ink('#5a7a32'); for (let k = -1; k <= 1; k++) D.poly(g, [[x + k * 0.08, 0.38], [x + k * 0.2, 0.85], [x + k * 0.04, 0.8]]); g.fillStyle = ink(c); for (let k = -1; k <= 1; k++) D.ell(g, x + k * 0.2, 0.88, 0.1, 0.1); } }, { w: 1.6, h: 1.1, name: 'pots' });
  const NEAR = [[-6, -1.5], [6.5, -12.5], [-9.5, -14], [9.5, -2.5], [-3, -22], [4.5, 2.5], [-13.5, -6.5], [13.5, -12]];
  NEAR.forEach(([x, z], k) => {
    staged(T('fragile', 'delabre'), () => popup(...refuse(), { x, z, yaw: 0, scale: 0.9 + (k % 3) * 0.15 }));
    if (k % 2) staged(T('delabre'), () => popup(...tornHide(), { x: x + 1.4, z: z - 0.6, yaw: 0 }));
    else staged(T('delabre'), () => popup(...stump(), { x: x - 1.2, z: z + 0.4, yaw: 0 }));
    staged(T('florissant', 'debout'), () => popup(...flowerPots(), { x: x + 0.6, z: z + 0.3, yaw: 0 }));
  });
  staged(T('florissant'), () => { popup(...bunting(7), { x: -9, z: -8.5 }); popup(...bunting(7), { x: 9, z: -8.5 }); popup(...bunting(6), { x: 0, z: 3.5 }); });
  // IX : the next cycle: bunting over the square, a watchtower by the wall
  staged(quest('V17_IMPROVEMENT'), () => { popup(...bunting(10), { x: 0, z: -9.6 }); popup(...tower(), { x: 16, z: -22 }); });

  // ---- torches: a bound stake, a cup of clay, a little fire that flickers and lights the path ---------------------
  const torchCard = P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); D.poly(g, [[-0.1, 0], [0.1, 0], [0.14, 2.5], [-0.14, 2.5]]); g.fillStyle = ink('#c8a870'); D.rect(g, -0.2, 2.2, 0.4, 0.14); D.rect(g, -0.2, 1.4, 0.4, 0.1); g.fillStyle = ink('#4a3030'); D.poly(g, [[-0.3, 2.45], [0.3, 2.45], [0.2, 2.85], [-0.2, 2.85]]); }, { w: 0.9, h: 3.0, name: 'torch' });
  const torchMat = H.printed(torchCard[0], torchCard[1]);
  const torchFire = [0, 1, 2].map((k) => { const [pts, paint] = tongues(77 + k * 5, 2.8, 0.42); return [pts, H.printed(pts, (P) => { paint(P); P.glow((g) => { g.fillStyle = '#fff'; g.fillRect(-1, 2.6, 2, 2); }); }, { cross: true })]; });
  for (const [x, z] of [[-4.6, 7.2], [4.6, 7.2], [-7.6, -8.8], [7.6, -8.4], [-3.4, -17.8], [7, -17.6], [-10.6, -1.4], [10.8, -9.8]]) {
    popup(torchCard[0], null, { materials: torchMat, x, z, yaw: 0 });
    FIRES.push(torchFire.map(([pts, mat]) => { const f = popup(pts, null, { materials: mat, x, z, cross: true, sway: 0.5 }); H.glowing(f.group); return f; }));
    H.lamp(x, 3.0, z, 0.55, 7);
  }

  // ---- the cemetery, outside the wall by the gathering point: a ring of stones, a gate of two tusks; a mound and a
  // standing slab for each villager the tribe has lost (the slab carries the pictogram of their trade, a red hand, their
  // offerings), Dylan's cenotaph that counts his deaths in notches; a little paper ghost wanders above each grave
  const CEM = SITES.cimetiere; mark(CEM.x, CEM.z, 6);
  for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; if (Math.abs(Math.sin(a)) < 0.2 && Math.cos(a) > 0) continue; popup(...rock(0.9), { x: CEM.x + Math.sin(a) * 5, z: CEM.z + Math.cos(a) * 3.4, scale: 0.45, yaw: 0 }); }
  for (const sd of [-1, 1]) popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.bone); P2.fillLimb(g, 0, 0, sd * -0.6, 1.8, sd * 0.4, 3.0, 0.3, 0.1); }, { w: 1.8, h: 3.2, name: 'tusk' }), { x: CEM.x + sd * 1.1, z: CEM.z + 3.6, yaw: 0 });
  const GLYPH = { georges: 'maul', eliott: 'spear', neila: 'pot', orok: 'flame', alban: 'staff', milena: 'eye', uma: 'hut', tarek: 'axe' };
  const glyph = (g, k) => { g.lineCap = g.lineJoin = 'round'; g.beginPath();
    if (k === 'maul') { g.moveTo(0, 0.5); g.lineTo(0, 1.4); g.rect(-0.3, 1.4, 0.6, 0.3); } else if (k === 'spear') { g.moveTo(0, 0.4); g.lineTo(0, 1.4); g.moveTo(-0.18, 1.35); g.lineTo(0, 1.75); g.lineTo(0.18, 1.35); }
    else if (k === 'pot') { g.ellipse(0, 1.0, 0.35, 0.4, 0, 0, 6.283); g.moveTo(-0.2, 1.45); g.lineTo(0.2, 1.45); } else if (k === 'flame') { g.moveTo(0, 0.5); g.quadraticCurveTo(-0.45, 1.0, 0, 1.7); g.quadraticCurveTo(0.45, 1.0, 0, 0.5); }
    else if (k === 'staff') { g.moveTo(0, 0.4); g.lineTo(0, 1.6); g.arc(0.12, 1.6, 0.12, Math.PI, 0); } else if (k === 'eye') { g.moveTo(-0.4, 1.05); g.quadraticCurveTo(0, 1.45, 0.4, 1.05); g.quadraticCurveTo(0, 0.65, -0.4, 1.05); g.moveTo(0.1, 1.05); g.arc(0, 1.05, 0.1, 0, 6.283); }
    else if (k === 'hut') { g.moveTo(-0.45, 0.5); g.quadraticCurveTo(-0.45, 1.6, 0, 1.65); g.quadraticCurveTo(0.45, 1.6, 0.45, 0.5); } else { g.moveTo(-0.1, 0.4); g.lineTo(0.15, 1.6); g.moveTo(0.1, 1.35); g.lineTo(0.45, 1.5); g.lineTo(0.4, 1.15); g.lineTo(0.12, 1.2); }
    g.stroke(); };
  const graveArt = (id) => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#7a5a3a'); D.ell(g, 0, 0.18, 1.3, 0.3);                             // the mound
    g.fillStyle = ink(C.stoneB); D.poly(g, [[-0.55, 0.15], [0.55, 0.15], [0.6, 1.7], [0.1, 2.05], [-0.5, 1.8]]);   // the slab
    g.strokeStyle = ink('#2e2a3c', 'print'); g.lineWidth = 0.09; g.save(); g.translate(-0.02, 0.05); glyph(g, GLYPH[id]); g.restore();
    g.fillStyle = ink('#b8402e', 'print'); D.ell(g, 0.3, 0.42, 0.1, 0.12); for (let f = 0; f < 5; f++) { const a = -0.9 + f * 0.45; D.ell(g, 0.3 + Math.sin(a) * 0.17, 0.42 + Math.cos(a) * 0.17, 0.03, 0.07, -a); }
    g.fillStyle = ink('#e0a24a'); D.ell(g, -0.95, 0.3, 0.16, 0.12); g.fillStyle = ink('#c86a8a'); D.ell(g, 0.9, 0.32, 0.12, 0.1); D.ell(g, 1.05, 0.38, 0.1, 0.08);
  }, { w: 2.8, h: 2.3, name: 'grave ' + id });
  const GRAVE_IDS = Object.keys(GLYPH), graveAt = (k) => [CEM.x - 3.0 + (k % 4) * 2.0, CEM.z - 1.6 + Math.floor(k / 4) * 2.4];
  const graves = { list: GRAVE_IDS.map((id, k) => { const [x, z] = graveAt(k), h = popup(...graveArt(id), { x, z, yaw: 0 }); h.held = true; h.set(0, 0); return { id, h, x, z }; }) };
  // Dylan's cenotaph: a tall stone, a skull, and a notch cut for each time he died (a canvas on its face)
  const ceno = popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.stone); D.poly(g, [[-0.7, 0], [0.7, 0], [0.6, 3.1], [0, 3.5], [-0.62, 3.0]]); g.fillStyle = ink(C.bone, 'print'); D.ell(g, 0, 2.7, 0.32, 0.28); D.rect(g, -0.17, 2.35, 0.34, 0.2, 0.04); g.fillStyle = ink('#2a1a1e', 'print'); D.ell(g, -0.12, 2.72, 0.08, 0.09); D.ell(g, 0.12, 2.72, 0.08, 0.09); }, { w: 1.6, h: 3.6, name: 'cenotaph' }), { x: CEM.x + 3.6, z: CEM.z - 2.2, yaw: 0, solid: 0.6 });
  const tally = (() => { const c = document.createElement('canvas'); c.width = 200; c.height = 260; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.5), new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -4 })); m.position.set(0, 1.2, 0.05); ceno.pivot.add(m);
    let n = -1; return (k) => { if (k === n) return; n = k; const g = c.getContext('2d'); g.clearRect(0, 0, 200, 260); g.lineCap = 'round'; for (let i = 0; i < k; i++) { const grp = Math.floor(i / 5), j = i % 5, x0 = 22 + (grp % 3) * 60, y0 = 20 + Math.floor(grp / 3) * 80; g.strokeStyle = '#2e2a3c'; g.lineWidth = 11; g.beginPath(); if (j < 4) { g.moveTo(x0 + j * 13, y0); g.lineTo(x0 + j * 13, y0 + 66); } else { g.moveTo(x0 - 8, y0 + 56); g.lineTo(x0 + 48, y0 + 8); } g.stroke(); } tex.needsUpdate = true; }; })();
  graves.sync = () => {
    const st = campaign.state, pend = st.accident && !st.accident.played ? st.accident.victim : null;
    for (const gv of graves.list) { const want = st.dead.includes(gv.id) && gv.id !== pend; if (want === !gv.h.held) continue; gv.h.held = !want; gv.h.set(want ? 1 : 0, want && booted ? 0.4 : 0); if (!booted && want) gv.h.reset?.(1); }
    tally(st.dylanDeaths || 0);
  };
  H.onStep(() => { for (const gv of graves.list) gv.h.group.visible = !gv.h.held || gv.h.p > 0.02; });

  // ---- outside the wall: the far ridge with mammoths, crimson pines in the woods, rocks; inside, tufts only ------------
  // the relief round the plain: snow-capped mountains along the north (three ranks, the back one tallest and bluest),
  // their foothills, and rolling hills of grass and ochre down the west and east edges; all beyond where Dylan walks
  const peaks = (w, h, n) => { const pts = [[-w / 2, 0]], tops = []; for (let i = 0; i < n; i++) { const x0 = -w / 2 + w * i / n, x1 = -w / 2 + w * (i + 1) / n, px = x0 + (x1 - x0) * (0.35 + rnd() * 0.3), ph = h * (0.55 + 0.45 * rnd());
    pts.push([x0 + (px - x0) * 0.45, ph * (0.42 + rnd() * 0.12)], [px - (x1 - x0) * 0.06, ph * 0.9], [px, ph], [px + (x1 - x0) * 0.08, ph * 0.86], [x1 - (x1 - px) * 0.3, ph * (0.36 + rnd() * 0.1)]); tops.push([px, ph, (x1 - x0) * 0.22]); }
    pts.push([w / 2, h * 0.3], [w / 2, 0]); return { pts, tops }; };
  const range = (x, z, sc, tint) => H.stack(x, z, [0, 1, 2].map((k) => { const { pts, tops } = peaks(30 - k * 5, 14 - k * 3.6, 4 - (k > 1 ? 1 : 0)), col = sh(tint, -0.16 + k * 0.12);
    return { pts: P2.roughen(pts, rnd), d: k * 2.2, dx: (k - 1) * 3, paint: (P) => { base2(P, col, 0.07); shadeIn(P, tint, 0.28);
      if (k < 2) P.layer((g) => { for (const [px, ph, sw] of tops) { g.beginPath(); g.moveTo(px - sw, ph - sw * 1.1); g.lineTo(px, ph); g.lineTo(px + sw * 0.9, ph - sw * 1.0); g.lineTo(px + sw * 0.35, ph - sw * 0.75); g.lineTo(px, ph - sw * 1.05); g.lineTo(px - sw * 0.45, ph - sw * 0.8); g.closePath(); g.fill(); } }, '#f4f0ea', { lip: 0.6 }); } }; }), { scale: sc, yaw: 0 });
  for (const [x, z, sc] of [[-50, -60, 1.5], [-24, -61, 1.7], [4, -61.5, 1.55], [30, -61, 1.75], [54, -60, 1.5]]) range(x, z, sc, '#7a7a9a');
  const hills = (x, z, sc, tint, yaw) => H.stack(x, z, [0, 1, 2].map((k) => ({ pts: P2.roughen(P2.shape.hill(rnd, { w: 22 - k * 4, h: 5.5 - k * 1.4, bumps: 2 + k }), rnd), d: k * 1.7, paint: (P) => { base2(P, sh(tint, -0.1 + k * 0.09), 0.08); shadeIn(P, tint, 0.22); } })), { scale: sc, yaw });
  for (const [x, z, sc] of [[-40, -56.5, 1.1], [-8, -57, 1.0], [20, -57, 1.15], [46, -56.5, 1.0]]) hills(x, z, sc, '#8a8a5a', 0);   // the foothills
  for (const z of [-44, -26, -8, 10, 26]) { hills(-62, z, 1.0 + rnd() * 0.3, rnd() < 0.5 ? '#9a8a4a' : '#7a8a4a', Math.PI / 2); hills(62, z + 7, 1.0 + rnd() * 0.3, rnd() < 0.5 ? '#9a8a4a' : '#7a8a4a', -Math.PI / 2); }
  const herd = [];
  for (const [, homes] of WILD) for (const [x, z] of homes) mark(x, z, 2.6);   // the beasts' grounds stay clear of pines
  const PV = Array.from({ length: 4 }, () => { const [pts, paint] = pine(); return [pts, H.printed(pts, paint, { cross: true })]; });
  for (let gz = -52; gz <= 30; gz += 3.4) for (let gx = -57; gx <= 57; gx += 3.4) {
    const x = gx + (rnd() - 0.5) * 2.4, z = gz + (rnd() - 0.5) * 2.4, e = ovalE(x, z);
    if (!H.inReach(x, z, 0.05, 4) || !free(x, z, 0.5)) continue;
    if (e > 1.12 && (z < -24 || Math.abs(x) > 27 || z > 12) && rnd() < 0.8 && Math.hypot(x - SITES.rassemblement.x, z - SITES.rassemblement.z) > 5) { const [pts, mat] = PV[Math.floor(rnd() * PV.length)]; TREES.push(Object.assign(popup(pts, null, { materials: mat, x, z, cross: true, scale: 0.85 + rnd() * 0.3, sway: 1.25 }), { baseSway: 1.25 })); mark(x, z, 2.6); }
    else if (rnd() < (e < 1 ? 0.18 : 0.35)) { const grass = e < 1 || rnd() < 0.5; popup(...(grass ? tuft() : rock(between(1.6, 2.6))), { x, z, scale: 0.8 + rnd() * 0.4, sway: grass ? 1.0 : 0 }); mark(x, z, 1.6); }   // grass is loose, a rock never sways
  }


  // ---- the flora of the Paleogene to the Quaternary in the clearings outside the stakes: tree ferns and horsetails by
  // the river, palms and cycads to the south, ginkgos to the north
  const plant = (k) => { const Pl = PLANTS[k]; return P2.drawnPiece((g, ink) => Pl.draw(g, ink, D, P2, C), { w: Pl.w, h: Pl.h, name: k }); };
  const PL = Object.fromEntries(Object.keys(PLANTS).map((k) => { const [pts, paint] = plant(k); return [k, [pts, H.printed(pts, paint, { cross: k !== 'horsetail' })]]; }));
  // how far each plant gives in the wind (degrees x1.6 at the harness): the tall fronds the most, the stiff cycad least
  const PLANT_SWAY = { palm: 1.3, treeFern: 1.2, ginkgo: 1.15, horsetail: 1.05, cycad: 0.7 };
  for (let i = 0; i < 400; i++) {
    const x = -58 + rnd() * 116, z = -53 + rnd() * 86; if (ovalE(x, z) < 1.16 || !free(x, z, 0.2)) continue;
    const rv = RIVER.dist(x, z), k = rv < 9 ? (rnd() < 0.5 ? 'horsetail' : 'treeFern') : z > 8 ? (rnd() < 0.5 ? 'palm' : 'cycad') : z < -28 ? (rnd() < 0.6 ? 'ginkgo' : 'treeFern') : ['cycad', 'treeFern', 'horsetail', 'palm'][Math.floor(rnd() * 4)];
    if (rnd() > 0.32) continue; const [pts, mat] = PL[k], sw = PLANT_SWAY[k] ?? 1; TREES.push(Object.assign(popup(pts, null, { materials: mat, x, z, cross: k !== 'horsetail', scale: 0.8 + rnd() * 0.5, sway: sw }), { baseSway: sw })); mark(x, z, 1.8);
  }
  // ---- the paths as a network: villagers (and the GPS ribbon) go from place to place along them, not through the huts.
  // Nodes every ~2 units along each path, merged where paths meet; a route joins the start and the end to their nearest
  // nodes, then Dijkstra; the result is thinned where it runs straight
  const NET = (() => {
    const nodes = [], adj = [];
    const node = (x, z) => { for (let i = 0; i < nodes.length; i++) if (Math.hypot(nodes[i][0] - x, nodes[i][1] - z) < 0.9) return i; nodes.push([x, z]); adj.push([]); return nodes.length - 1; };
    const link = (a, b) => { if (a === b) return; const d = Math.hypot(nodes[a][0] - nodes[b][0], nodes[a][1] - nodes[b][1]); adj[a].push([b, d]); adj[b].push([a, d]); };
    for (const pl of PATHS) { let prev = null; for (let i = 0; i < pl.length - 1; i++) { const [x0, z0] = pl[i], [x1, z1] = pl[i + 1], n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 2)); for (let k = i ? 1 : 0; k <= n; k++) { const id = node(x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n); if (prev != null) link(prev, id); prev = id; } } }
    // a ring of waypoints round every big obstacle that stands on a path (the great hearth, the shaman's tipi...): the
    // way goes round it, never through the fire; which links are really walkable is checked at each route (route())
    const onNet = nodes.length;
    for (const q of walk.solids) { if (q.seg || q.r < 0.9 || !nodes.slice(0, onNet).some(([x, z]) => Math.hypot(x - q.x, z - q.z) < q.r + 1.5)) continue;
      const R = q.r + 1.3, ring = Array.from({ length: 10 }, (_, k) => { nodes.push([q.x + Math.cos(k / 10 * 6.283) * R, q.z + Math.sin(k / 10 * 6.283) * R]); adj.push([]); return nodes.length - 1; });
      ring.forEach((id, k) => { link(id, ring[(k + 1) % 10]); for (let j = 0; j < onNet; j++) if (Math.hypot(nodes[j][0] - nodes[id][0], nodes[j][1] - nodes[id][1]) < R + 2.4) link(id, j); }); }
    return { nodes, adj };
  })();
  const nearestNodes = (x, z, k = 2) => NET.nodes.map((n, i) => [i, Math.hypot(n[0] - x, n[1] - z)]).sort((a, b) => a[1] - b[1]).slice(0, k);
  // a stretch is walkable when nothing stops a walker anywhere along it (the hearth's fire, a house, a fence, a hidden
  // stage's solid is gone, so it never counts): the GPS ribbon and the villagers only ever take walkable stretches.
  // The links of the network are checked once per state of the solids (a staged hut that rises changes it).
  const clear = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 0.45)); for (let k = 1; k < n; k++) if (walk.why(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n)) return false; return true; };
  let linkSig = null, linkOk = null;
  const links = () => { const sig = walk.solids.reduce((t, q, i) => t + (q.r || 0) * (i + 1), 0); if (sig !== linkSig) { linkSig = sig; linkOk = NET.adj.map((ls, i) => ls.filter(([j]) => !walk.why(...NET.nodes[j]) && !walk.why(...NET.nodes[i]) && clear(NET.nodes[i], NET.nodes[j]))); } return linkOk; };
  const freeNear = (p) => { if (!walk.why(p[0], p[1])) return p; for (let r = 0.6; r < 6; r += 0.6) for (let k = 0; k < 12; k++) { const q = [p[0] + Math.cos(k / 12 * 6.283) * r, p[1] + Math.sin(k / 12 * 6.283) * r]; if (!walk.why(q[0], q[1])) return q; } return p; };   // a goal inside the hearth or a house: its nearest free spot
  function route(from, to) {
    to = freeNear(to); from = freeNear(from);
    const N = NET.nodes.length, S = N, T = N + 1, dist = new Float64Array(N + 2).fill(Infinity), prev = new Int32Array(N + 2).fill(-1), done = new Uint8Array(N + 2);
    const direct = Math.hypot(to[0] - from[0], to[1] - from[1]), ok = links(), straight = clear(from, to);
    const ends = (p) => nearestNodes(p[0], p[1], 6).filter(([j]) => clear(p, NET.nodes[j])).slice(0, 2);   // joined to the network by a clear stretch
    const into = new Map(ends(to).map(([j, d]) => [j, d]));
    const extra = (i) => (i === S ? ends(from) : i < N ? [...ok[i], ...(into.has(i) ? [[T, into.get(i)]] : [])] : []);
    dist[S] = 0;
    for (;;) { let u = -1, best = Infinity; for (let i = 0; i < N + 2; i++) if (!done[i] && dist[i] < best) { best = dist[i]; u = i; } if (u < 0 || u === T) break; done[u] = 1; for (const [v, w] of extra(u)) if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; } }
    if (straight && (!isFinite(dist[T]) || direct < 4 || dist[T] > direct * 2.6)) return [from.slice(), to.slice()];   // close by and clear, or the network goes the long way round: straight
    if (!isFinite(dist[T])) return [from.slice(), to.slice()];   // nothing better known
    const pts = []; for (let v = T; v >= 0; v = prev[v]) pts.unshift(v === S ? from.slice() : v === T ? to.slice() : NET.nodes[v].slice());
    return pts.filter((q, i) => { if (i === 0 || i === pts.length - 1) return true; const a = pts[i - 1], c = pts[i + 1], ux = q[0] - a[0], uz = q[1] - a[1], vx = c[0] - q[0], vz = c[1] - q[1]; return Math.abs(ux * vz - uz * vx) > 0.25 * Math.hypot(ux, uz) * Math.hypot(vx, vz) * 0.2 + 0.05 || !clear(a, c); });   // a point is dropped only if the shortcut is clear
  }

  // ---- real heads: a photo printed on a card and cut out with scissors (a dark cut edge behind it), set on a neck
  // pivot so it can loll; Dylan wears his, and so do Alban, Ouways, Milena, Mathilde, Eliott and Georges. The card's bottom sits just under the neck.
  const photoHead = (url, HW, HH) => {
    const head = new THREE.Group(), tex = new THREE.TextureLoader().load(url); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const geo = new THREE.PlaneGeometry(HW, HH); geo.translate(0, HH / 2 - 0.12, 0);
    const mat = paperMaterial({ map: tex, side: THREE.DoubleSide }); mat.alphaTest = 0.5;
    const face = new THREE.Mesh(geo, mat); face.castShadow = true; face.receiveShadow = true;
    face.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
    const cut = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, color: '#1a0e0c', alphaTest: 0.5, side: THREE.DoubleSide }));   // the card's dark cut edge
    cut.scale.set(1.045, 1.03, 1); cut.position.set(0, -0.02, -0.025); head.add(cut, face);
    return { head, geo };
  };
  // [image, width / height, mouth height from the top (0-1), resting tilt]
  const PHOTO = { alban: ['img/alban-tete.webp', 240 / 328, 0.73, 0.1], nork: ['img/ouways-tete.webp', 240 / 319, 0.73, -0.1], milena: ['img/milena-tete.webp', 240 / 270, 0.68, 0.08],
    mathilde: ['img/mathilde-tete.webp', 240 / 308, 0.67, -0.08], eliott: ['img/eliott-tete.webp', 240 / 300, 0.72, 0.1],
    georges: ['img/georges-tete.webp', 240 / 344, 0.74, 0.09], neila: ['img/neila-tete.webp', 240 / 342, 0.77, -0.06],
    mathieu: ['img/mathieu-tete.webp', 240 / 264, 0.72, 0.05] };
  // ---- the villagers -------------------------------------------------------------------------------------------------
  const lips = new THREE.CircleGeometry(1,10);
  const lipInk = new THREE.MeshStandardMaterial({color:0x49232b,roughness:1,side:THREE.DoubleSide});   // printed ink: lit and shaded like the card it is on
  const people = {};
  for (const id of Object.keys(LOOK)) {
    const home = HOME[id], [x, z] = typeof home === 'string' ? [SITES[home].x, SITES[home].z] : home;
    const h = popup(...villager(id), { x, z, yaw: 0 });
    const pr = { ...DEFAULT, ...(PROFILE[id] || {}) }, tall = id === 'petit_os' ? 0.7 : 1;
    const p = people[id] = { id, h, home: [x, z], x, z, target: null, y0: h.group.position.y, seed: Object.keys(people).length * 1.7, ph: 0, face: 1, pr };
    p.mouth = new THREE.Mesh(lips,lipInk);
    p.mouth.position.set(0,2.18*tall,.055);
    p.mouth.visible = false;
    h.pivot.add(p.mouth);
    if (PHOTO[id]) {   // the photo head over the printed one; the talking lips move on to the photo's mouth
      const [url, aspect, mv, tilt] = PHOTO[id], HW = 1.2, HH = HW / aspect, { head } = photoHead(url, HW, HH);
      head.position.set(0, 2.0 * tall, 0.06); head.rotation.z = tilt; h.pivot.add(head); p.head = head; p.headTilt = tilt;
      p.mouth.position.set(0, HH * (1 - mv) - 0.12, 0.02); head.add(p.mouth);
    }
    if (pr.prop) {   // the accessory turns about the right hand
      const A = PROPS[pr.prop], [ppts, ppaint] = P2.drawnPiece((g, ink) => A.draw(g, ink, D, P2, C), { w: A.w + 0.4, h: A.h + 1.6, name: 'prop ' + pr.prop }), card = makeCard(ppts, { paint: ppaint, paper: H.paper, thickness: 0.04, edgeWidth: 0.03, pxPerUnit: 56, seed: 800 + p.seed * 10, back: 'mirror', folds: [] });
      const g = new THREE.Group(); g.position.set(0.6, 1.5 * tall, 0.05); g.add(card); h.pivot.add(g); p.propG = g; p.propY = g.position.y;
      if (pr.prop === 'map') { card.position.x = -0.1; p.map = card; card.scale.x = 0.25; }
      if (pr.prop === 'staff') { p.smoke = new THREE.Object3D(); p.smoke.position.set(0, A.tip + 0.1, 0); g.add(p.smoke); }
    }
  }
  // Aurélien's deck chair beside him; Alban's ritual circle with its smoking bowl; Milena's lookout stone on the bank
  popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#a0683e'); D.poly(g, [[-0.9, 0], [-0.75, 0], [0.1, 1.5], [-0.08, 1.6]]); D.poly(g, [[0.5, 0], [0.65, 0], [0.35, 0.7], [0.2, 0.7]]); g.fillStyle = ink('#c8402e'); D.poly(g, [[-0.62, 0.55], [0.6, 0.6], [0.05, 1.45], [-0.15, 1.42]]); g.fillStyle = ink('#e0a24a', 'print'); for (let k = 0; k < 4; k++) D.rect(g, -0.4 + k * 0.22, 0.7 + k * 0.17, 0.08, 0.35); }, { w: 1.9, h: 1.8, name: 'transat' }), { x: SITES.aurelien.x - 1.4, z: SITES.aurelien.z - 0.5 });
  const AL = SITES.alban;
  for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283; if (Math.cos(a) > 0.6) continue; popup(...rock(0.9), { x: AL.x + Math.sin(a) * 1.9, z: AL.z + Math.cos(a) * 1.3, scale: 0.5, yaw: 0 }); }
  popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); D.poly(g, [[-0.3, 0], [0.3, 0], [0.18, 0.5], [-0.18, 0.5]]); g.fillStyle = ink('#3a2a2a'); D.ell(g, 0, 0.62, 0.42, 0.18); g.fillStyle = ink('#e0a24a'); D.ell(g, 0, 0.7, 0.2, 0.06); }, { w: 1.0, h: 0.9, name: 'bowl' }), { x: AL.x + 1.1, z: AL.z - 0.9 });
  popup(...rock(2.0), { x: 26.6, z: -7.4, scale: 0.8 });
  popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); D.rect(g, -0.05, 0, 0.1, 2.2); g.fillStyle = ink('#e0e8f4'); P2.fillLeaf(g, 0.05, 2.0, 0.6, 0.15, 0.35); g.fillStyle = ink('#6f7fb0'); P2.fillLeaf(g, 0.05, 1.7, 0.45, -0.3, 0.35); }, { w: 1.0, h: 2.6, name: 'vane' }), { x: 27.6, z: -6.8 });

  // ---- Dylan, the apprentice: a flat paper puppet like the villagers (one card per part, limbs on pivots); he turns by
  // flipping, as a cut-out does, never showing a profile card inside him ------------------------------------------------
  const dylan = () => {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    const card = ([pts, paint], seed, { x = 0, y = 0, z = 0, ry = 0, parent = body } = {}) => { const m = makeCard(pts, { paint, paper: H.paper, thickness: 0.05, edgeWidth: 0.04, pxPerUnit: 64, seed, back: 'mirror', folds: [] }); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m; };
    const tunic = '#a0683e', sash = '#4a6a8a', skin = C.skin, hair = '#4a2a18';
    const legs = [-0.13, 0.13].map((x, i) => { const hip = new THREE.Group(); hip.position.set(x, 0.95, 0); body.add(hip); const art = (side) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(C.skinB); D.rect(gg, -0.1, 0.2, 0.2, 0.82, 0.06); gg.fillStyle = ink('#6a4a2a'); D.rect(gg, -0.13, 0, side ? 0.36 : 0.26, 0.26, 0.08); gg.fillStyle = ink(C.bone, 'print'); D.rect(gg, -0.13, 0.22, side ? 0.36 : 0.26, 0.05); }, { w: side ? 0.5 : 0.32, h: 1.05, name: 'leg' }); card(art(false), 410 + i, { y: -0.97, parent: hip }); return hip; });
    card(P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(tunic); D.poly(gg, [[-0.45, 0], [0.45, 0], [0.38, 1.3], [-0.38, 1.3]]); gg.fillStyle = ink(sash); D.poly(gg, [[-0.38, 1.25], [-0.2, 1.3], [0.42, 0.2], [0.28, 0.12]]); gg.fillStyle = ink(C.bone, 'print'); for (let k = 0; k < 5; k++) D.poly(gg, [[-0.45 + k * 0.18, 0], [-0.36 + k * 0.18, 0.16], [-0.27 + k * 0.18, 0]]); gg.fillStyle = ink(C.stoneB); D.rect(gg, -0.36, 0.35, 0.32, 0.42, 0.04); gg.fillStyle = ink(C.ink, 'print'); for (let k = 0; k < 3; k++) D.rect(gg, -0.32, 0.45 + k * 0.1, 0.24, 0.03); }, { w: 0.95, h: 1.35, name: 'tunic' }), 401, { y: 0.72 });
    // his own head, printed on a card and cut out with scissors: oversized, set askew on a neck pivot, it lolls as he walks
    const head = new THREE.Group(); head.position.set(0, 1.98, 0.04); head.rotation.z = -0.12; body.add(head);
    const HW = 1.32, HH = 1.83, { head: ph, geo: faceGeo } = photoHead('img/dylan-tete.webp', HW, HH); head.add(ph);
    // his grotesque faces, cut paper glued on the photo: one overlay card, its print swapped by expression
    const exprMat = paperMaterial({ side: THREE.DoubleSide }); exprMat.alphaTest = 0.5;
    const expr = new THREE.Mesh(faceGeo, exprMat); expr.position.z = 0.012; expr.visible = false; head.add(expr);
    const exprTex = {}; for (const n of ['effort', 'scared', 'hit', 'grin']) faceCanvas(n, 2).then((c) => { if (!c) return; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; exprTex[n] = t; });
    let held = '', holdT = 0, shown = '';
    const show = (n) => { if (n === shown) return; shown = n; const t = n && exprTex[n]; expr.visible = !!t; if (t) { exprMat.map = t; exprMat.needsUpdate = true; } };
    g.userData.head = head;
    g.userData.face = (n, secs = 1.5) => { held = n; holdT = secs; show(n); };
    g.userData.faceTick = (dt, walking) => { if (holdT > 0) { holdT -= dt; if (holdT <= 0) held = ''; } show(held || (walking ? 'effort' : '')); };
    const arms = [-0.46, 0.46].map((x, i) => { const s = new THREE.Group(); s.position.set(x, 1.96, 0); body.add(s); const art = (c) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(c); D.rect(gg, -0.09, 0.12, 0.18, 0.68, 0.08); gg.fillStyle = ink(tunic); D.rect(gg, -0.12, 0.55, 0.24, 0.27, 0.08); }, { w: 0.26, h: 0.84, name: 'arm' }); card(art(skin), 430 + i, { y: -0.82, parent: s }); return s; });
    // Les pièces d'origine pivotent uniquement pendant le geste du duel.
    g.userData.duelPose = (hit = 0, kick = false, guard = false, jump = false, recoil = 0, won = false) => {
      const lead = hero.pivot.scale.x < 0 ? 0 : 1, dir = lead ? 1 : -1;
      const raised = won ? 2.5 : guard ? 1.9 : jump ? 1.1 : 0;
      arms[lead].rotation.z = dir * (raised + (kick ? 0 : hit * 1.52) + recoil);
      arms[1-lead].rotation.z = -dir * (raised + hit * .6 + recoil * 1.4);
      legs[lead].rotation.z = dir * ((kick ? hit * 1.6 : hit * .37) + (jump ? .7 : 0));
      legs[1-lead].rotation.z = -dir * (hit * .4 + (jump ? .55 : 0));
      head.rotation.z = -.12 + dir * (recoil * .32 - hit * .15);
    };
    const legLen = 1.2, stepLen = 1.15, R = stepLen / (2 * legLen);
    const leg = (ph, gait) => { const u = (ph / Math.PI) % 2, A = gait * R; if (u >= 1) return A * (3 - 2 * u); const e = u * u * (3 - 2 * u); return A * (2 * e - 1); };
    g.userData.stride = (walked, gait) => { g.userData.walked = walked; const ph = walked / stepLen * Math.PI, l0 = leg(ph, gait), l1 = leg(ph + Math.PI, gait); legs[0].rotation.x = -l0; legs[1].rotation.x = -l1; arms[0].rotation.x = l0 * 0.7; arms[1].rotation.x = l1 * 0.7; body.position.y = Math.abs(Math.sin(ph)) * 0.04 * gait; head.rotation.z = -0.12 + Math.sin(ph - 0.6) * 0.16 * gait; head.rotation.x = Math.abs(Math.sin(ph)) * 0.05 * gait; };
    return g;
  };
  const doll = dylan();
  const hero = popup(null, null, { node: doll, height: 3.1, x: 2, z: 3, sway: 0.1, scale: 1.3 });
  H.setHero(hero, { stride: doll.userData.stride, turn: 'flip' });
  { let last = 0; H.onStep((t, dt) => { const w = doll.userData.walked ?? 0; doll.userData.faceTick(dt, Math.abs(w - last) > 0.002); last = w; }); }
  H.heroFace = (n, secs) => doll.userData.face(n, secs);
  // ---- the beasts outside the stakes (wild.js): an attack that reaches Dylan becomes an accident of the game
  // the tribe's working grounds outside the stakes (the quarry, the hunting clearing, the bank, the gathering point, the
  // cemetery) and the trails from the gates to them are guarded: no beast goes there, nobody is attacked there. The wild
  // is dangerous off those trails, not on the way to a mission.
  const SAFE_TRAILS = [[[13, -17], [18, -22], [22, -28]], [[-19, -11], [-19, -21], [-22, -29]], [[0, 11], [6, 11.2], [12, 10], [20, 13]], [[18, -22], [21, -25.5], [26, -20], [27.8, -12.5]]].map((pl) => P2.pathLine(pl, { step: 0.5 }));
  const GROUNDS = Object.values(SITES).filter((st) => ovalE(st.x, st.z) > 1);
  const guarded = (x, z) => GROUNDS.some((st) => Math.hypot(x - st.x, z - st.z) < 8) || SAFE_TRAILS.some((t) => t.dist(x, z) < 3);
  const wild = createWild({ H, world: null, campaign, cinema: { get playing() { return document.body.classList.contains('cine-on'); } }, popup, beast, ovalE, guarded, riverDist: (x, z) => RIVER.dist(x, z),
    onAttack: (a) => { if (campaign.state.accident) return; const hp = hero.group.position; campaign.wildDeath(a.kind === 'mammoth' ? 'mammoth' : a.kind, [hp.x, hp.z], wild.agents.indexOf(a)); } });
  H.onStep((t, dt) => { if (!H.titleActive?.()) wild.step(t, dt); });

  // ---- life: embers over the fire, swallows, butterflies in the grass, smoke, the mammoths grazing -------------------
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 41, wind: [0.9, 0.4] });
  // the incense of the rites: from the bowl of Alban's circle, and from his staff when he raises it
  life.puffs({ at: [[AL.x + 1.1, 0.9, AL.z - 0.9]], perEmitter: 2, life: 4, rise: 0.35, size: [0.15, 0.3], colors: ['#e0d8e8', '#c8c0d8'] });
  if (people.alban?.smoke) life.puffs({ at: [{ object: people.alban.smoke, offset: [0, 0, 0] }], perEmitter: 3, life: 3.5, rise: 0.4, size: [0.14, 0.28], colors: ['#e8e0f0', '#d0c8e0'] });
  life.puffs({ at: [[SITES.foyer.x, 2.6, SITES.foyer.z]], perEmitter: 4, life: 5, rise: 0.5, size: [0.3, 0.55], colors: ['#d8c8c0', '#c8b8b8'] });
  life.motes({ count: 18, colors: ['#ffb060', '#ffd080'], size: [0.05, 0.09], rise: 0.6, glow: 1, height: [0.5, 3] });
  life.flock({ size: 5, height: 4, colors: ['#3a2a3a', '#f0e0d0'] });
  life.flyers({ count: 8, colors: ['#f4ecd8', '#e9c64a', '#d88aa0'], anchors: [[-6, -3], [8, 3], [-6, -20], [18, -10], [-20, 2]], roam: 1.6 });
  for (const a of [...HERD, ...Object.values(people).map((p) => p), ...wild.agents]) a.h.group.userData.dynamic = true;   // they move: their shadows go on the map redrawn every frame (harness)
  for (const a of HERD) life.critter(a.h.group, { behaviour: a.hd.behaviour, roam: a.hd.roam, speed: a.hd.speed ?? 0.6, home: [a.x, a.z], hero: H.hero.group.position });
  life.puffs({ at: [[SMOKER[0], 0.8, SMOKER[1]]], perEmitter: 3, life: 4, rise: 0.5, size: [0.25, 0.45], colors: ['#c8c0c8', '#b8b0b8'] });
  life.fallers({ count: 24, cut: 'leaf', colors: ['#c8402e', '#e07a3a', '#8e2f2a', '#e0a24a'], size: [0.1, 0.16], fall: [0.6, 1.0], sway: 0.6, land: 8 });
  const rain = life.fallers({ count: 700, cut: 'streak', streak: true, colors: ['#c8b8d0', '#a898b8'], size: [0.18, 0.32], fall: [11, 13], sway: 0, tumble: 0, wind: 2.8, land: 0.12, day: 0, night: 0 });
  life.cloudShadows({ count: 4, alpha: 0.13 });
  life.mist({ count: 6, y: 0.7, alpha: 0.08, color: '#d8c8d8' });
  // smoke from the houses' roofs, only once they stand (a marker laid flat until then: the kit puffs only upright emitters)
  H.onStep(() => { for (const c of CHIMNEYS) c.dummy.rotation.x = !c.h.held && c.h.p > 0.9 ? 0 : Math.PI / 2; });
  H.onStep(() => { for (const k of ['violet', 'steam']) for (const e of SMOKE[k]) e.o.rotation.x = !e.h.held && e.h.p > 0.9 ? 0 : Math.PI / 2; });
  if (SMOKE.violet.length) life.puffs({ at: SMOKE.violet.map((e) => ({ object: e.o, offset: [0, 0, 0] })), perEmitter: 4, life: 5, rise: 0.5, size: [0.3, 0.55], colors: ['#8a6aa8', '#a88ac0', '#6a5a8a'] });
  if (SMOKE.steam.length) life.puffs({ at: SMOKE.steam.map((e) => ({ object: e.o, offset: [0, 0, 0] })), perEmitter: 3, life: 2.5, rise: 0.6, size: [0.15, 0.3], colors: ['#f4f0ec', '#e8e4ec'] });
  if (CHIMNEYS.length) life.puffs({ at: CHIMNEYS.map((c) => ({ object: c.dummy, offset: [0, 0, 0] })), perEmitter: 3, life: 4.5, rise: 0.45, size: [0.22, 0.4], colors: ['#d8c8c0', '#c8b8b8'] });
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  // ---- weather and light: gusts in the pines, rain with the métamorphose and in showers after it, the low sun turning
  // slowly, clouds dimming it, the fires and torches flickering; the grade cools and softens under the rain
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  // the last field round's verdict on the passage control, told by the village itself: a printed paper pennant that
  // pops up at the storage yard on its hinge, sage when the passage held, red when it failed (no flat coloured plate)
  const pennant = (c) => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); D.rect(g, -0.07, 0, 0.14, 3.3); g.fillStyle = ink(c); D.poly(g, [[0.05, 3.2], [1.35, 2.85], [0.05, 2.35]]); g.fillStyle = ink('#efe0c2', 'print'); D.ell(g, 0.48, 2.8, 0.13, 0.13); }, { w: 1.6, h: 3.5, name: 'pennant' });
  const controlOk = () => H.shiftRecord?.log?.find((r) => r.id === 'control')?.ok === true;
  staged(() => !!H.shiftRecord && controlOk(), () => popup(...pennant('#50886b'), { x: SITES.stockage.x + 1.4, z: SITES.stockage.z + 0.9, scale: 1.1 }));
  staged(() => !!H.shiftRecord && !controlOk(), () => popup(...pennant('#b44432'), { x: SITES.stockage.x + 1.4, z: SITES.stockage.z + 0.9, scale: 1.1 }));
  let shownRecord = H.shiftRecord;
  H.onStep(() => { if (shownRecord !== H.shiftRecord) { shownRecord = H.shiftRecord; sync(); } });
  const weather = { rain: 0, gust: 0.4, forced: null, base: null, gustBoost: 0, sunSpeed: 1, sunPhase: 0 };
  const flick = (t, i) => 0.5 + 0.5 * Math.sin(t * 9.1 + i * 1.7) * Math.sin(t * 13.7 + i * 0.6);
  H.onStep((t, dt) => {
    const after = quest('V17_OPERATIONS')(), shower = after && (t % 150 < 45 || weather.metamorph > 0);
    if (weather.metamorph > 0) weather.metamorph -= dt;
    const target = weather.forced ?? (shower ? 1 : 0);
    weather.rain += (target - weather.rain) * (1 - Math.exp(-dt * 0.6)); rain.day = rain.night = weather.rain;
    weather.gust = 0.3 + 0.7 * Math.max(0, Math.sin(t * 0.21) * Math.sin(t * 0.53 + 1.3)) + 0.45 * weather.rain + weather.gustBoost;
    for (const h of TREES) {
      const dx = h.x - hero.group.position.x, dz = h.z - hero.group.position.z;
      const brush = !quiet.matches && dx*dx + dz*dz < 4 ? .8 : 0;
      h.swayAmp = Math.min(1.55, (h.baseSway || 1) * (0.55 + 0.9 * weather.gust) + brush);
    }   // each its own stiffness, the gusts on top, never past 2.5 deg
    const frame = Math.floor(t * 8);
    FIRES.forEach((fl, i) => fl.forEach((f, k) => { f.group.visible = k === (frame + i) % 3 && (!f.held || f.p > 0.02); }));
    if (!H.lights || !H.post) return;
    const L = H.lights;
    if (!weather.base) weather.base = { ki: L.key.intensity, fi: L.fill.intensity, si: L.sky.intensity, pos: L.key.position.clone(), tgt: L.key.target.position.clone(), sat: H.post.o.saturation, haze: H.post.o.hazeAmount, exp: H.post.o.exposure, con: H.post.o.contrast };
    const B = weather.base, cloud = 0.5 + 0.5 * Math.sin(t * 0.09) * Math.sin(t * 0.041 + 2);
    L.key.intensity = B.ki * (1 - 0.45 * weather.rain - 0.1 * cloud); L.sky.intensity = B.si * (1 + 0.2 * weather.rain); L.fill.intensity = B.fi * (1 + 0.15 * weather.rain);
    weather.sunPhase += dt * 0.017 * weather.sunSpeed; const a = 0.14 * Math.sin(weather.sunPhase) * Math.min(4, weather.sunSpeed), v = B.pos.clone().sub(B.tgt), ca = Math.cos(a), sa = Math.sin(a);
    L.key.position.set(B.tgt.x + v.x * ca - v.z * sa, B.tgt.y + v.y * (1 + 0.05 * Math.sin(t * 0.011)), B.tgt.z + v.x * sa + v.z * ca);
    for (const [i, P] of H.lampLights.entries()) P.intensity = P.userData.base * (0.78 + 0.3 * flick(t, i)) * (1 + 0.25 * weather.rain);
    const want = [B.sat * (1 - 0.18 * weather.rain), B.haze + 0.22 * weather.rain, B.exp * (1 - 0.06 * weather.rain), B.con * (1 - 0.06 * weather.rain)];
    if (!weather.last || want.some((x, k) => Math.abs(x - weather.last[k]) > 0.004)) { weather.last = want; Object.assign(H.post.o, { saturation: want[0], hazeAmount: want[1], exposure: want[2], contrast: want[3] }); H.post.apply(); }
  });
  H.onRestart(() => life.reset(H.target));

  // ---- the river moves: cut-paper ripples (a pale arc over a darker one) drift downstream along its course, born and
  // shrinking away; under the rain, rings open where the drops fall; its babble is heard near the banks
  const RV = (() => { const pts = RIVER.pts, L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, L, len: L[L.length - 1] }; })();
  const along = (s) => { let i = 1; while (i < RV.L.length - 1 && RV.L[i] < s) i++; const [x0, z0] = RV.pts[i - 1], [x1, z1] = RV.pts[i], u = (s - RV.L[i - 1]) / Math.max(1e-6, RV.L[i] - RV.L[i - 1]), l = Math.hypot(x1 - x0, z1 - z0) || 1; return [x0 + (x1 - x0) * u, z0 + (z1 - z0) * u, (x1 - x0) / l, (z1 - z0) / l]; };
  const inkTex = (draw) => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d'); g.lineCap = 'round'; draw(g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  // the river's strokes flow: the pale dashes are drawn on two ribbons laid on its
  // bed, their print sliding downstream (the near layer faster), seamless along the course
  const strokeTile = (seed, n) => { const W = 512, c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'), r = P2.rng(seed); g.lineCap = 'round';
    const line = (x0, y0, x1, y1, col, w) => { for (const o of [-W, 0, W]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x0 + o, y0); g.lineTo(x1 + o, y1); g.stroke(); } };
    for (let k = 0; k < n; k++) { const x = r() * W, y = W * (0.12 + r() * 0.76), l = W * (0.035 + r() * 0.07), a = (r() - 0.5) * 0.2; line(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, r() < 0.78 ? 'rgba(250,244,228,0.85)' : 'rgba(70,82,130,0.55)', 5 + r() * 4); }
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const ribbon = (half, tex, y) => {
    const pos = [], uv = [], idx = [], TILE = 6; let s0 = 0;
    RIVER.pts.forEach(([x, z], i) => { const [x1, z1] = RIVER.pts[Math.min(i + 1, RIVER.pts.length - 1)], [x0, z0] = RIVER.pts[Math.max(i - 1, 0)], l = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / l, nz = (x1 - x0) / l;
      if (i) s0 += Math.hypot(x - RIVER.pts[i - 1][0], z - RIVER.pts[i - 1][1]);
      pos.push(x + nx * half, y, z + nz * half, x - nx * half, y, z - nz * half); uv.push(s0 / TILE, 0, s0 / TILE, 1);
      if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.15, depthWrite: false, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.receiveShadow = true; H.scene.add(m); return tex; };
  const FLOW = [[ribbon(2.7, strokeTile(77, 30), 0.03), 1.45], [ribbon(2.3, strokeTile(91, 12), 0.035), 0.85]];
  H.onStep((t, dt) => { for (const [tex, sp] of FLOW) tex.offset.x -= sp * dt / 6; });
  const ringTex = inkTex((g) => { g.strokeStyle = '#e0dcf0'; g.lineWidth = 5; g.beginPath(); g.ellipse(64, 32, 52, 26, 0, 0, 7); g.stroke(); });
  const flatMat = (map) => new THREE.MeshStandardMaterial({ map, transparent: true, alphaTest: 0.25, depthWrite: false, roughness: 1, side: THREE.DoubleSide });
  const RG = 60, rings = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 0.5), flatMat(ringTex), RG);
  rings.frustumCulled = false; rings.instanceMatrix.setUsage(THREE.DynamicDrawUsage); H.scene.add(rings);
  const G = Array.from({ length: RG }, () => ({ age: 9, life: 0.9, x: 0, z: 0 }));
  const _o = new THREE.Object3D(); let ringAt = 0;
  H.onStep((t, dt) => {
    ringAt -= dt * (2 + 40 * weather.rain);
    const hp = H.hero.group.position, wade = inRiver(hp.x, hp.z); let wakeAt = wade ? 1 : 0;   // Dylan wading: rings open round his legs
    G.forEach((g, i) => {
      g.age += dt; if (g.age > g.life && wakeAt && Math.random() < dt * 6) { wakeAt = 0; Object.assign(g, { age: 0, life: 1.1, x: hp.x + (Math.random() - 0.5) * 0.8, z: hp.z + (Math.random() - 0.5) * 0.5 }); }
      else if (g.age > g.life && ringAt <= 0 && weather.rain > 0.05) { ringAt += 1; const [x, z, tx, tz] = along(Math.random() * RV.len), off = (Math.random() - 0.5) * 2.6; Object.assign(g, { age: 0, life: 0.9, x: x - tz * off, z: z + tx * off }); }
      const u = Math.min(1, g.age / g.life), k = g.age < g.life ? 0.3 + 1.3 * u : 0.001;
      _o.position.set(g.x, 0.065, g.z); _o.rotation.set(-Math.PI / 2, 0, 0); _o.scale.set(k, k, 1); _o.updateMatrix(); rings.setMatrixAt(i, _o.matrix);
    });
    rings.instanceMatrix.needsUpdate = true;
  });
  const riverNear = (x, z) => Math.max(0, 1 - RIVER.dist(x, z) / 16);

  // ---- what the campaign changes in the world -------------------------------------------------------------------------
  // the evacuation: the villagers walk to the gathering point
  const assembly = SITES.rassemblement;
  // the evacuation: everybody goes to the gathering point BY THE PATHS (round the fire, out through the gate), and the
  // daily life leaves them there until the all-clear (p.evac); the all-clear sends them home the same way
  const walkTo = (p, g) => { p.goalPt = g; p.path = route([p.x, p.z], g).slice(1); p.target = p.routeTarget = p.path.shift(); };
  function sendToAssembly(side) {
    const waypoint = EVACUATION_ROUTES[side].point;
    const living = Object.values(people).filter((p) => !p.h.held && !p.dying && !campaign.state.dead.includes(p.id));
    living.forEach((p, index) => {
      const a = index * Math.PI * 2 / living.length;
      const goal = [assembly.x + Math.cos(a) * 1.8, assembly.z + Math.sin(a) * 1.4];
      p.hurry = true; p.evac = true; p.goalPt = goal;
      p.path = [...route([p.x, p.z], waypoint).slice(1), ...route(waypoint, goal).slice(1)];
      p.target = p.routeTarget = p.path.shift();
    });
  }
  function sendHome() { burn.stop(true); for (const p of Object.values(people)) { p.evac = false; if (p.crew || (burn.douse && burn.douse.crew.includes(p.id))) continue; p.hurry = false; walkTo(p, p.home.slice()); } }
  // the tribe's daily life (campaign.villageStep decides, the cards walk): each villager to their goal, a slot round a site
  const ids = Object.keys(people), slotOf = (id, site) => { const s = SITES[site], a = ids.indexOf(id) * 2.4, r = site === 'foyer' ? 3.4 : 1.5; return [s.x + Math.cos(a) * r, s.z + Math.sin(a) * r * 0.8]; };   // round the great hearth, not in its flames
  const goalPoint = (id, place) => { if (place === 'home') return people[id].home; if (SITES[place]) return slotOf(id, place); if (place?.startsWith('visit:')) { const host = people[place.slice(6)]; if (host) return [host.home[0] + 1.25, host.home[1] + 0.5]; } return null; };
  const arrivedAt = (id, place) => { const p = people[id], g = goalPoint(id, place); return !!g && Math.hypot(p.x - g[0], p.z - g[1]) < 0.4; };
  let chatClock = 0;
  function lead(campaign, dt = 0) {
    // the chats: visitor and host take turns, each bobbing with their words; heard murmuring when Dylan is near
    if ((chatClock += dt) > 0.7) { chatClock = 0; for (const id of ids) { const b = campaign.brain(id); if (b?.behaviour !== 'CHAT') continue; const host = b.out?.slice(6), who = Math.random() < 0.5 ? id : host, p = people[who]; if (!p || p.dying) continue; talkPulse(who, 0.5);
      if (Math.hypot(p.x - hero.group.position.x, p.z - hero.group.position.z) < 9) H.sfx?.play('grunt', { f0: (p.pr.f0 || 120) * (0.9 + Math.random() * 0.25), dur: 0.22 + Math.random() * 0.2, vowel: 'aeiou'[Math.floor(Math.random() * 5)], v: 0.05, rough: 0.2, bend: -0.1 }); } }
    for (const id of ids) {
      const b = campaign.brain(id), p = people[id]; if (!b || !b.goal || p.h.held || p.busy || p.evac) continue;
      const g = goalPoint(id, b.goal); if (g && (!p.goalPt || p.goalPt[0] !== g[0] || p.goalPt[1] !== g[1]) && !arrivedAt(id, b.goal)) { p.goalPt = g; p.path = route([p.x, p.z], g).slice(1); p.target = p.routeTarget = p.path.shift(); }
    }
  }
  // the feast at the end of the campaign: the tribe gathers round the great hearth and dances (the puppets' beat)
  function fete(on) { let k = 0; const all = Object.values(people).filter((p) => !p.h.held && !p.dying);
    for (const p of all) { if (on) { const a = (k++ / all.length) * 6.283; p.busy = true; p.beat = true; p.evac = false; walkTo(p, [SITES.foyer.x + Math.cos(a) * 4.4, SITES.foyer.z + Math.sin(a) * 3.4]); } else { p.busy = false; p.beat = false; walkTo(p, p.home.slice()); } } }
  function assemblyRoster() {
    const living = Object.values(people).filter((p) => !p.h.held && !p.dying && !campaign.state.dead.includes(p.id));
    return {
      expected: living.map((p) => p.id),
      present: living.filter((p) => Math.hypot(p.x - assembly.x, p.z - assembly.z) < 3).map((p) => p.id),
    };
  }
  // the stages unfold (or fold away) as their condition starts (or stops) to hold; a new game folds everything back
  // the dwellings change one after the other, west to east: the old one folds down flat like a sheet laid back on the
  // page, then the new one is lifted in its place; the tour cinematic follows the same order and times
  const timers = []; let clock = 0; const swaps = []; const ctl = { burn: null };   // ctl: what is built further down
  const later = (dt, fn) => timers.push([clock + dt, fn]);
  const fold = (st, at) => { st.hs.forEach((h, i) => { h.held = true; h.set(0, at + i * 0.08); }); };
  const lift = (st, at) => later(at, () => { if (!st.on) return; st.hs.forEach((h, i) => { h.held = false; h.set(1, i * 0.12); }); });
  function sync() {
    const bySlot = new Map();
    for (const st of STAGES) {
      const want = st.undo ? !st.when() : st.when(); if (want === st.on) continue;
      st.on = want; for (const [q, r] of st.sol) q.r = want ? r : 0;
      if (st.slot && booted) { const k = st.slot.i; if (!bySlot.has(k)) bySlot.set(k, { slot: st.slot, out: [], in: [] }); bySlot.get(k)[want ? 'in' : 'out'].push(st); continue; }
      if (want) st.hs.forEach((h, i) => { h.held = false; h.set(1, 0.2 + i * 0.07); }); else fold(st, 0);
    }
    [...bySlot.values()].sort((a, b) => a.slot.x - b.slot.x).forEach((c, k) => {
      const t0 = 0.9 + k * 2.6;
      for (const st of c.out) fold(st, t0);
      for (const st of c.in) lift(st, t0 + (c.out.length ? 1.1 : 0));
      const from = c.out.map((st) => st.slot.kind)[0], to = c.in.map((st) => st.slot.kind)[0];
      swaps.push({ x: c.slot.x, z: c.slot.z, at: t0, from, to, chief: c.slot.i === 0, who: OWN[c.slot.i]?.who || '' });
    });
    if (ctl.burn?.on && quest('V17_EMERGENCY')()) ctl.burn.stop(true);   // the alert over: no more fire, only soot
    const engraved = quest(MENHIR_QUEST)();
    // before the ceremony, the menhir carries the trials already won in the duel (each one cut as it is won)
    if (!engraved) { const cl = campaign.state.menhir?.cleared || []; if (!engraving.job) PICTO.forEach((_, k) => { if (!cl[k] && engraving.shown[k]) { engraving.shown[k] = false; paintGroove(k, 0); } }); }
    else if (!booted) engraving.showAll(false);
    else if (!engraving.shown.some(Boolean)) later(0.6, () => { if (!engraving.cine) engraving.showAll(true); });
    const pend = campaign.state.accident && !campaign.state.accident.played ? campaign.state.accident.victim : null;   // a death to come in its cinematic
    for (const id of campaign.state.dead) if (people[id] && !deaths.has(id) && id !== pend) die(id, booted);
    graves?.sync();
    for (const id of [...deaths.keys()]) if (!campaign.state.dead.includes(id)) revive(id);
  }
  // ---- death, grotesque and paper: the villager shudders, its eyes turn to crosses and its tongue lolls; it falls flat,
  // a burst of red paper confetti and ribbons flies and settles, a red paper splat spreads under it, and a paper-sheet
  // ghost rises, wobbling, and shrinks away. A villager dead at load already lies there.
  const deaths = new Map(); let booted = false;
  const flatCard = (pts, paint, seed) => makeCard(pts, { paint, paper: H.paper, thickness: 0.03, edgeWidth: 0.03, pxPerUnit: 64, seed, back: 'mirror', folds: [] });
  const deadFace = P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.skin); D.ell(g, 0, 0.34, 0.34, 0.36); g.strokeStyle = ink('#2a1a1e', 'print'); g.lineWidth = 0.06; g.lineCap = 'round'; for (const ex of [-0.13, 0.13]) { g.beginPath(); g.moveTo(ex - 0.07, 0.34); g.lineTo(ex + 0.07, 0.48); g.moveTo(ex - 0.07, 0.48); g.lineTo(ex + 0.07, 0.34); g.stroke(); } g.fillStyle = ink('#2a1a1e'); D.ell(g, 0, 0.16, 0.12, 0.07); g.fillStyle = ink('#d8506a'); D.ell(g, 0.05, 0.08, 0.06, 0.1); }, { w: 0.8, h: 0.75, name: 'dead face' });
  const splatShape = P2.drawnPiece((g, ink) => { const r = P2.rng(5); g.fillStyle = ink('#9a1a1a'); D.ell(g, 0, 1, 0.9, 0.8); for (let k = 0; k < 11; k++) { const a = k / 11 * 6.283 + r() * 0.3, d = 0.8 + r() * 0.7; D.ell(g, Math.cos(a) * d, 1 + Math.sin(a) * d, 0.12 + r() * 0.2, 0.1 + r() * 0.16); } g.fillStyle = ink('#c8282a'); D.ell(g, -0.15, 1.1, 0.5, 0.42); }, { w: 3.6, h: 3.4, name: 'splat' });
  const ghostShape = P2.drawnPiece((g, ink) => { g.fillStyle = ink('#f4ecdc'); g.beginPath(); g.moveTo(-0.8, 0.2); for (let k = 0; k <= 6; k++) g.lineTo(-0.8 + k * 0.267, k % 2 ? 0 : 0.25); g.lineTo(0.8, 1.4); g.quadraticCurveTo(0.8, 2.4, 0, 2.4); g.quadraticCurveTo(-0.8, 2.4, -0.8, 1.4); g.closePath(); g.fill(); g.fillStyle = ink('#2a1a1e'); D.ell(g, -0.28, 1.65, 0.14, 0.2); D.ell(g, 0.28, 1.65, 0.14, 0.2); D.ell(g, 0, 1.2, 0.14, 0.18); }, { w: 1.8, h: 2.6, name: 'ghost' });
  const bits = []; const bitGeo = new THREE.PlaneGeometry(1, 1);
  const bitMats = ['#b8202a', '#8e1a22', '#d84a3a', '#e0a24a'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, side: THREE.DoubleSide }));
  function die(id, animate) {
    const p = people[id], h = p.h, d = { t: animate ? 0 : 9, parts: [] }; deaths.set(id, d); p.dying = d; p.busy = true; p.target = null; h.held = true;
    const face = flatCard(...deadFace, 611); face.position.set(0, 2.0 * (id === 'petit_os' ? 0.7 : 1), 0.06); h.pivot.add(face); d.parts.push([h.pivot, face]); if (p.head) p.head.visible = false;
    const splat = flatCard(...splatShape, 613); splat.rotation.x = -Math.PI / 2; splat.position.set(p.x, 0.03, p.z - 1.0); splat.scale.setScalar(animate ? 0.001 : 1); H.scene.add(splat); d.splat = splat; d.parts.push([H.scene, splat]);
    if (!animate) { h.reset(0); return; }
    const ghost = flatCard(...ghostShape, 617); ghost.position.set(p.x, 0.5, p.z); ghost.scale.setScalar(0.001); H.scene.add(ghost); d.ghost = ghost; d.parts.push([H.scene, ghost]);
    for (let k = 0; k < 40; k++) { const m = new THREE.Mesh(bitGeo, bitMats[k % 4]); const ribbon = k % 5 === 0; m.scale.set(ribbon ? 0.12 : 0.22, ribbon ? 0.7 : 0.22, 1); m.position.set(p.x, 1.6, p.z); H.scene.add(m); const a = Math.random() * 6.283, sp = 2 + Math.random() * 4; bits.push({ m, v: [Math.cos(a) * sp, 6 + Math.random() * 6, Math.sin(a) * sp * 0.6], w: [Math.random() * 9, Math.random() * 9], life: 9 + Math.random() * 3, down: false }); }
    for (const sd of [-1, 1]) {   // the eyes pop out of the head and bounce away
      const eye = new THREE.Group(), white = new THREE.Mesh(new THREE.CircleGeometry(0.17, 16), new THREE.MeshStandardMaterial({ color: '#f4ecdc', roughness: 1, side: THREE.DoubleSide })), pupil = new THREE.Mesh(new THREE.CircleGeometry(0.07, 12), new THREE.MeshStandardMaterial({ color: '#2a1a1e', roughness: 1, side: THREE.DoubleSide }));
      pupil.position.z = 0.01; eye.add(white, pupil); eye.position.set(p.x + sd * 0.15, 2.2, p.z + 0.1); H.scene.add(eye);
      bits.push({ m: eye, v: [sd * (1.5 + Math.random()), 7 + Math.random() * 2, 1.5], w: [Math.random() * 6, Math.random() * 6], life: 10, down: false, bounce: 1 });
    }
    H.sound?.flap({ size: 0.7, up: false, key: 'death:' + id }); H.sfx?.play('death');
    weather.death = { at: [p.x, p.z], t: 0 };
  }
  function revive(id) {
    const p = people[id], d = deaths.get(id); deaths.delete(id);
    for (const [par, o] of d.parts) par.remove(o);
    if (p.head) p.head.visible = true; p.dying = null; p.busy = false; p.acting = false; p.h.held = false; p.h.group.rotation.z = 0; p.h.group.scale.set(1, 1, 1); p.h.set(1, 0);
  }
  // ---- the Grand Menhir engraved: the duel's five decisions cut into its face, one after the other, each a sunken
  // plaque with a pale edge and dark grooves: a hand over the flame (5.1), the policy tablet (5.2), the three roles
  // (5.3), the ring of the tribe (5.4), the eye that checks the facts (5.1 à 5.4). Chips of stone fly as each is cut.
  const stoneMats = ['#8f8aa0', '#a9a2bc', '#6a6480'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, side: THREE.DoubleSide }));
  const PICTO = [
    (g) => { g.beginPath(); g.moveTo(0, 0.18); g.quadraticCurveTo(-0.28, 0.42, 0, 0.72); g.quadraticCurveTo(0.28, 0.42, 0, 0.18); g.stroke(); g.beginPath(); g.moveTo(-0.45, 0.78); g.lineTo(-0.45, 0.95); g.moveTo(-0.3, 0.8); g.lineTo(-0.3, 1.0); g.moveTo(-0.15, 0.8); g.lineTo(-0.15, 0.98); g.moveTo(-0.5, 0.78); g.quadraticCurveTo(-0.3, 0.68, -0.05, 0.8); g.stroke(); },
    (g) => { g.strokeRect(-0.3, 0.14, 0.6, 0.78); for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-0.2, 0.3 + k * 0.15); g.lineTo(0.2 - (k % 2) * 0.1, 0.3 + k * 0.15); g.stroke(); } g.beginPath(); g.arc(0.5, 0.8, 0.1, 0, 7); g.stroke(); },
    (g) => { for (const [x, hat] of [[-0.4, 0], [0, 1], [0.4, 2]]) { g.beginPath(); g.arc(x, 0.72, 0.08, 0, 7); g.moveTo(x, 0.64); g.lineTo(x, 0.38); g.lineTo(x - 0.1, 0.16); g.moveTo(x, 0.38); g.lineTo(x + 0.1, 0.16); g.moveTo(x - 0.12, 0.55); g.lineTo(x + 0.12, 0.55); if (hat === 1) { g.moveTo(x - 0.1, 0.82); g.lineTo(x, 0.94); g.lineTo(x + 0.1, 0.82); } if (hat === 2) { g.moveTo(x + 0.16, 0.2); g.lineTo(x + 0.16, 0.7); } g.stroke(); } },
    (g) => { g.beginPath(); g.arc(0, 0.55, 0.08, 0, 7); g.stroke(); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; g.beginPath(); g.arc(Math.cos(a) * 0.38, 0.55 + Math.sin(a) * 0.32, 0.06, 0, 7); g.stroke(); g.beginPath(); g.moveTo(Math.cos(a) * 0.28, 0.55 + Math.sin(a) * 0.24); g.lineTo(Math.cos(a) * 0.12, 0.55 + Math.sin(a) * 0.1); g.stroke(); } },
    (g) => { g.beginPath(); g.moveTo(-0.5, 0.55); g.quadraticCurveTo(0, 0.95, 0.5, 0.55); g.quadraticCurveTo(0, 0.15, -0.5, 0.55); g.stroke(); g.beginPath(); g.arc(0, 0.55, 0.13, 0, 7); g.stroke(); g.beginPath(); g.moveTo(0.25, 0.15); g.lineTo(0.36, 0.05); g.lineTo(0.58, 0.3); g.stroke(); },
  ];
  // the grooves are cut in the stone itself (no plaque laid on it): each pictogram is a sheet of the menhir's own face
  // where the strokes are printed as they are cut, a dark groove with a pale lower lip and fresh white dust round it.
  // Cut by hand: Ouways, the village's engraver, up a notched-log ladder, sets a flint burin on the line and strikes it
  // with a hammerstone; every blow deepens the cut a notch and throws chips and dust.
  const GW = 1.6, GH = 1.15, PX = 220;
  const engraving = { cine: false, shown: [], cards: [], u: [], tip: [], job: null };
  const groove = (k) => { const c = document.createElement('canvas'); c.width = Math.round(GW * PX); c.height = Math.round(GH * PX); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(GW, GH), new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -4 }));
    m.position.set(0.05 + Math.sin(k * 2.1) * 0.08, 1.4 + k * 1.32 + GH / 2, 0.05); m.receiveShadow = true; m.userData = { c, tex }; MEN[0].pivot.add(m); return m; };
  // each pictogram traced once into polylines (a recording 2D context), so the cut can run stroke after stroke
  const trace = (draw) => {
    const strokes = []; let path = [], sub = null, cur = null;
    const pt = (x, y) => { if (!sub) { sub = []; path.push(sub); } sub.push([x, y]); cur = [x, y]; };
    const rec = { beginPath() { path = []; sub = null; cur = null; }, moveTo(x, y) { sub = [[x, y]]; path.push(sub); cur = [x, y]; }, lineTo: pt,
      quadraticCurveTo(cx, cy, x, y) { const [x0, y0] = cur || [cx, cy]; for (let i = 1; i <= 12; i++) { const t = i / 12, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t; pt(a * x0 + b * cx + c * x, a * y0 + b * cy + c * y); } },
      arc(x, y, r, a0, a1, ccw = false) { let span = ccw ? a0 - a1 : a1 - a0; if (span < 0) span += 6.283; span = Math.min(span, 6.283); const n = Math.max(6, Math.round(span * 8)); for (let i = 0; i <= n; i++) { const a = a0 + (ccw ? -1 : 1) * span * i / n; pt(x + Math.cos(a) * r, y + Math.sin(a) * r); } },
      closePath() { if (sub && sub.length) pt(sub[0][0], sub[0][1]); },
      strokeRect(x, y, w, h) { strokes.push([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]]); },
      stroke() { for (const q of path) if (q.length > 1) strokes.push(q.map((v) => v.slice())); path = []; sub = null; } };
    draw(rec); const len = strokes.reduce((m, q) => m + q.slice(1).reduce((a, v, i) => a + Math.hypot(v[0] - q[i][0], v[1] - q[i][1]), 0), 0);
    return { strokes, len };
  };
  const TRACES = PICTO.map(trace);
  const cutPath = (g, k, u) => {   // the strokes cut so far (a length u of the whole); returns the burin's point
    const T = TRACES[k]; let left = u * T.len, tip = T.strokes[0][0];
    g.beginPath();
    for (const q of T.strokes) { if (left <= 0) break; g.moveTo(q[0][0], q[0][1]); tip = q[0];
      for (let i = 1; i < q.length; i++) { const d = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); if (left >= d) { g.lineTo(q[i][0], q[i][1]); left -= d; tip = q[i]; } else { const f = left / d; tip = [q[i - 1][0] + (q[i][0] - q[i - 1][0]) * f, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * f]; g.lineTo(tip[0], tip[1]); left = 0; break; } } }
    return tip;
  };
  const paintGroove = (k, u) => {   // u: 0 nothing cut, 1 the pictogram cut in full, stroke after stroke
    const { c, tex } = engraving.cards[k].userData, g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
    if (u > 0) {
      g.setTransform(PX, 0, 0, -PX, c.width / 2, GH * PX - 0.05 * PX); g.lineCap = g.lineJoin = 'round';
      const pass = (col, w, dx = 0, dy = 0) => { g.save(); g.translate(dx, dy); g.strokeStyle = col; g.lineWidth = w; engraving.tip[k] = cutPath(g, k, u); g.stroke(); g.restore(); };
      pass('rgba(236,232,244,0.42)', 0.17);           // fresh stone dust round the cut
      pass('#d4cde4', 0.08, 0.022, -0.026);           // the lit lower lip
      pass('#2e2a3c', 0.075);                          // the groove
      pass('rgba(14,10,22,0.6)', 0.03);                // its bottom
    }
    tex.needsUpdate = true; engraving.u[k] = u;
  };
  PICTO.forEach((_, k) => { engraving.cards.push(groove(k)); engraving.shown.push(false); paintGroove(k, 0); });
  // the engraver's tools and ladder (cards in the world, seen only while he carves)
  const [chp, chpaint] = P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); D.rect(g, -0.06, 0, 0.12, 0.55, 0.04); g.fillStyle = ink('#c8c0dc'); D.poly(g, [[-0.08, 0.5], [0.08, 0.5], [0.05, 0.85], [0, 0.95], [-0.05, 0.85]]); g.fillStyle = ink('#c8a870', 'print'); D.rect(g, -0.08, 0.35, 0.16, 0.06); }, { w: 0.4, h: 1.0, name: 'burin' });
  const [hmp, hmpaint] = P2.drawnPiece((g, ink) => { g.fillStyle = ink('#6a4024'); D.rect(g, -0.05, 0, 0.1, 0.8, 0.03); g.fillStyle = ink('#7a7488'); D.ell(g, 0, 0.92, 0.26, 0.2); g.fillStyle = ink('#a39cb0', 'print'); D.ell(g, -0.06, 0.97, 0.1, 0.07); g.fillStyle = ink('#c8a870', 'print'); D.rect(g, -0.08, 0.7, 0.16, 0.06); }, { w: 0.6, h: 1.2, name: 'hammerstone' });
  const [ldp, ldpaint] = P2.drawnPiece((g, ink) => { g.fillStyle = ink('#7a4a2a'); D.poly(g, [[-0.28, 0], [0.28, 0], [0.22, 7.0], [-0.22, 7.0]]); g.fillStyle = ink('#3a2418'); for (let k = 0; k < 11; k++) D.poly(g, [[-0.22, 0.4 + k * 0.6], [0.24, 0.4 + k * 0.6], [0.24, 0.55 + k * 0.6]]); g.fillStyle = ink('#c8a870', 'print'); D.rect(g, -0.24, 6.6, 0.48, 0.08); }, { w: 0.8, h: 7.2, name: 'log ladder' });
  const chisel = flatCard(chp, chpaint, 951), hammer = flatCard(hmp, hmpaint, 953), ladder = flatCard(ldp, ldpaint, 955);
  for (const m of [chisel, hammer, ladder]) { m.visible = false; H.scene.add(m); }
  const dustMats = ['#ece8f4', '#c8c0dc', '#a9a2bc'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, side: THREE.DoubleSide }));
  const chips = (w, n) => { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(bitGeo, i % 4 ? stoneMats[i % 3] : dustMats[i % 3]); m.scale.set(0.06 + Math.random() * 0.08, 0.05 + Math.random() * 0.07, 1); m.position.copy(w); H.scene.add(m); bits.push({ m, v: [(Math.random() - 0.5) * 3.5, 1 + Math.random() * 3, 1.5 + Math.random() * 2.5], w: [Math.random() * 14, Math.random() * 14], life: 2.5 + Math.random() * 1.5, down: false }); } };
  const HITS = 14;
  engraving.show = (k, animate = true, dur = 0.9) => {   // dur: how long the cutting takes (the cinematic lets him take his time)
    if (engraving.shown[k] && !engraving.job) return; engraving.shown[k] = true;
    if (!animate) { paintGroove(k, 1); return; }
    engraving.job = { k, t0: clock, dur, hit: 0, carver: engraving.cine && people.nork && !people.nork.dying };
  };
  engraving.showAll = (animate = false) => PICTO.forEach((_, k) => { if (!engraving.shown[k] || (!animate && engraving.u[k] < 1)) { engraving.shown[k] = false; engraving.show(k, false); } });
  engraving.hideAll = () => { engraving.job = null; PICTO.forEach((_, k) => { engraving.shown[k] = false; paintGroove(k, 0); }); };
  engraving.release = () => {   // the engraver climbs down and goes back to his wall
    for (const m of [chisel, hammer, ladder]) m.visible = false; const p = people.nork; if (p && p.carving) { p.carving = false; p.perch = 0; p.busy = false; if (p.propG) p.propG.visible = true; p.target = p.home.slice(); }
  };
  const _w = new THREE.Vector3(), _n = new THREE.Vector3();
  H.onStep(() => {
    const j = engraving.job; if (!j) return;
    const u = Math.min(1, (clock - j.t0) / j.dur), hitN = Math.min(HITS, Math.floor(u * HITS + 0.15)), card = engraving.cards[j.k];
    card.getWorldPosition(_w); _n.set(0, 0, 1).applyQuaternion(card.getWorldQuaternion(new THREE.Quaternion()));
    // where the burin bites now: along the line already cut, toward its growing end
    const tp = engraving.tip[j.k] || [0, 0.5], bx = _w.x + tp[0], by = _w.y + tp[1] - GH / 2 + 0.05;
    if (j.carver) {
      const p = people.nork; if (!p.carving) { p.carving = true; p.busy = true; p.target = null; if (p.propG) p.propG.visible = false; }
      p.x = _w.x - 1.6; p.z = _w.z + _n.z * 0.3; p.perch = Math.max(0, by - 1.75); p.face = 1; p.h.group.position.x = p.x; p.h.group.position.z = p.z;
      ladder.visible = true; ladder.position.set(_w.x - 1.6, 0, _w.z + _n.z * 0.2); ladder.rotation.set(-0.06, 0, 0.05);
      // the burin held against the stone, the hammerstone drawn back and brought down on it at each blow
      const ph = (u * HITS) % 1, swing = ph < 0.7 ? Math.sin(ph / 0.7 * Math.PI * 0.5) : 1 - (ph - 0.7) / 0.3;
      chisel.visible = hammer.visible = true;
      // the burin's point on the line (it lies along the stone, its butt toward him); the hammerstone pivots in his fist
      // and comes down on the butt
      const S = 1.6, rz = -0.8, bx0 = bx - Math.sin(-rz) * 0.95 * S, by0 = by - Math.cos(rz) * 0.95 * S, fz = _w.z + _n.z * 0.14;
      chisel.scale.setScalar(S); chisel.position.set(bx0, by0, fz); chisel.rotation.set(0, 0, rz);
      // the hammer in his right fist: it points at the burin's butt at the blow, raised back between blows
      const hx = p.x + 0.62, hy = p.y0 + p.perch + 1.35, vx = bx0 - hx, vy = by0 + 0.1 - hy, L = Math.max(0.6, Math.hypot(vx, vy));
      hammer.scale.setScalar(L / 0.92); hammer.position.set(hx, hy, _w.z + _n.z * 0.42); hammer.rotation.set(0, 0, Math.atan2(-vx, vy) + swing * 1.1);
      p.h.group.rotation.z = -0.08 + swing * 0.14;
    }
    while (j.hit < hitN) {   // a blow lands: the cut deepens a notch, chips and dust fly, the stone rings
      j.hit++; paintGroove(j.k, j.hit / HITS); _w.set(bx, by, _w.z + _n.z * 0.15); chips(_w, 7);
      H.sfx?.play('bone', { f: 2300 + Math.random() * 700, v: 0.3 }); if (j.hit % 3 === 0) H.sfx?.play('hit', { v: 0.18 });
    }
    if (u >= 1) { paintGroove(j.k, 1); engraving.job = null; if (j.carver) { chisel.visible = hammer.visible = false; } }
  });

  H.onStep((t, dt) => {
    for (const [id, d] of deaths) {
      if (d.t > 8) continue; d.t += dt; const p = people[id], h = p.h;
      if (d.t < 0.5) h.group.rotation.z = 0.35 * Math.sin(d.t * 45) * (1 - d.t * 1.4);
      else if (!d.fallen) { d.fallen = true; h.group.rotation.z = 0; h.set(0, 0); }
      if (d.t > 0.45) d.splat.scale.setScalar(Math.min(1, (d.t - 0.45) / 0.25) * (1 + 0.07 * Math.sin(Math.min(1, (d.t - 0.45) / 0.25) * Math.PI)));
      if (d.ghost) { const u = Math.max(0, d.t - 0.7), k = Math.min(1, u * 2) * (u > 4.5 ? Math.max(0, 1 - (u - 4.5) / 0.6) : 1); d.ghost.scale.setScalar(Math.max(0.001, k)); d.ghost.position.set(p.x + Math.sin(u * 2.4) * 0.5, 0.5 + u * 1.5, p.z); d.ghost.rotation.z = Math.sin(u * 3.1) * 0.2; }
    }
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i]; b.life -= dt;
      if (!b.down) { b.v[1] -= 22 * dt; b.m.position.x += b.v[0] * dt; b.m.position.y += b.v[1] * dt; b.m.position.z += b.v[2] * dt; b.m.rotation.x += b.w[0] * dt; b.m.rotation.y += b.w[1] * dt; if (b.m.position.y < 0.04 && b.bounce) { b.bounce = 0; b.m.position.y = 0.05; b.v[1] = -b.v[1] * 0.45; b.v[0] *= 0.6; b.v[2] *= 0.6; H.sfx?.play('bone', { f: 900, v: 0.2 }); } else if (b.m.position.y < 0.04) { b.down = true; b.m.position.y = 0.04; b.m.rotation.set(-Math.PI / 2, 0, Math.random() * 6); } }
      if (b.life < 1) b.m.scale.multiplyScalar(Math.max(0, 1 - dt * 3)); if (b.life <= 0) { H.scene.remove(b.m); bits.splice(i, 1); }
    }
  });
  campaign.on(sync);
  sync(); booted = true;
  // a piece not built yet (or taken down) is not lying about: once folded flat it is put away
  const stagedHinges = STAGES.flatMap((st) => st.hs);
  H.onStep((t, dt) => {
    clock += dt; for (let i = timers.length - 1; i >= 0; i--) if (timers[i][0] <= clock) { const fn = timers[i][1]; timers.splice(i, 1); fn(); }
    for (const h of stagedHinges) if (!h.flame) h.group.visible = !h.held || h.p > 0.02;
    for (const p of Object.values(people)) {
      // a paper puppet with its own bearing (characters.js): at rest it breathes and, now and then, makes the gesture of
      // its trade (the chief's pose, the rites' staff, Milena scanning and unrolling her map...); walking, its gait is set
      // from the distance covered (never from time): its own speed, stride, hop, rock and lean, flipping to face the way
      // it goes (never seen edge-on); the mascot scampers about its home
      if (p.dying || p.acting) continue;
      const pr = p.pr, h = p.h;
      // the flip of a cut-out: the card narrows and widens mirrored, cut at the middle so it is never seen edge-on
      const flipTo = (want) => { p.fl ??= want; p.fl += (want - p.fl) * Math.min(1, dt * 11); if (Math.abs(p.fl) < 0.22) p.fl = Math.sign(want) * 0.22; h.pivot.scale.x = p.fl; };
      p.mouth.visible = false;
      if (!p.target) {
        // coming to rest: the stride fades and the feet come together (the phase eased to the nearest footfall)
        p.gait = (p.gait || 0) * Math.max(0, 1 - dt * 16); const k = Math.round(p.ph / Math.PI) * Math.PI; p.ph += (k - p.ph) * Math.min(1, dt * 14);
        if (pr.wander && !p.busy && !p.evac && t > (p.nextWander ?? 0)) { p.nextWander = t + 2 + Math.random() * 3; const a = Math.random() * 6.283, r = 1 + Math.random() * pr.wander; p.target = [p.home[0] + Math.cos(a) * r, p.home[1] + Math.sin(a) * r]; }
        if (!p.g && pr.gesture && !p.busy && !p.beat) { p.nextG ??= t + Math.random() * pr.every; if (t > p.nextG) p.g = { k: GESTURE[pr.gesture], t0: t, knocked: 0 }; }
        let o = {};
        if (p.g) {
          const u = (t - p.g.t0) / p.g.k.dur;
          if (u >= 1) { p.g = null; p.nextG = t + pr.every * (0.7 + Math.random() * 0.6); }
          else { o = p.g.k.at(u); const kn = o.knock || []; if (p.g.knocked < kn.length && u >= kn[p.g.knocked]) { p.g.knocked++; if (Math.hypot(p.x - H.hero.group.position.x, p.z - H.hero.group.position.z) < 14) H.sfx?.play('bone', { f: 700 + Math.random() * 500, v: 0.14 }); } }
        }
        if (p.talkT>0 && !quiet.matches) {
          const beat = Math.abs(Math.sin(t*(16+3*Math.cos(p.seed))+p.seed));
          const strength = Math.min(1,p.talkT*14);
          const accent = beat*strength;
          p.mouth.visible=true;
          p.mouth.scale.set(.075+.012*accent,.015+.057*accent,1);
          o={...o,y:(o.y||0)+pr.hop*.45*accent,
            rz:(o.rz||0)+.032*strength*Math.sin(t*9+p.seed),
            prop:(o.prop||0)+.13*accent,lift:(o.lift||0)+.09*accent};
        }
        p.talkT=Math.max(0,(p.talkT||0)-dt);
        h.group.position.y = p.y0 + (o.y || 0) + (p.perch || 0) + pr.hop * p.gait * Math.abs(Math.sin(p.ph));
        if (p.carving) continue;
        h.group.rotation.z = p.beat ? 0.38 * Math.sin(t * 8 + p.seed) : 0.016 * Math.sin(t * 2.0 + p.seed) + 0.008 * Math.sin(t * 1.27 + p.seed * 2) - (o.rz || 0) * p.face;
        h.group.rotation.x = (o.rx || 0) + (pr.bow || 0);   // a bearing at rest: the sage stooped, the chief's chest out
        flipTo(o.flip ? -p.face : p.face);
        if (p.propG) { p.propG.rotation.z = (o.prop || 0); p.propG.position.y = p.propY + (o.lift || 0); }
        if (p.map) p.map.scale.x = 0.25 + 0.75 * (o.open || 0);
        if (p.smoke) p.smoke.rotation.x = o.lift > 0.3 ? 0 : Math.PI / 2;
        continue;
      }
      if (p.g) { p.g = null; if (p.propG) { p.propG.rotation.z = 0; p.propG.position.y = p.propY; } if (p.map) p.map.scale.x = 0.25; if (p.smoke) p.smoke.rotation.x = Math.PI / 2; }
      const dx = p.target[0] - p.x, dz = p.target[1] - p.z, d = Math.hypot(dx, dz);
      if (d < 0.05) { p.target = p.target === p.routeTarget && p.path?.length ? (p.routeTarget = p.path.shift()) : null; if (!p.target) { p.goalPt = null; p.path = null; } continue; }   // a route's next stretch (a target set by a scene is walked straight)
      // the passing rule: whoever is in front within reach is walked round (a step to the side, more the closer it is);
      // two face to face, the one of lower rank waits a moment, then goes round too; Dylan counts as someone
      let ax = dx / d, az = dz / d, wait = false;
      const others = [...Object.values(people).filter((q) => q !== p && !q.dying && !q.h.held), { x: hero.group.position.x, z: hero.group.position.z, hero: true }];
      for (const q of others) {
        const ox = q.x - p.x, oz = q.z - p.z, od = Math.hypot(ox, oz); if (od > 1.7 || od < 1e-3) continue;
        const ahead = (ox * ax + oz * az) / od; if (ahead < 0.2) continue;
        const side = Math.sign(ox * az - oz * ax) || 1, push = (1.7 - od) / 1.7 * 1.3;
        ax -= az * side * push; az += (dx / d) * side * push;
        if (od < 0.95 && ahead > 0.75 && (q.hero || (q.target && (p.seed < q.seed)))) wait = true;
      }
      // and nobody walks into the fire or through a wall: a solid ahead (the hearth, a house, a tipi) is walked round
      // (its reach stays inside the ring of waypoints round it, r + 1.3, so a walker heading for one is never pushed off)
      for (const q of walk.solids) { if (q.seg || !(q.r > 0.5)) continue; const ox = q.x - p.x, oz = q.z - p.z, od = Math.hypot(ox, oz), reach = q.r + 0.45; if (od > reach + 0.45 || od < 1e-3 || Math.hypot(p.target[0] - q.x, p.target[1] - q.z) < reach) continue;
        const ahead = (ox * ax + oz * az) / od; if (ahead < 0) continue; const side = Math.sign(ox * az - oz * ax) || 1, push = Math.min(1.6, (reach + 0.45 - od) / 0.45) * (0.4 + ahead);
        const ax0 = ax; ax -= az * side * push; az += ax0 * side * push;   // a step to the side, as round a person
        if (od < reach) { const k = (reach - od) / reach * 2; ax -= ox / od * k; az -= oz / od * k; } }   // and never inside it
      if (wait && (p.waitT = (p.waitT || 0) + dt) < 0.9) continue; if (!wait) p.waitT = 0;
      const al = Math.hypot(ax, az) || 1; ax /= al; az /= al;
      const step = Math.min(d, pr.speed * (p.hurry ? 1.7 : 1) * dt); p.x += ax * step; p.z += az * step; p.ph += step / pr.step * Math.PI;
      h.group.position.x = p.x; h.group.position.z = p.z;
      if (Math.abs(dx) > 0.2) { const want = Math.sign(dx); if (want !== p.face) p.face = want; }
      flipTo(p.face); p.gait = (p.gait || 0) + (1 - (p.gait || 0)) * Math.min(1, dt * 16);   // the stride grows in, never snaps
      h.group.position.y = p.y0 + pr.hop * p.gait * Math.abs(Math.sin(p.ph)); h.group.rotation.z = (pr.rock * Math.sin(p.ph) - pr.lean * p.face) * p.gait; h.group.rotation.x = 0;
      if (p.propG) p.propG.rotation.z = 0.12 * Math.sin(p.ph) * (pr.prop === 'beam' ? 0.3 : 1);
      if (p.head) p.head.rotation.z = p.headTilt + Math.sin(p.ph - 0.6) * 0.16 * p.gait;
    }
  });

  // ---- Au feu ! The exercise lights the dwellings adjacent to the blocked passage. The props are reused across retries.
  const BIG = [0, 1, 2].map((k) => { const [pts, paint] = tongues(131 + k * 9, 0, 1.7); return [pts, H.printed(pts, (P) => { paint(P); P.glow((g) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 1.4, 0.55, 1.5, 0, 0, 7); g.fill(); }); }, { cross: true })]; });   // only the heart glows: the tongues keep their reds
  const fireHuts = [...new Set(Object.values(EVACUATION_ROUTES).flatMap((side) => side.fire))];
  const burnSlots = fireHuts.map((i) => { const [x, z] = HUTS[i]; return { i, x, z }; });
  const burnByHut = new Map(burnSlots.map((b) => [b.i, b]));
  for (const b of burnSlots) {
    b.flames = []; b.smoke = new THREE.Object3D(); b.smoke.position.set(b.x, 4.2, b.z - 0.5); b.smoke.rotation.x = Math.PI / 2; H.scene.add(b.smoke);
    for (const [dx, dz, sc] of [[-1.4, 1.1, 1.0], [0.3, 1.5, 1.25], [1.6, 0.9, 0.95], [-0.3, -0.4, 1.35]]) { const set = BIG.map(([pts, mat]) => { const f = popup(pts, null, { materials: mat, x: b.x + dx, z: b.z + dz, cross: true, sway: 0.7, scale: sc }); f.held = true; H.glowing(f.group); return f; }); FIRES.push(set); b.flames.push(...set); }
  }
  life.puffs({ at: burnSlots.map((b) => ({ object: b.smoke, offset: [0, 0, 0] })), perEmitter: 4, life: 4.5, rise: 0.9, size: [0.3, 0.55], colors: ['#5a4a4a', '#6a5a58', '#4a3c3e'] });   // the fire's smoke: dark, but never a wall in front of the lens
  // steam: white clouds that rise off a fire as the water hits it (an emitter laid flat when not steaming)
  for (const b of burnSlots) { b.steam = new THREE.Object3D(); b.steam.position.set(b.x, 1.6, b.z + 0.8); b.steam.rotation.x = Math.PI / 2; H.scene.add(b.steam); b.level = 0; }
  life.puffs({ at: burnSlots.map((b) => ({ object: b.steam, offset: [0, 0, 0] })), perEmitter: 5, life: 2.0, rise: 1.0, size: [0.22, 0.45], colors: ['#f4f0ec', '#e4e0e8', '#d8d4dc'] });
  // soot: the walls blackened, a heap of black ash with dying embers, left until the debrief (then cleaned up)
  const soot = () => P2.drawnPiece((g, ink) => { const r = P2.rng(17); g.fillStyle = ink('#2a2024'); for (let k = 0; k < 9; k++) D.ell(g, -1.6 + k * 0.4, 0.25 + r() * 0.2, 0.45 + r() * 0.3, 0.3 + r() * 0.2); g.fillStyle = ink('#4a3a3a'); for (let k = 0; k < 5; k++) P2.fillLeaf(g, -1.4 + k * 0.7, 0.4, 1.2 + r() * 0.9, Math.PI / 2 + (r() - 0.5) * 0.5, 0.35); g.fillStyle = ink('#5a4a4a', 'print'); for (let k = 0; k < 6; k++) D.rect(g, -1.5 + k * 0.6, 0.1, 0.5, 0.08, 0.04); g.fillStyle = ink('#f08a3a', 'print'); for (let k = 0; k < 7; k++) D.ell(g, -1.4 + r() * 2.8, 0.2 + r() * 0.35, 0.07, 0.05); }, { w: 3.8, h: 2.6, name: 'soot' });
  for (const b of burnSlots) { b.soot = popup(...soot(), { x: b.x + 0.2, z: b.z + 1.9, yaw: 0 }); b.soot.held = true; b.soot.set(0, 0); }
  // a hide bucket that goes from hand to hand along the chain
  const [bkp, bkpaint] = P2.drawnPiece((g, ink) => { g.fillStyle = ink('#8a5a3a'); D.poly(g, [[-0.32, 0], [0.32, 0], [0.4, 0.55], [-0.4, 0.55]]); g.fillStyle = ink('#6f7fb0'); D.ell(g, 0, 0.55, 0.4, 0.08); g.strokeStyle = ink('#5a3a22', 'print'); g.lineWidth = 0.05; g.beginPath(); g.moveTo(-0.38, 0.55); g.quadraticCurveTo(0, 1.0, 0.38, 0.55); g.stroke(); }, { w: 1.0, h: 1.1, name: 'bucket' });
  const buckets = [0, 1, 2].map((k) => { const m = flatCard(bkp, bkpaint, 931 + k); m.visible = false; H.scene.add(m); return m; });
  const waterMats = ['#6f7fb0', '#9aa8d8', '#e8eef8', '#4a5a90'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, side: THREE.DoubleSide }));
  const splash = (x0, z0, x1, z1, n = 14) => { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(bitGeo, waterMats[i % 4]); m.scale.set(0.12 + Math.random() * 0.14, 0.12 + Math.random() * 0.1, 1); m.position.set(x0, 1.6, z0); H.scene.add(m); const T = 0.55 + Math.random() * 0.25; bits.push({ m, v: [(x1 - x0) / T + (Math.random() - 0.5) * 1.5, 5 + Math.random() * 2.5, (z1 - z0) / T + (Math.random() - 0.5) * 0.8], w: [Math.random() * 9, Math.random() * 9], life: 1.4 + Math.random() * 0.6, down: false }); } };
  const emberMat = new THREE.MeshBasicMaterial({ color: '#ffb050', toneMapped: false, side: THREE.DoubleSide }), embers = [];
  const burn = { on: false, lit: [], douse: null }; ctl.burn = burn;
  // the blaze is heard: crackling and the roar of the flames, and now and then a villager running past screaming
  // (a high wail that cracks, a yelp, a « ouh ouh ouh »), bobbing as they shout; quieter the farther Dylan is
  let blazeT = 0, screamT = 2;
  H.onStep((t, dt) => {
    if (!burn.on || !burn.lit.length) return; const sx = H.sfx; if (!sx) return;
    const near = Math.min(1, ...burn.lit.map((b) => Math.hypot(b.x - H.hero.group.position.x, b.z - H.hero.group.position.z) / 30)), v = 1 - near * 0.7;
    if ((blazeT -= dt) <= 0) { blazeT = 0.18 + Math.random() * 0.25; sx.play('crackle', { v: 0.22 * v }); if (Math.random() < 0.15) sx.play('rumble', { dur: 1.2, v: 0.12 * v }); }
    if ((screamT -= dt) <= 0) { screamT = 1.6 + Math.random() * 2.6;
      const runners = Object.values(people).filter((p) => p.hurry && !p.dying && !p.h.held); const p = runners[Math.floor(Math.random() * runners.length)]; if (!p) return;
      const f0 = (p.pr.f0 || 160) * (1.8 + Math.random() * 0.7), kind = Math.floor(Math.random() * 3); talkPulse(p.id, 1.2);
      if (kind === 0) sx.play('grunt', { f0, dur: 0.9, vowel: 'a', bend: 0.45, rough: 0.5, trem: 0.06, v: 0.14 * v });
      else if (kind === 1) sx.play('grunt', { f0: f0 * 1.2, dur: 0.25, vowel: 'i', bend: 0.3, v: 0.13 * v });
      else for (let k = 0; k < 3; k++) setTimeout(() => sx.play('grunt', { f0: f0 * 0.9, dur: 0.16, vowel: 'u', bend: 0.2, v: 0.12 * v }), k * 190);
    }
  });
  const setLevel = (b, L) => { b.level = L; const k = Math.max(0.001, L); b.flames.forEach((f) => f.group.scale.setScalar(k)); b.smoke.rotation.x = L > 0.25 ? 0 : Math.PI / 2; };
  let fireRun = 0;
  burn.start = (side) => {
    if (burn.on) return;
    const run = ++fireRun;
    burn.on = true; burn.lit = []; burn.douse = null;
    for (const b of burnSlots) { b.soot.held = true; b.soot.set(0, 0); }
    EVACUATION_ROUTES[side].fire.map((i) => burnByHut.get(i)).forEach((b, k) => later(0.3 + k * 6, () => { if (run !== fireRun || !burn.on || burn.douse) return; burn.lit.push(b); setLevel(b, 1); b.flames.forEach((f, i) => { f.held = false; f.set(1, i * 0.05); }); H.sfx?.play('whoosh', { v: 0.4, from: 200, to: 900, dur: 0.6 }); H.sfx?.play('crumple', { v: 0.3 }); }));
  };
  // the fire is put out as it would be: the strongest villagers run a bucket chain from the water point to the burning
  // dwelling, the last ones throw the water and beat the flames with wet hides; each throw knocks the fire down a notch
  // in a burst of steam and a hiss; the dwellings are fought one by one, the last caught first so the fire stops spreading;
  // what is out stays black with soot; then the team walks home
  const CREW = ['brok', 'tarek', 'varg', 'kora', 'georges', 'eliott', 'sila', 'uma', 'orok', 'neila'];
  const quench = (b) => { b.flames.forEach((f) => { f.held = true; f.set(0, 0); }); setLevel(b, 0); b.steam.rotation.x = 0; later(3.5, () => { b.steam.rotation.x = Math.PI / 2; }); b.soot.held = false; b.soot.set(1, 0.3); H.sfx?.play('hiss', { v: 0.4, dur: 2.2 }); };
  burn.stop = (now = false) => {
    if (!burn.on) return;
    if (now || !burn.lit.length) { fireRun++; burn.on = false; for (const b of burnSlots) { b.flames.forEach((f) => { f.held = true; f.set(0, 0); }); setLevel(b, 0); if (burn.lit.includes(b)) { b.soot.held = false; b.soot.set(1, 0); } } burn.lit = []; burn.douse = null; endCrew(); return; }
    if (burn.douse) return;
    const crew = CREW.filter((id) => people[id] && !people[id].h.held && !people[id].dying).slice(0, 7);
    burn.douse = { crew, queue: [...burn.lit].reverse(), cur: null, t: 0, throwAt: 0, beat: 0 };
    for (const id of crew) { people[id].busy = true; people[id].hurry = true; }
  };
  const endCrew = () => { for (const id of CREW) { const p = people[id]; if (!p || p.dying) continue; if (p.busy && p.crew) { p.busy = false; p.hurry = false; p.beat = false; p.crew = false; p.target = p.home.slice(); } } buckets.forEach((m) => { m.visible = false; }); };
  H.onStep((t, dt) => {
    for (const b of burnSlots) b.soot.group.visible = !b.soot.held || b.soot.p > 0.02;
    const dz = burn.douse;
    if (dz) {
      if (!dz.cur) {
        dz.cur = dz.queue.shift(); dz.t = 0; dz.throwAt = 1.2;
        if (!dz.cur) { burn.on = false; burn.lit = []; burn.douse = null; endCrew(); }
        else {   // the chain: from the water point to the front of the dwelling, the throwers by the flames
          const b = dz.cur, fx = b.x + 0.4, fz = b.z + 3.2, n = dz.crew.length;
          dz.line = dz.crew.map((id, k) => { const u = n > 1 ? k / (n - 1) : 1, x = WATER[0] + (fx - WATER[0]) * u + (k === n - 1 ? 1.2 : k === n - 2 ? -1.2 : 0), z = WATER[1] + 0.9 + (fz - WATER[1] - 0.9) * u; const p = people[id]; p.crew = true; p.target = [x, z]; return [x, z]; });
        }
      }
      if (dz.cur) {
        const b = dz.cur, n = dz.crew.length; dz.t += dt;
        const there = dz.crew.every((id, k) => Math.hypot(people[id].x - dz.line[k][0], people[id].z - dz.line[k][1]) < 0.6) || dz.t > 12;
        // the buckets travel the line, hand to hand, a little hop at each pass
        buckets.forEach((m, k) => { m.visible = there; if (!there) return; const u = ((dz.t * 0.55 + k / 3) % 1) * (n - 1), i = Math.min(n - 2, Math.floor(u)), f = u - i, A = dz.line[i], B2 = dz.line[i + 1]; m.position.set(A[0] + (B2[0] - A[0]) * f, 1.5 + 0.35 * Math.sin(f * Math.PI), A[1] + (B2[1] - A[1]) * f + 0.2); });
        for (const [k, id] of dz.crew.entries()) people[id].beat = there && k >= n - 2;
        if (there && (dz.throwAt -= dt) <= 0) {
          dz.throwAt = 0.75 + Math.random() * 0.3; const th = dz.line[n - 1 - (Math.random() < 0.5 ? 0 : 1)];
          splash(th[0], th[1], b.x + (Math.random() - 0.5) * 2, b.z + 1); H.sfx?.play('hiss', { v: 0.22, dur: 1.0 }); b.steam.rotation.x = 0;
          setLevel(b, b.level - 0.2); if (b.level <= 0.05) { quench(b); dz.cur = null; }
        }
      }
    }
    for (const b of burn.lit) if (b.level > 0.05 && Math.random() < dt * 14 * b.level) { const m = new THREE.Mesh(bitGeo, emberMat); m.scale.setScalar(0.08 + Math.random() * 0.08); m.position.set(b.x + (Math.random() - 0.5) * 3, 1 + Math.random() * 3 * b.level, b.z + 0.5); H.scene.add(m); embers.push({ m, v: [(Math.random() - 0.3) * 1.2, 1.5 + Math.random() * 2], life: 1.6 + Math.random() * 1.4 }); }
    for (let i = embers.length - 1; i >= 0; i--) { const e = embers[i]; e.life -= dt; e.m.position.x += e.v[0] * dt + Math.sin(t * 7 + i) * 0.01; e.m.position.y += e.v[1] * dt; e.m.rotation.z += dt * 5; if (e.life < 0.4) e.m.scale.multiplyScalar(0.9); if (e.life <= 0) { H.scene.remove(e.m); embers.splice(i, 1); } }
  });
  // the soot is cleaned up once the debrief is done
  campaign.on(() => { if (campaign.state.flags['done:V17_DEBRIEF_FIRE'] && !burn.on) for (const b of burnSlots) if (!b.soot.held) { b.soot.held = true; b.soot.set(0, 0); } });

  // ---- the Duel des menhirs, played in the village: Dylan and Aurélien face off before the Grand Menhir ------------
  // Dylan turns to profile; each blow is a lunge, the jump a hop, the guard a wicker shield that pops up; the chief
  // charges (Dylan recoils unless he guards), staggers when struck, bows when the duel is won; beaten, Dylan falls.
  const ARENA = { x: 1.8, z: -14.8, d: 2.5 };
  const shield = popup(...wicker(), { x: ARENA.x - ARENA.d + 1.0, z: ARENA.z + 0.45, yaw: 0, scale: 0.45 }); shield.held = true;
  const dz = { on: false, back: null, guard: false, crowd: [], shake: 0 };
  const spells = createDuelPixels(H);
  // the duel's effects: the arcade impacts of the old fight (below) where blows land, wood chips off the shield, dust
  // under the charge, confetti at the victory, the camera shaken by the big blows; a gold paper star on each carving
  const starCard = (cols, seed, spikes = 12) => { const [pts, paint] = P2.drawnPiece((g, ink) => { cols.forEach((c, k) => { const R = 1.1 - k * 0.3, r = R * 0.45; g.fillStyle = ink(c); g.beginPath(); for (let i = 0; i < spikes * 2; i++) { const a = i / (spikes * 2) * 6.283 + k * 0.2, rr = i % 2 ? r : R * (0.8 + 0.2 * Math.sin(i * 7.1 + seed)); g.lineTo(Math.cos(a) * rr, 1.2 + Math.sin(a) * rr); } g.closePath(); g.fill(); }); }, { w: 2.6, h: 2.6, name: 'impact' }); const m = flatCard(pts, paint, seed); m.scale.setScalar(0.001); H.scene.add(m); return { m, t: 9, dur: 0.45 }; };
  const FX = { gold: starCard(['#e0a24a', '#f8e08a', '#fbf1de'], 905, 16) };
  const fx = (k, x, y, z, s = 1) => { const f = FX[k]; Object.assign(f, { t: 0, x, y, z, s, a0: Math.random() * 6.283 }); };
  const chipMats = ['#8a5a32', '#a8885a', '#c8b090', '#e0a24a', '#c84a2a', '#f4e6c6'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, side: THREE.DoubleSide }));
  const burst = (x, y, z, n, mats, up = 6, spread = 4) => { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(bitGeo, chipMats[mats[i % mats.length]]); m.scale.set(0.12 + Math.random() * 0.12, 0.08 + Math.random() * 0.1, 1); m.position.set(x, y, z); H.scene.add(m); bits.push({ m, v: [(Math.random() - 0.5) * spread, up * (0.4 + Math.random() * 0.8), (Math.random() - 0.2) * 2], w: [Math.random() * 12, Math.random() * 12], life: 3 + Math.random() * 2, down: false }); } };
  H.onStep((t, dt) => { for (const f of Object.values(FX)) { if (f.t > f.dur) { if (f.m.scale.x > 0.001) f.m.scale.setScalar(0.001); continue; } f.t += dt; const u = Math.min(1, f.t / f.dur), k = u < 0.3 ? u / 0.3 * 1.15 : 1.15 - (u - 0.3) / 0.7 * 1.15; f.m.scale.setScalar(Math.max(0.001, k * f.s)); f.m.position.set(f.x, f.y, f.z); f.m.rotation.set(0, 0, f.a0 + u * 0.6); } });
  // the blows of the old arcade fight against Aurélien (impact, slash, dart, lightning, stamp, dust, splash, voice,
  // coffee, fire, aura, final burst), redrawn as printed cut cards: 3-5 inks laid as cut layers with a printed ornament,
  // the village's own colours. Each one stands up on its hinge facing the lens with one overshoot, then folds back
  // flat: hinge rotation only, nothing scales or fades. Built when the first duel starts (a few prints, ~20 ms each).
  const FXC = { red: '#c8282a', blood: '#a83a2a', gold: '#e0a24a', sun: '#f0c050', pale: '#f8e08a', cream: '#fbf1de', ink: C.ink,
    blue: '#3a6a98', sky: '#8ac8e0', water: C.water, dust: '#c8a47c', earth: '#a0683e', bark: '#7a4a2a', coffee: '#5a3a22', stone: C.stone };
  const star = (g, cx, cy, R, r, n, rot = 0, seed = 1) => { g.beginPath(); for (let k = 0; k < n * 2; k++) { const a = rot + k / (n * 2) * 6.283, rr = k % 2 ? r : R * (0.82 + 0.18 * Math.sin(k * 7.1 + seed)); g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fill(); };
  const drop = (g, x, y, r, a = Math.PI / 2) => { const c = Math.cos(a), s2 = Math.sin(a); g.beginPath(); g.moveTo(x + c * r * 2.4, y + s2 * r * 2.4); g.arc(x, y, r, a + 1.2, a - 1.2 + 6.283); g.closePath(); g.fill(); };
  const band = (g, cx, cy, R0, R1, a0, a1) => { g.beginPath(); g.arc(cx, cy, R1, a0, a1); g.arc(cx, cy, R0, a1, a0, true); g.closePath(); g.fill(); };
  const tongue = (g, x, y, w, h, lean = 0) => { g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * 1.1, y + h * 0.55, x + lean, y + h); g.quadraticCurveTo(x + w * 0.4, y + h * 0.5, x + w * 0.7, y + h * 0.62); g.quadraticCurveTo(x + w * 1.15, y + h * 0.3, x + w, y); g.closePath(); g.fill(); };
  const bolt = (g, pts, w) => { const L = pts.map(([x, y]) => [x - w, y]), R = pts.map(([x, y]) => [x + w, y]).reverse(); D.poly(g, L.concat(R)); };
  const PAINT = {
    impact: (g, ink) => {
      g.fillStyle = ink(FXC.red); star(g, 0, 1.3, 1.0, 0.5, 11, 0.1, 2); g.fillStyle = ink(FXC.gold); star(g, 0, 1.3, 0.72, 0.36, 9, 0.3, 5); g.fillStyle = ink(FXC.cream); star(g, 0, 1.3, 0.42, 0.22, 7, 0.5, 9);
      g.fillStyle = ink(FXC.blood, 'print'); for (let k = 0; k < 6; k++) { const a = k * 1.05; D.ell(g, Math.cos(a) * 0.6, 1.3 + Math.sin(a) * 0.6, 0.06, 0.06); } },
    final: (g, ink) => { g.fillStyle = ink(FXC.blood); for (let k = 0; k < 8; k++) { const a = k * 0.785 + 0.2; D.poly(g, [[Math.cos(a - 0.14) * 0.5, 1.3 + Math.sin(a - 0.14) * 0.5], [Math.cos(a) * 1.28, 1.3 + Math.sin(a) * 1.28], [Math.cos(a + 0.14) * 0.5, 1.3 + Math.sin(a + 0.14) * 0.5]]); }
      g.fillStyle = ink(FXC.red); star(g, 0, 1.3, 1.05, 0.55, 15, 0, 3); g.fillStyle = ink(FXC.sun); star(g, 0, 1.3, 0.8, 0.42, 13, 0.2, 6); g.fillStyle = ink(FXC.gold); star(g, 0, 1.3, 0.55, 0.3, 10, 0.4, 8); g.fillStyle = ink(FXC.cream); D.ell(g, 0, 1.3, 0.24, 0.24);
      g.fillStyle = ink(FXC.ink, 'print'); for (let k = 0; k < 8; k++) { const a = k * 0.785; D.ell(g, Math.cos(a) * 0.38, 1.3 + Math.sin(a) * 0.38, 0.045, 0.045); } },
    coup: (g, ink) => { g.fillStyle = ink(FXC.gold); band(g, -0.35, 1.3, 0.62, 1.15, -1.25, 1.25); g.fillStyle = ink(FXC.sun); band(g, -0.35, 1.3, 0.7, 1.02, -1.05, 1.05); g.fillStyle = ink(FXC.cream); band(g, -0.35, 1.3, 0.78, 0.92, -0.8, 0.8);
      g.fillStyle = ink(FXC.ink, 'print'); for (const a of [-0.95, 0, 0.95]) { const c = Math.cos(a), s2 = Math.sin(a); D.poly(g, [[-0.35 + c * 0.66, 1.3 + s2 * 0.66 - 0.04], [-0.35 + c * 1.1, 1.3 + s2 * 1.1 - 0.04], [-0.35 + c * 1.1, 1.3 + s2 * 1.1 + 0.04], [-0.35 + c * 0.66, 1.3 + s2 * 0.66 + 0.04]]); } },
    pointe: (g, ink) => { g.fillStyle = ink(FXC.stone); D.poly(g, [[-1.2, 1.12], [0.6, 1.0], [1.25, 1.3], [0.6, 1.6], [-1.2, 1.48]]); g.fillStyle = ink(FXC.cream); D.poly(g, [[-0.9, 1.22], [0.55, 1.16], [1.0, 1.3], [0.55, 1.44], [-0.9, 1.38]]); g.fillStyle = ink(FXC.ink); D.poly(g, [[0.6, 1.06], [1.25, 1.3], [0.6, 1.54], [0.78, 1.3]]);
      g.fillStyle = ink(FXC.blue, 'print'); for (const y of [0.85, 1.75]) D.rect(g, -1.15, y, 1.0, 0.07, 0.03); },
    electrique: (g, ink) => { const Z = [[[-0.5, 0.1], [-0.15, 0.7], [-0.55, 1.1], [0.0, 1.6], [-0.3, 2.0], [0.15, 2.5]], [[0.5, 0.25], [0.75, 0.9], [0.4, 1.25], [0.85, 1.8], [0.6, 2.25]]];
      g.fillStyle = ink(FXC.blue); star(g, 0, 0.4, 0.75, 0.3, 8, 0.2, 4);
      for (const [c, w] of [[FXC.blue, 0.2], [FXC.sky, 0.12], [FXC.cream, 0.05]]) { g.fillStyle = ink(c); for (const z of Z) bolt(g, z, w); }
      g.fillStyle = ink(FXC.pale); star(g, 0, 0.4, 0.42, 0.16, 6, 0.4, 7); g.fillStyle = ink(FXC.ink, 'print'); D.ell(g, 0, 0.4, 0.07, 0.07); },
    tampon: (g, ink) => { for (const [x, y, a] of [[-0.75, 0.55, 0.35], [0.8, 0.7, -0.3], [-0.42, 1.65, 0.3]]) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = ink(FXC.cream); D.rect(g, -0.3, -0.38, 0.6, 0.76, 0.03); g.fillStyle = ink(FXC.ink, 'print'); for (let k = 0; k < 3; k++) D.rect(g, -0.2, 0.18 - k * 0.18, 0.4, 0.05); g.restore(); }
      g.fillStyle = ink(FXC.bark); D.rect(g, -0.16, 1.0, 0.32, 1.0, 0.08); D.ell(g, 0, 2.1, 0.3, 0.26); g.fillStyle = ink(FXC.earth); D.rect(g, -0.55, 0.75, 1.1, 0.3, 0.06); g.fillStyle = ink(FXC.red); D.rect(g, -0.6, 0.55, 1.2, 0.24, 0.04);
      g.fillStyle = ink(FXC.pale, 'print'); D.ell(g, -0.08, 2.16, 0.1, 0.07); },
    choc: (g, ink) => { for (const [c, k] of [[FXC.earth, 1], [FXC.dust, 0.78], [FXC.cream, 0.42]]) { g.fillStyle = ink(c); for (const [x, y, r] of [[-0.75, 0.6, 0.5], [0.75, 0.62, 0.48], [0, 0.75, 0.62], [-0.38, 1.25, 0.48], [0.42, 1.2, 0.5], [0, 1.7, 0.4]]) D.ell(g, x, y + (1 - k) * 0.12, r * k, r * k * 0.9); }
      g.fillStyle = ink(FXC.stone); for (const [x, y, s2] of [[-0.95, 1.15, 0.22], [0.95, 1.2, 0.2], [-0.12, 2.0, 0.17]]) D.poly(g, [[x - s2, y], [x, y + s2 * 1.2], [x + s2, y + s2 * 0.2], [x + s2 * 0.4, y - s2]]); },
    eau: (g, ink) => { g.fillStyle = ink(FXC.water); D.ell(g, 0, 0.35, 1.15, 0.3); band(g, 0, 0.35, 0.5, 0.82, 0.25, Math.PI - 0.25); for (let k = 0; k < 7; k++) { const a = Math.PI / 2 + (k - 3) * 0.36; drop(g, Math.cos(a) * 0.86, 0.35 + Math.sin(a) * 0.86, 0.17, a); }
      g.fillStyle = ink(FXC.sky); D.ell(g, 0, 0.42, 0.8, 0.18); band(g, 0, 0.35, 0.58, 0.74, 0.35, Math.PI - 0.35); for (let k = 0; k < 5; k++) { const a = Math.PI / 2 + (k - 2) * 0.45; drop(g, Math.cos(a) * 0.86, 0.35 + Math.sin(a) * 0.86, 0.1, a); }
      g.fillStyle = ink(FXC.cream, 'print'); D.rect(g, -0.4, 0.3, 0.5, 0.06, 0.03); for (let k = 0; k < 7; k++) { const a = Math.PI / 2 + (k - 3) * 0.36; D.ell(g, Math.cos(a) * 0.9, 0.35 + Math.sin(a) * 0.9, 0.04, 0.05); } },
    voix: (g, ink) => { [[FXC.gold, 1.2], [FXC.red, 0.95], [FXC.gold, 0.7], [FXC.cream, 0.45]].forEach(([c, R]) => { g.fillStyle = ink(c); band(g, -0.95, 1.3, 0.2, R, -0.95, 0.95); }); g.fillStyle = ink(FXC.ink, 'print'); for (const R of [0.45, 0.7, 0.95]) band(g, -0.95, 1.3, R - 0.03, R, -0.9, 0.9); },
    cafe: (g, ink) => { g.fillStyle = ink(FXC.coffee); D.ell(g, 0, 0.55, 1.1, 0.42); for (const [x, y, r] of [[-0.6, 1.05, 0.2], [0.55, 1.1, 0.24], [-0.15, 1.45, 0.17]]) drop(g, x, y, r, Math.PI / 2 + x * 0.6);
      g.fillStyle = ink(FXC.bark); D.ell(g, 0.1, 0.62, 0.75, 0.28); D.ell(g, -0.2, 1.0, 0.32, 0.3); g.fillStyle = ink(FXC.dust); D.ell(g, -0.25, 1.05, 0.2, 0.17); g.fillStyle = ink(FXC.cream); for (const [x, y] of [[-0.35, 1.12], [-0.12, 1.02], [0.3, 0.7]]) D.ell(g, x, y, 0.08, 0.07); },
    stress: (g, ink) => { for (const [c, k] of [[FXC.red, 1], ['#f0a040', 0.74], [FXC.pale, 0.42]]) { g.fillStyle = ink(c); tongue(g, -0.55 * k, 0.1, 0.38 * k, 1.7 * k, -0.15); tongue(g, 0.5 * k, 0.1, 0.36 * k, 1.5 * k, 0.12); tongue(g, 0, 0.1, 0.5 * k, 2.3 * k, 0.05); }
      g.fillStyle = ink(FXC.blood, 'print'); for (const [x, y] of [[-0.9, 2.0], [0.95, 1.9], [0.3, 2.45]]) D.ell(g, x, y, 0.07, 0.07); },
    aura: (g, ink) => { g.fillStyle = ink(FXC.gold); band(g, 0, 0.2, 0.78, 1.0, -0.2, Math.PI + 0.2);
      for (const [c, k] of [[FXC.gold, 1], [FXC.pale, 0.6]]) { g.fillStyle = ink(c); for (let i = 0; i < 9; i++) { const a = -0.1 + i / 8 * (Math.PI + 0.2); g.save(); g.translate(Math.cos(a) * 0.95, 0.2 + Math.sin(a) * 0.95); g.rotate(a - Math.PI / 2); tongue(g, 0, -0.05, 0.17 * k + 0.03, 0.55 * k + 0.12, 0.05); g.restore(); } }
      g.fillStyle = ink(FXC.cream); band(g, 0, 0.2, 0.84, 0.92, 0.1, Math.PI - 0.1); },
  };
  const ARC = { built: false, pool: [] };
  const arcBuild = () => { ARC.built = true; let seed = 951;
    for (const [kind, paint] of Object.entries(PAINT)) { const [pts, pp] = P2.drawnPiece(paint, { w: 2.8, h: 2.7, name: 'fx ' + kind }), card = flatCard(pts, pp, seed++);
      for (let n = 0; n < (kind === 'impact' || kind === 'coup' ? 2 : 1); n++) { const g = new THREE.Group(), hinge = new THREE.Group(), m = n ? card.clone() : card; hinge.add(m); g.add(hinge); g.visible = false; H.scene.add(g); ARC.pool.push({ kind, g, hinge, t: 9, dur: 0.5 }); } } };
  const arc = (kind, x, y, z, size = 1.6, dir = 1, dur = 0.5) => {
    if (!ARC.built) arcBuild();
    const a = ARC.pool.filter((e) => e.kind === kind).reduce((o, e) => (e.t > o.t ? e : o)), k = size / 2.7;
    Object.assign(a, { t: 0, dur: Math.max(0.5, dur) }); a.g.visible = true;
    a.g.position.set(x, y - size * 0.5, z); a.g.quaternion.copy(H.camera.quaternion); a.g.rotateZ((Math.random() - 0.5) * 0.4); a.g.scale.set(k * dir, k, k); };
  // the hinge: lying back (-1.45 rad) it springs up past upright (~12 % overshoot, settled in ~0.3 s), then folds back
  const HW = 24, HZ = 0.55, HWD = HW * Math.sqrt(1 - HZ * HZ);
  H.onStep((t, dt) => { for (const a of ARC.pool) { if (!a.g.visible) continue; a.t += dt; const u = a.t / a.dur;
    if (u >= 1) { a.g.visible = false; continue; }
    const rise = -1.45 * Math.exp(-HZ * HW * a.t) * (Math.cos(HWD * a.t) + (HZ * HW / HWD) * Math.sin(HWD * a.t)), fold = u > 0.7 ? -1.5 * ((u - 0.7) / 0.3) ** 2 : 0;
    a.hinge.rotation.x = rise + fold; } });
  const _cw = new THREE.Vector3();
  function duelStep(dt, s, active) {
    const A = people.aurelien;
    shield.group.visible = !shield.held || shield.p > 0.02;
    if (active && s && !dz.on) {
      spells.prepare();
      dz.on = true; dz.back = H.heroAt(); A.busy = true; A.target = null; if (!ARC.built) arcBuild();
      H.placeHero(ARENA.x - ARENA.d, ARENA.z);
      A.x = ARENA.x + ARENA.d; A.z = ARENA.z; A.h.group.position.x = A.x; A.h.group.position.z = A.z;
      H.look(ARENA.x, ARENA.z - 0.6, 21);
      // the tribe comes to watch: a half-ring of spectators behind the fighters
      dz.crowd = ['mathieu', 'lorette', 'georges', 'neila', 'orok', 'sila', 'petit_os', 'mathilde', 'grumb'].filter((id) => people[id] && !people[id].h.held);
      dz.crowd.forEach((id, k) => { const p = people[id], a = -1.25 + k * 2.5 / (dz.crowd.length - 1); p.busy = true; p.target = [ARENA.x + Math.sin(a) * 6.2, ARENA.z - 2.2 - Math.cos(a) * 2.6]; });
    }
    if (!dz.on) return;
    if (!active || !s) {
      spells.clear(); doll.userData.duelPose(); H.heroFace('', 0);
      A.mouth.visible = false; A.propG.rotation.z = 0; A.propG.position.y = A.propY;
      dz.phase = null; dz.jumping = false; dz.carve = 0; dz.energy = null;
      for (const effect of ARC.pool) effect.g.visible = false;
      dz.on = false; A.busy = false; doll.position.set(0, 0, 0); doll.rotation.set(0, 0, 0); A.h.group.rotation.z = 0;
      shield.held = true; shield.set(0, 0); dz.guard = false;
      if (dz.back) H.placeHero(dz.back[0], dz.back[1]); A.target = A.home.slice(); H.unlook();
      for (const id of dz.crowd || []) { people[id].busy = false; people[id].target = people[id].home.slice(); } return;
    }
    const t = s.t || 0, combat = s.phase === 'combat', down = s.phase === 'defeat', won = s.phase === 'victory';
    const bump = (since, len) => since >= 0 && since < len ? Math.sin(Math.PI * since / len) : 0;
    const hit = combat ? bump(t - (s.lastHit ?? -9), .3) : 0;
    const boss = combat ? bump(t - (s.lastBoss ?? -9), .45) : 0;
    const jumping = combat && t < s.jumpUntil, guarding = combat && t < s.guardUntil;
    const left = ARENA.x - ARENA.d, right = A.x, z = ARENA.z + .45;
    const move = s.keys === 'JJK' ? 'combo' : s.keys?.endsWith('K') ? 'pied' : 'poing';
    if (s.phase !== dz.phase) {
      spells.clear();
      dz.shake = 0;
      if (won) {
        burst(right, 3.2, z, 40, [3, 4, 5, 2], 9, 7);
        arc('final', right, 2.6, z + .3, 3.6, 1, .8);
        spells.play('victoire', ARENA.x, 2.6, z, .43, 850);
        H.heroFace('grin', 1.8);
      } else H.heroFace(down ? 'hit' : '', .65);
    }
    if (combat && s.lastHit != null && t - s.lastHit < .3 && dz.fxHit !== s.lastHit) {
      dz.fxHit = s.lastHit;
      arc('coup', left + 1.1, 1.9, z + .25, 1.8, 1, .5);
      if (!spells.ready()) arc('impact', right - .5, 2.1, z + .3, 2.2);
      burst(right - .4, 2, z, 8, [4, 3, 5]);
      spells.play(move, right - .55, 1.95, z, move === 'combo' ? .43 : .33);
      H.heroFace('effort', move === 'poing' ? .27 : .4);
      dz.shake = Math.max(dz.shake, move === 'combo' ? .33 : .17);
    }
    if (jumping && !dz.jumping) {
      spells.play('saut', left, .15, z, .29);
      H.heroFace('grin', .45);
    }
    if (guarding !== dz.guard) {
      dz.guard = guarding; shield.held = !guarding; shield.set(guarding ? 1 : 0, 0);
      if (guarding) {
        H.sfx?.play('rustle');
        spells.play('garde', left + 1.1, 1.5, z, .30);
        H.heroFace('effort', .45);
      }
    }
    // Mémoriser la défense au contact pour éviter qu'une garde tardive annule le recul.
    if ((combat || down) && s.lastBoss != null && s.lastBoss !== dz.fxBoss && t - s.lastBoss < .45) {
      dz.fxBoss = s.lastBoss;
      burst(right, .2, z, 10, [1, 2], 2.5, 5);
      dz.avoided = jumping;
      dz.blocked = !jumping && guarding;
      spells.play('chef', left + (dz.blocked ? 1.75 : .35), 1.0, z, jumping ? .2 : .31);
      if (!jumping) {
        const kind = s.chief < 30 ? 'stress' : s.chief < 65 ? 'electrique' : 'voix';
        arc(kind, right - 1.7, 2, z + .3, 1.7, -1, .6);
        if (guarding) {
          arc('choc', left + 1.2, 1.4, z + .3, 1.6, -1, .65);
          burst(left + 1.1, 1.3, z, 12, [0, 1]);
        } else burst(left + .2, 2, z, 8, [4, 5]);
        spells.impact(guarding);
        dz.shake = guarding ? .23 : .46;
        H.heroFace(guarding ? 'effort' : 'hit', guarding ? .25 : .48);
      }
    }
    if (s.energy > (dz.energy ?? 100) + 15) arc('aura', left, 1.7, z + .2, 3, 1, .9);
    dz.energy = s.energy;
    const recoil = dz.avoided ? 0 : boss * (dz.blocked ? .16 : 1);
    const wind = combat && s.mode === 0 ? Math.max(0, 1 - (s.bossAt - t) / .42) : 0;
    doll.rotation.y = -hero.group.rotation.y;
    doll.position.x = hit * 1.1 - recoil * .75;
    doll.position.y = jumping ? bump(s.jumpUntil - t, .7) * 1.6 : 0;
    doll.rotation.z = down ? -1.35 : hit * .12 - recoil * .4;
    doll.userData.duelPose(hit, move === 'pied', guarding, jumping, recoil, won);
    A.h.group.position.x = right - boss * 1.5 + hit * .35 + wind * .2;
    A.h.group.rotation.z = won ? .55 : boss * .25 - hit * .32 - wind * .12;
    A.propG.rotation.z = wind * .92 - boss * 1.15 + hit * .3;
    A.propG.position.y = A.propY + wind * .4;
    A.mouth.visible = wind > .5 || hit > .1 || boss > .1;
    A.mouth.scale.set(.085, .03 + .07 * Math.max(wind, hit, boss), 1);
    dz.shake = Math.max(0, dz.shake - dt * 1.5);
    const sk = quiet.matches ? 0 : dz.shake ** 2 * 1.4;
    // each trial won is cut into the Grand Menhir behind them at once: the lens turns to the stone, the burin bites, chips
    // fly and the stone rumbles, then back to the fight
    if (!engraving.job && (s.phase === 'combat' || s.phase === 'victory' || s.phase === 'carve')) { const k = (s.cleared || []).findIndex((c, i) => c && !engraving.shown[i]);
      if (k >= 0) { engraving.show(k, true, 1.9); dz.carve = 2.6; dz.carveK = k; H.sfx?.play('rumble', { dur: 1.4 }); H.sfx?.play('chant', { dur: 1.2 }); const c = engraving.cards[k]; c.getWorldPosition(_cw); if (spells.ready()) spells.play('gravure', _cw.x, _cw.y, _cw.z, .3); else fx('gold', _cw.x, _cw.y, _cw.z + .3, 1.3); burst(_cw.x, _cw.y, _cw.z + 0.2, 16, [0, 1, 2], 4, 3); } }
    if (dz.carve > 0) { dz.carve -= dt; engraving.cards[dz.carveK].getWorldPosition(_cw); H.look(_cw.x, _cw.z, 17, _cw.y - 1.2); }
    else H.look(ARENA.x + Math.cos(t * 91) * sk, ARENA.z - .6 + Math.sin(t * 127) * sk, 21);
    spells.draw(dt);
    // the duel's sounds: skin drums while they fight, a bone crack on each blow, the chief's horn as he charges
    const rising = jumping && !dz.jumping, changed = s.phase !== dz.phase;
    dz.phase = s.phase; dz.jumping = jumping;
    const sx = H.sfx; if (!sx) return;
    if ((s.lastHit ?? -9) !== dz.hitAt && s.lastHit != null) { dz.hitAt = s.lastHit; sx.play('hit'); }
    if ((s.lastBoss ?? -9) !== dz.bossAt && s.lastBoss != null) { dz.bossAt = s.lastBoss; sx.play('horn', { f: 82, dur: 0.6, v: 0.2 }); sx.play(guarding ? 'bone' : 'hit', guarding ? { f: 1200, v: 0.4 } : {}); }
    if (rising) sx.play('whoosh');
    if (changed) { if (s.phase === 'question') sx.play('evidence'); if (s.phase === 'victory') sx.play('chant', { dur: 2 }); if (s.phase === 'defeat') { sx.play('slide'); sx.play('log'); } }
    if (s.phase === 'combat') { dz.beat = (dz.beat ?? 0) - dt; if (dz.beat <= 0) { dz.beat = 0.3; dz.n = (dz.n ?? 0) + 1; sx.play('drum', { f: dz.n % 4 === 0 ? 62 : dz.n % 2 ? 96 : 80, v: dz.n % 4 === 0 ? 0.32 : 0.16, slap: 0.4 }); } }
  }

  // ---- the accidents of the Unity game, staged in paper (AccidentDirector: tree, rock, mammoth, hut, fire, stock,
  // river, workshop). begin(): the props stand ready, the victim walks to the spot; strike(): what goes wrong, then the
  // grotesque death (crushed flat, launched, set alight, swept away), the splat, the eyes, the ghost; clear(): Dylan is
  // put back on his feet (the game takes up again before the decision), the props go away.
  const ACC = { cur: null, t: -1, killed: false };
  const keepProp = (h) => { h.held = true; h.set(0, 0); h.group.visible = false; return h; };
  const P = {
    tree: keepProp(popup(...pine(9.5), { x: 0, z: 0, yaw: 0 })),
    rock: keepProp(popup(...rock(3.2), { x: 0, z: 0, yaw: 0 })),
    mammoth: keepProp(popup(...mammoth(), { x: 0, z: 0, yaw: 0, scale: 1.35 })),
    roof: keepProp(popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#8a5a3a'); g.beginPath(); g.ellipse(0, 0, 2.6, 2.4, 0, Math.PI, 0, true); g.fill(); g.strokeStyle = ink(C.bone); g.lineWidth = 0.28; for (const sd of [-1.2, 0, 1.2]) { g.beginPath(); g.ellipse(sd, 0, 1.0, 2.2, 0, Math.PI, 0, true); g.stroke(); } g.fillStyle = ink('#a0683e', 'print'); for (let k = 0; k < 4; k++) D.rect(g, -1.8 + k * 1.0, 0.4 + (k % 2) * 0.6, 0.6, 0.4, 0.05); }, { w: 5.6, h: 2.8, name: 'fallen roof' }), { x: 0, z: 0, yaw: 0 })),
    pile: keepProp(popup(...wobblyPile(), { x: 0, z: 0, yaw: 0, scale: 1.1 })),
    beam: keepProp(popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#6a4024'); D.rect(g, -0.15, 0, 3.6, 0.42, 0.12); g.fillStyle = ink('#c8a870', 'print'); for (const x of [0.6, 1.6, 2.6]) D.rect(g, x, 0.02, 0.1, 0.38); g.fillStyle = ink(C.stone); D.poly(g, [[2.9, 0.4], [3.3, 0.4], [3.1, 0.9]]); }, { w: 3.9, h: 1.0, name: 'beam' }), { x: 0, z: 0, yaw: 0 })),
    posts: keepProp(popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a3a22'); D.rect(g, -0.12, 0, 0.24, 3.3); D.rect(g, 3.38, 0, 0.24, 3.3); g.fillStyle = ink('#c8a870', 'print'); D.rect(g, -0.15, 2.9, 0.3, 0.12); }, { w: 4.0, h: 3.5, name: 'posts' }), { x: 0, z: 0, yaw: 0 })),
    bank: keepProp(popup(...rock(2.4), { x: 0, z: 0, yaw: 0 })),
  };
  const fireOn = BIG.map(([pts, mat]) => { const f = popup(pts, null, { materials: mat, x: 0, z: 0, cross: true, sway: 0.8, scale: 0.45 }); f.held = true; f.set(0, 0); f.group.visible = false; H.glowing(f.group); return f; });
  const show = (h, x, z, y = 0) => { h.group.position.set(x, y, z); h.group.rotation.set(0, 0, 0); h.group.visible = true; h.held = false; h.set(1, 0); h.reset?.(1); };
  const hide = (h) => { h.group.visible = false; h.held = true; h.set(0, 0); };
  // the victim: a villager card or Dylan's 3D doll
  const vic = (id) => id === 'dylan'
    ? { id, get x() { return hero.group.position.x; }, get z() { return hero.group.position.z; }, put(x, z) { H.placeHero(x, z); }, node: doll, pose(rz = 0, y = 0, sq = 1) { doll.rotation.z = rz; doll.position.y = y; doll.scale.set(1 + (1 - sq) * 0.6, sq, 1); } }
    : { id, get x() { return people[id].x; }, get z() { return people[id].z; }, put(x, z) { const p = people[id]; p.x = x; p.z = z; p.h.group.position.x = x; p.h.group.position.z = z; }, node: people[id].h.group,
      pose(rz = 0, y = 0, sq = 1) { const p = people[id]; p.h.group.rotation.z = rz; p.h.group.position.y = p.y0 + y; p.h.group.scale.set(1 + (1 - sq) * 0.6, sq, 1); } };
  // Dylan's own grotesque death (the villagers have die()): the crossed-out face, the splat, eyes, confetti, the ghost
  const heroGore = [];
  function dieHero() {
    const x = hero.group.position.x, z = hero.group.position.z;
    const face = flatCard(...deadFace, 621); face.position.set(0, 1.88, 0.1); doll.add(face); heroGore.push([doll, face]); doll.userData.head.visible = false;
    const splat = flatCard(...splatShape, 623); splat.rotation.x = -Math.PI / 2; splat.position.set(x, 0.03, z - 1.0); splat.scale.setScalar(0.001); H.scene.add(splat); heroGore.push([H.scene, splat]);
    const ghost = flatCard(...ghostShape, 627); ghost.position.set(x, 0.5, z); ghost.scale.setScalar(0.001); H.scene.add(ghost); heroGore.push([H.scene, ghost]);
    ACC.gore = { t: 0, splat, ghost, x, z };
    for (let k = 0; k < 40; k++) { const m = new THREE.Mesh(bitGeo, bitMats[k % 4]); const rb = k % 5 === 0; m.scale.set(rb ? 0.12 : 0.22, rb ? 0.7 : 0.22, 1); m.position.set(x, 1.6, z); H.scene.add(m); const a = Math.random() * 6.283, sp = 2 + Math.random() * 4; bits.push({ m, v: [Math.cos(a) * sp, 6 + Math.random() * 6, Math.sin(a) * sp * 0.6], w: [Math.random() * 9, Math.random() * 9], life: 9 + Math.random() * 3, down: false }); }
    for (const sd of [-1, 1]) { const eye = new THREE.Group(), white = new THREE.Mesh(new THREE.CircleGeometry(0.17, 16), new THREE.MeshStandardMaterial({ color: '#f4ecdc', roughness: 1, side: THREE.DoubleSide })), pupil = new THREE.Mesh(new THREE.CircleGeometry(0.07, 12), new THREE.MeshStandardMaterial({ color: '#2a1a1e', roughness: 1, side: THREE.DoubleSide })); pupil.position.z = 0.01; eye.add(white, pupil); eye.position.set(x + sd * 0.15, 2.2, z + 0.1); H.scene.add(eye); bits.push({ m: eye, v: [sd * (1.5 + Math.random()), 7 + Math.random() * 2, 1.5], w: [Math.random() * 6, Math.random() * 6], life: 10, down: false, bounce: 1 }); }
    H.sfx?.play('death'); weather.death = { at: [x, z], t: 0 };
  }
  const kill = () => {
    if (ACC.killed) return; ACC.killed = true; const c = ACC.cur;
    if (c.victim === 'dylan') dieHero(); else { const p = people[c.victim]; p.acting = false; die(c.victim, true); }
  };
  const S_ = (spec) => { const s0 = SITES[spec.site] || SITES.foyer; return spec.kind === 'river' ? [30.6, -12.2] : [s0.x + 1.2, s0.z + 1.4]; };
  const accident = {
    get spot() { return ACC.cur?.spot || null; }, spotOf: (spec) => S_(spec),
    begin(spec, victim, at = null, beastIdx = null) {
      accident.clear(true); const spot = at ? at.slice() : S_(spec), v = vic(victim), ag = beastIdx != null ? wild.agents[beastIdx] : null;
      ACC.cur = { spec, victim, v, spot, kind: spec.kind, from: at ? spot.slice() : [spot[0] - 3.4, spot[1] + 2.6], ag }; ACC.t = -1; ACC.walk = at ? 1 : 0; ACC.killed = false;
      if (at) { ACC.hidden = TREES.filter((t) => { const q = t.group.position; return q.z > spot[1] - 1 && q.z < spot[1] + 16 && Math.abs(q.x - spot[0]) < 8; }); for (const t of ACC.hidden) t.group.visible = false; }   // the pines between the camera and him step aside
      if (ag) { ag.held = true; const dx = ag.x - spot[0], dz = ag.z - spot[1], l = Math.hypot(dx, dz) || 1, r = spec.kind === 'trample' ? 7 : 4; ag.x = spot[0] + dx / l * r; ag.z = spot[1] + dz / l * r * 0.5; ag.h.group.position.set(ag.x, ag.y > 1 ? 6 : 0, ag.z); ACC.cur.agFrom = [ag.x, ag.z, ag.y > 1 ? 6 : 0]; }
      if (victim !== 'dylan') { const p = people[victim]; p.acting = true; p.busy = true; p.target = null; } else ACC.back = H.heroAt();
      v.put(...ACC.cur.from); v.pose();
      const [x, z] = spot, k = spec.kind;
      if (k === 'tree') show(P.tree, x - 3.0, z - 0.3);
      if (k === 'mammoth') { show(P.mammoth, x - 13, z - 0.2); P.mammoth.group.scale.x = 1; }
      if (k === 'hut') { show(P.roof, x, z + 0.1, 3.2); show(P.posts, x - 1.8, z - 0.2); }
      if (k === 'stock') show(P.pile, x + 1.4, z - 0.5);
      if (k === 'workshop') { show(P.posts, x - 1.6, z - 0.4); show(P.beam, x - 1.6, z - 0.3, 3.1); }
      if (k === 'river') show(P.bank, x - 0.2, z + 0.2);
    },
    strike() { if (ACC.cur && ACC.t < 0) { ACC.t = 0; H.sfx?.play('grunt', { f0: 260, dur: 0.35, vowel: 'o', bend: 0.5, v: 0.22 }); } },
    clear(quiet = false) {
      for (const h of Object.values(P)) hide(h); for (const f of fireOn) { f.group.visible = false; f.held = true; }
      const c = ACC.cur; ACC.cur = null; ACC.t = -1; if (c?.ag) c.ag.held = false; for (const t of ACC.hidden || []) t.group.visible = true; ACC.hidden = null;
      if (c?.victim === 'dylan') { for (const [par, o] of heroGore) par.remove(o); heroGore.length = 0; doll.userData.head.visible = true; ACC.gore = null; doll.rotation.set(0, 0, 0); doll.position.set(0, 0, 0); doll.scale.set(1, 1, 1); for (const f of fireOn) if (f.group.parent !== H.scene) H.scene.add(f.group); const s0 = SITES[c.spec.site] || SITES.foyer; if (!quiet) { if (c.spec.beast) H.placeHero(0, 7); else H.placeHero(s0.x, s0.z + 4.5); } }   // after a beast: back inside the gate
      else if (c && !ACC.killed) { const p = people[c.victim]; p.acting = false; p.busy = false; p.target = p.home.slice(); }
    },
  };
  H.onStep((t, dt) => {
    const g = ACC.gore; if (g) { g.t += dt; const u = Math.min(1, Math.max(0, (g.t - 0.1) / 0.25)); g.splat.scale.setScalar(Math.max(0.001, u * (1 + 0.07 * Math.sin(u * Math.PI)))); const w = Math.max(0, g.t - 0.5), k = Math.min(1, w * 2) * (w > 4.5 ? Math.max(0, 1 - (w - 4.5) / 0.6) : 1); g.ghost.scale.setScalar(Math.max(0.001, k)); g.ghost.position.set(g.x + Math.sin(w * 2.4) * 0.5, 0.5 + w * 1.5, g.z); g.ghost.rotation.z = Math.sin(w * 3.1) * 0.2; }
    const c = ACC.cur; if (!c) return;
    const [x, z] = c.spot, v = c.v;
    if (ACC.t < 0) {   // the walk in, unaware
      ACC.walk = Math.min(1, ACC.walk + dt / 2.2); const e = ACC.walk, px = c.from[0] + (x - c.from[0]) * e, pz = c.from[1] + (z - c.from[1]) * e;
      v.put(px, pz); if (e < 1) v.pose(0.05 * Math.sin(e * 30), 0.06 * Math.abs(Math.sin(e * 30))); else v.pose(0.02 * Math.sin(t * 3));
      if (c.victim === 'dylan') doll.userData.stride?.(e * 6, e < 1 ? 1 : 0);
      if (c.kind === 'tree') P.tree.group.rotation.z = -0.03 * Math.sin(t * 2.3);   // it creaks
      if (c.kind === 'stock') P.pile.group.rotation.z = 0.05 * Math.sin(t * 3.1);
      return;
    }
    ACC.t += dt; const T = ACC.t, k = c.kind, sx = H.sfx;
    const once = (key, at, fn) => { if (T >= at && !c[key]) { c[key] = true; fn(); } };
    const crush = (at) => once('crushed', at, () => { v.pose(0, 0, 0.22); kill(); burst(x, 0.6, z + 0.3, 16, [0, 1, 2], 4, 5); sx?.play('hit', { v: 0.6 }); sx?.play('squelch'); });
    if (k === 'tree') { const u = Math.min(1, T / 1.0); P.tree.group.rotation.z = -(u * u) * 1.48; once('creak', 0, () => { sx?.play('log'); sx?.play('crumple', { v: 0.4 }); }); once('thud', 1.0, () => { sx?.play('rumble', { dur: 1.2 }); burst(x, 1.0, z, 24, [1, 2, 3], 5, 6); }); crush(1.0); }
    if (k === 'rock') { once('show', 0, () => { show(P.rock, x, z + 0.2, 10); sx?.play('whoosh', { from: 900, to: 200, dur: 0.8 }); }); const y = Math.max(0, 10 - 11 * T * T); P.rock.group.position.y = y; if (y <= 0) P.rock.group.position.y = 0.25 * Math.abs(Math.sin((T - 0.95) * 9)) * Math.max(0, 1 - (T - 0.95) * 2); crush(0.95); once('dust', 0.95, () => sx?.play('rumble', { dur: 1 })); }
    if (k === 'mammoth') {
      P.mammoth.group.position.x = x - 13 + 15 * T; P.mammoth.group.position.y = 0.25 * Math.abs(Math.sin(T * 14));
      once('trump', 0, () => { sx?.play('trumpet'); sx?.play('rumble', { dur: 2 }); });
      if (T > 0.85) { const f = T - 0.85, fx = x + 7 * f, fy = Math.max(0, 9 * f - 11 * f * f); if (!c.landed) { v.put(fx, z - 0.4 * f); v.pose(-f * 11, fy); } once('launch', 0.85, () => { sx?.play('hit', { v: 0.7 }); sx?.play('whoosh'); }); if (f > 0.82 && !c.landed) { c.landed = true; v.pose(-1.5, 0, 0.6); kill(); sx?.play('log'); } }
      if (T > 2.6) P.mammoth.group.visible = false;
    }
    if (k === 'hut') { once('snap', 0, () => { sx?.play('crumple', { v: 0.5 }); sx?.play('log'); }); const u = Math.min(1, T / 0.55); P.roof.group.position.y = 3.2 * (1 - u * u); P.roof.group.rotation.z = 0.25 * u; P.posts.group.rotation.z = -0.9 * u; crush(0.55); once('dust', 0.55, () => burst(x, 0.5, z, 20, [0, 1, 5], 4, 7)); }
    if (k === 'stock') { const u = Math.min(1, T / 0.75); P.pile.group.rotation.z = 1.45 * u * u; once('tip', 0, () => sx?.play('crumple', { v: 0.5 })); crush(0.75); once('pots', 0.75, () => { burst(x, 1.0, z, 26, [3, 4, 0, 2], 6, 6); sx?.play('bone', { f: 1100, v: 0.4 }); }); }
    if (k === 'workshop') { const u = Math.min(1, T / 0.6); P.beam.group.rotation.z = -1.1 * u * u; once('crack', 0, () => { sx?.play('log'); sx?.play('bone', { f: 2400, v: 0.4 }); }); crush(0.6); once('shards', 0.6, () => { const w = new THREE.Vector3(x, 1.2, z); for (let i = 0; i < 22; i++) { const m = new THREE.Mesh(bitGeo, stoneMats[i % 3]); m.scale.set(0.14, 0.1, 1); m.position.copy(w); H.scene.add(m); bits.push({ m, v: [(Math.random() - 0.5) * 7, 3 + Math.random() * 5, (Math.random() - 0.3) * 4], w: [Math.random() * 14, Math.random() * 14], life: 4, down: false }); } }); }
    if (k === 'fire') {
      once('ignite', 0, () => { fireOn.forEach((f, i) => { v.node.add(f.group); f.group.position.set(0, 1.0 + i * 0.25, 0.1); f.group.visible = true; f.held = false; f.set(1, 0); }); sx?.play('whoosh', { from: 200, to: 1400, dur: 0.5 }); sx?.play('grunt', { f0: 420, dur: 1.6, vowel: 'a', bend: 0.3, rough: 0.3, v: 0.25 }); });
      const fr = Math.floor(t * 8); fireOn.forEach((f, i) => { f.group.visible = !c.burnt && i === fr % 3; });
      if (T < 2.2) { const a = T * 5.5; v.put(x + Math.cos(a) * 1.6, z + Math.sin(a) * 1.0); v.pose(0.3 * Math.sin(T * 22), 0.35 * Math.abs(Math.sin(T * 13))); if (Math.random() < dt * 20) burst(v.x, 1.6, v.z, 1, [3, 4], 3, 1); }
      once('char', 2.2, () => { c.burnt = true; kill(); sx?.play('hiss', { v: 0.3, dur: 1.4 }); burst(v.x, 1.2, v.z, 18, [4, 3, 2], 4, 3); });
    }
    if ((k === 'beast' || k === 'trample') && c.ag) {   // the beast itself: a bound and a bite, or a charge that throws him
      const ag = c.ag, g = ag.h.group, [fx, fz, fy] = c.agFrom, sgn = Math.sign(x - fx) || 1;
      if (ag.h.pivot) ag.h.pivot.scale.x = sgn;
      if (k === 'beast') { const u = Math.min(1, T / 0.5); g.position.set(fx + (x - fx) * u, fy * (1 - u) + Math.sin(u * Math.PI) * 1.6, fz + (z - fz) * u); once('roar', 0, () => { sx?.play('grunt', { f0: 80, dur: 0.7, vowel: 'a', rough: 1, v: 0.35, bend: 0.2 }); sx?.play('whoosh'); }); crush(0.5); once('maul', 0.5, () => burst(x, 1.2, z, 30, [4, 3, 0], 7, 6)); if (T > 0.5) g.rotation.z = 0.12 * Math.sin(T * 30) * Math.max(0, 1 - (T - 0.5)); }
      else { g.position.set(fx + (x - fx) * T * 1.6, 0.2 * Math.abs(Math.sin(T * 14)), fz + (z - fz) * T * 1.6); once('rumble', 0, () => { sx?.play(ag.kind === 'mammoth' ? 'trumpet' : 'horn', { f: 70, dur: 0.6, v: 0.3 }); sx?.play('rumble', { dur: 2 }); });
        if (T > 0.62) { const f = T - 0.62; if (!c.landed) { v.put(x + sgn * 6 * f, z - 0.5 * f); v.pose(-f * 11 * sgn, Math.max(0, 8 * f - 11 * f * f)); } once('toss', 0.62, () => { sx?.play('hit', { v: 0.7 }); burst(x, 1, z, 14, [0, 1, 2], 5, 5); }); if (f > 0.75 && !c.landed) { c.landed = true; v.pose(-1.5 * sgn, 0, 0.5); kill(); sx?.play('log'); } } }
    }
    if (k === 'river') {
      once('break', 0, () => { sx?.play('crumple', { v: 0.5 }); sx?.play('rumble', { dur: 0.8 }); });
      P.bank.group.position.y = -Math.min(1.2, T * 1.5); P.bank.group.rotation.z = Math.min(0.6, T);
      if (T < 0.6) { v.put(x + T * 2.6, z); v.pose(-T * 1.2, -T * 0.4); }
      else if (T < 3.4) { once('splash', 0.6, () => { burst(x + 1.6, 0.4, z, 24, [0, 1], 6, 4); sx?.play('whoosh', { from: 300, to: 120, dur: 0.6, v: 0.5 }); }); const f = T - 0.6; v.put(x + 1.6 + f * 0.4, z + f * 2.4); v.pose(0.5 * Math.sin(f * 7), -0.5 + 0.15 * Math.sin(f * 5) - f * 0.2); if (Math.random() < dt * 6) H.sfx?.play('grunt', { f0: 300, dur: 0.2, vowel: 'u', bend: 0.4, v: 0.18 }); }
      once('sink', 3.4, () => kill());
    }
  });
  const firePlaces = [[SITES.foyer.x, SITES.foyer.z, 1], [-11, -3.9, 0.8], ...[[-4.6, 7.2], [4.6, 7.2], [-7.6, -8.8], [7.6, -8.4], [-3.4, -17.8], [7, -17.6], [-10.6, -1.4], [10.8, -9.8]].map(([x, z]) => [x, z, 0.35])];
  const fireNear = (x, z) => [...firePlaces, ...burn.lit.map((b) => [b.x, b.z, 1.6 * b.level])].reduce((m, [fx, fz, k]) => Math.max(m, Math.min(1.6, k * Math.max(0, 1 - Math.hypot(x - fx, z - fz) / 16))), 0);
  const onPath = (x, z) => Math.hypot((x - SITES.foyer.x) / 8.5, (z - SITES.foyer.z) / 5.8) < 1 || PATHS.some((pl) => P2.pathLine(pl, { step: 1 }).dist(x, z) < 1.2);
  const talkPulse = (id, d) => { const p = people[id]; if (p && !p.dying) p.talkT = Math.max(p.talkT || 0, d + 0.05); };
  return { H, SITES, RIVER, people, hero, herds: HERD, talkPulse, accident, route, wild, burn, duelStep, duelFx: arc, weather, fireNear, riverNear, quest, deaths, bits, engraving, takeSwaps: () => swaps.splice(0), onPath, sendToAssembly, sendHome, assemblyRoster, fete, lead, arrivedAt, moving: (id) => !!people[id]?.target, sync, near: (site, r = 3.4) => { const s = SITES[site], p = H.hero.group.position; return !!s && Math.hypot(p.x - s.x, p.z - s.z) < r; }, hearth };
}
