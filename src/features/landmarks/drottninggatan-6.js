// Drottninggatan 6, which the insurance company next door had rebuilt in 1897 by Yngve Rasmussen to go with Sveahuset: orange brick on a ground floor of brick and stone in turns, pairs of arched
// windows under arches of both; four bays with a floor of round-headed windows and a low attic over them, then three lower ones with square windows from about 1927. After
// docs/reference/lilla-torget.md: photographs in the national register, the edge of the roof (16.5 and 13.8 m over y = 0) from the city's base map, the roofs from the air photo of 2025.
// Guesses: the year of the lower three bays, how wide each part is (from the bays and the roofs), the walls and windows away from the street, the depth of the sunk yard of glass.
// Local frame: that of lilla-torget.js; the front on Drottninggatan looks towards +z.
import { paint } from '../../core/landmark-kit.js';
import { arch } from './facade.js';
import { onto } from './corner-turrets.js';
import { corbels } from './masonry.js';
import { BLOCK, UP, belt, sheet, skylight, wallTo } from './lilla-torget.js';
import { archivolt } from './sveahuset.js';

const BRICK = paint('#c48b58', 'brick'), PALE = paint('#cda06d', 'brick'), STONE = paint('#988579', 'ochre'), DARK = paint('#7f6f65', 0), TRIM = paint('#a59387', 'ochre'), PLAIN = paint('#cbbfa8', 'ochre');
const SASH = paint('#4b2b23', 0), LEAF = paint('#6e4532', 'wood'), COPPER = paint('#8fb39c', 'copper'), TOP = paint('#a0bda7', 'copper'), GLASS = paint('#4f5f69', 'pane'), CREAM = paint('#d9dccb', 'copper'), PIPE = paint('#51474a', 0);
const N = [0, 1], Z = 57.1, X0 = 19.2, X1 = 28.9, X2 = 41.75, STRING = 4.3, FIRST = 5.6, SPRING = 8.65, HIGH = 16.5, LOW = 13.8;

/** The two lower floors of a bay round `x`: a wide arch with long stones, a ring in the parapet, twin windows with a column under an arch of stone and brick. */
function bay(p, f, x, step, door) {
  const S = onto(x, Z, N), g = f.fine, w = 1.9, r = w / 2, top = 3.35, o = { frame: DARK, bar: SASH, fw: 0.1, out: 0.05, arch: true };
  if (door) f.door(x, Z, ...N, top, w, { ...o, glass: LEAF, panes: true, fan: true, bars: [1, 1], depth: 0.5 }); else f.window(x, Z, ...N, 0.75, w, top - 0.75, { ...o, bars: [1, 2], lit: 1, depth: 0.45 });
  archivolt(f, x, Z, N, top - r, r + 0.1, 0.42, 0.12, 11, STONE, 0.1);
  // Bands of stone and brick in turns between the arches.
  for (const s of [-1, 1]) for (let y = 0.95, c = 0; y < 3.9; y += 0.52, c++) { const up = y + 0.26 - (top - r), in0 = up > 0 ? Math.sqrt(Math.max(0, 1.9 ** 2 - up * up)) : 1.06, a = Math.max(1.06, in0); if (step / 2 - a > 0.08 && !(c % 2)) f.block(x + s * (a + step / 2) / 2, Z, ...N, step / 2 - a, y, y + 0.52, 0.06, STONE); }
  p.disc(0.3, DARK, ...S(0, 4.92, 0), ...N, 0.1); p.disc(0.22, STONE, ...S(0, 4.92, 0.02), ...N, 0.12);
  // First floor.
  const R = 1.02;
  for (const u of [-0.52, 0.52]) f.window(x + u, Z, ...N, FIRST + 0.12, 0.86, 2.95 + 0.4, { frame: TRIM, bar: SASH, fw: 0.09, out: 0.05, arch: true, bars: [0, 1], lit: 0.45, depth: 0.25 });
  const q = S(0, 0, 0.12); p.cyl(0.085, 0.1, 2.3, 8, TRIM, q[0], FIRST + 1.35, q[2]); f.block(x, Z, ...N, 0.3, FIRST + 2.5, FIRST + 2.78, 0.22, TRIM); f.block(x, Z, ...N, 0.28, FIRST + 0.05, FIRST + 0.22, 0.24, TRIM);
  for (const s of [-1, 1]) { f.block(x + s * (R + 0.08), Z, ...N, 0.2, FIRST, SPRING - 0.2, 0.13, TRIM); f.block(x + s * (R + 0.1 + (step / 2 - R - 0.1) / 2), Z, ...N, step / 2 - R, SPRING - 0.2, SPRING + 0.02, 0.2, STONE); }
  arch(f, TRIM, [x, Z, ...N], SPRING, R - 0.02, 0.2, 0.14, 12); for (let i = 0; i < 9; i++) archPiece(f, S, SPRING, R + 0.18, 0.36, 0.09, i, 9, i % 2 ? BRICK : STONE); arch(f, DARK, [x, Z, ...N], SPRING, R + 0.54, 0.09, 0.17, 12);
  p.disc(0.23, DARK, ...S(0, SPRING + 0.52, 0), ...N, 0.08); g.block(x, Z, ...N, 0.14, SPRING + 0.38, SPRING + 0.68, 0.13, TRIM);
}
/** Stone `i` of `n` in an arch from the inner radius `r`, `t` thick. */
function archPiece(f, S, y, r, t, d, i, n, hex) {
  const a = (Math.PI * i) / n, b = (Math.PI * (i + 1)) / n, P = (q, w) => S(-Math.cos(w) * q, y + Math.sin(w) * q, d);
  f.quad(hex, P(r, a), P(r, b), P(r + t, b), P(r + t, a), [0, 0, 1]);
}

