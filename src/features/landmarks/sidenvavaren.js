// Sidenvävaren, the corner of Kungsgatan and Ekelundsgatan (Nils Einar Eriksson, 1956, built for a men's outfitter): upright strips of pale stone, wide windows and under each a field of violet glass mosaic,
// a floor set back behind a terrace. South of it the white plaster house towards Kaserntorget, one outline with it in the map. The fronts are read off the photograph in the city museum's
// "Moderna Göteborg: Centrum" (p. 206), the cornices off the city's base map. Guesses: the front towards Kungsgatan is as the one beside it, the sides towards the yard, the white house's south front.
// Local frame: x east, z south, from the corner that stands out towards the square. Heights are metres above the sea; Y() takes them to the model's own. See docs/reference/otterhallan.md.
import { paint } from '../../core/landmark-kit.js';
import { along, field, ledge, range, shopGlass } from './boards.js';
import { lid } from './facade.js';
import { counter } from './haga-dragonen.js';
import { ribbons } from './ribbons.js';

const STONE = paint('#c2b8a4', 'step'), MOSAIC = paint('#3e333c', 0), SPECK = paint('#4a3d49', 0), STEEL = paint('#8c9391', 0), FRAME = paint('#5d6362', 0), SHOP = paint('#3a464c', 'paneLit'), COPPER = paint('#5d8474', 'copper');
const PALE = paint('#cfc8b8', 'ochre'), WHITE = paint('#d6d5d0', 'ochre'), SASH = paint('#53585a', 0), SHEET = paint('#5e6664', 'roofing'), ROOF = paint('#cfd3d1', 'roofing'), RAIL = paint('#3f4443', 0), DARK = paint('#3b4144', 0), VENT = paint('#3c4140', 0);

const O = [-321.2, 410.3], SEA = 6.6, Y = (s) => s - SEA, TOP = Y(24);
const L = (...q) => q.map(([x, z]) => [x - O[0], z - O[1]]);
const [NE, NW, W1, W2, P, SW, SE, E0, E1, E2, E3] = L([-312, 398.9], [-319.5, 400.8], [-318.7, 409.6], [-321.2, 410.3], [-316.8, 424.7], [-308.5, 451.8], [-292.8, 447.3], [-298.5, 429.3], [-301.7, 430.3], [-304, 423.1], [-305.4, 423.3]);
const wall = (a, b) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), e = { a, b, len, n: [-(b[1] - a[1]) / len, (b[0] - a[0]) / len] }; return { e, len, P: along(e) }; }; // the house on the left hand on the way from a to b
const off = ([x, z], [a, b], d) => [x + a * d, z + b * d];

