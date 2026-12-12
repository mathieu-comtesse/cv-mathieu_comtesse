// BUILD.md — la fin : cinq lignes dans la pièce bleu nuit, la pièce d'ouverture remontée, la
// signature, puis le fichier lui-même (lire, télécharger, contacter).

import { h, words, letters, $, $$ } from '../engine/text.js';
import { section, span, lines, popWords, pop, out, dotAt, dotOn, iris, focusableWhile, EASE } from './kit.js';
import { signalSVG } from './open.js';
import { centerOf } from '../engine/dot.js';

const gsap = window.gsap;

export function buildOutro({ film, stage, dot, loader, chapter, open, meta, t, actions }) {
  const g = loader.group('outro');
  const s = section(stage, 'S-outro', 'outro');
  s.style.zIndex = 27;
  s.style.background = chapter.room;
  t = iris(film, stage, dot, t, 1.3, chapter.room);
  span(film, s, t, null);
  film.label('outro', t, { crumb: chapter.crumb });

  const L = lines(s, [chapter.film.lines[0] + ' ' + chapter.film.lines[1], chapter.film.lines[2], `${chapter.film.lines[3]} *${chapter.film.lines[4]}*`], 'o2-lines say--say');
  for (const [i, p] of L.ps.entries()) {
    const ws = [...p.querySelectorAll('.w')];
    t = popWords(film, t, ws, { gap: 0.08 });
    dotAt(film, t, p);
    film.hold(t, i === 2 ? 2.6 : 1.6);
    t += 0.5;
  }
  out(film, t, L.box); t += 0.4;

  // la pièce d'ouverture revient, plus calme
  const set = h('div', 'o2-set');
  set.innerHTML = '<i class="o2-wall"></i><i class="o2-floor"></i>';
  set.style.setProperty('--wall', open.room);
  set.style.setProperty('--floor', open.floor);
  const frame = h('figure', 'o-frame o2-frame');
  frame.appendChild(loader.img(g, 'portrait', 'o-frame__img', ''));
  frame.appendChild(h('figcaption', 'o-frame__plate', 'M. COMTESSE'));
  const sig = h('div', 'o-signal o2-signal', signalSVG());
  const sign = h('p', 'o2-sign');
  sign.appendChild(words(meta.signature));
  const last = h('p', 'o2-last');
  last.appendChild(words(meta.lastTouched));
  set.append(frame, sig, sign, last);
  s.appendChild(set);
  gsap.set(set, { autoAlpha: 0 });
  film.tl.fromTo(set, { autoAlpha: 0, yPercent: 8 }, { autoAlpha: 1, yPercent: 0, duration: 1.4, ease: 'power2.out' }, t);
  pop(film, t + 0.6, frame, { from: { autoAlpha: 0, y: -300, rotate: 10 }, ease: 'bounce.out', dur: 0.9 });
  t += 1.6;
  t = popWords(film, t, $$('.w', sign), { gap: 0.12 });
  t = popWords(film, t, $$('.w', last), { gap: 0.05 });
  // le point rentre dans la lanterne du signal
  film.anchor(t, () => { const l = $('.signal__lamp', sig).getBoundingClientRect(); return { x: l.left + l.width / 2, y: l.top + l.height / 2, r: Math.max(5, l.width * 0.42) }; });
  film.hold(t, 2);
  t += 0.6;

  // le fichier : l'équivalent de la dernière carte de l'index
  const file = h('div', 'o2-file');
  file.innerHTML = `<p class="o2-file__k">${meta.file}</p>
    <p class="o2-file__t">Le manifeste en texte brut, les projets, le parcours.</p>
    <p class="o2-file__a"></p>`;
  const acts = $('.o2-file__a', file);
  for (const a of actions) {
    const el = h(a.href ? 'a' : 'button', 'pill pill--solid');
    el.textContent = a.text;
    if (a.href) { el.href = a.href; if (a.download) el.setAttribute('download', a.download); if (a.ext) { el.target = '_blank'; el.rel = 'noopener'; } }
    else { el.type = 'button'; el.addEventListener('click', () => a.action(el)); }
    acts.appendChild(el);
  }
  s.appendChild(file);
  film.label('md', t, { crumb: '— m.' });
  pop(film, t, file, { from: { autoAlpha: 0, y: 60 }, ease: EASE, dur: 0.7 });
  focusableWhile(film, [...acts.children], t, Infinity);
  t += 1;
  film.hold(t, 3);
  film.tl.to({}, { duration: 1 }, t);
  return { end: t + 1 };
}
