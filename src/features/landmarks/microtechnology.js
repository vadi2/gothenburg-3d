// The institute for microtechnology on the hill of the campus (about 2000): three wings of red brick in a zigzag towards the north, each with a tower of glass at its corner, and behind them,
// a storey and a half higher, the laboratories round a long light well full of plant. Low folded roofs of sheet metal with broad eaves, solar cells on most of them.
// Plan and eaves: the city's survey. Roofs, panels, chimneys: its aerial photo of 2025. The fronts to the north-east: photographs by the owner.
// Guesses: the south and west sides, and the two western wings below their upper windows. See docs/reference/johanneberg.md.
import { paint } from '../../core/landmark-kit.js';
import { ROOM, UNLIT, at, edges, lid } from './facade.js';

const BRICK = paint('#906d5e', 'brick'), COURSE = paint('#775549', 0), PLINTH = paint('#b3b1aa', 'step'), SHEET = paint('#99a5ac', 'copper'), EAVE = paint('#63686a', 0), FRAME = paint('#8b9596', 0), PIPE = paint('#7f8a90', 0);
const CELLS = paint('#222c3a', 0), PALE = paint('#cfd3d3', 0), FLOOR = paint('#75868e', 'roofing'), PLANT = paint('#2f353a', 0), WHITE = paint('#dcdedc', 0), RAIL = paint('#4b5254', 0);

const O = [476, 1783], L = ([x, z]) => [x - O[0], z - O[1]];
// Corners in metres of the world; heights below in metres above the sea.
const W0 = [427.7, 1754.3], N1 = [455.5, 1743.6], J1 = [458.6, 1751.4], N2 = [486.6, 1740.8], J2 = [489.3, 1748.3], N3 = [516.9, 1737.8], E1 = [519.1, 1760.3]; // the zigzag
const WB = [441.8, 1791.8], C1 = [465, 1776], C2 = [495, 1765.5], C3 = [519.9, 1762.4], D1 = [467.7, 1775.05], D2 = [496.5, 1765.3]; // where the higher part begins, and the valleys between the wings
const E2 = [525, 1775.9], E3 = [510, 1781.7], E5 = [521.4, 1811.2], S1 = [507.7, 1816.5], S2 = [496.3, 1820.8], S3 = [480.5, 1826.9], S4 = [479.1, 1823], S5 = [466.8, 1827.8], S6 = [461.4, 1813.4], S7 = [451.3, 1817.2];
const R1 = [506.3, 1771.3], R2 = [465.4, 1786.9]; // the laboratories' northern corners under the roof
const NORTH = [W0, N1, J1, N2, J2, N3, E1, C3, C2, C1, WB], SOUTH = [WB, C1, C2, C3, E2, E3, E5, S1, S2, S3, S4, S5, S6, S7];
const LOW = 68.6, HIGH = 75.2, FLOORS = 3.65, FOOT = [519.6, 1786.2]; // FOOT: before the entrance, 53.5 m above the sea

export default [{ name: 'Institute for microtechnology', at: O, origin: O, heading: 0, door: L(FOOT), hall: true, build }];

const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** s metres from R1 towards R2 and t metres south of that line. */
const lab = (s, t) => { const ux = (R2[0] - R1[0]) / 43.77, uz = (R2[1] - R1[1]) / 43.77; return [R1[0] + ux * s + uz * t, R1[1] + uz * s - ux * t]; };

