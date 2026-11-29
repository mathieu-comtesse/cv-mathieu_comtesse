// BUILD.md — couche photographique.
// Rejoue des pistes d'images (positions, tailles, opacités échantillonnées dans le temps) au-dessus
// des pièces, synchronisées chapitre par chapitre : l'instant t du film est ramené à l'instant de la
// piste par interpolation entre les étiquettes de même nom.
//
// Format : { variants: { landscape: V, portrait?: V }, assets: { id: { src, w, h } } }
//   V = { ref_viewport: [w, h], ref_labels: [{ name, at }], tracks: [{ n, z, s: [[t, x, y, w, h, o], …] }] }
//   x, y, w, h en fractions de l'écran de référence. La scène de référence est inscrite dans l'écran
//   courant sans déformation (mise à l'échelle uniforme, centrée) : les proportions sont conservées.

export function createPhotoLayer(film, stage, data, { step = 0.16, ahead = 4 } = {}) {
  const root = document.createElement('div');
  root.className = 'photolayer';
  root.setAttribute('aria-hidden', 'true');
  stage.appendChild(root);
  const html = document.documentElement;
  html.classList.add('has-photolayer');
  if (data.protagonist) html.classList.add('has-protagonist');
  const variants = data.variants || { landscape: data };
  // pistes compactées en tableaux typés (6 valeurs par échantillon) : la mémoire JS reste sous le budget
  for (const V of Object.values(variants)) {
    V.tracks = V.tracks.map((tr) => {
      const n = tr.s.length, f = new Float32Array(n * 6), t = new Float32Array(n);
      tr.s.forEach((x, i) => { f.set(x, i * 6); t[i] = x[0]; });
      return { n: tr.n, z: tr.z, f, t, count: n };
    });
  }
  const prepared = {};
  function prep(key) {
    if (prepared[key]) return prepared[key];
    const V = variants[key];
    const byName = Object.fromEntries(V.ref_labels.map((l) => [l.name, l.at]));
    const tracks = V.tracks.map((tr) => ({ ...tr, el: null, key })).sort((a, b) => a.t[0] - b.t[0]);
    return (prepared[key] = { V, byName, tracks, next: 0 });
  }
  const pick = () => (innerWidth < innerHeight && variants.portrait ? 'portrait' : 'landscape');
  let cur = prep(pick());

  function refTime(t, P) {
    const labs = film.labels.filter((l) => l.name in P.byName);
    if (!labs.length) return t;
    let i = 0;
    for (let k = 0; k < labs.length; k++) if (labs[k].at <= t) i = k;
    const a = labs[i], b = labs[i + 1];
    const ra = P.byName[a.name];
    if (!b) return ra + (t - a.at);
    return ra + ((t - a.at) / Math.max(1e-6, b.at - a.at)) * (P.byName[b.name] - ra);
  }
  function sample(tr, tr0) {
    const arr = tr.t;
    const n = arr.length;
    if (tr0 < arr[0] - step || tr0 > arr[n - 1] + step) return null;
    let lo = 0, hi = n - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (arr[m] < tr0) lo = m + 1; else hi = m; }
    let best = lo;
    if (lo > 0 && Math.abs(arr[lo - 1] - tr0) < Math.abs(arr[lo] - tr0)) best = lo - 1;
    if (Math.abs(arr[best] - tr0) > step * 1.25) return null;
    const k2 = arr[best] <= tr0 ? best + 1 : best - 1;
    const s1 = tr.f.subarray(best * 6, best * 6 + 6);
    if (k2 >= 0 && k2 < n && Math.abs(arr[k2] - arr[best]) <= step * 1.6) {
      const s2 = tr.f.subarray(k2 * 6, k2 * 6 + 6);
      const u = Math.max(0, Math.min(1, (tr0 - s1[0]) / (s2[0] - s1[0] || 1)));
      return Array.from(s1, (v, i) => (i ? v + (s2[i] - v) * u : v));
    }
    return s1;
  }
  function make(tr) {
    const a = data.assets[tr.n];
    if (!a) return null;
    const img = document.createElement('img');
    img.src = a.src; img.alt = ''; img.decoding = 'async'; img.draggable = false;
    img.className = 'photolayer__img';
    img.dataset.asset = tr.n;
    img.style.zIndex = tr.z;
    img.style.visibility = 'hidden';
    root.appendChild(img);
    return (tr.el = img);
  }
  function update(t) {
    const key = pick();
    if (cur.V !== variants[key]) {
      for (const tr of cur.tracks) if (tr.el) tr.el.style.visibility = 'hidden';
      cur = prep(key);
    }
    const P = cur;
    const tr0 = refTime(t, P);
    const [rw, rh] = P.V.ref_viewport;
    const W = innerWidth, H = innerHeight;
    const sc = Math.min(W / rw, H / rh);
    const ox = (W - rw * sc) / 2, oy = (H - rh * sc) / 2;
    // préchargement : les images qui apparaîtront dans les prochaines secondes
    while (P.next < P.tracks.length && P.tracks[P.next].t[0] <= tr0 + ahead) { const tr = P.tracks[P.next++]; if (!tr.el) make(tr); }
    for (const tr of P.tracks) {
      if (tr.t[0] > tr0 + step * 2) continue;
      const s = sample(tr, tr0);
      if (!s) { if (tr.el && tr.el.style.visibility !== 'hidden') tr.el.style.visibility = 'hidden'; continue; }
      const el = tr.el || make(tr);
      if (!el) continue;
      const [, x, y, w, h, o] = s;
      const st = el.style;
      st.visibility = 'visible';
      st.transform = `translate3d(${(ox + x * rw * sc).toFixed(1)}px, ${(oy + y * rh * sc).toFixed(1)}px, 0)`;
      st.width = (w * rw * sc).toFixed(1) + 'px';
      st.height = (h * rh * sc).toFixed(1) + 'px';
      st.opacity = o;
    }
    // retour en arrière : les pistes futures redeviennent invisibles
    for (let k = P.tracks.length - 1; k >= 0; k--) { const tr = P.tracks[k]; if (tr.t[0] <= tr0 + step * 2) break; if (tr.el && tr.el.style.visibility !== 'hidden') tr.el.style.visibility = 'hidden'; }
  }
  film.onUpdate(update);
  return { root, get tracks() { return cur.tracks.length; }, variant: () => pick(), refTime: (t) => refTime(t, cur) };
}
