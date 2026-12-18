// Planche de 8 lignes × 16 poses, sans lissage ni post-traitement papier.
const spells = {
  poing: [0, 304, 4], pied: [1, 480, 5], garde: [2, 600, 5], saut: [3, 496, 6],
  combo: [4, 640, 7], chef: [5, 480, 5], gravure: [6, 800, 6], victoire: [7, 960, 6],
};

export function createDuelPixels(H) {
  const atlas = new URL('./duel-pixels.png', import.meta.url);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const point = new H.THREE.Vector3();
  const live = new Map();
  // Un seul voile fugitif sous les commandes. Rien ne reste dans le décor.
  // Éclats des quatre coins. Les deux fronts se rejoignent au milieu de chaque bord.
  const colors = {
    poing: ['#3431c7','#48c7ff','#edffff'], pied: ['#bb2420','#ff872b','#ffea71'],
    combo: ['#a32137','#ff5727','#ffdb5b'], garde: ['#652a9d','#ca79ff','#fff1ff'],
    saut: ['#10756e','#56e2c6','#c5ffe1'], chef: ['#a31f36','#ff5231','#ffd377'],
    victoire: ['#147b7f','#65ffde','#ffdf77'],
  };
  let rim, wave;
  function edges(id, received = false) {
    if (reduced.matches || !colors[id] || (wave?.received && !received)) return;
    if (!rim) {
      rim = document.createElement('canvas');
      rim.setAttribute('aria-hidden', 'true');
      rim.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:4;pointer-events:none;image-rendering:pixelated';
    }
    rim.width = Math.round(240 * innerWidth / innerHeight);
    rim.height = 240;
    wave = { id, received, time: 0, duration: received ? .47 : id === 'combo' ? .52 : .32 };
    document.body.appendChild(rim);
  }
  function drawEdges(dt) {
    if (!wave) return;
    const { id, received, time, duration } = wave;
    const u = time / duration;
    if (u >= 1 || reduced.matches) { rim.remove(); wave = null; return; }
    wave.time += dt;
    const g = rim.getContext('2d'), w = rim.width, h = rim.height;
    const power = received ? 1 : id === 'combo' || id === 'victoire' ? .75 : .38;
    const reach = 1 - (1 - u) ** 3;
    g.clearRect(0,0,w,h);
    g.globalAlpha = Math.min(1, (1-u)*2) * (received ? 1 : .84);
    const palette = colors[id];
    for (let side = 0; side < 4; side++) {
      const length = side % 2 ? h : w;
      g.save();
      g.translate(side === 1 || side === 2 ? w : 0, side >= 2 ? h : 0);
      g.rotate(side * Math.PI / 2);
      for (let x = 0; x < length; x++) {
        const d = Math.min(x,length-1-x) * 2 / length;
        const front = Math.max(0,1-Math.abs(reach-d)*4);
        const tooth = Math.max(0,1-Math.abs(((x + side*7) % 17) - 8)/5);
        const size = power * (1-u) * (2 + 11*front + 7*(1-d)**4 + tooth*6);
        for (let i = 0; i < 3; i++) {
          g.fillStyle = palette[i];
          g.fillRect(x,0,1,Math.round(size * [1,.63,.24][i]));
        }
        if (x%13 === 0 && front > .12) {
          const y = Math.round(size + 9*front);
          g.fillRect(x-1,y,3,1); g.fillRect(x,y-2,1,5);
        }
      }
      g.restore();
    }
  }
  let veil, remaining = 0;
  function impact(guarded) {
    veil ??= document.createElement('canvas');
    veil.setAttribute('aria-hidden', 'true');
    veil.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:4;pointer-events:none;image-rendering:pixelated';
    veil.width = Math.round(200 * innerWidth / innerHeight);
    veil.height = 200;
    const g = veil.getContext('2d'), w = veil.width, h = veil.height;
    const tint = guarded ? '#9151da' : '#c82428';
    g.fillStyle = tint;
    g.globalAlpha = guarded ? .07 : .16;
    g.fillRect(0,0,w,h);
    for (let k = 1; k <= 18; k++) {
      const x = Math.round(k*w/108), y = Math.round(k*h/108);
      g.globalAlpha = guarded ? .035 : .06;
      g.fillRect(0,0,w,y); g.fillRect(0,h-y,w,y);
      g.fillRect(0,y,x,h-2*y); g.fillRect(w-x,y,x,h-2*y);
    }
    if (!reduced.matches) {
      for (let k = 0; k < 56; k++) {
        const a = k * Math.PI / 28, dx = Math.cos(a), dy = Math.sin(a);
        const edge = .51 / Math.max(Math.abs(dx), Math.abs(dy));
        const reach = edge * (1 - (.12 + .45 * Math.abs(Math.sin(k*57))) * (guarded ? .6 : 1));
        const width = 2 + k%5;
        g.fillStyle = k%3 ? tint : guarded ? '#abf8ff' : '#ffba59';
        g.globalAlpha = k%3 ? .76 : .57;
        g.beginPath();
        g.moveTo(w*(.5+edge*dx)-width*dy,h*(.5+edge*dy)+width*dx);
        g.lineTo(w*(.5+edge*dx)+width*dy,h*(.5+edge*dy)-width*dx);
        g.lineTo(w*(.5+reach*dx),h*(.5+reach*dy));
        g.fill();
      }
    }
    remaining = 1;
    document.body.appendChild(veil);
    edges(guarded ? 'garde' : 'chef', true);
  }
  let image;
  function prepare() {
    if (image) return;
    image = new Image();
    image.src = atlas.href;
  }
  function stop(id) {
    live.get(id)?.node.remove();
    live.delete(id);
  }
  function clear() {
    veil?.remove(); remaining = 0;
    rim?.remove(); wave = null;
    for (const id of live.keys()) stop(id);
  }
  function play(id, x, y, z, size, delay = 0) {
    prepare();
    stop(id);
    const node = document.createElement('div');
    node.setAttribute('aria-hidden', 'true');
    node.dataset.sort = id;
    node.style.cssText = 'position:fixed;left:0;top:0;width:128px;height:128px;pointer-events:none;z-index:4;image-rendering:pixelated;transform-origin:0 0;background-image:url("' + atlas.href + '");';
    node.hidden = true;
    document.body.appendChild(node);
    live.set(id, { node, x, y, z, size, age: -delay });
  }
  function draw(dt) {
    drawEdges(dt);
    if (remaining > 0) {
      veil.style.opacity = remaining ** 2 * (reduced.matches ? .35 : 1);
      remaining = Math.max(0, remaining - dt * 2.6);
      if (!remaining) veil.remove();
    }
    for (const [id, fx] of live) {
      const [row, duration, peak] = spells[id];
      const { node, x, y, z, size, age } = fx;
      fx.age += dt * 1000;
      if (age < 0) continue;
      if (!fx.started && id !== 'chef') { fx.started = true; edges(id); }
      if (age >= duration) { stop(id); continue; }
      point.set(x, y, z).project(H.camera);
      node.hidden = Math.abs(point.z) > 1;
      const frame = reduced.matches ? peak : Math.floor(16 * age / duration);
      const width = Math.round(Math.min(innerHeight * size, innerWidth * .52));
      const centerX = id === 'victoire' ? innerWidth / 2 : (1 + point.x) * innerWidth / 2;
      const left = Math.round(centerX - width / 2);
      const centerY = id === 'victoire' ? innerHeight * .52 : (1 - point.y) * innerHeight / 2;
      const top = Math.round(centerY - width * (id === 'saut' ? 93 / 128 : .5));
      node.style.backgroundPosition = (-128 * frame) + 'px ' + (-128 * row) + 'px';
      node.style.transform = 'translate(' + left + 'px,' + top + 'px) scale(' + width / 128 + ')';
    }
  }
  return { prepare, play, draw, clear, impact, ready: () => !!image?.naturalWidth };
}
