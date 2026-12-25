// Lundbybadet at Lantmannagatan, 1973: the public baths beside the football ground. A flat house whose upper floor is clad in claret red with a band of
// large windows, over a dark ground floor; the roof of the pool hall lies sunk behind the same red edge. In the yard a round splash pool behind a white
// wall, under a round white roof, and the 50 m pool, which is water of the map.
// Plan and heights: the city's base map. Roofs, solar panels and yard: its aerial photos of 2021, 2023 and 2025. The east side: a photo from the air.
// Guesses: the other sides (the same red with the same windows, fewer of them), the height of the splash pool's wall and roof.
// Local frame: x along the house (east-north-east), z towards the pool (south), y = 0 on the ground at the way in, on the east side; the yard lies about a metre lower.
import { paint } from '../../core/landmark-kit.js';
import { ROOM, at, edges, rect, wall } from './facade.js';
import { UP, range } from './boards.js';

const RED = paint('#8c2440', 37), PLINTH = paint('#3a3c3e', 0), GREY = paint('#b4b6b5', 0), RIM = paint('#d5d6d3', 0), ROOF = paint('#7f8588', 'roofing'), SUNK = paint('#94999c', 'roofing'), PANEL = paint('#262d38', 'enamel');
const FRAME = paint('#2b2d2f', 0), WHITE = paint('#e4e4df', 0), METAL = paint('#a9adae', 0), POOL = paint('#3f86b0', 0), SHALLOW = paint('#5fa9c6', 0), SPRAY = paint('#c0452f', 0), GLASS = paint('#4d5b62', 'pane');
const TOP = 9.6, SPLIT = 3.3, LOW = 5;
const HOUSE = [[-39.4, -39.4], [34.6, -39.4], [34.6, -5], [-27.2, -5], [-27.2, -23.2], [-39.4, -23.2]], WING = rect(-37.2, -27.2, -23.2, -5), PIT = rect(-26.9, 22.4, -23, -5.3);
const HUTS = [[-40, -33.8, 5, 17, 3.1], [-15.2, -6.6, 28.7, 32.4, 2.7]]; // by the splash pool, and by the long pool
const SPLASH = [-18.6, 10], R = 9.6, SHADE = [-20.6, 7.9], arc = (a, r = R, c = SPLASH) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
const POOL50 = [-27.2, 23.4, 39.2, 55.9], LINE = paint('#1f4f63', 0); // the water of the map
const WALL = [[0.92, 2.62], [2.86, 6.45]].map(([a, b]) => { const n = Math.ceil((b - a) * 6); return range(n + 1).map((i) => a + ((b - a) * i) / n); }); // two pieces, open to the south-east

export default [
  { name: 'Lundbybadet', at: [-2291, -1333], origin: [-2282, -1312], heading: 15.2, door: [37, -8], fine: true, build,
    gone: [[-2315, -1292], [-2285, -1277.8], [-2284.5, -1283], [-2280.7, -1278.4]], // the huts: drawn here
    solids: [HOUSE, WING, range(36).map((i) => arc((i * Math.PI) / 18, R + 0.15)), ...HUTS.map(([a, b, c, d]) => rect(a, b, c, d))] },
];

function build(p, f, drop, ground) {
  const foot = -drop - 0.5;
  house(p, f, foot);
  yard(p, f, foot, ground);
}

