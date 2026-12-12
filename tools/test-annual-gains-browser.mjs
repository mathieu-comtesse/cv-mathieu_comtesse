import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {existsSync,readFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_PACKAGE?pathToFileURL(process.env.PLAYWRIGHT_PACKAGE).href:'playwright');
const root=fileURLToPath(new URL('../',import.meta.url)),output=path.resolve(root,process.env.SCENE_TEST_OUTPUT||'test-results');await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_EXECUTABLE,args:['--enable-webgl',process.platform==='win32'?'--use-angle=d3d11':'--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const context=await browser.newContext({viewport:{width:1440,height:900}}),page=await context.newPage(),errors=[];
page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE_ERROR',e.message);});
page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log('CONSOLE_ERROR',m.text());}});
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.glb':'model/gltf-binary','.svg':'image/svg+xml','.mp3':'audio/mpeg'};
/* Page qui porte le bilan des gains. Historique : accueil.html (tirelire), puis gains.html (tirelire et bilan, js/home.js), supprimée par main (f1769fb, 28/11/2026).
   Contrat actuel : l'accueil Fall 26 (classique.html sur la branche BUILD.md, index.html sinon) porte, dans #work, la console des gains (js/gains-console.js). */
const HOME=['classique.html','index.html'].find(f=>existsSync(path.join(root,f))&&/startGains|gains-dashboard/.test(readFileSync(path.join(root,f),'utf8')));
if(!process.env.SCENE_PUBLIC_URL)await context.route('http://scene.test/**',async route=>{const u=new URL(route.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname==='/'?'/'+HOME:u.pathname));try{await route.fulfill({body:await readFile(f),contentType:types[path.extname(f)]||'application/octet-stream'});}catch{await route.fulfill({status:404,body:u.pathname});}});
/* Valeurs attendues : même source que la page (js/annual-gains.js). */
const G=await import(pathToFileURL(path.join(root,'js/annual-gains.js')).href);
const fr=(v,d=0)=>v.toLocaleString('fr-FR',{maximumFractionDigits:d}),norm=s=>s.replace(/[  ]/g,' ');
const mean=(row,unit='Hours')=>(row['min'+unit]+row['max'+unit])/2;
try{
 await page.goto(process.env.SCENE_PUBLIC_URL||'http://scene.test/');
 const box=page.locator('#work .gains-chart');await box.waitFor({timeout:90000});await box.scrollIntoViewIfNeeded();
 /* Retiré (la tirelire 3D n'est plus affichée nulle part depuis f1769fb : #work porte data-no-piggy, js/gains-dashboard.js rend la console) :
    modèle piggy-bank-user et pièce one-euro-coin-user.glb, pièces insérées (.pig-coin) et leur arrêt en mouvements réduits, règles « Tourner » / « Incliner »
    (rf-tabview, data-rotation, data-tilt), attribution CC BY 4.0 de la tirelire (le modèle n'est plus chargé).
    Contrat conservé et contrôlé sur la console : chiffres du bilan affichés et exacts, rythme d'une pièce de 1 € égal au calcul, jours travaillés et heures
    qui le modifient, unité et mois qui modifient l'affichage, absence de débordement à 320 / 768 / 1440 px, aucune erreur. */
 assert.equal(await page.locator('#work').getAttribute('data-no-piggy'),'','La console des gains est attendue à la place de la tirelire');
 const total=norm(await page.locator('[data-total]').innerText()),expectedTotal=fr(mean(G.ANNUAL_DECLARED),1)+' h / an';
 assert.equal(total,norm(expectedTotal),'Total annuel (volumes fournis) : '+total+' au lieu de '+expectedTotal);
 assert.match(norm(await page.locator('[data-other]').innerText()),/\d[\d ]* €$/,'Valeur en euros absente');
 assert.match(norm(await page.locator('.gains-hint').innerText()),new RegExp(fr(G.ANNUAL_RATE,2).replace(',','[,.]')+' € par heure'),'Base horaire absente du texte');
 const rhythm=async()=>Number((norm(await page.locator('[data-rhythm]').innerText()).match(/1 € toutes les (\d+[,.]\d+) s/)||[])[1]?.replace(',','.'));
 const expected=(days,hours)=>Number(G.euroCoinRhythm(G.ANNUAL_DECLARED,days,hours).secondsPerEuro.toFixed(2));
 assert.ok(Math.abs(await rhythm()-expected(225,7))<.011,'Le rythme d\'une pièce doit être celui calculé ('+(await rhythm())+' s au lieu de '+expected(225,7)+' s)');
 /* jours travaillés et heures par jour : le rythme suit */
 await page.locator('[data-pane="method"]').click();
 await page.evaluate(()=>{const i=document.querySelector('[data-days]');i.value=String(Number(i.value)-45);i.dispatchEvent(new Event('input',{bubbles:true}));});
 assert.ok(Math.abs(await rhythm()-expected(180,7))<.011,'Les jours travaillés doivent modifier le rythme ('+(await rhythm())+' s au lieu de '+expected(180,7)+' s)');
 await page.evaluate(()=>{const i=document.querySelector('[data-hours]');i.value='8';i.dispatchEvent(new Event('input',{bubbles:true}));});
 assert.ok(Math.abs(await rhythm()-expected(180,8))<.011,'Les heures par jour doivent modifier le rythme');
 /* unité et mois */
 await page.locator('[data-pane="projection"]').click();
 await page.selectOption('[data-unit]','Money');
 assert.match(norm(await page.locator('[data-total]').innerText()),/€ \/ an$/,'L\'unité Euros doit changer le total');
 await page.evaluate(()=>{const m=document.querySelector('[data-month]');m.value='6';m.dispatchEvent(new Event('input',{bubbles:true}));});
 assert.match(norm(await page.locator('[data-amount]').innerText()),/^Mois 6 · /,'Le mois choisi doit être affiché');
 assert.equal(norm(await page.locator('[data-month-value]').innerText()),'6 / 12');
 for(const width of [320,768,1440]){
  await page.setViewportSize({width,height:1000});await box.scrollIntoViewIfNeeded();await page.waitForTimeout(200);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Page overflows at '+width);
  const b=await box.boundingBox();assert.ok(b.x>=-1&&b.x+b.width<=width+1,'La console déborde à '+width+' px');
  await page.screenshot({path:path.join(output,'gains-'+width+'.png'),timeout:120000});
 }
 assert.deepEqual(errors,[]);
 await writeFile(path.join(output,'gains-validation.json'),JSON.stringify({home:HOME,total,errors},null,2));
 console.log('GAINS_CONSOLE_RESPONSIVE_OK');
}finally{await browser.close();}