/** The roofs: each a ring with a middle that sees all its corners, its eaves, and how much the middle lies higher. */
const ROOFS = [
  [[W0, N1, J1, D1, C1, WB], [447.5, 1768], LOW, 2], [[J1, N2, J2, D2, D1], [477, 1758.5], LOW, 1.9], [[J2, N3, E1, C3, D2], [505.5, 1753], LOW, 1.7],
  [[WB, C1, R2], mix(mix(WB, C1, 0.5), R2, 0.33), HIGH, 0], [[C1, C2, R1, R2], [483, 1775], HIGH, 0], [[C2, C3, E2, E3, R1], [511, 1770.5], HIGH, 0.9],
  [[WB, R2, S4, S5, S6, S7], [465, 1808], HIGH, 1.1],
];
const inside = (ring, x, z) => { let hit = false; ring.forEach(([x0, z0], i) => { const [x1, z1] = ring[(i + 1) % ring.length]; if (z0 > z !== z1 > z && x < ((x1 - x0) * (z - z0)) / (z1 - z0) + x0) hit = !hit; }); return hit; };
/** Height of the roof over a point of the world; -1 beside it. */
function roofAt(x, z) {
  for (const [ring, c, y, rise] of ROOFS) for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], d = (a[0] - c[0]) * (b[1] - c[1]) - (b[0] - c[0]) * (a[1] - c[1]);
    const u = ((x - c[0]) * (b[1] - c[1]) - (b[0] - c[0]) * (z - c[1])) / d, v = ((a[0] - c[0]) * (z - c[1]) - (x - c[0]) * (a[1] - c[1])) / d;
    if (u >= -0.001 && v >= -0.001 && u + v <= 1.001) return y + rise * (1 - u - v);
  }
  const s = ((x - R1[0]) * (R2[0] - R1[0]) + (z - R1[1]) * (R2[1] - R1[1])) / 43.77;
  return s > -0.01 && s < WELL[0] ? HIGH + ridge(s) : s <= 43.8 && s >= WELL[0] ? HIGH : -1;
}
const WELL = [27.4, 39.6], DEEP = 40.6, TOP = 13, ridge = (s) => 1.5 * (s < TOP ? s / TOP : (WELL[0] - s) / (WELL[0] - TOP));

/** Fields of solar cells, as in campus-panels.js: from the middle of one end to the middle of the other, and how wide; where they lie on the ground plan. */
const FIELDS = [
  [434.9, 1766.1, 442.9, 1783.1, 6.4], [443.7, 1766.7, 447.2, 1777.7, 3.5], [449.7, 1766.2, 456.2, 1778.2, 4], [454.7, 1759.2, 460.7, 1773.7, 8], [443.1, 1759.1, 460.1 - 4, 1753.9, 4.5], [464.4, 1766.9, 472.9, 1763.6, 7], [475.7, 1768.2, 478.2, 1763.7, 3.5],
  [466.7, 1754.7, 480.7, 1749.2, 7], [482.7, 1762.7, 491.2, 1758.8, 8], [498.7, 1751.2, 511.2, 1746.2, 5], [514.2, 1746.7, 515.7, 1758.2, 3.5],
  [453.6, 1808.6, 458.2, 1806.7, 7], [462.2, 1801.8, 470.2, 1821.3, 9.5],
  [484.8, 1783.1, 497.8, 1817.6, 4.6], [491.7, 1781.8, 494.7, 1788.3, 6], [495.2, 1797.3, 500.7, 1795.3, 4], [498.7, 1800.3, 504.7, 1814.8, 8], [500.2, 1775.8, 506.7, 1793.3, 8], [507.2, 1794.8, 513.2, 1810.3, 7],
];
const LIGHTS = [[461.7, 1752.4, 464.4, 1759.8, 5.6], [492.6, 1749.6, 495.5, 1757.6, 5.6]]; // glass over the joints of the wings

