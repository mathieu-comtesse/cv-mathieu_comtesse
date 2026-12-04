// BUILD.md v2 — ouverture du fichier (0,6 à 15,7 s), que la référence dessine en WebGL : recomposée en HTML avec
// les mêmes textures d'origine (publiées par layer.py, sans modification), dans le cadre de référence 1440×900.
// Quatre plans, liés au défilement et réversibles (film.tl) :
//  A (3,2–7,9 s)  quatre personnages derrière la table nappée, dont Mathieu à la tasse ;
//  B (7,9–9,0 s)  cinq mannequins au garde-à-vous sur un sol vert ;
//  C (9,0–12,0 s) les mannequins derrière la table ; les cloches se soulèvent sur les gâteaux ;
//  D (12,0–15,7 s) gros plan : la tour orange, un mannequin qui lève sa cloche ; la caméra avance.
// Les images ne sont chargées qu'une fois la couche connue (useAssets) : une tête non validée n'est jamais demandée.
import { h } from '../engine/text.js';

const gsap = window.gsap;
const H = 900, Wr = 1440;
// [image, centre x, haut y, hauteur] en fractions du cadre ; la largeur suit le rapport de l'image
const A = [['end-z-her', 0.17, 0.36, 0.56], ['hub3-sm-r-builder-0', 0.385, 0.36, 0.56], ['hub3-sm-r-ideas-0', 0.6, 0.36, 0.56], ['hub3-hub2-girl-me', 0.81, 0.34, 0.6]];
const B = [0.12, 0.31, 0.5, 0.69, 0.88].map((x) => ['att', x, 0.28, 0.5]);
const C = [0.1, 0.3, 0.5, 0.7, 0.9].map((x) => ['att', x, 0.24, 0.62]);
const CAKES = [['jelly', 0.3, 0.27], ['cake', 0.5, 0.27], ['tower', 0.7, 0.13], ['egg', 0.9, 0.27]];
const SWAP = [['hold', 1], ['reach', 2], ['high', 3]];
// caméra du portrait (390×844), relevée sur la référence : la scène y est recadrée, pas réduite.
// hf : hauteur du cadre 1440×900 rapportée à l'écran ; fx : point du cadre placé au centre de l'écran ;
// fhz : horizon (haut de la nappe ou du sol) dans le cadre ; hz : horizon à l'écran (= horizon portrait de la pièce)
const PCAM = { a: { hf: 0.7, fx: 0.47, fhz: 0.665, hz: 0.74 }, b: { hf: 0.54, fx: 0.5, fhz: 0.79, hz: 0.75 }, c: { hf: 0.6, fx: 0.33, fhz: 0.6, hz: 0.6 }, d: { hf: 0.5, fx: 0.56, fhz: 0.66, hz: 0.5 } };

