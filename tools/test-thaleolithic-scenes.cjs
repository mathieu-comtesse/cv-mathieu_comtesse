const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const origin = 'http://thaleolithic.test';
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };

async function run() {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.setDefaultTimeout(45000);
    page.on('pageerror', (err) => errors.push(err.message));
    await page.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      const file = path.resolve(root, '.' + decodeURIComponent(url.pathname)
        + (url.pathname.endsWith('/') ? 'index.html' : ''));
      if (!file.startsWith(root + path.sep)) return route.fulfill({ status: 404 });
      try {
        return await route.fulfill({ contentType: mime[path.extname(file)] || 'application/octet-stream', body: await fs.readFile(file) });
      } catch {
        return route.fulfill({ status: 404 });
      }
    });
    try {
      await page.goto(origin + '/thaleolithic/?capture&q=4', { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => window.__thaleo?.world.H.renderer.info.render.calls > 0, { timeout: 90000 });
    } catch (error) {
      throw new Error('Démarrage WebGL impossible : ' + errors.join(' | '), { cause: error });
    }

    async function approach(site) {
      await page.evaluate((id) => {
        const { world } = window.__thaleo;
        const { x, z } = world.SITES[id];
        world.H.placeHero(x + 1, z + 1);
      }, site);
      await page.locator('#prompt').click();
      await page.getByRole('button', { name: 'Commencer', exact: true }).click();
      await page.locator('#panel.context-board').waitFor();
    }

    async function checkFrame(site, offset, anchor) {
      await page.waitForFunction(({ site: id, offset: shift }) => {
        const { world } = window.__thaleo;
        return Math.abs(world.H.target.z - world.SITES[id].z - shift) < 0.1;
      }, { site, offset });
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
    await page.waitForFunction(() => {
      const { world } = window.__thaleo;
      return world.H.view.dist > 50 && !world.people.aurelien.busy;
    });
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
    await browser.close();
  }
}

run().catch((error) => { console.error(error); process.exitCode = 1; });
