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
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (message) => { if (message.type() === 'error') startup.push(message.text()); });
    page.on('response', (res) => { if (res.status() >= 400) startup.push(res.status() + ' ' + res.url()); });
    try {
      await page.goto(origin + '/thaleolithic/?capture&q=4', { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => window.__thaleo && window.__papercraft, undefined, { timeout: 90000, polling: 250 });
      const rendered = await page.evaluate(() => {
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
    assert.deepEqual(errors, []);
    console.log('PASS : WebGL, fenêtres et retour caméra des deux épreuves.');
  } finally {
    await browser?.close();
    server.close();
  }
}

run().catch((error) => { console.error(error); process.exitCode = 1; });
