// The city's offices on Köpmansgatan by Gustaf Adolfs torg, Per-Axel Ekholm Arkitektkontor, 1976-78: a block of brown brick with broad pale joints round three courts, windows deep in the wall between brick posts,
// piers with drainpipes, bays of brown sheet high up, and a red-brown roof that slopes down to the streets with a terrace cut into it before nearly every bay.
// Outline, piers, bays, shafts and every height of the eaves are the city's base map's; the front and a court are read off two photographs in the city museum's book on modern houses (looked at only), the roof off the aerial photo of 2025.
// Guesses: the ground floors to the west, north and east, the glass behind the terraces, the run of the pipes on the roof. The arcades and the car park under the house are drawn as dark openings.
// Local frame: x along Köpmansgatan from west to east, z towards that street, y = 0 at SEA metres above the sea, the pavement before the entrance. See docs/reference/kopmansgatan-residenset.md.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { range } from './boards.js';
import { edges, rect } from './facade.js';
import { FELT, onWall, rod } from './on-wall.js';

const SEA = 4.7, Y = (s) => s - SEA, W = 123.4, D = 51;
const BRICK = paint('#ae9d8c', 'brick'), SILL = paint('#4a3329', 0), FRAME = paint('#2b2320', 0), RED = paint('#54302b', 0), PIPE = paint('#3b2a24', 0), DARK = paint('#1b1a19', 0), PANEL = paint('#262322', 0), IRON = paint('#2a2523', 0);
const SHEET = paint('#93796c', 'enamel'), CHEEK = paint('#6d5248', 0), RIM = paint('#5b443b', 0), TILE = paint('#a8a09a', 0), TOP = paint('#8b9196', 'roofing'), DUCT = paint('#b4b8b8', 0), WHITE = paint('#d5d6d2', 0), WOOD = paint('#4d443b', 'wood'), LEAF = ['#4f6236', '#5d7040', '#40532e'].map((c) => paint(c, 0)), LAMP = paint('#e8c98a', 'paneLit');

const EAVE = Y(17), FLAT = Y(19.6), IN = 3.2, BACK = 2.4, LIP = 0.25; // the slope from the eaves to the flat roof, IN metres deep; the terraces end BACK metres in
const ROWS = [[8.45, 10.05], [11.4, 13], [14.35, 15.9]].map((r) => r.map(Y)), DEEP = 0.38;
const slopeAt = (d) => EAVE + 0.1 + ((d - LIP) / (IN - LIP)) * (FLAT - EAVE - 0.1);

/** Piers of each side as [middle, width, 1 with a drainpipe], and bays of sheet as [from, to], both in metres from the west end or from Köpmansgatan. */
const SOUTH = { piers: [[3.6, 1.4, 1], [9.3, 0.95], [14.95, 1.3, 1], [28.6, 1.2, 1], [34.35, 0.9], [40.1, 1.2, 1], [55.5, 1.2, 1], [59, 0.95], [63.4, 0.95], [66.9, 1.2, 1], [72.7, 0.9], [82.4, 1.3, 1], [88.1, 0.9], [93.8, 1.2, 1], [99.5, 0.9], [105.2, 1.2, 1]], bays: [[19.4, 22.5], [46.3, 49.4], [112.6, 115.6]] };
const NORTH = { piers: [[4.2, 0.9], [17.35, 1.2, 1], [23, 0.9], [28.75, 1.2, 1], [34.45, 0.9], [40.15, 1.2, 1], [55.6, 1.2, 1], [66.9, 1.2, 1], [82.4, 1.2, 1], [88.1, 0.9], [93.9, 1.2, 1], [99.5, 0.9], [105.2, 1.2, 1]], bays: [[9.2, 12.3], [46.4, 49.5], [73.1, 76.3], [113.6, 116.9]] };
const WEST = { piers: [[6.1, 1.3, 1], [13, 0.9], [19.8, 1.3, 1], [25.4, 0.9], [31, 1.3, 1], [36.7, 0.9], [42.4, 1.2, 1]], bays: [] }, EAST = { piers: [[3.8, 1.4, 1], [8.3, 0.9], [12.9, 1.4, 1], [18, 0.9], [23.2, 1.6, 1], [28.2, 0.9], [33.2, 1.3, 1], [38.9, 1.1], [45.9, 1.1, 1]], bays: [] };
const COURTS = [
  { ring: [15, 41.4], piers: [[17.3, 0.9], [23, 1.2, 1], [28.7, 0.9], [34.4, 1.2, 1]] },
  { ring: [48.5, 73.9], piers: [[50, 0.7], [55.5, 1.2, 1], [59, 0.95], [63.5, 0.95], [66.9, 1.2, 1], [72.6, 0.9]] },
  { ring: [81.1, 108.8], piers: [[82.4, 0.9], [88.1, 1.2, 1], [93.8, 1], [99.5, 1.2, 1], [105.2, 0.9]] },
], ACROSS = [[19.7, 0.9], [25.4, 1.2, 1], [31.1, 0.9]], CZ = [14.65, 36.3];

