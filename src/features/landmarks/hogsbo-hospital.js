// The local hospital in Högsbotorp (57-20): a long house of mottled red brick, four floors, a fifth set back in pale sheet under solar panels, beds of
// stonecrop on the ledges beside it. Outline, eaves (15.2 m over the ground) and the canopy at the main door are the city's survey (Baskarta); the roof, its panels and the café
// terrace are off the aerial photo of 2025, walls and windows off published photos. Guesses: the height of the fifth floor, the boxes of glass in the north-west, the canopy over
// the way in for goods, and the number of windows on the walls no photo shows.
import { paint } from '../../core/landmark-kit.js';
import { at, edges, wall } from './facade.js';

const BRICK = paint('#bd9581', 'brick'), COURSE = paint('#ad8673', 'brick'), SHEET = paint('#beb8ac', 'copper'), METAL = paint('#646b70', 0), COPING = paint('#8b9194', 0), FRAME = paint('#2b3133', 0);
const GLASS = paint('#2f4f55', 'pane'), FELT = paint('#4c5359', 'roofing'), BED = paint('#6b5a34', 0), PANEL = paint('#1d2735', 'pane'), LOUVRE = paint('#394246', 0), DECK = paint('#8d8a82', 'step'), PAVED = paint('#c4bdad', 'step');
const AT = [-2080, 4505], from = (list) => list.map(([x, z]) => [x - AT[0], z - AT[1]]), box = (x0, z0, x1, z1) => from([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);

const RING = from([[-2095.3, 4420.2], [-2092, 4513.5], [-2094.1, 4513.4], [-2094.8, 4590.6], [-2082.7, 4590.7], [-2082.6, 4579.7], [-2070.5, 4579.8], [-2070.4, 4568.3], [-2063.6, 4568.3], [-2063.5, 4564.1],
  [-2060.2, 4564.2], [-2060, 4552.1], [-2070.2, 4552], [-2070.1, 4545.2], [-2063.4, 4545.2], [-2063.3, 4541], [-2059.9, 4541.1], [-2059.8, 4529], [-2070, 4528.9], [-2069.9, 4522.1], [-2059.7, 4522.2], [-2059.6, 4514],
  [-2062.3, 4440.6], [-2074, 4441.1], [-2074.6, 4425.5], [-2082.5, 4425.8], [-2082.7, 4419.8]]);
const UPPER = from([[-2090.9, 4425.8], [-2080, 4425.8], [-2080, 4445.6], [-2067.4, 4445.6], [-2065.3, 4519.5], [-2070.4, 4519.5], [-2070.4, 4563.6], [-2076.2, 4563.6], [-2076.2, 4574.8], [-2090.4, 4574.8], [-2090.6, 4501], [-2088.6, 4501]]);
const FLOOR = 3.75, ROOF = 14.6, TOP = 15.2, HIGH = 18.6; // m over the ground at the main door: a floor; the lower roofs, their parapet, and the upper roof
const glazed = { frame: FRAME, bar: FRAME, fw: 0.07, out: 0.02, depth: 0.22, bars: [0, 0], lit: 0.3 };
const DOORS = 75.8, STAIR = [85.6, 92.6]; // m along the west front: the middle of the canopy, the wall of glass

export default [{ name: 'Högsbo, hospital', at: [-2085, 4500], origin: AT, heading: 0, door: from([[-2093.4, 4495]])[0], build }];

function build(p, f, drop) {
  const E = edges(RING), foot = -drop - 0.4, [front, , west] = E;
  f.walls(RING, foot, TOP, BRICK);
  p.prism(RING, ROOF - 0.05, ROOF, FELT, FELT); f.walls(p.grow(RING, -0.35), ROOF, TOP, FELT, true);
  for (const e of E) {
    f.block(...at(e, e.len / 2, -0.38), ...e.n, e.len, TOP - 0.02, TOP + 0.07, 0.45, COPING);
    for (const y of [FLOOR, 3 * FLOOR]) f.block(...at(e, e.len / 2), ...e.n, e.len, y - 0.2, y + 0.05, 0.05, COURSE);
  }
  E.forEach((e, i) => {
    if (e === front) entrance(p, f, e);
    else if (i !== 1) for (let k = 0; k < 4; k++) windows(f, e, k, (t) => e === west && k % 2 && beside(WEST_BAYS, t));
    const [n, step] = spread(e); // the pipes come down between two windows
    if (e.len > 20) for (let k = 2; k < n; k += 6) if (e !== front || k < 24) f.drain(e, EDGE + k * step, foot, TOP, { hex: METAL });
  });
  for (const t of WEST_BAYS) for (const k of [1, 3]) bay(f, west, t, k * FLOOR);
  roofs(p, f);
  ground(p, f, E[21]);
}

const BAYS = [12.5, 27.3, 42], WEST_BAYS = [9, 17.6, 30.6, 41.6, 56.6]; // m along the west fronts: the boxes of glass
const beside = (bays, t) => bays.some((u) => Math.abs(t - u) < 2.2);
const EDGE = 0.9; // m from a corner to the first window's share of the wall
/** How many windows a wall has on a floor, and how far apart. */
const spread = (e) => { const long = e.len - 2 * EDGE, n = Math.max(1, Math.round(long / 2.45)); return [n, long / n]; };

/** One floor's windows along a wall: a wide one, then two narrow ones, on walls under 13 m only wide ones; all as tall. */
function windows(f, e, k, skip = () => false) {
  const [n, step] = spread(e), few = e.len < 13;
  for (let i = 0; i < n; i++) {
    const t = EDGE + (i + 0.5) * step;
    if (!skip(t)) f.window(...at(e, t), ...e.n, k * FLOOR + 0.95, few || i % 3 === 0 ? 1.45 : 0.75, 2.05, glazed);
  }
}

/** The west front as far as the wall of glass: long blank fields of brick above, the entrance under a flat canopy. */
function entrance(p, f, e) {
  const wide = 18.2, door = (t) => Math.abs(t - DOORS) < wide / 2 + 0.8, stair = (t) => t > STAIR[0] - 1;
  for (let k = 0; k < 4; k++) windows(f, e, k, (t) => stair(t) || (k === 0 && door(t)) || (k > 1 && t > 46) || (k % 2 && beside(BAYS, t)));
  for (const t of BAYS) for (const k of [1, 3]) bay(f, e, t, k * FLOOR);
  for (const t of [52, 59.4, 66.8, 74.2, 81.6]) f.block(...at(e, t), ...e.n, 0.5, 3 * FLOOR - 3, TOP - 0.9, 0.05, COURSE);
  f.block(...at(e, 56), ...e.n, 1.7, 9.6, 12.4, 0.06, LOUVRE);
  for (let i = 0; i < 4; i++) f.window(...at(e, DOORS + (i - 1.5) * 4.3), ...e.n, 0.02, 3.7, 3.3, { ...glazed, bars: [i < 2 ? 3 : 2, 1], lit: 1, depth: 0.3 });
  const [x, z] = at(e, DOORS); // the canopy, on slim posts
  f.block(x, z, ...e.n, wide, 3.95, 4.5, 3.6, METAL); f.block(x, z, ...e.n, wide + 0.2, 4.44, 4.56, 3.7, COPING);
  for (let i = 0; i < 5; i++) { const [a, b] = at(e, DOORS + (i - 2) * 4.3, 3.1); p.box(0.22, 3.95 + 0.4, 0.22, COPING, a, 3.95 / 2 - 0.2, b); }
  const [t0, t1] = STAIR, m = (t0 + t1) / 2, w = t1 - t0, y0 = 0.1, y1 = 12.9;
  f.window(...at(e, m), ...e.n, y0, w, y1 - y0, { ...glazed, bars: [3, 5], thick: 0.05, lit: 1 });
}

/** A box of glass that stands out of the wall, between a head and a foot of grey sheet. */
function bay(f, e, t, y) {
  const w = 2.9, d = 0.85, spot = (u, out) => at(e, t + u, out), skin = edges([spot(-w / 2, 0), spot(w / 2, 0), spot(w / 2, d), spot(-w / 2, d)]).slice(1);
  f.block(...spot(0, 0), ...e.n, w, y + 0.1, y + 0.85, d, METAL); f.block(...spot(0, 0), ...e.n, w + 0.1, y + 2.85, y + 3.4, d + 0.05, METAL);
  for (const s of skin) {
    wall(f, s, y + 0.85, y + 2.85, GLASS);
    for (const u of s.len > 2 ? [0.06, 0.8, s.len - 0.06] : [s.len - 0.06, 0.06]) f.block(...at(s, u, -0.03), ...s.n, 0.12, y + 0.85, y + 2.85, 0.07, FRAME);
  }
}

function roofs(p, f) {
  f.walls(UPPER, ROOF, HIGH, SHEET); p.prism(p.grow(UPPER, 0.25), HIGH - 0.1, HIGH + 0.12, COPING, FELT);
  const beds = [from([[-2094.8, 4420.9], [-2090.9, 4420.9], [-2090.9, 4425.8], [-2088.9, 4467], [-2093.1, 4467]]), box(-2079.2, 4426.6, -2075.1, 4440.6), from([[-2067, 4441.5], [-2063, 4441.5], [-2060.3, 4514], [-2060.3, 4521.4], [-2065, 4521.4]])];
  for (const ring of beds) p.prism(ring, ROOF, ROOF + 0.12, COPING, BED);
  p.prism(from([[-2093, 4467.6], [-2089, 4467.6], [-2088.7, 4497], [-2092, 4497]]), ROOF, ROOF + 0.08, DECK, DECK); // the roof terrace
  for (let z = 4470; z < 4496; z += 5.2) f.window(...from([[-2090.9 + (z - 4425.8) * 0.0306 - 0.02, z]])[0], -1, 0, ROOF + 0.1, 1.9, 2.3, { ...glazed, lit: 0.5 });
  // Solar panels in rows across, tilted to the south.
  const rows = (x0, x1, z0, z1, lean = 0) => { for (let z = z0; z < z1; z += 1.76) { const s = lean * (z - z0), P = (x, up, q) => [x + s - AT[0], HIGH + up, z + q - AT[1]]; f.quad(PANEL, P(x0, 0.45, -0.55), P(x1, 0.45, -0.55), P(x1, 0.18, 0.55), P(x0, 0.18, 0.55), [0, 1, 0.2]); } };
  rows(-2088.8, -2082, 4431, 4498, 0.028); rows(-2077.6, -2068.8, 4447.5, 4498, 0.028); rows(-2088.8, -2081.8, 4514, 4562); rows(-2079.3, -2071.6, 4514, 4562);
  const [[a, c]] = from([[-2077, 4501.6]]); // the roof light over the hall, and plant
  p.box(15.4, 1, 2.6, COPING, a, HIGH + 0.5, c); f.quad(GLASS, [a - 7.5, HIGH + 1.05, c - 1.1], [a + 7.5, HIGH + 1.05, c - 1.1], [a + 7.5, HIGH + 1.02, c + 1.1], [a - 7.5, HIGH + 1.02, c + 1.1], [0, 1, 0]);
  for (const [x, z, w, d, h] of [[-2080.6, 4449.5, 2.2, 2.2, 1.6], [-2076.2, 4485, 2, 2, 1.4], [-2075.5, 4478, 1.2, 1.2, 1], [-2081.4, 4527.5, 2.2, 2.4, 1.6], [-2083.9, 4524.5, 1.2, 1.2, 1], [-2083.9, 4541, 1.2, 1.2, 1], [-2087.4, 4566, 1.1, 5, 0.9], [-2084.2, 4567, 1.1, 4, 0.9],
    [-2080.6, 4505.5, 1.4, 1.2, 1.2], [-2078.3, 4505.5, 1.4, 1.2, 1.2], [-2075.7, 4505.3, 1.4, 1.2, 1.2], [-2073.4, 4505.3, 1.4, 1.2, 1.2]]) p.box(w, h, d, METAL, x - AT[0], HIGH + 0.1 + h / 2, z - AT[1]);
  const [[lx, lz]] = from([[-2063.4, 4512]]); p.box(2.6, 1.6, 5, GLASS, lx, ROOF + 0.8, lz); // a second roof light, on the eastern ledge
}

/** What is paved round it: the walk and the forecourt in the west, the café terrace in the east. And the small canopy over the way in for goods. */
function ground(p, f, e) {
  const sheet = (x0, z0, x1, z1) => {
    const nx = Math.ceil(x1 - x0), nz = Math.ceil((z1 - z0) / 2), P = (i, k) => { const [[a, c]] = from([[x0 + ((x1 - x0) * i) / nx, z0 + ((z1 - z0) * k) / nz]]); return [a, p.ground(a, c) + 0.07, c]; };
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) f.quad(PAVED, P(i, k), P(i + 1, k), P(i + 1, k + 1), P(i, k + 1), [0, 1, 0]);
    p.bare(...box(x0, z0, x1, z1));
  };
  sheet(-2059.6, 4480, -2053.4, 4514); sheet(-2098.5, 4424, -2092.3, 4478); sheet(-2110, 4478, -2092, 4513.4); sheet(-2098, 4513.4, -2094.2, 4590);
  f.block(...at(e, e.len - 4, 0), ...e.n, 5, 4.2, 4.5, 2.2, METAL);
}
