// Trädriket (2015), three wooden houses in the middle of Kvillebäcken: boards in many reds towards the streets, plaster towards the yard,
// oak round the doors, box windows, stairs behind glass, sedum on the pitched roofs. After photos on the pages of its architects and of its
// engineers, and the city's aerial photo of 2025. Which window sits on which floor is a guess, and so are the yard sides.
// Local frame of each house: x along the street front, z out over the street, the front wall at z = 0.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { UNLIT, edges, rect } from './facade.js';
import { onWall } from './on-wall.js';
import { SEDUM, hills } from './roof-garden.js';

const flat = (hex) => paint(hex, 0), UP = [0, 1, 0];
const REDS = ['#a45245', '#ae5a49', '#b86852', '#97493f', '#a9564b', '#8c443d'].map(flat), TRIM = flat('#8c443b');
const PLASTER = paint('#cbc4b5', 'ochre'), YARD = paint('#dcd8cd', 'ochre'), WHITE = paint('#e6e6e1', 'ochre'), PLINTH = paint('#a9a499', 'step'), OAK = flat('#b0702f'), RAIL = flat('#e9eae7'), SLAB = flat('#d3d2cc'), GUTTER = flat('#5d6163');
const SHEET = paint('#e2e5e4', 'copper'), LATH = flat('#c9b68c'), FRAME = flat('#6d706f');
const G = 3.7, H = 2.8;                       // ground floor, the others
const PITCH = 0.52;

/** Railing of upright bars along a wall, `d` in front of it, with its two ends. */
function railing(f, w, t0, t1, y, d, hex = RAIL, ends = true) {
  const fine = f.fine ?? f, top = y + 1.08;
  const run = (P, N, len) => {
    for (const [a, b] of [[y + 0.06, y + 0.1], [top - 0.05, top]]) f.quad(hex, P(0, a), P(len, a), P(len, b), P(0, b), N);
    for (let s = 0.05; s < len; s += 0.115) fine.quad(hex, P(s, y + 0.1), P(s + 0.022, y + 0.1), P(s + 0.022, top - 0.05), P(s, top - 0.05), N);
  };
  const back = w.N.map((v) => -v), side = [w.P(1, 0, 0)[0] - w.P(0, 0, 0)[0], 0, w.P(1, 0, 0)[2] - w.P(0, 0, 0)[2]], other = side.map((v) => -v);
  for (const N of [w.N, back]) run((s, h) => w.P(t0 + s, h, d), N, t1 - t0);
  if (ends) for (const t of [t0, t1]) for (const N of [side, other]) run((s, h) => w.P(t, h, s), N, d);
}
function balcony(f, w, t0, t1, y, d = 1.25, hex = RAIL) { w.box(SLAB, t0, t1, y - 0.2, y, 0, d); railing(f, w, t0, t1, y, d - 0.04, hex); }

/** Boards on a wall from y0 up to `top(t)`: strips 1.2 m wide, cut at heights of their own, each piece another red. */
function boards(f, w, y0, top, seed, n = Math.max(1, Math.round(w.len / 1.2))) {
  const s = w.len / n;
  for (let i = 0; i < n; i++) {
    const a = s * i, b = a + s, ya = top(a), yb = top(b);
    let y = y0, k = 0;
    while (y < Math.min(ya, yb) - 0.01) {
      const h = hash01(seed * 131 + i * 17.3 + k * 7.9), next = Math.min(ya, yb), end = y + 1.4 + 2.8 * hash01(seed + i * 3.1 + k++ * 5.7), up = end > next - 0.7 ? next : end;
      const red = REDS[Math.floor(h * REDS.length)];
      w.quad(red, a, b, y, up);
      if (up === next && ya !== yb) f.quad(red, w.P(a, up, 0), w.P(b, up, 0), w.P(b, yb, 0), w.P(a, ya, 0), w.N);
      y = up;
    }
  }
}
/** A window set in the boards, framed in red or, elsewhere, in another colour. */
function light(w, t0, t1, y0, y1, hex = TRIM, n = 1) { w.box(hex, t0 - 0.09, t1 + 0.09, y0 - 0.09, y1 + 0.09, 0, 0.05); w.pane(t0, t1, y0, y1, { depth: 0.02, d: 0.08, n, frame: hex, bar: 0.07, lit: 0.42 }); }
/** Box window: hangs out of the wall, glass to the front and in its sides. */
function bay(f, w, t0, t1, y) {
  const o = 0.62, y0 = y + 0.42, y1 = y + 2.5;
  w.box(TRIM, t0, t1, y0 - 0.3, y1 + 0.22, 0, o);
  w.pane(t0 + 0.12, t1 - 0.12, y0, y1, { depth: 0.02, d: o + 0.03, widths: [2, 1], frame: TRIM, bar: 0.09, lit: 0.5 });
  const along = [w.P(1, 0, 0)[0] - w.P(0, 0, 0)[0], 0, w.P(1, 0, 0)[2] - w.P(0, 0, 0)[2]];
  for (const [t, s] of [[t0 - 0.01, -1], [t1 + 0.01, 1]]) f.quad(UNLIT, w.P(t, y0, 0.08), w.P(t, y0, o - 0.09), w.P(t, y1, o - 0.09), w.P(t, y1, 0.08), along.map((v) => v * s));
}