function house(p, f, foot) {
  const sides = edges(HOUSE);
  sides.forEach((e, i) => {
    if (i === 3) { wall(f, e, LOW, TOP, RED); return; } // above the low wing
    const grey = i === 1 ? 6 : 0, P = (u) => u / e.len;
    f.quad(PLINTH, ...plate(e, (i === 4 ? -0.5 : 0.5) / e.len, 1 - 0.5 / e.len, foot, SPLIT, -0.5), [e.n[0], 0, e.n[1]]);
    f.quad(FRAME, ...ledge(e, SPLIT), [0, -1, 0]);
    f.quad(RED, ...plate(e, 0, 1 - P(grey), SPLIT, TOP), [e.n[0], 0, e.n[1]]);
    if (grey) f.quad(GREY, ...plate(e, 1 - P(grey), 1, SPLIT, TOP), [e.n[0], 0, e.n[1]]);
    const n = i === 1 ? 4 : Math.max(1, Math.floor(e.len / 14)), w = i === 1 ? 5 : 5.6, span = e.len - grey;
    for (const k of range(n)) { // the band of windows
      const m = (span * (k + 0.5)) / n + (i === 1 ? 0.8 : 0);
      f.window(...at(e, m), ...e.n, 5.6, w, 2.1, { frame: FRAME, bar: FRAME, fw: 0.09, out: 0.04, depth: 0.16, bars: [2, 0], thick: 0.06, lit: 0.5 });
    }
    const m = Math.floor((e.len - 1) / 3.2);
    for (const k of range(m)) { // ground floor: glass between dark panels, set back
      const a = (0.5 + ((e.len - 1) * k) / m) / e.len, b = a + 2.7 / e.len, kind = (k * 5 + i) % 7;
      if (i === 0 ? kind < 5 : i === 1 && k < m - 3 ? kind < 3 : kind > 5) continue;
      f.quad(kind % 2 ? ROOM : GLASS, ...plate(e, a, b, 0.25, SPLIT - 0.35, -0.46), [e.n[0], 0, e.n[1]]);
    }
  });
  // Roofs: the pale rim, the sunk roof of the hall with red walls round it, the wing.
  p.prism(WING, foot, LOW, GREY, ROOF); f.walls(p.grow(WING, 0.05), LOW - 0.25, LOW + 0.1, RIM);
  f.walls(p.grow(HOUSE, 0.05), TOP - 0.22, TOP + 0.12, RIM); f.walls(PIT, TOP - 1.9, TOP, RED, true);
  const flat = (r, y, hex) => f.quad(hex, ...r.map(([x, z]) => [x, y, z]), UP);
  for (const r of [rect(-39.4, 34.6, -39.4, -23), rect(22.4, 34.6, -23, -5)]) flat(r, TOP, ROOF);
  for (const r of [rect(-27.2, -26.9, -23, -5), rect(-26.9, 22.4, -5.3, -5)]) flat(r, TOP, RIM);
  flat(PIT, TOP - 1.9, SUNK);
  // Plant on the roof, and the rows of solar panels.
  for (const [x0, x1, z0, z1, y, h, hex] of [[14.5, 22, -25.4, -21.2, TOP - 1.9, 3.1, METAL], [16, 21.6, -20.8, -13, TOP - 1.9, 1.7, WHITE], [23, 25, -31.6, -29.2, TOP, 1.1, METAL], [10, 11.4, -38.4, -34, TOP, 0.9, METAL]]) p.block(x0, x1, y, y + h, z0, z1, hex);
  const rows = (x0, x1, z0, z1) => { const n = Math.round((z1 - z0) / 1.85); for (const k of range(n)) { const z = z0 + ((z1 - z0) * (k + 0.9)) / n; f.quad(PANEL, [x0, TOP + 0.12, z], [x1, TOP + 0.12, z], [x1, TOP + 0.42, z - 1.1], [x0, TOP + 0.42, z - 1.1], [0, 1, 0.27]); f.quad(METAL, [x0, TOP, z - 1.1], [x1, TOP, z - 1.1], [x1, TOP + 0.42, z - 1.1], [x0, TOP + 0.42, z - 1.1], [0, 0, -1]); } };
  rows(-38, -29.6, -38, -25); rows(-26, 1.4, -38, -34.5); rows(-24.4, 1.4, -34.5, -25); rows(2.2, 7.8, -32, -25); rows(17, 33.6, -38, -32.5); rows(27, 33.6, -32.5, -10); rows(23.4, 33.6, -10, -6);
  // The canopy round the south-east corner, over the way in.
  for (const r of [rect(22.5, 36.5, -5, -2.2), rect(34.6, 36.5, -11.2, -5)]) p.prism(r, LOW, LOW + 0.35, RIM, ROOF);
  for (const [x, z] of [[23, -2.6], [29.5, -2.6], [36.1, -2.6], [36.1, -10.8]]) tin(p, 0.11, 0.11, LOW - foot, METAL, x, foot, z, 8);
}

