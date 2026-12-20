// BUILD.md — T · la table.
// Une longue table nappée de blanc dans une pièce moutarde. Chaque chapitre a son invité posé sur la
// nappe : la machine du projet qui l'illustre. La caméra longe la table d'un invité à l'autre ;
// chaque arrêt annonce le chapitre, puis le point ouvre sa pièce en iris.

import { h, words, letters } from '../engine/text.js';
import { section, span, popWords, pop, out, dotAt, guest, EASE } from './kit.js';
import { centerOf } from '../engine/dot.js';
import { asset } from '../assets.js';

const gsap = window.gsap;

export function buildTable({ film, stage, loader, chapter, chapters }) {
  const g = loader.group('table', { sticky: true });
  const s = section(stage, 'S-table', 'job');
  s.style.zIndex = 10;
  s.style.setProperty('--wall', chapter.room);
  const world = h('div', 'tb-world');
  world.style.setProperty('--n', chapters.length + 1);
  s.appendChild(world);
  world.innerHTML = '<i class="tb-wall"></i><i class="tb-cloth"></i><i class="tb-edge"></i>';

  // place 0 : l'hôte (le portrait sur son chevalet) et une tasse
  const host = h('div', 'tb-host');
  const frame = h('figure', 'tb-frame');
  frame.appendChild(loader.img(g, 'portrait', 'tb-frame__img', ''));
  host.appendChild(frame);
  host.insertAdjacentHTML('beforeend', `<svg class="tb-easel" viewBox="0 0 200 300" aria-hidden="true"><path d="M60 20 L20 290 M140 20 L180 290 M100 30 L100 280" stroke="#6b4a2b" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M30 200 H170" stroke="#5a3d22" stroke-width="9" stroke-linecap="round"/></svg>`);
  const cup = h('div', 'tb-cup', `<svg viewBox="0 0 120 110" aria-hidden="true"><ellipse cx="55" cy="100" rx="52" ry="8" fill="rgba(60,40,10,.22)"/><path d="M14 30 h82 l-8 62 a10 10 0 0 1 -10 8 h-46 a10 10 0 0 1 -10 -8z" fill="#f7f3ec" stroke="#d9d0c0" stroke-width="2"/><path d="M96 44 q22 2 18 22 q-4 18 -24 16" fill="none" stroke="#f7f3ec" stroke-width="9"/><ellipse cx="55" cy="30" rx="41" ry="7" fill="#5a3418"/><path class="steam" d="M40 18 q-8 -10 0 -18 M58 16 q-8 -10 0 -18 M76 18 q-8 -10 0 -18" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="3" stroke-linecap="round"/></svg>`);
  host.appendChild(cup);
  const st0 = h('div', 'tb-station tb-station--0');
  st0.style.setProperty('--i', 0);
  st0.appendChild(host);
  world.appendChild(st0);

  const stations = [st0];
  chapters.forEach((c, k) => {
    const st = h('div', 'tb-station');
    st.style.setProperty('--i', k + 1);
    const id = c.guest === 'talas' ? 'shot-talas' : 'fig-' + c.guest;
    const gu = guest(st, loader.img(g, id, 'tb-guest__img' + (c.guest === 'talas' ? ' is-shot' : ''), ''), 'tb-guest');
    const card = h('div', 'tb-card');
    card.innerHTML = `<b>${c.num}</b><i class="tb-card__dot"></i>`;
    st.appendChild(card);
    st._guest = gu; st._card = card;
    world.appendChild(st);
    stations.push(st);
  });

  // titre de la table : « ## le vrai travail (de terrain) »
  const head = h('p', 'tb-head say--head');
  head.innerHTML = '<b class="md">##</b> ';
  const F = chapter.film;
  head.appendChild(words(`${F.head[0]} ${F.head[1]}`));
  const aside = h('span', 'tb-aside');
  const asideIn = h('span', 'tb-aside__in', ` ${F.aside}`);
  aside.appendChild(asideIn);
  head.appendChild(aside);
  head.appendChild(document.createTextNode(' '));
  head.appendChild(words(F.head[2]));
  s.appendChild(head);

  const api = { section: s, world, stations, head, panAt: 0 };
  // déplacement de la caméra : la station i au centre
  const n = chapters.length + 1;
  api.pan = (i, at, dur) => { film.tl.to(world, { xPercent: -(i / n) * 100, duration: dur, ease: 'power2.inOut' }, at); };

  api.intro = (t) => {
    span(film, s, t - 1.6, null);
    film.label('job', t + 0.2, { crumb: chapter.crumb });
    gsap.set(world, { xPercent: 0 });
    pop(film, t - 0.4, [frame, cup], { from: { autoAlpha: 0, y: -60, rotate: -6 }, ease: 'bounce.out', dur: 0.8 });
    const ws = [...head.querySelectorAll('.w, .md')];
    t = popWords(film, t + 0.2, ws, { gap: 0.1 });
    // la parenthèse se glisse entre deux mots
    gsap.set(aside, { width: 0 });
    film.beat(t + 0.2, () => gsap.timeline().to(aside, { width: () => asideIn.offsetWidth, duration: 0.7, ease: EASE }).from(asideIn, { autoAlpha: 0, duration: 0.3 }, 0.2));
    dotAt(film, t + 0.9, head);
    film.hold(t + 1, 2.4);
    t += 1.4;
    out(film, t, head);
    return t + 0.3;
  };

  // arrêt devant l'invité du chapitre k (1..10) : titre du chapitre, saut de l'invité
  api.stop = (k, c, t) => {
    const st = stations[k];
    api.pan(k, t, 1.8);
    t += 1.5;
    film.label(c.label, t, { crumb: c.crumb });
    st._t0 = t;
    const ch = h('p', 'tb-chap say--head');
    ch.innerHTML = `<b class="md">###</b> <span class="tb-chap__n">${c.num}.</span> `;
    ch.appendChild(words(c.title));
    s.appendChild(ch);
    const ws = [...ch.querySelectorAll('.md, .tb-chap__n, .w')];
    film.tl.set(ch, { autoAlpha: 1 }, t - 0.01);
    t = popWords(film, t, ws, { gap: 0.07 });
    film.beat(t - 0.3, () => gsap.timeline().to(st._guest, { y: -40, duration: 0.22, ease: 'power2.out' }).to(st._guest, { y: 0, duration: 0.5, ease: 'bounce.out' }));
    film.anchor(t, () => ({ ...centerOf(st._card.querySelector('.tb-card__dot')), r: dot0R() }));
    film.hold(t, 1.8);
    st._at = t;
    t += 0.5;
    film.tl.set(ch, { autoAlpha: 0 }, t + 1.6);
    return { t, ch };
  };

  // Avec la couche photographique, l'invité d'origine occupe la station : la machine du projet est posée
  // sur la nappe, comme les objets d'origine sur leurs assiettes, dans l'espace libre le moins encombré
  // à l'instant de l'arrêt (boîtes des images visibles). Elle reste derrière les images (plan de la table).
  api.placeGuests = (photo) => {
    const W = innerWidth, H = innerHeight, portrait = W < H;
    const yb = H * (portrait ? 0.79 : 0.765);
    for (const st of stations.slice(1)) {
      if (st._at == null || !st._guest) continue;
      // union des boîtes sur toute la durée de l'arrêt (la caméra de la référence bouge pendant l'arrêt)
      const t0 = st._t0 ?? st._at, t1 = st._at + 2;
      const boxes = [];
      for (let k = 0; k <= 6; k++) boxes.push(...photo.boxesAt(t0 + ((t1 - t0) * k) / 6).filter((b) => b.w * b.h < 0.6 * W * H));
      let best = null;
      for (let wm = Math.min(portrait ? 0.42 * W : 0.19 * W, 320); wm >= Math.min(0.1 * W, 140); wm *= 0.85) {
        const hm = wm * 600 / 840;
        for (let cx = wm / 2 + 0.03 * W; cx <= W - wm / 2 - 0.03 * W; cx += 0.01 * W) {
          const x0 = cx - wm / 2, y0 = yb - hm;
          let ov = 0;
          for (const b of boxes) ov += Math.max(0, Math.min(x0 + wm, b.x + b.w) - Math.max(x0, b.x)) * Math.max(0, Math.min(yb, b.y + b.h) - Math.max(y0, b.y));
          const score = ov / (wm * hm) + Math.abs(cx - 0.72 * W) / W * 0.05;
          if (!best || score < best.score) best = { score, cx, wm, ov: ov / (wm * hm) };
        }
        if (best && best.ov < 0.12) break;
      }
      if (!best) continue;
      Object.assign(st._guest.style, { left: `${best.cx.toFixed(1)}px`, bottom: `${(H - yb).toFixed(1)}px`, width: `${best.wm.toFixed(1)}px` });
      st._guest.dataset.overlap = best.ov.toFixed(3);
      st._guest.classList.add('is-placed');
    }
  };
  return api;
}

const dot0R = () => Math.max(5, Math.min(9.5, Math.min(innerWidth, innerHeight) * 0.0085));
