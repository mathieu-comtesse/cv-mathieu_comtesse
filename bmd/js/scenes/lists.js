// BUILD.md — les deux listes, sur une page de carnet : ce que j'arrête (barré au crayon),
// ce que je fais davantage (surligné au feutre).

import { h, words, $, $$ } from '../engine/text.js';
import { section, span, popWords, pop, out, dotAt, iris, EASE } from './kit.js';
import { centerOf, endOf } from '../engine/dot.js';

const gsap = window.gsap;

export function buildLists({ film, stage, dot, stop, more, t }) {
  const s = section(stage, 'S-lists', 'stop');
  s.style.zIndex = 26;
  s.innerHTML = '<i class="nb-paper"></i><i class="nb-margin"></i>';
  const page = h('div', 'nb-page');
  s.appendChild(page);
  const pencil = h('div', 'nb-pencil', `<svg viewBox="0 0 60 300" aria-hidden="true"><path d="M18 40 h24 v230 h-24z" fill="#f2c230"/><path d="M18 40 h24 v14 h-24z" fill="#e88aa8"/><path d="M18 270 h24 l-12 28z" fill="#e8c9a0"/><path d="M27 290 l3 8 l3 -8z" fill="#333"/><path d="M18 54 h24 v6 h-24z" fill="#b5b5b5"/></svg>`);
  s.appendChild(pencil);

  t = iris(film, stage, dot, t, 1.3, '#f5f0e6');
  span(film, s, t, null);

  const block = (c, kind) => {
    const head = h('p', 'nb-head');
    head.innerHTML = `<b class="md">##</b> `;
    head.appendChild(words(c.title));
    page.appendChild(head);
    const ul = h('ul', `nb-list nb-list--${kind}`);
    const items = c.items.map((x) => { const li = h('li'); const sp = h('span', 'nb-item'); sp.appendChild(words(x)); li.appendChild(sp); li.appendChild(h('i', kind === 'stop' ? 'nb-strike' : 'nb-mark')); ul.appendChild(li); return li; });
    page.appendChild(ul);
    return { head, ul, items };
  };
  const A = block(stop, 'stop');
  const B = block(more, 'more');
  gsap.set([B.head, B.ul], { autoAlpha: 0 });

  film.label('stop', t, { crumb: stop.crumb });
  t = popWords(film, t, $$('.md, .w', A.head), { gap: 0.08 });
  dotAt(film, t, A.head);
  t += 0.4;
  let pen = [];
  for (const li of A.items) {
    t = popWords(film, t, $$('.w', li), { gap: 0.05, dur: 0.3 });
    const line = $('.nb-strike', li);
    film.tl.fromTo(line, { scaleX: 0 }, { scaleX: 1, transformOrigin: '0% 50%', duration: 0.9, ease: 'power1.inOut' }, t);
    pen.push({ at: t, li, line, dur: 0.9 });
    film.anchor(t + 0.95, () => endOf($('.nb-item', li), { dx: 0.4, dy: -0.4 }));
    t += 1.1;
    film.hold(t, 0.5);
  }
  film.hold(t, 1.2);
  t += 0.4;
  // la page tourne vers la seconde liste
  film.tl.to([A.head, A.ul], { autoAlpha: 0.25, duration: 0.6 }, t);
  film.tl.to(page, { yPercent: -36, duration: 1.2, ease: 'power2.inOut' }, t);
  film.tl.to([B.head, B.ul], { autoAlpha: 1, duration: 0.4 }, t + 0.6);
  t += 1.3;
  film.label('more', t, { crumb: more.crumb });
  t = popWords(film, t, $$('.md, .w', B.head), { gap: 0.08 });
  dotAt(film, t, B.head);
  t += 0.4;
  for (const li of B.items) {
    t = popWords(film, t, $$('.w', li), { gap: 0.05, dur: 0.3 });
    const mark = $('.nb-mark', li);
    film.tl.fromTo(mark, { scaleX: 0 }, { scaleX: 1, transformOrigin: '0% 50%', duration: 0.8, ease: 'power1.inOut' }, t);
    pen.push({ at: t, li, line: mark, dur: 0.8 });
    film.anchor(t + 0.85, () => endOf($('.nb-item', li), { dx: 0.4, dy: -0.4 }));
    t += 1;
    film.hold(t, 0.5);
  }
  film.hold(t, 1.6);
  // le crayon suit le trait en cours
  gsap.set(pencil, { autoAlpha: 0 });
  film.onUpdate((tt) => {
    const cur = pen.find((p) => tt >= p.at - 0.2 && tt <= p.at + p.dur + 0.3);
    if (!cur) { pencil.style.opacity = 0; return; }
    const r = cur.line.getBoundingClientRect();
    const k = Math.max(0, Math.min(1, (tt - cur.at) / cur.dur));
    const base = $('.nb-item', cur.li).getBoundingClientRect();
    pencil.style.opacity = 1;
    pencil.style.transform = `translate(${base.left + base.width * k}px, ${r.top + r.height / 2}px) rotate(28deg) translate(-50%, -96%)`;
  });
  t += 0.6;
  return { end: t, section: s };
}