/** What lies between the piers of a wall of `len` metres: [from, to], at least 1.5 m wide. */
function gaps(len, stops) {
  const out = []; let t = 0.6;
  for (const [a, b] of [...stops.map(([m, w]) => [m - w / 2, m + w / 2]), [len - 0.6, len]].sort((p, q) => p[0] - q[0])) { if (a - t > 1.5) out.push([t, a]); t = Math.max(t, b); }
  return out;
}

/** Tools for one wall. `floor(t)`: the ground before it. */
function wall(f, e, seed, ground) {
  const w = onWall(f, e, 0, seed), floor = (t) => { const [x, , z] = w.P(t, 0, 0.5); return ground(x, z); };
  /** A hole from a to b with glass deep inside, and `n` lights of it apart from each other by posts of brick. */
  const group = (a, b, y0, y1, n, { post = 0.34, frame = FRAME, lit = 0.35 } = {}) => {
    w.pane(a, b, y0, y1, { depth: DEEP, n, frame, reveal: BRICK, lit, blinds: 0.15, bar: 0.09 });
    for (let i = 1; i < n; i++) { const t = a + ((b - a) * i) / n; w.quad(BRICK, t - post / 2, t + post / 2, y0, y1, -0.1); for (const [s, dir] of [[-1, w.A.map((v) => -v)], [1, w.A]]) { const u = t + (s * post) / 2; f.quad(BRICK, w.P(u, y0, -DEEP), w.P(u, y0, -0.1), w.P(u, y1, -0.1), w.P(u, y1, -DEEP), dir); } }
  };
  /** The wall over an opening from a to b whose top is a flat arch, `rise` high, with its foot at y. */
  const arch = (a, b, y, rise, top, deep) => {
    const n = 6, h = (i) => y + rise * (1 - ((2 * i) / n - 1) ** 2), t = (i) => a + ((b - a) * i) / n;
    for (const i of range(n)) { f.quad(BRICK, w.P(t(i), h(i), 0), w.P(t(i + 1), h(i + 1), 0), w.P(t(i + 1), top, 0), w.P(t(i), top, 0), w.N); f.quad(BRICK, w.P(t(i), h(i), 0), w.P(t(i + 1), h(i + 1), 0), w.P(t(i + 1), h(i + 1), -deep), w.P(t(i), h(i), -deep), [0, -1, 0]); }
    for (const [u, dir] of [[a, w.A], [b, w.A.map((v) => -v)]]) f.quad(BRICK, w.P(u, floor(u) - 0.5, -deep), w.P(u, floor(u) - 0.5, 0), w.P(u, y, 0), w.P(u, y, -deep), dir);
  };
  return Object.assign(w, { group, arch, floor });
}

