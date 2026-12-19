// BUILD.md — build.
// Produit, à partir de bmd/js/content.js et js/projects-data.js :
//   - bmd/js/projects.gen.js   (projets, expérimentations, parcours, compétences pour le film)
//   - le mode lecture (#read) dans index.html, entre <!-- read:start --> et <!-- read:end -->
//   - MANIFESTE_BUILD.md       (le manifeste, lisible et téléchargeable)
//   - bmd/assets.lock.json     (empreintes SHA-256 et poids de chaque ressource du film)
// Vérifie : syntaxe des modules, existence des ressources et des liens, longueur du manifeste.
// Usage : node tools/build-md/build.mjs          (écrit)
//         node tools/build-md/build.mjs --check  (échoue si un fichier généré changerait)

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../..');
const R = (...p) => path.join(ROOT, ...p);
const check = process.argv.includes('--check');
const problems = [];
const changed = [];
const lf = (s) => s.replace(/\r\n/g, '\n');
const readText = (f) => lf(fs.readFileSync(f, 'utf8'));
const imp = (f) => import(pathToFileURL(R(f)).href);

const { META, CHAPTERS, PARCOURS, SKILLS } = await imp('bmd/js/content.js');
// récit v2 (refonte narrative) : chapitres et version de lecture en prose
const { CHAPTERS_V2, READ_V2, PROFILE } = await imp('bmd/js/narrative.js');
const { ASSETS } = await imp('bmd/js/assets.js');
const { PRO_CARDS, PERSO_CARDS, UNIV, HOURLY_RATE } = await imp('js/projects-data.js');

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fr2 = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// --- projets ------------------------------------------------------------------
const ANCHOR = {
  finance: 'cv-7-0-point-financier-power-automate', vmvre: 'cv-7-1-vre-traitement-par-vm', moteur44: 'cv-7-2-reporteur-q18',
  pa: 'cv-7-3-power-automate-chaine-des-pp', cerfa: 'cv-7-4-cerfa-v3', vre: 'cv-7-5-extracteur-vre', nisaru: 'cv-7-6-lecteur-vre-modele-multimodal',
  powerbi: 'cv-7-7-power-bi-pp-moso', studio: 'cv-7-8-studio-d-extracteurs-pdf', suivi: 'cv-7-9-retrouver-tout-le-suivi', gares: 'cv-7-10-gares-prioritaires',
};
const chapterOf = (id) => (CHAPTERS.find((c) => c.guest === id || (c.film && c.film.tools && c.film.tools.includes(id))) || {}).label || null;
const classique = readText(R('classique.html'));
for (const [id, a] of Object.entries(ANCHOR)) if (!classique.includes(`id="${a}"`)) problems.push(`classique.html : ancre ${a} (${id}) introuvable`);