function build(p, f, drop) {
  const up = p.ground(...L(FOOT)) - 53.5, Y = (alt) => alt + up, foot = -drop - 0.5;
  const north = edges(NORTH.map(L)), south = edges(SOUTH.map(L)), W = ([x, z]) => [x + O[0], z + O[1]];
  p.bare(...[W0, N1, N2, N3, E2, E5, S1, S3, S5, S7].map(L));

  // ---- walls, eaves, plinth
  f.walls(NORTH.map(L), foot, Y(LOW), BRICK); f.walls(SOUTH.map(L), foot, Y(HIGH), BRICK);
  f.band(NORTH.map(L), Y(LOW) - 0.12, Y(LOW) + 0.16, 1, EAVE); f.band(SOUTH.map(L), Y(HIGH) - 0.12, Y(HIGH) + 0.16, 0.9, EAVE);
  const low = (e) => Math.max(...[0.1, 0.5, 0.9].map((t) => p.ground(...at(e, e.len * t, 0.4))));
  const OUTER = [...north.slice(0, 7).map((e) => [e, LOW]), ...south.slice(4, 7).map((e) => [e, HIGH]), ...south.slice(7, 13).map((e) => [e, HIGH])];
  for (const [e] of OUTER) { // the plinth steps down with the hill
    const n = Math.max(1, Math.round(e.len / 5)), w = e.len / n;
    for (let i = 0; i < n; i++) f.block(...at(e, (i + 0.5) * w), ...e.n, w + 0.04, foot, Math.max(...[0, 0.5, 1].map((t) => p.ground(...at(e, (i + t) * w, 0.4)))) + 0.5, 0.05, PLINTH);
  }
  for (const [e, top] of OUTER.slice(0, 7)) for (let y = low(e) + 1.4; y < Y(top) - 0.5; y += 0.91) f.block(...at(e, e.len / 2), ...e.n, e.len, y, y + 0.13, 0.025, COURSE); // every so often a darker course stands out

  // ---- windows; a storey is counted from the eaves down
  const glass = { frame: FRAME, fw: 0.08, bars: [1, 1], thick: 0.04 };
  const row = (e, u, eave, k, w, h, o) => { const y = Y(eave) - 1.05 - k * FLOORS - 2.2 + (2.2 - h) / 2; if (y > p.ground(...at(e, u, 0.3)) + 0.5) f.window(...at(e, u), ...e.n, y, w, h, { ...glass, ...o }); };
  const column = (e, u, eave, w, h, { from = 0, to = 7, ...o } = {}) => { for (let k = from; k < to; k++) row(e, u, eave, k, w, h, o); };
  /** A tower of glass from the ground to the eaves, with a door below if there is ground before it. */
  const tower = (e, u, eave, w, door, free = 1.2) => {
    const y = p.ground(...at(e, u, 0.4)) + 0.45, y0 = y + (door ? 2.5 : free), h = Y(eave) - 0.9 - y0;
    f.window(...at(e, u), ...e.n, y0, w, h, { ...glass, glass: UNLIT, bars: [0, Math.round(h / 1.2)] });
    if (door) { f.window(...at(e, u), ...e.n, y, w, 2.4, { ...glass, glass: ROOM, bars: [2, 0] }); for (const i of [0, 1, 2]) f.block(...at(e, u), ...e.n, w + 0.6, foot, y - 0.05 - i * 0.16, 0.35 + i * 0.3, PLINTH); }
  };
  const pipe = (e, u, eave) => f.drain(e, u, p.ground(...at(e, u, 0.2)), Y(eave), { hex: PIPE, out: 0.03 });
  [[north[0], false], [north[2], false], [north[4], true]].forEach(([e, all]) => { // the long fronts, from their corner in the east
    const U = (u) => e.len - u;
    column(e, U(3.3), LOW, 0.7, 2.3, { to: 5, bars: [0, 0] }); tower(e, U(6.1), LOW, 2.1, true); pipe(e, U(8), LOW); pipe(e, U(e.len - 0.8), LOW);
    for (let i = 0; i < 5; i++) column(e, U(10.2 + i * 2.75), LOW, 1.7, 2.2, { to: all ? 7 : 3 });
    column(e, U(25), LOW, 2.9, 3, { to: all ? 7 : 3, bars: [2, 0], glass: UNLIT });
    for (let k = 0; k < (all ? 5 : 3); k++) { const y = Y(LOW) - 3.6 - k * FLOORS; for (let i = 0; i <= 8; i++) f.block(...at(e, U(24.4 + i * 0.15), 0.12), ...e.n, 0.03, y, y + 0.95, 0.03, RAIL); f.block(...at(e, U(25), 0.12), ...e.n, 1.3, y + 0.95, y + 1, 0.05, RAIL); }
    if (!all) for (let i = 0; i < 5; i++) { const y = Y(LOW) - 19; if (y > p.ground(...at(e, U(12 + i * 1.6), 0.4)) + 0.4) f.window(...at(e, U(12 + i * 1.6)), ...e.n, y, 0.75, 4.2, { ...glass, bars: [0, 1], glass: UNLIT }); }
  });
  for (const e of [north[1], north[3]]) { column(e, 1.6, LOW, 0.7, 2.3, { to: 3, bars: [0, 0] }); tower(e, 3.8, LOW, 1.7); column(e, 6.7, LOW, 1.7, 2.2, { to: 5 }); }
  { const e = north[5]; column(e, 3, LOW, 0.7, 0.8, { bars: [0, 0] }); tower(e, 7.5, LOW, 2.6, true); pipe(e, 9.6, LOW); for (const u of [12, 15, 18, 21]) column(e, u, LOW, 1.7, 2.2); }
  const plain = (e, eave, first = 2, step = 2.95) => { const n = Math.floor((e.len - 2 * first) / step), a = (e.len - n * step) / 2; for (let i = 0; i <= n; i++) column(e, a + i * step, eave, 1.7, 2.2); };
  plain(south[3], HIGH); plain(south[5], HIGH); plain(south[6], HIGH); plain(south[8], HIGH); plain(south[10], HIGH); plain(south[11], HIGH); plain(south[12], HIGH);
  plain(south[13], HIGH); plain(north[10], LOW);
  { // the entrance in the corner between the two parts: glass over two storeys under a flat canopy
    const e = south[4], u = 5.2, y = p.ground(...at(e, u, 0.6)) + 0.03;
    tower(e, u, HIGH, 3.4, false, 2.3); f.window(...at(e, u), ...e.n, y, 3.4, 2.5, { ...glass, glass: ROOM, door: true, wood: FRAME, panes: true });
    f.block(...at(e, u), ...e.n, 4.6, y + 3.2, y + 3.45, 4.4, EAVE); for (const d of [-1.9, 1.9]) p.limb([at(e, u + d, 3.8)[0], y, at(e, u + d, 3.8)[1]], [at(e, u + d, 3.8)[0], y + 3.3, at(e, u + d, 3.8)[1]], 0.07, 0.07, FRAME, 6);
    for (const v of [1.7, 9.5, 12.6]) column(e, v, HIGH, 1.7, 2.2, { to: 5 });
  }

  // ---- roofs
  for (const [ring, c, y, rise] of ROOFS) lid(f, ring.map(L), L(c), (x, z) => Y(y) + 0.16 + (Math.hypot(x - L(c)[0], z - L(c)[1]) < 0.01 ? rise : 0), SHEET);
  const q3 = (s, t, y) => { const [x, z] = L(lab(s, t)); return [x, Y(HIGH) + 0.16 + y, z]; };
  f.quad(SHEET, q3(0, 0, 0), q3(TOP, 0, 1.5), q3(TOP, 42.7, 1.5), q3(0, 42.7, 0), [0, 1, 0]); f.quad(SHEET, q3(TOP, 0, 1.5), q3(WELL[0], 0, 0), q3(WELL[0], 42.7, 0), q3(TOP, 42.7, 1.5), [0, 1, 0]); f.quad(SHEET, q3(WELL[1], 0, 0), q3(43.8, 0, 0), q3(43.8, 42.7, 0), q3(WELL[1], 42.7, 0), [0, 1, 0]);
  for (const [t0, t1] of [[0, 1.2], [DEEP + 1.4, 42.7]]) f.quad(SHEET, q3(WELL[0], t0, 0), q3(WELL[1], t0, 0), q3(WELL[1], t1, 0), q3(WELL[0], t1, 0), [0, 1, 0]); // the rim at both ends of the light well
  for (const [t, s] of [[0, -1], [42.7, 1]]) { const n = edges([L(lab(0, 0)), L(lab(43.8, 0)), L(lab(43.8, 42.7)), L(lab(0, 42.7))])[s < 0 ? 0 : 2].n; f.tri(EAVE, q3(0, t, -0.05), q3(WELL[0], t, -0.05), q3(TOP, t, 1.5), [n[0], 0, n[1]]); }
  for (const [x0, z0, x1, z1, wide] of FIELDS) cells(CELLS, x0, z0, x1, z1, wide);
  for (const [x0, z0, x1, z1, wide] of LIGHTS) cells(UNLIT, x0, z0, x1, z1, wide);
  /** A field in pieces with a gap between them, each on the roof below it. */
  function cells(hex, x0, z0, x1, z1, wide) {
    const l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l, n = Math.round(l / 1.7), m = Math.round(wide / 1.05);
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const P = (a, b) => { const t = (a * l) / n, v = (b * wide) / m - wide / 2, x = x0 + ux * t - uz * v, z = z0 + uz * t + ux * v, y = roofAt(x, z); return y < 0 ? null : [x - O[0], Y(y) + 0.3, z - O[1]]; };
      const c = [P(i + 0.03, j + 0.04), P(i + 0.97, j + 0.04), P(i + 0.97, j + 0.96), P(i + 0.03, j + 0.96)];
      if (c.every(Boolean)) f.quad(hex, ...c, [0, 1, 0]);
    }
  }
  // the light well, with coolers along both sides
  const ring = [[WELL[0], 1.2], [WELL[1], 1.2], [WELL[1], DEEP + 1.4], [WELL[0], DEEP + 1.4]].map(([s, t]) => L(lab(s, t)));
  f.walls(ring, Y(HIGH) - 2.4, Y(HIGH) + 0.5, PALE, true); f.walls(ring, Y(HIGH), Y(HIGH) + 0.5, EAVE); lid(f, ring, L(lab(33.5, 21)), Y(HIGH) - 2.4, FLOOR);
  const dir = edges(ring)[0].n;
  for (const s of [29, 37.8]) for (let t = 3.6; t < DEEP; t += 4.3) {
    const [x, z] = L(lab(s, t)), fans = t > 21 && s > 30 ? 1 : t > 29 ? 1 : 0;
    f.block(x - dir[0] * 1.9, z - dir[1] * 1.9, ...dir, 2.3, Y(HIGH) - 2.4, Y(HIGH) + 0.2, 3.8, fans ? PALE : PLANT);
    if (fans) for (const a of [-1.2, 0, 1.2]) for (const b of [-0.55, 0.55]) { const [cx, cz] = L(lab(s + b, t + a)); p.cyl(0.42, 0.42, 0.06, 8, PLANT, cx, Y(HIGH) + 0.24, cz); }
  }
  // stair houses, chimneys, a low porch on the east side
  const porch = [[518.3, 1802.5], [521.1, 1801.4], [522.8, 1806], [520.1, 1807]].map(L); f.walls(porch, foot, Y(56.8), BRICK); f.band(porch, Y(56.75), Y(56.95), 0.2, EAVE); lid(f, porch, mix(porch[0], porch[2], 0.5), Y(56.95), SHEET);
  const house = (corners, top) => { const r = corners.map(L); f.walls(r, Y(HIGH), Y(top), SHEET); f.band(r, Y(top) - 0.1, Y(top) + 0.12, 0.3, EAVE); lid(f, r, mix(r[0], r[2], 0.5), Y(top) + 0.12, SHEET); return edges(r); };
  house([[481.2, 1780.9], [492.8, 1776.5], [491.7, 1773.7], [480.1, 1778.1]], 77.6);
  const bay = [[496.4, 1820.8], [507.7, 1816.5], [508.7, 1819.2], [497.4, 1823.5]]; f.walls(bay.map(L), foot, Y(HIGH), BRICK); house(bay, 77.6);
  { const e = edges(bay.map(L))[2]; tower(e, e.len / 2, 77.6, 3, true); for (const u of [2, 9.8]) column(e, u, HIGH, 1.5, 2.2); }
  for (const [x, z] of [[452, 1779], [481.6, 1772], [509.5, 1759.3], [474.5, 1819.8], [509.3, 1814.8]]) { const [a, b] = L([x, z]), y = Y(Math.max(roofAt(x, z), LOW)); p.cyl(0.62, 0.62, 5.5, 14, WHITE, a, y + 2.7, b); p.cyl(0.42, 0.42, 0.06, 12, PLANT, a, y + 5.47, b); }
}
