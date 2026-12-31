// The old stable block between Magasinsgatan and its yard: a hall in yellow plaster with small round-arched windows towards the yard, under
// red sheet metal; a sunk roof with one long roof light; a hall under a curved roof with two strips of glass; a cream range under orange tiles
// along the street in the south; and red sheet over the western part, round a pit with machines. Outline from the map. South front read off
// an aerial photo from the south, the yard front from notes on a photo, the roofs off the city's aerial photo of 2025 (all looked at only).
// Guesses: the front towards Magasinsgatan beyond its height and plaster, the gates in the yard, the western wing's back, the height of the
// sunk roof and of the curve.
// Local frame: x along the yard front from Magasinsgatan westwards, yard front at z = 0, z out into the yard (north).
import { paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';
import { on } from './klippan-houses.js';
import { lantern } from './masonry.js';

const OCHRE = paint('#c4a67a', 'ochre'), FOOT = paint('#7e746a', 'ochre'), CREAM = paint('#d8c6a6', 'ochre'), TRIM = paint('#ddd0b8', 0), BASE = paint('#8a8d8c', 'granite');
const SHEET = paint('#8a5753', 'copper'), CURVE = paint('#9c7671', 'copper'), RED = paint('#9d4f48', 'copper'), SUNK = paint('#5b5552', 'roofing'), EDGE = paint('#4d302d', 0), TILE = paint('#a4664e', 'tile'), GREEN = paint('#7f9a88', 0), GLASS = paint('#6d7f8c', 'pane'), BAR = paint('#8f9a9e', 0);
const SASH = paint('#6b7074', 0), DARK = paint('#33312f', 0), GATE = paint('#5d4a3c', 'wood'), IRON = paint('#282a2b', 0), POT = paint('#a3a09a', 0), VENT = paint('#61403b', 0), IRON_BOX = paint('#4a4d4e', 0);

const B = -1.7; // the street in the south lies this much lower than the yard
const W = 40.25, FAR = 61, S = -45.7, MID = -17.6, HALL = 36, CURVED = -25.2, WING = -25.5, TILES = -33.5;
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
  const ridge = { z: -8.6, y: 10.3 }, eave = 6.9, flat = 8, sunk = 6.8, tileRidge = { z: -39.6, y: 10.6 + B };
  // The curved roof between the sunk one and the tiles, and the red one in the west, which climbs over the back of the tiles.
  const bow = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [CURVED + (TILES - CURVED) * t, 7.5 + 1.7 * (1 - (2 * t - 1) ** 2)]; });
  const red = (z) => flat - 0.3 + (WING - z) * 0.06, tiled = (z) => flat - 0.75 + ((z - TILES) * (tileRidge.y - flat + 0.75)) / (tileRidge.z - TILES), RW = -35.4;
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
  gable(Z, [[0, eave], [ridge.z, ridge.y], [MID, flat]], OCHRE, -1); gable(Z, [[MID, sunk + 0.25], [CURVED, sunk + 0.25]], OCHRE, -1); gable(Z, bow, OCHRE, -1); gable(Z, [[TILES, flat - 0.75], [tileRidge.z, tileRidge.y], [S + 0.1, 7.2 + B]], CREAM, -1);
  const lane = (z) => { const e = street, t = (Math.abs(z) / 45.6) * e.len; return e.a[1] > e.b[1] ? on(e, t) : on(e, e.len - t); };
  const N = street.n; const plinth = (e, n) => { for (let i = 0; i < n; i++) { const q = on(e, (e.len * (i + 0.5)) / n); f.block(...q, ...e.n, e.len / n, -drop, foot(q, e.n) + 0.5, 0.05, BASE); } }; plinth(street, 12); plinth(south, 16);
  for (const z of [-2.9, -8, -13.1]) { f.window(...lane(z), ...N, 3.75, 1.3, 2, { arch: true, bar: SASH, frame: OCHRE, fw: 0.04, out: 0.01, bars: [3, 4], depth: 0.28, lit: 0.6 }); shop(lane(z), N, 2.75, 1.5, { frame: TRIM, bar: DARK, fw: 0.12, out: 0.04, bars: [1, 1], depth: 0.25, lit: 0.9 }); }
  for (const z of [-18.6, -22.4, -26.2, -30]) { f.window(...lane(z), ...N, 4.4, 1.1, 1.6, { frame: TRIM, bar: SASH, fw: 0.1, out: 0.04, bars: [1, 2], depth: 0.2, lit: 0.6 }); if (z !== -22.4) shop(lane(z), N, 2.55, 1.7, { frame: TRIM, bar: DARK, fw: 0.12, out: 0.04, bars: [1, 1], depth: 0.25, lit: 0.9 }); }
  f.window(...lane(-22.4), ...N, foot(lane(-22.4), N) + 0.05, 1.2, 2.6, { frame: TRIM, fw: 0.14, out: 0.05, glass: GATE, bars: [0, 2], panes: true, depth: 0.3 });
  for (const z of [-36.6, -39.6, -42.6]) f.window(...lane(z), ...N, 4.35 + B, 1.15, 1.7, { frame: TRIM, bar: SASH, fw: 0.12, out: 0.04, bars: [1, 1], depth: 0.2, lit: 0.6 }); shop(lane(-39.6), N, 2.9 + B, 2.6, { frame: DARK, bar: DARK, fw: 0.1, out: 0.04, bars: [2, 0], depth: 0.25, lit: 1 });
  f.drain(street, street.a[1] > street.b[1] ? 16.2 : street.len - 16.2, -drop, 7.7, { out: 0.1, hex: IRON }); lantern(p, ...((q) => [q[0], 3.1, q[1]])(lane(-10.5)), ...N);

  // The other walls, and the street front in the south.
  f.block(...on(side, side.len / 2), ...side.n, side.len, -drop, eave - 0.1, 0, OCHRE); f.block(...on(back, back.len / 2), ...back.n, back.len, -drop, flat - 0.35, 0, OCHRE);
  f.row(back, 5, 4.3, 1.1, 1.6, { frame: TRIM, bar: SASH, fw: 0.1, out: 0.04, bars: [1, 2], depth: 0.2, lit: 0.5 }); f.row(side, 5, 4.3, 1.1, 1.6, { frame: TRIM, bar: SASH, fw: 0.1, out: 0.04, bars: [1, 2], depth: 0.2, lit: 0.5 });
  const west = E[2], G = (z) => FAR + (0.1 * (z + 45.8)) / 20.2; gable(G, [[WING, red(WING)], [RW, red(RW)]], OCHRE, 1); gable(G, [[RW, tiled(RW)], [tileRidge.z, tileRidge.y], [S - 0.1, 7.2 + B]], CREAM, 1);
  f.row(west, 6, 4.35 + B, 1.15, 1.7, { frame: TRIM, bar: SASH, fw: 0.12, out: 0.04, bars: [1, 1], depth: 0.2, lit: 0.5 });
  const sun = (x) => on(south, south.a[0] < south.b[0] ? x + 0.28 : south.len - x - 0.28);
  f.block(...on(south, south.len / 2), ...SOUTH, south.len, -drop, 7.2 + B, 0, CREAM); f.block(...on(south, south.len / 2), ...SOUTH, south.len, 7 + B, 7.2 + B, 0.3, GREEN);
  for (const x of [2.1, 4.8, 7.6, 9.6, 12.6, 15.6, 18.7, 21.8, 24.8, 27.8, 31, 34, 37, 40, 43, 46, 49, 52, 55, 58.4]) { f.window(...sun(x), ...SOUTH, 4.45 + B, 1.15, 1.7, { frame: TRIM, bar: SASH, fw: 0.09, out: 0.04, bars: [1, 1], depth: 0.16, lit: 0.6 }); f.block(...sun(x), ...SOUTH, 1.4, 4.3 + B, 4.42 + B, 0.12, GREEN); }
  for (const [x, w] of [[3.3, 3.4], [8.9, 2.7], [13.4, 3], [18, 3], [24.4, 2.4], [28, 3], [33, 3], [38, 3], [47.5, 3], [52.5, 3], [57.4, 3]]) { shop(sun(x), SOUTH, 3.1 + B, w, { frame: SASH, bar: DARK, fw: 0.1, out: 0.05, bars: [w > 2.8 ? 2 : 1, 0], depth: 0.25, lit: 1 }); }
  for (const x of [21.9, 42.7]) f.window(...sun(x), ...SOUTH, foot(sun(x), SOUTH) + 0.05, 1.1, x < 30 ? 2.9 : 2.2, { frame: TRIM, fw: 0.14, out: 0.05, glass: x < 30 ? undefined : GATE, bars: [0, 2], depth: 0.3, lit: 1 });
  for (const x of [6.6, 30, 44.6]) f.drain(south, south.a[0] < south.b[0] ? x + 0.28 : south.len - x - 0.28, -drop, 7 + B, { out: 0.1, hex: BASE });

  // Roofs. North: red sheet metal with roof lights and vents, lower over the last four metres in the west.
  const n0 = { z: 0.35, y: eave - 0.05 }, n1 = { z: MID - 0.3, y: flat - 0.08 }, k0 = { z: -4.6, y: 8.1 }, k1 = { z: WING, y: flat - 0.05 };
  const wall = (z, y0, y1, x0, x1, hex, n) => f.quad(hex, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [0, 0, n]);
  /** Upright wall at x from height y up to a line of points [z, y]. */
  const end = (x, y, line, hex, n) => { for (let i = 0; i + 1 < line.length; i++) f.quad(hex, [x, y, line[i][0]], [x, y, line[i + 1][0]], [x, line[i + 1][1], line[i + 1][0]], [x, line[i][1], line[i][0]], [n, 0, 0]); };
  slope(n0, ridge, -0.25, HALL + 0.15, SHEET); slope(ridge, n1, -0.25, HALL + 0.15, SHEET); p.box(HALL + 0.4, 0.16, 0.3, EDGE, HALL / 2 - 0.05, ridge.y + 0.03, ridge.z);
  slope(n0, k0, HALL, W + 0.1, SHEET); slope(k0, k1, HALL, W + 0.1, SHEET); end(W, eave - 0.2, [[0, eave - 0.05], [k0.z, k0.y], [WING, k1.y]], OCHRE, 1);
  f.quad(EDGE, [-0.25, eave - 0.05, 0.35], [W + 0.1, eave - 0.05, 0.35], [W + 0.1, eave - 0.27, 0.35], [-0.25, eave - 0.27, 0.35], [0, 0, 1]); f.quad(EDGE, [-0.25, eave - 0.27, 0.35], [W + 0.1, eave - 0.27, 0.35], [W + 0.1, eave - 0.27, 0], [-0.25, eave - 0.27, 0], [0, -1, 0]);
  for (const [a, b] of [[n0, ridge], [ridge, n1]]) f.quad(EDGE, [-0.27, a.y + 0.05, a.z], [-0.27, b.y + 0.05, b.z], [-0.27, b.y - 0.22, b.z], [-0.27, a.y - 0.22, a.z], [-1, 0, 0]);
  end(HALL, eave - 0.2, [[0, eave - 0.05], [ridge.z, ridge.y - 0.03], [MID, flat - 0.03]], OCHRE, 1); wall(MID, sunk - 0.1, flat, Z(MID) - 0.01, HALL, OCHRE, -1); wall(WING, red(WING) - 0.1, k1.y, HALL, W + 0.1, EDGE, -1); wall(n1.z, n1.y - 0.2, n1.y + 0.02, -0.25, HALL + 0.15, EDGE, -1);
  const up = (t) => [n0.z + (ridge.z - n0.z) * t, n0.y + (ridge.y - n0.y) * t], down = (t) => [ridge.z + (n1.z - ridge.z) * t, ridge.y + (n1.y - ridge.y) * t];
  for (const x of [10.4, 21.2]) { light(f, x, x + 5.4, up(0.78), up(0.99), 6, 0.36); light(f, x, x + 5.4, down(0.01), down(0.2), 6, 0.36); }
  for (const x of [9.4, 19, 28.7]) { light(f, x, x + 2.2, up(0.3), up(0.58), 2); light(f, x, x + 2.2, down(0.4), down(0.68), 2); }
  vent(p, 18.4, ridge.y, ridge.z + 0.6, 1.1, 1.7); for (const x of [4, 7.8]) vent(p, x, ridge.y - 0.75, -11.6, 1.2, 1.1);
  for (let i = 0; i < 4; i++) { p.box(1.1, 1.15, 1.3, IRON_BOX, 22.2 + i * 1.35, flat + 0.85, -15.6); p.box(0.8, 0.05, 0.8, POT, 22.2 + i * 1.35, flat + 1.45, -15.6); }
  for (const [z, d] of [[-9, 2.4], [-13.5, 2.6]]) light(f, 37.2, 39.2, [z, 8.09], [z - d, 8.07], 2);
  // The sunk roof with its long roof light.
  slope({ z: MID, y: sunk }, { z: CURVED, y: sunk }, 0, HALL, SUNK); f.quad(EDGE, [-0.05, sunk + 0.27, MID], [0.25, sunk + 0.27, MID], [0.25, sunk + 0.27, CURVED], [-0.05, sunk + 0.27, CURVED], [0, 1, 0]); end(0.25, sunk, [[MID, sunk + 0.27], [CURVED, sunk + 0.27]], EDGE, 1);
  end(HALL, sunk, [[MID, k1.y], [CURVED, k1.y]], OCHRE, -1); light(f, 9, 31.4, [-20.2, sunk + 0.1], [-22.7, sunk + 0.1], 18, 0.4);
  // The curved roof with two strips of glass south of its crown, and small vents along its northern edge.
  for (let i = 0; i + 1 < bow.length; i++) { const [a, b] = [bow[i], bow[i + 1]]; f.quad(CURVE, [-0.2, a[1] + 0.05, a[0]], [HALL + 0.1, a[1] + 0.05, a[0]], [HALL + 0.1, b[1] + 0.05, b[0]], [-0.2, b[1] + 0.05, b[0]], [0, a[0] - b[0], b[1] - a[1]]); f.quad(EDGE, [-0.22, a[1] - 0.18, a[0]], [-0.22, b[1] - 0.18, b[0]], [-0.22, b[1] + 0.08, b[0]], [-0.22, a[1] + 0.08, a[0]], [-1, 0, 0]); }
  end(HALL, sunk, bow, OCHRE, 1); wall(CURVED, sunk - 0.1, 7.56, 0, HALL, OCHRE, 1); wall(TILES, 7, 7.56, 0, HALL, OCHRE, -1);
  for (const [a, b] of [[9.3, 19.9], [20.6, 31.4]]) light(f, a, b, [bow[5][0], bow[5][1] + 0.05], [bow[6][0] - 0.3, bow[6][1] - 0.02], 20, 0.3);
  for (const x of [10.5, 17.6, 24.6, 27.8]) vent(p, x, bow[1][1] + 0.1, bow[1][0], 0.7, 0.9);
  // West: red sheet that climbs over the back of the tiles, cut off askew at the western end; roof lights, and a pit with machines.
  const R = (x, z) => [x, red(z), z], far = -38, X = FAR + 0.2, face = (a, b, n) => f.quad(EDGE, [a[0], tiled(a[1]) - 0.1, a[1]], [b[0], tiled(b[1]) - 0.1, b[1]], [b[0], red(b[1]) + 0.02, b[1]], [a[0], red(a[1]) + 0.02, a[1]], n);
  const pit = [38.4, 44.4, -28.7, -33.4], [x0, x1, za, zb] = pit, bed = 7.05;
  for (const [a, b, c, d] of [[HALL, X, WING + 0.2, za], [HALL, x0, za, zb], [x1, X, za, zb], [HALL, X, zb, RW]]) f.quad(RED, R(a, c), R(b, c), R(b, d), R(a, d), [0, 1, 0]);
  f.quad(RED, R(HALL, RW), R(X, RW), R(52, far), R(HALL, far), [0, 1, 0]); face([X, RW], [52, far], [-2.6, 0, -9.2]); face([HALL, far], [52, far], [0, 0, -1]); face([HALL, TILES], [HALL, far], [-1, 0, 0]);
  for (let i = 5; i + 1 < bow.length; i++) { const [[z, y], [u, v]] = [bow[i], bow[i + 1]]; if (red(u) > v) f.quad(EDGE, [HALL, y - 0.1, z], [HALL, v - 0.1, u], [HALL, red(u) + 0.02, u], [HALL, Math.max(y - 0.1, red(z)) + 0.02, z], [-1, 0, 0]); }
  for (const [a, b, n] of [[[X, WING + 0.2], [X, RW], [1, 0, 0]], [[X, RW], [FAR - 0.3, RW - 0.14], [2.6, 0, 9.2]]]) f.quad(EDGE, [a[0], red(a[1]) - 0.7, a[1]], [b[0], red(b[1]) - 0.7, b[1]], R(...b), R(...a), n);
  f.quad(DARK, [x0, bed, za], [x1, bed, za], [x1, bed, zb], [x0, bed, zb], [0, 1, 0]); for (const [x, n] of [[x0, 1], [x1, -1]]) end(x, bed, [[za, red(za)], [zb, red(zb)]], EDGE, n); wall(za, bed, red(za), x0, x1, EDGE, -1); wall(zb, bed, red(zb), x0, x1, EDGE, 1);
  for (const [x, z, w, d, h] of [[39.9, -30, 1.8, 1.6, 1.3], [42.6, -29.9, 2.2, 1.4, 1.1], [40.6, -32.2, 2.6, 1.2, 1.5], [43.2, -32.1, 1.2, 1.4, 0.9]]) p.box(w, h, d, POT, x, bed + h / 2, z);
  for (const [a, b, c, d] of [[47, 50.6, -28, -31.6], [53.6, 55.9, -29.4, -33.2], [46.4, 50, -35.2, -37], [37.6, 40.8, -35.4, -37.2]]) light(f, a, b, [c, red(c)], [d, red(d)], 3);
  // South: orange tiles with a green sheet edge at the gable.
  const t0 = { z: S - 0.35, y: 7.15 + B }, t1 = { z: TILES, y: flat - 0.75 };
  slope(t0, tileRidge, 1, FAR - 0.6, TILE); slope(tileRidge, t1, 1, FAR - 0.6, TILE); p.limb([1, tileRidge.y, tileRidge.z], [FAR - 0.6, tileRidge.y, tileRidge.z], 0.16, 0.16, TILE, 6);
  for (const [a, b] of [[-0.5, 1], [FAR - 0.6, FAR + 0.35]]) { slope(t0, tileRidge, a, b, GREEN); slope(tileRidge, a < 0 ? t1 : { z: RW, y: tiled(RW) }, a, b, GREEN); }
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
