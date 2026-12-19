// BUILD.md — placement des dispositifs dans les décors d'origine (couche photographique).
// Un dispositif « placeable » déclare son intervalle d'apparition [t0, t1] (temps du film) et des positions
// candidates. Quand la couche est chargée (et à chaque redimensionnement), il prend la position candidate la
// moins encombrée par les images visibles de la couche sur tout l'intervalle (boîtes, rognage compris),
// avec une légère préférence pour sa position d'origine. Sans couche, rien ne bouge.

export const placeables = [];

// el : élément ; t0, t1 : intervalle ; spots(W, H, w, h) : positions candidates [x, y] (coin haut gauche, px)
export function placeable(el, t0, t1, spots, { when = () => true } = {}) {
  placeables.push({ el, t0, t1, spots, when });
}

function boxesOver(photo, t0, t1, W, H) {
  const out = [];
  for (let k = 0; k <= 6; k++) out.push(...photo.boxesAt(t0 + ((t1 - t0) * k) / 6).filter((b) => b.w * b.h < 0.6 * W * H));
  return out;
}

export function placeAll(photo) {
  const W = innerWidth, H = innerHeight;
  for (const p of placeables) {
    const el = p.el;
    if (!el.isConnected) continue;
    if (!p.when(W, H)) { el.classList.remove('is-placed'); Object.assign(el.style, { left: '', top: '', right: '', bottom: '' }); continue; }
    const w = el.offsetWidth, h = el.offsetHeight; // taille de mise en page (sans les transformations animées)
    if (!w || !h) continue;
    const boxes = boxesOver(photo, p.t0, p.t1, W, H);
    let best = null;
    p.spots(W, H, w, h).forEach(([x, y], i) => {
      let ov = 0;
      for (const b of boxes) ov += Math.max(0, Math.min(x + w, b.x + b.w) - Math.max(x, b.x)) * Math.max(0, Math.min(y + h, b.y + b.h) - Math.max(y, b.y));
      const score = ov / (w * h) + i * 0.02; // la première position est celle d'origine
      if (!best || score < best.score) best = { x, y, score, ov: ov / (w * h) };
    });
    if (!best) continue;
    Object.assign(el.style, { left: `${best.x.toFixed(1)}px`, top: `${best.y.toFixed(1)}px`, right: 'auto', bottom: 'auto' });
    el.dataset.overlap = best.ov.toFixed(3);
    el.classList.add('is-placed');
  }
}
