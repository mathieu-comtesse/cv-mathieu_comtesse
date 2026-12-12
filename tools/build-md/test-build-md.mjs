// BUILD.md — tests de bout en bout (Playwright).
// Quatre formats : 1920×1080, 1440×900, 1280×720, 390×844 (tactile), plus mouvement réduit et
// téléphone couché. Vérifie : démarrage sans erreur, chapitres, réversibilité, index, « regarder »,
// mode lecture, fiches projet (focus piégé, Échap), physique, hublot, téléchargement, liens,
// accessibilité (axe-core), débordements, mesures de performance.
// Usage : node tools/build-md/test-build-md.mjs [--shots <dossier>] [--only 1440x900]
// Sortie : docs/build-md/test-results.json ; captures dans --shots (hors dépôt par défaut).

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../..');
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const SHOTS = arg('--shots');
const ONLY = arg('--only');
const PORT = 4300 + Math.floor(Math.random() * 400);
const ORIGIN = `http://localhost:${PORT}`;
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const VIEWPORTS = [
  { name: '1920x1080', width: 1920, height: 1080 },
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '390x844', width: 390, height: 844, mobile: true },
].filter((v) => !ONLY || v.name === ONLY);

const results = { date: new Date().toISOString().slice(0, 10), origin: 'local', viewports: {}, checks: [], failures: [] };
let current = '';
function check(name, ok, detail = '') {
  results.checks.push({ viewport: current, name, ok: !!ok, detail: String(detail).slice(0, 400) });
  if (!ok) results.failures.push(`${current} · ${name} : ${detail}`);
  console.log(`${ok ? '  ok ' : '  ÉCHEC'} ${current} · ${name}${detail && !ok ? ' — ' + detail : ''}`);
  return ok;
}

async function launch() {
  try { return await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }); }
  catch { return chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] }); }
}

function watchErrors(page) {
  const errs = [];
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  page.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(ORIGIN)) errs.push(`${r.status()} ${r.url().slice(ORIGIN.length)}`); });
  return errs;
}

// le premier film (v1) reste servi avec ?v1 ; l'accueil (v2) a sa propre suite, test-v2.mjs
async function ready(page, url = '/?v1') {
  await page.goto(ORIGIN + url, { waitUntil: 'load' });
  await page.waitForFunction(() => document.documentElement.dataset.film, null, { timeout: 30000 });
  await page.waitForTimeout(800);
}

const seek = (page, t) => page.evaluate(async (t) => { window.__BMD.film.seek(t); await new Promise((r) => setTimeout(r, 60)); }, t);
const stateHash = (page, sel) => page.evaluate((sel) => {
  const root = document.querySelector(sel);
  if (!root) return 'absent';
  // état des scènes visibles ; on exclut ce qui dépend de l'horloge (iris tracé depuis le point en
  // mouvement, cartes en simulation physique, crayon, deux-points) et non du temps du film
  let s = '';
  for (const sec of root.querySelectorAll(':scope > .S')) {
    const cs = getComputedStyle(sec);
    s += sec.dataset.scene + ':' + cs.visibility + ';';
    if (cs.visibility === 'hidden') continue;
    for (const el of sec.querySelectorAll('*')) {
      if (el.closest('.c10-card, .nb-pencil, .f-colon')) continue;
      const st = el.style; s += `${st.transform}|${st.opacity}|${st.visibility};`;
    }
  }
  let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h.toString(16);
}, sel);