/** The three floors over the ground floor from a to b: four single lights below, two pairs on each of the others, some with a slot down to the floor behind a small rail. `k`: which bay. */
function floors(f, w, a, b, k, base, frame) {
  const m = Math.min(0.28, (b - a) * 0.06), l = a + m, r = b - m, n = Math.max(2, Math.round((r - l) / 1.05));
  let y = base;
  ROWS.forEach(([y0, y1], i) => {
    const slot = i === 1 && frame === FRAME && r - l > 3 ? 0.72 : 0, left = slot && k % 3 !== 1, s0 = left ? l : r - slot, y2 = y0 - 0.85; // the slot
    if (slot) {
      w.quad(BRICK, a, b, y, y2); w.quad(BRICK, a, s0, y2, y0); w.quad(BRICK, s0 + slot, b, y2, y0);
      w.pane(s0, s0 + slot, y2, y0 + 0.05, { depth: DEEP, frame, reveal: BRICK, lit: 0, blinds: 0, bar: 0.09 });
      for (const t of range(6)) w.quad(IRON, s0 + 0.03 + t * 0.13, s0 + 0.055 + t * 0.13, y2 + 0.05, y0 + 0.1, -0.05);
      w.quad(IRON, s0, s0 + slot, y0 + 0.08, y0 + 0.12, -0.045);
    } else w.quad(BRICK, a, b, y, y0);
    w.quad(BRICK, a, l, y0, y1); w.quad(BRICK, r, b, y0, y1);
    if (i && frame === FRAME) { const mid = (l + r) / 2; w.group(l, mid - 0.28, y0, y1, 2, { frame, post: 0.12 }); w.group(mid + 0.28, r, y0, y1, 2, { frame, post: 0.12 }); w.quad(BRICK, mid - 0.28, mid + 0.28, y0, y1); } else w.group(l, r, y0, y1, n, { frame });
    if (slot) { const [p, q] = left ? [s0 + slot, r] : [l, s0]; w.box(SILL, p, q, y0 - 0.06, y0, 0, 0.05); } else w.box(SILL, i ? l : a, i ? r : b, y0 - 0.06, y0, 0, 0.05);
    y = y1;
  });
  return y;
}

/** Foliage: `n` leaves strewn within `r` metres of `c`. */
function leaves(f, c, r, n, seed) {
  for (const i of range(n)) {
    const h = (k) => hash01(seed * 131 + i * 17 + k * 7.3) - 0.5, q = [h(1), h(2), h(3)].map((v, k) => c[k] + v * 2 * r * (k === 1 ? 1 : 0.7)), v = [h(4), h(5), h(6)], s = 0.11;
    f.tri(LEAF[i % 3], q, [q[0] + v[0] * s * 2, q[1] - s, q[2] + v[2] * s * 2], [q[0] + v[2] * s * 3 + 0.03, q[1] + v[1] * s, q[2] - v[0] * s * 3 + 0.03], [h(7), 0.5, h(8) + 0.4]);
  }
}

