// Oterdahlska huset, Östra Hamngatan 11, a merchant's house of 1793, raised and lengthened into Sahlgrenska's first hospital by 1823, a police station from 1893, the
// museum of medical history today: rough yellow plaster, windows framed in red brick with light stone at the corners, a brick arch round the door, red tiles.
// After docs/reference/antikhallarna-oterdahlska.md: the front from a photograph of 2023, the edge of the roof 9.2 m up from the city's base map, the ranges round the yard from the air photo of 2025.
// Guesses: Spannmålsgatan (here as the front, with a gate in the middle), the walls and windows to the yard, how high the ridges are.
// Local frame: z = 0 the front on Spannmålsgatan, -z the street; x to the east, x = 48.46 the front on Östra Hamngatan.
import { paint } from '../../core/landmark-kit.js';
import { at, edges } from './facade.js';
import { onto } from './corner-turrets.js';
import { archivolt } from './sveahuset.js';

const WALL = paint('#cfad79', 'ochre'), YARD = paint('#cbb48c', 'ochre'), FOOT = paint('#a39787', 'ochre'), LEDGE = paint('#b9ae9c', 0), BRICK = paint('#ab6544', 0), DARKER = paint('#97563a', 0), STONE = paint('#c2b7a2', 0), COVE = paint('#cdb184', 0);
const SASH = paint('#3b2a23', 0), OAK = paint('#a8743a', 'wood'), GATE = paint('#5d4230', 'wood'), TILE = paint('#99604a', 'tile'), SHEET = paint('#8e3630', 'copper'), FLUE = paint('#6b2c2a', 0), SLOT = paint('#2c1b1a', 0), WHITE = paint('#e8e6df', 0), FLAG = paint('#b3272c', 0), IRON = paint('#2b2d2e', 0);
const UP = [0, 1, 0], DOWN = [0, -1, 0];

const L = 48.46, D = 19.95, EAVES = 9.2, RIDGE = 12.4, PLINTH = 1.45, OVER = 0.42;
const RING = [[0, 0], [L, 0], [L, D], [37.8, D], [37.8, 11.7], [5.1, 11.7], [5.1, 19.86], [22.65, 19.86], [22.65, 25.5], [0, 25.5]];
const RIDGE_X = 43.1, RIDGE_Z = 6.2;

/** A window with a cross in it, the bar at two thirds of its height. Two windows with a gap between their holes: where holes meet, the glass is not set back. */
function sash(f, x, z, n, y, w, h, lit) {
  f.window(x, z, ...n, y, w, h * 0.64, { frame: SASH, fw: 0.05, out: 0.03, bars: [1, 0], depth: 0.2, lit }); f.window(x, z, ...n, y + h * 0.64 + 0.05, w, h * 0.36 - 0.05, { frame: SASH, fw: 0.05, out: 0.03, bars: [1, 0], depth: 0.2, lit });
  f.block(x, z, ...n, w, y + h * 0.61, y + h * 0.67 + 0.05, 0.05, SASH);
}

