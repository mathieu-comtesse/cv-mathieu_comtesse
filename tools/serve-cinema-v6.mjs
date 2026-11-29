import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fs.realpathSync(fileURLToPath(new URL('../',import.meta.url)));
const types = {html:'text/html; charset=utf-8', js:'text/javascript', mjs:'text/javascript', css:'text/css', json:'application/json', svg:'image/svg+xml', jpg:'image/jpeg', png:'image/png', webp:'image/webp', mp4:'video/mp4', webm:'video/webm', wasm:'application/wasm', pdf:'application/pdf', woff2:'font/woff2',glb:'model/gltf-binary',mp3:'audio/mpeg',m4a:'audio/mp4'};
const port = Number(process.env.CINEMA_PORT || 8796);
const privateArticle = process.argv.includes('--article-local');
http.createServer((req,res) => {
  try {
    if(req.headers.host !== '127.0.0.1:'+port && req.headers.host !== 'localhost:'+port) return res.writeHead(403).end();
    if(!['HEAD','GET'].includes(req.method)) return res.writeHead(405).end();
    const pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if(pathname.split(/[\\/]/).some(p => p.startsWith('.') || p === 'test-results')) return res.writeHead(404).end();
    let local = path.resolve(root,'.'+pathname);
    if(privateArticle && pathname === '/cinema/content/article.html') local = path.join(root,'test-results/content/private/article.html');
    if(fs.statSync(local).isDirectory()) local = path.join(local,'index.html');
    local = fs.realpathSync(local);
    if(!local.startsWith(root+path.sep)) return res.writeHead(404).end();
    const size = fs.statSync(local).size;
    let start=0,end=size-1,status=200;
    const headers={'Content-Type':types[path.extname(local).slice(1)] || 'application/octet-stream','Cache-Control':'no-store','Accept-Ranges':'bytes'};
    if(req.headers.range){
      const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
      if(!range || +range[1]>=size || (range[2] && +range[2]<+range[1])) return res.writeHead(416,{'Content-Range':'bytes */'+size}).end();
      start=+range[1]; end=range[2]?Math.min(end,+range[2]):end;
      headers['Content-Range']='bytes '+start+'-'+end+'/'+size;status=206;
    }
    headers['Content-Length']=end-start+1;
    res.writeHead(status,headers);
    if(req.method==='HEAD' || !size) return res.end();
    const stream=fs.createReadStream(local,{start,end});
    stream.on('error',() => res.destroy());
    res.on('close',() => stream.destroy());
    stream.pipe(res);
  } catch {res.writeHead(404).end();}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/cinema/'));