/** A front to the street: `spec` its piers and bays, `low(t)`: what its ground floor has at t. */
function street(p, f, e, seed, spec, low, ground, turn) {
  const w = wall(f, e, seed, ground), T = ([m, ...o]) => [turn ? e.len - m : m, ...o], piers = spec.piers.map(T), bays = spec.bays.map(([a, b]) => (turn ? [e.len - b, e.len - a] : [a, b]));
  const holes = gaps(e.len, [...piers, ...bays.map(([a, b]) => [(a + b) / 2, b - a])]);
  let t = 0;
  for (const [i, [a, b]] of holes.entries()) {
    const g = Math.min(w.floor(a), w.floor(b)), kind = low((a + b) / 2), first = ROWS[0][0] - 0.75;
    w.quad(BRICK, t, a, g - 1.5, EAVE); t = b;
    if (kind === 'balconies') { balconies(p, f, w, a, b, g); continue; }
    if (kind === 'small') {
      const y0 = Y(5.75), y1 = Y(7.1), l = a + 0.4, r = b - 0.4, cellar = [Y(3.45), Y(4.05)], deep = g + 0.3 < cellar[0];
      if (deep) { w.quad(BRICK, a, b, g - 1.5, cellar[0]); w.quad(BRICK, a, l, ...cellar); w.quad(BRICK, r, b, ...cellar); w.group(l, r, ...cellar, 3, { post: 0.7, lit: 0 }); }
      w.quad(BRICK, a, b, deep ? cellar[1] : g - 1.5, y0); w.quad(BRICK, a, l, y0, y1); w.quad(BRICK, r, b, y0, y1); w.group(l, r, y0, y1, Math.max(2, Math.round((r - l) / 1.05))); w.quad(BRICK, a, b, y1, first);
    } else {
      const top = Y(6.72); w.arch(a, b, top, 0.32, first, kind === 'open' ? 0.7 : 0.5);
      if (kind === 'open') w.quad(DARK, a, b, g - 0.5, top + 0.32, -0.7);
      else { w.quad(FRAME, a, b, g - 0.5, g + 0.35, -0.5); w.pane(a, b, g + (kind === 'door' ? 0.03 : 0.35), top + 0.34, { depth: 0.48, n: kind === 'door' ? 4 : 3, rails: kind === 'door' ? [g + 2.15] : [], frame: FRAME, lit: 0.7, blinds: 0, bar: 0.1 }); }
      if (kind === 'door') { w.box(FRAME, a - 0.6, b + 0.6, g + 2.32, g + 2.46, -0.3, 1.5); w.quad(DARK, a + 1.62, a + 1.66, g + 0.03, g + 2.15, -0.42); }
    }
    w.quad(BRICK, a, b, floors(f, w, a, b, i, first, FRAME), EAVE);
  }
  w.quad(BRICK, t, e.len, Math.min(w.floor(t), w.floor(e.len)) - 1.5, EAVE);
  for (const [m, width, pipe] of piers) pier(f, w, e, m, width, pipe, pipe ? EAVE : ROWS[0][0] - 0.1);
  for (const [a, b] of bays) oriel(f, w, a, b);
  // Lamps on the piers by the entrance, and beds of dark timber with climbers before the bays beside it.
  if (e.n[1] > 0.9) {
    for (const [m] of [[55.5], [59], [63.4], [66.9]].map(T)) { w.box(IRON, m - 0.12, m + 0.12, Y(7.05), Y(7.4), 0.18, 0.46); w.quad(LAMP, m - 0.08, m + 0.08, Y(7.08), Y(7.3), 0.465); }
    for (const [a, b, bed] of [[50, 54.8, 0.95], [67.7, 72.2, 0.6]].map(([a, b, bed]) => [e.len - b, e.len - a, bed])) {
      const g = w.floor((a + b) / 2); w.box(WOOD, a, b, g - 0.3, g + bed, 0.1, 1.05);
      for (let i = 0, u = a + 0.25; u < b - 0.1; u += 0.42, i++) leaves(f, w.P(u, g + bed + 0.1, 0.45 + 0.22 * (i % 2)), 0.26, 16, i + a);
      for (const [i, s] of [0.12, 0.38, 0.63, 0.9].entries()) { const u = a + (b - a) * s, high = ROWS[0][0] - 0.3 - 0.5 * (i % 2); rod(f, w.P(u, g + bed, 0.2), w.P(u + 0.1, high, 0.12), 0.02, WOOD); for (let y = g + bed + 0.2, k = 0; y < high; y += 0.3, k++) leaves(f, w.P(u + 0.07 * ((k % 3) - 1), y, 0.17), 0.17, 9, a + i * 40 + k); }
    }
    for (let i = 0, u = 68; u < 72.4; u += 0.36, i++) leaves(f, w.P(e.len - u, EAVE - 0.02 - 0.16 * (i % 4), 0.12), 0.24, 14, 300 + i); // green over the edge of the roof
  }
}

