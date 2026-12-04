// Test d'expérience des onze machines (navigateur réel, rendu logiciel), sur l'accueil qui les porte.
// Historique du contrat :
//  - jusqu'au 28/11/2026, chaque machine avait sa fiche (projet-<slug>.html, moteur refonte/post.js) avec deux
//    expériences : « Voir la magie » (moteur d'icônes flow.js) et « Explorer la machine » ;
//  - main a supprimé ces fiches (f1769fb) : les machines vivent sur l'accueil (cartes [data-cv-machine], ancien
//    accueil Fall 26 : classique.html sur la branche BUILD.md, index.html sinon). Seule « Explorer la machine »
//    y existe : la vue agrandie (refonte/m3d/control-bar.js) avec le même panneau de commandes que les fiches.
// Vérifié pour chaque machine :
//  - Explorer : vue agrandie modale, focus dedans, commandes ouvertes d'emblée sans démonstration imposée,
//    panneau complet (Démonstration, Vues), latéral au bureau ; au téléphone, tiroir à crans (intermédiaire,
//    étendu, réduit, fermé en capsule tactile, rouvert par la capsule) ; inspection (séparer, rassembler, ensemble) ;
//  - démonstration guidée (depuis le panneau) : légende « Étape n / N », temps qui avance, pause qui le fige,
//    reprise qui le relance ;
//  - sortie : Échap ferme la vue, l'accueil n'est plus en mode agrandi, le focus revient au bouton ; réouverture ;
//  - mouvements réduits : Explorer s'ouvre sans lancer de démonstration ;
//  - grand écran (1920 × 1080) : la vue agrandie et son panneau tiennent dans la fenêtre ;
//  - aucune erreur de page.
// Retiré (fonctionnalité supprimée de main par f1769fb, absente de l'accueil) : « Voir la magie » (surcouche .fl-ov,
// icônes, signal, légende, temps actif page cachée, résultat, liste des étapes, rejeu, dix réouvertures, passage
// magie → machine, composition à 1920 px) et les crochets de fiche (.rf-cb-dock, __rfTest) qui servaient à lire
// le temps exact : le temps se lit désormais par la légende d'étape de la démonstration.
// Usage : node tools/test-ux.mjs [slug]   (SHOTS=dossier pour enregistrer les captures)
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const fail = []; const log = (...a) => console.log(...a);
const PAGES = ['moteur44', 'studio', 'gares', 'cerfa', 'finance', 'vmvre', 'pa', 'powerbi', 'vre', 'suivi', 'lecteur-vre'];
const HOME = ['classique.html', 'index.html'].find((f) => fs.existsSync(path.join(root, f)) && fs.readFileSync(path.join(root, f), 'utf8').includes('cv-explore3d'));
const only = process.argv[2], SHOTS = process.env.SHOTS;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.glb': 'model/gltf-binary', '.mp4': 'video/mp4' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((ok) => srv.listen(0, ok)); const port = srv.address().port;
let chromium; { const { createRequire } = await import('node:module'); const req = createRequire(root + '/'); try { ({ chromium } = req('playwright')); } catch { ({ chromium } = createRequire('/tmp/q18/')('playwright')); } }
const args = ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'];
let b; try { b = await chromium.launch({ args }); } catch { b = await chromium.launch({ channel: 'chrome', args }); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
if (!HOME) { console.error('aucune page ne porte les machines (cv-explore3d)'); process.exit(1); }

async function home(w, h, reduced) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: reduced ? 'reduce' : 'no-preference', hasTouch: w < 700 });
  const p = await ctx.newPage(); p.__errs = []; p.on('pageerror', (e) => p.__errs.push(String(e).slice(0, 160)));
  await p.goto(`http://localhost:${port}/${HOME}`, { waitUntil: 'load' });
  await p.waitForSelector('[data-cv-machine] .cv-explore3d', { state: 'attached', timeout: 90000 });
  await sleep(3000);
  return p;
}
// la machine démarre quand sa carte est visible : la vue agrandie s'ouvre dès qu'elle tourne
async function explore(p, slug, tag) {
  const host = p.locator(`[data-cv-machine][data-proj="projet-${slug}"]`).first();
  if (!(await host.count())) { fail.push(`${tag} : machine absente de l'accueil`); return false; }
  await host.scrollIntoViewIfNeeded();
  for (let k = 0; k < 12; k++) {
    await host.locator('.cv-explore3d').click({ force: true }).catch(() => {});
    if (await p.waitForSelector('.cv-zoom', { timeout: 3000 }).then(() => true).catch(() => false)) return true;
    await sleep(1500);
  }
  fail.push(`${tag} : « Explorer la machine » n'ouvre pas la vue agrandie`); return false;
}
const capStep = (p) => p.evaluate(() => { const m = (document.querySelector('.cv-zoom-cap')?.textContent || '').match(/Étape (\d+) \/ (\d+)/); return m ? [+m[1], +m[2]] : null; });
const clickText = (p, text) => p.evaluate((t) => { const b = [...document.querySelectorAll('.cv-cb-panel button, .cv-zoom button')].find((x) => x.textContent.includes(t) || (x.getAttribute('aria-label') || '').includes(t)); b?.click(); return !!b; }, text);
async function leave(p, tag, slug) {
  for (let k = 0; k < 3 && (await p.evaluate(() => !!document.querySelector('.cv-zoom'))); k++) { await p.keyboard.press('Escape'); await sleep(600); }
  const s = await p.evaluate(() => ({ zoom: !!document.querySelector('.cv-zoom'), zoomed: document.documentElement.classList.contains('cv-zoomed'), focus: document.activeElement?.classList.contains('cv-explore3d') ? document.activeElement.closest('[data-cv-machine]')?.dataset.proj : document.activeElement?.tagName }));
  if (s.zoom || s.zoomed) fail.push(`${tag} : Échap ne ferme pas la vue agrandie`);
  if (s.focus !== `projet-${slug}`) fail.push(`${tag} : le focus ne revient pas au bouton « Explorer la machine » (${s.focus})`);
}

