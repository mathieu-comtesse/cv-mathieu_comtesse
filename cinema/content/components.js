import { projects } from './catalogue.js';
import { mountHublot } from './hublot.js';
import { steps } from './steps.js';

const local = file => new URL(file, import.meta.url).href;
const node = (tag,text,cls) => {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  if (cls) n.className = cls;
  return n;
};
const css = node('link');
css.rel = 'stylesheet';
css.href = local('content.css');
document.head.append(css);
async function readHTML(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Lecture indisponible');
  return new DOMParser().parseFromString(await response.text(), 'text/html');
}
let fragments;
function sources() {
  fragments ??= readHTML(local('fragments.html')).catch(error => { fragments = undefined; throw error; });
  return fragments;
}
function section(title) {
  const group = node('section',null,'entry-section');
  group.append(node('h2',title));
  return group;
}
function insertion(source,id) {
  const fragment = source.getElementById(id)?.content.cloneNode(true);
  if (!fragment) return null;
  for (const item of fragment.querySelectorAll('[src],[poster]')) {
    for(const key of ['src','poster']) {
      if(item.hasAttribute(key)) item.setAttribute(key, local(item.getAttribute(key)));
    }
  }
  return fragment;
}
function mountEssay(root) {
  const sectionNode = section('De l’immobilisme dans les organisations');
  const intro = node('p','Considérations sur l’innovation, la productivité et le coût de ce que l’on ne change pas.');
  const open = node('a','Lire l’essai','content-link');
  open.href = '#article-immobilisme';
  open.dataset.essayOpen = '';
  const infinity = node('div',null,'essay-infinity');
  const link = node('a','Retour au blog','content-link');
  link.href = '#blog';
  sectionNode.prepend(infinity);
  sectionNode.append(intro,open);
  root.append(sectionNode);
  let disposed = false;
  let observer;
  function showInfinity() {
    observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || document.hidden || disposed) { infinity.replaceChildren(); return; }
      if(infinity.firstChild) return;
      const frame = node('iframe');
      frame.src = local('infinity.html');
      frame.title = 'Infini en particules';
      frame.tabIndex = -1;
      frame.setAttribute('aria-hidden','true');
      infinity.append(frame);
    });
    observer.observe(infinity);
  }
  if(location.hash !== '#article-immobilisme') showInfinity();
  open.onclick = async e => {
    if (location.hash !== '#article-immobilisme') return;
    e.preventDefault();
    observer?.disconnect();
    infinity.replaceChildren();
    try {
      const doc = await readHTML(local('article.html'));
      if(disposed) return;
      const article = doc.querySelector('article');
      if (!article) throw new Error('Article absent');
      article.classList.add('essay-reading');
      root.replaceChildren(link,article);
      const heading = article.querySelector('h1');
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
      link.scrollIntoView({block:'start'});
    } catch {
      if(!disposed) intro.textContent = 'L’essai n’a pas pu être chargé. Tu peux rouvrir le lien pour réessayer.';
    }
  };
  return () => { disposed=true; observer?.disconnect(); infinity.replaceChildren(); };
}
export async function mountChapterExtras(root,id) {
  if (id==='blog') return mountEssay(root);
  if (!['prevention','maintenance','performance','documents','qualite','amelioration','parcours'].includes(id)) return;
  const source = await sources();
  if(!root.isConnected) return;
  let release;
  if(id==='parcours') {
    const journey = section('Expériences et formations');
    journey.classList.add('content-journey');
    const windowPanel = node('div',null,'rail-window');
    windowPanel.append(insertion(source,'window'));
    journey.append(windowPanel,insertion(source,'journey'));
    const download=node('a','Télécharger mon CV','content-link');
    download.download='CV-Mathieu-Comtesse.pdf'; download.href=local('../../assets/cv-ats-mathieu-comtesse.pdf');
    journey.append(download);
    root.append(journey);
    release = mountHublot(windowPanel);
  }
  if(id==='performance') {
    const diag = section('Diagnostic SIPOC');
    diag.append(node('p','Le diagnostic initial distingue la recherche des écarts, les échanges de clarification et les reprises de contrôle. Les charges déclarées demandent encore une mesure à périmètre constant pour apprécier l’effet d’un changement.'));
    root.append(diag);
  }
  const bits = insertion(source,'skills-'+id);
  if(bits) {
    const panel = section(id==='parcours'?'Savoir-être':id==='qualite'?'Référentiels':'Compétences et méthodes');
    const items = node('div',null,'content-skills');
    items.append(bits);
    panel.append(items);
    root.append(panel);
  }
  return release;
}
export function mountProjectExtras(root,id) {
  const machine = projects[id]?.machine;
  if (!steps[machine]) return;
  const group = node('details',null,'process-steps');
  group.append(node('summary','Étapes de la machine'));
  const list = node('ol');
  for (const step of steps[machine]) {
    const li = node('li');
    li.append(node('strong',step.title),node('p',step.text));
    list.append(li);
  }
  group.append(list);
  root.append(group);
}