function pier(f, w, e, m, width, pipe, top) {
  const a = Math.max(0, m - width / 2), b = Math.min(e.len, m + width / 2); w.box(BRICK, a, b, w.floor(m) - 1.5, top, 0, 0.18);
  if (pipe) f.drain(e, b - 0.14, w.floor(b), EAVE - 0.05, { out: 0.19, hex: PIPE });
}

/** A bay of brown sheet and glass on the three upper floors. */
function oriel(f, w, a, b) {
  const y0 = Y(7.7), y1 = Y(17.2), out = 0.85; w.quad(BRICK, a, b, Math.min(w.floor(a), w.floor(b)) - 1.5, y0 + 0.1);
  w.box(RIM, a, b, y0, y1, 0, out);
  for (const [r0, r1] of ROWS) { w.pane(a + 0.12, b - 0.12, r0 - 0.35, r1 + 0.1, { d: out + 0.03, depth: 0.02, n: 4, frame: FRAME, blinds: 0.1, lit: 0.3 }); }
  for (const s of range(4)) w.quad(PIPE, a, b, [y0, ...ROWS.map((r) => r[1] + 0.12)][s], [y0, ...ROWS.map((r) => r[1] + 0.12)][s] + 0.1, out + 0.012);
}

/** Three balconies of dark iron above each other before tall dark windows. */
function balconies(p, f, w, a, b, g) {
  const l = a + 0.5, r = b - 0.5, sills = [Y(4.9), Y(7.75), Y(10.7), Y(13.6)]; let y = g - 1.5;
  for (const [i, s] of sills.entries()) {
    const y0 = Math.max(s, g + 0.1), y1 = s + 2.25; w.quad(BRICK, a, b, y, y0); w.quad(BRICK, a, l, y0, y1); w.quad(BRICK, r, b, y0, y1); w.pane(l, r, y0, y1, { depth: DEEP, n: 3, frame: FRAME, reveal: BRICK, lit: 0.4, blinds: 0.1, bar: 0.1 }); y = y1;
    if (!i) continue;
    w.box(IRON, l - 0.2, r + 0.2, s - 0.16, s - 0.02, 0, 1.15);
    const c = [[l - 0.2, 0.02], [l - 0.2, 1.12], [r + 0.2, 1.12], [r + 0.2, 0.02]];
    for (let k = 0; k < 3; k++) { const [q, z] = [c[k], c[k + 1]], n = Math.round(Math.hypot(z[0] - q[0], z[1] - q[1]) / 0.16); rod(f, w.P(q[0], s + 0.98, q[1]), w.P(z[0], s + 0.98, z[1]), 0.03, IRON); for (let j = 0; j <= n; j++) { const u = q[0] + ((z[0] - q[0]) * j) / n, d = q[1] + ((z[1] - q[1]) * j) / n; rod(f, w.P(u, s - 0.05, d), w.P(u, s + 0.98, d), 0.012, IRON); } }
  }
  w.quad(BRICK, a, b, y, EAVE);
}

