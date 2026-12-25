// Rambergsrinken, the ice rink south of the football ground Rambergsvallen: a hall of sheet under one low barrel roof, 66 by 37 m, a flat wing at each end
// and three containers behind it.
// Plan and height of the eaves: the city's base map. The dark roof, the pale blue gable and the yellow band under the eaves to the north: its aerial photo of 2025 and a photo from the air.
// Guesses: how far the roof rises (read off that photo, good to a metre), and the doors and windows.
// Local frame: x along the hall (east), z across it (south), y = 0 on the ground west of it.
import { paint } from '../../core/landmark-kit.js';
import { ROOM, edges, rect, wall } from './facade.js';
import { DOWN, UP, range } from './boards.js';

const SHEET = paint('#9fb3ba', 37), PALE = paint('#a9bcc2', 37), YELLOW = paint('#b9a63a', 37), ROOF = paint('#54575a', 'roofing'), FLAT = paint('#74797c', 'roofing'), RIM = paint('#8d9395', 0);
const FRAME = paint('#e1e3e1', 0), GATE = paint('#6e7a80', 37), BOX = paint('#5d686e', 37), COOLER = paint('#c3c7c7', 0);
const L = 32.9, W = 18.5, EAVES = 4, RISE = 4.6, OUT = 0.35, N = 18;
const HALL = rect(-L, L, -W, W), WEST = rect(-42.7, -L, -17.4, 16.3), EAST = rect(L, 39.9, -14, 15), BOXES = [-22.5, -12.2, -1.3].map((x) => rect(x, x + 9, 21.8, 24.8));

const RADIUS = (W * W + RISE * RISE) / (2 * RISE), SPAN = Math.asin(W / RADIUS);
/** A point of the vault, from -1 at the north side to 1 at the south side, `up` metres outside it: [z, y, and the way it looks]. */
const vault = (t, up = 0) => { const a = t * SPAN; return [Math.sin(a) * (RADIUS + up), EAVES + RISE - RADIUS + Math.cos(a) * (RADIUS + up), [0, Math.cos(a), Math.sin(a)]]; };

export default [
  { name: 'Rambergsrinken', at: [-2198, -1238], origin: [-2197.9, -1237.4], heading: -1.04, door: [-44, 0], fine: true, build, solids: [HALL, WEST, EAST, ...BOXES] },
];

function build(p, f, drop, ground) {
  const foot = -drop - 0.5, steps = range(N + 1).map((i) => (2 * i) / N - 1);
  for (const [i, t] of steps.entries()) {
    if (!i) continue;
    const [z0, y0] = vault(steps[i - 1], 0.12), [z1, y1] = vault(t, 0.12), [, , n] = vault((t + steps[i - 1]) / 2), [a0, b0] = vault(steps[i - 1]), [a1, b1] = vault(t);
    f.quad(ROOF, [-L - OUT, y0, z0], [L + OUT, y0, z0], [L + OUT, y1, z1], [-L - OUT, y1, z1], n);
    for (const s of [-1, 1]) {
      f.quad(PALE, [s * L, EAVES, a0], [s * L, EAVES, a1], [s * L, b1, a1], [s * L, b0, a0], [s, 0, 0]);
      f.quad(RIM, [s * L, y0 - 0.35, z0], [s * L, y1 - 0.35, z1], [s * (L + OUT), y1 - 0.35, z1], [s * (L + OUT), y0 - 0.35, z0], DOWN);
      f.quad(RIM, [s * (L + OUT), y0 - 0.35, z0], [s * (L + OUT), y1 - 0.35, z1], [s * (L + OUT), y1, z1], [s * (L + OUT), y0, z0], [s, 0, 0]);
    }
  }
  for (const s of [-1, 1]) { // the eaves: the roof runs on over the wall, with a closed box under it
    const [z, y] = vault(s, 0.12), far = z + s * OUT, a = -L - OUT, b = L + OUT, box = (y0, z0, y1, z1, n) => f.quad(n === UP ? ROOF : RIM, [a, y0, z0], [b, y0, z0], [b, y1, z1], [a, y1, z1], n);
    box(y, z, y - 0.17, far, UP); box(y - 0.17, far, EAVES - 0.2, far, [0, 0, s]); box(EAVES - 0.2, far, EAVES - 0.2, s * W, DOWN);
  }
  for (const [i, e] of edges(HALL).entries()) wall(f, e, foot, EAVES, i % 2 ? PALE : SHEET);
  const side = (z, s, hex, x0, x1, y0, y1) => f.quad(hex, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [0, 0, s]);
  side(-W - 0.05, -1, YELLOW, -L, L, EAVES - 1.1, EAVES);
  for (const x of [-24, -8, 9, 26]) { const g = ground(x, -W - 0.5); side(-W - 0.04, -1, GATE, x - 1.1, x + 1.1, g, g + 2.2); }
  for (const x of [-18, 18]) { const g = ground(x, W + 0.5); side(W + 0.04, 1, GATE, x - 1.6, x + 1.6, g, g + 2.8); }

  for (const [ring, y] of [[WEST, 4.9], [EAST, 3.9]]) { p.prism(ring, foot, y, SHEET, FLAT); f.walls(p.grow(ring, 0.05), y - 0.25, y + 0.1, RIM); }
  // The way in, from the west, and a row of windows beside it.
  const w = -42.75, face = (hex, z0, z1, y0, y1) => f.quad(hex, [w, y0, z0], [w, y0, z1], [w, y1, z1], [w, y1, z0], [-1, 0, 0]), g = ground(-43.5, 0);
  face(ROOM, -2.6, 2.6, g + 0.05, g + 2.6); p.block(-44.6, -42.7, g + 2.9, g + 3.1, -3.4, 3.4, FRAME);
  for (const z of [-13.5, -9.5, -5.5, 6, 10, 13.8]) f.window(-42.7, z, -1, 0, 2.2, 2, 1.2, { frame: FRAME, bar: FRAME, bars: [1, 0] });
  for (const z of [-3, 3]) p.block(33.6, 39, 3.9, 5, z - 1.1, z + 1.1, COOLER); // the coolers of the ice
  for (const r of BOXES) p.prism(r, foot, 3.6, BOX, FLAT);
}