/** One window of the street fronts in its frame of brick: `low` ones have a bent head with a keystone. */
function framed(f, x, z, n, low) {
  const g = f.fine, S = onto(x, z, n), P = (u) => { const q = S(u, 0); return [q[0], q[2]]; }, w = 1.2, y = low ? 2.15 : 5.6, h = low ? 1.95 : 2.1, top = y + h, N = [n[0], 0, n[1]], d = 0.06;
  sash(f, x, z, n, y, w, h, 0.4);
  for (const s of [-1, 1]) {
    f.block(...P(s * (w / 2 + 0.17)), ...n, 0.26, y - 0.2, top, d, BRICK);
    for (let i = 0; i < 4; i++) g.block(...P(s * (w / 2 + 0.34)), ...n, 0.1, y + 0.1 + i * 0.5, y + 0.36 + i * 0.5, d, i % 2 ? DARKER : BRICK); // toothed into the plaster
    f.block(...P(s * (w / 2 + 0.2)), ...n, 0.42, top - (low ? 0.02 : 0), top + 0.34, d + 0.03, STONE);
  }
  if (low) { // bent head: five wedges, higher in the middle
    const c = w / 2 + 0.02, lift = (u) => 0.2 * (1 - (u / c) ** 2);
    for (let i = 0; i < 6; i++) { const a = -c + (2 * c * i) / 6, b = -c + (2 * c * (i + 1)) / 6, hex = i % 2 ? DARKER : BRICK; f.quad(hex, S(a, top, d), S(b, top, d), S(b, top + 0.34 + lift(b), d), S(a, top + 0.34 + lift(a), d), N); f.quad(hex, S(a, top + 0.34 + lift(a), 0), S(b, top + 0.34 + lift(b), 0), S(b, top + 0.34 + lift(b), d), S(a, top + 0.34 + lift(a), d), UP); f.quad(hex, S(a, top, 0), S(b, top, 0), S(b, top, d), S(a, top, d), DOWN); }
    f.quad(STONE, S(-0.13, top - 0.03, 0.12), S(0.13, top - 0.03, 0.12), S(0.2, top + 0.66, 0.12), S(-0.2, top + 0.66, 0.12), N); f.quad(STONE, S(-0.2, top + 0.66, 0), S(0.2, top + 0.66, 0), S(0.2, top + 0.66, 0.12), S(-0.2, top + 0.66, 0.12), UP);
    for (const s of [-1, 1]) f.quad(STONE, S(s * 0.13, top - 0.03, 0), S(s * 0.13, top - 0.03, 0.12), S(s * 0.2, top + 0.66, 0.12), S(s * 0.2, top + 0.66, 0), [n[1] * s, 0, -n[0] * s]);
  } else for (let i = 0; i < 5; i++) f.block(...P((i - 2) * 0.24), ...n, 0.24, top, top + 0.3, d, i % 2 ? DARKER : BRICK);
  f.block(x, z, ...n, w + 0.3, y - 0.2, y - 0.02, 0.17, STONE);
}

/** The door under its arch of brick, or the gate to the yard. */
function portal(f, x, z, n, gate) {
  const S = onto(x, z, n), P = (u) => { const q = S(u, 0); return [q[0], q[2]]; }, w = gate ? 2.3 : 1.4, head = gate ? 2.75 : 2.85, r = w / 2 + (gate ? 0.05 : 0.2), spring = head + 0.42;
  f.door(x, z, ...n, head, w, { frame: STONE, fw: 0.08, out: 0.03, glass: gate ? GATE : OAK, panes: !gate, fan: !gate, depth: 0.4 });
  // The half round light over the door, a dark hollow with a little iron in it.
  f.window(x, z, ...n, spring, r * 2, r, { frame: STONE, fw: 0.06, out: 0.03, bar: IRON, arch: true, bars: [gate ? 5 : 3, 0], thick: 0.02, depth: 0.3, lit: 0 });
  f.block(x, z, ...n, r * 2 + 0.7, head + 0.1, head + 0.2, 0.16, STONE); f.block(x, z, ...n, r * 2 + 0.9, head + 0.2, head + 0.34, 0.3, STONE);
  for (let i = 0; i < 9; i++) f.fine.block(...P(((i - 4) * (r * 2 + 0.6)) / 9), ...n, 0.09, head + 0.12, head + 0.2, 0.24, STONE);
  for (const s of [-1, 1]) { const u = s * (r + 0.3); f.block(...P(u), ...n, 0.44, 0.05, PLINTH, 0.12, STONE); f.block(...P(u), ...n, 0.42, PLINTH, spring - 0.3, 0.08, BRICK); f.block(...P(u + s * 0.05), ...n, 0.56, spring - 0.3, spring, 0.14, STONE); }
  archivolt(f, x, z, n, spring, r + 0.08, 0.42, 0.08, 15, BRICK, 0, 0.012);
  f.block(x, z, ...n, 0.36, spring + r - 0.02, spring + r + 0.74, 0.18, STONE);
  if (gate) return;
  const a = S(0, spring + r + 0.6, 0.1), b = S(0, spring + r + 1.7, 2.3), m = (t, v) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - v, a[2] + (b[2] - a[2]) * t]; // the pole with its red flag
  for (const s of [1, -1]) f.quad(FLAG, m(0.42, 0.04), m(0.97, 0.04), m(0.95, 1.5), m(0.45, 1.42), [n[1] * s, 0, -n[0] * s]);
  return [a, b];
}

