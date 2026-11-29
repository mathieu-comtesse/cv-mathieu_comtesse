import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PACKAGE || 'playwright');
const base=process.env.CINEMA_URL || 'http://127.0.0.1:8796';
const dir='test-results/cinema';
await fs.mkdir(dir,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || undefined});
const report=[];
try {
  for(const [width,height] of [[1440,900],[1920,1080],[390,844]]){
    const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',hasTouch:width===390});
    const p=await ctx.newPage();
    const errors=[],failures=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)failures.push([r.status(),new URL(r.url()).pathname]);});
    await p.goto(base+'/');
    const links=p.locator('#chapters a');
    await p.waitForFunction(()=>document.querySelectorAll('#chapters a').length===11);
    assert.equal(await p.locator('h1').first().textContent(),'Mathieu Comtesse');
    if(width===390) await p.locator('#menu-toggle').tap();
    await p.screenshot({path:path.join(dir,width+'-sommaire.png')});
    await links.first().focus();
    await p.keyboard.press('ArrowDown');
    assert.match(await p.locator(':focus').getAttribute('href'),/maintenance/);
    await p.keyboard.press('Enter');
    await p.waitForSelector('.project-line');
    await p.locator('.project-line').first().click();
    await p.waitForSelector('#details h2');
    await p.locator('#details .action').click();
    await p.waitForSelector('#viewer[open] iframe');
    await p.locator('#exit-viewer').click();
    assert.equal(await p.locator('#player iframe').count(),0);
    await p.goBack();
    await p.waitForSelector('.project-line');
    let checked=0;
    const ids=await links.evaluateAll(as=>as.map(a=>a.hash));
    for(const id of ids){
      await p.evaluate(hash=>location.hash=hash,id);
      await p.waitForFunction(hash=>document.querySelector('#chapters [aria-current]')?.hash===hash,id);
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,id);
      const works=await p.locator('.project-line').evaluateAll(as=>as.map(a=>a.hash));
      for(const work of works){
        await p.evaluate(hash=>location.hash=hash,work);
        await p.waitForSelector('#details h2');
        assert.ok(await p.locator('#details dd').count()>=1);
        checked++;
      }
    }
    assert.ok(checked>=23);
    await p.goto(base+'/cinema/#article-immobilisme');
    await p.waitForSelector('.essay-reading');
    const figures=await p.locator('.essay-reading figure').count();
    await p.goto(base+'/cinema/#sidekick');
    await p.waitForSelector('.project-line');
    assert.match(await p.locator('h1').innerText(),/maintenance/i);
    const pdf=await ctx.request.head(base+'/assets/cv-ats-mathieu-comtesse.pdf');assert.equal(pdf.status(),200);
    await p.screenshot({path:path.join(dir,width+'-maintenance.png')});
    report.push({width,height,mode:'DOM, mouvement réduit',chapters:ids.length,projects:checked,articleFigures:figures,errors,failures});
    await ctx.close();
  }
} finally {
  await browser.close();
  await fs.writeFile(path.join(dir,'navigation.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify(report));
}
assert.ok(report.every(row=>!row.errors.length && !row.failures.length));
