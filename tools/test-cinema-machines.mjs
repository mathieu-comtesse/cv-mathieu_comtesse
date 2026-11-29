import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
import {records} from '../cinema/content/records.js';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE || 'playwright');
const base=process.env.CINEMA_URL || 'http://127.0.0.1:8796';
const out='test-results/cinema';
await fs.mkdir(out,{recursive:true});
const b=await chromium.launch({executablePath:process.env.CHROME_PATH || undefined,args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const results=[];
try {
  for(const item of records.filter(item=>item.machine)) {
    const p=await b.newPage({viewport:{width:1210,height:663},reducedMotion:'reduce'});
    const requests=[];
    p.on('request',request=>requests.push(request.url()));
    try{
      await p.goto(base+'/cinema/#'+item.id);
      const open=p.locator('#details .action');
      await open.click();
      const frame=p.frameLocator('#player iframe');
      const canvas=frame.locator('canvas[data-ready]');
      await canvas.waitFor({timeout:15000});
      const pixels=await canvas.screenshot({path:out+'/machine-'+item.id+'.png'});
      const colors=await p.evaluate(async png=>{
        const image=new Image();image.src='data:image/png;base64,'+png;await image.decode();
        const sample=document.createElement('canvas');sample.width=image.width;sample.height=image.height;
        const ctx=sample.getContext('2d');ctx.drawImage(image,0,0);
        const data=ctx.getImageData(0,0,image.width,image.height).data;
        const counts=new Map();let white=0,blue=0;
        for(let i=0;i<data.length;i+=4){
          const [r,g,b]=[data[i],data[i+1],data[i+2]];
          if(r>225 && g>225 && b>225)white++;
          if(b>150 && b>r+60 && g>r+12){
            blue++;const hex=[r,g,b].map(n=>n.toString(16).padStart(2,'0')).join('');
            counts.set(hex,(counts.get(hex)||0)+1);
          }
        }
        return {blue,white,palette:[...counts].sort((a,b)=>b[1]-a[1]).slice(0,5)};
      },pixels.toString('base64'));
      const stale=requests.filter(url=>/\/assets\/figures\/[^/]+-light\.webp|\/dioramas-v2\//.test(url));
      results.push({model:item.machine,...colors,stale});
    } catch(e) { results.push({model:item.machine,error:e.message.slice(0,200)}); }
    finally {await p.close();await fs.writeFile(out+'/machines.json',JSON.stringify(results,null,2));}
  }
} finally{await b.close();}
console.log(JSON.stringify(results));
assert.equal(results.length,11);
assert.ok(results.every(r=>!r.error && r.white>30 && r.blue>400 && !r.stale.length));
