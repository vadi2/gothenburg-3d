// The old stable block between Magasinsgatan and its yard: a hall in yellow plaster with small round-arched windows towards the yard, under
// red sheet metal; a low roof with two long strips of glass behind it; and a cream range under orange tiles along the street in the south.
// Outline from the map. South front and roofs read off an aerial photo from the south, the yard front from notes on a photo (both looked at
// only). Guesses: the front towards Magasinsgatan beyond its height and plaster, the gates in the yard, the western wing's back.
// Local frame: x along the yard front from Magasinsgatan westwards, yard front at z = 0, z out into the yard (north).
import { paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';
import { on } from './klippan-houses.js';
import { lantern } from './masonry.js';

const OCHRE = paint('#c4a67a', 'ochre'), FOOT = paint('#7e746a', 'ochre'), CREAM = paint('#d8c6a6', 'ochre'), TRIM = paint('#ddd0b8', 0), BASE = paint('#8a8d8c', 'granite');
const SHEET = paint('#69403d', 'copper'), EDGE = paint('#4d302d', 0), TILE = paint('#a4664e', 'tile'), GREEN = paint('#7f9a88', 0), GLASS = paint('#6d7f8c', 'pane'), BAR = paint('#8f9a9e', 0);
const SASH = paint('#6b7074', 0), DARK = paint('#33312f', 0), GATE = paint('#5d4a3c', 'wood'), IRON = paint('#282a2b', 0), POT = paint('#a3a09a', 0), VENT = paint('#61403b', 0);

const B = -1.7; // the street in the south lies this much lower than the yard
const W = 40.25, FAR = 61, S = -45.7, MID = -16, WING = -25.5, TILES = -33.5;
const OUT = [[0, 0], [-0.28, -45.6], [FAR, -45.8], [FAR + 0.1, -25.6], [40.2, -25.4], [W, 0]];

/** Low roof light on a slope from (z0, y0) to (z1, y1): a box of glass with bars. */
function light(f, x0, x1, [z0, y0], [z1, y1], n, up = 0.32) {
  const P = (x, t, h) => [x, y0 + (y1 - y0) * t + h, z0 + (z1 - z0) * t], s = [0, Math.abs(z1 - z0), (y1 - y0) * (z1 > z0 ? -1 : 1)], q = (a, b, t, u, h, hex) => f.quad(hex, P(a, t, h), P(b, t, h), P(b, u, h), P(a, u, h), s);
  const d = Math.sign(z0 - z1);
  f.quad(EDGE, P(x0, 0, -0.1), P(x1, 0, -0.1), P(x1, 0, up), P(x0, 0, up), [0, 0, d]); f.quad(EDGE, P(x0, 1, -0.1), P(x1, 1, -0.1), P(x1, 1, up), P(x0, 1, up), [0, 0, -d]);
  for (const [x, k] of [[x0, -1], [x1, 1]]) f.quad(EDGE, P(x, 0, -0.1), P(x, 1, -0.1), P(x, 1, up), P(x, 0, up), [k, 0, 0]);
  q(x0, x1, 0, 1, up, EDGE); q(x0 + 0.12, x1 - 0.12, 0.05, 0.95, up + 0.02, GLASS);
  for (let i = 1; i < n; i++) { const x = x0 + ((x1 - x0) * i) / n; q(x - 0.035, x + 0.035, 0.05, 0.95, up + 0.04, BAR); }
}
/** Vent of red sheet metal under a hat. */
function vent(p, x, y, z, w, h) { p.box(w, h, w * 0.8, VENT, x, y + h / 2 - 0.3, z); p.box(w + 0.35, 0.12, w * 0.8 + 0.35, EDGE, x, y + h - 0.2, z); p.box(w * 0.6, 0.18, w * 0.5, VENT, x, y + h - 0.05, z); }

function stable(p, f, drop, ground) {
  const E = edges(OUT), [street, south, , back, side, yard] = E, NORTH = [0, 1], SOUTH = south.n;
  const ridge = { z: -8, y: 10.3 }, eave = 6.9, flat = 8.1, tileRidge = { z: -39.6, y: 10.6 + B };
  const slope = (a, b, x0, x1, hex) => f.quad(hex, [x0, a.y, a.z], [x1, a.y, a.z], [x1, b.y, b.z], [x0, b.y, b.z], [0, 1, 0]);

  const foot = (q, n) => ground(q[0] + n[0] * 0.6, q[1] + n[1] * 0.6), shop = (q, n, top, w, o) => { const y = foot(q, n) + 0.55; if (top - y > 1.35) f.window(...q, ...n, y, w, Math.min(2.4, top - y), o); else f.window(...q, ...n, top - 1, 1.1, 1, { ...o, bars: [1, 0] }); };

  // Yard front.
  f.block(...on(yard, yard.len / 2), ...NORTH, yard.len, -drop, eave, 0, OCHRE); f.block(...on(yard, yard.len / 2), ...NORTH, yard.len, -drop, 2, 0.03, FOOT);
  const at = (x) => on(yard, W - x), gates = [8.3, 18.8, 32.7];
  for (let i = 0; i < 11; i++) f.window(...at(2.65 + i * 3.5), ...NORTH, 3.75, 1.3, 2, { arch: true, bar: SASH, frame: OCHRE, fw: 0.04, out: 0.01, bars: [3, 4], depth: 0.28, lit: 0.6 });
  for (const x of gates) { const g = foot(at(x), NORTH) + 0.05; f.window(...at(x), ...NORTH, g, x === 18.8 ? 2.4 : 1.7, Math.min(2.7, 3.2 - g), { frame: DARK, fw: 0.08, out: 0.04, glass: GATE, bars: [x === 18.8 ? 3 : 1, 1], panes: true, depth: 0.3 }); lantern(p, ...((q) => [q[0], 3.05, q[1]])(at(x + 1.8)), ...NORTH); }
  lantern(p, ...((q) => [q[0], 3.05, q[1]])(at(26.6)), ...NORTH);
  for (const x of [0.4, 14, 28.5, 39.8]) f.drain(yard, W - x, -drop, eave - 0.1, { out: 0.1, hex: IRON });

  // Magasinsgatan: gables of both ranges with the low roof between them.
  const Z = (z) => -0.28 * (z / -45.6), gable = (x, zs, hex, n) => { for (let i = 0; i + 1 < zs.length; i++) f.quad(hex, [x(zs[i][0]), -drop, zs[i][0]], [x(zs[i + 1][0]), -drop, zs[i + 1][0]], [x(zs[i + 1][0]), zs[i + 1][1], zs[i + 1][0]], [x(zs[i][0]), zs[i][1], zs[i][0]], [n, 0, 0]); };
  gable(Z, [[0, eave], [ridge.z, ridge.y], [MID, flat]], OCHRE, -1); gable(Z, [[MID, flat + 0.05], [MID - 2.9, flat + 0.08], [TILES, flat - 0.77]], OCHRE, -1); gable(Z, [[TILES, flat - 0.85], [tileRidge.z, tileRidge.y], [S + 0.1, 7.2 + B]], CREAM, -1);
  const lane = (z) => { const e = street, t = (Math.abs(z) / 45.6) * e.len; return e.a[1] > e.b[1] ? on(e, t) : on(e, e.len - t); };
  const N = street.n; const plinth = (e, n) => { for (let i = 0; i < n; i++) { const q = on(e, (e.len * (i + 0.5)) / n); f.block(...q, ...e.n, e.len / n, -drop, foot(q, e.n) + 0.5, 0.05, BASE); } }; plinth(street, 12); plinth(south, 16);
  for (const z of [-2.9, -8, -13.1]) { f.window(...lane(z), ...N, 3.75, 1.3, 2, { arch: true, bar: SASH, frame: OCHRE, fw: 0.04, out: 0.01, bars: [3, 4], depth: 0.28, lit: 0.6 }); shop(lane(z), N, 2.75, 1.5, { frame: TRIM, bar: DARK, fw: 0.12, out: 0.04, bars: [1, 1], depth: 0.25, lit: 0.9 }); }
  for (const z of [-18.6, -22.4, -26.2, -30]) { f.window(...lane(z), ...N, 4.4, 1.1, 1.6, { frame: TRIM, bar: SASH, fw: 0.1, out: 0.04, bars: [1, 2], depth: 0.2, lit: 0.6 }); if (z !== -22.4) shop(lane(z), N, 2.55, 1.7, { frame: TRIM, bar: DARK, fw: 0.12, out: 0.04, bars: [1, 1], depth: 0.25, lit: 0.9 }); }
  f.window(...lane(-22.4), ...N, foot(lane(-22.4), N) + 0.05, 1.2, 2.6, { frame: TRIM, fw: 0.14, out: 0.05, glass: GATE, bars: [0, 2], panes: true, depth: 0.3 });
  for (const z of [-36.6, -39.6, -42.6]) f.window(...lane(z), ...N, 4.35 + B, 1.15, 1.7, { frame: TRIM, bar: SASH, fw: 0.12, out: 0.04, bars: [1, 1], depth: 0.2, lit: 0.6 }); shop(lane(-39.6), N, 2.9 + B, 2.6, { frame: DARK, bar: DARK, fw: 0.1, out: 0.04, bars: [2, 0], depth: 0.25, lit: 1 });
  f.drain(street, street.a[1] > street.b[1] ? 16.2 : street.len - 16.2, -drop, 7.7, { out: 0.1, hex: IRON }); lantern(p, ...((q) => [q[0], 3.1, q[1]])(lane(-10.5)), ...N);

  // The other walls, and the street front in the south.
  f.block(...on(side, side.len / 2), ...side.n, side.len, -drop, flat, 0, OCHRE); f.block(...on(back, back.len / 2), ...back.n, back.len, -drop, flat - 0.35, 0, OCHRE);
  f.row(back, 5, 4.3, 1.1, 1.6, { frame: TRIM, bar: SASH, fw: 0.1, out: 0.04, bars: [1, 2], depth: 0.2, lit: 0.5 }); f.row(side, 5, 4.3, 1.1, 1.6, { frame: TRIM, bar: SASH, fw: 0.1, out: 0.04, bars: [1, 2], depth: 0.2, lit: 0.5 });
  const west = E[2], G = (z) => FAR + (0.1 * (z + 45.8)) / 20.2; gable(G, [[WING, flat - 0.36], [TILES, flat - 0.77]], OCHRE, 1); gable(G, [[TILES, flat - 0.85], [tileRidge.z, tileRidge.y], [S - 0.1, 7.2 + B]], CREAM, 1);
  f.row(west, 6, 4.35 + B, 1.15, 1.7, { frame: TRIM, bar: SASH, fw: 0.12, out: 0.04, bars: [1, 1], depth: 0.2, lit: 0.5 });
  const sun = (x) => on(south, south.a[0] < south.b[0] ? x + 0.28 : south.len - x - 0.28);
  f.block(...on(south, south.len / 2), ...SOUTH, south.len, -drop, 7.2 + B, 0, CREAM); f.block(...on(south, south.len / 2), ...SOUTH, south.len, 7 + B, 7.2 + B, 0.3, GREEN);
  for (const x of [2.1, 4.8, 7.6, 9.6, 12.6, 15.6, 18.7, 21.8, 24.8, 27.8, 31, 34, 37, 40, 43, 46, 49, 52, 55, 58.4]) { f.window(...sun(x), ...SOUTH, 4.45 + B, 1.15, 1.7, { frame: TRIM, bar: SASH, fw: 0.09, out: 0.04, bars: [1, 1], depth: 0.16, lit: 0.6 }); f.block(...sun(x), ...SOUTH, 1.4, 4.3 + B, 4.42 + B, 0.12, GREEN); }
  for (const [x, w] of [[3.3, 3.4], [8.9, 2.7], [13.4, 3], [18, 3], [24.4, 2.4], [28, 3], [33, 3], [38, 3], [47.5, 3], [52.5, 3], [57.4, 3]]) { shop(sun(x), SOUTH, 3.1 + B, w, { frame: SASH, bar: DARK, fw: 0.1, out: 0.05, bars: [w > 2.8 ? 2 : 1, 0], depth: 0.25, lit: 1 }); }
  for (const x of [21.9, 42.7]) f.window(...sun(x), ...SOUTH, foot(sun(x), SOUTH) + 0.05, 1.1, x < 30 ? 2.9 : 2.2, { frame: TRIM, fw: 0.14, out: 0.05, glass: x < 30 ? undefined : GATE, bars: [0, 2], depth: 0.3, lit: 1 });
  for (const x of [6.6, 30, 44.6]) f.drain(south, south.a[0] < south.b[0] ? x + 0.28 : south.len - x - 0.28, -drop, 7 + B, { out: 0.1, hex: BASE });

  // Roofs. North: red sheet metal with roof lights and vents.
  const n0 = { z: 0.35, y: eave - 0.05 }, n1 = { z: MID, y: flat };
  slope(n0, ridge, -0.25, W + 0.1, SHEET); slope(ridge, n1, -0.25, W + 0.1, SHEET); p.box(W + 0.35, 0.16, 0.3, EDGE, W / 2 - 0.05, ridge.y + 0.03, ridge.z);
  f.quad(EDGE, [-0.25, eave - 0.05, 0.35], [W + 0.1, eave - 0.05, 0.35], [W + 0.1, eave - 0.27, 0.35], [-0.25, eave - 0.27, 0.35], [0, 0, 1]); f.quad(EDGE, [-0.25, eave - 0.27, 0.35], [W + 0.1, eave - 0.27, 0.35], [W + 0.1, eave - 0.27, 0], [-0.25, eave - 0.27, 0], [0, -1, 0]);
  for (const [a, b] of [[n0, ridge], [ridge, n1]]) f.quad(EDGE, [-0.27, a.y + 0.05, a.z], [-0.27, b.y + 0.05, b.z], [-0.27, b.y - 0.22, b.z], [-0.27, a.y - 0.22, a.z], [-1, 0, 0]);
  gable(() => W, [[MID, flat], [ridge.z, ridge.y], [0, eave]], OCHRE, 1);
  const up = (t) => [n0.z + (ridge.z - n0.z) * t, n0.y + (ridge.y - n0.y) * t], down = (t) => [ridge.z + (MID - ridge.z) * t, ridge.y + (flat - ridge.y) * t];
  for (const [a, b] of [[5, 15], [23.5, 33.5]]) light(f, a, b, up(0.42), up(0.72), 10);
  for (const [a, b] of [[9, 12.4], [19, 22.4], [28.4, 31.8]]) light(f, a, b, down(0.35), down(0.78), 3);
  vent(p, 20.3, ridge.y, ridge.z, 1.3, 2.3); for (const [x, z] of [[4.6, -10.3], [8.2, -9.8], [35.4, -10.6]]) vent(p, x, ridge.y - 0.6, z, 1.2, 1.3);
  // Middle: a step up to a long low lantern, then the flat roof with two strips of glass, over the wing as well.
  const m0 = { z: MID, y: flat }, m1 = { z: MID - 2.6, y: flat + 0.75 }, m2 = { z: MID - 2.9, y: flat + 0.1 }, m3 = { z: TILES, y: flat - 0.75 };
  slope(m0, m1, -0.15, W, SHEET); f.quad(SHEET, [-0.15, m1.y, m1.z], [W, m1.y, m1.z], [W, m2.y, m2.z], [-0.15, m2.y, m2.z], [0, 0.4, -1]); slope(m2, m3, -0.15, W, SHEET);
  for (const [x, s] of [[-0.15, -1], [W, 1]]) f.quad(OCHRE, [x, flat - 0.4, MID], [x, m1.y, m1.z], [x, m2.y, m2.z], [x, flat - 0.4, m2.z], [s, 0, 0]);
  const low = (z) => m2.y + ((m3.y - m2.y) * (z - m2.z)) / (m3.z - m2.z), w0 = { z: WING + 0.2, y: low(WING) }; slope(w0, m3, W, FAR + 0.2, SHEET);
  f.quad(EDGE, [-0.17, m2.y + 0.05, m2.z], [-0.17, m3.y + 0.05, m3.z], [-0.17, m3.y - 0.25, m3.z], [-0.17, m2.y - 0.25, m2.z], [-1, 0, 0]);
  for (const [a, b] of [[8.5, 19.5], [20.2, 31.2]]) light(f, a, b, [-22.3, low(-22.3)], [-27.2, low(-27.2)], 22, 0.45);
  vent(p, 33, low(-24), -24, 1.9, 1.7); for (const x of [10.2, 16.4, 22]) vent(p, x, flat + 0.5, MID - 1.2, 1.1, 0.95);
  // South: orange tiles with a green sheet edge at the gable.
  const t0 = { z: S - 0.35, y: 7.15 + B }, t1 = { z: TILES, y: flat - 0.85 };
  slope(t0, tileRidge, 1, FAR - 0.6, TILE); slope(tileRidge, t1, 1, FAR - 0.6, TILE); p.limb([1, tileRidge.y, tileRidge.z], [FAR - 0.6, tileRidge.y, tileRidge.z], 0.16, 0.16, TILE, 6);
  for (const [a, b] of [[-0.5, 1], [FAR - 0.6, FAR + 0.35]]) { slope(t0, tileRidge, a, b, GREEN); slope(tileRidge, t1, a, b, GREEN); }
  f.quad(GREEN, [-0.5, 7.15 + B, S - 0.35], [FAR + 0.35, 7.15 + B, S - 0.35], [FAR + 0.35, 6.98 + B, S - 0.35], [-0.5, 6.98 + B, S - 0.35], [0, 0, -1]);
  for (const x of [5.9, 27, 47]) f.chimney(x, tileRidge.z + 1.1, 9.6 + B, 12 + B, 0.75, 0.6, BASE);

  // Round concrete tubs along the wall, clear of the gates.
  for (const [x, z] of TUBS) { const g = ground(x, z); p.limb([x, g - 0.3, z], [x, g + 0.62, z], 0.4, 0.44, POT, 14); p.limb([x, g + 0.6, z], [x, g + 0.63, z], 0.37, 0.37, DARK, 12); shrubs(f, x, g, z); }
}
const TUBS = [[5, 1.1], [13.4, 1.1], [24.2, 1.1], [29.6, 1.1], [36.8, 1.1]];
const LEAF = ['#4f6339', '#5f7040', '#6d7a3e'].map((h) => paint(h, 0));
/** A round low bush. */
function shrubs(f, x, g, z) { for (let i = 0; i < 90; i++) { const a = i * 2.4, u = ((i * 37) % 90) / 90, r = 0.42 * Math.sqrt(1 - (u * 1.6 - 0.8) ** 2), c = Math.cos(a), s = Math.sin(a), y = g + 0.62 + u * 0.75; f.fine.tri(LEAF[i % 3], [x + c * r - s * 0.13, y, z + s * r + c * 0.13], [x + c * r + s * 0.13, y, z + s * r - c * 0.13], [x + c * r * 1.15, y + 0.22, z + s * r * 1.15], [c, 0.6, s]); } }

export default [{ name: 'Stable on Magasinsgatan', at: [-250, 505], origin: [-237.5, 477.9], heading: 196.1, door: [18.8, 1.5], fine: true, build: stable, solids: TUBS.map(([x, z]) => rect(x - 0.45, x + 0.45, z - 0.45, z + 0.45)) }];
