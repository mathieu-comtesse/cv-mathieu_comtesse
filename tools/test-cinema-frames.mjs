import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE || 'playwright');
const phase=process.argv[2]||'port';
const dir='test-results/engine/'+phase;
await fs.mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome'});
const errors=[];
try {
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  page.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,260));});
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  await page.goto('http://127.0.0.1:8796/cinema/?engineTest=1&phase='+phase+'#prevention');
  await page.waitForFunction(()=>window.__cinemaTest,{},{timeout:15000});
  const info=await page.evaluate(()=>{
    const deck=window.__cinemaTest;
    const gl=deck.gfx.gl,ext=gl.getExtension('WEBGL_debug_renderer_info');
    return {renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),version:gl.getParameter(gl.VERSION),ids:deck.scenes.map(s=>s.id)};
  });
  for(const [i,id] of info.ids.entries()){
    if(i===0){await page.evaluate(async k=>window.__cinemaTest.test.seek(k,0,2),id);}
    else for(const progress of [0,.25,.5,.75,1]){
      await page.evaluate(async ([id,p])=>{await window.__cinemaTest.test.trans(id,p);window.__cinemaTest.gfx.gl.finish();},[id,progress]);
      await page.locator('#cinema').screenshot({path:dir+'/'+id+'-'+Math.round(progress*100)+'.png'});
    }
    await page.evaluate(async k=>window.__cinemaTest.test.seek(k,0,2),id);
    await page.locator('#cinema').screenshot({path:dir+'/'+id+'.png'});
  }
  await fs.writeFile(dir+'/report.json',JSON.stringify({...info,errors},null,2));
  assert.deepEqual(errors,[]);console.log(info);
} finally{await browser.close();}
