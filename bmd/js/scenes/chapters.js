// BUILD.md — les dix pièces.
// Chaque chapitre : arrêt à la table, iris vers sa pièce, une idée forte par séquence, un dispositif
// propre, une fenêtre narrative vers le projet qui l'illustre, puis retour à la table.

import { placeable } from '../engine/place.js';
import { h, words, $, $$ } from '../engine/text.js';
import { section, room, lines, popWords, pop, out, dotAt, dotOn, iris, guest, windowCard, focusableWhile, fitLines, EASE } from './kit.js';
import { endOf, centerOf } from '../engine/dot.js';
import { createPit } from '../engine/physics.js';
import { gearPath } from './open.js';

const gsap = window.gsap;
const R = () => Math.max(5, Math.min(9.5, Math.min(innerWidth, innerHeight) * 0.0085));

// Ligne dite + point final + pause. Renvoie le temps de fin.
function sayHold(film, t, L, hold = 1.6, gap = 0.07) {
  t = popWords(film, t, L.words, { gap });
  dotAt(film, t, L.ps[L.ps.length - 1]);
  film.hold(t, hold);
  return t + 0.4;
}

// Fenêtre du projet invité, ouverte en panneau.
function projectWindow(ctx, s, id, cls, t0) {
  const p = ctx.projects[id];
  if (!p) return null;
  const img = ctx.loader.img(ctx.g, p.dio || p.shot, 'win__img', '');
  const w = windowCard(s, { title: p.title, sub: p.time ? `${p.time} · ${p.money || ''}` : p.sub || '', img, badge: p.badge, cls, onOpen: (el) => ctx.openProject(id, el) });
  return w;
}

// temps de film ajouté (s) : rapproche la durée de chaque chapitre de sa part dans la référence (mesure de rythme,
// PARITY_REPORT section 9), pour que le décor photographique ne soit pas rejoué en accéléré
const PACE = { ch7: 12, ch9: 3 };

