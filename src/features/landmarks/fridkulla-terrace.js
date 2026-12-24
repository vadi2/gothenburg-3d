// The terrace at (1298,3005): sixteen homes in four sections that step down the street. Dark red tiles towards the street, orange ones with
// wide dormers of green copper towards the gardens. Outline and eaves off the city's base map, roofs off its aerial photo of 2025;
// docs/reference/buras.md says what is a guess.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';
import { floors } from './buras-steps.js';
import { piece } from './lyckholms.js';
import { at } from './school-jarntorget.js';

const RENDER = paint('#d5d0c2', 'ochre'), RED = paint('#7d463b', 'tile'), ORANGE = paint('#ad6750', 'tile'), BROWN = paint('#62524a', 'tile'), GREEN = paint('#82b3a0', 'copper'), WHITE = paint('#dcdad2', 0), DARK = paint('#3a3a3b', 0), GREY = paint('#8e8a83', 'granite'), DOOR = paint('#6a4636', 0);

export default [{ name: 'Fridkulla, terrace', at: [1290, 2996], origin: [1253.2, 2963.8], heading: -50.9, door: [10, -16], build }];

const pane = { frame: WHITE, bar: WHITE, fw: 0.09, out: 0.03, depth: 0.1, bars: [1, 0], lit: 0.35 };

function build(p, f, drop) {
  const RISE = 3.5, UP = [0, 1, 0];
  // Every section: eaves, the ground at the street and at the garden, all above the pavement at the upper end.
  [[9, 0, 2.9], [8.1, -1, 2.2], [7.1, -1.9, 1.2], [6.9, -2.1, 1]].forEach(([E, low, high], i) => {
    const x0 = -1.4 + 30.1 * i, x1 = x0 + 30.1, z0 = -13.3 - 1.8 * i, z1 = -0.2 - 1.8 * i, m = (z0 + z1) / 2, ring = rect(x0, x1, z0, z1), W = edges(ring), front = i === 3 ? BROWN : RED;
    f.walls(ring, -drop, E, RENDER); piece(p, W[0], 0, W[0].len, -drop, low + 0.5, 0, 0.05, GREY); piece(p, W[0], 0, W[0].len, E - 0.15, E, 0, 0.4, WHITE);
    f.quad(front, [x0, E - 0.15, z0 - 0.4], [x1, E - 0.15, z0 - 0.4], [x1, E + RISE, m], [x0, E + RISE, m], UP); f.quad(ORANGE, [x0, E - 0.15, z1 + 0.4], [x1, E - 0.15, z1 + 0.4], [x1, E + RISE, m], [x0, E + RISE, m], UP); p.limb([x0, E + RISE, m], [x1, E + RISE, m], 0.13, 0.13, front, 5);
    for (const [x, s] of [[x0, -1], [x1, 1]]) { f.tri(RENDER, [x, E, z0], [x, E, z1], [x, E + RISE, m], [s, 0, 0]); for (const z of [z0 - 0.4, z1 + 0.4]) p.limb([x, E - 0.1, z], [x, E + RISE + 0.05, m], 0.11, 0.11, WHITE, 4); }
    for (let k = 0; k < 4; k++) {
      const u = (k + 0.5) * 7.5, x = x0 + u, y = (z) => E + (RISE * (z - z0)) / (m - z0), H = E + 2.1, w = 2.6;
      // Street: a door, windows and one small dormer for each home.
      const [dx, dz] = at(W[0], u - 2.4); f.window(dx, dz, 0, -1, low + 0.3, 1, 2.1, { ...pane, glass: DOOR, door: true }); piece(p, W[0], u - 3.4, u - 1.4, low + 2.7, low + 2.82, 0, 1, GREEN); f.window(...at(W[0], u + 1.2), 0, -1, low + 1.1, 2, 1.3, { ...pane, bars: [2, 0] });
      p.box(1.1, 1.3, 2, DARK, x + 0.4, y(z0 + 3) + 0.3, z0 + 3.4); p.box(1.3, 0.08, 2.2, DARK, x + 0.4, y(z0 + 3) + 0.97, z0 + 3.35); f.block(x + 0.4, z0 + 2.3, 0, -1, 0.95, y(z0 + 3) - 0.2, y(z0 + 3) + 0.85, 0.02, WHITE); f.block(x + 0.4, z0 + 2.28, 0, -1, 0.75, y(z0 + 3) - 0.1, y(z0 + 3) + 0.75, 0.03, DARK);
      // Garden: a dormer five metres wide, flush with the wall, under a nearly flat roof of copper.
      const back = m + (z1 - m) * (1 - 2.35 / RISE); f.quad(RENDER, [x - w, E - 0.1, z1], [x + w, E - 0.1, z1], [x + w, H, z1], [x - w, H, z1], [0, 0, 1]);
      f.quad(GREEN, [x - w - 0.2, H, z1 + 0.35], [x + w + 0.2, H, z1 + 0.35], [x + w + 0.2, H + 0.3, back], [x - w - 0.2, H + 0.3, back], UP); p.box(2 * w + 0.4, 0.2, 0.1, WHITE, x, H - 0.09, z1 + 0.3);
      for (const s of [-1, 1]) f.quad(GREEN, [x + s * w, E - 0.1, z1], [x + s * w, H, z1], [x + s * w, H + 0.3, back], [x + s * w, E + 0.4, z1 - 1], [s, 0, 0]);
      f.window(x, z1, 0, 1, E + 0.05, 3.6, 1.55, { ...pane, bars: [3, 0] }); p.box(1.1, 0.5, 0.8, DARK, x + 0.7, H + 0.35, z1 - 1.7);
      for (const s of [-1, 1]) f.window(x + s * 1.7, z1, 0, 1, Math.min(high + 2.9, E - 2), 1.6, 1.3, pane); f.window(x - 1.4, z1, 0, 1, high + 0.15, 2.6, 2.1, { ...pane, bars: [2, 0] });
      p.box(0.12, 1.8 + drop, 2.6, WHITE, x0 + (k + 1) * 7.5 - 0.05, high + 0.9 - drop / 2, z1 + 1.3); // a wall between the terraces
    }
    floors(f, W[0], 12, [low + 3.85, low + 6.4].filter((q) => q + 1.35 < E), 1.35, 1.3, pane); if (i === 0 || i === 3) f.row(W[i ? 1 : 3], 2, low + 4, 1.1, 1.3, pane);
  });
}