/** A side of a court: the same brick with lights in red-brown frames, dark panels on the ground floor, and a dark top floor under the edge of the roof. */
function court(f, e, seed, piers, ground, from = -9) {
  const w = wall(f, e, seed, ground); let t = 0;
  const lift = (y) => Math.max(y, from);
  for (const [i, [a, b]] of gaps(e.len, piers).entries()) {
    const g = Math.min(w.floor(a), w.floor(b)), y0 = Math.max(Y(5.1), g + 0.45), y1 = Y(6.95), mid = (a + b) / 2, first = ROWS[0][0] - 0.75;
    w.quad(BRICK, t, a, lift(g - 1), EAVE); t = b;
    if (from < 0) {
      w.quad(BRICK, a, b, g - 1, first);
      for (const [l, r] of [[a + 0.05, mid - 0.25], [mid + 0.25, b - 0.05]]) {
        if (Math.max(w.floor(a), w.floor(b)) < Y(3.6)) w.quad(PANEL, l, r, Y(3.62), Y(4.35), 0.012); // the cellar's low windows
        w.quad(PANEL, l, r, y0, y1, 0.012); w.pane(l + 0.06, r - 0.06, Y(5.95), y1 - 0.06, { d: 0.05, depth: 0.015, n: 2, frame: PANEL, lit: 0.4, blinds: 0.15, bar: 0.1 });
      }
    }
    w.quad(BRICK, a, b, from < 0 ? floors(f, w, a, b, i, first, RED) : upper(w, a, b, from), EAVE);
  }
  w.quad(BRICK, t, e.len, lift(Math.min(w.floor(t), w.floor(e.len)) - 1), EAVE);
  if (from < 0) for (const [m, width, pipe] of piers) pier(f, w, e, m, width, pipe, EAVE);
  // The top floor.
  w.quad(PANEL, 0, e.len, EAVE, Y(17.75), 0.02); w.quad(PANEL, 0, e.len, Y(18.95), FLAT, 0.02);
  w.pane(0.3, e.len - 0.3, Y(17.75), Y(18.95), { d: 0.02, depth: 0.04, n: Math.round(e.len / 1.05), frame: PANEL, lit: 0.4, blinds: 0.15, bar: 0.24 });
  for (const s of [0, e.len - 0.3]) w.quad(PANEL, s, s + 0.3, Y(17.75), Y(18.95), 0.02);
  w.box(RIM, 0, e.len, FLAT - 0.12, FLAT + 0.12, 0, 0.35); f.quad(RIM, w.P(0, FLAT, 0), w.P(e.len, FLAT, 0), w.P(e.len, FLAT + 0.12, 0), w.P(0, FLAT + 0.12, 0), w.N.map((v) => -v));
}
/** The two upper rows over the low wing in the western court. */
function upper(w, a, b, from) {
  let y = from; for (const [y0, y1] of ROWS.slice(1)) { w.quad(BRICK, a, b, y, y0); w.quad(BRICK, a, a + 0.28, y0, y1); w.quad(BRICK, b - 0.28, b, y0, y1); w.group(a + 0.28, b - 0.28, y0, y1, 4, { frame: RED }); y = y1; } return y;
}

/** The slope along the street wall `e`, with a terrace before every bay in `at`. */
function slope(f, e, seed, at) {
  const w = onWall(f, e, 0, seed), L = e.len, up = [e.n[0], 1.2, e.n[1]], q = (t, d) => w.P(t, slopeAt(d), -d);
  w.box(RIM, 0, L, EAVE - 0.02, EAVE + 0.14, -LIP - 0.05, 0.08); f.quad(RIM, ...[[0, 0.02], [L, 0.02], [L, 0.14], [0, 0.14]].map(([t, y]) => w.P(t, EAVE + y, -LIP - 0.05)), w.N.map((v) => -v));
  const strip = (a, b) => { if (b - a > 0.02) f.quad(SHEET, q(Math.max(a, LIP), LIP), q(Math.min(b, L - LIP), LIP), q(Math.min(b, L - IN), IN), q(Math.max(a, IN), IN), up); };
  let t = 0;
  for (const [a, b] of at) {
    strip(t, a); t = b;
    f.quad(TILE, w.P(a, EAVE + 0.04, -LIP), w.P(b, EAVE + 0.04, -LIP), w.P(b, EAVE + 0.04, -BACK), w.P(a, EAVE + 0.04, -BACK), [0, 1, 0]);
    for (const [u, dir] of [[a, w.A], [b, w.A.map((v) => -v)]]) {
      f.quad(CHEEK, w.P(u, EAVE + 0.04, -LIP), w.P(u, EAVE + 0.04, -BACK), q(u, BACK), q(u, LIP), dir); f.tri(CHEEK, q(u, BACK), w.P(u, FLAT, -BACK), w.P(u, FLAT, -IN), dir.map((v) => -v));
    }
    w.pane(a, b, EAVE + 0.04, FLAT - 0.25, { d: -BACK, depth: 0.02, n: 4, frame: CHEEK, lit: 0.4, blinds: 0.2, bar: 0.1 }); w.quad(CHEEK, a, b, FLAT - 0.25, FLAT, -BACK);
    f.quad(SHEET, w.P(a, FLAT, -BACK), w.P(b, FLAT, -BACK), w.P(b, FLAT, -IN), w.P(a, FLAT, -IN), [0, 1, 0]);
  }
  strip(t, L);
}