/** A drum of height h that stands at height y. */
const tin = (p, rTop, rFoot, h, hex, x, y, z, sides) => p.cyl(rTop, rFoot, h, sides, hex, x, y + h / 2, z);
/** The four corners of a piece of wall from t0 to t1 of its length, `d` metres out. */
const plate = (e, t0, t1, y0, y1, d = 0) => { const q = (t, y) => { const [x, z] = at(e, e.len * t); return [x + e.n[0] * d, y, z + e.n[1] * d]; }; return [q(t0, y0), q(t1, y0), q(t1, y1), q(t0, y1)]; };
const ledge = (e, y) => { const [a, b] = plate(e, 0, 1, y, y), [c, d] = plate(e, 0, 1, y, y, -0.5); return [a, b, d, c]; };

function yard(p, f, foot, ground) {
  const [cx, cz] = SPLASH, y = Math.max(...range(12).map((i) => ground(...arc((i * Math.PI) / 6)))) + 0.06; // level with the ground on its highest side, on a white foot where that falls away
  tin(p, R - 0.2, R - 0.2, y + 0.05 - foot, WHITE, cx, foot, cz, 36); tin(p, R - 3.4, R - 3.4, 0.07, POOL, -20.1, y, 8.6, 36); tin(p, 2.2, 2.2, 0.1, SHALLOW, SHADE[0], y, SHADE[1], 24);
  for (const run of WALL) run.slice(1).forEach((b, i) => p.prism([arc(run[i], R + 0.15), arc(b, R + 0.15), arc(b, R - 0.15), arc(run[i], R - 0.15)], foot, y + 1.9, WHITE, RIM));
  { const a = 0.545, [x, z] = arc(a, 8.8); p.steps(x, z, Math.cos(a), Math.sin(a), 6.4, y + 0.03, 1); } // steps down through the opening, a guess
  // The round roof on one post.
  tin(p, 0.28, 0.28, 3.4, WHITE, SHADE[0], y, SHADE[1], 14); tin(p, 4.4, 0.4, 0.6, WHITE, SHADE[0], y + 2.8, SHADE[1], 32); tin(p, 4.5, 4.5, 0.22, WHITE, SHADE[0], y + 3.4, SHADE[1], 32);
  for (const [x, z] of [[-15.8, 5], [-24.6, 12.4], [-15, 9.4]]) { tin(p, 0.07, 0.07, 1.9, SPRAY, x, y, z, 8); p.ball(0.24, SPRAY, x, y + 1.95, z); }
  for (const [x0, x1, z0, z1, h] of HUTS) { const g = ground((x0 + x1) / 2, (z0 + z1) / 2); p.block(x0, x1, foot, g + h, z0, z1, GREY); p.block(x0 - 0.3, x1 + 0.3, g + h, g + h + 0.2, z0 - 0.3, z1 + 0.3, ROOF);
    const x = x0 + (x1 - x0) * 0.3, y1 = ground(x, z1 + 0.4); p.block(x, x + 1, y1 - 0.2, y1 + 2.05, z1 - 0.1, z1 + 0.05, FRAME); } // with a door, a guess
  // The long pool: eight lanes marked on its floor, drawn on the water, and the starting blocks at the west end.
  const [x0, x1, z0, z1] = POOL50, wide = (z1 - z0) / 8, n = 10, step = (x1 - x0 - 4) / n;
  for (const k of range(8)) {
    const z = z0 + wide * (k + 0.5), h = (x) => ground(x, z) + 0.09;
    for (const i of range(n)) { const a = x0 + 2 + i * step, b = a + step; f.quad(LINE, [a, h(a), z - 0.13], [b, h(b), z - 0.13], [b, h(b), z + 0.13], [a, h(a), z + 0.13], UP); }
    const g = ground(x0 - 1.3, z); p.block(x0 - 1.6, x0 - 1, g, g + 0.6, z - 0.3, z + 0.3, WHITE);
  }
}
