// Le menu historique est rendu isolément, avec ses propres règles de mise en page.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE || 'playwright');
const base=process.env.CINEMA_URL || 'http://127.0.0.1:8796';
const source=execFileSync('git',['show','cd7de8ba82145f9a42ab22399017057cc40e61d0:index.html'],{encoding:'utf8',maxBuffer:12000000});
const nav=source.match(/<nav aria-label="Sections" class="relative h-full">[\s\S]*?<\/nav>/)?.[0];
const fonts=[...source.matchAll(/@font-face\{font-family:"JetBrains Mono"[^}]+\}/g)].map(m=>m[0]).join('');
assert.ok(nav);
const out='test-results/cinema';
await fs.mkdir(out,{recursive:true});
const b=await chromium.launch({executablePath:process.env.CHROME_PATH || undefined});
try {
  const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  await p.goto(base+'/cinema/#maintenance');
  const actual=p.locator('.branch-nav');await actual.locator('li').first().waitFor();
  const bounds=await actual.boundingBox();
  await p.evaluate(()=>document.fonts.ready);
  const reference=await b.newPage({viewport:{width:1440,height:900}});
  await reference.route('**/menu-base',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><style>'+fonts+'</style><link rel="stylesheet" href="/refonte/site.css"><div id="source" class="font-mono text-hero-tagline" style="background:#162022;color:white;--curve-start:14ch;--curve-width:calc(100% - var(--curve-start) - 1ch);width:'+bounds.width+'px;height:'+bounds.height+'px;">'+nav+'</div>'}));
  await reference.goto(base+'/menu-base'); await reference.evaluate(()=>document.fonts.ready);
  async function metrics(container) {
    return container.evaluate(parent=>Array.from(parent.querySelectorAll('a'),a=>{
      const r=a.getBoundingClientRect(),pt=a.querySelector('.hero-nav-point').getBoundingClientRect();
      return {x:(pt.x+pt.width/2-r.x)/r.width,y:(pt.y+pt.height/2-r.y)/r.height,font:getComputedStyle(a).font,curve:getComputedStyle(a.querySelector(".hero-nav-point")).left,easing:getComputedStyle(a).transitionTimingFunction};
    }));
  }
  const original=reference.locator('#source');
  const before=await metrics(original),after=await metrics(actual);
  const errorPx=Math.max(...before.map(({x},i)=>Math.abs(x-after[i].x)*bounds.width));
  await fs.writeFile(out+'/menu.json',JSON.stringify({bounds,before,after,errorPx},null,2));
  await original.screenshot({path:out+'/menu-original.png'});
  await actual.screenshot({path:out+'/menu-porte.png'});
  assert.equal(before.length,11);assert.equal(after.length,11);
  assert.ok(errorPx<2,'écart des repères en pixels : '+errorPx);
  assert.deepEqual(before.map(i=>i.easing),after.map(i=>i.easing));
  console.log('11 repères, écart maximal horizontal '+errorPx.toFixed(2)+' px ; courbe de transition conservée.');
} finally {await b.close();}
