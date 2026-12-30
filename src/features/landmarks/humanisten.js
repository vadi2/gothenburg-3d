// Humanisten, the university's faculty of humanities by Näckrosdammen: the low northern wing of 2019 (KUB arkitekter). Thirteen slim piers of concrete, their narrow side to the park, carry a band of dark
// brick; behind them an open walk along a hall of glass, with the entrance where it meets the old brick house. Towards the pond glass between fins of concrete over a white foot, a balcony, and terraces of
// rough granite down to the path. The outline, the walk's inner line and all heights are the city's base map's, the front, the entrance and the pond's side are read off three photos (docs/reference/humanisten.md).
// Guesses: how far the balcony reaches, the last twenty metres of the pond's side, and how many terraces there are. The rest of the building: src/buildings/districts/humanisten.js.
// Local frame: x along the front from its western corner, z into the building, y = 0 on the floor of the walk.
import { paint } from '../../core/landmark-kit.js';
import { board, DOWN, field, ledge, range, UP } from './boards.js';

const CONCRETE = paint('#a9a8a2', 'concrete'), SLAB = paint('#b4b2ab', 'paving'), BRICK = paint('#54403b', 129), OLD = paint('#865a4e', 'brick'), COPING = paint('#d9dadb', 0), DECK = paint('#50595f', 'roofing'), CEILING = paint('#b9bab6', 0), LIGHT = paint('#f1ede2', 42);
const GLASS = paint('#41606a', 'paneHall'), POND = paint('#5d8078', 'paneHall'), FRAME = paint('#24282a', 0), WHITE = paint('#dcdcd8', 0), ROUGH = paint('#a19c93', 'granite'), GRASS = paint('#67803f', 0), RAIL = paint('#a9c2c0', 'glass'), BENCH = paint('#6a5140', 'wood');
const L = 29.27, D = 13.1, ARM = 6.2, END = 36.1; // the front, the entrance side, and the arm along the pond: its width and where it ends
const WALK = 3.8, HALL = 24.7; // the glass stands so far behind the front, and ends so far along it
const TOP = 7.59, SOFFIT = 6.3, PIER = 1.5, THICK = 0.42;
const OUTLINE = [[0, 0], [L, 0], [L, D], [ARM, D], [ARM, END], [0, END]];