function rebuilt(p, f, drop) {
  const g = f.fine, high = (X2 - X1) / 4, low = (X1 - X0) / 3, front = [[X2, Z], [X0, Z]];
  wallTo(f, BRICK, [X0, Z], [X2, Z], -drop, 10.5, N); wallTo(f, BRICK, [X1, Z], [X2, Z], 10.5, HIGH, N); wallTo(f, PALE, [X0, Z], [X1, Z], 10.5, LOW, N);
  for (let i = 0; i < 4; i++) bay(p, f, X1 + high * (i + 0.5), high, i === 1); for (let i = 0; i < 3; i++) bay(p, f, X0 + low * (i + 0.5), low, false);
  { const d = X1 + high * 1.5; for (const [a, b] of [[X0, d - 1.12], [d + 1.12, X2]]) f.block((a + b) / 2, Z, ...N, b - a, -drop, 0.72, 0.16, DARK); }
  belt(f, front, STRING - 0.16, STRING, 0.16, STONE); belt(f, front, STRING, FIRST - 0.2, 0.05, STONE); belt(f, front, FIRST - 0.2, FIRST, 0.26, DARK);
  // The high part: a belt on teeth, round-headed windows edged with cut stones, the attic's little openings, a cornice.
  const up = [[X2, Z], [X1, Z]], e = { a: [X1, Z], b: [X2, Z], n: N, len: X2 - X1 };
  belt(f, up, 10.42, 10.52, 0.12, DARK); corbels(g, e, 10.66, DARK, { pitch: 0.2, w: 0.1, h: 0.14, d: 0.2 }); belt(f, up, 10.66, 10.84, 0.32, DARK);
  for (let i = 0; i < 4; i++) {
    const x = X1 + high * (i + 0.5);
    f.window(x, Z, ...N, 10.95, 1.15, 2.55, { frame: TRIM, bar: SASH, fw: 0.1, out: 0.05, arch: true, bars: [1, 1], lit: 0.4 });
    archivolt(f, x, Z, N, 10.95 + 2.55 - 0.575, 0.7, 0.32, 0.08, 9, STONE); for (const s of [-1, 1]) for (let y = 10.95; y < 12.8; y += 0.46) f.block(x + s * 0.86, Z, ...N, 0.32, y, y + 0.43, 0.08, STONE);
  }
  belt(f, up, 14.42, 14.6, 0.1, STONE);
  for (let i = 0; i < 8; i++) { const x = X1 + (high * (i + 0.5)) / 2; f.window(x, Z, ...N, 14.72, 0.85, 0.62, { frame: STONE, bar: SASH, fw: 0.09, out: 0.05, bars: [1, 0], lit: 0.3 }); }
  belt(f, up, 15.5, 15.75, 0.14, STONE); belt(f, up, 15.75, 16.1, 0.38, STONE); belt(f, up, 16.1, 16.36, 0.62, DARK); belt(f, up, 16.36, HIGH, 0.7, COPPER);
  // The low part: square windows in frames of stone, and the brackets of the corner house's cornice.
  const lo = [[X1, Z], [X0, Z]], l = { a: [X0, Z], b: [X1, Z], n: N, len: X1 - X0 };
  for (let i = 0; i < 3; i++) { const x = X0 + low * (i + 0.5); f.window(x, Z, ...N, 10.95, 1.35, 1.35, { frame: TRIM, bar: SASH, fw: 0.2, out: 0.08, bars: [1, 1], lit: 0.4 }); for (const s of [-1, 1]) g.block(x + s * low * 0.38, Z, ...N, 0.12, 12.1, 12.22, 0.02, DARK); }
  belt(f, lo, 12.85, 13, 0.08, TRIM); corbels(f, l, 13.42, TRIM, { pitch: 0.65, w: 0.2, h: 0.4, d: 0.4 }); belt(f, lo, 13.42, 13.66, 0.6, TRIM); belt(f, lo, 13.66, LOW, 0.68, COPPER);
  f.drain({ a: [X1, Z], b: [X2, Z], n: N, len: X2 - X1 }, 0.12, 0, 13.3, { hex: PIPE, out: 0.3 });
  // Walls over the lower neighbours, towards the yards and over the low part.
  const D = 32.25, x9 = 30.4, top = 19.6, run = 3.4;
  sheet(f, PLAIN, [[X1, LOW - 4, D], [X1, LOW - 4, Z], [X1, HIGH, Z], [X1, top, Z - run], [X1, top, D]], [-1, 0, 0]); f.tri(PLAIN, [X1, HIGH, Z], [X1, HIGH, Z + 0.7], [X1, top, Z - run], [-1, 0, 0]);
  const east = (z) => X2 + 0.05 + ((Z - z) / 25) * 1; // Sveahuset stands a little askew
  sheet(f, PLAIN, [[X1, 8, D], [east(D), 8, D], [east(D), top, D], [X1, top, D]], [0, 0, -1]);
  sheet(f, PLAIN, [[east(D), 13, D], [X2, 13, Z], [X2, HIGH, Z], [east(Z - run), top, Z - run], [east(D), top, D]], [1, 0, 0]);
  // The long roof: a slope to the street, a flat top, and the sunk yard of glass that goes on behind Sveahuset.
  sheet(f, TOP, [[X1, HIGH, Z + 0.7], [X2, HIGH, Z + 0.7], [east(Z - run), top, Z - run], [X1, top, Z - run]], [0, 1, 0.6]);
  const y0 = 34, y1 = 39.2; const xe = 42.05; for (const [a, c, d] of [[X1, y1, Z - run], [X1, D, y0], [xe, y0, y1]]) f.quad(TOP, [a, top, c], [east(c), top, c], [east(d), top, d], [a, top, d], UP); f.quad(TOP, [X1, top, y0], [x9 + 0.7, top, y0], [x9 + 0.7, top, y1], [X1, top, y1], UP);
  const pit = 15.4, P = [[31.1, y0], [xe, y0], [xe, y1], [31.1, y1]]; f.walls(P, pit, top + 0.22, PLAIN, true); f.band(P, top, top + 0.22, 0.2, COPPER);
  const m = (y0 + y1) / 2; for (const [z, s] of [[y0, -1], [y1, 1]]) f.quad(GLASS, [31.1, pit, z], [xe, pit, z], [xe, pit + 1.1, m], [31.1, pit + 1.1, m], [0, 1, s * 0.4]);
  for (let x = 31.4; x < xe; x += 0.72) for (const z of [y0, y1]) p.limb([x, pit + 0.04, z], [x, pit + 1.14, m], 0.035, 0.035, CREAM, 4);
  { const r = [[31, 43.5], [35, 43.5], [35, 46.6], [31, 46.6]]; f.walls(r, top, top + 1.5, PLAIN); f.quad(TOP, ...r.map(([x, z]) => [x, top + 1.5, z]), UP); }
  for (const x of [32.4, 35.6, 38.8]) skylight(f, x, top + 0.05, 51, [0, 1], 0, 0.7, 0.9, COPPER);
  // The low part's roof with its row of dormers.
  const lt = 16, lb = Z - 4.6, H = 45.5;
  sheet(f, TOP, [[X0, LOW, Z + 0.68], [X1, LOW, Z + 0.68], [X1, lt, lb], [X0, lt, lb]], [0, 1, 0.5]); f.quad(TOP, [X0, lt, H], [X1, lt, H], [X1, lt, lb], [X0, lt, lb], UP);
  sheet(f, PLAIN, [[X0, LOW - 3, H], [X0, LOW - 3, Z], [X0, LOW, Z], [X0, lt, lb], [X0, lt, H]], [-1, 0, 0]); f.tri(PLAIN, [X0, LOW, Z], [X0, LOW, Z + 0.68], [X0, lt, lb], [-1, 0, 0]); wallTo(f, BRICK, [X0, Z - 0.4], [X0, Z], -drop, LOW - 3, [-1, 0]); wallTo(f, PLAIN, [X0, H], [X1, H], LOW - 3, lt, [0, -1]);
  for (let i = 0; i < 3; i++) f.dormer(X0 + low * (i + 0.5), Z - 0.9, 0, 1, 14.2, 1.7, 1.35, 2.4, CREAM, CREAM, { rise: 0, trim: 0.4, frame: TRIM, bar: SASH, bars: [1, 0], fw: 0.06 });
}

export default [{ name: 'Drottninggatan 6', at: [-263, 243], also: [[-271, 249.5]], ...BLOCK, build: rebuilt }];
