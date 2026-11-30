// BUILD.md — couche photographique.
// Rejoue des pistes d'images (positions, tailles, opacités échantillonnées dans le temps) au-dessus
// des pièces, synchronisées chapitre par chapitre : l'instant t du film est ramené à l'instant de la
// piste par interpolation entre les étiquettes de même nom.
//
// Format : { variants: { landscape: V, portrait?: V }, assets: { id: { src, w, h } } }
//   V = { ref_viewport: [w, h], ref_labels: [{ name, at }], tracks: [{ n, a?, z, s: [[t, x, y, w, h, o(, x0, y0, x1, y1)], …] }] }
//   n identifie la piste ; a (facultatif) est l'image quand plusieurs copies d'une même image sont à l'écran.
//   x, y, w, h en fractions de l'écran de référence ; o = 0 quand le décor de la référence cachait l'image ;
//   x0…y1 (facultatif) : partie visible de l'image (rognage relevé sur la référence), en fractions de l'image. La scène de référence est inscrite dans l'écran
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
  // pistes compactées en tableaux typés (K valeurs par échantillon, rognage par défaut : image entière) :
  // la mémoire JS reste sous le budget
  const K = 10, FULL = [0, 0, 1, 1];
  for (const V of Object.values(variants)) {
    V.tracks = V.tracks.map((tr) => {
      const n = tr.s.length, f = new Float32Array(n * K), t = new Float32Array(n);
      tr.s.forEach((x, i) => { f.set(x, i * K); if (x.length < K) f.set(FULL, i * K + 6); t[i] = x[0]; });
      // intervalles où l'image est réellement visible (o > 0) : la fenêtre de chargement s'y limite,
      // une image cachée par le décor d'origine n'occupe pas la mémoire graphique
      const vis = []; let a = null, b = null;
      tr.s.forEach((x) => { if (x[5] > 0) { if (a === null || x[0] - b > 1) { if (a !== null) vis.push(a, b); a = x[0]; } b = x[0]; } });
      if (a !== null) vis.push(a, b);
      return { n: tr.n, a: tr.a || tr.n, z: tr.z, f, t, count: n, vis: Float32Array.from(vis) };
    });
  }
  const prepared = {};
  function prep(key) {
    if (prepared[key]) return prepared[key];
    const V = variants[key];
    const byName = Object.fromEntries(V.ref_labels.map((l) => [l.name, l.at]));
    const tracks = V.tracks.map((tr) => ({ ...tr, el: null, key })).sort((a, b) => a.t[0] - b.t[0]);
    return (prepared[key] = { V, byName, tracks });
  }
  const pick = () => (innerWidth < innerHeight && variants.portrait ? 'portrait' : 'landscape');
  let cur = prep(pick());

  function refTime(t, P) {
    const labs = (P.labs ||= [...film.labels, ...(film.marks || [])].filter((l) => l.name in P.byName).sort((a, b) => a.at - b.at));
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
    const s1 = tr.f.subarray(best * K, best * K + K);
    if (k2 >= 0 && k2 < n && Math.abs(arr[k2] - arr[best]) <= step * 1.6) {
      const s2 = tr.f.subarray(k2 * K, k2 * K + K);
      const u = Math.max(0, Math.min(1, (tr0 - s1[0]) / (s2[0] - s1[0] || 1)));
      return Array.from(s1, (v, i) => (i ? v + (s2[i] - v) * u : v));
    }
    return s1;
  }
  function make(tr) {
    const a = data.assets[tr.a];
    if (!a) return null;
    const img = document.createElement('img');
    img.src = a.src; img.alt = ''; img.decoding = 'async'; img.draggable = false;
    img.className = 'photolayer__img';
    img.dataset.asset = tr.a;
    img.style.zIndex = 100 + tr.z; // rang relevé sur la référence, dans l'empilement commun (voir build-md.css)
    img.style.visibility = 'hidden';
    root.appendChild(img);
    return (tr.el = img);
  }
  // libération : une image sortie de la fenêtre [t − keep, t + keep] (temps de la référence) est retirée
  // du document ; le navigateur libère alors sa texture. Elle est recréée (préchargée) en revenant.
  const keep = ahead * 2;
  function release(tr) { if (tr.el) { tr.el.remove(); tr.el = null; } }
  function update(t) {
    const key = pick();
    if (cur.V !== variants[key]) {
      for (const tr of cur.tracks) release(tr);
      cur = prep(key);
    }
    const P = cur;
    const tr0 = refTime(t, P);
    const [rw, rh] = P.V.ref_viewport;
    const W = innerWidth, H = innerHeight;
    const sc = Math.min(W / rw, H / rh);
    const ox = (W - rw * sc) / 2, oy = (H - rh * sc) / 2;
    const near = (tr, d) => { const v = tr.vis; for (let i = 0; i < v.length; i += 2) if (v[i] <= tr0 + d && v[i + 1] >= tr0 - d) return true; return false; };
    for (const tr of P.tracks) {
      const t0 = tr.t[0];
      // fenêtre glissante dans les deux sens, sur les intervalles visibles : préchargement à l'approche,
      // libération à distance
      if (near(tr, ahead)) { if (!tr.el) make(tr); }
      else if (tr.el && !near(tr, keep)) { release(tr); continue; }
      if (t0 > tr0 + step * 2) { if (tr.el && tr.el.style.visibility !== 'hidden') tr.el.style.visibility = 'hidden'; continue; }
      const s = sample(tr, tr0);
      if (!s || s[5] <= 0.004) { if (tr.el && tr.el.style.visibility !== 'hidden') tr.el.style.visibility = 'hidden'; continue; }
      const el = tr.el || make(tr);
      if (!el) continue;
      const [, x, y, w, h, o, c0, c1, c2, c3] = s;
      const st = el.style;
      st.visibility = o > 0.004 ? 'visible' : 'hidden';
      st.transform = `translate3d(${(ox + x * rw * sc).toFixed(1)}px, ${(oy + y * rh * sc).toFixed(1)}px, 0)`;
      st.width = (w * rw * sc).toFixed(1) + 'px';
      st.height = (h * rh * sc).toFixed(1) + 'px';
      st.opacity = o;
      const clip = c0 > 0.001 || c1 > 0.001 || c2 < 0.999 || c3 < 0.999 ? `inset(${(c1 * 100).toFixed(1)}% ${((1 - c2) * 100).toFixed(1)}% ${((1 - c3) * 100).toFixed(1)}% ${(c0 * 100).toFixed(1)}%)` : '';
      if (el._clip !== clip) { el._clip = clip; st.clipPath = clip; }
    }
  }
  // boîtes (px, écran courant) des images visibles à l'instant t du film : placement des dispositifs BUILD.md
  function boxesAt(t, minO = 0.3) {
    const P = prep(pick()), tr0 = refTime(t, P), [rw, rh] = P.V.ref_viewport;
    const W = innerWidth, H = innerHeight, sc = Math.min(W / rw, H / rh), ox = (W - rw * sc) / 2, oy = (H - rh * sc) / 2;
    const out = [];
    for (const tr of P.tracks) {
      if (tr.t[0] > tr0 + step * 2 || tr.t[tr.count - 1] < tr0 - step * 2) continue;
      const s = sample(tr, tr0);
      if (!s || s[5] < minO) continue;
      const [, x, y, w, h, , c0, c1, c2, c3] = s;
      const X = ox + x * rw * sc, Y = oy + y * rh * sc, Wd = w * rw * sc, Ht = h * rh * sc;
      out.push({ n: tr.a, x: X + c0 * Wd, y: Y + c1 * Ht, w: (c2 - c0) * Wd, h: (c3 - c1) * Ht });
    }
    return out;
  }
  // mesures (tests et performance) : images présentes dans le document, et mémoire décodée estimée (RGBA)
  function stats() {
    const imgs = [...root.children];
    const loaded = imgs.filter((i) => i.complete && i.naturalWidth);
    return { alive: imgs.length, visible: imgs.filter((i) => i.style.visibility === 'visible').length, decodedBytes: loaded.reduce((n, i) => n + i.naturalWidth * i.naturalHeight * 4, 0) };
  }
  film.onUpdate(update);
  return { root, get tracks() { return cur.tracks.length; }, variant: () => pick(), refTime: (t) => refTime(t, cur), stats, boxesAt };
}