/** Street front: parts of about 18 m, each round a stair behind glass; box windows and balconies change places floor by floor. */
function street(f, w, floors, y0, seed, deck) {
  const n = Math.max(1, Math.round(w.len / 18.3)), s = w.len / n, narrow = s < 15, half = narrow ? 4.7 : 7.2;
  for (let m = 0; m < n; m++) {
    const c = s * (m + 0.5), top = y0 + floors * H;
    w.box(TRIM, c - 1.35, c + 1.35, y0, top - 0.5, 0, 0.06);
    for (let k = 0; k < floors; k++) w.pane(c - 1.25, c + 1.25, y0 + k * H + 0.08, y0 + (k + 1) * H - (k === floors - 1 ? 0.6 : 0), { depth: 0.02, d: 0.1, n: 2, rails: [y0 + k * H + 1.45], frame: TRIM, bar: 0.07, lit: 0.75, blinds: 0 });
    for (const side of [-1, 1]) for (let k = 0; k < floors; k++) {
      const y = y0 + k * H, swap = (k + (side > 0) + m) % 2 === 0, at = (d, wide) => (side < 0 ? [c - d - wide, c - d] : [c + d, c + d + wide]);
      const [b0, b1] = at(swap ? half - 2.7 : half - 1.3, 2.5), [p0] = at(swap ? half + 0.13 : half - 3.4, 1.5);
      if (k === 0 && deck) { light(w, b0 + 0.3, b0 + 2.2, y + 0.12, y + 2.3, RAIL, 2); } else if (swap) bay(f, w, b0, b1, y);
      else { light(w, b0 + 0.35, b0 + 2.15, y + 0.1, y + 2.3, RAIL, 2); balcony(f, w, b0, b1, y + 0.02); }
      for (const q of [0, 0.95]) light(w, p0 + q, p0 + q + 0.55, y + 0.55, y + 2.3);
    }
  }
}
/** Ground floor in plaster: an oak entrance under each stair, oak windows between. */
function ground(w, first, parts) {
  const s = w.len / parts;
  w.quad(PLASTER, 0, w.len, 0.75, G); w.box(PLINTH, 0, w.len, first, 0.75, 0, 0.05);
  for (let m = 0; m < parts; m++) {
    const c = s * (m + 0.5);
    w.box(PLINTH, c - 1.75, c + 1.75, 0, 2.95, 0, 0.09);
    w.pane(c - 1.5, c + 1.5, 0.05, 2.75, { depth: 0.02, d: 0.13, widths: [1, 1, 0.85], rails: [2.2], frame: OAK, bar: 0.1, lit: 1, blinds: 0 });
    for (const d of s > 15 ? [3.3, 5.6, 7.6] : [3.3, 5.2]) for (const t of [c - d, c + d]) light(w, t - 0.7, t + 0.7, 0.95, 2.75, OAK, 2);
  }
}

