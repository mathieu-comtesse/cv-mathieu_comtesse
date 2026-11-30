// BUILD.md v2 (refonte narrative, ?v2) : film calé sur la référence photographique.
// Vérifie, en 1440×900 et 390×844 : démarrage sans erreur ; durée et étiquettes du film d'origine (timelines.gen.js) ;
// couche photographique active, aucune image hors registre, aucune tête d'origine ; un bloc de texte par créneau ;
// à des instants clés, le texte attendu visible (dont la séquence obligatoire du conformisme) et la rangée d'hommes
// identiques démultipliée ; réversibilité (même état après un aller-retour) ; lien direct ; carte finale.
// Usage : node tools/build-md/test-v2.mjs
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../..');
const { TIMELINES } = await import(pathToFileURL(path.join(ROOT, 'bmd/js/timelines.gen.js')).href);
const PORT = 4800 + Math.floor(Math.random() * 90);
const server = await serve(PORT);
let browser; try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ channel: 'chrome' }); }
const fails = []; let n = 0;
const check = (name, ok, detail = '') => { n++; console.log((ok ? '  ok  ' : '  ÉCHEC ') + name + (ok ? '' : ` — ${detail}`)); if (!ok) fails.push(name); };
const S = Object.fromEntries(TIMELINES.sequences.map((s) => [s.id, s]));
const blocks = TIMELINES.sequences.reduce((k, s) => k + s.lines.length, 0);
const plain = (t) => [].concat(t).map((x) => x.replace(/^[>~+#]/, '').replace(/\*/g, '')).join(' ');

for (const [vw, vh, mobile] of [[1440, 900, false], [390, 844, true]]) {
  const tag = `${vw}x${vh}`;
  const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, isMobile: mobile, hasTouch: mobile });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 160)));
  await p.goto(`http://localhost:${PORT}/?v2`);
  await p.waitForFunction(() => document.documentElement.dataset.film === 'ready', null, { timeout: 60000 });
  await p.waitForFunction(() => window.__BMD && window.__BMD.photo, null, { timeout: 30000 }).catch(() => {});
  const info = await p.evaluate(() => ({ dur: window.__BMD.film.duration, labels: window.__BMD.film.labels.map((l) => l.name), v2: document.documentElement.classList.contains('is-v2'), blocks: document.querySelectorAll('.v2-line').length, photo: !!window.__BMD.photo }));
  check(`${tag} · film v2 prêt`, info.v2, JSON.stringify(info));
  check(`${tag} · durée du film d'origine`, Math.abs(info.dur - (TIMELINES.duration + 1.6)) < 0.3, info.dur);
  check(`${tag} · étiquettes du film d'origine et carte finale`, TIMELINES.labels.every((l) => info.labels.includes(l.name)) && info.labels.includes('md'), info.labels.join(','));
  check(`${tag} · un bloc de texte par créneau (${blocks})`, info.blocks === blocks, info.blocks);
  check(`${tag} · couche photographique active`, info.photo);
  // instants clés : le texte attendu est visible
  for (const id of ['S08', 'S09', 'S10', 'S14', 'S21', 'S26', 'S28', 'S30', 'S33']) {
    const L = S[id].lines[S[id].lines.length - 1];
    const t = Math.min(L.t1 - 0.5, L.t0 + 1.0);
    await p.evaluate((t) => window.__BMD.film.seek(t), t);
    await p.waitForTimeout(900);
    const want = plain(L.text).slice(0, 18);
    const seen = await p.evaluate(() => [...document.querySelectorAll('.v2-line')].filter((b) => getComputedStyle(b).visibility !== 'hidden' && +getComputedStyle(b).opacity > 0.5).map((b) => b.textContent.replace(/\s+/g, ' ').trim()).join(' | '));
    check(`${tag} · ${id} ${S[id].name} : texte visible`, seen.includes(want), `${want} / ${seen.slice(0, 120)}`);
  }
  // séquence obligatoire : rangée d'hommes identiques démultipliée (plusieurs copies de la même image)
  await p.evaluate(() => window.__BMD.film.seek(42.2)); await p.waitForTimeout(900);
  const avg = await p.evaluate(() => [...document.querySelectorAll('.photolayer__img[data-asset="c1s-avg-stand"]')].filter((i) => i.style.visibility === 'visible').length);
  // la référence en montre 5 en paysage, 3 dans le cadrage étroit du portrait
  check(`${tag} · conformisme : rangée d'hommes identiques (${avg})`, avg >= (mobile ? 3 : 4), avg);
  // registre et têtes d'origine
  const reg = await p.evaluate(async () => { const lock = await (await fetch('bmd/img/human/assets.lock.json')).json(); const loaded = performance.getEntriesByType('resource').map((r) => r.name).filter((u) => u.includes('/bmd/img/human/img/')).map((u) => u.split('/').pop().replace('.webp', '')); return { unknown: loaded.filter((x) => !lock[x]), protag: Object.keys(lock).filter((k) => lock[k].protagonist_head && !lock[k].edited) }; });
  check(`${tag} · aucune image hors registre, aucune tête d'origine`, !reg.unknown.length && !reg.protag.length, JSON.stringify(reg));
  // réversibilité : même texte visible au même instant après un passage plus loin
  const snap = () => p.evaluate(() => [...document.querySelectorAll('.v2-line')].filter((b) => getComputedStyle(b).visibility !== 'hidden' && +getComputedStyle(b).opacity > 0.5).map((b) => b.dataset.seq).join(','));
  await p.evaluate(() => window.__BMD.film.seek(88)); await p.waitForTimeout(900); const a = await snap();
  await p.evaluate(() => window.__BMD.film.seek(150)); await p.waitForTimeout(700);
  await p.evaluate(() => window.__BMD.film.seek(88)); await p.waitForTimeout(900); const b = await snap();
  check(`${tag} · réversibilité (aller-retour)`, a === b && a.length > 0, `${a} / ${b}`);
  // carte finale
  await p.evaluate(() => window.__BMD.film.seekLabel('md')); await p.waitForTimeout(1200);
  const end = await p.evaluate(() => { const e = document.querySelector('.v2-end'); return e && getComputedStyle(e).visibility !== 'hidden' ? e.querySelectorAll('a, button').length : 0; });
  check(`${tag} · carte finale et ses actions`, end >= 6, end);
  check(`${tag} · aucune erreur de page`, !errs.length, errs.join(' | '));
  await ctx.close();
}
// lien direct
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
  await p.goto(`http://localhost:${PORT}/?v2#ch7`); await p.waitForFunction(() => document.documentElement.dataset.film === 'ready');
  await p.waitForTimeout(1500);
  const cur = await p.evaluate(() => window.__BMD.film.labelAt().name);
  check('lien direct /?v2#ch7', cur === 'ch7', cur);
  await ctx.close();
}
await browser.close(); server.close();
console.log(`\n${n - fails.length}/${n} vérifications v2 réussies`);
process.exit(fails.length ? 1 : 0);
