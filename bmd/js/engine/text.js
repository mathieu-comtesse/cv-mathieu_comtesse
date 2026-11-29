// BUILD.md — fabrique de texte : éléments, mots découpés, emphases.

export function h(tag, cls = '', html = '') {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (html) el.innerHTML = html;
  return el;
}

// Découpe un texte en mots (<span class="w">), espaces conservées.
// *un ou plusieurs mots* → italique serif (emphase), ponctuation finale comprise.
export function words(text, cls = 'w') {
  const frag = document.createDocumentFragment();
  const parts = String(text).split(/(\s+)/);
  let em = false;
  for (let p of parts) {
    if (!p) continue;
    if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p.includes(' ') ? ' ' : ' ')); continue; }
    let on = em;
    if (p.startsWith('*')) { p = p.slice(1); on = true; em = true; }
    const close = p.match(/\*([.,:;!? ]*)$/);
    if (close) { p = p.slice(0, close.index) + close[1]; em = false; }
    const s = document.createElement('span');
    s.className = cls + (on ? ' em' : '');
    s.textContent = p;
    frag.appendChild(s);
  }
  return frag;
}

// Une ligne « dite » : bloc de mots, prête à être révélée mot à mot.
export function say(text, cls = 'say') {
  const p = h('p', cls);
  p.appendChild(words(text));
  return p;
}

// Découpe en lettres (pour les titres monumentaux).
export function letters(text, cls = 'ch') {
  const frag = document.createDocumentFragment();
  for (const c of String(text)) {
    const s = document.createElement('span');
    s.className = cls;
    s.textContent = c === ' ' ? ' ' : c;
    frag.appendChild(s);
  }
  return frag;
}

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
