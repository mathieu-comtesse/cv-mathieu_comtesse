// BUILD.md — O · l'ouverture, puis « ce que ce fichier est ».
// La pièce d'ouverture : mur cobalt, sol clair, BUILD.md au mur, le portrait encadré, une machine
// sur son socle, un signal ferroviaire dont la lanterne fournit le point. Au défilement, le décor
// est démonté (le mur monte, le sol descend) et la pièce orange apparaît derrière.

import { h, words, letters, $ } from '../engine/text.js';
import { section, span, room, lines, popWords, pop, out, dotAt, dotOn, iris, guest, EASE } from './kit.js';
import { endOf, centerOf } from '../engine/dot.js';

const gsap = window.gsap;

export function gearPath(r, teeth = 10, depth = 0.18) {
  const pts = [];
  const n = teeth * 4;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const q = i % 4;
    const rr = q === 1 || q === 2 ? r : r * (1 - depth);
    pts.push(`${(Math.cos(a) * rr).toFixed(2)},${(Math.sin(a) * rr).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z M${(r * 0.32).toFixed(2)},0 A${(r * 0.32).toFixed(2)},${(r * 0.32).toFixed(2)} 0 1 0 ${(-r * 0.32).toFixed(2)},0 A${(r * 0.32).toFixed(2)},${(r * 0.32).toFixed(2)} 0 1 0 ${(r * 0.32).toFixed(2)},0Z`;
}

export function signalSVG() {
  return `<svg class="signal" viewBox="0 0 120 520" aria-hidden="true">
    <rect x="54" y="150" width="12" height="350" rx="3" fill="#2a2a2e"/>
    <rect x="30" y="492" width="60" height="18" rx="4" fill="#2a2a2e"/>
    <rect x="18" y="20" width="84" height="150" rx="40" fill="#1b1b1f"/>
    <rect x="26" y="28" width="68" height="134" rx="34" fill="#26262b"/>
    <circle cx="60" cy="62" r="20" fill="#3a3a40"/>
    <circle class="signal__lamp" cx="60" cy="122" r="20" fill="var(--accent)"/>
    <path d="M30 40 h60" stroke="#111" stroke-width="6" stroke-linecap="round"/>
  </svg>`;
}

export function buildOpen({ film, stage, dot, loader, chapter, next }) {
  const g = loader.group('open');
  const s = section(stage, 'S-open', 'open');
  s.style.zIndex = 30;
  const set = h('div', 'o-set');
  s.appendChild(set);
  const wall = h('div', 'o-wall'); wall.style.background = chapter.room;
  const floor = h('div', 'o-floor'); floor.style.background = chapter.floor;
  set.append(wall, floor);

  const title = h('h2', 'o-title');
  const human = h('span', 'o-title__b'); human.appendChild(letters('BUILD'));
  const slot = h('span', 'o-title__slot');
  const md = h('span', 'o-title__md'); md.textContent = 'md';
  title.append(human, slot, md);
  wall.appendChild(title);

  const frame = h('figure', 'o-frame');
  frame.appendChild(loader.img(g, 'portrait', 'o-frame__img', 'Portrait de Mathieu Comtesse'));
  frame.appendChild(h('figcaption', 'o-frame__plate', 'M. COMTESSE'));
  wall.appendChild(frame);

  const plinth = h('div', 'o-plinth');
  guest(plinth, loader.img(g, 'fig-musicbox', 'o-plinth__fig'));
  plinth.appendChild(h('i', 'o-plinth__base'));
  floor.appendChild(plinth);

  const sig = h('div', 'o-signal', signalSVG());
  floor.appendChild(sig);

  const quote = h('div', 'o-quote');
  for (const q of chapter.quote) { const p = h('p'); p.innerHTML = '<b class="md">&gt;</b> '; p.appendChild(words(q)); quote.appendChild(p); }
  floor.appendChild(quote);
  const metaL = h('p', 'o-meta o-meta--l', chapter.authorCaps);
  const metaR = h('p', 'o-meta o-meta--r', chapter.date);
  floor.append(metaL, metaR);
  const hint = h('p', 'o-hint', '<span>défiler</span><i></i>');
  s.appendChild(hint);

  // --- le film -----------------------------------------------------------
  span(film, s, 0, 3.2);
  film.label('open', 0, { crumb: null });
  // le point dort dans la lanterne, puis saute dans BUILD·md
  const lamp = () => { const l = $('.signal__lamp', sig); const r = l.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: Math.max(5, r.width * 0.42) }; };
  film.anchor(0, () => { const sl = slot.getBoundingClientRect(); return film.time < 0.02 && !bootDone ? lamp() : { x: sl.left + sl.width / 2, y: sl.bottom - sl.height * 0.18 }; });
  // démontage du décor
  film.tl.to(wall, { yPercent: -112, duration: 2.6, ease: 'power2.in' }, 0.35);
  film.tl.to(floor, { yPercent: 115, duration: 2.6, ease: 'power2.in' }, 0.35);
  film.tl.to(title, { scale: 1.18, transformOrigin: '0% 0%', duration: 2.6, ease: 'power1.in' }, 0.35);
  film.tl.to(frame, { rotate: -9, y: -40, duration: 2.2, ease: 'power1.in' }, 0.5);
  film.tl.to(hint, { autoAlpha: 0, duration: 0.3 }, 0.05);

  // ouverture « image par image » au chargement
  let bootDone = false;
  const boot = gsap.timeline({ paused: true, onComplete: () => { bootDone = true; } })
    .from(wall, { yPercent: -100, duration: 0.7, ease: 'steps(6)' }, 0)
    .from(floor, { yPercent: 100, duration: 0.6, ease: 'steps(5)' }, 0.1)
    .from(human.children, { yPercent: -140, autoAlpha: 0, duration: 0.5, ease: 'back.out(2)', stagger: 0.07 }, 0.45)
    .from(md, { autoAlpha: 0, x: 30, duration: 0.5, ease: EASE }, 0.85)
    .from(frame, { y: -400, rotate: 14, duration: 0.9, ease: 'bounce.out' }, 0.5)
    .from(plinth, { y: 120, autoAlpha: 0, duration: 0.6, ease: 'steps(4)' }, 0.75)
    .from(sig, { yPercent: 100, duration: 0.7, ease: 'steps(6)' }, 0.6)
    .from(quote.children, { autoAlpha: 0, x: -16, duration: 0.4, stagger: 0.18, ease: EASE }, 1.1)
    .from([metaL, metaR], { autoAlpha: 0, duration: 0.4 }, 1.4)
    .from(hint, { autoAlpha: 0, y: 10, duration: 0.5 }, 1.8)
    .add(() => { bootDone = true; }, 1.2);
  return { end: 0.6, boot, bootSkip: () => { boot.progress(1); bootDone = true; } };
}