function build(p, f, drop, ground) {
  const foot = -drop - 0.5, box = (hex, x0, x1, y0, y1, z0, z1) => p.block(x0, x1, y0, y1, z0, z1, hex);
  // The band of brick with a pale edge, the roof, and the ceiling of the walk with its thin lights.
  p.prism(OUTLINE, SOFFIT, TOP, BRICK, DECK); f.band(OUTLINE, TOP - 0.1, TOP + 0.06, 0.05, COPING);
  for (const [x0, x1, z0, z1] of [[0.02, L - 0.02, 0.02, WALK], [HALL, L - 0.02, WALK, D]]) f.quad(CEILING, [x0, SOFFIT - 0.01, z0], [x1, SOFFIT - 0.01, z0], [x1, SOFFIT - 0.01, z1], [x0, SOFFIT - 0.01, z1], DOWN);
  const bay = (L - THICK) / 12, lamp = (x0, x1, z0, z1) => f.quad(LIGHT, [x0, SOFFIT - 0.02, z0], [x1, SOFFIT - 0.02, z0], [x1, SOFFIT - 0.02, z1], [x0, SOFFIT - 0.02, z1], DOWN);
  for (const i of range(12)) { const x = THICK / 2 + (i + 0.5) * bay; lamp(x - 0.03, x + 0.03, i % 2 ? 0.5 : 1.7, i % 2 ? 2 : 3.2); }
  for (const i of range(4)) lamp(26 + (i % 2), 27.4 + (i % 2), 5 + i * 2.1, 5.06 + i * 2.1);
  // Floor and piers.
  box(SLAB, 0, L, foot, 0, 0, WALK + 0.1); box(SLAB, HALL - 0.1, L, foot, 0, WALK + 0.1, D);
  for (const i of range(13)) box(CONCRETE, i * bay, i * bay + THICK, 0, SOFFIT, 0, PIER);
  box(CONCRETE, L - PIER, L, 0, SOFFIT, 4.4, 4.4 + THICK);
  p.steps(0, 2.9, -1, 0, 2.8, 0, 0.5); // from the walk down to the park, in place of the map's stair, which ends at the foot of the wall
  // Glass: panes two metres wide in dark frames, with a level bar at half height.
  const wall = (P, len, n, hex, from = 0) => {
    const w = (len - from) / n;
    for (const i of range(n)) for (const [y0, y1] of [[0.08, 3.35], [3.45, SOFFIT - 0.02]]) field(f, P, hex, from + i * w + 0.035, from + (i + 1) * w - 0.035, y0, y1, 0);
    field(f, P, FRAME, from, len, 0, SOFFIT, -0.03); for (const i of range(n + 1)) ledge(f, P, FRAME, from + i * w - 0.035, from + i * w + 0.035, 0, SOFFIT, 0.05); ledge(f, P, FRAME, from, len, 3.35, 3.45, 0.05); ledge(f, P, FRAME, from, len, 0, 0.08, 0.05);
  };
  wall(board([HALL, WALK], [-1, 0], [0, -1]), HALL, 12, GLASS);
  { // The entrance: two pairs of glass doors beside the old house, under a slab without its letters.
    const P = board([HALL, D], [0, -1], [1, 0]), E = 3.5; wall(P, D - WALK, 3, GLASS, E);
    field(f, P, FRAME, 0, E, 0, SOFFIT, -0.03); field(f, P, GLASS, 0.05, E - 0.05, 3.45, SOFFIT - 0.02); ledge(f, P, CONCRETE, 0, E, 2.55, 3.35, 0.12);
    for (const [a, b] of [[0.12, 1.02], [1.06, 1.96], [2.1, 2.9]]) { field(f, P, FRAME, a - 0.05, b + 0.05, 0, 2.5, 0.01); field(f, P, GLASS, a + 0.06, b - 0.06, 0.12, 2.4, 0.03); p.limb(P(b - 0.14, 0.9, 0.09), P(b - 0.14, 1.5, 0.09), 0.018, 0.018, COPING, 5); }
    const Q = board([L, D], [-1, 0], [0, -1]); field(f, Q, OLD, 0, L - HALL, 0, SOFFIT); // the old house's wall under the roof
  }
  // Towards the pond: fins of concrete from the ground up, four bays of glass over the whole height, then two floors with a balcony before the upper one.
  {
    const P = board([0, WALK], [0, 1], [-1, 0]), len = END - WALK, n = 13, w = len / n, high = 4, FLOOR = 2.95;
    field(f, P, WHITE, 0, len, foot, 0); field(f, P, FRAME, 0, len, 0, SOFFIT, -0.02);
    for (const i of range(n)) {
      const a = i * w + 0.17, b = (i + 1) * w - 0.17;
      for (const [y0, y1] of i < high ? [[0.05, 3.35], [3.43, SOFFIT - 0.05]] : [[0.05, 2.5], [FLOOR + 0.3, SOFFIT - 0.05]]) field(f, P, POND, a, b, y0, y1);
      if (i >= high) field(f, P, CONCRETE, a - 0.02, b + 0.02, 2.55, FLOOR + 0.22, 0.03);
    }
    for (const i of range(n + 1)) ledge(f, P, CONCRETE, Math.max(0, i * w - 0.15), Math.min(len, i * w + 0.15), foot, SOFFIT, 0.18);
    const from = high * w - 0.05, to = len - 1.2, out = 2;
    ledge(f, P, CONCRETE, from, to, FLOOR - 0.02, FLOOR + 0.22, out); f.quad(SLAB, P(from, FLOOR + 0.23, 0), P(to, FLOOR + 0.23, 0), P(to, FLOOR + 0.23, out), P(from, FLOOR + 0.23, out), UP);
    const y0 = FLOOR + 0.3, y1 = y0 + 1.05, rail = (a, b, d0, d1, s) => { f.quad(RAIL, P(a, y0, d0), P(b, y0, d1), P(b, y1, d1), P(a, y1, d0), s); f.quad(RAIL, P(a, y0, d0), P(b, y0, d1), P(b, y1, d1), P(a, y1, d0), s.map((v) => -v)); p.limb(P(a, y1, d0), P(b, y1, d1), 0.02, 0.02, COPING, 4); };
    for (let t = from; t < to - 0.1; t += (to - from) / 9) rail(t + 0.03, t + (to - from) / 9 - 0.03, out - 0.06, out - 0.06, P.n);
    rail(from + 0.04, from + 0.04, 0.1, out - 0.06, [0, 0, -1]); rail(to - 0.04, to - 0.04, 0.1, out - 0.06, [0, 0, 1]);
  }
  // Terraces of rough granite blocks with grass behind them and benches on them, down towards the path.
  for (const [k, to] of [11.4, 14, 16.5, 17.5, 20.5].entries()) {
    const y = -0.5 - k * 0.44, x = -1.7 - k * 1.45, from = 6.6; if (ground(x, (from + to) / 2) > y - 0.05) continue;
    box(ROUGH, x, x + 0.5, Math.min(ground(x, from), ground(x, to)) - 0.5, y, from, to); f.quad(GRASS, [x + 0.5, y - 0.05, from], [Math.min(0, x + 1.45 + (k ? 0 : 0.3)), y - 0.05, from], [Math.min(0, x + 1.45 + (k ? 0 : 0.3)), y - 0.05, to], [x + 0.5, y - 0.05, to], UP);
    for (const z of [from, to]) f.quad(ROUGH, [x + 0.5, y - 0.9, z], [x + 1.45, y - 0.9, z], [x + 1.45, y - 0.05, z], [x + 0.5, y - 0.05, z], [0, 0, z === from ? -1 : 1]);
    if (k) box(BENCH, x + 0.03, x + 0.45, y + 0.02, y + 0.13, from + 1 + (k % 2) * 2.4, from + 5 + (k % 2) * 2.4);
    p.bare([x - 0.2, from], [x + 1.5, from], [x + 1.5, to], [x - 0.2, to]);
  }
}

const solids = [[[-8, 6.6], [0, 6.6], [0, 20.5], [-8, 20.5]]]; // the terraces; the outline itself stops the bike too, since the walk lies up to two metres over the ground

export default [{ name: 'Humanisten, the wing by the pond', at: [1055, 1388], origin: [1046.2, 1388.8], heading: 38.7, sea: 30.73, door: [27, 10], solids, build }];
