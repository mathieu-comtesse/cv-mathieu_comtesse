// BUILD.md — moteur du film.
//
// Une timeline GSAP maîtresse (en pause) porte toutes les animations « liées au défilement ».
// Le défilement ne pilote pas directement le temps : il pilote une position virtuelle v ∈ [0, L],
// où L = durée de la timeline + somme des pauses (holds). Pendant une pause, le temps reste figé
// et seules des fonctions de progression locales avancent (lecture d'un texte, compteur…).
//
// Les « beats » sont des petites timelines déclenchées au passage d'un instant : jouées à l'endroit
// en avançant, rejouées à l'envers (plus vite) en reculant. Elles donnent le rythme stop motion
// sans perdre la réversibilité.
//
// Paramètres repris des mesures de la référence (voir docs/build-md/PARITY_REPORT.md) :
//   scrub ScrollTrigger 1.1 ; 0,78 hauteur d'écran par seconde de film (0,62 sous 760 px) ;
//   vitesse de retour des beats ×1,6.

const gsap = window.gsap;
const ST = window.ScrollTrigger;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function createFilm() {
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  const beats = [];
  const holds = [];
  const labels = [];
  const marks = []; // repères intermédiaires (recalage de la couche photographique), hors fil d'Ariane
  const anchors = [];
  const updaters = [];
  const waits = [];
  let sortedBeats = null;
  let prev = 0;
  let st = null;
  let proxy = null;
  let spacer = null;
  let lenis = null;
  let holdOffsets = false;

  const holdSum = () => holds.reduce((s, h) => s + h.dur, 0);
  const length = () => tl.duration() + holdSum();

  // v (position virtuelle) → t (temps de la timeline), avec la pause éventuellement en cours.
  function timeOf(v) {
    let acc = 0;
    for (const h of holds) {
      if (v < h.at + acc) break;
      if (v < h.at + acc + h.dur) return h.at;
      acc += h.dur;
    }
    return clamp(v - acc, 0, tl.duration());
  }
  // t → v : début de l'instant t (avant la pause qui y commence).
  function virtOf(t) {
    let acc = 0;
    for (const h of holds) { if (h.at < t - 1e-6) acc += h.dur; else break; }
    return t + acc;
  }
  function sortHolds() { holds.sort((a, b) => a.at - b.at); }

  const stepPx = () => innerHeight * (innerWidth < 760 ? 0.62 : 0.78);

  function runBeats(t) {
    if (t === prev) return;
    const fwd = t > prev;
    const list = sortedBeats || (sortedBeats = beats.slice().sort((a, b) => a.at - b.at));
    const n = list.length;
    for (let k = 0; k < n; k++) {
      const b = list[fwd ? k : n - 1 - k];
      const crossed = fwd ? (b.at > prev && b.at <= t) : (b.at <= prev && b.at > t);
      if (!crossed) continue;
      if (!b.tl) b.tl = b.make();
      if (fwd) { b.tl.timeScale(1).play(); b.onFwd && b.onFwd(); }
      else { b.tl.timeScale(b.back || 1.6).reverse(); b.onBack && b.onBack(); }
    }
    prev = t;
  }

  function applyHolds(v) {
    if (!holdOffsets) { let a = 0; for (const h of holds) { h.v0 = h.at + a; a += h.dur; } holdOffsets = true; }
    for (const h of holds) {
      if (!h.fns.length) continue;
      const p = v <= h.v0 ? 0 : v >= h.v0 + h.dur ? 1 : (v - h.v0) / h.dur;
      if (p === h.p) continue;
      h.p = p;
      for (const f of h.fns) f.fn(Math.min(1, (p * h.dur) / f.dur));
    }
  }

  let current = { v: 0, t: 0 };
  function render(v) {
    current.v = v;
    const t = timeOf(v);
    current.t = t;
    tl.time(t, false);
    runBeats(t);
    applyHolds(v);
    for (const u of updaters) u(t, v);
  }

  const film = {
    tl,
    get time() { return current.t; },
    get v() { return current.v; },
    get length() { return length(); },
    get duration() { return tl.duration(); },
    get st() { return st; },
    get lenis() { return lenis; },
    labels, marks, holds, beats,
    seeking: false,

    // Animation jouée au passage de l'instant at (réversible).
    beat(at, make, opts = {}) { beats.push({ at, make: () => gsap.timeline({ paused: true }).add(make(), 0.001), tl: null, ...opts }); sortedBeats = null; return at; },
    // Appels au passage, sans animation (bascule d'état, son…).
    cue(at, onFwd, onBack) { beats.push({ at, make: () => gsap.timeline({ paused: true }), tl: null, onFwd, onBack }); sortedBeats = null; },
    // Pause : dur secondes de défilement pendant lesquelles le temps reste à at.
    hold(at, dur, fn) {
      if (!(dur > 0)) return at;
      let h = holds.find((x) => Math.abs(x.at - at) < 1e-6);
      if (h) h.dur = Math.max(h.dur, dur); else { h = { at, dur, fns: [], p: -1 }; holds.push(h); sortHolds(); }
      if (fn) h.fns.push({ fn, dur });
      holdOffsets = false;
      return at;
    },
    label(name, at, extra = {}) { labels.push({ name, at, ...extra }); labels.sort((a, b) => a.at - b.at); },
    mark(name, at) { marks.push({ name, at }); marks.sort((a, b) => a.at - b.at); },
    labelAt(t = current.t) { let r = labels[0] || null; for (const l of labels) if (l.at <= t + 1e-6) r = l; return r; },
    // Ancre du point : fn(t) → {x, y, r?, rigid?} pour t ≥ at.
    anchor(at, fn) { anchors.push({ at, fn }); anchors.sort((a, b) => a.at - b.at); },
    anchorAt(t = current.t) { let r = anchors[0] || null; for (const a of anchors) if (a.at <= t + 1e-6) r = a; else break; return r; },
    // Ressources à attendre avant de laisser le défilement dépasser at.
    wait(at, ready) { waits.push({ at, ready }); waits.sort((a, b) => a.at - b.at); },
    onUpdate(fn) { updaters.push(fn); },
    refresh() { render(current.v); },

    // Hauteur de la zone de défilement, en pixels, d'après la longueur du film.
    scrollPx() { return Math.round(innerHeight * (1 + length() * (stepPx() / innerHeight))); },
    yOfV(v) { return st ? st.start + (v / length()) * (st.end - st.start) : 0; },
    vOfY(y) { return st ? ((y - st.start) / (st.end - st.start)) * length() : 0; },
    scrollFor(t) { return this.yOfV(virtOf(t)); },
    virtOf, timeOf,

    // Position du « mur » : on ne laisse pas défiler au-delà d'une scène dont les images ne sont pas prêtes.
    wall() {
      if (!st) return Infinity;
      for (const w of waits) {
        if (w.at < current.t - 0.02 || w.ready()) continue;
        return this.yOfV(virtOf(w.at));
      }
      return Infinity;
    },

    start(el, smooth) {
      spacer = el;
      lenis = smooth || null;
      const size = () => { spacer.style.height = this.scrollPx() + 'px'; };
      size();
      ST.addEventListener('refreshInit', size);
      proxy = gsap.to({}, { duration: 1, ease: 'none', paused: true, onUpdate: () => { if (!film.seeking) render(proxy.progress() * length()); } });
      st = ST.create({ trigger: spacer, start: 'top top', end: 'bottom bottom', scrub: 1.1, animation: proxy });
      render(0);
      return st;
    },

    // Navigation directe : place chaque beat dans son état, puis le défilement.
    seek(t, { smooth = false } = {}) {
      t = clamp(t, 0, tl.duration());
      const list = beats.slice().sort((a, b) => a.at - b.at);
      this.seeking = true;
      for (let k = list.length - 1; k >= 0; k--) { const b = list[k]; if (b.at <= t) break; if (!b.tl) b.tl = b.make(); b.tl.pause().progress(0); b.onBack && b.onBack(true); }
      for (const b of list) { if (b.at > t) break; if (!b.tl) b.tl = b.make(); b.tl.pause().progress(1); b.onFwd && b.onFwd(true); }
      prev = t;
      const v = virtOf(t);
      const y = this.yOfV(v);
      // 1. le défilement saute ; 2. l'amorti (scrub) est soldé tout de suite, sinon il repartirait
      //    de l'ancienne position et ferait rejouer le film en accéléré ; 3. on rend l'instant exact.
      if (lenis && !smooth) lenis.scrollTo(y, { immediate: true, force: true });
      else if (lenis) lenis.scrollTo(y, { duration: 1.2, force: true });
      else window.scrollTo(0, y);
      ST.update();
      const tween = st && st.getTween && st.getTween();
      if (tween) tween.progress(1);
      if (proxy) proxy.progress(v / length());
      render(v);
      this.lastSeek = performance.now();
      this.seeking = false;
    },
    lastSeek: 0,
    seekLabel(name, opts) { const l = labels.find((x) => x.name === name); if (l) this.seek(l.at + 0.001, opts); },
  };
  return film;
}