const PROJECTS = {};
for (const p of PRO_CARDS) {
  PROJECTS[p.id] = {
    id: p.id, kicker: 'Projet professionnel', title: p.title, sub: p.sub, time: p.time, timeCtx: p.timeCtx, money: p.money, moneyCtx: p.moneyCtx,
    status: p.gainStatus, lead: p.pro && p.pro.lead, gain: p.pro && p.pro.gain, note: p.pro && p.pro.team,
    steps: (p.diag || []).map((d) => [d[0], d[1]]), dio: 'dio-' + p.id, chapter: chapterOf(p.id),
    badge: { 'time-value': 'gain mesuré', result: 'résultat', estimated: 'estimation' }[p.gainStatus] || '',
    links: [{ text: 'fiche complète', href: `classique.html#${ANCHOR[p.id]}` }],
  };
}
// Point financier : le coût de l'immobilisme, recalculé depuis la base du projet (25 min × 225 jours).
{
  const hours = (25 / 60) * 225, value = Math.round(hours * HOURLY_RATE * 100) / 100;
  Object.assign(PROJECTS.finance, { value, valueText: fr2.format(value) + ' €', timeCtx2: `${fr2.format(hours)} h × ${fr2.format(HOURLY_RATE)} €/h` });
  if (!/9\s?819/.test(fr2.format(value).replace(/ /g, ' '))) problems.push('point financier : valeur annuelle inattendue ' + value);
}
PROJECTS.nisaru = {
  id: 'nisaru', kicker: 'Projet professionnel', title: 'Nisaru', sub: 'Intelligence documentaire et apprentissage supervisé',
  lead: 'Extrait les données des rapports et vérifie chaque champ dans le PDF. Import, analyse documentaire, assistance, contrôle humain, mémoire partagée, export.',
  gain: 'La validation humaine est une étape de la séquence : les corrections validées par l’utilisateur alimentent l’apprentissage supervisé, jamais un réentraînement automatique des poids.',
  steps: [['Lire la page', 'un chargeur amène la page, elle est lue, interprétée et classée.'], ['Décider', 'la fiche est validée, corrigée ou rejetée par la main.'], ['Mémoriser', 'les fiches validées s’archivent dans la mémoire partagée.'], ['Reconfigurer', 'seul un réentraînement explicite prépare un modèle candidat, évalué puis activé.']],
  status: 'authentic', note: 'Capture de l’interface locale sans rapport chargé : elle ne prouve pas un traitement.', shot: 'shot-nisaru', chapter: 'ch9', badge: 'interface locale',
  links: [{ text: 'fiche complète', href: `classique.html#${ANCHOR.nisaru}` }],
};
PROJECTS.talas = {
  id: 'talas', kicker: 'Jeu sérieux · expérimentation', title: UNIV.title, sub: UNIV.sub, lead: UNIV.desc, gain: UNIV.desc2, note: UNIV.play,
  status: 'experiment', shot: 'shot-talas', chapter: 'ch10', badge: 'jeu', links: [{ text: 'jouer', href: 'thaleolithic/' }],
};