const DEVICES = {
  // 01 · observer : l'arête d'Ishikawa se dessine, puis les cinq pourquoi descendent l'escalier
  ch1(ctx, s, c, t) {
    const { film } = ctx, F = c.film;
    const lead = lines(s, [...F.lead, `*${F.leadEnd}*`], 'c-lead say--say');
    t = popWords(film, t, lead.words, { gap: 0.06 });
    // le point se pose d'abord à côté (au mauvais endroit), puis à sa place
    film.anchor(t, () => { const p = endOf(lead.ps[3]); return p && { x: p.x + innerWidth * 0.18, y: p.y + innerHeight * 0.12 }; });
    film.anchor(t + 0.9, () => endOf(lead.ps[3]));
    film.hold(t + 0.9, 2);
    t += 1.3; out(film, t, lead.box); t += 0.4;

    const fish = h('div', 'c1-fish');
    const bones = F.causes.map((name, i) => ({ name, x: 18 + (i % 3) * 22, up: i < 3 }));
    fish.innerHTML = `<svg aria-hidden="true">
      <path class="spine" data-pts="4 50 86 50" pathLength="1"/>
      ${bones.map((b) => `<path class="bone" data-pts="${b.x} ${b.up ? 8 : 92} ${b.x + 14} 50" pathLength="1"/>`).join('')}
      <path class="head" data-pts="86 34 97 50 86 66" data-close="1"/></svg>
      ${bones.map((b) => `<span class="c1-cause" style="--x:${b.x}%;--y:${b.up ? 0 : 100}%">${b.name}</span>`).join('')}
      <span class="c1-effect">effet</span>`;
    s.appendChild(fish);
    fitLines($('svg', fish));
    pop(film, t, fish, { from: { autoAlpha: 0 } });
    const paths = $$('path[pathLength]', fish);
    gsap.set(paths, { strokeDasharray: 1, strokeDashoffset: 1 });
    film.tl.to($('.spine', fish), { strokeDashoffset: 0, duration: 1.2, ease: 'power1.inOut' }, t);
    film.tl.to($$('.bone', fish), { strokeDashoffset: 0, duration: 0.6, stagger: 0.25, ease: 'power1.out' }, t + 0.8);
    film.anchor(t, () => { const sp = $('.spine', fish).getBoundingClientRect(); const p = Number(gsap.getProperty($('.spine', fish), 'strokeDashoffset')); return { x: sp.left + sp.width * (1 - p), y: sp.top + sp.height / 2 }; });
    pop(film, t + 1.2, $$('.c1-cause', fish), { from: { autoAlpha: 0, y: 10 }, stagger: 0.1 });
    t += 3;
    dotOn(film, t, $('.c1-effect', fish), 1.15, 0.5);
    film.hold(t, 1.4);
    t += 0.4; out(film, t, fish); t += 0.4;

    const stair = h('div', 'c1-whys');
    F.whys.forEach((w, i) => { const p = h('p', 'c1-why'); p.style.setProperty('--i', i); p.appendChild(words(w)); stair.appendChild(p); });
    const ans = h('p', 'c1-answer'); ans.appendChild(words(F.answer)); stair.appendChild(ans);
    s.appendChild(stair);
    const whys = $$('.c1-why', stair);
    gsap.set(whys, { autoAlpha: 0, x: -20 });
    whys.forEach((w, i) => {
      film.beat(t + i * 0.55, () => gsap.timeline().to(w, { autoAlpha: 1, x: 0, duration: 0.3, ease: 'back.out(2)' }));
      film.anchor(t + i * 0.55 + 0.05, () => ({ ...centerOf(w, 0, 1.15) }));
    });
    t += whys.length * 0.55;
    t = popWords(film, t, $$('.w', ans), { gap: 0.08 });
    dotAt(film, t, ans);
    film.hold(t, 1.8);
    t += 0.4; out(film, t, stair); t += 0.4;
    const after = lines(s, [F.after], 'c-mid say--say');
    t = sayHold(film, t, after, 1.8);
    out(film, t, after.box);
    return t + 0.4;
  },

  // 02 · relier : quatre étiquettes, des fils qui se tendent, le point qui court dessus
  ch2(ctx, s, c, t) {
    const { film } = ctx, F = c.film;
    const ex = lines(s, [F.exists], 'c-lead say--word');
    const sheet = h('div', 'c2-sheet', '<i></i><i></i><i></i><i></i><b>RAPPORT</b>');
    s.appendChild(sheet);
    pop(film, t, sheet, { from: { autoAlpha: 0, y: -200, rotate: 12 }, ease: 'bounce.out', dur: 0.8 });
    t = sayHold(film, t + 0.3, ex, 1.6, 0.12);
    out(film, t, [ex.box]); t += 0.3;
    const but = lines(s, [F.but, ...F.links.map((l, i) => `${l}${i === F.links.length - 1 ? ' ?' : ','}`)], 'c-lead say--say c2-but');
    t = popWords(film, t, but.words, { gap: 0.06 });
    dotAt(film, t, but.ps[but.ps.length - 1]);
    film.hold(t, 2);
    t += 0.4; out(film, t, [but.box, sheet]); t += 0.4;

    const net = h('div', 'c2-net');
    const pos = [[16, 30], [74, 22], [30, 74], [80, 70]];
    net.innerHTML = `<svg aria-hidden="true">
      ${[[0, 1], [0, 2], [1, 3], [2, 3], [0, 3]].map(([a, b]) => `<path class="link" data-pts="${pos[a][0]} ${pos[a][1]} ${pos[b][0]} ${pos[b][1]}" pathLength="1"/>`).join('')}</svg>
      ${F.nodes.map((n, i) => `<span class="c2-node" style="--x:${pos[i][0]}%;--y:${pos[i][1]}%">${n}</span>`).join('')}`;
    s.appendChild(net);
    fitLines($('svg', net));
    const nodes = $$('.c2-node', net), links = $$('.link', net);
    gsap.set(links, { strokeDasharray: 1, strokeDashoffset: 1 });
    pop(film, t, nodes, { from: { autoAlpha: 0, scale: 0.2 }, stagger: 0.15 });
    t += 0.8;
    links.forEach((l, i) => {
      film.tl.to(l, { strokeDashoffset: 0, duration: 0.9, ease: 'power1.inOut' }, t + i * 0.7);
    });
    [0, 1, 3, 2, 0].forEach((n, i) => film.anchor(t + i * 0.7, () => centerOf(nodes[n], 0.5, -0.35)));
    t += links.length * 0.7 + 0.4;
    film.hold(t, 1.2);
    const proof = lines(s, [F.proof[0] + ' ' + F.proof[1], F.proof[2] + ' *' + F.proof[3] + '*'], 'c-low say--say');
    t = sayHold(film, t + 0.2, proof, 2.2, 0.06);
    out(film, t, [proof.box, net]);
    return t + 0.4;
  },

  // 03 · maintenir : la clé, les quatre caisses, la jauge de criticité
  ch3(ctx, s, c, t) {
    const { film } = ctx, F = c.film;
    const rep = lines(s, [F.repair], 'c-lead say--say');
    const wrench = h('div', 'c3-wrench', `<svg viewBox="0 0 200 60" aria-hidden="true"><path d="M30 20 a22 22 0 1 0 0 20 h150 a10 10 0 0 0 0 -20z M22 30 l-12 -8 v16z" fill="#c9ccd2" stroke="#7d828c" stroke-width="3"/></svg>`);
    s.appendChild(wrench);
    pop(film, t, wrench, { from: { autoAlpha: 0, rotate: -60, x: -200 } });
    film.tl.fromTo(wrench, { rotate: -10 }, { rotate: 200, duration: 6, ease: 'none' }, t);
    t = sayHold(film, t + 0.2, rep, 1.6);
    out(film, t, rep.box); t += 0.3;
    const rest = lines(s, [F.rest.slice(0, 2).join(' '), `${F.rest[2]} *${F.rest[3]}*`], 'c-lead say--say');
    t = sayHold(film, t, rest, 2);
    out(film, t, [rest.box, wrench]); t += 0.4;

    const crates = h('div', 'c3-crates');
    F.words.forEach((w, i) => { const b = h('span', 'c3-crate'); b.style.setProperty('--i', i); b.innerHTML = `<b>${w}</b>`; crates.appendChild(b); });
    s.appendChild(crates);
    const gauge = h('div', 'c3-gauge', `<svg viewBox="-110 -110 220 130" aria-hidden="true">
      <path d="M-90 0 A90 90 0 0 1 90 0" class="arc"/><path d="M-90 0 A90 90 0 0 1 -30 -84.9" class="z z1"/><path d="M-30 -84.9 A90 90 0 0 1 30 -84.9" class="z z2"/><path d="M30 -84.9 A90 90 0 0 1 90 0" class="z z3"/>
      <g class="needle"><path d="M0 6 L-4 0 L0 -78 L4 0Z"/><circle r="9"/></g></svg><span class="c3-gauge__t">criticité</span>`);
    s.appendChild(gauge);
    pop(film, t, $$('.c3-crate', crates), { from: { autoAlpha: 0, y: -260 }, ease: 'bounce.out', dur: 0.7, stagger: 0.25 });
    pop(film, t + 0.4, gauge, { from: { autoAlpha: 0, y: 40 } });
    film.tl.fromTo($('.needle', gauge), { rotate: -80, svgOrigin: '0 0' }, { rotate: 62, svgOrigin: '0 0', duration: 3.2, ease: 'power2.inOut' }, t + 0.6);
    $$('.c3-crate', crates).forEach((b, i) => film.anchor(t + 0.3 + i * 0.25, () => centerOf(b, 0.5, -0.1)));
    t += 2.2;
    film.anchor(t, () => { const n = $('.needle path', gauge).getBoundingClientRect(); return { x: n.left + n.width / 2, y: n.top }; });
    film.hold(t, 1.6);
    t += 1.2;
    const ask = lines(s, [F.ask[0], `*${F.ask[1]}*`], 'c-low say--say');
    t = popWords(film, t, ask.words, { gap: 0.07 });
    film.anchor(t, () => endOf(ask.ps[1], { dx: -0.1, dy: -0.12 }));
    film.hold(t, 2);
    t += 0.4; out(film, t, [ask.box, crates, gauge]);
    return t + 0.4;
  },

  // 04 · qualité : le voyant vert qui cache quelque chose, la roue PDCA calée dans la pente
  ch4(ctx, s, c, t) {
    const { film } = ctx, F = c.film;
    const proc = lines(s, F.proc, 'c-lead say--say');
    t = sayHold(film, t, proc, 1.8);
    out(film, t, proc.box); t += 0.3;
    const lamp = h('div', 'c4-lamp', '<span class="c4-lamp__in"></span><span class="c4-lamp__lid"></span><span class="c4-lamp__foot"></span>');
    s.appendChild(lamp);
    const green = lines(s, [F.green[0], F.green[1] + ' *' + F.green[2] + '*'], 'c-lead say--say');
    pop(film, t, lamp, { from: { autoAlpha: 0, y: 120 }, ease: 'back.out(1.4)' });
    t = sayHold(film, t + 0.3, green, 1.8);
    // le couvercle vert s'ouvre : derrière, l'écart
    film.tl.to($('.c4-lamp__lid', lamp), { rotateY: -118, transformOrigin: '0% 50%', duration: 1.4, ease: 'power2.inOut' }, t);
    film.anchor(t + 0.6, () => centerOf($('.c4-lamp__in', lamp)));
    t += 1.6;
    film.hold(t, 1.2);
    out(film, t, green.box); t += 0.4;
    const hides = lines(s, [F.hides[0], `${F.hides[1]} *${F.hides[2]}*`], 'c-low say--say');
    t = sayHold(film, t, hides, 2);
    out(film, t, [hides.box, lamp]); t += 0.4;

    const slope = h('div', 'c4-slope', `<svg viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true"><path d="M0 400 L1000 120 L1000 400Z"/></svg>`);
    const wheel = h('div', 'c4-wheel', `<svg viewBox="-100 -100 200 200" aria-hidden="true">
      ${F.cycle.map((q, i) => `<path class="q q${i}" d="M0 0 L${Math.cos((i * Math.PI) / 2 - Math.PI / 2) * 96} ${Math.sin((i * Math.PI) / 2 - Math.PI / 2) * 96} A96 96 0 0 1 ${Math.cos(((i + 1) * Math.PI) / 2 - Math.PI / 2) * 96} ${Math.sin(((i + 1) * Math.PI) / 2 - Math.PI / 2) * 96}Z"/>`).join('')}
      ${F.cycle.map((q, i) => `<text x="${Math.cos((i * Math.PI) / 2 - Math.PI / 4) * 54}" y="${Math.sin((i * Math.PI) / 2 - Math.PI / 4) * 54 + 6}">${q}</text>`).join('')}
      <circle r="12"/></svg>`);
    const chock = h('div', 'c4-chock', '<b>standard</b>');
    s.append(slope, wheel, chock);
    pop(film, t, [slope], { from: { autoAlpha: 0, y: 100 } });
    pop(film, t + 0.2, [wheel, chock], { from: { autoAlpha: 0, scale: 0.4 } });
    // la roue grimpe (rotation liée à la distance parcourue), la cale la retient
    film.tl.fromTo(wheel, { '--p': 0 }, { '--p': 1, duration: 4, ease: 'power1.inOut' }, t + 0.4);
    film.tl.fromTo(chock, { '--p': 0 }, { '--p': 1, duration: 4, ease: 'power1.inOut' }, t + 0.4);
    film.anchor(t + 0.4, () => centerOf(wheel, 0.5, 0.5));
    t += 4.6;
    film.anchor(t, () => centerOf(chock, 0.5, -0.4));
    film.hold(t, 1.8);
    out(film, t + 0.4, [slope, wheel, chock]);
    return t + 0.8;
  },

  // 05 · construire : la pile dont on retire « la difficulté », puis trois outils
  ch5(ctx, s, c, t) {
    const { film } = ctx, F = c.film;
    const ask = lines(s, F.ask, 'c-lead say--say');
    t = popWords(film, t, ask.words, { gap: 0.07 });
    film.anchor(t, () => endOf(ask.ps[2], { dx: -0.1 }));
    film.hold(t, 1.8);
    t += 0.4; out(film, t, ask.box); t += 0.3;
    const not = lines(s, [F.not.replace('logiciel.', '*logiciel*.')], 'c-lead say--say c5-not');
    t = sayHold(film, t, not, 0.8);
    const strike = h('i', 'c5-strike'); not.ps[0].appendChild(strike);
    film.tl.fromTo(strike, { scaleX: 0 }, { scaleX: 1, transformOrigin: '0% 50%', duration: 0.6, ease: 'power2.out' }, t);
    t += 0.8; film.hold(t, 1); out(film, t + 0.2, not.box); t += 0.6;

    const tower = h('div', 'c5-tower');
    for (let i = 0; i < 7; i++) { const b = h('span', 'c5-block' + (i === 3 ? ' is-hard' : '')); b.style.setProperty('--i', i); if (i === 3) b.textContent = 'difficulté'; tower.appendChild(b); }
    s.appendChild(tower);
    const but = lines(s, [F.but.join(' ')], 'c-low say--say');
    pop(film, t, $$('.c5-block', tower), { from: { autoAlpha: 0, y: -300 }, ease: 'bounce.out', dur: 0.6, stagger: 0.12 });
    t += 1.2;
    const hard = $('.is-hard', tower);
    film.tl.to(hard, { xPercent: 140, rotate: 6, duration: 1.4, ease: 'power2.inOut' }, t);
    film.tl.to(hard, { yPercent: 600, rotate: 40, autoAlpha: 0, duration: 1, ease: 'power2.in' }, t + 1.5);
    film.tl.to($$('.c5-block', tower).slice(4), { yPercent: 100, duration: 0.5, ease: 'bounce.out' }, t + 1.5);
    film.anchor(t, () => centerOf(hard, 1, 0.5));
    t = sayHold(film, t + 0.6, but, 2);
    out(film, t + 0.4, [but.box, tower]); t += 0.8;

    const shelf = h('div', 'c5-shelf');
    s.appendChild(shelf);
    const wins = F.tools.map((id, i) => projectWindow(ctx, shelf, id, `c5-win c5-win--${i}`)).filter(Boolean);
    pop(film, t, wins, { from: { autoAlpha: 0, y: 80, rotate: -4 }, stagger: 0.25 });
    focusableWhile(film, wins, t, t + 6);
    wins.forEach((w, i) => film.anchor(t + 0.2 + i * 0.25, () => centerOf(w, 0.08, 0.06)));
    t += 1.4;
    film.hold(t, 2.2);
    const none = lines(s, [F.none[0], `${F.none[1]} *${F.none[2]}*`], 'c-top say--cap');
    t = sayHold(film, t + 0.2, none, 2.4, 0.05);
    out(film, t, [none.box, ...wins]);
    return t + 0.4;
  },

  // 06 · structurer : la machine à laver de l'extracteur CERFA
  ch6(ctx, s, c, t) {
    const { film } = ctx, F = c.film;
    const warn = lines(s, F.warn, 'c-lead say--say');
    t = sayHold(film, t, warn, 1.8);
    out(film, t, warn.box); t += 0.3;
    const fast = lines(s, [F.faster], 'c-lead say--word c6-fast');
    t = sayHold(film, t, fast, 1.4, 0.1);
    out(film, t, fast.box, { x: innerWidth, y: 0, duration: 0.5 }); t += 0.5;

    const wm = h('div', 'c6-machine');
    wm.innerHTML = `<div class="c6-top"><span class="c6-dial"></span><span class="c6-screen"><b class="c6-before">${F.wash.before}</b><b class="c6-after">${F.wash.after}</b></span><span class="c6-btn"></span><span class="c6-btn"></span></div>
      <div class="c6-door"><div class="c6-drum">${Array.from({ length: 6 }, (_, i) => `<i class="c6-sock" style="--i:${i}">CERFA</i>`).join('')}</div><i class="c6-glass"></i></div><i class="c6-foot"></i><i class="c6-foot c6-foot--r"></i>`;
    s.appendChild(wm);
    const pile = h('div', 'c6-pile');
    for (let i = 0; i < 8; i++) { const p = h('i', 'c6-sheet'); p.style.setProperty('--i', i); p.textContent = 'CERFA'; pile.appendChild(p); }
    s.appendChild(pile);
    const stack = h('div', 'c6-stack');
    ['N° fiche', 'site', 'fluide', 'charge', 'date', 'statut'].forEach((k, i) => { const r = h('span', 'c6-row'); r.style.setProperty('--i', i); r.innerHTML = `<b>${k}</b><i></i><i></i><i></i>`; stack.appendChild(r); });
    s.appendChild(stack);
    pop(film, t, wm, { from: { autoAlpha: 0, y: 160 }, ease: 'back.out(1.3)' });
    pop(film, t + 0.3, pile, { from: { autoAlpha: 0, x: -200 } });
    t += 0.9;
    // les fiches entrent une à une dans le tambour
    const sheets = $$('.c6-sheet', pile);
    film.tl.to(sheets, { x: () => innerWidth * 0.16, y: -30, scale: 0.3, autoAlpha: 0, duration: 0.6, stagger: 0.18, ease: 'power2.in' }, t);
    film.tl.fromTo($$('.c6-sock', wm), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, stagger: 0.2 }, t + 0.4);
    film.anchor(t, () => centerOf($('.c6-door', wm), 0.5, 0.5));
    t += 1.8;
    film.tl.fromTo($('.c6-drum', wm), { rotate: 0 }, { rotate: 1440, duration: 3.6, ease: 'power2.inOut' }, t);
    film.tl.fromTo(wm, { x: -3 }, { x: 3, duration: 0.08, repeat: 40, yoyo: true, ease: 'none' }, t + 0.4);
    film.tl.to($('.c6-before', wm), { autoAlpha: 0, yPercent: -100, duration: 0.3 }, t + 2.4);
    film.tl.fromTo($('.c6-after', wm), { autoAlpha: 0, yPercent: 100 }, { autoAlpha: 1, yPercent: 0, duration: 0.3 }, t + 2.5);
    film.anchor(t + 2.4, () => centerOf($('.c6-screen', wm), 1.08, 0.5));
    t += 3.8;
    // le linge sort plié : des lignes structurées
    film.tl.to($$('.c6-sock', wm), { autoAlpha: 0, duration: 0.2 }, t);
    pop(film, t, $$('.c6-row', stack), { from: { autoAlpha: 0, x: -120, scale: 0.6 }, stagger: 0.12, ease: EASE });
    film.anchor(t + 0.2, () => centerOf(stack, 1.04, 0));
    t += 1;
    film.hold(t, 1.6);
    const order = lines(s, F.order, 'c-top say--cap');
    t = sayHold(film, t, order, 2.2, 0.05);
    out(film, t, order.box); t += 0.3;
    const human = lines(s, [`${F.human[0]} ${F.human[1]} *${F.human[2]}*`], 'c-top say--say');
    t = sayHold(film, t, human, 2);
    out(film, t, [human.box, wm, stack, pile]);
    return t + 0.4;
  },

  // 07 · prévention : le hublot. On regarde dehors avant que quelque chose n'arrive.
  ch7(ctx, s, c, t) {
    const { film, loader, g } = ctx, F = c.film;
    const lead = lines(s, F.lead, 'c-lead say--say');
    t = sayHold(film, t, lead, 1.8);
    out(film, t, lead.box); t += 0.3;
    const hub = h('button', 'c7-hub');
    hub.type = 'button';
    hub.setAttribute('aria-label', 'Ouvrir ou fermer le volet du hublot');
    const view = h('span', 'c7-view');
    const vid = loader.img(g, 'hub-video', 'c7-video');
    vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = 'none';
    vid.poster = 'assets/hublot/paysage-poster.webp';
    view.appendChild(vid);
    const clip = h('span', 'c7-clip');
    clip.appendChild(loader.img(g, 'hub-shutter', 'c7-shutter'));
    hub.append(view, loader.img(g, 'hub-inner', 'c7-inner'), clip, loader.img(g, 'hub-outer', 'c7-outer'));
    s.appendChild(hub);
    const but = lines(s, F.but, 'c-side say--say');
    pop(film, t, hub, { from: { autoAlpha: 0, scale: 0.7 } });
    const shutter = $('.c7-shutter', hub);
    film.tl.fromTo(shutter, { yPercent: 0 }, { yPercent: -82, duration: 2.2, ease: 'power2.inOut' }, t + 0.6);
    let manual = false;
    const sound = new Audio('assets/hublot/shutter-sound.mp3'); sound.preload = 'none'; sound.volume = 0.5;
    hub.addEventListener('click', () => { manual = !manual; hub.classList.toggle('is-shut', manual); sound.currentTime = 0; sound.play().catch(() => {}); });
    film.onUpdate((tt) => { const on = tt > t && tt < t + 12 && !document.hidden; if (on && vid.paused && vid.src) vid.play().catch(() => {}); else if (!on && !vid.paused) vid.pause(); });
    focusableWhile(film, hub, t, t + 12);
    film.anchor(t + 0.6, () => centerOf(hub, 0.5, 0.5));
    t = sayHold(film, t + 1.4, but, 2);
    out(film, t, but.box); t += 0.3;
    const list = h('ul', 'c7-count');
    F.count.forEach((x) => { const li = h('li'); li.innerHTML = `<i class="c7-tick"></i>${x}`; list.appendChild(li); });
    s.appendChild(list);
    const lis = $$('li', list);
    pop(film, t, lis, { from: { autoAlpha: 0, x: 30 }, stagger: 0.4, ease: EASE });
    film.tl.fromTo($$('.c7-tick', list), { scale: 0 }, { scale: 1, duration: 0.3, stagger: 0.4, ease: 'back.out(3)' }, t + 0.2);
    lis.forEach((li, i) => film.anchor(t + 0.2 + i * 0.4, () => centerOf($('.c7-tick', li))));
    t += 1.8;
    film.hold(t, 1.6);
    out(film, t + 0.2, [list]); t += 0.6;
    const art = lines(s, [F.art[0], F.art[1], `${F.art[2]} *${F.art[3]}*`], 'c-side say--say c7-art');
    t = popWords(film, t, art.words, { gap: 0.07 });
    const yawn = art.words[art.words.length - 1];
    film.tl.fromTo(yawn, { letterSpacing: '0em' }, { letterSpacing: '0.12em', duration: 1.6, ease: 'sine.inOut' }, t);
    dotAt(film, t, art.ps[2]);
    film.hold(t, 2.4);
    // le hublot reste ouvert pendant que la pièce d'origine s'anime : le chapitre retrouve la durée relative
    // de la référence (13,7 % du film contre 7,2 %), les animations du décor ne sont plus accélérées
    t += 1.8 + PACE.ch7; out(film, t, [art.box, hub]);
    return t + 0.4;
  },

  // 08 · immobilisme : le compteur tourne même quand rien ne change
  ch8(ctx, s, c, t) {
    const { film } = ctx, F = c.film;
    const p = ctx.projects.finance;
    const lead = lines(s, F.lead, 'c-lead say--say');
    t = sayHold(film, t, lead, 1.8);
    out(film, t, lead.box); t += 0.3;
    const cost = lines(s, [F.cost], 'c-lead say--word');
    t = sayHold(film, t, cost, 1.2, 0.12);
    out(film, t, cost.box); t += 0.3;
    const meter = h('div', 'c8-meter');
    meter.innerHTML = `<span class="c8-meter__k">coût de l’immobilisme</span><b class="c8-meter__v">0,00 €</b><span class="c8-meter__u">par an · ${p ? 'point financier' : ''}</span>`;
    const roll = h('div', 'c8-roll');
    F.items.forEach((x) => { const r = h('p', 'c8-line'); r.innerHTML = `<span>${x}</span><i></i>`; roll.appendChild(r); });
    const total = h('p', 'c8-line c8-total', `<span>${p ? p.timeCtx2 || '93,75 h × 104,74 €/h' : ''}</span><b>${p ? p.valueText || '' : ''}</b>`);
    roll.appendChild(total);
    s.append(meter, roll);
    pop(film, t, meter, { from: { autoAlpha: 0, y: -60 } });
    pop(film, t + 0.3, roll, { from: { autoAlpha: 0, scaleY: 0, transformOrigin: '50% 0%' }, ease: 'steps(6)', dur: 0.8 });
    const val = { v: 0 }, target = p ? p.value || 0 : 0;
    const fmt = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    film.tl.fromTo(val, { v: 0 }, { v: target, duration: 4, ease: 'power1.in', onUpdate: () => { $('.c8-meter__v', meter).textContent = fmt.format(val.v) + ' €'; } }, t + 0.4);
    pop(film, t + 0.8, $$('.c8-line', roll), { from: { autoAlpha: 0, y: -10 }, stagger: 0.5, ease: 'steps(3)' });
    film.anchor(t + 0.4, () => centerOf($('.c8-meter__v', meter), 1.06, 0.5));
    t += 4.6;
    film.anchor(t, () => centerOf($('b', total), 1.08, 0.5));
    film.hold(t, 2.2);
    t += 0.3;
    const year = lines(s, [`${F.year[0]} ${F.year[1]} *${F.year[2]}*`], 'c-top say--cap');
    t = sayHold(film, t, year, 1.8, 0.05);
    out(film, t, [year.box, meter, roll]); t += 0.3;
    const rather = lines(s, [`${F.rather[0]} ${F.rather[1]} *${F.rather[2]}*`], 'c-lead say--say');
    t = sayHold(film, t, rather, 2);
    out(film, t, rather.box);
    return t + 0.4;
  },

  // 09 · transmettre : une main tend le dossier à une autre
  ch9(ctx, s, c, t) {
    const { film, loader, g } = ctx, F = c.film;
    const lead = lines(s, F.lead, 'c-lead say--say');
    t = sayHold(film, t, lead, 1.8);
    out(film, t, lead.box); t += 0.3;
    const relay = h('div', 'c9-relay');
    const hl = loader.img(g, 'hand', 'c9-hand c9-hand--l');
    const hr = loader.img(g, 'hand', 'c9-hand c9-hand--r');
    const folder = h('div', 'c9-folder', '<b>PROCÉDURE<br>DE REPRISE</b><i></i>');
    relay.append(hl, folder, hr);
    s.appendChild(relay);
    pop(film, t, [hl, hr], { from: { autoAlpha: 0, x: (i) => (i ? 300 : -300) }, ease: EASE, dur: 0.9 });
    pop(film, t + 0.4, folder, { from: { autoAlpha: 0, y: -60 } });
    film.tl.fromTo(folder, { '--p': 0 }, { '--p': 1, duration: 3, ease: 'power2.inOut' }, t + 1);
    film.anchor(t + 0.4, () => centerOf(folder, 0.5, -0.2));
    t += 4.2;
    const kit = h('div', 'c9-kit');
    F.kit.forEach((k, i) => { const cd = h('span', 'c9-card'); cd.style.setProperty('--i', i); cd.textContent = k; kit.appendChild(cd); });
    s.appendChild(kit);
    pop(film, t, $$('.c9-card', kit), { from: { autoAlpha: 0, y: 40, rotate: 8 }, stagger: 0.3 });
    $$('.c9-card', kit).forEach((cd, i) => film.anchor(t + i * 0.3, () => centerOf(cd, 0.5, -0.12)));
    t += 1.2;
    film.hold(t, 1.4);
    out(film, t + 0.2, [relay]); t += 0.5;
    const less = lines(s, [`${F.less[0]} ${F.less[1]}`, `${F.less[2]} *${F.less[3]}*`], 'c-top say--say');
    t = sayHold(film, t, less, 2);
    out(film, t, [less.box, kit]); t += 0.3;
    const person = lines(s, F.person, 'c-lead say--say');
    t = sayHold(film, t, person, 2.2) + PACE.ch9; // même raison qu'en 07 : durée relative de la référence
    const nis = projectWindow(ctx, s, 'nisaru', 'c9-win');
    if (nis) { pop(film, t - 2, nis, { from: { autoAlpha: 0, y: 60 } }); focusableWhile(film, nis, t - 2, t + 0.4); }
    out(film, t, [person.box].concat(nis ? [nis] : []));
    return t + 0.4;
  },

  // 10 · expérimenter : quatre verbes, puis les expériences tombent dans la pièce
  ch10(ctx, s, c, t) {
    const { film, loader, g } = ctx, F = c.film;
    const verbs = h('div', 'c10-verbs');
    F.verbs.forEach((v, i) => { const p = h('p', 'c10-verb'); p.style.setProperty('--i', i); p.appendChild(words(v)); verbs.appendChild(p); });
    s.appendChild(verbs);
    const vs = $$('.c10-verb', verbs);
    vs.forEach((v, i) => {
      gsap.set(v, { autoAlpha: 0 });
      film.beat(t + i * 0.9, () => gsap.timeline().fromTo(v, { autoAlpha: 0, y: -40 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'back.out(2)' }));
      film.anchor(t + i * 0.9 + 0.1, () => endOf(v));
    });
    // « Échouer » tombe, « Recommencer » le relève
    film.beat(t + 1.3, () => gsap.timeline().to(vs[1], { rotate: 7, y: 8, transformOrigin: '0% 100%', duration: 0.5, ease: 'bounce.out' }));
    film.beat(t + 2.95, () => gsap.timeline().to(vs[1], { rotate: 0, y: 0, duration: 0.4, ease: 'back.out(2)' }));
    t += vs.length * 0.9;
    film.hold(t, 2);
    t += 0.4; out(film, t, verbs); t += 0.4;

    const pit = h('div', 'c10-pit');
    s.appendChild(pit);
    const cards = ctx.experiments.map((x) => {
      const b = h('button', 'c10-card');
      b.type = 'button';
      b.appendChild(loader.img(g, x.shot, 'c10-card__img', ''));
      b.appendChild(h('span', 'c10-card__t', x.title));
      b.setAttribute('aria-label', `${x.title} : ouvrir la fiche`);
      let down = null;
      b.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
      b.addEventListener('click', (e) => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; ctx.openExperiment(x, b); });
      pit.appendChild(b);
      return b;
    });
    const physics = createPit(pit, cards, { low: ctx.low });
    film.cue(t, () => { physics.reset(); physics.start(); }, () => physics.reset());
    film.cue(t + 14, () => physics.stop(), () => physics.start());
    focusableWhile(film, cards, t, t + 14);
    film.anchor(t, () => ({ x: innerWidth * 0.5, y: innerHeight * 0.18 }));
    t += 1.2;
    const most = lines(s, [F.most.join(' ')], 'c-top say--cap');
    t = sayHold(film, t, most, 2, 0.05);
    out(film, t, most.box); t += 0.3;
    const all = lines(s, [`${F.all[0]} ${F.all[1]} *${F.all[2]}*`], 'c-top say--say');
    t = sayHold(film, t, all, 2.6);
    out(film, t, [all.box, pit]);
    return t + 0.4;
  },
};

