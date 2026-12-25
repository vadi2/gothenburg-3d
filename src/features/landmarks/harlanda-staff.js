// Where the prison of Härlanda housed its staff: the director's house and a smaller one beside the entrance, and six houses of roughcast under
// green sheet for the warders. Outlines and eaves are the city's survey, roofs its aerial photos, fronts two published photos; docs/reference/harlanda.md.
import { paint } from '../../core/landmark-kit.js';
import { broken, foot, OAK, PALE, segment, SHEET, STONE } from './harlanda-prison.js';
import { at, edges, rect } from './facade.js';

const ROUGH = paint('#b88a58', 'ochre'), PLINTH = paint('#bfc0ba', 'granite'), GREEN = paint('#84b5a2', 'copper'), WHITE = paint('#eceae2', 0), CHALK = paint('#e6dfcf', 'ochre');
const sash = { frame: WHITE, bar: WHITE, fw: 0.1, out: 0.04, depth: 0.14, bars: [1, 2], lit: 0.4 };

const BAY = rect(-2.3, 2.3, -8.35, -7.3), PORCH = rect(-2.3, 2.3, 6.75, 8.95); // not on the map
// Middle, and the turn of the side to the south.
const WARDERS = [[3016.8, -1152.3, 19.7], [3037.2, -1130, 20], [3081.8, -1145.7, 19], [3059.7, -1137.6, 19.7], [3039, -1160.1, 19.8], [3061.4, -1167.7, 20.3]];
export default [
  ...WARDERS.map(([x, z, heading], i) => ({ name: `Härlanda, warders' house ${i + 1}`, at: [x, z], origin: [x, z], heading, door: [0, -9.5], solids: [BAY], build: warders })),
  { name: "Härlanda, director's house", at: [2880.6, -1089.2], origin: [2880.6, -1089.2], heading: 21.6, door: [0, 11], solids: [PORCH], build: director },
  { name: 'Härlanda, staff house', at: [2851, -1093.6], origin: [2851, -1093.6], heading: 21.9, door: [0, 8], build: second },
];

/** Two floors on a pale foot, a tall hipped roof of green sheet that flattens towards the eaves, the staircase in a bay on the north side. */
function warders(p, f, drop, ground) {
  const T = 8.35, FOOT = 1, X = 6.1, Z = 7.3, body = rect(-X, X, -Z, Z), [north, east, south, west] = edges(body), b = edges(BAY)[0], y = foot(body, ground);
  f.walls(body, y, FOOT, PLINTH); f.walls(body, FOOT, T, ROUGH); f.band(body, FOOT - 0.12, FOOT, 0.05, PLINTH); f.band(body, T - 0.24, T + 0.02, 0.45, GREEN);
  f.walls(BAY, y, FOOT, PLINTH); f.walls(BAY, FOOT, T + 1.5, ROUGH);
  const lip = p.grow(body, 0.45), knee = p.grow(body, -1.1);
  f.slope(lip, knee, T, T + 1.35, GREEN);
  f.slope(knee, rect(-0.5, 0.5, -1.7, 1.7), T + 1.35, T + 6.4, GREEN); f.quad(GREEN, [-0.5, T + 6.4, -1.7], [0.5, T + 6.4, -1.7], [0.5, T + 6.4, 1.7], [-0.5, T + 6.4, 1.7], [0, 1, 0]);
  segment({ f, p }, ...at(b, b.len / 2), ...b.n, T + 1.5, b.len, 0.8, 4.2, ROUGH, GREEN);
  for (const [e, w, high] of [[east, 2.8, 1.35], [west, 2.8, 1.35], [south, 4, 1]]) { // a smaller round dormer in the middle of the other three slopes, the southern one broad and low
    const [x, z] = at(e, e.len / 2, -1.5), back = 2.6;
    f.block(x - e.n[0] * back, z - e.n[1] * back, ...e.n, w, T + 1.3, T + 1.8 + high, back, GREEN); segment({ f, p }, x, z, ...e.n, T + 1.8 + high, w, 0.7, back + 0.6, GREEN, GREEN);
    f.window(x, z, ...e.n, T + 1.95, w - 1.4, high - 0.1, { ...sash, bars: [w > 3 ? 3 : 1, 0] });
  }
  for (const z of [-1.2, 1.4]) { p.box(0.95, 2.1, 0.75, GREEN, 0, T + 6.6, z); p.box(1.1, 0.16, 0.9, GREEN, 0, T + 7.65, z); }
  for (const v of [2, 5.3]) {
    for (const e of [east, west]) {
      for (const t of [0.14, 0.38, 0.62, 0.86]) f.window(...at(e, e.len * t), ...e.n, v, 0.95, 1.7, { ...sash, sill: 0.12 });
      for (const t of [0.26, 0.74]) f.window(...at(e, e.len * t), ...e.n, v + 0.6, 0.42, 0.8, { ...sash, bars: [0, 0], fw: 0.07 });
    }
    f.row(south, 3, v, 1.1, 1.7, { ...sash, sill: 0.12 });
    for (const t of [0.13, 0.87]) f.window(...at(north, north.len * t), ...north.n, v, 0.9, 1.6, { ...sash, sill: 0.12 });
  }
  const sill = Math.max(ground(0, -9), 0) + 0.15;
  f.window(...at(b, b.len / 2), ...b.n, sill, 1.3, 2.5, { glass: OAK, door: true, arch: true, frame: PLINTH, fw: 0.25, out: 0.12 }); f.window(...at(b, b.len / 2), ...b.n, 5, 1.2, 2.6, { ...sash, arch: true, bars: [1, 3] });
  p.steps(...at(b, b.len / 2), ...b.n, 2, sill, 0.9);
  for (const [e, t] of [[east, 0.97], [west, 0.03], [east, 0.03], [west, 0.97]]) f.drain(e, e.len * t, ground(...at(e, e.len * t)), T - 0.2);
}