const resolveGame = (u) => { const x = new URL(u, 'https://x.invalid/jeux/'); return x.pathname.slice(1) + x.search; };
const EXPERIMENTS = [PROJECTS.talas, ...PERSO_CARDS.map((p) => ({
  id: p.id, kicker: 'Expérimentation personnelle', title: p.title, sub: p.sub, lead: p.desc, status: 'experiment', shot: 'shot-' + p.id,
  links: [{ text: p.cta || 'ouvrir', href: resolveGame(p.url) }],
}))];
for (const x of EXPERIMENTS) {
  if (!ASSETS[x.shot]) problems.push(`expérimentation ${x.id} : capture ${x.shot} absente du registre`);
  for (const l of x.links) { const f = l.href.replace(/[?#].*$/, ''); const file = f.endsWith('/') ? f + 'index.html' : f; if (!fs.existsSync(R(file))) problems.push(`expérimentation ${x.id} : lien ${l.href} introuvable`); }
}
for (const p of Object.values(PROJECTS)) if (p.dio && !ASSETS[p.dio]) problems.push(`projet ${p.id} : diorama ${p.dio} absent du registre`);

const PARCOURS_ROWS = PARCOURS.map((r) => `<b>${esc(r.what)}</b><span>${esc(r.where)} · ${esc(r.when)}</span>${r.note ? `<em>${esc(r.note)}</em>` : ''}`);
const SKILL_LABEL = { methode: 'Méthodes', terrain: 'Terrain', outils: 'Outils', data: 'Données et IA', humain: 'Savoir-être' };
const SKILL_ROWS = Object.entries(SKILLS).map(([k, v]) => `<b>${esc(SKILL_LABEL[k] || k)}</b><span>${v.map(esc).join(' · ')}</span>`);

const gen = `// Généré par tools/build-md/build.mjs depuis js/projects-data.js et bmd/js/content.js. Ne pas modifier à la main.\n`
  + `export const PROJECTS = ${JSON.stringify(PROJECTS, null, 1)};\n`
  + `export const EXPERIMENTS = ${JSON.stringify(EXPERIMENTS, null, 1)};\n`
  + `export const PARCOURS_ROWS = ${JSON.stringify(PARCOURS_ROWS, null, 1)};\n`
  + `export const SKILL_ROWS = ${JSON.stringify(SKILL_ROWS, null, 1)};\n`;
emit('bmd/js/projects.gen.js', gen);

// --- le texte -----------------------------------------------------------------
const nbsp = (s) => s; // le contenu porte déjà ses espaces insécables
const read = [];
const md = [];
read.push(`<header>\n        <p class="read__by">${esc(META.authorCaps)} · ${esc(META.date)}</p>\n        <h1 tabindex="-1">${esc(META.file)}</h1>\n        <blockquote>\n${META.quote.map((q) => `          <p>&gt; ${esc(q)}</p>`).join('\n')}\n        </blockquote>\n      </header>`);
md.push(`# ${META.file}`, '', `${META.authorCaps} · ${META.date}`, '', ...META.quote.map((q) => `> ${q}`), '');
// structure du récit v2 ; les listes viennent de content.js (stop, more)
const LISTS = Object.fromEntries(CHAPTERS.filter((c) => c.list).map((c) => [c.label, c]));
for (const c of CHAPTERS_V2) {
  if (c.label === 'open') continue;
  if (LISTS[c.label]) {
    const L = LISTS[c.label];
    if (c.label === 'stop') { read.push('<hr />'); md.push('---', ''); }
    read.push(`<h2>## ${esc(L.title)}</h2>\n      <ul>\n${L.items.map((x) => `        <li>${esc(x)}</li>`).join('\n')}\n      </ul>`);
    md.push(`## ${L.title}`, '', ...L.items.map((x) => `- ${x}`), '');
    continue;
  }
  const paras = READ_V2[c.label] || [];
  if (c.label === 'outro') {
    read.push('<hr />', ...paras.map((x) => `<p>${esc(x)}</p>`), `<p>${esc(META.signature)}<br />${esc(META.lastTouched)}</p>`);
    read.push(`<section class="read__profile" aria-labelledby="read-profile">\n        <h2 id="read-profile">## ${esc(PROFILE.title.toLowerCase())}</h2>\n        <dl>\n${PROFILE.rows.map(([k, v]) => `          <dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('\n')}\n        </dl>\n        <p><a href="assets/cv-ats-mathieu-comtesse.pdf">CV (PDF)</a> · <a href="${META.contact}" rel="noopener">LinkedIn</a> · <a href="classique.html">version classique</a></p>\n      </section>`);
    md.push('---', '', ...paras.flatMap((x) => [x, '']), META.signature, META.lastTouched, '');
    continue;
  }
  const head = c.num ? `### ${c.num}. ${c.title}` : `## ${c.title}`;
  read.push(`<${c.num ? 'h3' : 'h2'}>${esc(head)}</${c.num ? 'h3' : 'h2'}>`, ...paras.map((x) => `<p>${esc(x)}</p>`));
  md.push(head, '', ...paras.flatMap((x) => [x, '']));
}
const manifestWords = md.join('\n').replace(/[#>*\-—]/g, ' ').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
if (manifestWords < 950 || manifestWords > 1250) problems.push(`manifeste : ${manifestWords} mots (attendu environ 1 000 à 1 200)`);

// annexes du mode lecture : ce que le film montre en fenêtres
const projList = Object.values(PROJECTS).filter((p) => p.kicker === 'Projet professionnel');
read.push('<hr />', '<h2>## projets</h2>', `<ul class="read__projects">\n${projList.map((p) => `        <li><a href="${esc(p.links[0].href)}">${esc(p.title)}</a>, ${esc(p.sub || '')}${p.time ? ` : ${esc(p.time)}` : ''}${p.money ? `, ${esc(p.money)}` : ''} <small>(${esc({ 'time-value': 'gain mesuré', result: 'résultat constaté', estimated: 'estimation', authentic: 'interface locale' }[p.status] || '')})</small></li>`).join('\n')}\n      </ul>`);
read.push('<h2>## expérimentations</h2>', `<ul class="read__projects">\n${EXPERIMENTS.map((x) => `        <li><a href="${esc(x.links[0].href)}">${esc(x.title)}</a>, ${esc(x.sub || '')}</li>`).join('\n')}\n      </ul>`);
read.push('<h2>## parcours</h2>', `<ul>\n${PARCOURS.map((r) => `        <li><strong>${esc(r.what)}</strong>, ${esc(r.where)}, ${esc(r.when)}.${r.note ? ' ' + esc(r.note) : ''}</li>`).join('\n')}\n      </ul>`);
read.push('<h2>## compétences</h2>', `<ul>\n${Object.entries(SKILLS).map(([k, v]) => `        <li><strong>${esc(SKILL_LABEL[k])}</strong> : ${v.map(esc).join(', ')}.</li>`).join('\n')}\n      </ul>`);
read.push('<h2>## contact</h2>', `<p><a href="${esc(META.contact)}" rel="noopener">LinkedIn</a> · <a href="assets/cv-ats-mathieu-comtesse.pdf">CV (PDF)</a> · <a href="MANIFESTE_BUILD.md" download>télécharger MANIFESTE_BUILD.md</a> · <a href="classique.html">version classique du portfolio</a></p>`);
const readHtml = read.map((x) => '      ' + x).join('\n');

const idx = readText(R('index.html'));
const A = '<!-- read:start -->', B = '<!-- read:end -->';
if (!idx.includes(A) || !idx.includes(B)) problems.push('index.html : marqueurs read:start / read:end absents');
else emit('index.html', idx.slice(0, idx.indexOf(A) + A.length) + '\n' + readHtml + '\n      ' + idx.slice(idx.indexOf(B)));

md.push('', '---', '', `Version lisible du film BUILD.md (https://comtesse.me/). Texte : ${META.author}. Projets et chiffres : ${projList.length} outils professionnels décrits sur le site ; chaque gain y est qualifié (mesuré, constaté ou estimé).`, '');
emit('MANIFESTE_BUILD.md', md.join('\n'));

// --- photographies validées (production privée) --------------------------------------
// Lu seulement si l'espace de travail privé est présent (jamais en CI). Une entrée n'est publiée que si
// status = VALIDATED, rights_status commence par CLEARED et build_asset_id désigne un emplacement du registre.
{
  const results = path.join(ROOT, '..', '03_IMAGE_PRODUCTION', 'IMAGE_RESULTS.json');
  if (fs.existsSync(results)) {
    const r = JSON.parse(fs.readFileSync(results, 'utf8'));
    const map = {};
    for (const v of r.validated || []) {
      if (v.status !== 'VALIDATED' || !/^CLEARED/.test(v.rights_status || '') || !ASSETS[v.build_asset_id]) continue;
      const src = path.join(ROOT, '..', v.output_path);
      const rel = `bmd/img/validated/${v.build_asset_id}${path.extname(v.output_path)}`;
      if (!fs.existsSync(src)) { problems.push(`photographie validée introuvable : ${v.output_path}`); continue; }
      if (!check) { fs.mkdirSync(R('bmd/img/validated'), { recursive: true }); fs.copyFileSync(src, R(rel)); }
      map[v.build_asset_id] = { src: rel, status: 'final', rights: 'cleared', job: v.job_id, sha256: v.output_sha256 };
    }
    emit('bmd/js/assets.validated.js', `// Généré par tools/build-md/build.mjs depuis IMAGE_RESULTS.json (production photographique, espace privé).\n// N'y figurent que les ressources au statut VALIDATED dont les droits autorisent la publication.\n${Object.keys(map).length ? '' : '// Vide : aucune ressource photographique n\'est validée à ce jour (voir docs/build-md/BLOCKERS.md).\n'}export const VALIDATED = ${JSON.stringify(map, null, 1)};\n`);
  }
}

// --- couche photographique (ressources originales autorisées, CLEARED) -------------------
// Source : 03_IMAGE_PRODUCTION/integration/public (espace privé, filtré par pipeline/layer.py : ressources
// CLEARED, sans la protagoniste d'origine ; images à texte remplacées par leurs équivalents BUILD.md, droits
// propres). Recopiée dans bmd/img/human/ ; en CI,
// seule la cohérence est vérifiée (chaque image déclarée existe et correspond à son empreinte).
{
  const pub = path.join(ROOT, '..', '03_IMAGE_PRODUCTION', 'integration', 'public');
  const dst = R('bmd/img/human');
  if (fs.existsSync(path.join(pub, 'layer.json'))) {
    const layer = JSON.parse(fs.readFileSync(path.join(pub, 'layer.json'), 'utf8'));
    const lockH = {};
    for (const [id, a] of Object.entries(layer.assets)) {
      const buf = fs.readFileSync(path.join(pub, 'img', `${id}.webp`));
      lockH[id] = { src: a.src, bytes: buf.length, sha256: crypto.createHash('sha256').update(buf).digest('hex'), w: a.w, h: a.h, rights: a.text ? 'own' : 'cleared', protagonist_head: !!a.head, edited: layer.protagonist.includes(id), ...(a.text ? { text_equivalent: true, replaces_sha256: a.replaces } : {}) };
      const target = R(a.src);
      if (!check && (!fs.existsSync(target) || !fs.readFileSync(target).equals(buf))) { fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, buf); changed.push(a.src); }
    }
    if (!check && fs.existsSync(path.join(dst, 'img'))) for (const f of fs.readdirSync(path.join(dst, 'img'))) if (!lockH[f.replace(/\.webp$/, '')]) { fs.unlinkSync(path.join(dst, 'img', f)); changed.push('supprimé ' + f); }
    emit('bmd/img/human/layer.json', JSON.stringify(layer) + '\n');
    emit('bmd/img/human/assets.lock.json', JSON.stringify(lockH, null, 1) + '\n');
    emit('bmd/js/assets.human.js', `// Généré par tools/build-md/build.mjs : couche photographique publiée (ressources CLEARED, voir docs/build-md/DECISIONS.md, D13).\nexport const PHOTO_LAYER = 'bmd/img/human/layer.json';\n`);
  }
  if (fs.existsSync(R('bmd/img/human/assets.lock.json'))) {
    const lockH = JSON.parse(readText(R('bmd/img/human/assets.lock.json')));
    for (const [id, a] of Object.entries(lockH)) {
      const f = R(a.src);
      if (!fs.existsSync(f)) { problems.push(`couche photographique : ${a.src} introuvable`); continue; }
      if (check && crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex') !== a.sha256) problems.push(`couche photographique : ${id} ne correspond pas à son empreinte`);
    }
  }
}

// --- inserts photographiques (livraison de Codex, calques VALIDATED, sources CLEARED) --------
// Source : 03_IMAGE_PRODUCTION/integration/public/inserts (espace privé, filtré par pipeline/inserts.py :
// statut, droits et empreinte contrôlés). Recopiée dans bmd/img/inserts/ ; en CI, seule la cohérence est vérifiée.
{
  const pub = path.join(ROOT, '..', '03_IMAGE_PRODUCTION', 'integration', 'public', 'inserts');
  const dst = R('bmd/img/inserts');
  if (fs.existsSync(path.join(pub, 'inserts.json'))) {
    const ins = JSON.parse(fs.readFileSync(path.join(pub, 'inserts.json'), 'utf8'));
    const lockI = {};
    for (const [id, a] of Object.entries(ins.assets)) {
      const buf = fs.readFileSync(path.join(pub, 'img', `${id}.webp`));
      const h = crypto.createHash('sha256').update(buf).digest('hex');
      if (h !== a.sha256) problems.push(`insert ${id} : empreinte différente du registre de livraison`);
      lockI[id] = { src: a.src, bytes: buf.length, sha256: h, w: a.w, h: a.h, rights: a.rights, job: a.job, credits: a.credits };
      const target = R(a.src);
      if (!check && (!fs.existsSync(target) || !fs.readFileSync(target).equals(buf))) { fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, buf); changed.push(a.src); }
    }
    if (!check && fs.existsSync(path.join(dst, 'img'))) for (const f of fs.readdirSync(path.join(dst, 'img'))) if (!lockI[f.replace(/\.webp$/, '')]) { fs.unlinkSync(path.join(dst, 'img', f)); changed.push('supprimé ' + f); }
    const pubJson = { version: ins.version, inserts: ins.inserts, assets: Object.fromEntries(Object.entries(ins.assets).map(([id, a]) => [id, { src: a.src, w: a.w, h: a.h }])) };
    emit('bmd/img/inserts/inserts.json', JSON.stringify(pubJson) + '\n');
    emit('bmd/img/inserts/assets.lock.json', JSON.stringify(lockI, null, 1) + '\n');
  }
  if (fs.existsSync(R('bmd/img/inserts/assets.lock.json'))) {
    const lockI = JSON.parse(readText(R('bmd/img/inserts/assets.lock.json')));
    const staged = JSON.parse(readText(R('bmd/img/inserts/inserts.json')));
    for (const [id, a] of Object.entries(lockI)) {
      const f = R(a.src);
      if (!fs.existsSync(f)) { problems.push(`inserts : ${a.src} introuvable`); continue; }
      if (check && crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex') !== a.sha256) problems.push(`inserts : ${id} ne correspond pas à son empreinte`);
      if ((a.credits || []).some((c) => /CC BY/.test(c)) && !/Forpinik|modeldump|Mermaid/.test(readText(R('NOTICES.md')))) problems.push(`inserts : ${id} demande une attribution CC BY absente de NOTICES.md`);
    }
    for (const [id, shot] of Object.entries(staged.inserts)) {
      for (const name of ['landscape', 'portrait']) {
        const view = shot.variants[name];
        if (!view?.background || !view.frames.length || view.frames[0][0] !== 0) {
          problems.push(`inserts : ${id}/${name}, première image introuvable`);
          continue;
        }
        for (const [asset] of [view.background, ...view.frames.flatMap((f) => f[1])]) {
          if (!lockI[asset] || staged.assets[asset]?.src !== lockI[asset].src) problems.push(`inserts : ${id}/${name}, ${asset} hors registre`);
        }
      }
    }
  }
}

// --- ressources ---------------------------------------------------------------
const lock = {};
let bytes = 0;
for (const [id, a] of Object.entries(ASSETS)) {
  const f = R(a.src);
  if (!fs.existsSync(f)) { problems.push(`ressource ${id} : ${a.src} introuvable`); continue; }
  const buf = fs.readFileSync(f);
  bytes += buf.length;
  lock[id] = { src: a.src, bytes: buf.length, sha256: crypto.createHash('sha256').update(buf).digest('hex'), w: a.w, h: a.h, rights: a.rights, status: a.status, role: a.role || null };
}
emit('bmd/assets.lock.json', JSON.stringify(lock, null, 1) + '\n');

// --- syntaxe des modules --------------------------------------------------------
const mods = [];
const walk = (d) => { for (const e of fs.readdirSync(R(d), { withFileTypes: true })) { const p = path.posix.join(d, e.name); if (e.isDirectory()) walk(p); else if (p.endsWith('.js')) mods.push(p); } };
walk('bmd/js');
for (const m of mods) { try { execFileSync(process.execPath, ['--check', R(m)], { stdio: 'pipe' }); } catch (e) { problems.push(`${m} : ${String(e.stderr || e.message).split('\n').slice(0, 4).join(' ')}`); } }

// --- interdits : aucune ressource ni mention de la référence dans le site publié ---------------
const shipped = ['index.html', 'MANIFESTE_BUILD.md', ...mods, 'bmd/css/build-md.css'];
for (const f of shipped) {
  if (!fs.existsSync(R(f))) continue;
  const s = readText(R(f));
  if (/human-md\.ai|human\.md/i.test(s)) problems.push(`${f} : référence à la source tierce`);
}

const summary = { modules: mods.length, assets: Object.keys(lock).length, assetBytes: bytes, manifestWords, projects: Object.keys(PROJECTS).length, experiments: EXPERIMENTS.length, chapters: CHAPTERS.length };
if (problems.length) { console.error('ÉCHEC\n' + problems.map((p) => ' - ' + p).join('\n')); process.exit(1); }
if (check && changed.length) { console.error(`${changed.length} fichier(s) à régénérer : ${changed.join(', ')}`); process.exit(1); }
console.log(`${check ? 'OK (vérification)' : 'OK'} : ${JSON.stringify(summary)}${!check && changed.length ? `\nécrits : ${changed.join(', ')}` : ''}`);

function emit(rel, content) {
  const f = R(rel);
  const before = fs.existsSync(f) ? readText(f) : null;
  if (before === content) return;
  changed.push(rel);
  if (!check) fs.writeFileSync(f, content);
}