/** Sedum on a slope: P(u, v) gives the point for 0..1 along and up it. */
function slope(f, P, len, rise, seed) {
  const n = Math.round(len / 1.3), m = Math.max(2, Math.round(rise / 1.3)), at = (i, k) => P(i / n, k / m);
  for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) {
    const x = (i * len) / n, z = (k * rise) / m, v = 0.55 * hills(x, z, 7, seed) + 0.25 * hills(x, z, 2.4, seed + 9) + 0.2 * hash01(seed + i * 5.3 + k * 11.9);
    f.quad(SEDUM[Math.min(15, Math.floor(v * 16))], at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1), UP);
  }
}
/** Ridged roof over x0..x1, z0..z1 with its edges; `hex` for sheet, otherwise sedum. */
function ridged(f, [x0, x1, z0, z1], y, seed, hex = null) {
  const o = 0.35, c = (z0 + z1) / 2, up = ((z1 - z0) / 2) * PITCH, low = y - o * PITCH + 0.16, top = y + up + 0.16, X0 = x0 - 0.2, X1 = x1 + 0.2;
  for (const [z, s] of [[z1 + o, 1], [z0 - o, -1]]) {
    const P = (u, v) => [X0 + (X1 - X0) * u, low + (top - low) * v, z + (c - z) * v];
    if (hex) f.quad(hex, P(0, 0), P(1, 0), P(1, 1), P(0, 1), UP); else slope(f, P, X1 - X0, Math.hypot(top - low, z - c), seed + s);
    const D = (u, v, d) => { const q = P(u, v); return [q[0], q[1] - d, q[2]]; };
    f.quad(GUTTER, D(0, 0, 0.24), D(1, 0, 0.24), P(1, 0), P(0, 0), [0, 0, s]);
    f.quad(SLAB, D(0, 0, 0.24), D(1, 0, 0.24), D(1, o / (z1 - z0) * 2, 0.24), D(0, o / (z1 - z0) * 2, 0.24), [0, -1, 0]);
    for (const [u, n] of [[0, -1], [1, 1]]) f.quad(GUTTER, D(u, 0, 0.24), D(u, 1, 0.24), P(u, 1), P(u, 0), [n, 0, 0]);
  }
}

/** One red house over x0..x1, `floors` in all; `deck` = a terrace all along the first floor; `shut` = sides [left, right] with a neighbour against them. */
function redHouse(p, f, drop, { x0 = 0, x1, deep, floors, seed, deck = false, shut = [false, false] }) {
  const n = floors - 1, eaves = G + n * H, [back, right, front, left] = edges(rect(x0, x1, -deep, 0)), low = -drop;
  const w = onWall(f, front, 0, seed), parts = Math.max(1, Math.round(front.len / 18.3));
  boards(f, w, G, () => eaves, seed); ground(w, low, parts); street(f, w, n, G, seed, deck);
  if (deck) { w.box(SLAB, -1.3, w.len, G - 0.28, G, 0, 1.3); railing(f, w, -1.26, w.len, G, 1.26, RAIL, false); }
  const y = onWall(f, back, 0, seed + 1), cells = Math.max(2, Math.round(back.len / 6.1)), s = back.len / cells;
  y.quad(YARD, 0, y.len, low, eaves);
  for (let i = 0; i < cells; i++) for (let k = 0; k < floors; k++) {
    const t = s * i, h = k ? G + (k - 1) * H : 0.3;
    if (i % 2) { light(y, t + 0.9, t + 2.7, h + 0.1, h + 2.25, RAIL, 2); if (k) balcony(f, y, t + 0.4, t + 4.6, h + 0.02, 1.7); }
    else light(y, t + 0.8, t + 2.1, h + 0.75, h + 2.25, RAIL);
    light(y, t + 3.7, t + 4.7, h + 0.75, h + 2.25, RAIL);
  }
  for (const [e, closed, k] of [[left, shut[0], 2], [right, shut[1], 3]]) {
    const g = onWall(f, e, 0, seed + k), mid = g.len / 2, top = (t) => eaves + (mid - Math.abs(t - mid)) * PITCH, z = (t) => g.P(t, 0, 0)[2];
    if (closed) { f.quad(YARD, g.P(0, G, 0), g.P(g.len, G, 0), g.P(g.len, eaves, 0), g.P(0, eaves, 0), g.N); f.tri(YARD, g.P(0, eaves, 0), g.P(g.len, eaves, 0), g.P(mid, top(mid), 0), g.N); continue; }
    // An even number of strips, so that the ridge falls between two
    boards(f, g, G, top, seed + k, 2 * Math.round(g.len / 2.4));
    g.quad(PLASTER, 0, g.len, 0.75, G); g.box(PLINTH, 0, g.len, low, 0.75, 0, 0.05);
    const near = z(0) > z(g.len) ? 0 : 1, at = (d, wide) => (near ? [g.len - d - wide, g.len - d] : [d, d + wide]); // measured from the street corner
    for (let q = 0; q < n; q++) {
      const h = G + q * H, [b0, b1] = at(q % 2 ? 0.5 : 1.7, 2.5), [c0] = at(q % 2 ? 4.6 : 5.6, 0.6), [d0] = at(8.6, 0.6);
      if (q || !deck) bay(f, g, b0, b1, h); else light(g, b0 + 0.3, b1 - 0.3, h + 0.12, h + 2.3, RAIL, 2);
      light(g, c0, c0 + 0.6, h + 0.55, h + 2.3); light(g, d0, d0 + 0.6, h + 0.55, h + 2.3);
    }
    const [a0] = at(5.3, 1.4); light(g, a0, a0 + 1.4, eaves + 0.5, eaves + 1.8);
    for (const d of [2, 5.4, 9]) { const [q] = at(d, 1.4); light(g, q, q + 1.4, 0.95, 2.75, OAK, 2); }
    if (deck && k === 3) { g.box(SLAB, 0, g.len, G - 0.28, G, 0, 1.3); railing(f, g, 0, g.len + 1.26, G, 1.26, RAIL, false); }
  }
  ridged(f, [x0 + (shut[0] ? 0.2 : 0), x1 - (shut[1] ? 0.2 : 0), -deep, 0], eaves, seed * 3);
}

