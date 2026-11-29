// BUILD.md — mesures de performance (docs/build-md/perf.json).
// 1. Chargement initial sans défilement : temps, octets par type, images chargées.
// 2. Lecture continue (« regarder ») pendant 40 s, processeur normal puis bridé ×4 : tâches longues,
//    durée des images (p50, p95, max), mémoire JS, images en mémoire.
// Usage : node tools/build-md/perf.mjs
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../..');
const PORT = 4900 + Math.floor(Math.random() * 90);
const server = await serve(PORT);
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ channel: 'chrome' }); }
const out = { date: new Date().toISOString().slice(0, 10), note: 'serveur local, sans réseau réel ; les durées absolues dépendent de la machine de mesure' };

async function page(vw, vh, mobile) {
  const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, isMobile: !!mobile, hasTouch: !!mobile });
  const p = await ctx.newPage();
  await p.addInitScript(() => {
    window.__long = [];
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push(Math.round(e.duration)); }).observe({ type: 'longtask', buffered: true });
  });
  return { ctx, p };
}

for (const [vw, vh, mobile] of [[1440, 900], [390, 844, true]]) {
  const key = `${vw}x${vh}`;
  const { ctx, p } = await page(vw, vh, mobile);
  const t0 = Date.now();
  await p.goto(`http://localhost:${PORT}/`, { waitUntil: 'load' });
  await p.waitForFunction(() => document.documentElement.dataset.film === 'ready');
  const ready = Date.now() - t0;
  await p.waitForTimeout(4000);
  const initial = await p.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const res = performance.getEntriesByType('resource');
    const by = {};
    for (const r of res) { const ext = (r.name.split('?')[0].match(/\.(\w+)$/) || [, 'autre'])[1]; by[ext] = (by[ext] || 0) + (r.encodedBodySize || 0); }
    const fcp = performance.getEntriesByName('first-contentful-paint')[0];
    return { dcl_ms: Math.round(nav.domContentLoadedEventEnd), load_ms: Math.round(nav.loadEventEnd), fcp_ms: fcp ? Math.round(fcp.startTime) : null,
      requests: res.length + 1, bytes: res.reduce((s, r) => s + (r.encodedBodySize || 0), 0) + (nav.encodedBodySize || 0), by_type: by,
      images_loaded: [...document.images].filter((i) => i.complete && i.naturalWidth).length, images_total: document.images.length, long_tasks_ms: window.__long.slice() };
  });
  out[key] = { film_ready_ms: ready, initial, watch: {} };
  for (const rate of [1, 4]) {
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    await p.evaluate(() => { window.__long = []; window.__BMD.film.seek(window.__BMD.film.labels.find((l) => l.name === 'job').at); });
    await p.waitForTimeout(800);
    await p.click('.hud-watch');
    const frames = await p.evaluate(() => new Promise((ok) => { const d = []; let last = performance.now(); const t0 = last; const f = (t) => { d.push(t - last); last = t; if (t - t0 < 40000) requestAnimationFrame(f); else ok(d); }; requestAnimationFrame(f); }));
    const stats = await p.evaluate(() => ({ t: window.__BMD.film.time, long: window.__long.slice(), heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null, imgsWithSrc: [...document.images].filter((i) => i.getAttribute('src')).length }));
    await p.click('.hud-watch').catch(() => {});
    frames.sort((a, b) => a - b);
    const q = (x) => +frames[Math.min(frames.length - 1, Math.floor(frames.length * x))].toFixed(1);
    out[key].watch[`cpu_x${rate}`] = { film_seconds_played: +stats.t.toFixed(1), frames: frames.length, frame_ms_p50: q(0.5), frame_ms_p95: q(0.95), frame_ms_max: q(0.999), long_tasks: stats.long.length, long_task_max_ms: stats.long.length ? Math.max(...stats.long) : 0, js_heap_mb: stats.heap, images_holding_src: stats.imgsWithSrc };
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  }
  await ctx.close();
}
await browser.close();
server.close();
fs.writeFileSync(path.join(ROOT, 'docs/build-md/perf.json'), JSON.stringify(out, null, 1) + '\n');
console.log(JSON.stringify(out, null, 1));
