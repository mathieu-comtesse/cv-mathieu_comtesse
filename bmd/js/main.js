// BUILD.md — démarrage.
// Mode lecture d'abord (le texte est déjà dans la page) ; le film se construit par-dessus si le
// mouvement est permis. Tout est réversible : on peut revenir au texte à tout moment.

import Lenis from '../vendor/lenis.js';
import { META, CHAPTERS } from './content.js';
import { createFilm } from './engine/film.js';
import { createDot } from './engine/dot.js';
import { loader } from './engine/loader.js';
import { createHud } from './engine/hud.js';
import { createIndex } from './engine/index.js';
import { initPanel, openPanel, projectSheet, listSheet } from './engine/panel.js';
import { h, $ } from './engine/text.js';
import { PROJECTS, EXPERIMENTS, PARCOURS_ROWS, SKILL_ROWS } from './projects.gen.js';
import { useValidated } from './assets.js';
import { VALIDATED } from './assets.validated.js';
import { PHOTO_LAYER } from './assets.human.js';
import { createPhotoLayer } from './engine/photolayer.js';
import { placeAll } from './engine/place.js';
import { buildV2 } from './scenes/v2.js';
import { TIMELINES } from './timelines.gen.js';
import { PROFILE } from './profile.js';

useValidated(VALIDATED);

const gsap = window.gsap;
const ST = window.ScrollTrigger;
const html = document.documentElement;
const body = document.body;
const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const coarse = matchMedia('(hover: none), (pointer: coarse)').matches;
const low = params.has('eco') || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 2) || !!(navigator.connection && navigator.connection.saveData);
const errors = [];
addEventListener('error', (e) => errors.push(String(e.message || e)));
addEventListener('unhandledrejection', (e) => errors.push(String(e.reason)));

const BY = Object.fromEntries(CHAPTERS.map((c) => [c.label, c]));
let film = null, lenis = null, hud = null, index = null;

window.__BMD = { get film() { return film; }, errors, version: '1.0.0', get mode() { return body.classList.contains('is-reading') ? 'read' : 'film'; } };

function setReading(on, { push = true } = {}) {
  body.classList.toggle('is-reading', on);
  $('#read').setAttribute('aria-hidden', on ? 'false' : 'true');
  $('#stage').setAttribute('aria-hidden', 'true');
  if (on) { lenis && lenis.stop(); hud && hud.stopWatch(); scrollTo(0, 0); $('#read h1').focus({ preventScroll: true }); }
  else { lenis && lenis.start(); if (!film) startFilm(); ST.refresh(); }
  if (push) { const u = new URL(location.href); if (on) u.searchParams.set('lire', ''); else u.searchParams.delete('lire'); history.replaceState(null, '', u.toString().replace('lire=', 'lire')); }
}

const openProject = (id, opener) => { const p = PROJECTS[id]; if (p) openPanel(projectSheet(p), { opener, lenis, room: BY[p.chapter]?.room || '#f2ece3' }); };
const openExperiment = (x, opener) => openPanel(projectSheet(x), { opener, lenis, room: '#f8d867' });
const rows = (arr, cls) => { const ul = h('ul', cls); for (const r of arr) { const li = h('li'); li.innerHTML = r; ul.appendChild(li); } return ul; };
const openParcours = (opener) => openPanel(listSheet('Parcours', 'Du rail à la donnée', rows(PARCOURS_ROWS, 'sheet__rows')), { opener, lenis, room: '#f2c230' });
const openSkills = (opener) => openPanel(listSheet('Compétences', 'Méthodes, terrain, outils, données', rows(SKILL_ROWS, 'sheet__rows sheet__rows--skills')), { opener, lenis, room: '#a9bf73' });
const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const openProfile = (opener) => {
  const ul = rows(PROFILE.rows.map(([k, v]) => `<b>${esc(k)}</b><span>${esc(v)}</span>`), 'sheet__rows sheet__rows--profile');
  const links = h('p', 'sheet__links');
  links.innerHTML = `<a class="pill pill--solid" href="assets/cv-ats-mathieu-comtesse.pdf" rel="noopener" target="_blank">CV (PDF)</a> <a class="pill pill--solid" href="${META.contact}" rel="noopener" target="_blank">LinkedIn</a> <button type="button" class="pill pill--solid">projets</button>`;
  links.querySelector('button').addEventListener('click', () => openProjects(opener));
  const sheet = listSheet(PROFILE.title, PROFILE.kicker, ul); sheet.appendChild(links);
  openPanel(sheet, { opener, lenis, room: '#f2ece3' });
};
const openProjects = (opener) => {
  const ul = h('ul', 'sheet__projects');
  for (const p of Object.values(PROJECTS)) { const li = h('li'); const b = h('button', 'sheet__project'); b.type = 'button'; b.innerHTML = `<b>${p.title}</b><span>${p.time || p.sub || ''}${p.money ? ' · ' + p.money : ''}</span>`; b.addEventListener('click', () => openProject(p.id, opener)); li.appendChild(b); ul.appendChild(li); }
  openPanel(listSheet('Projets', 'Outils professionnels', ul), { opener, lenis, room: '#5b9fd0' });
};
const openExperiments = (opener) => {
  const ul = h('ul', 'sheet__projects');
  for (const x of EXPERIMENTS) { const li = h('li'); const b = h('button', 'sheet__project'); b.type = 'button'; b.innerHTML = `<b>${x.title}</b><span>${x.sub || ''}</span>`; b.addEventListener('click', () => openExperiment(x, opener)); li.appendChild(b); ul.appendChild(li); }
  openPanel(listSheet('Expérimentations', 'Jeux, mondes et démonstrateurs', ul), { opener, lenis, room: '#ffadc6' });
};

