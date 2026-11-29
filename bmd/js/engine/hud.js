// BUILD.md — HUD : retour au début, fichier, chapitre courant, progression, « regarder », index.
// Le mode « regarder » fait défiler le film tout seul à vitesse de lecture ; la moindre action de
// défilement (molette, toucher, clavier) rend la main.

import { $ } from './text.js';

export function createHud(film, { onIndex, chapters }) {
  const body = document.body;
  const home = $('.hud-home');
  const ring = $('.hud-home__ring');
  const crumb = $('.hud-crumb');
  const crumbT = $('.hud-crumb__t');
  const watchBtn = $('.hud-watch');
  const watchT = $('.hud-watch__t');
  const indexBtn = $('.hud-index');
  const hint = $('.hud-hint');
  const live = $('#bmd-live');
  const byLabel = Object.fromEntries(chapters.map((c) => [c.label, c]));

  let lastName = null;
  film.onUpdate((t, v) => {
    const l = film.labelAt(t);
    const p = Math.max(0, Math.min(1, v / film.length));
    if (ring) ring.style.setProperty('--p', p.toFixed(4));
    if (hint) hint.classList.toggle('is-on', v > 0.5 && !watching && idle > 2.5 && v < film.length - 1);
    if (!l || l.name === lastName) return;
    lastName = l.name;
    const c = byLabel[l.name] || {};
    body.dataset.hud = c.hud || 'light';
    body.dataset.chapter = l.name;
    if (l.crumb) {
      const m = l.crumb.match(/^(#+|—)\s*(.*)$/);
      crumbT.innerHTML = m ? `<b class="md">${m[1]}</b> ${escapeHtml(m[2])}` : escapeHtml(l.crumb);
      crumb.classList.add('is-on');
    } else crumb.classList.remove('is-on');
    if (live) live.textContent = l.crumb ? l.crumb.replace(/^#+\s*/, '') : 'BUILD.md';
    document.title = l.crumb ? `${l.crumb.replace(/^#+\s*/, '')} · BUILD.md · Mathieu Comtesse` : 'BUILD.md · Mathieu Comtesse';
  });

  // retour au début : rembobinage rapide puis repositionnement
  home && home.addEventListener('click', () => { stopWatch(); film.seek(0); });

  // regarder
  let watching = false, raf = 0, lastTs = 0, idle = 0;
  const speed = () => innerHeight * (innerWidth < 760 ? 0.62 : 0.78); // px par seconde de film
  function step(ts) {
    if (!watching) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0;
    lastTs = ts;
    const lenis = film.lenis;
    const y = (lenis ? lenis.targetScroll : scrollY) + speed() * dt;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (y >= max - 1) { stopWatch(); return; }
    const wall = film.wall();
    const ny = Math.min(y, wall);
    if (lenis) lenis.scrollTo(ny, { immediate: true, force: true }); else window.scrollTo(0, ny);
    raf = requestAnimationFrame(step);
  }
  function startWatch() {
    watching = true; lastTs = 0; body.classList.add('is-watching');
    watchT.textContent = 'défiler'; watchBtn.setAttribute('aria-pressed', 'true');
    raf = requestAnimationFrame(step);
  }
  function stopWatch() {
    if (!watching) return;
    watching = false; cancelAnimationFrame(raf); body.classList.remove('is-watching');
    watchT.textContent = 'regarder'; watchBtn.setAttribute('aria-pressed', 'false');
  }
  watchBtn && watchBtn.addEventListener('click', () => (watching ? stopWatch() : startWatch()));
  const giveBack = () => { idle = 0; stopWatch(); };
  addEventListener('wheel', giveBack, { passive: true });
  addEventListener('touchstart', giveBack, { passive: true });
  addEventListener('keydown', (e) => { if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].includes(e.key)) giveBack(); });
  setInterval(() => { idle += 0.5; }, 500);

  indexBtn && indexBtn.addEventListener('click', () => onIndex());

  return { startWatch, stopWatch, get watching() { return watching; } };
}

export function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
