// BUILD.md — le point.
// Un point orange (le « . » de BUILD.md) suit des ancres déclarées par les scènes. Un petit écart
// est rattrapé par un ressort amorti ; un grand écart déclenche un saut parabolique, avec un
// écrasement à l'atterrissage et un rebond plus court. Le point devient tour à tour la ponctuation
// des phrases, le curseur d'un tracé, le centre d'un fondu en iris.

const gsap = window.gsap;

export function createDot(film, root) {
  const el = document.createElement('i');
  el.className = 'dot';
  el.setAttribute('aria-hidden', 'true');
  root.appendChild(el);

  const s = { x: innerWidth / 2, y: innerHeight / 2, vx: 0, vy: 0, r: 7, sq: 0, sqv: 0, op: 1 };
  let hop = null;
  let lastTarget = null;
  let lastAnchor = null;
  let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = () => Math.max(5, Math.min(9.5, Math.min(innerWidth, innerHeight) * 0.0085));

  function startHop(tx, ty, h) {
    const d = Math.hypot(tx - s.x, ty - s.y);
    const lift = h ?? Math.max(16, Math.min(innerHeight * 0.22, d * 0.32 + Math.max(0, s.y - ty) * 0.25));
    hop = { x0: s.x, y0: s.y, h: lift, dur: Math.max(0.2, Math.min(0.7, Math.sqrt((8 * lift) / 3900))), t: 0, crouch: 0.06 };
    s.sq = Math.min(s.sq, -0.12);
  }

  const dot = {
    el,
    state: s,
    get R() { return R(); },
    snap() {
      const a = film.anchorAt();
      if (!a) return;
      const p = a.fn(film.time);
      Object.assign(s, { x: p.x, y: p.y, vx: 0, vy: 0, r: p.r ?? R() });
      hop = null; lastTarget = { x: p.x, y: p.y }; lastAnchor = a;
    },
    pulse() { gsap.fromTo(el, { '--glow': 1 }, { '--glow': 0, duration: 1.2, ease: 'power2.out', overwrite: true }); },
  };

  let t0 = performance.now();
  gsap.ticker.add(() => {
    const now = performance.now();
    const dt = Math.min(0.05, (now - t0) / 1000);
    t0 = now;
    const a = film.anchorAt();
    if (!a) { el.style.opacity = 0; return; }
    const p = a.fn(film.time);
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return;
    const r = p.r ?? R();
    const op = p.o ?? 1;
    if (reduced || p.rigid || film.seeking) {
      hop = null; s.x = p.x; s.y = p.y; s.vx = s.vy = 0;
    } else {
      const moved = lastTarget ? Math.hypot(p.x - lastTarget.x, p.y - lastTarget.y) : 0;
      const far = Math.hypot(p.x - s.x, p.y - s.y);
      if (!hop && (a !== lastAnchor || moved > 60) && far > Math.max(24, r * 3)) startHop(p.x, p.y);
      if (hop) {
        hop.t += dt;
        const k = hop.t - hop.crouch;
        if (k > 0) {
          const u = Math.min(1, k / hop.dur);
          s.x = hop.x0 + (p.x - hop.x0) * u;
          s.y = hop.y0 + (p.y - hop.y0) * u - 4 * u * (1 - u) * hop.h;
          if (u >= 1) { const h = hop.h; hop = null; s.sq = -Math.min(0.45, 0.18 + h / 500); if (h > 40) startHop(p.x, p.y, h * 0.18); }
        }
      } else {
        // ressort critique : rattrape une cible qui glisse (texte qui défile)
        const kx = 260, c = 2 * Math.sqrt(kx);
        s.vx += ((p.x - s.x) * kx - s.vx * c) * dt;
        s.vy += ((p.y - s.y) * kx - s.vy * c) * dt;
        s.x += s.vx * dt; s.y += s.vy * dt;
      }
    }
    // écrasement : ressort vers 0
    s.sqv += (-s.sq * 320 - s.sqv * 22) * dt;
    s.sq += s.sqv * dt;
    s.r += (r - s.r) * Math.min(1, dt * 12);
    s.op += (op - s.op) * Math.min(1, dt * 10);
    lastTarget = { x: p.x, y: p.y };
    lastAnchor = a;
    const sx = 1 - s.sq * 0.9, sy = 1 + s.sq;
    el.style.transform = `translate3d(${(s.x - s.r).toFixed(2)}px, ${(s.y - s.r * (2 - sy)).toFixed(2)}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
    el.style.width = el.style.height = (s.r * 2).toFixed(2) + 'px';
    el.style.opacity = s.op.toFixed(3);
  });
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => { reduced = e.matches; });
  return dot;
}

// Position du point juste après le dernier caractère d'un élément (le « point final »).
export function endOf(el, { dx = 0.16, dy = -0.12 } = {}) {
  if (!el || !el.isConnected) return null;
  const range = document.createRange();
  const last = lastText(el);
  if (!last) { const r = el.getBoundingClientRect(); return { x: r.right, y: r.bottom }; }
  range.setStart(last, Math.max(0, last.length - 1));
  range.setEnd(last, last.length);
  const rects = range.getClientRects();
  const r = rects[rects.length - 1] || el.getBoundingClientRect();
  const fs = parseFloat(getComputedStyle(el).fontSize) || 16;
  return { x: r.right + fs * dx, y: r.bottom + fs * dy };
}
function lastText(node) {
  for (let i = node.childNodes.length - 1; i >= 0; i--) {
    const c = node.childNodes[i];
    if (c.nodeType === 3 && c.textContent.trim()) return c;
    if (c.nodeType === 1) { const t = lastText(c); if (t) return t; }
  }
  return null;
}
export function centerOf(el, ox = 0.5, oy = 0.5) {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width * ox, y: r.top + r.height * oy };
}
