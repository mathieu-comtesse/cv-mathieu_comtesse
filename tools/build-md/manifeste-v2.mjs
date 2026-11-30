// BUILD.md v2 : version de lecture du manifeste, générée depuis bmd/js/narrative.js (source unique du récit v2).
// Sortie : docs/build-md/MANIFESTE_BUILD_V2.md. Quand la v2 deviendra le film par défaut, build.mjs en tirera
// MANIFESTE_BUILD.md et le mode lecture.
// Usage : node tools/build-md/manifeste-v2.mjs
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../..');
const { SEQUENCES, CHAPTERS_V2 } = await import(pathToFileURL(path.join(ROOT, 'bmd/js/narrative.js')).href);
const clean = (l) => l.replace(/^[>~+#]/, '').replace(/\*/g, '');
const out = ['# BUILD.md', '', '> Mathieu Comtesse · manifeste professionnel en cours d’écriture', ''];
let words = 0;
for (const c of CHAPTERS_V2) {
  const seqs = SEQUENCES.filter((s) => s.label === c.label);
  if (!seqs.length) continue;
  if (c.label !== 'open') out.push(c.num ? `### ${c.num}. ${c.title}` : `## ${c.title}`, '');
  for (const s of seqs) {
    const ls = (s.lines || []).filter((l) => !l.startsWith('#'));
    if (!ls.length) continue;
    const isList = ls.some((l) => /^[~+]/.test(l));
    if (isList) out.push(...ls.map((l) => `- ${clean(l)}`), '');
    else { const para = ls.map(clean).join(' ').replace(/\s+/g, ' ').replace(/ ([,.])/g, '$1').trim(); out.push(para, ''); }
    words += ls.map(clean).join(' ').split(/\s+/).filter(Boolean).length;
  }
}
out.push('— m.', '');
fs.writeFileSync(path.join(ROOT, 'docs/build-md/MANIFESTE_BUILD_V2.md'), out.join('\n'));
console.log('MANIFESTE_BUILD_V2.md :', words, 'mots,', SEQUENCES.length, 'séquences');
