import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));
const timeline = JSON.parse(await readFile(path.join(root, 'docs/build-md/SCROLL_TIMELINES.json')));
const out = process.argv[2];
if (out) await mkdir(out, { recursive: true });
const server = await serve(0);
const url = `http://localhost:${server.address().port}/`;
const newCuts = ['R01E', ...Array.from({ length: 14 }, (_, i) => `R${String(i + 8).padStart(2, '0')}`)];
assert.ok(newCuts.every((id) => timeline.inserts.some((i) => i.id === id)));
assert.equal(timeline.sequences.filter((s) => !s.insert).length, 33);
for (const [k, item] of timeline.inserts.entries()) {
  if (k) assert.ok(item.f0 >= timeline.inserts[k - 1].f1);
}
const results = [];
let browser;
try {
  try { browser = await chromium.launch({ channel: 'chrome' }); } catch { browser = await chromium.launch(); }
  for (const [profile, width, height] of [['landscape', 1440, 900], ['portrait', 390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: profile === 'portrait', hasTouch: profile === 'portrait' });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => { if (!r.ok() && r.url().includes('/bmd/')) errors.push(`${r.status()} ${r.url()}`); });
    await page.goto(url);
    await page.waitForFunction(() => window.__BMD?.photo && document.documentElement.dataset.film === 'ready');
    const [original, inserted, text] = await page.evaluate(() => ['.photolayer', '.v2-ins', '.v2-frame']
      .map((selector) => Number.parseInt(getComputedStyle(document.querySelector(selector)).zIndex, 10)));
    assert.ok(original > 0 && original < inserted && inserted < text, 'La photographie d’origine doit former un plan sous les inserts');
    assert.ok(!await page.evaluate(() => performance.getEntriesByName(location.origin + '/bmd/img/inserts/inserts.json').length));

    const seek = (t) => page.evaluate((t) => window.__BMD.film.seek(t), t);
    const snapshot = () => page.evaluate(() => {
      const visible = [...document.querySelectorAll('.v2-ins__shot:not([hidden])')];
      const shot = visible[0];
      return { shots: visible.length, id: shot?.dataset.insert, phase: shot?.dataset.phase,
        ref: window.__BMD.photo.refTime(window.__BMD.film.time),
        layers: [...(shot?.querySelectorAll('img') || [])].filter((im) => im.style.visibility === 'visible').map((im) => {
          const box = im.getBoundingClientRect();
          return [im.dataset.asset, box.x, box.y, box.width, box.height, +im.style.zIndex, im.dataset.role];
        }) };
    });
    const canon = (a, b) => a[5] - b[5] || a[6].localeCompare(b[6]) || a[1] - b[1] || a[0].localeCompare(b[0]);
    async function check(item, idx) {
      const view = item.variants[profile];
      const [start, layers, phase] = view.frames[idx];
      const end = view.frames[idx + 1]?.[0] ?? item.f1;
      const t = (start + end) / 2;
      await seek(t);
      await page.waitForFunction(({ id, phase }) => {
        const shot = document.querySelector('.v2-ins__shot:not([hidden])');
        return shot?.dataset.insert === id && shot?.dataset.phase === phase;
      }, { id: item.codex, phase }, { timeout: 5000 });
      const seen = await snapshot();
      assert.equal(seen.shots, 1);
      assert.ok(Math.abs(seen.ref - item.ref) < .02, `${profile}/${item.codex}: référence ${seen.ref} attendue ${item.ref}`);
      const wanted = [view.background, ...layers].sort(canon);
      const actual = seen.layers.sort(canon);
      assert.equal(actual.length, wanted.length, `${profile}/${item.codex}/${phase}`);
      for (const [k, layer] of actual.entries()) {
        assert.deepEqual([layer[0], ...layer.slice(5)], [wanted[k][0], ...wanted[k].slice(5)]);
        assert.ok(layer.slice(1, 5).every((v, j) => Math.abs(v - wanted[k][j + 1]) < .16), `${profile}/${item.codex}/${phase}`);
      }
      return seen;
    }

    let states = 0;
    const forward = new Map();
    for (const item of timeline.inserts) {
      const count = item.variants[profile].frames.length;
      const history = [];
      for (let idx = 0; idx < count; idx++) history.push(await check(item, idx));
      states += count;
      forward.set(item.codex, history);
      if (out) await page.screenshot({ path: path.join(out, `${profile}-${item.codex}.jpg`), type: 'jpeg', quality: 90 });
      const middle = Math.floor(count / 2);
      const stopped = await check(item, middle);
      await page.waitForTimeout(72);
      const resumed = await snapshot();
      resumed.layers.sort(canon);
      assert.deepEqual(resumed, stopped);
      await check(item, middle + 1);
    }
    for (const item of [...timeline.inserts].reverse()) {
      const history = forward.get(item.codex);
      for (let idx = history.length - 1; idx >= 0; idx--) assert.deepEqual(await check(item, idx), history[idx]);
    }
    const seat = forward.get('R01E');
    assert.ok(seat.every((f) => !f.layers.some((l) => /tete-turn|mathieu/.test(l[0]))));
    assert.deepEqual(seat.at(-1).layers, seat.find((f) => f.phase === 'regard frontal').layers);
    assert.deepEqual(forward.get('R02').at(0).layers.map((l) => l[6]), ['fond']);
    assert.deepEqual(forward.get('R02').at(-1).layers.map((l) => l[6]), ['fond', 'accessoires']);

    // Un geste de défilement traverse la flexion et la retrouve au retour sans saut de navigation.
    const cut = timeline.inserts.find((i) => i.codex === 'R01E');
    const frames = cut.variants[profile].frames;
    const flex = (frames[3][0] + frames[4][0]) / 2;
    const early = (frames[2][0] + frames[3][0]) / 2;
    await seek(early);
    const dy = await page.evaluate(({ early, flex }) => window.__BMD.film.scrollFor(flex) - window.__BMD.film.scrollFor(early), { early, flex });
    await page.mouse.wheel(0, dy);
    await page.waitForFunction(() => document.querySelector('.v2-ins__shot:not([hidden])')?.dataset.phase === 'flexion et descente');
    await page.waitForTimeout(1150);
    await page.mouse.wheel(0, -dy);
    await page.waitForFunction(() => document.querySelector('.v2-ins__shot:not([hidden])')?.dataset.phase === 'préparation');
    await seek(timeline.duration + 1.4);
    assert.equal(await page.locator('.v2-ins__img').count(), 0);
    assert.deepEqual(errors, []);
    results.push({ profile, width, height, states, cuts: timeline.inserts.length, reverse: true, pause: true, wheel: true, released: true });
    console.log(`${profile} · ${states} états et ${timeline.inserts.length} raccords contrôlés dans chaque sens.`);
    await page.close();
  }
  if (out) await writeFile(path.join(out, 'montage-chrome.json'), JSON.stringify(results, null, 2) + '\n');
} finally {
  await browser?.close();
  server.closeAllConnections();
  server.close();
}