export function buildChapter(ctx, k, c, t) {
  const { film, stage, dot, loader, table } = ctx;
  const g = loader.group(c.label);
  const stop = table.stop(k, c, t);
  t = stop.t;
  const s = section(stage, `S-ch S-${c.label}`, c.label);
  s.style.zIndex = 25;
  room(s, { wall: c.room, floor: c.floor, horizon: 0.8, photo: c.photoRoom });
  const n = h('p', 'ch-num', `<b class="md">###</b> ${c.num}`);
  s.appendChild(n);
  t = iris(film, stage, dot, t, 1.3, c.room, { photo: c.photoRoom });
  film.mark(`${c.label}:room`, t); // la pièce est ouverte (repère de recalage de la couche photographique)
  film.tl.set(s, { autoAlpha: 1 }, t);
  const local = { ...ctx, g };
  t = DEVICES[c.label](local, s, c, t + 0.2);
  // la fenêtre de l'invité
  const w = projectWindow(local, s, c.guest, 'ch-win');
  if (w) {
    // en paysage, avec la couche photographique : la fenêtre se pose dans l'espace libre du décor d'origine
    placeable(w, t, t + 1.6, (W, H, ww, hh) => {
      const pad = Math.max(16, W * 0.024), hud = Math.max(H * 0.14, 96);
      return [[W - pad - ww, H * 0.88 - hh], [pad, H * 0.88 - hh], [W - pad - ww, (H - hh) / 2], [pad, (H - hh) / 2], [W - pad - ww, hud], [(W - ww) / 2, H * 0.88 - hh], [(W - ww) / 2, hud], [pad, hud]];
    }, { when: (W, H) => W > H });
    pop(film, t, w, { from: { autoAlpha: 0, y: 80, rotate: 3 } });
    film.anchor(t + 0.3, () => centerOf(w, 0.06, 0.05));
    film.hold(t + 0.4, 2.2);
    focusableWhile(film, w, t, t + 1.6);
    t += 1.2;
    out(film, t, w);
    t += 0.3;
  }
  film.mark(`${c.label}:table`, t + 0.55); // la table réapparaît
  t = iris(film, stage, dot, t, 1.1, table.section.style.getPropertyValue('--wall') || '#c99a2e');
  film.tl.set(s, { autoAlpha: 0 }, t);
  film.tl.set(stop.ch, { autoAlpha: 0 }, t);
  return t;
}
