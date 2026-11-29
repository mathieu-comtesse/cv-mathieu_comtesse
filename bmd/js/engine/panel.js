// BUILD.md — panneaux (fenêtres narratives ouvertes) : projet, parcours, compétences, contact.
// Boîte de dialogue accessible : focus piégé, Échap pour fermer, retour du focus à l'ouvreur.

import { h, $ } from './text.js';
import { asset } from '../assets.js';
import { escapeHtml as e } from './hud.js';

let open = null;
const root = () => $('#bmd-panel');

export function closePanel() {
  if (!open) return;
  const el = root();
  el.classList.remove('is-open');
  el.setAttribute('aria-hidden', 'true');
  el.inert = true;
  document.body.classList.remove('panel-open');
  const back = open.opener;
  open.lenis && open.lenis.start();
  open = null;
  if (back && back.focus) back.focus({ preventScroll: true });
}

export function openPanel(content, { opener = document.activeElement, lenis = null, room = '#f2ece3', ink = '#201e1f' } = {}) {
  const el = root();
  const box = $('.panel__box', el);
  const inner = $('.panel__body', el);
  inner.replaceChildren(content);
  box.style.setProperty('--room', room);
  box.style.setProperty('--ink', ink);
  el.classList.add('is-open');
  el.setAttribute('aria-hidden', 'false');
  el.inert = false;
  document.body.classList.add('panel-open');
  lenis && lenis.stop();
  open = { opener, lenis };
  const title = $('h2', inner);
  if (title) { title.id = 'bmd-panel-title'; el.setAttribute('aria-labelledby', 'bmd-panel-title'); }
  $('.panel__close', el).focus({ preventScroll: true });
}

export function initPanel() {
  const el = root();
  el.inert = true;
  $('.panel__close', el).addEventListener('click', closePanel);
  el.addEventListener('click', (ev) => { if (ev.target === el) closePanel(); });
  addEventListener('keydown', (ev) => {
    if (!open) return;
    if (ev.key === 'Escape') { ev.preventDefault(); closePanel(); }
    if (ev.key === 'Tab') {
      const f = [...el.querySelectorAll('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
    }
  });
}

const STATUS = {
  'time-value': 'Gain mesuré · durée × volume × 104,74 €/h',
  result: 'Résultat constaté',
  estimated: 'Estimation · capacité théorique',
  experiment: 'Expérimentation personnelle',
  authentic: 'Interface locale · ne prouve pas un traitement',
};

// Fiche projet (données de js/projects-data.js, extraites au build dans projects.gen.js).
export function projectSheet(p) {
  const wrap = h('article', 'sheet');
  const img = p.dio || p.shot;
  const a = img ? asset(img) : null;
  wrap.innerHTML = `
    <p class="sheet__kicker">${e(p.kicker || 'Projet professionnel')}</p>
    <h2 class="sheet__title">${e(p.title)}</h2>
    ${p.sub ? `<p class="sheet__sub">${e(p.sub)}</p>` : ''}
    ${a ? `<figure class="sheet__fig"><img src="${a.src}" width="${a.w}" height="${a.h}" alt="" loading="lazy" decoding="async"></figure>` : ''}
    ${p.lead ? `<p class="sheet__lead">${e(p.lead)}</p>` : ''}
    <dl class="sheet__gains">
      ${p.time ? `<div><dt>Temps</dt><dd>${e(p.time)}</dd>${p.timeCtx ? `<dd class="ctx">${e(p.timeCtx)}</dd>` : ''}</div>` : ''}
      ${p.money ? `<div><dt>Valeur</dt><dd>${e(p.money)}</dd>${p.moneyCtx ? `<dd class="ctx">${e(p.moneyCtx)}</dd>` : ''}</div>` : ''}
    </dl>
    ${p.gain ? `<p class="sheet__gain">${e(p.gain)}</p>` : ''}
    ${p.steps && p.steps.length ? `<ol class="sheet__steps">${p.steps.map((s) => `<li><b>${e(s[0])}</b> ${e(s[1])}</li>`).join('')}</ol>` : ''}
    <p class="sheet__status"><i></i>${e(STATUS[p.status] || p.status || '')}</p>
    ${p.note ? `<p class="sheet__note">${e(p.note)}</p>` : ''}
    <p class="sheet__links">${(p.links || []).map((l) => `<a class="pill pill--solid" href="${l.href}"${l.ext ? ' rel="noopener" target="_blank"' : ''}>${e(l.text)}</a>`).join(' ')}</p>`;
  return wrap;
}

export function listSheet(title, kicker, rows) {
  const wrap = h('article', 'sheet');
  wrap.innerHTML = `<p class="sheet__kicker">${e(kicker)}</p><h2 class="sheet__title">${e(title)}</h2>`;
  wrap.appendChild(rows);
  return wrap;
}