async function runViewport(browser, vp) {
  current = vp.name;
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, isMobile: !!vp.mobile, hasTouch: !!vp.mobile, acceptDownloads: true });
  const page = await ctx.newPage();
  const errs = watchErrors(page);
  const t0 = Date.now();
  await ready(page);
  const boot = Date.now() - t0;
  const info = await page.evaluate(() => ({ mode: window.__BMD.mode, film: document.documentElement.dataset.film, duration: window.__BMD.film.duration, length: window.__BMD.film.length, labels: window.__BMD.film.labels.map((l) => ({ name: l.name, at: +l.at.toFixed(3), crumb: l.crumb || null })), scrollHeight: document.documentElement.scrollHeight, fonts: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.style}`) }));
  check('le film démarre', info.film === 'ready' && info.mode === 'film', JSON.stringify({ film: info.film, mode: info.mode }));
  check('17 étiquettes de chapitre', info.labels.length === 17, info.labels.length);
  // couche photographique : seulement des ressources autorisées et déclarées ; jamais la protagoniste d'origine
  const photo = await page.evaluate(async () => {
    const lock = await (await fetch('bmd/img/human/assets.lock.json')).json().catch(() => ({}));
    const loaded = performance.getEntriesByType('resource').map((r) => r.name).filter((u) => u.includes('/bmd/img/human/img/')).map((u) => u.split('/').pop().replace('.webp', ''));
    const unknown = loaded.filter((n) => !lock[n] || !(lock[n].rights === 'cleared' || (lock[n].rights === 'own' && lock[n].text_equivalent)));
    const protag = Object.keys(lock).filter((n) => lock[n].protagonist_head && !lock[n].edited);
    // images à texte de l'original : seuls leurs équivalents BUILD.md (droits propres, empreinte différente) sont publiés
    const textq = Object.keys(lock).filter((n) => lock[n].text_equivalent);
    const textBad = Object.keys(lock).filter((n) => (/^wf-letter-/.test(n) && !lock[n].text_equivalent) || (lock[n].text_equivalent && (!lock[n].replaces_sha256 || lock[n].replaces_sha256 === lock[n].sha256 || lock[n].rights !== 'own')));
    return { active: !!window.__BMD.photo, tracks: window.__BMD.photo ? window.__BMD.photo.tracks : 0, declared: Object.keys(lock).length, unknown, protag, textq: textq.length, textBad };
  });
  check('couche photographique active (ressources originales autorisées)', photo.active && photo.tracks > 100 && photo.declared > 100, JSON.stringify({ a: photo.active, t: photo.tracks, d: photo.declared }));
  check('aucune image chargée hors du registre autorisé', photo.unknown.length === 0, photo.unknown.slice(0, 5).join(', '));
  check('aucune image de la protagoniste d’origine publiée', photo.protag.length === 0, photo.protag.slice(0, 5).join(', '));
  // dispositifs ancrés dans les décors d'origine : machines des projets sur la nappe ; fenêtres de projet placées
  // dans l'espace libre en paysage (en portrait, elles gardent leur place)
  const anchor = await page.evaluate(() => ({ guests: document.querySelectorAll('.tb-guest.is-placed').length, wins: document.querySelectorAll('.ch-win').length, placed: document.querySelectorAll('.ch-win.is-placed').length, land: innerWidth > innerHeight }));
  check('dispositifs ancrés dans les décors d’origine (machines sur la table, fenêtres en espace libre)', anchor.guests === 10 && (anchor.land ? anchor.placed === anchor.wins && anchor.wins > 0 : anchor.placed === 0), JSON.stringify(anchor));
  check('aucune image à texte d’origine publiée (équivalents BUILD.md seulement)', photo.textq === 5 && photo.textBad.length === 0, JSON.stringify({ n: photo.textq, bad: photo.textBad }));
  check('polices chargées (Bricolage, Instrument Serif)', info.fonts.some((f) => f.startsWith('Bricolage')) && info.fonts.some((f) => f.startsWith('Instrument Serif')), info.fonts.join(', '));
  results.viewports[vp.name] = { boot, duration: info.duration, length: +info.length.toFixed(2), scrollHeight: info.scrollHeight, labels: info.labels, chapters: {} };

  // chaque chapitre : fil d'Ariane, pièce visible, pas de débordement horizontal
  const dir = SHOTS && path.join(SHOTS, vp.name);
  if (dir) fs.mkdirSync(dir, { recursive: true });
  for (const [i, l] of info.labels.entries()) {
    const next = info.labels[i + 1];
    for (const [k, t] of [['a', l.at + 0.05], ['m', next ? (l.at + next.at) / 2 : l.at + 1]]) {
      await seek(page, t);
      await page.waitForTimeout(vp.mobile ? 900 : 700);
      const s = await page.evaluate(() => {
        const vis = [...document.querySelectorAll('#stage > .S')].filter((x) => getComputedStyle(x).visibility !== 'hidden' && +getComputedStyle(x).opacity > 0.01).map((x) => x.dataset.scene);
        const crumb = document.querySelector('.hud-crumb__t').textContent.trim();
        const over = document.scrollingElement.scrollWidth - innerWidth;
        // texte dit hors de l'écran (au moins un mot visible coupé)
        let clipped = 0;
        for (const w of document.querySelectorAll('#stage .lines .w')) {
          const r = w.getBoundingClientRect();
          const st = getComputedStyle(w);
          if (st.visibility === 'hidden' || +st.opacity < 0.5) continue;
          let p = w.closest('.S'); if (p && getComputedStyle(p).visibility === 'hidden') continue;
          if (r.right > innerWidth + 2 || r.left < -2) clipped++;
        }
        return { vis, crumb, over, clipped, chapter: document.body.dataset.chapter };
      });
      if (k === 'a') {
        check(`${l.name} : chapitre courant`, s.chapter === l.name, s.chapter);
        if (l.crumb) check(`${l.name} : fil d'Ariane`, s.crumb.replace(/\s+/g, ' ') === l.crumb.replace(/\s+/g, ' '), s.crumb);
        check(`${l.name} : une pièce visible`, s.vis.length >= 1, s.vis.join(','));
      }
      check(`${l.name}/${k} : pas de défilement horizontal`, s.over <= 1, s.over);
      check(`${l.name}/${k} : aucun mot hors cadre`, s.clipped === 0, s.clipped);
      results.viewports[vp.name].chapters[`${l.name}-${k}`] = s;
      if (dir) await page.screenshot({ path: path.join(dir, `${String(i).padStart(2, '0')}-${l.name}-${k}.jpg`), type: 'jpeg', quality: 72 });
    }
  }

  // réversibilité : même instant → même état, après être passé plus loin
  const lab = Object.fromEntries(info.labels.map((l) => [l.name, l.at]));
  for (const [a, b] of [['ch3', 'ch5'], ['file', 'ch2'], ['ch10', 'outro']]) {
    const t = lab[a] + 3.1;
    await seek(page, t); await page.waitForTimeout(300);
    const h1 = await stateHash(page, '#stage');
    await seek(page, lab[b] + 2); await page.waitForTimeout(300);
    await seek(page, t); await page.waitForTimeout(300);
    const h2 = await stateHash(page, '#stage');
    check(`réversible ${a} ↔ ${b}`, h1 === h2, `${h1} / ${h2}`);
  }
  // défilement réel aller-retour
  const settle = () => page.waitForFunction(() => window.__BMD.film.wall() > window.__BMD.film.scrollFor(window.__BMD.film.time) + innerHeight * 6, null, { timeout: 15000 }).catch(() => {});
  if (!vp.mobile) {
    await seek(page, lab.ch1 + 0.5); await settle(); await page.waitForTimeout(400);
    const tA = await page.evaluate(() => window.__BMD.film.time);
    await page.mouse.move(vp.width / 2, vp.height / 2);
    for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, 400); await page.waitForTimeout(40); }
    await page.waitForTimeout(2200);
    const tB = await page.evaluate(() => window.__BMD.film.time);
    for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, -400); await page.waitForTimeout(40); }
    await page.waitForTimeout(2600);
    const tC = await page.evaluate(() => window.__BMD.film.time);
    check('la molette fait avancer le film', tB > tA + 0.3, `${tA.toFixed(2)} → ${tB.toFixed(2)}`);
    check('la molette inverse ramène au même instant', Math.abs(tC - tA) < 0.35, `${tA.toFixed(2)} / ${tC.toFixed(2)}`);
  } else {
    await seek(page, lab.ch1 + 0.5); await settle(); await page.waitForTimeout(300);
    const tA = await page.evaluate(() => window.__BMD.film.time);
    await page.evaluate(() => window.scrollBy(0, innerHeight * 3)); await page.waitForTimeout(1800);
    const tB = await page.evaluate(() => window.__BMD.film.time);
    await page.evaluate(() => window.scrollBy(0, -innerHeight * 3)); await page.waitForTimeout(1800);
    const tC = await page.evaluate(() => window.__BMD.film.time);
    check('le défilement tactile fait avancer le film', tB > tA + 0.3, `${tA.toFixed(2)} → ${tB.toFixed(2)}`);
    check('le défilement inverse ramène au même instant', Math.abs(tC - tA) < 0.35, `${tA.toFixed(2)} / ${tC.toFixed(2)}`);
  }

  // navigation clavier
  if (!vp.mobile) {
    await seek(page, lab.ch2 + 0.1); await page.waitForTimeout(200);
    await page.keyboard.press('ArrowRight'); await page.waitForTimeout(400);
    check('flèche droite : chapitre suivant', (await page.evaluate(() => window.__BMD.film.labelAt().name)) === 'ch3');
    await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(400);
    check('flèche gauche : chapitre précédent', (await page.evaluate(() => window.__BMD.film.labelAt().name)) === 'ch2');
  }

  // index : ouverture, navigation directe, Échap
  await page.click('.hud-index'); await page.waitForTimeout(600);
  check('index ouvert', await page.evaluate(() => document.querySelector('.index').classList.contains('is-open')));
  const ncards = await page.locator('.icard').count();
  check('index : cartes de chapitres et du fichier', ncards >= 22, ncards);
  await page.locator('.icard[data-label="ch4"]').click(); await page.waitForTimeout(900);
  check('index : saut direct au chapitre 04', (await page.evaluate(() => window.__BMD.film.labelAt().name)) === 'ch4');
  await page.click('.hud-index'); await page.waitForTimeout(400);
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  check('index : Échap ferme', await page.evaluate(() => !document.querySelector('.index').classList.contains('is-open')));

  // fiche projet depuis la fenêtre du chapitre 06 (CERFA)
  const winT = await page.evaluate(() => { const F = window.__BMD.film; const a = F.labels.find((l) => l.name === 'ch6').at, b = F.labels.find((l) => l.name === 'ch7').at; return { a, b }; });
  let found = null;
  for (let t = winT.b - 0.2; t > winT.a; t -= 0.4) {
    await seek(page, t); await page.waitForTimeout(80);
    const ok = await page.evaluate(() => { const w = document.querySelector('.S-ch6 .ch-win'); if (!w) return false; const s = getComputedStyle(w); return s.visibility !== 'hidden' && +s.opacity > 0.9 && !w.inert; });
    if (ok) { found = t; break; }
  }
  check('fenêtre narrative du chapitre 06 visible', found != null);
  if (found != null) {
    await page.waitForTimeout(500);
    await page.locator('.S-ch6 .ch-win').click({ force: true }); await page.waitForTimeout(600);
    const p = await page.evaluate(() => ({ open: document.querySelector('#bmd-panel').classList.contains('is-open'), title: document.querySelector('#bmd-panel h2')?.textContent, focus: document.activeElement?.className }));
    check('fiche CERFA ouverte', p.open && /CERFA/.test(p.title || ''), JSON.stringify(p));
    for (let i = 0; i < 12; i++) await page.keyboard.press('Tab');
    check('focus piégé dans la fiche', await page.evaluate(() => !!document.activeElement.closest('#bmd-panel')));
    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    check('Échap ferme la fiche', await page.evaluate(() => !document.querySelector('#bmd-panel').classList.contains('is-open')));
  }

  // physique (chapitre 10)
  await seek(page, lab.ch10 + 9.4); await page.waitForTimeout(300);
  const ph1 = await page.evaluate(() => [...document.querySelectorAll('.c10-card')].map((c) => c.style.transform).join());
  await page.waitForTimeout(900);
  const ph2 = await page.evaluate(() => ({ t: [...document.querySelectorAll('.c10-card')].map((c) => c.style.transform).join(), matter: !!window.Matter, n: document.querySelectorAll('.c10-card').length }));
  check('physique Matter.js active', ph2.matter && ph2.n >= 10 && ph1 !== ph2.t, `matter=${ph2.matter} cartes=${ph2.n}`);

  // hublot
  await seek(page, lab.ch7 + 6); await page.waitForTimeout(300);
  const hub = page.locator('.c7-hub');
  if (await hub.count()) {
    await hub.click({ force: true }); await page.waitForTimeout(200);
    check('hublot : volet manipulable', await page.evaluate(() => document.querySelector('.c7-hub').classList.contains('is-shut')));
  }

  // regarder
  await seek(page, lab.ch2 + 0.1); await page.waitForTimeout(300);
  const y0 = await page.evaluate(() => scrollY);
  await page.click('.hud-watch'); await page.waitForTimeout(2200);
  const y1 = await page.evaluate(() => scrollY);
  check('« regarder » fait défiler seul', y1 > y0 + 200, `${y0} → ${y1}`);
  const fps = await page.evaluate(() => new Promise((ok) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else ok(n / ((performance.now() - t0) / 1000)); }; requestAnimationFrame(f); }));
  if (vp.mobile) await page.evaluate(() => window.dispatchEvent(new Event('touchstart'))); else await page.mouse.wheel(0, 60);
  await page.waitForTimeout(400);
  check('le défilement rend la main', await page.evaluate(() => !document.body.classList.contains('is-watching')));

  // fin : carte du fichier
  await seek(page, lab.md + 1); await page.waitForTimeout(600);
  const acts = await page.evaluate(() => [...document.querySelectorAll('.o2-file__a > *')].filter((a) => !a.inert).map((a) => a.textContent));
  check('fin : actions du fichier', acts.length === 6, acts.join(' | '));

  // mode lecture par le lien d'évitement
  await page.focus('.skip');
  await page.keyboard.press('Enter'); await page.waitForTimeout(500);
  const rd = await page.evaluate(() => ({ reading: document.body.classList.contains('is-reading'), h1: document.activeElement?.tagName, height: document.querySelector('#read').offsetHeight }));
  check('lien « Aller au texte » → mode lecture', rd.reading && rd.height > 1000, JSON.stringify(rd));
  // accessibilité du mode lecture
  await page.addScriptTag({ content: AXE });
  const axe = await page.evaluate(async () => { const r = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'best-practice'] }); return r.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, target: v.nodes.slice(0, 3).map((x) => x.target.join(' ')) })); });
  const serious = axe.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  check('axe (mode lecture) : aucune violation sérieuse', serious.length === 0, JSON.stringify(serious));
  results.viewports[vp.name].axeRead = axe;
  await page.click('.read-film'); await page.waitForTimeout(800);
  check('« voir le film » revient au film', await page.evaluate(() => !document.body.classList.contains('is-reading')));
  await seek(page, lab.ch3 + 2); await page.waitForTimeout(400);
  const axeFilm = await page.evaluate(async () => { const r = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] }); return r.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, target: v.nodes.slice(0, 3).map((x) => x.target.join(' ')) })); });
  const seriousF = axeFilm.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  check('axe (film) : aucune violation sérieuse', seriousF.length === 0, JSON.stringify(seriousF));
  results.viewports[vp.name].axeFilm = axeFilm;

  // performance
  const perf = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const res = performance.getEntriesByType('resource');
    const by = {};
    for (const r of res) { const ext = (r.name.split('?')[0].match(/\.(\w+)$/) || [, 'autre'])[1]; by[ext] = (by[ext] || 0) + (r.encodedBodySize || r.transferSize || 0); }
    return { dcl: Math.round(nav.domContentLoadedEventEnd), load: Math.round(nav.loadEventEnd), resources: res.length, bytes: res.reduce((s, r) => s + (r.encodedBodySize || 0), 0), byType: by, heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null, domNodes: document.getElementsByTagName('*').length };
  });
  results.viewports[vp.name].perf = { ...perf, bootMs: boot, fpsWatch: Math.round(fps) };
  check('aucune erreur JavaScript ni ressource manquante', errs.length === 0, errs.slice(0, 6).join(' | '));
  results.viewports[vp.name].errors = errs;
  await ctx.close();
}

