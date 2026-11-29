// BUILD.md — physique (Matter.js, chargé à la demande).
// Une fosse : des cartes tombent, s'empilent, se lancent au pointeur. La simulation ne tourne que
// lorsque la scène est visible ; en mouvement réduit ou en mode économie, les cartes sont rangées
// en grille, sans simulation.

let loading = null;
function loadMatter() {
  if (window.Matter) return Promise.resolve(window.Matter);
  if (!loading) loading = new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = 'bmd/vendor/matter.min.js';
    s.onload = () => ok(window.Matter);
    s.onerror = () => ko(new Error('matter.min.js introuvable'));
    document.head.appendChild(s);
  });
  return loading;
}

export function createPit(box, cards, { low = false } = {}) {
  const gsap = window.gsap;
  let M = null, engine = null, bodies = [], walls = [], mouse = null, running = false, dropped = false, tick = null;

  function layoutGrid() {
    const W = box.clientWidth, H = box.clientHeight;
    const cols = Math.max(3, Math.round(W / 220)), cw = W / cols;
    cards.forEach((c, i) => {
      const x = (i % cols) * cw + cw / 2, y = H - (Math.floor(i / cols) + 0.5) * (c.offsetHeight + 12) - 10;
      c.style.transform = `translate(${x - c.offsetWidth / 2}px, ${y - c.offsetHeight / 2}px) rotate(${((i * 37) % 9) - 4}deg)`;
      c.style.opacity = 1;
    });
  }

  async function setup() {
    M = await loadMatter();
    const { Engine, Bodies, Composite, Mouse, MouseConstraint } = M;
    engine = Engine.create({ gravity: { y: 1.1 } });
    const W = box.clientWidth, H = box.clientHeight, T = 200;
    walls = [
      Bodies.rectangle(W / 2, H + T / 2, W * 3, T, { isStatic: true }),
      Bodies.rectangle(-T / 2, H / 2, T, H * 4, { isStatic: true }),
      Bodies.rectangle(W + T / 2, H / 2, T, H * 4, { isStatic: true }),
    ];
    Composite.add(engine.world, walls);
    mouse = Mouse.create(box);
    mouse.pixelRatio = 1;
    // la molette doit continuer de faire défiler le film
    mouse.element.removeEventListener('wheel', mouse.mousewheel);
    mouse.element.removeEventListener('DOMMouseScroll', mouse.mousewheel);
    const mc = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.2, render: { visible: false } } });
    Composite.add(engine.world, mc);
    M.Events.on(mc, 'mouseup', () => {});
  }

  function drop() {
    if (!M) return;
    const { Bodies, Composite, Body } = M;
    for (const b of bodies) Composite.remove(engine.world, b);
    const W = box.clientWidth;
    bodies = cards.map((c, i) => {
      const w = c.offsetWidth, h = c.offsetHeight;
      const b = Bodies.rectangle(W * (0.15 + 0.7 * ((i * 0.618) % 1)), -h - i * 70, w, h, { restitution: 0.25, friction: 0.6, frictionAir: 0.012, chamfer: { radius: 8 } });
      Body.setAngle(b, ((i % 5) - 2) * 0.2);
      b._el = c;
      return b;
    });
    Composite.add(engine.world, bodies);
    dropped = true;
  }

  function step() {
    if (!running || !engine) return;
    M.Engine.update(engine, 1000 / 60);
    for (const b of bodies) {
      const el = b._el;
      el.style.transform = `translate(${(b.position.x - el.offsetWidth / 2).toFixed(1)}px, ${(b.position.y - el.offsetHeight / 2).toFixed(1)}px) rotate(${b.angle.toFixed(3)}rad)`;
      el.style.opacity = 1;
    }
  }

  return {
    async start() {
      if (low) { layoutGrid(); return; }
      if (running) return;
      try { if (!engine) await setup(); } catch { low = true; layoutGrid(); return; }
      if (!dropped) drop();
      running = true;
      if (!tick) { tick = step; gsap.ticker.add(tick); }
    },
    stop() { running = false; },
    reset() {
      running = false; dropped = false;
      if (engine && M) for (const b of bodies) M.Composite.remove(engine.world, b);
      bodies = [];
      cards.forEach((c) => { c.style.opacity = 0; c.style.transform = 'translate(-999px,-999px)'; });
    },
    get active() { return running; },
  };
}