/** The house that Rundbäcksgatan 6 leans against, white plaster under white sheet, balconies between pale slats to the yard. */
function whiteHouse(p, f, drop) {
  const x1 = 22.75, deep = 12, eaves = G + 4 * H, [back, , front, left] = edges(rect(0, x1, -deep, 0)), low = -drop;
  for (const [e, n, seed] of [[front, 7, 71], [left, 3, 73], [back, 5, 75]]) {
    const w = onWall(f, e, 0, seed), s = w.len / n, mid = w.len / 2;
    w.quad(WHITE, 0, w.len, 0.6, eaves); w.box(PLINTH, 0, w.len, low, 0.6, 0, 0.04);
    if (e === left) f.tri(WHITE, w.P(0, eaves, 0), w.P(w.len, eaves, 0), w.P(mid, eaves + mid * PITCH, 0), w.N);
    for (let i = 0; i < n; i++) for (let k = 0; k < 5; k++) {
      const t = s * (i + 0.5), h = k ? G + (k - 1) * H : 0.4, door = e === front && !k && i === 3;
      if (door) w.pane(t - 1, t + 1, 0.05, 2.5, { depth: 0.02, d: 0.06, n: 2, rails: [2.1], frame: OAK, bar: 0.1, lit: 1, blinds: 0 });
      else if (e === back && i % 2) { light(w, t - 0.95, t + 0.95, h + 0.1, h + 2.25, FRAME, 2); if (k) balcony(f, w, t - 2.1, t + 2.1, h + 0.02, 1.7, LATH); }
      else light(w, t - 0.6 - (i % 3) * 0.12, t + 0.6 + (i % 3) * 0.12, h + 0.7, h + 2.25, FRAME, i % 3 === 2 ? 2 : 1);
    }
  }
  ridged(f, [0, x1, -deep, 0], eaves, 5, SHEET);
}

export default [
  { name: 'Trädriket, Jöns Rundbäcks plats', at: [-1137, -1729], origin: [-1141.6, -1756.3], heading: -92.4, door: [27, 1.5], fine: true, build: (p, f, drop) => redHouse(p, f, drop, { x1: 54.95, deep: 12.4, floors: 6, seed: 11, deck: true }) },
  { name: 'Trädriket, Solventilsgatan 7', at: [-1111, -1706], origin: [-1124, -1700.3], heading: -2.1, door: [12, 1.5], fine: true, build: (p, f, drop) => redHouse(p, f, drop, { x1: 24.8, deep: 12.3, floors: 5, seed: 23, shut: [false, true] }) },
  { name: 'Trädriket, Rundbäcksgatan 6', at: [-1106, -1748], origin: [-1075, -1753.4], heading: 177.7, door: [34, 1.5], fine: true, build: (p, f, drop) => { redHouse(p, f, drop, { x0: 22.75, x1: 46.75, deep: 12.1, floors: 5, seed: 37, shut: [true, false] }); whiteHouse(p, f, drop); } },
];
