// Abscisses du menu latéral de la branche éditoriale, dans l'ordre de sa courbe.
const stops = [1, .9949, .9796, .9537, .9166, .8669, .8022, .7182, .6065, .4448, 0];
export const handles = ['agentic','sidekick','online','merchandising','retail','payments','operations','shop','marketing','fulfillment','developer'];
const labels = ['Prévention & risques','Maintenance','Performance industrielle','Intelligence documentaire','Qualité & conformité','Amélioration continue','Données & décision','Design & expérimentations','Parcours & identité','Mondes interactifs','Blog'];
export function mountNavigation(chapters) {
  const panel = document.querySelector('#index-panel');
  const trigger = document.querySelector('#menu-toggle');
  const narrow = matchMedia('(max-width: 850px)');
  const ol = panel.querySelector('ol');
  const links = chapters.map(({id,title}, i) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = '#' + id;
    a.className = 'hero-nav-link';
    a.setAttribute('aria-label', title);
    a.style.setProperty('--curve-x', 'calc(var(--curve-start) + ' + stops[i] + ' * var(--curve-width))');
    a.style.setProperty('--number-x', i === 10 ? 'calc(var(--curve-start) - .3em)' : 'calc(var(--curve-x) - 1ch)');
    a.style.setProperty('--guide-length', 'calc(' + (1050 - 100*i) + '% + .25rem)');
    const name = document.createElement('span');
    name.textContent = labels[i];
    const number = document.createElement('span');
    number.textContent = String(i+1).padStart(2,'0');
    const point = document.createElement('i');
    point.className = 'hero-nav-point';
    point.ariaHidden = 'true';
    a.append(name, number, point);
    li.append(a);
    ol.append(li);
    return a;
  });
  function show(open, focus = false) {
    document.body.classList.toggle('index-open', open);
    trigger.setAttribute('aria-expanded', String(open));
    panel.inert = !open;
    document.querySelector('main').inert = narrow.matches && open;
    if (focus) (open ? links.find(a => a.hasAttribute('aria-current')) || links[0] : trigger).focus();
  }
  trigger.onclick = () => show(!document.body.classList.contains('index-open'), true);
  document.querySelector('#index-close').onclick = () => show(false, true);
  panel.addEventListener('click', e => { if (narrow.matches && e.target.closest('a')) show(false, true); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('index-open') && (narrow.matches || panel.contains(e.target))) show(false, true);
    const n = links.indexOf(e.target);
    if (n < 0) return;
    const dest = {ArrowDown:(n+1)%links.length,ArrowUp:(n+links.length-1)%links.length,Home:0,End:links.length-1}[e.key];
    if (dest !== undefined) { e.preventDefault(); links[dest].focus(); }
  });
  narrow.addEventListener('change', () => show(!narrow.matches));
  show(!narrow.matches);
  return i => links.forEach((a,n) => { if(n === i) a.setAttribute('aria-current','location'); else a.removeAttribute('aria-current'); });
}
