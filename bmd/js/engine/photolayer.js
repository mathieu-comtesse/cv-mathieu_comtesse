// BUILD.md — couche photographique.
// Rejoue des pistes d'images (positions, tailles, opacités échantillonnées dans le temps) au-dessus
// des pièces, synchronisées chapitre par chapitre : l'instant t du film est ramené à l'instant de la
// piste par interpolation entre les étiquettes de même nom. Les données (ressources autorisées et
// compositions) ne sont chargées que si bmd/js/assets.human.js les déclare ; sinon rien ne se passe.
//
// Format de la couche :
//   { ref_viewport: [w, h], ref_labels: [{ name, at }], ref_duration,
//     assets: { id: { src, w, h } },
//     tracks: [{ n: id, z, s: [[t, x, y, w, h, o], ...] }] }  (x, y, w, h en fractions de l'écran)

export function createPhotoLayer(film, stage, data, { step = 0.16 } = {}) {
  const root = document.createElement('div');
  root.className = 'photolayer';
  root.setAttribute('aria-hidden', 'true');
  stage.appendChild(root);
  document.documentElement.classList.add('has-photolayer');
  const refLab = data.ref_labels;
  const byName = Object.fromEntries(refLab.map((l) => [l.name, l.at]));
  const tracks = data.tracks.map((tr) => ({ ...tr, t: tr.s.map((s) => s[0]), el: null }));
  tracks.sort((a, b) => a.z - b.z);

  // instant du film → instant de la piste (interpolation par chapitre)
  function refTime(t) {
    const labs = film.labels.filter((l) => l.name in byName);
    let i = 0;
    for (let k = 0; k < labs.length; k++) if (labs[k].at <= t) i = k;
    const a = labs[i], b = labs[i + 1];
    const ra = byName[a.name];
    if (!b) return ra + (t - a.at);
    const rb = byName[b.name];
    return ra + ((t - a.at) / Math.max(1e-6, b.at - a.at)) * (rb - ra);
  }
  function find(tr, tr0) {
    const arr = tr.t;
    let lo = 0, hi = arr.length - 1;
    if (tr0 < arr[0] - step || tr0 > arr[hi] + step) return null;
    while (lo < hi) { const m = (lo + hi) >> 1; if (arr[m] < tr0) lo = m + 1; else hi = m; }
    const j = lo;
    const cand = [j - 1, j].filter((k) => k >= 0 && k < arr.length);
    let best = null, bd = Infinity;
    for (const k of cand) { const d = Math.abs(arr[k] - tr0); if (d < bd) { bd = d; best = k; } }
    if (bd > step * 1.25) return null;
    // interpolation douce entre deux échantillons voisins rapprochés
    const k2 = arr[best] <= tr0 ? best + 1 : best - 1;
    if (k2 >= 0 && k2 < arr.length && Math.abs(arr[k2] - arr[best]) <= step * 1.6) {
      const s1 = tr.s[best], s2 = tr.s[k2];
      const u = Math.max(0, Math.min(1, (tr0 - s1[0]) / (s2[0] - s1[0] || 1)));
      return s1.map((v, i) => (i ? v + (s2[i] - v) * u : v));
    }
    return tr.s[best];
  }
  const vw = () => innerWidth, vh = () => innerHeight;
  film.onUpdate((t) => {
    const tr0 = refTime(t);
    const W = vw(), H = vh();
    for (const tr of tracks) {
      const s = find(tr, tr0);
      if (!s) { if (tr.el && tr.el.style.visibility !== 'hidden') tr.el.style.visibility = 'hidden'; continue; }
      if (!tr.el) {
        const a = data.assets[tr.n];
        if (!a) continue;
        const img = document.createElement('img');
        img.src = a.src; img.alt = ''; img.decoding = 'async'; img.draggable = false;
        img.className = 'photolayer__img';
        img.dataset.asset = tr.n;
        img.style.zIndex = tr.z;
        root.appendChild(img);
        tr.el = img;
      }
      const [, x, y, w, h, o] = s;
      const st = tr.el.style;
      st.visibility = 'visible';
      st.transform = `translate3d(${(x * W).toFixed(1)}px, ${(y * H).toFixed(1)}px, 0)`;
      st.width = (w * W).toFixed(1) + 'px';
      st.height = (h * H).toFixed(1) + 'px';
      st.opacity = o;
    }
  });
  return { root, tracks: tracks.length, refTime };
}
