import { h } from '../engine/text.js';
import { TIMELINES } from '../timelines.gen.js';

const VIEW = { landscape: [1440, 900], portrait: [390, 844] };
const pct = (value, total) => `${100 * value / total}%`;

export function buildInserts({ film, stage }) {
  const root = h('div', 'v2-ins');
  root.setAttribute('aria-hidden', 'true');
  stage.appendChild(root);
  const cuts = TIMELINES.inserts || [];
  const mounted = new Map();
  let contract, request, retryAt = 0, profile, active;

  function load() {
    if (request || contract || performance.now() < retryAt) return;
    request = fetch('bmd/img/inserts/inserts.json').then((r) => {
      if (!r.ok) throw new Error(`Contrat photographique indisponible (${r.status})`);
      return r.json();
    }).then((data) => {
      if (data.version !== 2) throw new Error('Contrat photographique incompatible');
      contract = data;
      update(film.time);
    }).catch(() => {
      retryAt = performance.now() + 4000;
    }).finally(() => { request = null; });
  }

  function prepare(cut) {
    const view = contract.inserts[cut.codex].variants[profile];
    const [vw, vh] = view.viewport;
    const shot = h('div', 'v2-ins__shot');
    shot.dataset.insert = cut.codex;
    shot.hidden = true;
    root.appendChild(shot);
    const box = shot.appendChild(h('div', 'v2-ins__v'));
    const pictures = new Map();
    function picture(layer) {
      const key = layer.join('|');
      if (pictures.has(key)) return pictures.get(key);
      const [asset, x, y, w, height, z, role] = layer;
      const im = box.appendChild(h('img', 'v2-ins__img'));
      im.alt = '';
      im.decoding = 'async';
      im.draggable = false;
      im.dataset.asset = asset;
      im.dataset.role = role;
      Object.assign(im.style, { left: pct(x, vw), top: pct(y, vh), width: pct(w, vw), height: pct(height, vh), zIndex: z, visibility: 'hidden' });
      im.addEventListener('load', () => update(film.time));
      im.src = contract.assets[asset].src;
      pictures.set(key, im);
      return im;
    }
    const background = picture(view.background);
    const frames = view.frames.map(([ms, layers, label]) => ({
      at: cut.f0 + ms / view.dur_ms * cut.dur,
      images: [background, ...layers.map(picture)],
      label,
    }));
    const item = { shot, frames, current: null };
    mounted.set(cut.codex, item);
    return item;
  }

  function unmount(codex, item) {
    item.shot.remove();
    mounted.delete(codex);
    if (active === item) active = null;
  }

  function update(time) {
    const near = cuts.filter((c) => time >= c.f0 - 4 && time < c.f1 + 1.6);
    if (!near.length && !mounted.size) return;
    if (!contract) { if (near.length) load(); return; }
    for (const [codex, item] of mounted) if (!near.some((cut) => cut.codex === codex)) unmount(codex, item);
    for (const cut of near) if (!mounted.has(cut.codex)) prepare(cut);
    const cut = near.find((c) => time >= c.f0 && time < c.f1);
    const item = cut && mounted.get(cut.codex);
    if (active && active !== item) { active.shot.hidden = true; active = null; }
    if (!item) return;
    const frame = item.frames.findLast((f) => f.at <= time + .000001);
    if (!frame || !frame.images.every((im) => im.complete && im.naturalWidth)) return;
    if (item.current !== frame) {
      for (const im of item.current?.images || []) im.style.visibility = 'hidden';
      item.current = frame;
      item.shot.dataset.phase = frame.label;
      for (const im of frame.images) im.style.visibility = 'visible';
    }
    item.shot.hidden = false;
    active = item;
  }

  function fit() {
    const next = innerWidth < innerHeight ? 'portrait' : 'landscape';
    if (next !== profile) for (const [codex, item] of mounted) unmount(codex, item);
    profile = next;
    const [rw, rh] = VIEW[profile];
    const scale = Math.min(innerWidth / rw, innerHeight / rh);
    Object.assign(root.style, { left: `${(innerWidth - rw * scale) / 2}px`, top: `${(innerHeight - rh * scale) / 2}px`,
      width: `${rw * scale}px`, height: `${rh * scale}px` });
    update(film.time);
  }

  film.onUpdate(update);
  addEventListener('resize', fit);
  fit();
  return { root, items: () => cuts.map((cut) => ({ ...cut, loaded: mounted.has(cut.codex) ? profile : null })) };
}
