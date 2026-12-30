// Göteborgs stadsteater on Götaplatsen (Carl Bergsten, 1934), in the square's own frame: the front looks along +x, the corner with
// the porch stands at z = 88.45 on Berzeliigatan. Shapes and colours after photographs of the front, the corner and the roofs.
import { C, KIND, paint } from '../../core/landmark-kit.js';

const BRICK = paint('#b0a683', KIND.yellow + 64), STONE = paint('#b1aba0', KIND.granite + 96), SHAFT = '#918d86', VEINED = paint('#a6a29c', KIND.granite + 64), DARK = paint('#262328', 'enamel');
const PANE = paint('#35414b', 'paneLit'), FOYER = paint('#3a4148', 'paneRoom'), OAK = '#8a4f22', SASH = '#d9d5c8', GILT = '#a8823a';
const ROOF = paint('#64796d', 'copper'), PALE_ROOF = paint('#8fb3a2', 'copper'), LANTERN = paint('#9cc5b1', 'copper'), EDGE = paint('#6f8a7c', 'copper'), SHEET = paint('#3f4540', 'copper');
const LIT = paint('#efeee8', KIND.rim + 32), CASE = paint('#2c3036', KIND.rim + 32), SOFFIT = paint('#c9a45c', KIND.brick + 32); // The pillars' stone is lit from its foot after dark; light lines, poster cases (dark glass by day) and the gilded ceiling over the doors
const PALE = paint('#b4b0a8', KIND.granite + 64), GREYER = paint('#96928c', KIND.granite + 64); // veins in the marble
const FIGURE = paint('#a59a84', 'ochre'), STEEL = paint('#a9adae', KIND.gold + 32), HANDLE = '#a8281e', JOINT = '#4a4642', BRASS = paint('#8a6a34', KIND.brick + 32), SPRUCE = '#2f4a30', TWIG = '#3f5f3a';

const FRONT = -31.35, Z0 = 49.5, Z1 = 88.45, BACK = -48.8, FOOT = 5.1, HEAD = 9.8, TOP = 15.1, REST = 14, BAY = 4, BAYS = 9, FIRST = 51.2;
const PORCH = { x0: -44.6, x1: -32.4, z: 92.8 }; // the balcony's floor widens round the corner into the roof of a porch
/** The porch's posts, [x, z, half width, round]: they stop the bike. */
export const POSTS = [[-32.9, 92.3, 0.42, false], [-36.6, 92.3, 0.4, true], [-40.3, 92.3, 0.4, true], [-44.1, 92.3, 0.42, false]];

