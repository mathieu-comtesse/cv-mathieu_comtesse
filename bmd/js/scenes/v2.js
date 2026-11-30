// BUILD.md v2 — film calé sur la référence photographique.
// Le film a la durée, les étiquettes et les pauses du film d'origine (timelines.gen.js) : la couche
// photographique rejoue donc ses images à leur vitesse d'origine (recalage identité). BUILD.md y pose :
//  - les pièces (mur, sol) quand la référence les peint en CSS (table, papier, nuit, scène du fichier) ;
//  - le texte de Mathieu, créneau par créneau, dans la boîte, le corps et le style du créneau d'origine
//    (cadre de référence 1440×900 inscrit dans l'écran, comme la couche) ; mots révélés par à-coups,
//    retrait réversible ; le point se pose à la fin de chaque ligne ;
//  - la carte finale (lire, télécharger, projets, CV, contact, version classique).
// Aucun dispositif des anciens portfolios : la photographie et le texte racontent seuls.

import { h } from '../engine/text.js';
import { section, lines, popWords, out, dotAt } from './kit.js';
import { TIMELINES } from '../timelines.gen.js';

const gsap = window.gsap;
const REF_W = 1440, REF_H = 900;

export function buildV2({ film, stage, dot, actions }) {
  const T = TIMELINES;
  // pièces (sous la couche photographique)
  const roomEl = h('div', 'v2-room');
  roomEl.innerHTML = '<i class="v2-room__wall"></i><i class="v2-room__floor"></i>';
  stage.appendChild(roomEl);
  const setRoom = (r) => {
    roomEl.style.setProperty('--wall', r.wall);
    roomEl.style.setProperty('--floor', r.floor || r.wall);
    roomEl.style.setProperty('--hz', r.floor ? r.horizon : 1);
    roomEl.classList.toggle('is-paper', !!r.paper);
    const n = parseInt(r.wall.slice(1), 16), lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    frameRef.el && frameRef.el.classList.toggle('is-dark', lum < 0.5);
  };
  const frameRef = { el: null };
  setRoom(T.rooms[0]);
  let lastRoom = -1;
  film.onUpdate((t) => {
    let i = 0;
    for (let k = 0; k < T.rooms.length; k++) if (T.rooms[k].at <= t + 1e-6) i = k;
    if (i !== lastRoom) { lastRoom = i; setRoom(T.rooms[i]); }
  });

  // cadre de référence inscrit dans l'écran (même ajustement que la couche photographique)
  const s = section(stage, 'S-v2', 'v2');
  gsap.set(s, { autoAlpha: 1 });
  const frame = h('div', 'v2-frame');
  s.appendChild(frame);
  frameRef.el = frame; setRoom(T.rooms[0]);
  const fit = () => {
    const W = innerWidth, H = innerHeight, sc = Math.min(W / REF_W, H / REF_H);
    Object.assign(frame.style, { left: `${(W - REF_W * sc) / 2}px`, top: `${(H - REF_H * sc) / 2}px`, width: `${REF_W * sc}px`, height: `${REF_H * sc}px` });
    frame.style.setProperty('--u', `${REF_H * sc}px`);
    frame.classList.toggle('is-narrow', W < H);
  };
  fit();
  addEventListener('resize', fit);

  // étiquettes (fil d'Ariane, index, liens directs) et pauses du film d'origine
  const byName = Object.fromEntries(T.chapters.map((c) => [c.label, c]));
  for (const l of T.labels) if (byName[l.name]) film.label(l.name, l.at, { crumb: byName[l.name].crumb });
  for (const hd of T.holds) film.hold(hd.at, hd.dur);

  // texte : un bloc par créneau
  for (const S of T.sequences) {
    for (const L of S.lines) {
      const arr = [].concat(L.text);
      const raw = arr.map((x) => x.replace(/^[>~+#]/, ''));
      const blk = lines(frame, raw, `v2-line v2-${L.role}${L.multi ? ' is-multi' : ''}`);
      const [x0, y0, x1] = L.box;
      Object.assign(blk.box.style, { left: `${(x0 * 100).toFixed(2)}%`, top: `${(y0 * 100).toFixed(2)}%` });
      blk.box.style.setProperty('--fs', L.fs); blk.box.style.setProperty('--bw', Math.max(x1 - x0, 0.3));
      blk.box.dataset.seq = S.id; blk.box._L = L;
      gsap.set(blk.box, { autoAlpha: 0 });
      film.tl.set(blk.box, { autoAlpha: 1 }, Math.max(0.001, L.t0 - 0.01));
      // lignes du bloc révélées l'une après l'autre
      let t = L.t0;
      // la révélation tient dans le temps du créneau : elle se termine avant le retrait, lui-même fini avant le bloc suivant
      const avail = Math.max(0.5, (L.t1 - L.t0) - 0.55);
      const step = arr.length > 1 ? Math.min(0.9, (avail * 0.75) / arr.length) : 0;
      blk.ps.forEach((pEl, k) => {
        const ws = [...pEl.querySelectorAll('.w')];
        const gap = Math.max(0.015, Math.min(0.06, (Math.min(avail, step || avail) * 0.6) / Math.max(1, ws.length)));
        const e = popWords(film, L.t0 + k * step, ws, { gap, dur: Math.min(0.36, avail * 0.4) });
        if (/^list-(stop|more)/.test(L.role)) film.beat(e + 0.25, () => gsap.timeline().to(pEl, { '--mark': 1, duration: 0.5, ease: 'power2.inOut' }));
        t = Math.max(t, e);
      });
      if (!/^list/.test(L.role)) dotAt(film, Math.min(t, L.t1 - 0.45), blk.ps[blk.ps.length - 1]);
      if (/^list/.test(L.role)) film.tl.set(blk.box, { autoAlpha: 0 }, S.ref[1]);
      else if (L.t1 < T.duration - 0.05) { const to = Math.max(L.t0 + 0.4, L.t1 - 0.42); out(film, to, blk.box); film.tl.set(blk.box, { autoAlpha: 0 }, to + 0.38); }
    }
  }

  // ajustement : un créneau d'une ligne reste sur une ligne et réduit son corps pour tenir dans ~1,5 fois sa
  // largeur d'origine (plancher 45 %) ; un créneau de plusieurs lignes passe à la ligne dans sa boîte
  const blocks = [...frame.querySelectorAll('.v2-line')];
  const fitAll = () => {
    const fw = frame.clientWidth;
    if (!fw) return;
    for (const b of blocks) {
      const L = b._L; if (!L) continue;
      b.style.setProperty('--k', 1);
      if (frame.classList.contains('is-narrow')) { b.style.whiteSpace = ''; continue; }
      b.style.left = `${(L.box[0] * 100).toFixed(2)}%`;
      const multi = !/^list/.test(L.role) && (L.multi || (L.box[3] - L.box[1]) > L.fs * 2.2);
      if (multi) { b.style.whiteSpace = ''; continue; }
      b.style.whiteSpace = 'nowrap';
      const maxW = Math.min(0.94, Math.max(L.box[2] - L.box[0], 0.22) * 1.5) * fw;
      const natural = b.scrollWidth;
      const k = natural > maxW ? Math.max(0.45, maxW / natural) : 1;
      b.style.setProperty('--k', k.toFixed(3));
      // un bloc qui dépasserait à droite se décale vers la gauche
      const over = L.box[0] * fw + natural * k - 0.96 * fw;
      if (over > 0) b.style.left = `${(Math.max(0.02 * fw, L.box[0] * fw - over) / fw * 100).toFixed(2)}%`;
    }
  };
  document.fonts.ready.then(fitAll);
  addEventListener('resize', fitAll);

  // carte finale : le fichier et ses actions
  const end = h('div', 'v2-end');
  end.innerHTML = '<p class="v2-end__file">BUILD.md</p>';
  const ul = h('ul', 'v2-end__acts');
  for (const a of actions) {
    const li = h('li');
    const el = a.href ? h('a') : h('button');
    if (a.href) { el.href = a.href; if (a.download) el.setAttribute('download', a.download); if (a.ext) { el.target = '_blank'; el.rel = 'noopener'; } }
    else { el.type = 'button'; el.addEventListener('click', () => a.action(el)); }
    el.textContent = a.text;
    li.appendChild(el); ul.appendChild(li);
  }
  end.appendChild(ul);
  frame.appendChild(end);
  const tEnd = T.duration + 0.4;
  gsap.set(end, { autoAlpha: 0 });
  film.label('md', tEnd, { crumb: '— m.' });
  film.beat(tEnd, () => gsap.timeline().fromTo(end, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'back.out(1.6)' }));
  film.hold(tEnd + 0.6, 2.5);
  film.tl.set({}, {}, tEnd + 1.2);
  return { section: s, frame, end: tEnd + 1.2, fit };
}