const FILE_ACTIONS = [
  { text: 'lire', action: () => setReading(true) },
  { text: 'télécharger MANIFESTE_BUILD.md', href: 'MANIFESTE_BUILD.md', download: 'MANIFESTE_BUILD.md' },
  { text: 'projets', action: (el) => openProjects(el) },
  { text: 'CV (PDF)', href: 'assets/cv-ats-mathieu-comtesse.pdf', ext: true },
  { text: 'LinkedIn', href: META.contact, ext: true },
  { text: 'version classique', href: 'classique.html' },
];

// v2 : le profil en clair rejoint les actions du fichier (accès secondaire, jamais pendant le film)
const FILE_ACTIONS_V2 = [...FILE_ACTIONS.slice(0, 2), { text: 'profil', action: (el) => openProfile(el) }, ...FILE_ACTIONS.slice(2)];

// scènes du premier film (?v1) : chargées seulement quand on le demande ; l'accueil v2 ne les télécharge pas
let SC = null, v1Scenes = null;
const loadV1 = () => v1Scenes || (v1Scenes = Promise.all([import('./scenes/open.js'), import('./scenes/table.js'), import('./scenes/chapters.js'), import('./scenes/lists.js'), import('./scenes/outro.js')]).then((ms) => Object.assign({}, ...ms)));
function startFilm() {
  if (V2) { if (!film) buildFilmV2(); return; }
  loadV1().then((s) => { SC = s; if (!film) buildFilm(); });
}