export function buildTheatre(THREE, p, drop, ring, { face, letters, lights }) {
  const { block, box, cyl } = p;
  const oblong = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  /** Window flat on a wall: pale surround, glass, one post and one bar. */
  const sash = (x, z, nx, nz, y, w, h, bars = true) => {
    p.window(x, z, nx, nz, y - 0.09, w + 0.18, h + 0.18, false, SASH, 0.03); p.window(x, z, nx, nz, y, w, h, false, PANE, 0.05);
    const along = nx ? [0.05, 0.06] : [0.06, 0.05], X = x + nx * 0.06, Z = z + nz * 0.06;
    box(along[0], h, along[1], SASH, X, y + h / 2, Z);
    if (bars) box(nx ? 0.05 : w, 0.06, nx ? w : 0.05, SASH, X, y + h * 0.62, Z);
  };

  // Everything behind the front house: plain brick with rows of small windows, under a low sheet-metal roof with a green edge.
  const wing = ring.filter(([, z]) => z < 88).map(([x, z]) => [Math.min(x, z > 48 && x > -50 ? BACK : x), Math.min(z, 87.5)]).filter(([x, z], i, all) => { const q = all[(i + 1) % all.length]; return Math.hypot(q[0] - x, q[1] - z) > 0.3; });
  p.prism(p.grow(wing, 0.12), -drop, 0.7, C.graniteDark, C.graniteDark);
  p.prism(wing, 0.7, REST, BRICK, ROOF); p.prism(p.grow(wing, 0.28), REST - 0.12, REST + 0.12, EDGE, ROOF);
  const FELT = paint('#35373a', 'roofing'), felt = (r) => p.prism(r, REST + 0.1, REST + 0.18, FELT, FELT); // black and flat: the low east wing, and a strip beside the tower
  felt([[-97, 40.2], [-123.9, 40.2], [-125.4, 29.8], [-78, 23.6], [-78, 34.5], [-97, 34.5]]); felt([[-82, 53.5], [-82, 34.5], [-75, 34.5], [-75, 53.5]]);
  const mid = wing.reduce(([a, b], [x, z]) => [a + x / wing.length, b + z / wing.length], [0, 0]);
  wing.forEach((a, i) => {
    const b = wing[(i + 1) % wing.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(l / 3.7);
    if (n < 2 || (a[0] > BACK - 1 && b[0] > BACK - 1)) return;
    const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], turn = Math.sign(uz * ((a[0] + b[0]) / 2 - mid[0]) - ux * ((a[1] + b[1]) / 2 - mid[1])) || 1, nx = uz * turn, nz = -ux * turn;
    for (let k = 0; k < n; k++) {
      const t = (l * (k + 0.5)) / n, x = a[0] + ux * t, z = a[1] + uz * t, put = (y, w, h, du = 0) => { p.window(x + ux * du, z + uz * du, nx, nz, y - 0.08, w + 0.16, h + 0.16, false, SASH, 0.03); p.window(x + ux * du, z + uz * du, nx, nz, y, w, h, false, PANE, 0.05); };
      put(11.4, 0.72, 1.05, -0.62); put(11.4, 0.72, 1.05, 0.62); put(6.2, 0.78, 2.7); if (k % 3 !== 1) put(1.9, 0.78, 2.3);
      if (k % 4 === 2) cyl(0.07, 0.07, REST, 6, SHEET, x + ux * 1.85 + nx * 0.1, REST / 2, z + uz * 1.85 + nz * 0.1);
    }
  });
  block(-82.6, -72, -drop, 9.4, 87, 89.9, BRICK); block(-82.85, -71.75, 9.4, 9.62, 87, 90.15, EDGE);
  for (const x of [-80, -77.3, -74.6]) sash(x, 89.9, 0, 1, 4.6, 0.8, 2.8);

  // The house, and the tower over the stage with its row of green roof lights.
  block(-88, -53, REST, 17.8, 54, 84, BRICK); block(-88.3, -52.7, 17.8, 18.05, 53.7, 84.3, EDGE); block(-88.1, -52.9, 18.05, 18.15, 53.9, 84.1, ROOF);
  block(-94, -76, REST, 26, 55, 84, BRICK); block(-94.3, -75.7, 26, 26.25, 54.7, 84.3, EDGE); block(-94.1, -75.9, 26.25, 26.35, 54.9, 84.1, PALE_ROOF);
  for (const z of [59, 65.7, 73.3, 80]) sash(-76, z, 1, 0, 20.6, 1.3, 1.7);
  for (const x of [-90, -85, -80]) { sash(x, 84, 0, 1, 20.6, 1.1, 1.6); sash(x, 55, 0, -1, 20.6, 1.1, 1.6); }
  // Along its front edge a long narrow lantern, as in the city's aerial photo of 2025; how high it stands is a guess.
  block(-82.4, -77.6, 26.3, 28.1, 59, 81, PANE); block(-82.8, -77.2, 28.1, 28.4, 58.6, 81.4, LANTERN);
  for (let i = 0; i <= 16; i++) for (const x of [-82.4, -77.6]) box(0.16, 1.8, 0.14, EDGE, x, 27.2, 59 + (22 * i) / 16);
  for (let i = 0; i <= 3; i++) for (const z of [59, 81]) box(0.14, 1.8, 0.16, EDGE, -82.4 + (4.8 * i) / 3, 27.2, z);
  for (const [x, z] of [[-59, 60], [-59, 70], [-59, 79], [-70, 62], [-70, 76]]) { box(1.5, 0.5, 1.5, SHEET, x, 18.3, z); cyl(0.5, 0.9, 0.22, 4, C.white, x, 18.65, z); }

  // The front house: veined stone below, an open row of pillars and columns with the foyer's glass behind them, brick above.
  const deep = 1.3, side = -41.9, x0 = FRONT - deep, z1 = Z1 - deep;
  block(BACK, FRONT, 0.4, FOOT, Z0, Z1, VEINED); block(BACK - 0.05, FRONT + 0.06, -drop, 0.4, Z0 - 0.06, Z1 + 0.06, C.graniteDark);
  block(BACK, x0, FOOT, HEAD, Z0, z1, BRICK); block(BACK, side, FOOT, HEAD, z1, Z1, BRICK); block(x0, FRONT, FOOT, HEAD, Z0, FIRST - 0.4, BRICK); block(BACK, FRONT, HEAD, TOP, Z0, Z1, BRICK);
  block(FRONT - 0.3, FRONT + 0.06, HEAD - 0.12, HEAD + 0.32, FIRST - 0.55, Z1 + 0.06, STONE); block(side - 0.15, FRONT + 0.06, HEAD - 0.12, HEAD + 0.32, Z1 - 0.3, Z1 + 0.06, STONE);
  // Low hipped roof behind a thin green edge.
  block(BACK - 0.2, FRONT + 0.4, TOP, TOP + 0.24, Z0 - 0.4, Z1 + 0.4, EDGE);
  { const y = TOP + 0.24, t = 17.3, [a, b, c, d] = [BACK - 0.1, FRONT + 0.32, Z0 - 0.32, Z1 + 0.32], m = (a + b) / 2, e = c + 8.6, g = d - 8.6;
    p.tris([b, y, d, b, y, c, m, t, e, b, y, d, m, t, e, m, t, g, a, y, c, a, y, d, m, t, g, a, y, c, m, t, g, m, t, e, a, y, d, b, y, d, m, t, g, b, y, c, a, y, c, m, t, e], ROOF); }
  { // On its back a square house of copper under a low pointed roof, the palest of all from above.
    const [a, b, c, d] = [-51, -42.4, 62, 78.6], y = 19.2, m = (a + b) / 2, t = 20.5;
    block(a, b, REST, y, c, d, LANTERN); p.tris([b, y, d, b, y, c, m, t, c + 4.3, b, y, d, m, t, c + 4.3, m, t, d - 4.3, a, y, c, a, y, d, m, t, d - 4.3, a, y, c, m, t, d - 4.3, m, t, c + 4.3, a, y, d, b, y, d, m, t, d - 4.3, b, y, c, a, y, c, m, t, c + 4.3], LANTERN);
  }
  block(BACK - 0.4, BACK + 2, 0, 17.2, 87, Z1 + 0.35, BRICK); block(BACK - 0.5, BACK + 2.1, 17.2, 17.4, 86.9, Z1 + 0.45, EDGE); // chimney where the two houses meet

  const pillar = (x, z) => block(x - 0.42, x + 0.42, FOOT, HEAD, z - 0.42, z + 0.42, STONE);
  const column = (x, z) => { cyl(0.23, 0.27, HEAD - FOOT - 0.62, 12, SHAFT, x, (HEAD + FOOT - 0.62) / 2, z); cyl(0.4, 0.23, 0.34, 10, C.trim, x, HEAD - 0.46, z); box(0.78, 0.18, 0.78, C.trim, x, HEAD - 0.21, z); };
  /** Foyer window 3.2 m wide, facing +x or +z: brown frame of four lights, white curtains at the ends. */
  const foyer = (x, z, nx) => {
    const nz = 1 - nx, h = HEAD - FOOT, put = (w, ht, u, y, o, hex) => box(nx ? 0.08 : w, ht, nx ? w : 0.08, hex, x + nx * o + nz * u, y, z + nz * o + nx * u);
    p.window(x, z, nx, nz, FOOT, BAY, h, false, FOYER, 0.04);
    for (const u of [-1.42, 1.42]) put(0.42, h - 0.2, u, FOOT + h / 2, 0.03, C.white);
    for (const u of [-1.66, -0.62, 0.62, 1.66]) put(0.13, h, u, FOOT + h / 2, 0.1, OAK);
    for (const y of [FOOT + 0.12, FOOT + 2.45, HEAD - 0.2]) put(3.4, 0.13, 0, y, 0.1, OAK);
  };
  for (let i = 0; i <= BAYS; i++) {
    const z = FIRST + i * BAY; pillar(FRONT - 0.42, z);
    if (i < BAYS) { foyer(x0, z + BAY / 2, 1); column(FRONT - 0.42, z + BAY / 2); }
  }
  for (const x of [-37.5, -41.5]) pillar(x, Z1 - 0.42);
  for (const x of [-35.5, -39.5]) { foyer(x, z1, 0); column(x, Z1 - 0.42); }
  column(FRONT - 0.42, Z1 - 0.42); column(FRONT - 1.5, Z1 - 0.42);

  // Five round windows over every other bay, one with a railing for the flag, a small one at the far end, three on Berzeliigatan.
  for (let i = 0; i < BAYS; i += 2) { const z = FIRST + (i + 0.5) * BAY; p.disc(0.66, STONE, FRONT, 11.55, z, 1, 0, 0.04); p.disc(0.5, PANE, FRONT, 11.55, z, 1, 0, 0.06); box(0.05, 1, 0.05, SASH, FRONT + 0.08, 11.55, z); box(0.05, 0.05, 1, SASH, FRONT + 0.08, 11.55, z); }
  sash(FRONT, 81.2, 1, 0, 12.3, 1, 1.9); sash(FRONT, 57.2, 1, 0, 13.1, 0.6, 0.9, false);
  for (let i = 0; i <= 6; i++) box(0.03, 0.8, 0.03, C.dark, FRONT + 0.35, 12.55, 80.6 + 0.2 * i);
  for (const y of [12.18, 12.95]) { box(0.04, 0.04, 1.24, C.dark, FRONT + 0.35, y, 81.2); for (const z of [80.6, 81.8]) box(0.36, 0.04, 0.04, C.dark, FRONT + 0.18, y, z); }
  p.limb([FRONT, 12.4, 80.5], [FRONT + 4.6, 13.9, 80.5], 0.06, 0.04, C.white, 6);
  for (const x of [-35.2, -39, -42.8]) sash(x, Z1, 0, 1, 12.4, 1, 1.5);
  for (const x of [-35.2, -39, -42.8]) sash(x, Z0, 0, -1, 12.4, 1, 1.5);

  // The balcony runs along the whole front and round the corner.
  const lip = FRONT + 0.95, y0 = FOOT - 0.34;
  block(FRONT, lip, y0, FOOT - 0.02, Z0 - 0.1, Z1, C.white); block(PORCH.x0, PORCH.x1, y0, FOOT - 0.02, Z1, PORCH.z, C.white); block(PORCH.x1, lip, y0, FOOT - 0.02, Z1, Z1 + 1, C.white);
  block(PORCH.x0 + 0.1, PORCH.x1 - 0.1, FOOT - 0.03, FOOT + 0.02, Z1, PORCH.z - 0.1, C.wood); block(PORCH.x0 + 0.3, PORCH.x1 - 0.3, y0 - 0.03, y0, Z1, PORCH.z - 0.3, SOFFIT);
  const path = [[lip, Z0], [lip, Z1 + 0.95], [PORCH.x1, Z1 + 0.95], [PORCH.x1, PORCH.z], [PORCH.x0, PORCH.z], [PORCH.x0, Z1]].map(([x, z], i) => [i < 2 ? x - 0.08 : i < 4 ? x - 0.08 : x + 0.08, z - 0.08]);
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.3)), X = Math.abs(b[0] - a[0]) > 0.1;
    for (let k = 0; k < n; k++) box(0.05, 1, 0.05, C.dark, a[0] + ((b[0] - a[0]) * k) / n, FOOT + 0.5, a[1] + ((b[1] - a[1]) * k) / n);
    for (const y of [0.18, 0.4, 0.62, 0.84]) box(X ? l : 0.02, 0.02, X ? 0.02 : l, C.dark, (a[0] + b[0]) / 2, FOOT + y, (a[1] + b[1]) / 2);
    box(X ? l + 0.06 : 0.07, 0.05, X ? 0.07 : l + 0.06, C.dark, (a[0] + b[0]) / 2, FOOT + 1.02, (a[1] + b[1]) / 2);
  }
  for (const [x, z, r, round] of POSTS) if (round) cyl(r * 0.86, r, y0 + drop, 16, STONE, x, (y0 - drop) / 2, z); else block(x - r, x + r, -drop, y0, z - r, z + r, DARK);
  // Under the porch: dark stone, glass doors to the foyer bar, and a lamp.
  block(-43.6, -34.2, 0, 3.9, Z1, Z1 + 0.05, DARK);
  for (const x of [-42, -39.9, -37.8]) { p.window(x, Z1, 0, 1, 0.1, 1.7, 2.7, false, FOYER, 0.08); for (const e of [-0.85, 0, 0.85]) box(0.08, 2.8, 0.08, GILT, x + e, 1.45, Z1 + 0.1); box(1.78, 0.1, 0.08, GILT, x, 2.85, Z1 + 0.1); }
  lights.push(['Göteborgs stadsteater', -38.4, y0 - 0.2, 90.6, 0, 1]);

  // The marble's veins: long slanting fans, dark and pale, broken where one slab ends.
  const seed = (n) => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); };
  for (let i = 0; i < 46; i++) {
    const high = i % 3 === 0, front = i < 38, a = front ? 77.2 + 11 * seed(i) : 0, hex = i % 5 < 2 ? PALE : GREYER, lean = 0.5 + 0.7 * seed(i + 50), w = 0.02 + 0.07 * seed(i + 90);
    let y = high ? 2.7 + 1.2 * seed(i + 20) : 0.5 + 3.4 * seed(i + 20), u = front ? a : -34.1 + 2.6 * seed(i), len = 0.5 + 0.9 * seed(i + 70);
    for (let k = 0; k < 3; k++) {
      const v = u + len * lean * (i % 2 ? 1 : -1) * (0.7 + 0.6 * seed(i * 3 + k)), t = Math.min(4.7, y + len), at = (q, h) => (front ? [FRONT + 0.012, h, q] : [q, h, Z1 + 0.012]);
      if (t <= y || v < (front ? 76.9 : -34.1) || v > (front ? Z1 : FRONT)) break;
      const e = w * (1 - k * 0.3), [A, B, D, E] = [at(u - e, y), at(u + e, y), at(v + e * 0.8, t), at(v - e * 0.8, t)];
      p.tris([...A, ...B, ...D, ...A, ...D, ...E, ...A, ...D, ...B, ...A, ...E, ...D], hex); u = v; y = t;
    }
  }
  // Left of the entrance the stone is bare but for the lit poster cases; to the right, under the canopy, it is nearly black.
  block(FRONT, FRONT + 0.05, 1.2, 2.55, 77.7, 86.1, C.dark);
  for (let i = 0; i < 9; i++) { const z = 78.2 + i * 0.93; p.window(FRONT, z, 1, 0, 1.28, 0.84, 1.19, false, CASE, 0.07); }
  for (const x of [-32.6, -33.5]) p.window(x, Z1, 0, 1, 1.28, 0.8, 1.19, false, CASE, 0.03);
  block(FRONT, FRONT + 0.075, 0, 3.15, 50.4, 76.6, DARK);
  for (const [a, b] of [[50.4, 53.4], [57.4, 62.4], [72.4, 76.6]]) { // the joints between the polished slabs
    for (const y of [0.76, 2.24]) box(0.012, 0.014, b - a, JOINT, FRONT + 0.075, y, (a + b) / 2);
    for (let z = a + 1.45; z < b - 0.4; z += 1.45) box(0.012, 3.12, 0.014, JOINT, FRONT + 0.075, 1.56, z);
  }
  // The doors: glass behind broad bands of bright steel, on every leaf bent to the left, to the right and down into the foot rail; hooks above, by
  // turns square and round. Drawn a metre wide as one sees them, x to the right.
  const shape = (draw) => { const q = new THREE.Shape(); draw(q); return new THREE.ExtrudeGeometry(q, { depth: 0.05, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1, curveSegments: 7 }); };
  const PI = Math.PI, T = 0.17, bend = (q, y0, y1, e) => { // a band in from one side, round and out again: e = 1 bends on the left, -1 on the right
    const r = (y1 - y0) / 2, m = (y0 + y1) / 2, u = (v) => (e > 0 ? v : 1 - v), c = 0.12 + r, back = e > 0 ? [PI / 2, PI * 1.5] : [PI / 2, -PI / 2];
    q.moveTo(u(0.92), y1); q.lineTo(u(c), y1); q.absarc(u(c), m, r, ...back, e < 0); q.lineTo(u(0.92), y0); q.lineTo(u(0.92), y0 + T); q.absarc(u(c), m, r - T, back[1], back[0], e > 0); q.lineTo(u(0.92), y1 - T); q.closePath();
  };
  const leaf = [
    shape((q) => bend(q, 1.57, 2.13, 1)), shape((q) => bend(q, 0.88, 1.42, -1)),
    shape((q) => { q.moveTo(0.92, 0.72); q.lineTo(0.42, 0.72); q.absarc(0.42, 0.42, 0.3, PI / 2, PI, false); q.lineTo(0.12, 0.18); q.lineTo(0.12 + T, 0.18); q.lineTo(0.12 + T, 0.42); q.absarc(0.42, 0.42, 0.3 - T, PI, PI / 2, true); q.lineTo(0.92, 0.72 - T); q.closePath(); }),
  ];
  const hooks = [
    shape((q) => [[0.02, 2.84], [0.02, 2.67], [0.54, 2.67], [0.54, 2.42], [0.71, 2.42], [0.71, 2.84]].forEach(([u, y], n) => (n ? q.lineTo(u, y) : q.moveTo(u, y)))),
    shape((q) => { q.moveTo(0, 2.95); q.lineTo(0, 2.67); q.lineTo(0.6, 2.67); q.absarc(0.6, 2.55, 0.12, PI / 2, 0, true); q.lineTo(0.72, 2.42); q.lineTo(0.89, 2.42); q.lineTo(0.89, 2.55); q.absarc(0.6, 2.55, 0.29, 0, PI / 2, false); q.lineTo(0.2, 2.84); q.lineTo(0.2, 2.95); q.closePath(); }),
  ];
  /** A row of `n` leaves of a metre, from z on. */
  const doors = (z, n) => {
    p.window(FRONT, z + n / 2, 1, 0, 0, n, 2.98, false, FOYER, 0.09);
    const bar = (a, b, y, h, out = 0.15) => box(0.08, h, b - a, STEEL, FRONT + out, y, (a + b) / 2);
    bar(z, z + n, 0.1, 0.17); bar(z, z + n, 2.38, 0.09); bar(z, z + n, 2.97, 0.06);
    for (let i = 0; i <= n; i++) { const edge = i % n ? 0.085 : 0.05; bar(z + i - edge, z + i + edge, 1.18, 2.36, 0.16); if ((n - i) % 2 === 0) bar(z + i - 0.03, z + i + 0.03, 2.68, 0.56); }
    for (let i = 0; i < n; i++) {
      const at = new THREE.Matrix4().makeRotationY(PI / 2).setPosition(FRONT + 0.11, 0, z + n - i);
      for (const g of [...leaf, hooks[i % 2]]) p.add(g.clone(), STEEL, at);
      if (i % 2) box(0.05, 0.56, 0.035, HANDLE, FRONT + 0.23, 1.15, z + n - i - 0.13);
    }
  };
  doors(62.4, 10); doors(53.4, 4);

  // The canopy: a thin plate with a rounded corner, a lit band of running red words round its edge and the name standing on top.
  const reach = 4.9, r = 3.5, c0 = 50.4, c1 = 76.8, arc = Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * (Math.PI / 2); return [FRONT + reach - r + r * Math.cos(a), c1 - r + r * Math.sin(a)]; });
  const plate = [[FRONT, c0], [FRONT + reach, c0], ...arc, [FRONT, c1]];
  p.prism(plate, 3.12, 3.56, LIT, SHEET); p.prism(p.grow(plate, 0.05), 3.56, 3.66, C.dark, SHEET); p.prism(p.grow(plate, -0.12), 3.09, 3.13, SOFFIT, SOFFIT);
  const upper = p.grow(plate, -0.9).map(([x, z], i) => [i && i < plate.length - 1 ? x : FRONT, z]); p.prism(upper, 3.66, 4.3, C.dark, SHEET); // the dark face behind the name
  p.tris(plate.slice(1, -1).flatMap(([x, z], i) => { const q = plate[i + 2]; return [FRONT + 1, 3.08, 64, x, 3.08, z, q[0], 3.08, q[1]]; }), SOFFIT);
  const under = (z) => reach - 0.14 - (z > c1 - r ? r - Math.sqrt(r * r - (z - c1 + r) ** 2) : 0); // the ceiling is laid in square panels
  for (let z = c0 + 1; z < c1 - 0.4; z++) box(under(z) - 0.1, 0.02, 0.03, BRASS, FRONT + (under(z) + 0.1) / 2, 3.075, z);
  for (let k = 1; k < reach; k++) { let z = c1 - 0.2; while (under(z) < k) z -= 0.05; box(0.03, 0.02, z - c0 - 0.1, BRASS, FRONT + k, 3.075, (z + c0 + 0.1) / 2); }
  letters(face(p, FRONT + reach, 62, 1, 0), 'DANS  TEATER  MUSIK  HUMOR  BARNTEATER', 3.34, 0.25, 0.01, '#b3271f', 1.12, 0.012);
  letters(face(p, FRONT + 4.12, 72, 1, 0), 'STADSTEATERN', 4.02, 0.58, 0, LIT, 1.02, 0.09);
  box(0.05, 0.06, 5.8, C.dark, FRONT + 4.1, 3.7, 72);
  for (const z of [53, 57.5, 62, 66.5, 71]) { cyl(0.16, 0.16, 0.06, 10, C.glass, FRONT + 2.6, 3.06, z); lights.push(['Göteborgs stadsteater', FRONT + 2.6, 2.95, z, 1, 0]); }
  cyl(0.04, 0.05, 0.4, 8, C.dark, FRONT + 4.45, 3.85, 52.4); p.add(new THREE.SphereGeometry(0.27, 14, 10), LIT, new THREE.Matrix4().makeTranslation(FRONT + 4.45, 4.3, 52.4)); // a white globe at the far end
  for (const z of [70.4, 64.4]) for (const e of [-0.55, 0.55]) { // handrails down the steps, in pairs
    const a = [FRONT + 3.2, 0.9, z + e], b = [FRONT + 4.75, 0.3, z + e]; p.limb(a, b, 0.025, 0.025, C.dark, 7); for (const [x, y] of [a, b]) cyl(0.022, 0.022, 0.95, 7, C.dark, x, y - 0.47, z + e);
  }
  for (const [i, z] of [52.6, 58.2, 61.6, 73.4].entries()) { // dark tubs with small spruces beside the doors: whorls of drooping twigs round a stem
    const x = FRONT + 0.52, high = 1.25 + 0.2 * seed(i + 7); cyl(0.29, 0.23, 0.52, 14, C.dark, x, 0.26, z); cyl(0.31, 0.31, 0.05, 14, C.dark, x, 0.51, z); cyl(0.02, 0.035, high, 5, C.wood, x, 0.5 + high / 2, z);
    for (let k = 0; k < 9; k++) for (let j = 0, n = 11 - k; j < n; j++) {
      const t = k / 9, a = (j / n) * PI * 2 + k * 1.3 + 0.4 * seed(i * 31 + k * 7 + j), l = (0.4 - 0.34 * t) * (0.8 + 0.4 * seed(i + k * 13 + j * 3)), y = 0.68 + (high - 0.2) * t;
      p.limb([x, y + 0.08, z], [x + l * Math.cos(a), y - 0.05 * (1 - t), z + l * Math.sin(a)], 0.075 - 0.04 * t, 0.012, (j + k) % 3 ? SPRUCE : TWIG, 4);
    }
    p.limb([x, 0.4 + high, z], [x, 0.66 + high, z], 0.035, 0.008, TWIG, 4);
  }
  // Two carved women in long folds carry it.
  for (const z of [60.4, 51.7]) {
    const x = FRONT + 2.6, ell = (y, a, h, b, dx = 0, dz = 0) => p.add(new THREE.SphereGeometry(1, 12, 8), FIGURE, new THREE.Matrix4().makeScale(a, h, b).setPosition(x + dx, y, z + dz));
    block(x - 0.32, x + 0.32, -0.3, 0.3, z - 0.32, z + 0.32, STONE);
    cyl(0.2, 0.27, 1.35, 14, FIGURE, x, 0.97, z); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; p.limb([x + 0.27 * Math.cos(a), 0.3, z + 0.27 * Math.sin(a)], [x + 0.17 * Math.cos(a), 1.62, z + 0.19 * Math.sin(a)], 0.035, 0.02, FIGURE, 5); }
    ell(1.66, 0.2, 0.26, 0.25); ell(2.12, 0.16, 0.42, 0.2); ell(2.38, 0.14, 0.13, 0.27); cyl(0.065, 0.075, 0.2, 10, FIGURE, x, 2.56, z); ell(2.76, 0.125, 0.165, 0.115); ell(2.84, 0.14, 0.12, 0.135, -0.03);
    for (const s of [-1, 1]) { p.limb([x, 2.4, z + s * 0.25], [x + 0.03, 1.98, z + s * 0.29], 0.06, 0.05, FIGURE, 7); p.limb([x + 0.03, 1.98, z + s * 0.29], [x + 0.17, 1.72, z + s * 0.12], 0.05, 0.035, FIGURE, 7); }
    box(0.5, 0.16, 0.5, STONE, x, 3.02, z);
  }
  p.steps(FRONT, 69, 1, 0, 39, 0, 3.4);
}