function house(p, f, drop) {
  const all = edges(RING), [north, east, , court1, court2, court3, court4] = all;
  for (const e of all) { const hex = e === north || e === east ? WALL : YARD; f.quad(hex, [e.a[0], -drop, e.a[1]], [e.b[0], -drop, e.b[1]], [e.b[0], EAVES, e.b[1]], [e.a[0], EAVES, e.a[1]], [e.n[0], 0, e.n[1]]); }
  for (const [e, n, way] of [[north, 17, 8], [east, 7, 3]]) {
    const step = e.len / n;
    for (let i = 0; i < n; i++) {
      const [x, z] = at(e, step * (i + 0.5));
      framed(f, x, z, e.n, false);
      if (i !== way) framed(f, x, z, e.n, true); else { const pole = portal(f, x, z, e.n, e === north); if (pole) p.limb(...pole, 0.035, 0.03, WHITE, 6); }
      if (i !== way && i % 2 && p.ground(x + e.n[0], z + e.n[1]) < 0.3) f.fine.block(x, z, ...e.n, 0.5, 0.5, 0.9, 0.09, SLOT); // cellar openings, where the street is low enough
    }
    const half = e === north ? 1.7 : 1.45, mid = step * (way + 0.5);
    for (const [a, b] of [[-0.06, mid - half], [mid + half, e.len + 0.06]]) { f.block(...at(e, (a + b) / 2), ...e.n, b - a, -drop, PLINTH - 0.1, 0.06, FOOT); f.block(...at(e, (a + b) / 2), ...e.n, b - a, PLINTH - 0.1, PLINTH, 0.11, LEDGE); }
  }
  for (const [e, n] of [[court2, 11], [court1, 2], [court3, 2], [court4, 5]]) for (const [y, h] of [[1.9, 1.7], [5.5, 1.8]]) f.row(e, n, y, 1.1, h, { frame: WHITE, bar: SASH, fw: 0.08, out: 0.03, bars: [1, 1], lit: 0.3, margin: 0.8, skip: (i) => (e === court1 && i === 0) || (e === court4 && i === 4) }); // two stand behind the house in the yard
  // A smooth hollow moulding under the eaves of the streets, in three steps, and the red gutter.
  const q = (v, y) => [v[0], y, v[1]], run = (o) => [[0, -o], [L + o, -o], [L + o, D]];
  const steps = [[0, 8.42], [0.06, 8.42], [0.08, 8.62], [0.16, 8.8], [0.32, 8.98], [0.36, 9.08], [OVER, 9.08], [OVER, 9.3]];
  for (let k = 0; k + 1 < steps.length; k++) for (let i = 0; i < 2; i++) { const [o0, y0] = steps[k], [o1, y1] = steps[k + 1], a = run(o0), b = run(o1), n = i ? [1, 0] : [0, -1]; f.quad(k > 5 ? SHEET : COVE, q(a[i], y0), q(a[i + 1], y0), q(b[i + 1], y1), q(b[i], y1), [n[0], o1 > o0 ? -0.6 : 0, n[1]]); }
  for (let k = 1; k + 1 < steps.length; k++) f.tri(COVE, [0, steps[0][1], 0], [0, steps[k][1], -steps[k][0]], [0, steps[k + 1][1], -steps[k + 1][0]], [-1, 0, 0]); // its end
  f.tri(COVE, [0, 8.42, 0], [0, 9.3, -OVER], [0, 9.3, 0], [-1, 0, 0]);
  for (const [e, t] of [[east, 0.35], [east, D - 0.3], [north, 0.3], [north, (L * 10) / 17]]) f.drain(e, t, 0.1, 9, { hex: LEDGE, out: 0.12 });
  roof(p, f);
}