function buildFilm() {
  const { buildOpen, buildFile, buildTable, buildChapter, buildLists, buildOutro } = SC;
  html.classList.add('is-film');
  initLenis();
  film = createFilm();
  const stage = $('#stage');
  const dot = createDot(film, $('#dotlayer'));
  const ctx = { film, stage, dot, loader, projects: PROJECTS, experiments: EXPERIMENTS, openProject, openExperiment, low: low || reduced.matches };

  const open = buildOpen({ ...ctx, chapter: { ...BY.open, ...META } });
  const fileRes = buildFile({ ...ctx, chapter: BY.file, t: 3.0, nextRoom: BY.job.room });
  const chapters = CHAPTERS.filter((c) => /^ch\d+$/.test(c.label));
  const table = buildTable({ ...ctx, chapter: BY.job, chapters });
  let t = table.intro(fileRes.end + 0.4);
  chapters.forEach((c, i) => { t = buildChapter({ ...ctx, table }, i + 1, c, t); });
  const lists = buildLists({ ...ctx, stop: BY.stop, more: BY.more, t });
  film.tl.set(table.section, { autoAlpha: 0 }, lists.end - 0.5);
  const outro = buildOutro({ ...ctx, chapter: BY.outro, open: BY.open, meta: META, t: lists.end, actions: FILE_ACTIONS });
  film.tl.set(lists.section, { autoAlpha: 0 }, lists.end + 1.35);
  film.tl.set({}, {}, outro.end);

  // images : la scène courante et les suivantes
  const order = ['open', 'file', 'table', ...chapters.map((c) => c.label), 'outro'];
  const groupOf = (name) => Math.max(0, order.indexOf(name === 'job' ? 'table' : name === 'stop' || name === 'more' || name === 'md' ? 'outro' : name));
  let lastGroup = -1;
  film.onUpdate(() => {
    const l = film.labelAt();
    const gi = l ? groupOf(l.name) : 0;
    if (gi !== lastGroup) { lastGroup = gi; loader.focus(gi); }
  });
  loader.focus(0);
  film.labels.forEach((l) => { if (/^ch\d+$/.test(l.name)) film.wait(l.at, () => loader.ready(groupOf(l.name))); });

  film.start($('#scroll'), lenis);
  if (PHOTO_LAYER) fetch(PHOTO_LAYER).then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) { const ph = (window.__BMD.photo = createPhotoLayer(film, $('#stage'), d)); film.refresh(); table.placeGuests(ph); placeAll(ph); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { table.placeGuests(ph); placeAll(ph); }, 200); }); } }).catch(() => {});
  hud = createHud(film, { chapters: CHAPTERS, onIndex: () => index.toggle() });
  index = createIndex(film, {
    chapters: CHAPTERS.filter((c) => c.label !== 'more'),
    extras: [
      { n: '.md', title: 'Lire BUILD.md', sub: 'le texte, sans le film', room: '#0b0b0b', action: () => setReading(true) },
      { n: '↓', title: 'Télécharger', sub: 'MANIFESTE_BUILD.md', room: '#0b0b0b', href: 'MANIFESTE_BUILD.md', download: 'MANIFESTE_BUILD.md' },
      { n: '→', title: 'Projets', sub: `${Object.keys(PROJECTS).length} outils`, room: '#24366e', action: openProjects },
      { n: '∿', title: 'Expérimentations', sub: `${EXPERIMENTS.length} jeux et démos`, room: '#24366e', action: openExperiments },
      { n: '§', title: 'Parcours', sub: 'du rail à la donnée', room: '#24366e', action: openParcours },
      { n: '✓', title: 'Compétences', sub: 'méthodes et outils', room: '#24366e', action: openSkills },
      { n: '@', title: 'Contact', sub: 'LinkedIn', room: '#24366e', href: META.contact, ext: true },
      { n: '⌂', title: 'Version classique', sub: 'l’ancien portfolio', room: '#24366e', href: 'classique.html' },
    ],
    onOpen: () => { lenis && lenis.stop(); hud.stopWatch(); },
    onClose: () => { lenis && lenis.start(); },
  });

  // mur : on ne dépasse pas une scène dont les images ne sont pas prêtes
  film.onUpdate(() => { if (!lenis || film.seeking || performance.now() - film.lastSeek < 1500) return; const w = film.wall(); if (lenis.targetScroll > w + 2) lenis.scrollTo(w, { force: true }); });

  // navigation au clavier : chapitre suivant / précédent
  addEventListener('keydown', (e) => {
    if (body.classList.contains('is-reading') || body.classList.contains('panel-open') || index.isOpen) return;
    if (e.target.closest && e.target.closest('input,textarea,select')) return;
    const names = film.labels;
    const cur = film.labelAt();
    const i = names.indexOf(cur);
    if (e.key === 'ArrowRight' || e.key === 'n') { e.preventDefault(); const n = names[Math.min(names.length - 1, i + 1)]; film.seek(n.at + 0.001); }
    else if (e.key === 'ArrowLeft' || e.key === 'p') { e.preventDefault(); const n = names[Math.max(0, i - (film.time - cur.at < 0.5 ? 1 : 0))]; film.seek(n.at + 0.001); }
    else if (e.key === 'i') { e.preventDefault(); index.toggle(); }
    else if (e.key === 'Home') { e.preventDefault(); film.seek(0); }
    else if (e.key === 'End') { e.preventDefault(); film.seekLabel('md'); }
  });

  // lien direct : /#ch4
  const hash = location.hash.slice(1);
  if (hash && film.labels.some((l) => l.name === hash)) { open.bootSkip(); requestAnimationFrame(() => film.seekLabel(hash)); }
  else if (scrollY > 10) { open.bootSkip(); film.refresh(); }
  else if (reduced.matches) open.bootSkip(); else open.boot.play();
  dot.snap();
  body.classList.remove('is-loading');
  html.dataset.film = 'ready';
}


