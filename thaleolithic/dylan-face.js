// Dylan's grotesque faces: cut-paper pieces glued over his printed photo (img/dylan-tete.webp, 240 x 333). The same
// pieces serve the dodge game (inline SVG over the <img>) and the 3D village (drawn once into a canvas texture laid
// on the head card). Each piece: a flat ink, a dark cut edge and a short warm shadow, like the rest of the paper.
export const FACE_W = 240, FACE_H = 333;
const INK = '#2a1a1e', SH = 'rgb(42 24 40 / .45)';
const eye = (x, y, r, px, py) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fbf6ea" stroke="${INK}" stroke-width="4"/><circle cx="${x + px}" cy="${y + py}" r="${r * 0.36}" fill="${INK}"/><circle cx="${x + px - r * 0.12}" cy="${y + py - r * 0.12}" r="${r * 0.1}" fill="#fbf6ea"/>`;
const brow = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L${x2} ${y2} L${x2} ${y2 + 13} L${x1} ${y1 + 15} Z" fill="#3a2418" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
export const FACES = {
  // pushing hard while he runs: knitted brows, gritted teeth
  effort: brow(38, 118, 104, 138) + brow(202, 118, 136, 138)
    + `<rect x="84" y="244" width="72" height="26" rx="8" fill="#fbf6ea" stroke="${INK}" stroke-width="4"/><path d="M96 246v22M108 246v22M120 246v22M132 246v22M144 246v22M86 257h68" stroke="${INK}" stroke-width="2.5"/>`
    + `<path d="M206 96c8 12 10 20 2 26c-8-5-8-14-2-26z" fill="#bfe0f0" stroke="${INK}" stroke-width="2.5"/>`,
  // a stone in his lane: eyes out of his head, a small round mouth
  scared: eye(72, 150, 30, 0, -10) + eye(166, 150, 30, 0, -10) + brow(40, 92, 102, 80) + brow(198, 92, 136, 80)
    + `<ellipse cx="120" cy="262" rx="16" ry="20" fill="#5a1612" stroke="${INK}" stroke-width="4"/>`,
  // hit: crossed googly eyes, a howling mouth with its tongue out
  hit: eye(72, 148, 33, 12, 6) + eye(168, 148, 33, -12, 6) + brow(36, 84, 104, 100) + brow(204, 84, 136, 100)
    + `<ellipse cx="120" cy="266" rx="40" ry="44" fill="#5a1612" stroke="${INK}" stroke-width="4"/><path d="M86 244q34-14 68 0v10q-34-10-68 0z" fill="#fbf6ea" stroke="${INK}" stroke-width="2.5"/><ellipse cx="128" cy="292" rx="20" ry="14" fill="#e07a7a" stroke="${INK}" stroke-width="3"/>`,
  // a dodge or a job done: a huge toothy grin, blushing cheeks, brows up
  grin: brow(42, 108, 104, 100) + brow(198, 108, 136, 100)
    + `<circle cx="52" cy="222" r="18" fill="#e8846a" opacity=".75"/><circle cx="188" cy="222" r="18" fill="#e8846a" opacity=".75"/>`
    + `<path d="M58 236q62 70 124 0q-62 22-124 0z" fill="#fbf6ea" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M78 244v14M98 249v20M120 251v22M142 249v20M162 244v14" stroke="${INK}" stroke-width="2.5"/>`,
};
export const faceSvg = (name) => `<svg viewBox="0 0 ${FACE_W} ${FACE_H}" xmlns="http://www.w3.org/2000/svg" style="filter:drop-shadow(1.5px 2.5px 0 ${SH})">${FACES[name] || ''}</svg>`;
/** One canvas per face for the 3D head card (null until drawn): draw(name) resolves when it is ready. */
export function faceCanvas(name, scale = 1) {
  return new Promise((done) => {
    const img = new Image(), c = document.createElement('canvas'); c.width = FACE_W * scale; c.height = FACE_H * scale;
    img.onload = () => { c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); done(c); };
    img.onerror = () => done(null);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(faceSvg(name).replace(/ style="[^"]*"/, ''));
  });
}