for (const slug of PAGES.filter((s) => !only || s === only)) {
  // 1. bureau et téléphone : Explorer, panneau ou tiroir, inspection, démonstration guidée, sortie, réouverture
  for (const [w, h, vp] of [[1440, 900, 'desktop'], [390, 844, 'mobile']]) {
    const tag = `${slug} ${vp}`;
    const p = await home(w, h, false);
    if (!(await explore(p, slug, tag))) { await p.context().close(); continue; }
    await p.waitForSelector('.cv-cb-panel.is-open', { timeout: 30000 }).catch(() => fail.push(`${tag} : les commandes ne s'ouvrent pas d'emblée`));
    const ex = await p.evaluate(() => { const z = document.querySelector('.cv-zoom'), pn = document.querySelector('.cv-cb-panel'), r = pn.getBoundingClientRect();
      return { modal: z.getAttribute('aria-modal'), zoomed: document.documentElement.classList.contains('cv-zoomed'), focusIn: z.contains(document.activeElement), cap: !!document.querySelector('.cv-zoom-cap'),
        sec: [...pn.querySelectorAll('.cv-cb-sec h4')].map((x) => x.textContent.trim()), pr: [r.left, r.top, r.right, r.bottom], snap: pn.dataset.snap,
        adv: [...pn.querySelectorAll('.cv-cb-sec[data-adv]')].some((e) => getComputedStyle(e).display !== 'none') }; });
    if (ex.modal !== 'true' || !ex.zoomed) fail.push(`${tag} : vue agrandie mal formée (${JSON.stringify({ modal: ex.modal, zoomed: ex.zoomed })})`);
    if (!ex.focusIn) fail.push(`${tag} : le focus n'entre pas dans la vue agrandie`);
    if (ex.cap) fail.push(`${tag} : Explorer lance la démonstration guidée`);
    if (!ex.sec.includes('Démonstration') || !ex.sec.includes('Vues')) fail.push(`${tag} : panneau Explorer incomplet (${ex.sec.join(', ')})`);
    if (vp === 'desktop' && ex.pr[0] < w * 0.6) fail.push(`${tag} : le panneau n'est pas latéral (${ex.pr.map(Math.round).join(',')})`);
    if (vp === 'mobile') {
      if (ex.pr[0] < 0 || ex.pr[2] > w || ex.pr[3] > h) fail.push(`${tag} : le tiroir sort de l'écran (${ex.pr.map(Math.round).join(',')})`);
      if (ex.pr[3] - ex.pr[1] > h * 0.5) fail.push(`${tag} : tiroir intermédiaire trop haut (${Math.round((ex.pr[3] - ex.pr[1]) / h * 100)} %)`);
      if (ex.snap !== '1') fail.push(`${tag} : le tiroir ne s'ouvre pas à l'état intermédiaire (${ex.snap})`);
      if (ex.adv) fail.push(`${tag} : les commandes avancées sont visibles à l'état intermédiaire`);
      await p.click('.cv-cb-expand', { force: true });
      await p.waitForFunction(() => document.querySelector('.cv-cb-panel').dataset.snap === '2', null, { timeout: 5000 }).catch(() => fail.push(`${tag} : le tiroir ne passe pas à l'état étendu`));
      await p.click('.cv-cb-expand', { force: true });
      await p.waitForFunction(() => document.querySelector('.cv-cb-panel').dataset.snap === '1', null, { timeout: 5000 }).catch(() => fail.push(`${tag} : le tiroir ne revient pas à l'état intermédiaire`));
    }
    // fermeture du panneau en capsule, puis réouverture par la capsule
    await p.keyboard.press('Escape');
    await p.waitForFunction(() => !document.querySelector('.cv-cb-panel').classList.contains('is-open'), null, { timeout: 5000 }).catch(() => fail.push(`${tag} : Échap ne referme pas le panneau`));
    const cp = await p.evaluate(() => { const r = document.querySelector('.cv-cb-cap').getBoundingClientRect(); return { zoom: !!document.querySelector('.cv-zoom'), box: [r.left, r.right, r.bottom, r.height] }; });
    if (!cp.zoom) fail.push(`${tag} : le premier Échap ferme toute la vue au lieu du seul panneau`);
    if (cp.box[0] < -1 || cp.box[1] > w + 1 || cp.box[2] > h + 1) fail.push(`${tag} : capsule hors de l'écran (${cp.box.map(Math.round).join(',')})`);
    if (vp === 'mobile' && cp.box[3] < 44) fail.push(`${tag} : capsule trop basse pour le tactile (${Math.round(cp.box[3])}px)`);
    let reopened = false; for (let k = 0; k < 3 && !reopened; k++) { await p.click('.cv-cb-more', { force: true }); reopened = await p.waitForSelector('.cv-cb-panel.is-open', { timeout: 6000 }).then(() => true).catch(() => false); }
    if (!reopened) fail.push(`${tag} : le panneau ne se rouvre pas par la capsule`);
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/${slug}-${vp}-1-explorer.png` });
    // inspection
    await clickText(p, 'Séparer'); await sleep(400); await clickText(p, 'Rassembler'); await clickText(p, 'Ensemble'); await sleep(300);
    // démonstration guidée : légende, temps qui avance, pause, reprise
    if (!(await clickText(p, 'Lancer la démonstration'))) fail.push(`${tag} : commande « Lancer la démonstration » absente`);
    await p.waitForFunction(() => /Étape \d+ \/ \d+/.test(document.querySelector('.cv-zoom-cap')?.textContent || ''), null, { timeout: 20000 }).catch(() => fail.push(`${tag} : légende de démonstration absente`));
    const s0 = await capStep(p);
    if (s0) {
      const moved = await p.waitForFunction((a) => { const m = (document.querySelector('.cv-zoom-cap')?.textContent || '').match(/Étape (\d+) \//); return m && +m[1] !== a; }, s0[0], { timeout: 45000 }).then(() => true).catch(() => false);
      if (!moved && s0[1] > 1) fail.push(`${tag} : la démonstration n'avance pas (étape ${s0[0]} / ${s0[1]} figée)`);
      await p.click('.cv-cb-play', { force: true });
      await p.waitForFunction(() => /Reprendre/.test(document.querySelector('.cv-cb-play')?.getAttribute('aria-label') || ''), null, { timeout: 8000 }).catch(() => fail.push(`${tag} : la pause n'est pas effective`));
      const q1 = await capStep(p); await sleep(2500); const q2 = await capStep(p);
      if (JSON.stringify(q1) !== JSON.stringify(q2)) fail.push(`${tag} : la pause ne fige pas la démonstration (${q1} -> ${q2})`);
      await p.click('.cv-cb-play', { force: true });
      await p.waitForFunction(() => /pause/i.test(document.querySelector('.cv-cb-play')?.getAttribute('aria-label') || ''), null, { timeout: 8000 }).catch(() => fail.push(`${tag} : la reprise n'est pas effective`));
      if (q2 && q2[0] < q2[1]) {
        const resumed = await p.waitForFunction((a) => { const m = (document.querySelector('.cv-zoom-cap')?.textContent || '').match(/Étape (\d+) \//); return m && +m[1] !== a; }, q2[0], { timeout: 45000 }).then(() => true).catch(() => false);
        if (!resumed) fail.push(`${tag} : la reprise ne relance pas la démonstration`);
      }
    }
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/${slug}-${vp}-2-demo.png` });
    // sortie, puis réouverture
    await leave(p, tag, slug);
    if (await explore(p, slug, `${tag} (réouverture)`)) await leave(p, `${tag} (réouverture)`, slug);
    if (p.__errs.length) fail.push(`${tag} : erreurs de page : ${p.__errs.slice(0, 2).join(' | ')}`);
    log(fail.some((f) => f.startsWith(tag)) ? 'ÉCHEC ' : 'ok    ', tag);
    await p.context().close();
  }
}
// 2. mouvements réduits : Explorer s'ouvre, commandes ouvertes, aucune démonstration lancée ; 3. grand écran : tout tient
for (const [w, h, reduced, name] of [[1440, 900, true, 'reduced'], [1920, 1080, false, '1920']]) {
  const p = await home(w, h, reduced);
  for (const slug of PAGES.filter((s) => !only || s === only)) {
    const tag = `${slug} ${name}`;
    if (!(await explore(p, slug, tag))) continue;
    await p.waitForSelector('.cv-cb-panel.is-open', { timeout: 30000 }).catch(() => fail.push(`${tag} : les commandes ne s'ouvrent pas`));
    const r = await p.evaluate(() => { const z = document.querySelector('.cv-zoom').getBoundingClientRect(), pn = document.querySelector('.cv-cb-panel').getBoundingClientRect(); return { cap: !!document.querySelector('.cv-zoom-cap'), z: [z.left, z.top, z.right, z.bottom], pn: [pn.left, pn.top, pn.right, pn.bottom] }; });
    if (reduced && r.cap) fail.push(`${tag} : une démonstration démarre en mouvements réduits`);
    if (r.z[0] < -2 || r.z[2] > w + 2 || r.pn[0] < -2 || r.pn[2] > w + 2 || r.pn[3] > h + 2) fail.push(`${tag} : la vue agrandie déborde (${[...r.z, ...r.pn].map(Math.round).join(',')})`);
    await leave(p, tag, slug);
    log(fail.some((f) => f.startsWith(tag)) ? 'ÉCHEC ' : 'ok    ', tag);
  }
  if (p.__errs.length) fail.push(`${name} : erreurs de page : ${p.__errs.slice(0, 2).join(' | ')}`);
  await p.context().close();
}
await b.close(); srv.close();
if (fail.length) { console.error('\n' + fail.join('\n')); process.exit(1); }
log(`\nonze machines (${HOME}) : Explorer (vue modale, panneau latéral / tiroir à crans, capsule, inspection), démonstration guidée (légende, temps, pause, reprise), sortie avec retour du focus, réouverture, mouvements réduits, grand écran : ok`);