export function buildFile({ film, stage, dot, loader, chapter, t: t0, nextRoom }) {
  const g = loader.group('file');
  const s = section(stage, 'S-file', 'file');
  s.style.zIndex = 20;
  const cam = h('div', 'f-cam');
  s.appendChild(cam);
  room(cam, { wall: chapter.room, floor: chapter.floor, horizon: 0.74, cls: 'f-room' });
  const ground = h('div', 'f-ground');
  ground.innerHTML = `<svg class="f-gears" viewBox="-200 -120 400 240" aria-hidden="true">
     <path class="gA" d="${gearPath(70, 12)}"/><path class="gB" transform="translate(112 -38)" d="${gearPath(44, 8)}"/><path class="gC" transform="translate(-104 30)" d="${gearPath(52, 9)}"/></svg>`;
  cam.appendChild(ground);
  const dash = guest(cam, loader.img(g, 'fig-powerbi', 'f-dash__img'), 'f-dash');
  const engine = guest(ground, loader.img(g, 'fig-moteur44', 'f-engine__img'), 'f-engine');

  const F = chapter.film;
  const intro = lines(s, [chapter.read[0]], 'f-intro say--head');
  const surf = lines(cam, [F.surface.join(' ')], 'f-surface say--word');
  const under = lines(ground, [`${F.under} *${F.underEnd}*`], 'f-under say--cap');
  const halves = F.halves.map((arr, i) => lines(s, [arr.join(' ')], `f-half f-half--${i} say--word`));
  const notArg = lines(s, [F.notArg], 'f-arg say--say');
  const thisL = lines(s, [F.this], 'f-this say--say');
  const colon = h('i', 'f-colon');
  s.appendChild(colon);

  let t = t0;
  span(film, s, Math.max(0.6, t - 2.6), null);
  film.label('file', 0.6, { crumb: chapter.crumb });

  // 1. le rappel
  t = popWords(film, t, intro.words, { gap: 0.05 });
  dotAt(film, t, intro.ps[0]);
  film.hold(t, 2.4);
  t += 0.6; out(film, t, intro.box); t += 0.4;

  // 2. la surface
  pop(film, t, dash, { from: { autoAlpha: 0, y: 60 } });
  t = popWords(film, t + 0.2, surf.words, { gap: 0.12 });
  dotAt(film, t, surf.ps[0]);
  film.hold(t, 2.2);
  t += 0.4;

  // 3. on descend sous la surface (la caméra bascule)
  film.tl.to(cam, { yPercent: -50, duration: 3.2, ease: 'power2.inOut' }, t);
  film.tl.fromTo('.f-gears .gA', { rotate: 0 }, { rotate: 220, svgOrigin: '0 0', duration: 9, ease: 'none' }, t);
  film.tl.fromTo('.f-gears .gB', { rotate: 0 }, { rotate: -330, svgOrigin: '112 -38', duration: 9, ease: 'none' }, t);
  film.tl.fromTo('.f-gears .gC', { rotate: 0 }, { rotate: -300, svgOrigin: '-104 30', duration: 9, ease: 'none' }, t);
  out(film, t + 0.2, surf.box);
  t += 2.6;
  pop(film, t, engine, { from: { autoAlpha: 0, scale: 0.7, y: 30 } });
  t = popWords(film, t + 0.3, under.words, { gap: 0.045 });
  dotAt(film, t, under.ps[0]);
  film.hold(t, 3.2);
  t += 0.5; out(film, t, [under.box, engine]);
  t += 0.6;

  // 4. moitié / moitié / entièrement — le point frappe chaque fragment puis le ponctue
  for (const [i, hf] of halves.entries()) {
    t = popWords(film, t, hf.words, { gap: 0.14, dur: 0.38 });
    hf.words.forEach((w, k) => film.anchor(t - (hf.words.length - k) * 0.14, () => ({ ...centerOf(w, 0.5, 0.05), r: dot.R * 0.9 })));
    dotAt(film, t, hf.ps[0]);
    film.hold(t, 1.3);
    t += 0.5;
    if (i < halves.length - 1) { out(film, t, hf.box); t += 0.35; }
  }
  film.hold(t, 1.2);
  t += 0.3; out(film, t, halves.map((x) => x.box)); t += 0.4;

  // 5. je ne choisis pas · je travaille là où ils se croisent :
  t = popWords(film, t, notArg.words, { gap: 0.08 });
  dotAt(film, t, notArg.ps[0]);
  film.hold(t, 1.4);
  t += 0.4; out(film, t, notArg.box); t += 0.4;
  t = popWords(film, t, thisL.words, { gap: 0.08 });
  // les deux points du deux-points : le point se pose en haut, son double apparaît dessous
  film.anchor(t, () => { const p = endOf(thisL.ps[0], { dx: 0.22, dy: -0.52 }); return p; });
  film.tl.set(colon, { autoAlpha: 0 }, 0);
  film.beat(t + 0.35, () => gsap.timeline().fromTo(colon, { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'back.out(3)' }));
  film.onUpdate(() => { if (film.time < t - 1 || film.time > t + 4) return; const p = endOf(thisL.ps[0], { dx: 0.22, dy: -0.12 }); if (p) colon.style.transform = `translate(${p.x - dot.R}px, ${p.y - dot.R}px)`; colon.style.width = colon.style.height = dot.R * 2 + 'px'; });
  film.hold(t + 0.4, 1.6);
  t += 0.8;
  // vers la table
  t = iris(film, stage, dot, t, 1.6, nextRoom);
  film.tl.set(s, { autoAlpha: 0 }, t);
  return { end: t };
}