function build(p, f, drop) {
  const foot = -drop, flat = (hex, ring, y) => lid(f, ring, ring.reduce((q, [x, z]) => [q[0] + x / ring.length, q[1] + z / ring.length], [0, 0]), y, hex);
  const glass = (w, from, to, y0, y1, bay) => { // shop windows between thin posts, from the pavement up
    const n = Math.max(1, Math.round((to - from) / bay)), b = (to - from) / n;
    range(n).forEach((i) => shopGlass(f, w.P, SHOP, from + b * i, from + b * (i + 1), Math.max(y0, foot), y1, 0.05)); ledge(f, w.P, FRAME, from, to, foot, y0, 0.07);
    range(n + 1).forEach((i) => ledge(f, w.P, FRAME, from + b * i - 0.05, from + b * i + 0.05, y0, y1, 0.09)); ledge(f, w.P, FRAME, from, to, y1, y1 + 0.1, 0.09);
  };
  const cap = (hex, w, y, d = 0.14) => { ledge(f, w.P, hex, -d, w.len + d, y - 0.22, y + 0.06, d); f.back(...[0, 1].map((i) => (w.e.a[i] + w.e.b[i]) / 2 - w.e.n[i] * 0.2), ...w.e.n, w.len, y - 0.4, y + 0.06, hex); };
  const rail = (w, y) => { for (let t = 0; t <= w.len + 0.01; t += w.len / Math.round(w.len / 1.6)) ledge(f, w.P, RAIL, t - 0.02, t + 0.02, y, y + 0.95, -0.12, -0.16); for (const h of [0.45, 0.93]) ledge(f, w.P, RAIL, 0, w.len, y + h, y + h + 0.04, -0.12, -0.16); };

  // The corner house: one field of mosaic and one window in every bay, stone between.
  const SILLS = [5.3, 8.55, 11.8, 15.05], H = 1.7;
  const mosaic = (a, b, bays, seed) => {
    const w = wall(a, b), s = 0.42, step = (w.len - 2 * s) / bays;
    ribbons(f, w.P, w.len, foot, TOP, STONE, SILLS.map((y) => ({ y, h: H, from: s, to: w.len - s, step, post: 0.26, proud: 0.03, pair: 1, lit: 0.45 })), seed);
    for (const y of SILLS) range(bays).forEach((i) => {
      const t0 = s + step * i + 0.13, t1 = t0 + step - 0.26;
      field(f, w.P, (i + seed) % 3 ? MOSAIC : SPECK, t0, t1, y - 1.3, y - 0.06, 0.02); ledge(f, w.P, STEEL, t0, t1, y - 0.07, y, 0.06); ledge(f, w.P, STEEL, t0 + (t1 - t0) * 0.62, t0 + (t1 - t0) * 0.62 + 0.05, y, y + H, -0.12, -0.2);
    });
    for (const t of [0, w.len - 0.26]) field(f, w.P, STONE, t, t + 0.26, 3.4, TOP - 0.3, 0.03);
    glass(w, 0.25, w.len - 0.25, 0.45, 2.75, 2.05); cap(COPPER, w, TOP);
    return w;
  };
  const north = mosaic(NE, NW, 3, 3), left = mosaic(NW, W1, 4, 4), right = mosaic(W2, P, 7, 5), jog = wall(W1, W2);
  field(f, jog.P, STONE, 0, jog.len, foot, TOP); cap(COPPER, jog, TOP);
  for (const w of [left, right, north]) rail(w, TOP + 0.06);
  range(7).forEach((i) => { const t = 0.55 + ((right.len - 1.1) / 7) * i, u = t + (right.len - 1.1) / 7 - 0.1, a = right.P(t, TOP - 0.62, 0.08), b = right.P(u, TOP - 0.62, 0.08), c = right.P(u, TOP - 1, 0.95), d = right.P(t, TOP - 1, 0.95); if (i < 6) f.quad(PALE, a, b, c, d, [right.e.n[0], 1.5, right.e.n[1]]), f.quad(PALE, a, b, c, d, [-right.e.n[0], -1.5, -right.e.n[1]]); }); // the awnings of the top floor
  // The floor behind the terrace, and the box of green copper on it.
  const attic = (pts, y, h, hex, windows, seed) => pts.slice(1).forEach((b, i) => { const w = wall(pts[i], b); if (w.len > 0.3) { ribbons(f, w.P, w.len, y, y + h, hex, w.len > 2.5 && windows ? [{ y: y + 1, h: 1, from: 0.5, to: w.len - 0.5, step: 1.95, post: 0.75, pair: 1 }] : [], seed + i); cap(hex === PALE ? COPPER : SHEET, w, y + h, 0.2); } });
  const n = right.e.n, i0 = off(off(W2, n, -1.7), right.P.u.filter((_, i) => i !== 1), 0.6), i1 = off(P, n, -1.7), a0 = [L([-317.6, 402])[0], L([-316.9, 410.1])[0]], a1 = L([-311.5, 400.4])[0], e1 = [-305.4 - O[0], 423.3 - O[1]];
  attic([a1, a0[0], a0[1], i0, i1], TOP - 0.1, 2.6, PALE, true, 11);
  flat(ROOF, [NE, NW, W1, W2, P, E3], TOP - 0.06); flat(SHEET, [a1, a0[0], a0[1], i1, e1], TOP + 2.5); f.tri(SHEET, ...[a0[1], i0, i1].map(([x, z]) => [x, TOP + 2.5, z]), [0, 1, 0]);
  { const back = wall(e1, a1); field(f, back.P, PALE, 0, back.len, TOP - 0.1, TOP + 2.5); const s = wall(i1, e1); field(f, s.P, PALE, 0, s.len, TOP - 0.1, TOP + 2.5); }
  { const [q] = L([-314.6, 403.6]); p.box(4, 1.7, 3.6, COPPER, q[0], TOP + 3.3, q[1], -0.27); }
  for (const [x, z] of L([-312.5, 413.5], [-311, 419])) p.box(1.6, 1, 1.6, VENT, x, TOP + 3, z, -0.3);

  // The white house: plain plaster, windows in dark frames set far apart, a dark glazed floor behind the cornice.
  const LOW = TOP - 0.45, rows = [4.5, 7.65, 10.8, 13.95].map((y) => ({ y, h: 1.75, step: 2.55, post: 1.05, from: 0.35, pair: 1, deep: 0.16 }));
  const white = (a, b, seed, shop) => {
    const w = wall(a, b), k = Math.max(1, Math.round((w.len - 0.7) / 2.55)), step = (w.len - 0.7) / k;
    ribbons(f, w.P, w.len, foot, LOW, WHITE, rows.map((r) => ({ ...r, to: w.len - 0.35, step })), seed);
    for (const { y, h } of rows) range(k).forEach((i) => { const t = 0.35 + step * (i + 0.5), u = step / 2 - 0.53; ledge(f, w.P, SASH, t - 0.03, t + 0.03, y, y + h, -0.08, -0.16); for (const [v0, v1] of [[y, y + 0.06], [y + h - 0.06, y + h], [y + h * 0.7, y + h * 0.7 + 0.05]]) ledge(f, w.P, SASH, t - u, t + u, v0, v1, -0.08, -0.16); for (const s of [-1, 1]) ledge(f, w.P, SASH, t + s * u - 0.03, t + s * u + 0.03, y, y + h, -0.08, -0.16); ledge(f, w.P, SHEET, t - u - 0.05, t + u + 0.05, y - 0.05, y, 0.07); });
    if (shop) { glass(w, 0.6, w.len - 0.6, 0.5, 2.9, 2.55); ledge(f, w.P, DARK, 0.6, w.len - 0.6, 3, 3.65, 0.1); }
    cap(SHEET, w, LOW); return w;
  };
  const front = white(P, SW, 21, true), south = white(SW, SE, 22, true); white(SE, E0, 23); white(E0, E1, 24); white(E1, E2, 25);
  for (const [a, b] of [[E2, E3], [E3, NE]]) { const w = wall(a, b); ribbons(f, w.P, w.len, foot, TOP, PALE, w.len > 3 ? SILLS.map((y) => ({ y, h: 1.4, step: 2.4, post: 1, from: 0.8, to: w.len - 0.8 })) : [], 26); cap(SHEET, w, TOP, 0.08); }
  flat(ROOF, [P, SW, SE, E0, E1, E2, E3], LOW - 0.06);
  field(f, wall(P, E3).P, PALE, 0, wall(P, E3).len, LOW - 0.1, TOP);
  const [g0, g1, g2, g3] = [off(P, front.e.n, -1.9), off(off(SW, front.e.n, -1.9), south.e.n, -1.9), off(off(SE, south.e.n, -1.9), [0.95, -0.3], -1), off(E0, [0.95, -0.3], -1)], glazed = [[g0, g1], [g1, g2], [g2, g3], [g3, g0]];
  glazed.forEach(([a, b], i) => { const w = wall(a, b); ribbons(f, w.P, w.len, LOW - 0.1, LOW + 2.7, i > 1 ? PALE : DARK, i > 1 ? [] : [{ y: LOW + 0.55, h: 1.7, step: 1.5, post: 0.1, from: 0.2, to: w.len - 0.2, hex: DARK, lit: 0.5 }], 31 + i); cap(DARK, w, LOW + 2.7, 0.25); });
  flat(ROOF, [g0, g1, g2, g3], LOW + 2.66);
}

const RIGHT = wall(W2, P).e, FRONT = wall(P, SW).e, SOUTH = wall(SW, SE).e;
export default [{ name: 'Sidenvävaren', at: [-308, 440], origin: O, heading: 0, sea: SEA - 0.15, gates: false, build,
  shops: [counter(RIGHT, [], 3.4, 2.85, 3.95, true), counter(RIGHT, [], 10.6, 2.85, 3.95, true), counter(FRONT, [], 6.5, 3, 3.7, true), counter(FRONT, [], 15.5, 3, 3.7, true), counter(SOUTH, [], 8, 3, 3.7, true)] }];
