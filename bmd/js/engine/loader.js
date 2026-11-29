// BUILD.md — chargement progressif des images.
// Chaque scène déclare ses images ; seules la scène courante et les deux suivantes sont chargées
// et décodées. Les scènes éloignées rendent leurs images (src retiré) pour libérer la mémoire
// graphique. Une image en erreur est remplacée par un aplat discret, sans bloquer le film.

import { asset } from '../assets.js';

const groups = [];          // { name, imgs: [{ el, src, state }] }
const LOW = matchMedia('(prefers-reduced-data: reduce)').matches || (navigator.connection && navigator.connection.saveData);
const KEEP_AHEAD = LOW ? 1 : 2, KEEP_BEHIND = 1;
let errors = 0;

export const loader = {
  get errors() { return errors; },
  group(name, { sticky = false } = {}) { const g = { name, imgs: [], index: groups.length, sticky }; groups.push(g); return g; },
  // Crée une image appartenant à un groupe. Les dimensions viennent du registre.
  img(g, id, cls = '', alt = '') {
    const a = asset(id);
    const el = document.createElement(a.kind === 'video' ? 'video' : 'img');
    el.className = cls;
    if (a.kind !== 'video') { el.alt = alt; el.decoding = 'async'; el.draggable = false; }
    el.width = a.w; el.height = a.h;
    el.dataset.asset = id;
    el.style.setProperty('--ar', `${a.w} / ${a.h}`);
    const entry = { el, src: a.src, state: 'idle', id };
    el.addEventListener('error', () => { if (entry.state === 'idle') return; entry.state = 'error'; errors++; el.classList.add('is-missing'); });
    g.imgs.push(entry);
    return el;
  },
  // Charge les groupes autour de l'index courant, libère les autres.
  focus(index) {
    for (const g of groups) {
      const near = g.sticky ? index >= g.index - KEEP_AHEAD : g.index >= index - KEEP_BEHIND && g.index <= index + KEEP_AHEAD;
      for (const e of g.imgs) {
        if (near && e.state === 'idle') { e.state = 'loading'; e.el.src = e.src; if (e.el.decode) e.el.decode().then(() => { e.state = 'ready'; }, () => {}); else e.state = 'ready'; e.el.addEventListener('load', () => { if (e.state === 'loading') e.state = 'ready'; }, { once: true }); }
        else if (!near && !g.sticky && (e.state === 'ready' || e.state === 'loading') && e.el.tagName === 'IMG' && Math.abs(g.index - index) > KEEP_AHEAD + 1) { e.el.removeAttribute('src'); e.state = 'idle'; }
      }
    }
  },
  ready(index) {
    const g = groups[index];
    return !g || g.imgs.every((e) => e.state === 'ready' || e.state === 'error' || e.el.tagName === 'VIDEO');
  },
  stats() {
    let loaded = 0, total = 0;
    for (const g of groups) for (const e of g.imgs) { total++; if (e.state === 'ready') loaded++; }
    return { loaded, total, errors };
  },
};