function roof(p, f, sides) {
  sides.forEach(([e, spec, turn], i) => {
    const holes = gaps(e.len, spec.piers.filter(([, w]) => w > 0.8).map(([m, w]) => [turn ? e.len - m : m, w]));
    slope(f, e, 60 + i, holes.map(([a, b]) => { const c = (a + b) / 2, h = Math.min(1.95, (b - a) / 2 - 0.3); return [c - h, c + h]; }).filter(([a, b]) => a > IN + 0.1 && b < e.len - IN - 0.1));
  });
  const lid = (x0, x1, z0, z1, y = FLAT, hex = TOP) => f.quad(hex, [x0, y, -z0], [x1, y, -z0], [x1, y, -z1], [x0, y, -z1], [0, 1, 0]), [c0, c1] = CZ;
  lid(IN, W - IN, IN, c0); lid(IN, W - IN, c1, D - IN);
  const xs = [IN, ...COURTS.flatMap((c) => c.ring), W - IN]; for (let i = 0; i < xs.length; i += 2) lid(xs[i], xs[i + 1], c0, c1);
  for (const { ring: [x0, x1] } of COURTS) for (const r of [[x0 - 1.2, x1 + 1.2, c0 - 1.2, c0], [x0 - 1.2, x1 + 1.2, c1, c1 + 1.2], [x0 - 1.2, x0, c0, c1], [x1, x1 + 1.2, c0, c1]]) lid(...r, FLAT + 0.05, SHEET);
  // The machines: white boxes, an open frame, pipes and grey casings along them.
  const box = (x, z, w, h, d, hex) => p.box(w, h, d, hex, x, FLAT + h / 2, -z);
  box(18.3, 5.4, 4, 2, 2.6, WHITE); box(53, 6.8, 9.5, 2.2, 3.4, WHITE); box(82, 38, 8, 2.2, 3, WHITE); box(6.8, 34, 6, 2, 3.4, WHITE);
  for (const x of [58.6, 61.6, 64.6, 67.6]) for (const z of [5.2, 8.4]) p.box(0.14, 2.2, 0.14, FRAME, x, FLAT + 1.1, -z); for (const z of [5.2, 8.4]) p.box(9.1, 0.14, 0.14, FRAME, 63.1, FLAT + 2.2, -z); box(61, 6.8, 2.2, 1.3, 2, DUCT); box(65.6, 6.8, 2.2, 1.3, 2, DUCT);
  const pipe = (...c) => { for (let i = 1; i < c.length; i++) p.limb([c[i - 1][0], FLAT + 0.55, -c[i - 1][1]], [c[i][0], FLAT + 0.55, -c[i][1]], 0.32, 0.32, DUCT, 8); };
  pipe([70, 9.5], [115, 9.5], [115, 13]); pipe([70, 11.3], [112, 11.3]); pipe([9.5, 15], [9.5, 31]); pipe([11.3, 10], [11.3, 28]); pipe([106, 43], [115, 43], [115, 38]); pipe([20, 42], [44, 42], [44, 38]);
  for (const [x, z] of [[78, 10.4], [109, 10.4], [116, 11], [10.4, 12], [10.4, 22], [45, 33], [45, 13], [113, 41], [77.5, 13.5], [77.5, 34]]) box(x, z, 2.2, 1.3, 1.6, DUCT);
}

