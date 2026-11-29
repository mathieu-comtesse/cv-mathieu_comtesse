import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
import {records} from '../cinema/content/records.js';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE || 'playwright');
const base=process.env.CINEMA_URL || 'http://127.0.0.1:8796';
const dir='cinema/content/machines';
await fs.mkdir(dir,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || undefined,args:['--enable-unsafe-swiftshader']});
try {
  for(const {machine} of records.filter(r=>r.machine)){
    const page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'});
    await page.goto(base+'/cinema/content/machine.html?model='+encodeURIComponent(machine));
    await page.addStyleTag({content:'html,body,.stage{background:transparent}footer{display:none}body{display:block}.stage{height:100%}'});
    const canvas=page.locator('canvas[data-ready]');
    await canvas.waitFor({timeout:20000});
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const png=await canvas.screenshot({omitBackground:true});
    const webp=await page.evaluate(async input=>{
      const img=new Image();img.src='data:image/png;base64,'+input;await img.decode();
      const out=document.createElement('canvas');out.width=img.width;out.height=img.height;
      const ctx=out.getContext('2d');
      ctx.drawImage(img,0,0);
      const data=ctx.getImageData(0,0,out.width,out.height).data;
      let left=out.width,right=0,top=out.height,bottom=0;
      for(let y=0;y<out.height;y++) for(let x=0;x<out.width;x++){
        if(data[(y*out.width+x)*4+3]<150) continue;
        left=Math.min(left,x);right=Math.max(right,x);
        top=Math.min(top,y);bottom=Math.max(bottom,y);
      }
      const pad=16;
      const crop=document.createElement('canvas');
      crop.width=right-left+1+2*pad;crop.height=bottom-top+1+2*pad;
      crop.getContext('2d').drawImage(out,pad-left,pad-top);
      return crop.toDataURL('image/webp',.96).split(',')[1];
    },png.toString('base64'));
    await fs.writeFile(dir+'/'+machine+'.webp',Buffer.from(webp,'base64'));
    await page.close();
  }
} finally{await browser.close();}
