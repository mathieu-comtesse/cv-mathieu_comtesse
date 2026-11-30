// BUILD.md — kit de scène : pièces, lignes dites, révélations stop motion, transitions.
// Toutes les animations passent par la timeline maîtresse (film.tl) ou par des beats : elles sont
// donc réversibles par construction.

import { h, say, words, $$ } from '../engine/text.js';
import { endOf, centerOf } from '../engine/dot.js';

const gsap = window.gsap;
export const EASE = 'expo.out';            // ≈ cubic-bezier(0.16, 1, 0.3, 1), courbe des pastilles de la référence
export const STOP = 'steps(5)';            // à-coups « image par image »

export function section(stage, cls, label) {
  const s = h('section', `S ${cls}`);
  s.dataset.scene = label;
  s.setAttribute('aria-hidden', 'true');
  stage.appendChild(s);
  gsap.set(s, { autoAlpha: 0 });
  return s;
}

// Visible entre t0 et t1 (bascule réversible, aucune transition).
export function span(film, el, t0, t1) {
  if (t0 <= 0.001) gsap.set(el, { autoAlpha: 1 });
  else film.tl.set(el, { autoAlpha: 1 }, t0);
  if (t1 != null) film.tl.set(el, { autoAlpha: 0 }, t1);
}

// Mur + sol, avec ombre de contact et grain.
export function room(parent, { wall, floor, horizon = 0.72, cls = '', photo = null }) {
  const r = h('div', `room ${cls}`);
  r.style.setProperty('--wall', wall);
  // couleur de la pièce photographique de la référence, appliquée seulement avec la couche (build-md.css)
  if (photo) { r.style.setProperty('--wall-photo', photo); r.classList.add('has-photo-room'); }
  r.style.setProperty('--floor', floor);
  r.style.setProperty('--hz', horizon);
  r.innerHTML = '<i class="room__wall"></i><i class="room__floor"></i><i class="room__sh"></i>';
  parent.appendChild(r);
  return r;
}

// Lignes dites : un bloc <div class="lines"> contenant un <p> par ligne.
export function lines(parent, arr, cls = 'say') {
  const box = h('div', `lines ${cls}`);
  const ps = arr.map((t) => { const p = say(t, 'ln'); box.appendChild(p); return p; });
  parent.appendChild(box);
  return { box, ps, words: ps.flatMap((p) => $$('.w', p)) };
}

// Révélation mot à mot : chaque mot tombe en place par à-coups (beat réversible).
export function popWords(film, at, wordsEls, { gap = 0.09, y = 0.35, dur = 0.42 } = {}) {
  gsap.set(wordsEls, { autoAlpha: 0, yPercent: y * 100, rotate: () => gsap.utils.random(-4, 4) });
  film.beat(at, () => gsap.timeline().to(wordsEls, { autoAlpha: 1, yPercent: 0, rotate: 0, duration: dur, ease: 'back.out(2.2)', stagger: gap }));
  return at + gap * wordsEls.length + dur;
}

// Apparition simple d'éléments (beat).
export function pop(film, at, els, { from = { autoAlpha: 0, scale: 0.6 }, to = {}, dur = 0.5, ease = 'back.out(1.8)', stagger = 0.08 } = {}) {
  gsap.set(els, from);
  const target = { autoAlpha: 1, scale: 1, x: 0, y: 0, rotate: 0, ...to };
  film.beat(at, () => gsap.timeline().to(els, { ...target, duration: dur, ease, stagger }));
  return at;
}

// Disparition (beat).
export function out(film, at, els, vars = {}) {
  film.beat(at, () => gsap.timeline().to(els, { autoAlpha: 0, y: -20, duration: 0.35, ease: 'power2.in', stagger: 0.03, ...vars }));
  return at;
}

// Le point se pose à la fin d'un élément (ponctuation).
export function dotAt(film, at, el, opts) { film.anchor(at, () => endOf(el, opts)); }
export function dotOn(film, at, el, ox = 0.5, oy = 0.5, extra = {}) { film.anchor(at, () => ({ ...centerOf(el, ox, oy), ...extra })); }