function build(p, f, drop, ground) {
  const E = edges(rect(0, W, -D, 0)), side = (x, z) => E.find((e) => e.n[0] * x + e.n[1] * z > 0.9), S = side(0, 1), N = side(0, -1), WE = side(-1, 0), EA = side(1, 0);
  // t runs from the wall's own start: turned where that is not the west end or Köpmansgatan.
  const turned = (e, axis) => (axis ? e.a[1] < e.b[1] : e.a[0] > e.b[0]), sides = [[S, SOUTH, turned(S, 0)], [N, NORTH, turned(N, 0)], [WE, WEST, turned(WE, 1)], [EA, EAST, turned(EA, 1)]];
  const low = [
    (x) => (x > 59 && x < 63.4 ? 'door' : x < 73 ? 'arch' : x < 81 ? 'balconies' : 'small'),
    (x) => (x < 73 ? 'open' : 'small'), () => 'small', (z) => (z < 14 ? 'open' : 'small'),
  ];
  sides.forEach(([e, spec, turn], i) => street(p, f, e, 31 + i, spec, (t) => low[i](turn ? e.len - t : t), ground, turn));
  roof(p, f, sides);
  for (const [i, { ring: [x0, x1], piers }] of COURTS.entries()) for (const [k, o] of edges(rect(x0, x1, -CZ[1], -CZ[0])).entries()) {
    const e = { ...o, a: o.b, b: o.a, n: o.n.map((v) => -v) }, across = Math.abs(e.n[0]) > 0.5; // it looks into the court
    const at = across ? ACROSS.map(([z, ...r]) => [Math.abs(-z - e.a[1]), ...r]) : piers.map(([x, ...r]) => [Math.abs(x - e.a[0]), ...r]);
    court(f, e, 70 + i * 4 + k, at, ground, i === 0 && across && e.n[0] > 0 ? Y(10.75) : undefined);
  }
  for (const z of [-CZ[0] - 0.11, -CZ[1] + 0.11]) p.box(0.5, Y(10.75) + 3, 0.22, BRICK, 20.75, (Y(10.75) - 3) / 2, z); // where the wing below meets the windows of the court
  // The low wing in the western court, and the shafts of brick in the middle one.
  const wing = { a: [20.6, -CZ[0]], b: [20.6, -CZ[1]], n: [1, 0], len: CZ[1] - CZ[0] }, w = wall(f, wing, 90, ground), g = Math.min(w.floor(0), w.floor(wing.len));
  w.grid(BRICK, g - 1, Y(10.75), w.cols(4, 4), [[Y(5.75), Y(6.95)], ROWS[0]], (a, b, y0, y1) => w.group(a, b, y0, y1, 4, { frame: RED }));
  f.quad(TOP, [15, Y(10.7), -CZ[0]], [20.6, Y(10.7), -CZ[0]], [20.6, Y(10.7), -CZ[1]], [15, Y(10.7), -CZ[1]], [0, 1, 0]); w.box(RIM, 0, wing.len, Y(10.6), Y(10.85), -0.3, 0.1);
  for (const [x, z] of [[49.25, 31.15], [49.25, 19.7], [73.3, 31.1], [73.3, 19.7]]) { const r = rect(x - 0.7, x + 0.7, -z - 0.85, -z + 0.85); f.walls(r, ground(x, -z) - 1, Y(21.2), BRICK); f.band(r, Y(21), Y(21.2), 0.08, RIM); f.quad(FELT, ...r.map(([a, b]) => [a, Y(21.2), b]), [0, 1, 0]); }
}

// Walls all round, but not in the courts: one may stand there, and so may the trees.
const SOLID = [rect(0, W, -CZ[0], 0), rect(0, W, -D, -CZ[1])], BETWEEN = [0, ...COURTS.flatMap((c) => c.ring), W];
for (let i = 0; i < BETWEEN.length; i += 2) SOLID.push(rect(BETWEEN[i], BETWEEN[i + 1], -CZ[1], -CZ[0]));

export default [{ name: 'Köpmansgatan 16–26', at: [-122, 6], origin: [-175.3, 24.4], heading: 16.42, sea: SEA, door: [61.2, 0.6], gates: false, solids: SOLID, trees: [[33.5, -24, 0.7], [27, -31, 0.45], [104, -31, 0.5]], build }];
