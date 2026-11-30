// BUILD.md — carte des scènes mesurée (docs/build-md/SCENE_MAP.json).
// Temps de chaque étiquette, position de défilement et part de la durée, mesurés dans le navigateur
// pour les quatre formats de référence, croisés avec le contenu (pièce, invité, dispositif, ressources).
// Usage : node tools/build-md/scene-map.mjs
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../..');
const { CHAPTERS } = await import(pathToFileURL(path.join(ROOT, 'bmd/js/content.js')).href);
const DEVICE = {
  open: 'pièce d’ouverture : mur cobalt, titre BUILD·md, portrait encadré, machine sur socle, signal ferroviaire ; démontage du décor au défilement',
  file: 'surface et dessous : la caméra descend sous le sol, engrenages liés au défilement ; trois fragments ponctués par le point ; deux-points final',
  job: 'longue table nappée, hôte (portrait sur chevalet), tasse ; parenthèse « (de terrain) » qui se glisse',
  ch1: 'arête d’Ishikawa tracée au défilement (6 M), escalier des cinq pourquoi',
  ch2: 'feuille de rapport, graphe RAPPORT, ÉQUIPEMENT, OT, ÉCHÉANCE dont les liens se tendent',
  ch3: 'clé qui tourne, quatre caisses, jauge de criticité',
  ch4: 'voyant vert dont le couvercle s’ouvre sur le rouge ; roue PDCA qui gravit la pente, retenue par la cale « standard »',
  ch5: 'pile dont on retire le bloc « difficulté » ; trois fenêtres d’outils',
  ch6: 'machine à laver de l’extracteur CERFA : fiches dans le tambour, essorage, 20 à 25 h devenant 1 min 20 s, lignes structurées',
  ch7: 'hublot à volet manipulable (vidéo du paysage), trois coches de prévention, « ennuyeux » qui bâille',
  ch8: 'compteur du coût de l’immobilisme, ticket, total recalculé (93,75 h × 104,74 €/h)',
  ch9: 'deux mains se passent le dossier « procédure de reprise », trois fiches ; fenêtre Nisaru',
  ch10: 'quatre verbes (Échouer tombe, Recommencer le relève), fosse Matter.js de 14 expérimentations à lancer',
  stop: 'page de carnet, chaque ligne barrée au crayon',
  more: 'même page, chaque ligne surlignée au feutre',
  outro: 'cinq lignes dans la pièce bleu nuit, retour de la pièce d’ouverture, signature, le point rentre dans la lanterne',
  md: 'carte du fichier : lire, télécharger, projets, CV, LinkedIn, version classique',
};
const VIEWPORTS = [[1920, 1080], [1440, 900], [1280, 720], [390, 844, true]];
const PORT = 4800 + Math.floor(Math.random() * 100);
const server = await serve(PORT);
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ channel: 'chrome' }); }
const measures = {};
for (const [w, h, m] of VIEWPORTS) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: !!m, hasTouch: !!m });
  const p = await ctx.newPage();
  await p.goto(`http://localhost:${PORT}/?v1`, { waitUntil: 'load' }); // carte du premier film ; la v2 a SCROLL_TIMELINES.json
  await p.waitForFunction(() => document.documentElement.dataset.film === 'ready');
  measures[`${w}x${h}`] = await p.evaluate(() => {
    const F = window.__BMD.film;
    return { duration: F.duration, length: F.length, height: document.documentElement.scrollHeight, holds: F.holds.length, beats: F.beats.length,
      labels: F.labels.map((l) => ({ name: l.name, at: l.at, y: Math.round(F.scrollFor(l.at)) })) };
  });
  await ctx.close();
}
await browser.close();
server.close();

const ref = measures['1440x900'];
const by = Object.fromEntries(CHAPTERS.map((c) => [c.label, c]));
const scenes = ref.labels.map((l, i) => {
  const c = by[l.name] || {};
  const next = ref.labels[i + 1];
  return {
    id: l.name, num: c.num || null, crumb: c.crumb ?? (l.name === 'md' ? '— m.' : null), room: c.room || null, floor: c.floor || null, hud: c.hud || null,
    start_s: +l.at.toFixed(3), end_s: +(next ? next.at : ref.duration).toFixed(3), share_of_duration: +(l.at / ref.duration).toFixed(4),
    scroll_px: Object.fromEntries(Object.entries(measures).map(([k, v]) => [k, v.labels.find((x) => x.name === l.name).y])),
    guest: c.guest || null, device: DEVICE[l.name] || null,
  };
});
const doc = {
  generated_by: 'tools/build-md/scene-map.mjs', engine: { scrub: 1.1, px_per_second: '0,78 × hauteur d’écran (0,62 sous 760 px)', beat_back_speed: 1.6 },
  film: Object.fromEntries(Object.entries(measures).map(([k, v]) => [k, { duration_s: +v.duration.toFixed(2), virtual_length: +v.length.toFixed(2), scroll_height_px: v.height, holds: v.holds, beats: v.beats }])),
  scenes,
};
fs.writeFileSync(path.join(ROOT, 'docs/build-md/SCENE_MAP.json'), JSON.stringify(doc, null, 1) + '\n');
console.log(`SCENE_MAP.json : ${scenes.length} scènes, ${Object.keys(measures).length} formats`);
