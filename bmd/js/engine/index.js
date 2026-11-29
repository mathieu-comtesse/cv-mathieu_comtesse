// BUILD.md — index : une carte par chapitre (couleur de la pièce, numéro, titre), navigation directe,
// puis les cartes du fichier lui-même : lire, télécharger, parcours, compétences, projets, contact.

import { h, $, $$ } from './text.js';
import { asset } from '../assets.js';
import { escapeHtml as e } from './hud.js';

export function createIndex(film, { chapters, extras, onOpen, onClose }) {
  const nav = $('.index');
  const track = $('.index__track', nav);
  const btn = $('.hud-index');
  let isOpen = false;

  for (const c of chapters) {
    const card = h('button', 'icard');
    card.type = 'button';
    card.dataset.label = c.label;
    card.style.setProperty('--room', c.room);
    card.style.setProperty('--floor', c.floor);
    card.classList.add(c.hud === 'light' ? 'is-light' : 'is-dark');
    const fig = c.guest ? asset(c.guest === 'talas' ? 'shot-talas' : 'fig-' + c.guest) : null;
    card.innerHTML = `<span class="icard__n">${e(c.num || (c.label === 'open' ? 'B' : c.label === 'outro' ? '—' : '##'))}</span>
      <span class="icard__t">${e(c.index)}</span>
      ${fig ? `<img class="icard__fig${c.guest === 'talas' ? ' is-shot' : ''}" data-src="${fig.src}" width="${fig.w}" height="${fig.h}" alt="" decoding="async">` : '<span class="icard__fig icard__fig--dot"></span>'}
      <span class="icard__floor"></span>`;
    card.setAttribute('aria-label', `${c.num ? 'Chapitre ' + c.num + ' : ' : ''}${c.index}`);
    card.addEventListener('click', () => { close(); requestAnimationFrame(() => film.seekLabel(c.label)); });
    track.appendChild(card);
  }
  for (const x of extras) {
    const card = h(x.href ? 'a' : 'button', 'icard icard--file');
    if (x.href) { card.href = x.href; if (x.download) card.setAttribute('download', x.download); if (x.ext) { card.target = '_blank'; card.rel = 'noopener'; } }
    else card.type = 'button';
    card.style.setProperty('--room', x.room || '#0b0b0b');
    card.innerHTML = `<span class="icard__n">${e(x.n || '.md')}</span><span class="icard__t">${e(x.title)}</span><span class="icard__s">${e(x.sub || '')}</span>`;
    if (x.action) card.addEventListener('click', (ev) => { close(); x.action(ev.currentTarget); });
    track.appendChild(card);
  }

  function markCurrent() {
    const l = film.labelAt();
    for (const c of $$('.icard[data-label]', track)) {
      const on = l && c.dataset.label === l.name;
      c.classList.toggle('is-here', !!on);
      if (on) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current');
    }
  }
  function open() {
    if (isOpen) return;
    isOpen = true;
    for (const img of $$('img[data-src]', track)) { img.src = img.dataset.src; img.removeAttribute('data-src'); }
    markCurrent();
    nav.classList.add('is-open');
    nav.setAttribute('aria-hidden', 'false');
    nav.inert = false;
    document.body.classList.add('index-open');
    btn.setAttribute('aria-expanded', 'true');
    onOpen && onOpen();
    const here = $('.icard.is-here', track) || $('.icard', track);
    here.scrollIntoView({ inline: 'center', block: 'nearest' });
    here.focus({ preventScroll: true });
  }
  function close() {
    if (!isOpen) return;
    isOpen = false;
    nav.classList.remove('is-open');
    nav.setAttribute('aria-hidden', 'true');
    nav.inert = true;
    document.body.classList.remove('index-open');
    btn.setAttribute('aria-expanded', 'false');
    onClose && onClose();
    btn.focus({ preventScroll: true });
  }
  nav.inert = true;
  addEventListener('keydown', (ev) => {
    if (!isOpen) return;
    if (ev.key === 'Escape') { ev.preventDefault(); close(); }
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
      const cards = $$('.icard', track);
      const i = cards.indexOf(document.activeElement);
      const n = cards[Math.max(0, Math.min(cards.length - 1, i + (ev.key === 'ArrowRight' ? 1 : -1)))];
      if (n) { ev.preventDefault(); n.focus(); n.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }
    }
  });
  // molette verticale → défilement horizontal de la piste
  track.addEventListener('wheel', (ev) => { if (Math.abs(ev.deltaY) > Math.abs(ev.deltaX)) { track.scrollLeft += ev.deltaY; ev.preventDefault(); } }, { passive: false });
  nav.addEventListener('click', (ev) => { if (ev.target === nav) close(); });
  return { open, close, toggle: () => (isOpen ? close() : open()), get isOpen() { return isOpen; } };
}
