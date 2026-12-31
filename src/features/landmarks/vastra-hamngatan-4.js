// Västra Hamngatan 4, the strong rooms of the bank next door: a closed front of grey stone and rose plaster of 1895 by Hjalmar Kumlien, with slits, pairs of small arched windows and four tall
// ones; in 1920 Ernst Krüger put a row of columns on it that carries a second wall with a balustrade and obelisks. After docs/reference/skandiahuset.md: one photograph in the national register,
// the edge of the roof (15.9 m over the street) from the city's base map, the flat roof with its two long lights from the air photo of 2025.
// Guesses: the wall and the windows behind the columns, the northernmost of the upper windows (Skandiahuset hides it in the photograph), all of the back.
// Local frame: that of skandiahuset.js.
import { paint } from '../../core/landmark-kit.js';
import { arch } from './facade.js';
import { onto } from './corner-turrets.js';
import { UP, belt, sheet, wallTo } from './lilla-torget.js';
import { CORNER } from './skandiahuset.js';

const ROSE = paint('#c9a390', 'ochre'), UPPER = paint('#d2b49f', 'ochre'), STONE = paint('#b1a591', 'ochre'), GREY = paint('#a39a8b', 'granite'), SAND = paint('#d9c9a6', 'ochre'), TRIM = paint('#c9b998', 'ochre'), BACK = paint('#c3b495', 'ochre'), PLAIN = paint('#cbbfa9', 'ochre');
const SASH = paint('#3d3029', 0), SHEET = paint('#8f9a94', 'copper'), DECK = paint('#7c8587', 'roofing'), GLASS = paint('#aebcc0', 'pane'), IRON = paint('#2a2c2d', 0), PIPE = paint('#5a4c43', 0), BRONZE = paint('#6e7a6c', 0);
const W = -1.95, Z0 = 22.2, Z1 = 36.42, E = 13.3, WEST = [-1, 0], STEP = (Z1 - Z0) / 4, FLOOR = 11.15, HEAD = 14.2, EAVES = 15.9, BACK_X = W + 1.1, SET = W + 1.45, HIGH = 18.6, RAIL = 19.4;
const FRONT = [[W, Z1], [W, Z0]], UPON = [[SET, Z1], [SET, Z0]];