function roof(p, f) {
  const o = OVER, y = EAVES + 0.1, X = RIDGE_X, Z = RIDGE_Z, P = (a, h, c) => [a, h, c], T = (d, ...v) => f.quad(TILE, ...v, d), ci = 37.4, cz = 12.1, low = EAVES - 0.1;
  T([0, 2, -1], P(0, y, -o), P(L + o, y, -o), P(X, RIDGE, Z), P(0, RIDGE, Z)); T([1, 2, 0], P(L + o, y, -o), P(L + o, y, D), P(X, RIDGE, D), P(X, RIDGE, Z));
  T([0, 2, 1], P(0, RIDGE, Z), P(X, RIDGE, Z), P(ci, low, cz), P(0, low, cz)); T([-1, 2, 0], P(X, RIDGE, Z), P(X, RIDGE, D), P(ci, low, D), P(ci, low, cz));
  // The two back ranges lean on the neighbours and fall to the yard.
  T([1, 2, 0], P(0, 11.3, 8), P(0, 11.3, 25.5), P(5.5, low, 25.5), P(5.5, low, 8)); T([0, 2, -1], P(0, 11.3, 25.5), P(22.65, 11.3, 25.5), P(22.65, low, 19.45), P(0, low, 19.45));
  f.quad(YARD, P(0, EAVES, 0), P(0, EAVES, 8), P(0, y, 8), P(0, y, 0), [-1, 0, 0]); f.quad(YARD, P(0, EAVES, 8), P(0, EAVES, 25.5), P(0, 11.3, 25.5), P(0, 11.3, 8), [-1, 0, 0]); f.tri(YARD, P(0, y, -o), P(0, y, cz), P(0, RIDGE, Z), [-1, 0, 0]); f.quad(YARD, P(0, EAVES, 25.5), P(22.65, EAVES, 25.5), P(22.65, 11.3, 25.5), P(0, 11.3, 25.5), [0, 0, 1]);
  f.tri(YARD, P(22.65, low, 19.45), P(22.65, low, 25.5), P(22.65, 11.3, 25.5), [1, 0, 0]); f.quad(YARD, P(37.8, EAVES, D), P(L, EAVES, D), P(L, y, D), P(37.8, y, D), [0, 0, 1]); f.tri(YARD, P(ci, low, D), P(L + o, y, D), P(X, RIDGE, D), [0, 0, 1]);
  // Undersides and gutters over the yard.
  for (const [a, b, c, d, n] of [[5.1, 37.8, cz, 11.7, [0, 0, 1]], [ci, 37.8, cz, D, [-1, 0, 0]], [5.1, 5.5, cz, 19.86, [1, 0, 0]], [5.5, 22.65, 19.45, 19.86, [0, 0, -1]]]) f.quad(COVE, P(a, low - 0.02, c), P(b, low - 0.02, c), P(b, low - 0.02, d), P(a, low - 0.02, d), DOWN);
  p.limb([5.5, low, cz], [ci, low, cz], 0.07, 0.07, SHEET, 5); p.limb([ci, low, cz], [ci, low, D], 0.07, 0.07, SHEET, 5); p.limb([5.5, low, cz], [5.5, low, 19.45], 0.07, 0.07, SHEET, 5); p.limb([5.5, low, 19.45], [22.65, low, 19.45], 0.07, 0.07, SHEET, 5);
  p.limb([0, RIDGE + 0.02, Z], [X, RIDGE + 0.02, Z], 0.1, 0.1, TILE, 5); p.limb([X, RIDGE + 0.02, Z], [X, RIDGE + 0.02, D], 0.1, 0.1, TILE, 5); p.limb([L + o, y + 0.02, -o], [X, RIDGE + 0.02, Z], 0.1, 0.1, TILE, 5);
  // Chimneys clad in red sheet, two of them with slats for the air; the largest wears a hood.
  const stack = (x, z, w, d, top, slats, hood) => { f.chimney(x, z, 10.4, top, w, d, FLUE); if (slats) for (let i = 0; i < 4; i++) for (const [a, b, n, v] of [[x + w / 2, z, [1, 0], d], [x - w / 2, z, [-1, 0], d], [x, z - d / 2, [0, -1], w], [x, z + d / 2, [0, 1], w]]) f.fine.block(a, b, ...n, v - 0.3, top - 0.95 + i * 0.17, top - 0.88 + i * 0.17, 0.02, SLOT); if (hood) p.cyl(0.25, w * 0.95, 0.45, 4, FLUE, x, top + 0.22, z); };
  stack(43.4, 17.6, 1.2, 1.2, 14.1, true, true); stack(43.1, 12.3, 0.9, 0.9, 13.6, false, false); stack(43.1, 8.6, 1.1, 1.7, 13.5, true, false);
  for (const [x, z, h] of [[37.4, 8.4, 13.2], [31.6, 8.4, 13.3], [27.4, 8.2, 13], [19, 8.4, 13.2], [9.8, 8.4, 13.3], [2.6, 21.6, 11.9]]) f.chimney(x, z, 9.8, h, 0.8, 0.7, FLUE);
}

export default [{ name: 'Oterdahlska huset', at: [-40.8, -180.2], origin: [-61.7, -180.5], heading: 15.93, door: [49.2, 10], fine: true, build: house }];
