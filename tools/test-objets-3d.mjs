// Objets animés de l'accueil, contrôlés dans le temps (pas sur une capture fixe), tous les domaines Shopify bloqués :
//   hublot   : ouverture au clavier et au glisser, course du volet, lecture de la vidéo, fermeture, retour à l'état initial.
// Usage : node tools/test-objets-3d.mjs   (code de sortie 1 en cas d'échec). Rendu logiciel : aucune mesure de fluidité ici.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module';
const root = path.resolve(path.dirname(decodeURIComponent(process.platform === 'win32' ? new URL(import.meta.url).pathname.slice(1) : new URL(import.meta.url).pathname)), '..');
let chromium; { try { ({ chromium } = createRequire(root + '/')('playwright')); } catch { ({ chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright')); } }
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.webm': 'video/webm' };
const sert = (u, res) => { const f = path.join(root, decodeURIComponent(u.pathname)); if (fs.existsSync(f) && fs.statSync(f).isFile()) { res.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream', 'access-control-allow-origin': '*' }); fs.createReadStream(f).pipe(res); } else { res.writeHead(404); res.end(); } };
const srv = http.createServer((q, s) => sert(new URL(q.url, 'http://x'), s)).listen(0, '127.0.0.1'); await new Promise((r) => srv.listening ? r() : srv.once('listening', r)); const port = srv.address().port;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); p.setDefaultTimeout(120000);
await p.route('http://talas.test/**', (r) => { const f = path.join(root, decodeURIComponent(new URL(r.request().url()).pathname)); return fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });   // sans socket (pare-feu local)
await p.route(/shopify(cdn)?\.com/, (r) => r.abort());
await p.route('https://comtesse.me/**', (r) => { const u = new URL(r.request().url()), f = path.join(root, decodeURIComponent(u.pathname)); return fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ path: f }) : r.abort(); });
const erreurs = [], echecs = []; p.on('pageerror', (e) => erreurs.push(String(e.message).slice(0, 200)));
const verifie = (ok, texte) => { console.log((ok ? 'ok     ' : 'ÉCHEC  ') + texte); if (!ok) echecs.push(texte); };
await p.goto(`http://talas.test/index.html`, { waitUntil: 'load' });

/* ---- hublot ---- */
await p.evaluate(() => { const e = document.querySelector('#rf-win'); scrollTo(0, e.getBoundingClientRect().top + scrollY - 150); }); await p.waitForTimeout(1500);
const volet = () => p.evaluate(() => { const s = document.getElementById('rf-shutter'), g = document.getElementById('rf-grip'), v = document.getElementById('rf-win-video'), t = getComputedStyle(s).transform; return { y: t === 'none' ? 0 : Math.round(new DOMMatrixReadOnly(t).m42), pct: +g.getAttribute('aria-valuenow'), texte: g.getAttribute('aria-valuetext'), video: v ? !v.paused : null, h: s.getBoundingClientRect().height }; });
const depart = await volet(); verifie(depart.pct === 0 && depart.y === 0, `hublot fermé au départ (${depart.texte})`);
await p.focus('#rf-grip');
/* Mouvement du volet : la page n'affiche qu'environ une image toutes les deux secondes dans ce banc, le volet (450 ms) se termine donc
   entre deux images. On lit l'animation que le navigateur crée pour la transition, on la fige à mi-course et on lit la position. */
const mi = await p.evaluate(async () => { const s = document.getElementById('rf-shutter'); document.getElementById('rf-grip').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
  const a = s.getAnimations().find((x) => x.transitionProperty === 'transform'); if (!a) return { anim: false };
  const t = a.effect.getTiming(), d = typeof t.duration === 'number' ? t.duration : 0; a.pause(); a.currentTime = d / 2; const m = getComputedStyle(s).transform, y = m === 'none' ? 0 : Math.round(new DOMMatrixReadOnly(m).m42); a.play();
  return { anim: true, duree: d, courbe: t.easing, y }; });
await p.waitForTimeout(1200);
const ouvert = await volet();
verifie(ouvert.pct === 100 && ouvert.y < -50, `ouverture au clavier : volet à ${ouvert.y} px (${ouvert.texte})`);
verifie(mi.anim && Math.abs(mi.duree - 450) < 1 && mi.y < 0 && mi.y > ouvert.y, `mouvement du volet progressif : transition de ${mi.duree} ms (${mi.courbe}), à mi-course ${mi.y} px pour ${ouvert.y} px en fin`);
verifie(ouvert.video !== false, `vidéo du paysage ${ouvert.video === null ? 'absente' : 'en lecture'} une fois ouvert`);
await p.keyboard.press('ArrowDown'); await p.waitForTimeout(1200); const ferme = await volet();
verifie(ferme.pct === 0 && ferme.y === 0 && ferme.video !== true, `fermeture au clavier : retour à ${ferme.y} px, vidéo en pause`);
const bo = await p.locator('#rf-shutter').boundingBox(), cx = bo.x + bo.width / 2, cy = bo.y + bo.height * 0.7;
await p.mouse.move(cx, cy); await p.mouse.down(); for (let k = 1; k <= 10; k++) { await p.mouse.move(cx, cy - k * bo.height * 0.06); await p.waitForTimeout(30); } const enCours = await volet(); await p.mouse.up(); await p.waitForTimeout(1200);
const glisse = await volet();
verifie(enCours.y < -20 && glisse.pct === 100, `glisser au pointeur : le volet suit (${enCours.y} px en cours), puis s'ouvre en entier`);
await p.mouse.move(cx, bo.y + 20); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(1200);
const fin = await volet(); verifie(fin.pct === 0 && fin.y === depart.y, `un clic referme : état initial retrouvé (${fin.texte})`);
verifie(erreurs.length === 0, `aucune erreur de page (${erreurs.length}) ${erreurs.slice(0, 2).join(' | ')}`);
await b.close(); srv.close();
console.log(echecs.length ? `\n${echecs.length} échec(s)` : '\nPASS : hublot contrôlé dans le temps'); process.exit(echecs.length ? 1 : 0);
