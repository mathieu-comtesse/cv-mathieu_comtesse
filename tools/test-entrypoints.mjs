// Vérifie les deux entrées réelles du portfolio et leurs imports statiques.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const visited=new Set();
function inspect(file) {
  if(visited.has(file)) return;
  visited.add(file);
  assert.doesNotMatch(file,/shopify|shupi|editions-experience|hero-graph|defilement|expo-/i);
  const text=read(file);
  for(const match of text.matchAll(/(?:import|export)\s+(?:[^'"()]*?\sfrom\s+)?['"](\.{1,2}\/[^'"]+)['"]/g))
    inspect(path.posix.normalize(path.posix.join(path.posix.dirname(file),match[1])));
}
for(const page of ['index.html','cinema/index.html']){
  const html=read(page);
  const scripts=[...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)];
  assert.equal(scripts.length,1,page);
  const entry=path.posix.normalize(path.posix.join(path.posix.dirname(page),scripts[0][1]));
  assert.equal(entry,'cinema/app.js');
  inspect(entry);
  assert.match(html,/<canvas id="cinema"/);
  assert.match(html,/aria-label="Chapitres"/);
}
assert.match(read('cinema/app.js'),/import\('\.\/engine\/portfolio\.js'\)/);
inspect('cinema/engine/portfolio.js');
assert.ok(fs.existsSync(path.join(root,'cinema/engine/prepare.mjs')));
console.log('PASS : deux entrées cinéma, '+visited.size+' modules, aucun moteur de présentation Shopify chargé.');