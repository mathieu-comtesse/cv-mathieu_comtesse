import { chapters, projects } from './content/catalogue.js';
import { mountChapterExtras, mountProjectExtras } from './content/components.js';
import { mountNavigation, handles } from './navigation.js';
import { attachPreview, stopPreview } from './previews.js';

const $ = selector => document.querySelector(selector);
const number = n => String(n + 1).padStart(2,'0');
const el = (tag, text, klass) => {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (klass) node.className = klass;
  return node;
};
const link = (text, hash, klass) => {
  const a = el('a', text, klass);
  a.href = '#' + hash;
  return a;
};
const selectChapter = mountNavigation(chapters);
const aliases = new Map();
const projectChapter = new Map();
chapters.forEach((c,i) => {
  for(const key of [c.id,handles[i],...(c.aliases || [])]) aliases.set(key, c.id);
  for(const id of c.projects) {
    projectChapter.set(id,c.id);
    for(const alias of projects[id].aliases || []) aliases.set(alias,id);
  }
});
const historical = {'work':'prevention','cv-blog':'blog','projets':'prevention','hero':'accueil','rf-tl':'parcours','contact':'parcours','immobilisme':'article-immobilisme','competences':'parcours'};
function route() {
  let raw;
  try { raw = decodeURIComponent(location.hash.slice(1)); } catch { raw = ''; }
  const key = aliases.get(raw) || historical[raw] || raw;
  const essay = key === 'article-immobilisme';
  const project = Object.hasOwn(projects,key) ? projects[key] : null;
  const index = chapters.findIndex(c => c.id === (essay ? 'blog' : project ? projectChapter.get(key) : key));
  return {index:Math.max(index,0), project, essay, home:index < 0};
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const query = new URLSearchParams(location.search);
const viewer = $('#viewer');
let current = route();
let engine;
let visible = true;
let generation = 0;
let epoch = 0;
let releases = [];
let invoker;
let previousHash = null;
function updateRendering() {
  engine?.suspend(document.hidden || !visible || viewer.open || reduced.matches);
}
new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; updateRendering(); }).observe($('.projection'));
document.addEventListener('visibilitychange', updateRendering);
async function startCinema() {
  const trial = ++generation;
  engine?.dispose();
  engine = null;
  document.body.classList.remove('gpu');
  if (reduced.matches || query.get('renderer') === 'dom') return;
  try {
    const {mountCinema} = await import('./engine/portfolio.js');
    if(trial !== generation) return;
    const candidate = await mountCinema($('#cinema'),chapters,{initial:current.index,phase:query.get('phase') === 'port' ? 'port' : 'cinema',test:query.get('engineTest') === '1'});
    if (trial !== generation) { candidate.dispose(); return; }
    engine = candidate;
    document.body.classList.toggle('gpu',candidate.available);
    if(candidate.available) { engine.go(current.index); updateRendering(); }
  } catch(error) { console.warn('Rendu cinéma indisponible',error.message); }
}
reduced.addEventListener('change', startCinema);
$('#cinema').addEventListener('webglcontextlost', e => { e.preventDefault(); document.body.classList.remove('gpu'); });
$('#cinema').addEventListener('webglcontextrestored', () => { document.body.classList.toggle('gpu', Boolean(engine?.available)); updateRendering(); });
function dismiss() { if(viewer.open) viewer.close(); }
function openDemo(project, button) {
  invoker = button;
  stopPreview();
  $('#viewer-title').textContent = project.title;
  const frame = el('iframe');
  frame.title = project.title;
  frame.allow = 'fullscreen; gamepad';
  frame.src = project.demo;
  frame.addEventListener('load', () => {
    try { frame.contentDocument.addEventListener('keydown', e => { if(e.key === 'Escape') dismiss(); },true); } catch {}
  });
  $('#player').replaceChildren(frame);
  viewer.showModal();
  $('#exit-viewer').focus();
  updateRendering();
}
$('#exit-viewer').onclick = dismiss;
viewer.addEventListener('close', () => { $('#player').replaceChildren(); updateRendering(); if(invoker?.isConnected) invoker.focus(); });
async function keep(task, token) {
  const release = await task;
  if(typeof release !== 'function') return;
  if(token === epoch) releases.push(release); else release();
}
function scrollReading(node) {
  node.focus({preventScroll:true});
  node.scrollIntoView({block:'start'});
}
function mountDetail(project, chapter, token) {
  const detail = $('#details');
  const back = link('← ' + chapter.title, chapter.id, 'back');
  const title = el('h2',project.title);
  detail.append(back,title,el('p',project.summary,'summary'));
  const list = el('dl');
  project.details.forEach(({label,text}) => list.append(el('dt',label),el('dd',text)));
  detail.append(list);
  const media = el('div');
  detail.append(media);
  keep(attachPreview(media, project.id, project.title),token);
  if(project.demo) {
    const button = el('button',project.kind === 'professional' ? 'Manipuler la machine' : 'Ouvrir la réalisation','action');
    if(project.machine && project.poster && !project.poster.includes('/assets/figures/')) {
      const label = el('span','Manipuler la machine');
      const poster = el('img');
      poster.src = project.poster;
      poster.alt = '';
      button.classList.add('machine-preview');
      button.replaceChildren(poster,label);
    }
    button.onclick = () => openDemo(project,button);
    detail.append(button);
  }
  const extras = el('div');
  detail.append(extras);
  keep(mountProjectExtras(extras,project.id),token);
  detail.tabIndex = -1;
  scrollReading(detail);
}
function render({initial = false} = {}) {
  const token = ++epoch;
  releases.splice(0).forEach(release => release());
  dismiss();
  stopPreview();
  current = route();
  const {index,project,essay,home} = current;
  const c = chapters[index];
  selectChapter(home ? -1 : index);
  const representative = project || projects[c.projects[0]];
  const still = $('#still');
  const image = representative?.poster || new URL('../assets/hublot/paysage-poster.webp',import.meta.url).href;
  still.hidden = image.includes('/assets/figures/');
  if(!still.hidden) still.src = image;
  else still.removeAttribute('src');
  still.classList.toggle('machine-still',Boolean(representative?.machine));
  $('#counter').textContent = 'Chapitre ' + number(index) + ' / ' + chapters.length;
  $('#prev').href = '#' + chapters[(index+chapters.length-1)%chapters.length].id;
  $('#next').href = '#' + chapters[(index+1)%chapters.length].id;
  engine?.go(index);
  $('#read-now').hidden = true;
  const copy = $('#copy');
  copy.replaceChildren(el('h1',home ? 'Mathieu Comtesse' : c.title));
  if(home) {
    copy.append(el('p','Ingénieur maintenance et qualité en alternance chez SNCF Gares & Connexions.','welcome-role'),
      el('p','Sur le terrain, je regarde comment le travail s’organise et où apparaissent les risques. Je conçois aussi les outils qui permettent de vérifier un rapport, de rapprocher des données ou de suivre une décision.'),
      link('Découvrir mes travaux',chapters[0].id));
  } else copy.append(el('p',c.intro));
  document.title = (project?.title || (home ? 'Travaux et parcours' : c.title)) + ' · Mathieu Comtesse';
  const listings = $('#projects');
  const extras = $('#extras');
  $('#details').replaceChildren();
  listings.replaceChildren();
  extras.replaceChildren();
  if(!home && !project) {
    const owned = el('div');
    extras.append(owned);
    keep(mountChapterExtras(owned,c.id),token).then(() => {
      if(token === epoch && essay) owned.querySelector('[data-essay-open]')?.click();
    });
    c.projects.forEach(id => {
      const a = link('',id,'project-line');
      a.append(el('span',projects[id].title),el('span','↗'));
      listings.append(a);
    });
  }
  if(project) mountDetail(project,c,token);
  else if(!initial || location.hash) {
    if(previousHash && projectChapter.has(previousHash) && c.projects.includes(previousHash)) {
      const previous = Array.from(listings.querySelectorAll('a')).find(a => a.hash.slice(1) === previousHash);
      if(previous) scrollReading(previous); else scrollReading($('#reading'));
    } else {
      window.scrollTo(0,0);
      if(!initial) $('#reading').focus({preventScroll:true});
    }
  }
  previousHash = project?.id || c.id;
}
window.addEventListener('hashchange', () => render());
$('.skip').addEventListener('click', event => { event.preventDefault(); scrollReading($('#reading')); });
window.addEventListener('pagehide', () => { engine?.dispose(); engine = null; releases.splice(0).forEach(fn => fn()); });
window.addEventListener('pageshow', e => { if(e.persisted) { render({initial:true}); startCinema(); } });
render({initial:true});
startCinema();
if(current.home && !location.hash && !reduced.matches) {
  let seen = false;
  try { seen = Boolean(sessionStorage.getItem('cinema-opening')); sessionStorage.setItem('cinema-opening','1'); } catch {}
  if(!seen) {
    const skip = $('#read-now');
    skip.hidden = false;
    skip.onclick = () => { skip.hidden = true; scrollReading($('#reading')); };
    setTimeout(() => { skip.hidden = true; },6000);
  }
}