function vaults(p, f, drop) {
  const g = f.fine, bay = (i) => Z0 + STEP * (i + 0.5), S = (z) => onto(W, z, WEST);
  wallTo(f, GREY, ...FRONT, -drop, 3.4, WEST); wallTo(f, ROSE, ...FRONT, 3.4, FLOOR, WEST);
  // It stands a step before Skandiahuset: the end of that step.
  for (const [hex, y0, y1] of [[GREY, -drop, 3.4], [ROSE, 3.4, FLOOR], [SAND, FLOOR, EAVES]]) wallTo(f, hex, [W, Z0], [-1.55, Z0], y0, y1, [0, -1]);
  belt(f, FRONT, -drop, 0.9, 0.1, GREY); belt(f, FRONT, 0.9, 1.02, 0.16, STONE); for (const y of [1.55, 2.05, 2.55]) g.block(W, (Z0 + Z1) / 2, ...WEST, Z1 - Z0, y, y + 0.025, 0.012, STONE);
  belt(f, FRONT, 3.3, 3.42, 0.1, STONE); belt(f, FRONT, 3.42, 3.55, 0.2, STONE); belt(f, FRONT, 6.95, 7.05, 0.1, STONE); belt(f, FRONT, 7.05, 7.2, 0.22, STONE);
  for (let i = 0; i < 4; i++) {
    const z = bay(i), at = S(z), P = (u) => [W, z + u];
    f.window(W, z, ...WEST, 1.45, 0.42, 1.25, { frame: STONE, bar: IRON, fw: 0.08, out: 0.03, bars: [1, 0], thick: 0.02, lit: 0.3, depth: 0.35 });
    for (const u of [-0.37, 0.37]) { f.window(...P(u), ...WEST, 3.68, 0.44, 1.4, { frame: STONE, bar: SASH, fw: 0.15, out: 0.06, arch: true, bars: [0, 0], lit: 0.35, depth: 0.32 }); arch(f, STONE, [...P(u), ...WEST], 4.86, 0.36, 0.1, 0.03, 10); }
    // The tall windows: a round head on slim columns, a ball on its crown.
    f.window(W, z, ...WEST, 7.2, 1.5, 3.25, { frame: TRIM, bar: SASH, fw: 0.1, out: 0.06, arch: true, bars: [1, 1], lit: 0.45, depth: 0.45 });
    arch(f, STONE, [W, z, ...WEST], 9.7, 0.9, 0.22, 0.14, 14); for (const u of [-1, 1]) { const q = at(u * 0.98, 0, 0.1); p.cyl(0.09, 0.1, 2.2, 8, TRIM, q[0], 8.45, q[2]); f.block(...P(u * 0.98), ...WEST, 0.34, 9.5, 9.72, 0.24, STONE); f.block(...P(u * 0.98), ...WEST, 0.3, 7.2, 7.36, 0.22, STONE); }
    p.ball(0.11, STONE, ...at(0, 11, 0.14)); g.block(W, z, ...WEST, 0.16, 10.62, 10.92, 0.18, STONE);
  }
  for (let i = 0; i < 5; i++) { const z = Z0 + STEP * i + (i ? (i > 3 ? -0.35 : 0) : 0.35); p.disc(0.17, STONE, ...S(z)(0, 10.4, 0), ...WEST, 0.04); }
  // The columns before their gallery: six between two piers, a low parapet, the wall behind.
  const end = 1.15, n = 7, step = (Z1 - Z0 - 2 * end) / n, a = Z0 + end, b = Z1 - end;
  belt(f, FRONT, FLOOR - 0.2, FLOOR - 0.08, 0.14, SAND); belt(f, FRONT, FLOOR - 0.08, FLOOR + 0.06, 0.3, SAND);
  for (const [z0, z1] of [[Z0, a], [b, Z1]]) { wallTo(f, SAND, [W, z1], [W, z0], FLOOR, HEAD, WEST); f.block(W, (z0 + z1) / 2, ...WEST, end - 0.3, FLOOR + 0.3, HEAD - 0.3, 0.06, TRIM); }
  wallTo(f, SAND, [W, a], [BACK_X, a], FLOOR, HEAD, [0, 1]); wallTo(f, SAND, [W, b], [BACK_X, b], FLOOR, HEAD, [0, -1]); wallTo(f, BACK, [BACK_X, b], [BACK_X, a], FLOOR, HEAD, WEST);
  f.quad(STONE, [W, FLOOR + 0.05, a], [BACK_X, FLOOR + 0.05, a], [BACK_X, FLOOR + 0.05, b], [W, FLOOR + 0.05, b], UP); f.quad(BACK, [W, HEAD, a], [BACK_X, HEAD, a], [BACK_X, HEAD, b], [W, HEAD, b], [0, -1, 0]);
  for (let i = 0; i < n; i++) f.window(BACK_X, a + step * (i + 0.5), ...WEST, FLOOR + 0.55, 1.05, 2.25, { frame: TRIM, bar: SASH, fw: 0.08, out: 0.04, bars: [1, 1], lit: 0.45 });
  for (let i = 1; i < n; i++) { const z = a + step * i, x = W + 0.24; p.cyl(0.15, 0.18, HEAD - FLOOR - 0.72, 10, SAND, x, (FLOOR + HEAD) / 2 + 0.08, z); p.box(0.5, 0.42, 0.5, SAND, x, FLOOR + 0.24, z); p.box(0.46, 0.2, 0.46, TRIM, x, HEAD - 0.1, z); p.cyl(0.24, 0.16, 0.14, 10, TRIM, x, HEAD - 0.27, z); }
  for (let i = 0; i < n; i++) p.limb([W + 0.24, FLOOR + 0.62, a + step * i], [W + 0.24, FLOOR + 0.62, a + step * (i + 1)], 0.03, 0.03, IRON, 5);
  // The beam on the columns with its bosses, and the cornice that goes on along the bank.
  wallTo(f, SAND, ...FRONT, HEAD, EAVES, WEST); belt(f, FRONT, HEAD, HEAD + 0.22, 0.08, TRIM); for (let i = 0; i < 9; i++) p.disc(0.09, TRIM, W, 14.85, Z0 + ((Z1 - Z0) * (i + 0.5)) / 9, ...WEST, 0.05);
  belt(f, FRONT, 15.25, 15.4, 0.14, TRIM); belt(f, FRONT, 15.4, 15.66, 0.44, SAND); belt(f, FRONT, 15.66, EAVES, 0.62, SAND, SHEET);
  f.quad(SHEET, [W, EAVES, Z0], [SET, EAVES + 0.05, Z0], [SET, EAVES + 0.05, Z1], [W, EAVES, Z1], UP);
  // The second wall, set back: three slits, quoins at its free corner, a cornice, a balustrade and three obelisks.
  wallTo(f, UPPER, ...UPON, EAVES, HIGH, WEST); for (const i of [1, 2, 3]) f.window(SET, Z0 + STEP * i, ...WEST, EAVES + 0.42, 0.5, 1.55, { frame: SAND, bar: SASH, fw: 0.09, out: 0.04, bars: [0, 1], lit: 0.4 });
  for (let i = 0, y = EAVES + 0.1; y < HIGH - 0.5; y += 0.42, i++) g.block(SET, Z1 - (i % 2 ? 0.3 : 0.22), ...WEST, i % 2 ? 0.6 : 0.44, y, y + 0.38, 0.05, SAND);
  belt(f, UPON, HIGH - 0.42, HIGH - 0.26, 0.12, TRIM); belt(f, UPON, HIGH - 0.26, HIGH, 0.38, SAND);
  const posts = [Z0 + 0.25, Z0 + STEP * 0.75, Z0 + STEP * 2, Z0 + STEP * 3.25, Z1 - 0.25]; for (let i = 0; i < 4; i++) f.balustrade([SET, posts[i]], [SET, posts[i + 1]], HIGH, SAND, RAIL - HIGH, 0.36);
  for (const z of posts.slice(1, 4)) { p.box(0.5, RAIL - HIGH + 0.12, 0.5, SAND, SET, (RAIL + HIGH) / 2 + 0.06, z); p.cyl(0.06, 0.2, 1.05, 4, STONE, SET, RAIL + 0.64, z); p.ball(0.15, BRONZE, SET, RAIL + 1.26, z); }
  // Walls over the bank and to the court behind, the flat roof with two long lights and a stair.
  const top = HIGH + 0.1; wallTo(f, PLAIN, [SET, Z1], [E, Z1], 13, top, [0, 1]); wallTo(f, PLAIN, [E, Z0], [E, Z1], 9, top, [1, 0]); wallTo(f, PLAIN, [SET, Z0], [E, Z0], 13, top, [0, -1]); sheet(f, SAND, [[W, HEAD, Z1], [SET, HEAD, Z1], [SET, EAVES, Z1], [W, EAVES, Z1]], [0, 0, 1]);
  f.quad(DECK, [SET, top, Z0], [E, top, Z0], [E, top, Z1], [SET, top, Z1], UP); for (const [q0, q1, n2, o] of [[[E, Z0], [E, Z1], [1, 0], 1]]) { f.block(E - 0.3, (q0[1] + q1[1]) / 2, ...n2, Z1 - Z0, top, top + 0.25, 0.3 * o, SHEET); f.back(E - 0.3, (q0[1] + q1[1]) / 2, ...n2, Z1 - Z0, top, top + 0.25, SHEET); }
  for (const z of [Z0 + 4.4, Z0 + 9.3]) { const x0 = 3.2, x1 = 8.6, w = 1.15, r = [[x0, z - w], [x1, z - w], [x1, z + w], [x0, z + w]]; f.walls(r, top, top + 0.35, SHEET); for (const s of [-1, 1]) f.quad(GLASS, [x0, top + 0.35, z + s * w], [x1, top + 0.35, z + s * w], [x1, top + 0.85, z], [x0, top + 0.85, z], [0, 1, s * 0.4]); for (const [x, d] of [[x0, -1], [x1, 1]]) f.tri(SHEET, [x, top + 0.35, z - w], [x, top + 0.35, z + w], [x, top + 0.85, z], [d, 0, 0]); for (let x = x0; x <= x1 + 0.01; x += 0.9) for (const s of [-1, 1]) p.limb([x, top + 0.37, z + s * w], [x, top + 0.88, z], 0.025, 0.025, SHEET, 4); }
  f.drain({ a: [W, Z1], b: [W, Z0], n: WEST, len: Z1 - Z0 }, 0.12, 0, HEAD, { hex: PIPE, out: 0.22 });
}

export default [{ name: 'Västra Hamngatan 4', at: [-196, 202], ...CORNER, solids: [[[W, Z1], [W, Z0], [E, Z0], [E, Z1]]], build: vaults }];