// Iris : la pièce suivante s'ouvre depuis le point (cercle qui grandit), défilement lié et réversible.
export function iris(film, stage, dot, at, dur, color, { z = 40, fromDot = true, photo = null } = {}) {
  const el = h('div', 'iris');
  el.style.setProperty('--c', color);
  if (photo) { el.style.setProperty('--c-photo', photo); el.classList.add('has-photo-room'); }
  el.style.zIndex = z;
  stage.appendChild(el);
  const st = { r: 0 };
  gsap.set(el, { autoAlpha: 0 });
  film.tl.set(el, { autoAlpha: 1 }, at);
  film.tl.fromTo(st, { r: 0 }, { r: 1, duration: dur, ease: 'power2.in', onUpdate: draw }, at);
  film.tl.set(el, { autoAlpha: 0 }, at + dur + 0.02);
  function draw() {
    const x = fromDot ? dot.state.x : innerWidth / 2, y = fromDot ? dot.state.y : innerHeight / 2;
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    el.style.clipPath = `circle(${(st.r * far + dot.state.r * (1 - st.r)).toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
  }
  return at + dur;
}

// Rideau de couleur qui monte (changement chromatique franc).
export function wipe(film, stage, at, dur, color, { z = 40, dir = 'up' } = {}) {
  const el = h('div', 'wipe');
  el.style.setProperty('--c', color);
  el.style.zIndex = z;
  stage.appendChild(el);
  gsap.set(el, { autoAlpha: 0, yPercent: dir === 'up' ? 100 : -100 });
  film.tl.set(el, { autoAlpha: 1 }, at);
  film.tl.to(el, { yPercent: 0, duration: dur, ease: 'power3.inOut' }, at);
  film.tl.set(el, { autoAlpha: 0 }, at + dur + 0.02);
  return at + dur;
}

// Guest : une image d'objet détouré posée sur son ombre.
export function guest(parent, imgEl, cls = '') {
  const g = h('div', `guest ${cls}`);
  g.appendChild(imgEl);
  g.appendChild(h('i', 'guest__sh'));
  parent.appendChild(g);
  return g;
}

// Fenêtre narrative : petite fenêtre de navigateur qui présente un projet et l'ouvre en panneau.
export function windowCard(parent, { title, sub, img, badge, onOpen, cls = '' }) {
  const w = h('button', `win ${cls}`);
  w.type = 'button';
  w.innerHTML = `<span class="win__bar"><i></i><i></i><i></i><b>${title}</b></span>`;
  const body = h('span', 'win__body');
  if (img) body.appendChild(img);
  w.appendChild(body);
  const cap = h('span', 'win__cap');
  cap.appendChild(words(sub || ''));
  if (badge) { const b = h('span', 'win__badge'); b.textContent = badge; cap.appendChild(b); }
  w.appendChild(cap);
  w.setAttribute('aria-label', `Ouvrir le projet ${title}`);
  w.addEventListener('click', () => onOpen && onOpen(w));
  parent.appendChild(w);
  return w;
}

// Lignes d'un SVG exprimées en % de leur boîte : le viewBox suit la taille réelle (traits nets, pleins).
export function fitLines(svg) {
  const fit = () => {
    const r = svg.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const W = r.width, H = r.height;
    svg.setAttribute('viewBox', `0 0 ${W.toFixed(1)} ${H.toFixed(1)}`);
    for (const p of svg.querySelectorAll('[data-pts]')) {
      const n = p.dataset.pts.split(/[ ,]+/).map(Number);
      let d = '';
      for (let i = 0; i < n.length; i += 2) d += `${i ? 'L' : 'M'}${((n[i] * W) / 100).toFixed(1)} ${((n[i + 1] * H) / 100).toFixed(1)}`;
      if (p.dataset.close) d += 'Z';
      p.setAttribute('d', d);
    }
  };
  fit();
  addEventListener('resize', fit);
  return fit;
}

// Les boutons cliquables d'une scène ne sont focalisables que lorsque la scène est à l'écran.
export function focusableWhile(film, els, t0, t1) {
  const list = [].concat(els);
  let state = null;
  const set = (on) => { if (on === state) return; state = on; list.forEach((el) => { el.tabIndex = on ? 0 : -1; el.inert = !on; }); };
  set(false);
  film.onUpdate((t) => set(t >= t0 && t < t1));
}