// --- BUILD.md v2 : film calé sur la référence photographique (refonte narrative) -------------------------
// Accueil par défaut depuis le 30/11/2026 ; le premier film (dispositifs) reste servi avec ?v1.
const V2 = !params.has('v1');
function lum(hex) { const n = parseInt((hex || '#000').slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; }
function buildFilmV2() {
  html.classList.add('is-film', 'is-v2');
  initLenis();
  film = createFilm();
  const stage = $('#stage');
  const dot = createDot(film, $('#dotlayer'));
  const chapters = TIMELINES.chapters.map((c) => ({ ...c, index: c.title.charAt(0).toUpperCase() + c.title.slice(1), hud: lum(c.room) > 0.55 ? 'dark' : 'light', floor: '#f2ece3' }));
  const v2 = buildV2({ film, stage, dot, actions: FILE_ACTIONS_V2 });
  film.start($('#scroll'), lenis);
  if (PHOTO_LAYER) fetch(PHOTO_LAYER).then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) { for (const V of Object.values(d.variants || { l: d })) V.ref_labels.push(...(TIMELINES.marks || []).map((m) => ({ name: m.name, at: m.ref }))); window.__BMD.photo = createPhotoLayer(film, stage, d); v2.opening.useAssets(d.assets); film.refresh(); } }).catch(() => {});
  hud = createHud(film, { chapters, onIndex: () => index.toggle() });
  index = createIndex(film, {
    chapters,
    extras: [
      { n: '.md', title: 'Lire BUILD.md', sub: 'le texte, sans le film', room: '#0b0b0b', action: () => setReading(true) },
      { n: '↓', title: 'Télécharger', sub: 'MANIFESTE_BUILD.md', room: '#0b0b0b', href: 'MANIFESTE_BUILD.md', download: 'MANIFESTE_BUILD.md' },
      { n: 'ⓘ', title: 'Profil', sub: 'en clair : formation, méthodes, outils', room: '#24366e', action: openProfile },
      { n: '→', title: 'Projets', sub: `${Object.keys(PROJECTS).length} outils`, room: '#24366e', action: openProjects },
      { n: '§', title: 'Parcours', sub: 'du rail à la donnée', room: '#24366e', action: openParcours },
      { n: '✓', title: 'Compétences', sub: 'méthodes et outils', room: '#24366e', action: openSkills },
      { n: '@', title: 'Contact', sub: 'LinkedIn', room: '#24366e', href: META.contact, ext: true },
      { n: '⌂', title: 'Version classique', sub: 'l’ancien portfolio', room: '#24366e', href: 'classique.html' },
    ],
    onOpen: () => { lenis && lenis.stop(); hud.stopWatch(); },
    onClose: () => { lenis && lenis.start(); },
  });
  addEventListener('keydown', (e) => {
    if (body.classList.contains('is-reading') || body.classList.contains('panel-open') || index.isOpen) return;
    if (e.target.closest && e.target.closest('input,textarea,select')) return;
    const names = film.labels, cur = film.labelAt(), i = names.indexOf(cur);
    if (e.key === 'ArrowRight' || e.key === 'n') { e.preventDefault(); film.seek(names[Math.min(names.length - 1, i + 1)].at + 0.001); }
    else if (e.key === 'ArrowLeft' || e.key === 'p') { e.preventDefault(); film.seek(names[Math.max(0, i - (film.time - cur.at < 0.5 ? 1 : 0))].at + 0.001); }
    else if (e.key === 'i') { e.preventDefault(); index.toggle(); }
    else if (e.key === 'Home') { e.preventDefault(); film.seek(0); }
    else if (e.key === 'End') { e.preventDefault(); film.seekLabel('md'); }
  });
  const hash = location.hash.slice(1);
  if (hash && film.labels.some((l) => l.name === hash)) requestAnimationFrame(() => film.seekLabel(hash));
  dot.snap();
  body.classList.remove('is-loading');
  html.dataset.film = 'ready';
  window.__BMD.v2 = v2;
}

function initLenis() {
  if (coarse || reduced.matches) { ST.defaults({}); return; }
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true });
  lenis.on('scroll', ST.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  html.classList.add('lenis');
}

// --- démarrage ---------------------------------------------------------------
gsap.registerPlugin(ST);
initPanel();
$('.skip').addEventListener('click', (e) => { e.preventDefault(); setReading(true); });
$('.read-film').addEventListener('click', () => setReading(false));
const wantsRead = params.has('lire') || location.hash === '#read' || reduced.matches;
document.fonts.ready.then(() => {
  if (wantsRead) { setReading(true, { push: false }); body.classList.remove('is-loading'); html.dataset.film = 'reading'; }
  else startFilm();
});
reduced.addEventListener('change', (e) => { if (e.matches && !body.classList.contains('is-reading')) setReading(true); });