export function buildOpening({ film, stage }) {
  const root = h('div', 'v2-gl');
  root.setAttribute('aria-hidden', 'true');
  stage.appendChild(root);
  const pics = [];
  const pic = (asset, x, y, hh, cls = '') => {
    const im = h('img', `v2-gl__img ${cls}`);
    im.alt = ''; im.decoding = 'async'; im.draggable = false; im.dataset.asset = asset;
    Object.assign(im.style, { left: `${(x * 100).toFixed(2)}%`, top: `${(y * 100).toFixed(2)}%`, height: `${(hh * 100).toFixed(2)}%` });
    im._x = x;
    pics.push(im);
    return im;
  };
  const group = (cls) => {
    const g = h('div', `v2-gl__grp ${cls}`); root.appendChild(g); gsap.set(g, { autoAlpha: 0 });
    const c = PCAM[cls.slice(3)]; for (const k in c) g.style.setProperty(`--${k}`, c[k]);
    return g;
  };
  const show = (g, t0, t1) => { film.tl.set(g, { autoAlpha: 1 }, t0); film.tl.set(g, { autoAlpha: 0 }, t1); };

  // A : quatre personnages derrière la table
  const gA = group('is-a');
  const figsA = A.map(([a, x, y, hh]) => gA.appendChild(pic(a, x, y, hh)));
  gA.appendChild(h('i', 'v2-gl__cloth')).style.top = '66.5%';
  show(gA, 3.2, 7.9);
  figsA.forEach((f, i) => film.tl.fromTo(f, { yPercent: 35, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.45, ease: 'back.out(1.6)' }, 3.3 + i * 0.18));

  // B : cinq mannequins au garde-à-vous
  const gB = group('is-b');
  const mB = B.map(([a, x, y, hh]) => gB.appendChild(pic(a, x, y, hh)));
  show(gB, 7.9, 9.0);
  mB.forEach((m, i) => film.tl.fromTo(m, { yPercent: -8, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.3, ease: 'power2.out' }, 7.95 + i * 0.08));

  // C : derrière la table, les cloches se soulèvent
  const gC = group('is-c');
  const mC = C.map(([a, x, y, hh]) => gC.appendChild(pic(a, x, y, hh)));
  const alt = SWAP.map(([a, k]) => { const [, x, y, hh] = C[k]; const im = gC.appendChild(pic(a, x, y - 0.02, hh + 0.02)); gsap.set(im, { autoAlpha: 0 }); return { im, k }; });
  gC.appendChild(h('i', 'v2-gl__cloth')).style.top = '60%';
  // la cloche fermée d'origine porte déjà son assiette : l'assiette et le gâteau n'apparaissent qu'au soulèvement
  const plates = CAKES.map(([a, x, hh]) => {
    const plate = gC.appendChild(pic('plate', x, 0.735, 0.07, 'is-plate'));
    const cake = gC.appendChild(pic(a, x, 0.75 - hh, hh, 'is-cake'));
    const lid = gC.appendChild(pic('closed', x, 0.55, 0.22, 'is-lid'));
    gsap.set([plate, cake], { autoAlpha: 0 });
    return { plate, cake, lid };
  });
  show(gC, 9.0, 12.0);
  // portrait : la caméra suit les cloches de gauche à droite (sans effet en paysage)
  film.tl.fromTo(gC, { '--fx': 0.33 }, { '--fx': 0.7, duration: 2.6, ease: 'none' }, 9.6);
  plates.forEach((p, i) => {
    const t = 10.0 + i * 0.45;
    film.tl.set([p.plate, p.cake], { autoAlpha: 1 }, t);
    film.tl.fromTo(p.cake, { yPercent: 6 }, { yPercent: 0, duration: 0.35, ease: 'back.out(2)' }, t);
    film.tl.to(p.lid, { yPercent: -55, autoAlpha: 0, duration: 0.4, ease: 'power2.in' }, t);
    const sw = alt.find((s) => s.k === i + 1);
    if (sw) { film.tl.set(mC[sw.k], { autoAlpha: 0 }, t); film.tl.set(sw.im, { autoAlpha: 1 }, t); }
  });

  // D : gros plan, la caméra avance
  const gD = group('is-d');
  const cam = gD.appendChild(h('div', 'v2-gl__cam'));
  cam.appendChild(pic('tower', 0.14, 0.18, 0.6));
  cam.appendChild(pic('high', 0.56, 0.05, 0.92));
  cam.appendChild(h('i', 'v2-gl__cloth')).style.top = '66%';
  cam.appendChild(pic('plate', 0.56, 0.7, 0.1, 'is-plate'));
  show(gD, 12.0, 15.7);
  film.tl.fromTo(cam, { scale: 1 }, { scale: 1.22, transformOrigin: '56% 70%', duration: 3.7, ease: 'none' }, 12.0);

  const fit = () => {
    const W = innerWidth, Hh = innerHeight, portrait = W < Hh, sc = Math.min(W / Wr, Hh / H);
    root.classList.toggle('is-portrait', portrait);
    root.style.setProperty('--vh', `${Hh}px`);
    if (portrait) Object.assign(root.style, { left: '0px', top: '0px', width: `${W}px`, height: `${Hh}px` });
    else Object.assign(root.style, { left: `${(W - Wr * sc) / 2}px`, top: `${(Hh - H * sc) / 2}px`, width: `${Wr * sc}px`, height: `${H * sc}px` });
  };
  fit();
  addEventListener('resize', fit);

  // charge les images une fois la couche connue ; centre chaque image sur son x (la largeur suit le rapport)
  // mémoire graphique : les textures sont libérées à plus de 8 s de film de l'ouverture, reprises en y revenant
  let srcs = null, held = true;
  film.onUpdate((t) => {
    if (!srcs) return;
    const near = t < 15.7 + 8;
    if (near === held) return;
    held = near;
    for (const im of pics) { if (!im.isConnected) continue; if (near) im.src = srcs.get(im); else im.removeAttribute('src'); }
  });
  function useAssets(assets) {
    srcs = new Map();
    for (const im of pics) {
      const a = assets[im.dataset.asset];
      if (!a) { im.remove(); continue; }
      srcs.set(im, a.src);
      if (held) im.src = a.src;
      im.style.width = `${((parseFloat(im.style.height) / 100) * H * (a.w / a.h) / Wr * 100).toFixed(2)}%`;
      im.style.marginLeft = `-${(parseFloat(im.style.width) / 2).toFixed(2)}%`;
    }
  }
  return { root, useAssets };
}