async function special(browser) {
  // mouvement réduit : mode lecture d'office
  current = 'reduced-motion';
  let ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  let page = await ctx.newPage();
  let errs = watchErrors(page);
  await ready(page, '/');
  check('mouvement réduit → mode lecture', await page.evaluate(() => document.body.classList.contains('is-reading')));
  check('mode lecture : un seul h1 « BUILD.md »', await page.evaluate(() => document.querySelectorAll('h1').length === 1 && document.querySelector('h1').textContent === 'BUILD.md'));
  const links = await page.evaluate(() => [...document.querySelectorAll('#read a[href]')].map((a) => a.getAttribute('href')).filter((h) => !/^https?:/.test(h)));
  let broken = [];
  for (const l of links) { const r = await page.request.get(ORIGIN + '/' + l.replace(/#.*$/, '')); if (r.status() !== 200) broken.push(`${l} ${r.status()}`); }
  check(`liens du texte (${links.length})`, broken.length === 0, broken.join(', '));
  const md = await page.request.get(ORIGIN + '/MANIFESTE_BUILD.md');
  const body = await md.text();
  check('MANIFESTE_BUILD.md téléchargeable', md.status() === 200 && body.startsWith('# BUILD.md') && body.length > 5000, `${md.status()} ${body.length}`);
  check('aucune erreur (mouvement réduit)', errs.length === 0, errs.join(' | '));
  await ctx.close();

  // téléphone couché
  current = 'landscape-phone';
  ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
  page = await ctx.newPage();
  await ready(page, '/');
  check('téléphone couché : invitation à tourner l’écran', await page.evaluate(() => getComputedStyle(document.querySelector('.upright')).display !== 'none'));
  await ctx.close();

  // lien direct vers un chapitre
  current = 'deep-link';
  ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  page = await ctx.newPage();
  errs = watchErrors(page);
  await ready(page, '/?v1#ch8');
  await page.waitForTimeout(600);
  check('lien direct /?v1#ch8', (await page.evaluate(() => window.__BMD.film.labelAt().name)) === 'ch8');
  check('aucune erreur (lien direct)', errs.length === 0, errs.join(' | '));
  await ctx.close();

  // page classique conservée
  current = 'classique';
  ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  page = await ctx.newPage();
  const r = await page.goto(ORIGIN + '/classique.html', { waitUntil: 'domcontentloaded' });
  check('classique.html répond', r.status() === 200);
  check('classique.html : projets présents', await page.evaluate(() => !!document.getElementById('cv-7-4-cerfa-v3') && !!document.getElementById('cv-parcours-complet')));
  await ctx.close();
}

const server = await serve(PORT);
const browser = await launch();
try {
  for (const vp of VIEWPORTS) await runViewport(browser, vp);
  if (!ONLY) await special(browser);
} catch (e) {
  results.failures.push('exception : ' + (e.stack || e));
  console.error(e);
} finally {
  await browser.close();
  server.close();
}
const passed = results.checks.filter((c) => c.ok).length;
results.summary = { passed, failed: results.checks.length - passed, total: results.checks.length };
if (!ONLY) fs.mkdirSync(path.join(ROOT, 'docs/build-md'), { recursive: true });
if (!ONLY) fs.writeFileSync(path.join(ROOT, 'docs/build-md/test-results.json'), JSON.stringify(results, null, 1) + '\n');
console.log(`\n${passed}/${results.checks.length} vérifications réussies`);
if (results.failures.length) { console.log('ÉCHECS :\n' + results.failures.map((f) => ' - ' + f).join('\n')); process.exit(1); }