/** A row of sashes in the steep part of a roof. */
const dormers = (f, e, ts, y) => { for (const t of ts) { const [x, z] = at(e, e.len * t); f.dormer(x, z, ...e.n, y, 1.35, 2.05, 1.6, SHEET, SHEET, { ...sash, rise: 0.12, trim: 0.3, bars: [1, 2] }); } };

/** One floor below a steep roof that holds another; two wide segments towards the garden, and a balcony on columns over the steps. */
function director(p, f, drop, ground) {
  const T = 4.75, X = 12.1, Z = 6.75, body = rect(-X, X, -Z, Z), [north, east, south, west] = edges(body), y = foot(body, ground), DOOR = 1.15, site = { p, f };
  f.walls(body, y, T, CHALK); f.band(body, y, 0.75, 0.08, STONE); f.band(body, T - 0.3, T, 0.35, WHITE);
  broken(site, body, T, T + 3.3, T + 5.5, 1.35);
  const wide = (e, t, w, n) => { // a piece of wall over the eaves, in front of the slope, closed by a segment
    const [x, z] = at(e, e.len * t, 0.2);
    f.block(x - e.n[0] * 2, z - e.n[1] * 2, ...e.n, w, T + 0.1, T + 2.6, 2, CHALK); segment(site, x, z, ...e.n, T + 2.6, w, 1.15, 3.4, CHALK);
    for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * 1.9; f.window(x + e.n[1] * u, z - e.n[0] * u, ...e.n, T + 0.75, 1, 1.75, sash); }
  };
  for (const e of [south, north]) { wide(e, 0.29, 5, 2); wide(e, 0.71, 5, 2); dormers(f, e, [0.08, 0.92], T + 0.55); dormers(f, e, [0.46, 0.54], T + 0.55); }
  for (const e of [east, west]) { wide(e, 0.5, 4.6, 2); f.row(e, 4, 1.5, 1.1, 2.1, sash); }
  f.row(south, 8, 1.5, 1.1, 2.1, { ...sash, skip: (i) => i === 3 || i === 4 }); f.row(north, 8, 1.5, 1.1, 2.1, sash);
  for (const x of [-6, -1.6, 2.2, 6.4]) { p.box(1.5, 2.3, 0.8, CHALK, x, T + 5.6, 0); p.box(1.65, 0.16, 0.95, SHEET, x, T + 6.8, 0); }
  // Porch: steps, two pairs of columns, a balcony with a parapet.
  const D = Z + 2.1, low = ground(0, D) - 0.5;
  f.window(0, Z, 0, 1, DOOR, 1.6, 2.6, { glass: OAK, door: true, panes: true, frame: WHITE, fw: 0.15 });
  p.block(-2.2, 2.2, low, DOOR, Z, D, STONE); p.steps(0, D, 0, 1, 2.6, DOOR, 0.31);
  for (const x of [-1.95, -1.45, 1.45, 1.95]) p.cyl(0.13, 0.16, T - 0.35 - DOOR, 10, WHITE, x, (T - 0.35 + DOOR) / 2, D - 0.25);
  p.block(-2.3, 2.3, T - 0.35, T + 0.05, Z, D + 0.1, WHITE);
  for (const [x0, x1, z0, z1] of [[-2.25, 2.25, D - 0.12, D], [-2.25, -2.13, Z, D], [2.13, 2.25, Z, D]]) p.block(x0, x1, T + 0.05, T + 0.95, z0, z1, CHALK);
}

/** The smaller one, as plain as it looks from the air: one floor, a steep roof with a few sashes, one chimney. */
function second(p, f, drop, ground) {
  const T = 4.6, body = rect(-5.25, 5.25, -6.55, 6.55), E = edges(body), y = foot(body, ground), DOOR = 0.6;
  f.walls(body, y, T, PALE); f.band(body, y, 0.6, 0.08, STONE); f.band(body, T - 0.28, T, 0.3, WHITE);
  broken({ p, f }, body, T, T + 3, T + 4.8, 1.35);
  E.forEach((e, i) => { const n = i % 2 ? 4 : 3; f.row(e, n, 1.45, 1.05, 1.9, { ...sash, skip: (k) => i === 2 && k === 1 }); dormers(f, e, i % 2 ? [0.25, 0.75] : [0.5], T + 0.5); });
  f.window(0, 6.55, 0, 1, DOOR, 1.2, 2.4, { glass: OAK, door: true, panes: true, frame: WHITE, fw: 0.15 }); p.steps(0, 6.55, 0, 1, 1.8, DOOR, 1);
  p.box(1.1, 2.2, 0.8, PALE, 1, T + 4.9, 0); p.box(1.25, 0.16, 0.95, SHEET, 1, T + 6.05, 0);
}
