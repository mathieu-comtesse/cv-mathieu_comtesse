const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { createServer } = require('node:http');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };

async function run() {
  const server = createServer(async (req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');
    const file = path.resolve(root, '.' + decodeURIComponent(pathname)
      + (pathname.endsWith('/') ? 'index.html' : ''));
    if (!file.startsWith(root + path.sep)) return res.writeHead(404).end();
    try {
      const body = await fs.readFile(file);
      res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' }).end(body);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const origin = 'http://127.0.0.1:' + server.address().port;
  const errors = [], startup = [];
  let browser;
  try {
    browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.setDefaultTimeout(45000);
    // The test drives the normal scene at fixed steps. Leave the automatic render loop idle during setup.
    await page.addInitScript(() => {
      const frame = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = () => 0;
      window.restoreSceneAnimationFrame = () => { window.requestAnimationFrame = frame; };
    });
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (message) => { if (message.type() === 'error') startup.push(message.text()); });
    page.on('response', (res) => { if (res.status() >= 400) startup.push(res.status() + ' ' + res.url()); });
    try {
      await page.goto(origin + '/thaleolithic/?capture&q=4', { waitUntil: 'domcontentloaded' });
      const deadline = Date.now() + 120000;
      let ready = false;
      while (!ready && !errors.length && Date.now() < deadline) {
        ready = await page.evaluate(() => Boolean(window.__thaleo && window.__papercraft));
        if (!ready) await new Promise((resolve) => setTimeout(resolve, 250));
      }
      assert(ready, 'Initialisation de la scène incomplète');
      const rendered = await page.evaluate(() => {
        window.restoreSceneAnimationFrame();
        const { renderer } = window.__thaleo.world.H;
        const gl = renderer.getContext();
        window.__papercraft.step(0.1, 20);
        return gl instanceof WebGL2RenderingContext && !gl.isContextLost() && renderer.info.render.frame > 0;
      });
      assert(rendered, 'Aucune image WebGL calculée');
    } catch (error) {
      const status = await page.evaluate(() => ({ game: !!window.__thaleo, renderer: !!window.__papercraft, canvases: document.querySelectorAll('canvas').length }));
      throw new Error('Démarrage WebGL impossible : ' + JSON.stringify({ status, errors, startup }), { cause: error });
    }

    await page.evaluate(async () => {
      const {world,campaign,nav}=window.__thaleo;
      const title=document.getElementById('intro');
      title.hidden=false;
      const before=campaign.state.wallSeconds;
      window.__papercraft.step(.3,20);
      if (campaign.state.wallSeconds!==before) throw Error('Temps consommé sur le titre');
      title.hidden=true;
      await nav.shoot();
      if (!nav.map.image) throw Error('Le fond du village est vide');
      title.hidden=false;
    });
    await page.locator('#relief-start').click();
    assert.equal(await page.locator('#relief details').count(),1);
    await page.locator('[data-do="exam"]').click();
    assert.equal(await page.locator('#relief details').count(),0);
    assert.equal(await page.locator('#relief .rel-map button').count(),6);
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(()=>window.__thaleo.world.H.training),false);
    await page.locator('#play').click();
    await page.locator('#cine').waitFor({state:'visible'});
    await page.locator('#cine-skip').click();
    await page.locator('#cine').waitFor({state:'hidden'});
    async function approach(site) {
      await page.evaluate((id) => {
        const { world } = window.__thaleo;
        const { x, z } = world.SITES[id];
        world.H.placeHero(x + 1, z + 1);
        window.__papercraft.step(0.1, 20);
      }, site);
      await page.locator('#prompt').click();
      await page.getByRole('button', { name: 'Commencer', exact: true }).click();
      await page.locator('#panel.context-board').waitFor();
      await page.evaluate(() => window.__papercraft.step(1.25, 30));
    }

    async function checkFrame(site, offset, anchor) {
      const actual = await page.evaluate(() => window.__thaleo.world.H.target.z);
      const expected = await page.evaluate(({ site: id, offset: shift }) => window.__thaleo.world.SITES[id].z + shift, { site, offset });
      assert(Math.abs(actual - expected) < 0.1, site + ' : la caméra doit rejoindre le cadrage d’épreuve');
      const result = await page.evaluate(({ site: id, anchor: [x, y, z] }) => {
        const { world } = window.__thaleo, { H } = world, s = world.SITES[id];
        const point = new H.THREE.Vector3(s.x + x, y, s.z + z).project(H.camera);
        const pixelX = (point.x + 1) * innerWidth / 2, pixelY = (1 - point.y) * innerHeight / 2;
        return { pixelX, pixelY, width: innerWidth, panelTop: document.querySelector('#panel').getBoundingClientRect().top };
      }, { site, anchor });
      const { pixelX, pixelY, width, panelTop } = result;
      if (process.env.THALEOLITHIC_SCENE_SHOTS) {
        const directory = process.env.THALEOLITHIC_SCENE_SHOTS;
        await fs.mkdir(directory, { recursive: true });
        await page.screenshot({ path: path.join(directory, site + '.png') });
      }
      assert(pixelX > 0 && pixelX < width && pixelY > 0 && pixelY < panelTop,
        site + ' : le point d’intérêt doit rester au-dessus du plateau ' + JSON.stringify(result));
      console.log(site, result);
    }

    await approach('aurelien');
    await checkFrame('aurelien', 7, [-1.4, 1, -0.5]);
    const round = await page.evaluate(() => {
      const { campaign } = window.__thaleo, { ids } = campaign.progress('V17_SWOT').sort;
      return ids.map((id) => [id, campaign.current.cards.find((card) => card.id === id).correct]);
    });
    for (const [id, category] of round) {
      await page.locator('[data-context-card="' + id + '"]').click();
      await page.locator('[data-category="' + category + '"] .context-target').click();
    }
    await page.getByRole('button', { name: 'Vérifier les paniers' }).click();
    await page.getByRole('button', { name: 'Continuer', exact: true }).click();
    const returned = await page.evaluate(() => {
      window.__papercraft.step(1, 30);
      const { world } = window.__thaleo;
      return world.H.view.dist > 50 && !world.people.aurelien.busy;
    });
    assert(returned, 'Aurélien : caméra et personnage libérés après l’épreuve');
    await approach('lorette');
    await checkFrame('lorette', 11, [0, 1.4, 0]);
    const witnesses = page.locator('.parties-listen');
    await witnesses.first().click();
    await page.locator('.parties-pick').first().click();
    await page.locator('.parties-link').click();
    await page.locator('.parties-threads path').waitFor({ state: 'attached' });
    assert.equal(await page.locator('.parties-threads path').count(), 1);
    await page.getByRole('button', { name: 'Fermer', exact: true }).click();
    await page.evaluate(() => {
      const { campaign, world } = window.__thaleo;
      // Enter at the chapter checkpoint after the previously tested scenes.
      const goals = campaign.data.quests.slice(0, campaign.data.quests.findIndex((q) => q.id === 'V17_OPERATIONS'));
      for (const id of goals.flatMap((quest) => quest.actionIds)) {
        if (!campaign.state.done.includes(id)) campaign.state.done.push(id);
      }
      campaign.state.flags['verified:M_V_ABRI'] = true;
      campaign.state.flags['cine:GRAVURE'] = campaign.state.flags['cine:C02'] = true;
      const { x, z } = world.SITES.nork;
      if (!world.H.placeHero(x + 1, z + 1)) throw new Error('Dylan ne peut pas atteindre Ouways');
      window.__papercraft.step(1, 25);
    });
    await page.locator('#prompt').click();
    await page.evaluate(() => {
      const { cinema } = window.__thaleo;
      // The checkpoint may unfold houses for earlier quests that the fixture has marked complete.
      for (let i = 0; i < 10 && cinema.playing; i++) cinema.stop();
    });
    await page.locator('#cine').waitFor({ state: 'hidden' });
    await page.getByRole('button', { name: 'Commencer', exact: true }).click();
    await page.locator('.survey-sectors [data-site="foyer"]').click();
    assert.equal(await page.locator('.survey-sectors [data-site="foyer"]').getAttribute('aria-pressed'), 'true');
    assert.equal(await page.evaluate(() => window.__thaleo.world.guide), 'foyer');
    await page.evaluate(async () => {
      const { surveyPoint } = await import('/thaleolithic/field-survey.js');
      const { world } = window.__thaleo;
      const { x, z } = surveyPoint('difference1', world.SITES);
      if (!world.H.placeHero(x - 0.9, z + 1.1)) throw new Error('Dylan ne peut pas atteindre le foyer');
      window.__papercraft.step(1, 25);
    });
    const fieldPin = page.locator('[data-observation="difference1"]');
    assert(await fieldPin.isVisible() && await fieldPin.isEnabled(), 'Le foyer doit être repérable dans le village');
    if (process.env.THALEOLITHIC_SCENE_SHOTS) {
      await page.screenshot({ path: path.join(process.env.THALEOLITHIC_SCENE_SHOTS, 'ouways-tournee.png') });
    }
    await fieldPin.click();
    assert(await page.getByRole('heading', { name: 'Feu dans la tente', exact: true }).isVisible());
    await page.getByRole('button', { name: 'Retour sur le terrain' }).click();
    await page.evaluate(() => window.__papercraft.step(1, 25));
    await page.keyboard.press('e');
    assert(await page.getByRole('heading', { name: 'Feu dans la tente', exact: true }).isVisible());
    assert.equal(await page.getByRole('button', { name: 'Inscrire au registre', exact: true }).count(), 0);
    await page.getByRole('button', { name: 'Village actuel', exact: true }).click();
    await page.evaluate(() => window.__papercraft.step(1.25, 30));
    await page.getByRole('button', { name: 'Laisser dans le décor', exact: true }).click();
    assert.equal(await page.evaluate(() => window.__thaleo.campaign.differencesStatus().found), 0);
    if (process.env.THALEOLITHIC_SCENE_SHOTS) {
      await page.screenshot({ path: path.join(process.env.THALEOLITHIC_SCENE_SHOTS, 'ouways-comparaison.png') });
    }
    await page.getByRole('button', { name: 'Inscrire au registre', exact: true }).click();
    assert.equal(await page.evaluate(() => window.__thaleo.campaign.differencesStatus().found), 1);
    await page.getByRole('button', { name: 'Fermer', exact: true }).click();
    await page.evaluate(() => window.__papercraft.step(1, 25));
    await page.locator('#prompt').click();
    assert.equal(await page.evaluate(() => window.__thaleo.campaign.differencesStatus().found), 1);
    await page.evaluate(() => {
      const { campaign } = window.__thaleo;
      for (const [i, card] of campaign.current.cards.entries()) {
        if (card.decoy || campaign.progress('V17_DIFFERENCES').answers.includes(card.id)) continue;
        campaign.observe(i);
        campaign.showDifferenceVersion('after');
        if (!campaign.submit(card.correct)) throw new Error('Repère non inscrit : ' + card.id);
      }
    });
    await page.getByRole('button', { name: 'Présenter le registre' }).click();
    assert(await page.evaluate(() => window.__thaleo.world.guide === 'nork' && window.__thaleo.campaign.nextAction() === 'V17_DIFFERENCES'));
    await page.evaluate(() => {
      const { world } = window.__thaleo;
      const { x, z } = world.SITES.nork;
      world.H.placeHero(x + 1, z + 1);
      window.__papercraft.step(0.1, 20);
    });
    await page.getByRole('button', { name: 'Présenter le registre' }).click();
    assert(await page.evaluate(() => window.__thaleo.campaign.verified('Registre de maîtrise opérationnelle')));
    await page.evaluate(() => {
      const { cinema } = window.__thaleo;
      for (let i = 0; i < 10 && cinema.playing; i++) cinema.stop();
    });
    await page.locator('#cine').waitFor({ state: 'hidden' });
    await page.evaluate(() => {
      const { world } = window.__thaleo;
      const { x, z } = world.SITES.foyer;
      world.H.placeHero(x + 2.8, z + 1.4);
      window.__papercraft.step(1, 25);
    });
    await page.locator('#prompt').click();
    await page.getByRole('button', { name: 'Commencer', exact: true }).click();
    const supplies = await page.evaluate(async () => {
      const { FIRE_SUPPLIES } = await import('/thaleolithic/fire-plan.js');
      return window.__thaleo.campaign.progress('V17_PREPARE_FIRE').firePlan.ids.map((id) => [id, FIRE_SUPPLIES[id].station]);
    });
    const [first, correct] = supplies[0], wrong = correct === 'alarm' ? 'aid' : 'alarm';
    const station = (id) => page.locator('[data-fire-station="' + id + '"]');
    const card = (id) => page.locator('[data-fire-supply="' + id + '"]');
    await card(first).dragTo(station(wrong));
    assert.equal(await page.evaluate((id) => window.__thaleo.campaign.progress('V17_PREPARE_FIRE').firePlan.positions[id], first), wrong);
    for (const [id, spot] of supplies.slice(1)) {
      await card(id).click();
      await station(spot).click();
    }
    await page.getByRole('button', { name: 'Vérifier le plan', exact: true }).click();
    assert.equal(await page.locator('.fire-plan-card.revise').count(), 1);
    await card(first).click();
    await station(correct).click();
    await page.getByRole('button', { name: 'Vérifier le plan', exact: true }).click();
    assert(await station('assembly').isDisabled());
    await station('alarm').click();
    assert(!await page.evaluate(() => window.__thaleo.campaign.verified('Plan d’urgence')));
    if (process.env.THALEOLITHIC_SCENE_SHOTS) {
      await page.screenshot({ path: path.join(process.env.THALEOLITHIC_SCENE_SHOTS, 'au-feu-preparation.png') });
    }
    await station('assembly').click();
    assert(await page.evaluate(() => window.__thaleo.campaign.verified('Plan d’urgence')));
    await page.getByRole('button', { name: 'Continuer', exact: true }).click();
    await page.evaluate(() => window.__papercraft.step(1, 25));
    await page.locator('#prompt').click();
    await page.getByRole('button', { name: 'Commencer', exact: true }).click();
    await page.evaluate(() => window.__papercraft.step(1, 25));
    assert(await page.evaluate(() => window.__thaleo.world.burn.lit.length > 0), 'Le feu doit être visible avant l’alerte');
    await page.getByRole('button', { name: 'Sonner la corne', exact: true }).click();
    const blocked = await page.evaluate(() => window.__thaleo.campaign.progress('V17_EVACUATION').evacuation.blocked);
    const safe = blocked === 'west' ? 'east' : 'west';
    await page.locator('[data-evacuation-route="' + blocked + '"]').click();
    assert.equal(await page.evaluate(() => window.__thaleo.campaign.progress('V17_EVACUATION').evacuation.route), null);
    if (process.env.THALEOLITHIC_SCENE_SHOTS) {
      await page.screenshot({ path: path.join(process.env.THALEOLITHIC_SCENE_SHOTS, 'au-feu-passages.png') });
    }
    await page.locator('[data-evacuation-route="' + safe + '"]').click();
    await page.evaluate(async (side) => {
      const { EVACUATION_ROUTES } = await import('/thaleolithic/evacuation.js');
      const { world } = window.__thaleo;
      world.H.placeHero(...EVACUATION_ROUTES[side].point);
      window.__papercraft.step(0.35, 20);
      const { x, z } = world.SITES.rassemblement;
      world.H.placeHero(x, z);
      window.__papercraft.step(1, 25);
    }, safe);
    assert(await page.evaluate(() => window.__thaleo.world.evacuating), 'Les habitants doivent partir sur le parcours sélectionné');
    await page.getByRole('button', { name: 'Faire l’appel', exact: true }).first().click();
    assert(await page.evaluate(() => {
      const { campaign } = window.__thaleo;
      return campaign.progress('V17_EVACUATION').evacuation.reported.length > 0 && !campaign.verified('Liste de rassemblement');
    }), 'Un appel incomplet doit signaler les absences');
    if (process.env.THALEOLITHIC_SCENE_SHOTS) {
      await page.screenshot({ path: path.join(process.env.THALEOLITHIC_SCENE_SHOTS, 'au-feu-appel.png') });
    }
    const roster = await page.evaluate(() => {
      window.__papercraft.step(48, 20);
      return window.__thaleo.world.assemblyRoster();
    });
    assert.equal(roster.present.length, roster.expected.length,
      'Habitants encore en route : ' + roster.expected.filter((id) => !roster.present.includes(id)).join(', '));
    await page.getByRole('button', { name: 'Faire l’appel', exact: true }).first().click();
    assert(await page.evaluate(() => window.__thaleo.campaign.verified('Liste de rassemblement')), 'L’appel complet doit valider la preuve');
    await page.getByRole('button', { name: 'Continuer', exact: true }).click();
    await page.evaluate(() => {
      const { world } = window.__thaleo;
      const { x, z } = world.SITES.nork;
      world.H.placeHero(x + 1, z + 1);
      window.__papercraft.step(1, 25);
    });
    await page.locator('#prompt').click();
    await page.getByRole('button', { name: 'Commencer', exact: true }).click();
    const record = page.locator('.debrief-record');
    assert.match(await record.innerText(), /Absences signalées/);
    assert.match(await record.innerText(), /Passage enfumé proposé/);
    const cardChoice = (slot, card) => page.locator('[data-debrief-slot="' + slot + '"] [data-debrief-card="' + card + '"]');
    await cardChoice('action', 'ready').click();
    await cardChoice('lead', 'ready').click();
    await cardChoice('check', 'revise').click();
    await page.getByRole('button', { name: 'Tester la fiche' }).click();
    assert.equal(await page.locator('.debrief-hint').count(), 1);
    assert(!await page.evaluate(() => window.__thaleo.campaign.verified('Retour d’expérience de l’urgence')));
    await cardChoice('check', 'ready').click();
    await page.getByRole('button', { name: 'Tester la fiche' }).click();
    if (process.env.THALEOLITHIC_SCENE_SHOTS) {
      await page.screenshot({ path: path.join(process.env.THALEOLITHIC_SCENE_SHOTS, 'au-feu-debriefing.png') });
    }
    await page.getByRole('button', { name: 'Inscrire l’amélioration' }).click();
    assert(await page.evaluate(() => window.__thaleo.campaign.verified('Retour d’expérience de l’urgence')));
    await page.evaluate(() => {
      const { cinema } = window.__thaleo;
      for (let i = 0; i < 10 && cinema.playing; i++) cinema.stop();
    });
    await page.locator('#cine').waitFor({ state: 'hidden' });
    await page.getByRole('button', { name: 'Continuer', exact: true }).click();
    assert(await page.evaluate(() => window.__thaleo.campaign.nextSite() === 'grand_menhir'));
    await approach('grand_menhir');
    const stone = (id) => page.locator('[data-performance-stone="' + id + '"]');
    const verdict = (id) => page.locator('[data-performance-verdict="' + id + '"]');
    const verify = page.getByRole('button', { name: 'Vérifier le classement', exact: true });
    assert(await verify.isDisabled());
    await stone('pace').focus();
    await page.keyboard.press('Enter');
    assert.match(await page.locator('.performance-reading').innerText(), /Appel complet à \d+ s/);
    await verdict('met').click();
    for (const id of ['roster', 'route']) {
      await stone(id).click();
      await verdict('gap').click();
    }
    await stone('followup').click();
    await verdict('met').click();
    await verify.click();
    assert.equal(await page.locator('.performance-stone.revisit').count(), 1);
    assert(await verify.isDisabled());
    assert(!await page.evaluate(() => window.__thaleo.campaign.verified('Tableau des performances SST')));
    if (process.env.THALEOLITHIC_SCENE_SHOTS) {
      await page.screenshot({ path: path.join(process.env.THALEOLITHIC_SCENE_SHOTS, 'grand-menhir-releves.png') });
    }
    await verdict('pending').click();
    await verify.click();
    assert(await page.evaluate(() => window.__thaleo.campaign.verified('Tableau des performances SST')));
    await page.getByRole('button', { name: 'Continuer', exact: true }).click();
    await approach('alban');
    // Earlier chapters were skipped at the checkpoint. Record any missing evidence explicitly.
    const samples = await page.evaluate(() => {
      const { campaign } = window.__thaleo;
      return campaign.current.cards.map(({ id, requiredEvidence }) => [
        id, campaign.state.evidence.some((item) => item.id === requiredEvidence && item.stage === 3) ? requiredEvidence : 'missing',
      ]);
    });
    const source = (key) => page.locator('[data-audit-source="' + key + '"]');
    const criterion = (key) => page.locator('[data-audit-criterion="' + key + '"]');
    const auditCheck = page.getByRole('button', { name: 'Contrôler le dossier' });
    assert(await auditCheck.isDisabled());
    for (const [id, key] of samples) {
      await source(id === 'spirit5' ? 'missing' : key).click();
      await criterion(id).click();
    }
    await auditCheck.click();
    assert.equal(await page.locator('.audit-target.revisit').count(), 1);
    await source('Tableau des performances SST').dragTo(criterion('spirit5'));
    await auditCheck.click();
    assert.match(await page.locator('.audit-report').innerText(), /Demander un complément/);
    assert(!await page.evaluate(() => window.__thaleo.campaign.verified('Rapport d’audit des anciens')));
    if (process.env.THALEOLITHIC_SCENE_SHOTS) {
      await page.screenshot({ path: path.join(process.env.THALEOLITHIC_SCENE_SHOTS, 'alban-rapport.png') });
    }
    await page.getByRole('button', { name: 'Présenter les constats au conseil' }).click();
    assert(await page.evaluate(() => window.__thaleo.campaign.verified('Rapport d’audit des anciens')));
    await page.getByRole('button', { name: 'Continuer', exact: true }).click();
    await approach('grand_menhir');
    const project = (id) => page.locator('[data-review-project="' + id + '"]');
    const approve = page.getByRole('button', { name: 'Soumettre à Aurélien' });
    assert(await approve.isDisabled());
    const plan = await page.evaluate(() => window.__thaleo.campaign.progress('V17_REVIEW').review);
    assert.equal(plan.projects.audit.minimum, 2);
    assert.equal(plan.projects.drill.minimum, 2);
    for (const id of plan.order) {
      await project(id).locator('summary').click();
      const plus = project(id).locator('[data-change="1"]');
      for (let day = 0; day < plan.projects[id].minimum; day++) await plus.click();
    }
    await project('drill').locator('[data-change="1"]').click();
    assert.equal(await page.locator('.review-project.reinforced').count(), 1);
    if (process.env.THALEOLITHIC_SCENE_SHOTS) {
      await page.screenshot({ path: path.join(process.env.THALEOLITHIC_SCENE_SHOTS, 'revue-direction.png') });
    }
    await approve.click();
    assert.match(await page.locator('.review-decision').allTextContents().then((items) => items.join(' ')), /autre relève/);
    await page.getByRole('button', { name: 'Communiquer les décisions' }).click();
    assert(await page.evaluate(() => window.__thaleo.campaign.verified('Compte rendu de revue de direction')));
    await page.evaluate(() => {
      const { cinema } = window.__thaleo;
      for (let i = 0; i < 10 && cinema.playing; i++) cinema.stop();
    });
    await page.locator('#cine').waitFor({ state: 'hidden' });
    if (await page.evaluate(() => window.__thaleo.ui.mode === 'activity')) {
      await page.getByRole('button', { name: 'Continuer', exact: true }).click();
    }
    await approach('mathieu');
    const activate = (locator) => locator.click();
    const startCycle = () => approach('grand_menhir');
    const captureBoard = async (name) => {
      if (process.env.THALEOLITHIC_SCENE_SHOTS) {
        await page.screenshot({ path: path.join(process.env.THALEOLITHIC_SCENE_SHOTS, name + '.png') });
      }
    };
    const { solveTransport, solveCoverage } = await import('./thaleolithic-cycle-check.mjs');
    const transport = () => page.evaluate(() => window.__thaleo.campaign.progress('V17_CORRECTIVE').investigation);
    const tile = (cell) => page.locator('[data-tile="' + cell + '"]');
    const command = (name) => page.getByRole('button', { name, exact: true });
    await activate(command('Arrêter le transport et prendre en charge les personnes'));
    for (const id of ['team', 'risk', 'other']) await activate(page.locator('[data-inspect="' + id + '"]'));
    await activate(command('Tester les trajets'));
    assert.equal(await page.locator('.route-square.blocked').count(), 1);
    const initial = await transport();
    for (const cell of solveTransport(initial)) await activate(tile(cell));
    await activate(command('Tester les trajets'));
    assert((await transport()).tested);
    await captureBoard('transport');
    await activate(command('Transmettre les résultats'));
    await activate(command('Continuer'));
    await startCycle();
    const cycle = await page.evaluate(() => window.__thaleo.campaign.progress('V17_IMPROVE').cycle);
    assert(cycle.linked);
    const markers = solveCoverage(cycle);
    await activate(tile(markers[0]));
    await activate(command('Mesurer avec la relève'));
    assert.equal(await command('Partager le bilan et lancer le cycle').count(), 0);
    for (const cell of markers.slice(1)) await activate(tile(cell));
    await activate(command('Mesurer avec la relève'));
    await captureBoard('balises');
    await activate(command('Partager le bilan et lancer le cycle'));
    assert(await page.evaluate(() => window.__thaleo.campaign.state.ending && window.__thaleo.campaign.verified('Plan du prochain cycle')));
    assert.deepEqual(errors, []);
    console.log('PASS : WebGL, cadrages, repère terrain, comparaison, préparation sur plan, évacuation, retour d’expérience, classement des relevés, audit, revue, correction et amélioration continue.');
  } finally {
    await browser?.close();
    server.close();
  }
}

run().catch((error) => { console.error(error); process.exitCode = 1; });
