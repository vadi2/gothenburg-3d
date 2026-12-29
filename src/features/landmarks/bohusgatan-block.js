// The block of flats between Bohusgatan and Smålandsgatan, moved into in 2026 (Lindberg Stenberg Arkitekter): a long house of nine floors along Bohusgatan between a house of thirteen at its western
// end and a tower of twenty behind its northern corner, all in rusty grey slate under steep slate roofs, with a lower bent house and a flat one towards the south, round a yard with white plaster.
// Plan and storeys after the sales brochure's site map and section, the fronts after the architects' picture, the bent house's roof after the city's aerial photo. Which parts are guesses:
// docs/reference/bohusgatan-block.md. Own frame: the northern corner of the plot, x along Bohusgatan towards the north-east, z into the block, y = 0 at the pavement.
import { paint } from '../../core/landmark-kit.js';
import { counter } from './haga-dragonen.js';
import { rect } from './facade.js';
import { flatRoof, onWall, rod } from './on-wall.js';

const flat = (hex) => paint(hex, 0), UP = [0, 1, 0], DOWN = [0, -1, 0];
const SLATE = paint('#837d76', 'slate'), ROOF = paint('#7b7875', 'slate'), SHEET = paint('#76848c', 'roofing'), STONE = paint('#a5a39c', 'step'), PLASTER = flat('#dfd9cc'), EDGE = flat('#6d655f'), SOFFIT = flat('#9b8f86');
const DARK = flat('#3a2c27'), BROWN = flat('#4b2f28'), GLASS = flat('#56636a'), OAK = flat('#97795a'), SLAB = flat('#8d8780'), GREEN = paint('#7c8463', 'roofing'), CAP = flat('#5c5f60');
const COPPERS = [flat('#80603f'), flat('#745437'), flat('#8c6c41')], AMBER = flat('#8f7b52'), PALE = flat('#c9cfcd');

const G = 4.2, F = 2.7, level = (k) => G + F * (k - 1), FOOT = -1.6; // the shops' height, one storey, the floor of storey k above the shops
const W = { x0: -86.3, x1: -65.6, z1: 20.5, eave: level(13), low: level(7) }; // the house at the western end; `low`: the top of its corner on the street
const R = { z0: 2.56, z1: 13.9, terrace: level(8), eave: level(9) }; // the long house
const N = { x0: -12.8, eave: level(8), z1: 25.5 }; // its wing towards the tower
const T = { x0: -20.6, z0: 25.5, z1: 47.9, eave: 50, bay: 50 - 5 * F, out: 1.5 }; // the tower

const edge = (a, b, n) => ({ a, b, n, len: Math.hypot(b[0] - a[0], b[1] - a[1]) });
const NW = [0, -1], NE = [1, 0], SE = [0, 1], SW = [-1, 0];
let seed = 5700;
const wallOn = (f, a, b, n) => onWall(f, edge(a, b, n), 0, seed++);

/** Windows of storeys [y of the floor] in `cols` [from, to, 'door' | sill]: holes in the wall `hex` from y0 to y1, between t0 and t1. */
function windows(w, hex, y0, y1, floors, cols, t0 = 0, t1 = w.len, d = 0) {
  const sill = (c) => (c[2] === 'door' ? 0.12 : c[2] ?? 0.75);
  const low = Math.min(...cols.map(sill)), rows = floors.map((y) => [y + low, y + 2.35]);
  if (!cols.length || !rows.length) return w.quad(hex, t0, t1, y0, y1, d);
  w.grid(hex, y0, y1, cols, rows, (a, b, c, e, i) => {
    const s = c + sill(cols[i]) - low;
    w.quad(hex, a, b, c, s, d);
    w.pane(a, b, s, e, { frame: DARK, reveal: DARK, n: b - a > 2 ? 3 : b - a > 1.1 ? 2 : 1, depth: 0.2, d });
  }, t0, t1, d);
}

/** Front and ends of a balcony from a to b, floor at y, `d1` out from the wall. `glazed`: panes over the rail, up to the next one. */
function balcony(w, f, a, b, y, d0, d1, k, glazed) {
  const hex = glazed ? AMBER : COPPERS[k % 3], P = w.P;
  w.box(SLAB, a, b, y - 0.2, y, d0, d1); w.quad(hex, a, b, y - 0.05, y + 1.05, d1 + 0.03);
  f.quad(DARK, P(a, y, d1 - 0.04), P(b, y, d1 - 0.04), P(b, y + 1.05, d1 - 0.04), P(a, y + 1.05, d1 - 0.04), w.N.map((v) => -v));
  for (const [t, s] of [[a, -1], [b, 1]]) {
    f.quad(hex, P(t, y, d0), P(t, y, d1), P(t, y + 1.05, d1), P(t, y + 1.05, d0), w.A.map((v) => v * s));
    f.fine.quad(DARK, P(t - s * 0.04, y, d0), P(t - s * 0.04, y, d1), P(t - s * 0.04, y + 1.05, d1), P(t - s * 0.04, y + 1.05, d0), w.A.map((v) => -v * s));
  }
  w.ledge(DARK, a, b, y + 1.05, d1 - 0.05, d1 + 0.05);
  if (!glazed) return;
  const n = Math.max(2, Math.round((b - a) / 1.1)), top = y + F - 0.2;
  w.quad(GLASS, a, b, y + 1.05, top, d1 - 0.02);
  for (const [t, s] of [[a, -1], [b, 1]]) f.quad(GLASS, P(t, y + 1.05, d0), P(t, y + 1.05, d1), P(t, top, d1), P(t, top, d0), w.A.map((v) => v * s));
  for (let i = 0; i <= n; i++) { const t = a + ((b - a) * i) / n; f.fine.quad(PALE, P(t - 0.03, y + 1.05, d1 + 0.01), P(t + 0.03, y + 1.05, d1 + 0.01), P(t + 0.03, top, d1 + 0.01), P(t - 0.03, top, d1 + 0.01), w.N); }
}

/** Loggias between two piers: the wall lies `deep` behind the front, with a glass door and a window in every part. */
function loggias(w, f, hex, a, b, parts, floors, top, deep) {
  const l = (b - a) / parts, P = w.P, y0 = floors[0], cols = Array.from({ length: parts }, (_, i) => [[a + i * l + 0.4, a + i * l + 1.4, 'door'], [a + i * l + 1.8, a + (i + 1) * l - 0.4, 'door']]).flat().filter(([u, v]) => v - u > 0.5);
  windows(w, hex, y0, top, floors, cols, a, b, -deep);
  for (const [t, s] of [[a, 1], [b, -1]]) f.quad(hex, P(t, y0, -deep), P(t, y0, 0), P(t, top, 0), P(t, top, -deep), w.A.map((v) => v * s));
  floors.forEach((y, i) => { for (let j = 0; j < parts; j++) balcony(w, f, a + j * l, a + (j + 1) * l, y, -deep, -0.05, i + j); });
  w.ledge(SOFFIT, a, b, top - 0.2, -deep, 0, DOWN); w.quad(hex, a, b, top - 0.2, top);
}

/** Balconies in front of a wall that has a glass door behind each. */
const hung = (w, f, a, b, floors, out, glazed) => floors.forEach((y, i) => balcony(w, f, a, b, y, 0, out, i, glazed));

/** A slope from the eaves a -> b up to the ridge c -> d (over a and over b), with windows [along, up the slope, width, length]. */
function slope(f, hex, a, b, c, d, n, lights = []) {
  f.quad(hex, a, b, d, c, n);
  const len = Math.hypot(...b.map((v, i) => v - a[i])), rise = Math.hypot(...c.map((v, i) => v - a[i])), u = b.map((v, i) => (v - a[i]) / len), v = c.map((q, i) => (q - a[i]) / rise), m = Math.hypot(...n);
  const at = (s, t, o) => a.map((q, i) => q + u[i] * s + v[i] * t + (n[i] / m) * o);
  for (const [s, t, w, l] of lights) {
    f.quad(DARK, at(s - 0.1, t - 0.1, 0.04), at(s + w + 0.1, t - 0.1, 0.04), at(s + w + 0.1, t + l + 0.1, 0.04), at(s - 0.1, t + l + 0.1, 0.04), n);
    f.quad(GLASS, at(s, t, 0.08), at(s + w, t, 0.08), at(s + w, t + l, 0.08), at(s, t + l, 0.08), n);
  }
}
const row = (from, to, step, up, l = 1.5, w = 0.8) => { const out = []; for (let s = from; s < to; s += step) out.push([s, up, w, l]); return out; };
const upto = (n, from = 1) => Array.from({ length: n - from + 1 }, (_, i) => level(from + i));

/** The ground floor of a street front: stone, shop windows that follow the pavement, doors of oak in the parts `doors`, and glass doors in the parts `glass`. */
function ground(w, from, to, top, n, doors = [], glass = []) {
  const l = (to - from) / n, f = w.f, high = (t) => { const [x, , z] = w.P(t, 0, 0.4); return w.p.ground(x, z); };
  for (let i = 0; i < n; i++) {
    const a = from + i * l, b = a + l, p = 0.45, m = (a + b) / 2, sill = Math.max(high(a), high(b)) + 0.25, step = high(m) + 0.05, o = { shop: true, frame: DARK, reveal: STONE, depth: 0.3 };
    if (doors.includes(i)) {
      const h = Math.min(step + 3, top - 0.4), c = m - 1.3, d = m + 1.3;
      w.quad(STONE, a, c, FOOT, top); w.quad(STONE, d, b, FOOT, top); w.quad(STONE, c, d, h, top); w.quad(STONE, c, d, FOOT, step); w.quad(OAK, c, d, step, h, -0.9);
      for (const [t, s] of [[c, 1], [d, -1]]) f.quad(OAK, w.P(t, step, -0.9), w.P(t, step, 0), w.P(t, h, 0), w.P(t, h, -0.9), w.A.map((v) => v * s));
      w.ledge(OAK, c, d, h, -0.9, 0, DOWN); w.ledge(STONE, c, d, step, -0.9, 0); w.quad(GLASS, m - 1, m + 0.1, step + 0.05, h - 0.2, -0.86); w.quad(GLASS, m + 0.45, m + 1.05, step + 0.85, h - 0.2, -0.86);
      continue;
    }
    w.quad(STONE, a, a + p, FOOT, top); w.quad(STONE, b - p, b, FOOT, top); w.quad(STONE, a + p, b - p, top - 0.6, top);
    const parts = glass.includes(i) ? [[a + p, m - 0.6, sill], [m - 0.6, m + 0.6, step], [m + 0.6, b - p, sill]] : [[a + p, b - p, sill]];
    for (const [c, d, y] of parts) { w.quad(STONE, c, d, FOOT, y); w.pane(c, d, y, top - 0.6, { ...o, n: Math.max(1, Math.round((d - c) / 1.5)), rails: [step + 2.35], bar: y === step ? 0.09 : 0.05 }); }
  }
}
let kit = null; // the kit of the model being built, for the height of the pavement
const street = (f, a, b, n) => Object.assign(wallOn(f, a, b, n), { f, p: kit });

/** The long house along Bohusgatan and its wing to the tower. */
const SHOPS = [[1, 2], [3, 4], [6, 7], [8, 9]]; // parts of the ground floor: a window, and the one with the door
const BAYS = [[18.4, 24.1], [27.5, 33.1], [45.2, 50.7], [54.2, 59.9]], LONG = 65.6, CORNER = 5.9;
function long(f) {
  const w = street(f, [0, 0], [-LONG, 0], NW), floors = upto(7), top = R.terrace;
  // Bohusgatan: loggias, and four bays in pairs
  ground(w, CORNER, LONG, G, 13, [0, 5, 10], SHOPS.map(([, b]) => b));
  windows(w, SLATE, G, top, floors, [[CORNER + 1.1, CORNER + 2.2]], CORNER, 9);
  loggias(w, f, SLATE, 9, 18.4, 2, floors, top, 1.6); loggias(w, f, SLATE, 24.1, 27.5, 1, floors, top, 1.6); loggias(w, f, SLATE, 33.1, 45.2, 3, floors, top, 1.6);
  loggias(w, f, SLATE, 50.7, 54.2, 1, floors, top, 1.6); loggias(w, f, SLATE, 59.9, LONG, 1, floors, top, 1.6);
  for (const [a, b] of BAYS) {
    windows(w, SLATE, G - 0.1, top, floors, [[a + 0.8, a + 2.6, 0.45], [a + 3.7, a + 4.7, 0.45]], a, b, 0.65);
    for (const [t, s] of [[a, -1], [b, 1]]) f.quad(SLATE, w.P(t, G - 0.1, 0), w.P(t, G - 0.1, 0.65), w.P(t, top, 0.65), w.P(t, top, 0), w.A.map((v) => v * s));
    w.ledge(SOFFIT, a, b, G - 0.1, 0, 0.65, DOWN); w.ledge(CAP, a, b, top, 0, 0.65);
  }
  // The terrace, the storey behind it with its brown boxes, and its glass rail
  w.ledge(SLAB, CORNER, LONG, top, -R.z0, 0); w.quad(PALE, CORNER, LONG, top, top + 0.12, 0.02);
  for (let t = CORNER; t < LONG - 0.1; t += 1.99) rod(f.fine, w.P(t, top, -0.06), w.P(t, top + 1.1, -0.06), 0.025, PALE);
  rod(f, w.P(CORNER, top + 1.1, -0.06), w.P(LONG, top + 1.1, -0.06), 0.035, PALE);
  const back = wallOn(f, [0, R.z0], [-LONG, R.z0], NW), boxes = BAYS.map(([a, b]) => [a - 0.5, b - 0.2]);
  let from = CORNER;
  for (const [a, b] of [...boxes, [LONG, LONG]]) {
    const n = Math.floor((a - from) / 2.6), s = (a - from) / Math.max(1, n);
    windows(back, SLATE, top, R.eave, [top], n ? Array.from({ length: n }, (_, i) => [from + i * s + 0.45, from + (i + 1) * s - 0.45, 'door']) : [], from, a);
    if (b > a) { back.box(BROWN, a, b, top, R.eave + 0.15, 0, 1.3); back.quad(GLASS, a + 0.4, b - 0.4, top + 0.15, R.eave - 0.25, 1.32); for (const t of [0.4, 2.1, 3.6]) back.quad(BROWN, a + t - 0.06, a + t + 0.06, top + 0.15, R.eave - 0.25, 1.34); }
    from = b;
  }
  // The northern corner, set back from the street: narrow lying windows
  const low = street(f, [0, R.z0], [-CORNER, R.z0], NW);
  ground(low, 0, CORNER, G, 1); windows(low, SLATE, G, R.eave, upto(8), [[1, 2.7, 1.5], [4.3, 4.9, 0.6]], 0, CORNER);
  f.quad(SLATE, [-CORNER, G, 0], [-CORNER, G, R.z0], [-CORNER, top, R.z0], [-CORNER, top, 0], [1, 0, 0]); f.quad(STONE, [-CORNER, FOOT, 0], [-CORNER, FOOT, R.z0], [-CORNER, G, R.z0], [-CORNER, G, 0], [1, 0, 0]);
  // The north-eastern side: the gable, and the wing with its glazed balconies
  const g = street(f, [0, N.z1], [0, R.z0], NE), at = N.z1 - R.z1, mid = (R.z0 + R.z1) / 2, high = R.eave + (R.z1 - R.z0) / 2;
  ground(g, 0, g.len, G, 5, [2]);
  windows(g, SLATE, G, N.eave, upto(7), [[1, 2, 'door'], [2.6, 3.8, 'door'], [5.4, 6.4, 'door'], [7, 8.2, 'door'], [9.6, 10.6]], 0, at);
  windows(g, SLATE, G, R.eave, upto(8), [[at + 1.4, at + 2.4], [at + 4.2, at + 5.2], [at + 7.4, at + 8.4, 'door'], [at + 9, at + 10.4, 'door']], at, g.len);
  hung(g, f, 0.7, 4.2, floors, 1.4, true); hung(g, f, 5, 8.6, floors, 1.4, true); hung(g, f, at + 7, at + 10.8, upto(8), 1.4, true);
  f.tri(SLATE, [0, R.eave, R.z0], [0, R.eave, R.z1], [0, high, mid], [1, 0, 0]); g.quad(GLASS, g.len - (mid - R.z0) - 0.35, g.len - (mid - R.z0) + 0.35, R.eave + 0.6, R.eave + 2.6, 0.03);
  // The roofs
  const top0 = [0, high, mid], top1 = [-LONG, high, mid];
  slope(f, ROOF, [0, R.eave, R.z0], [-LONG, R.eave, R.z0], top0, top1, [0, 1, -1], [...row(1.6, 6, 2.3, 1.6), ...row(8, 25, 2.4, 1.6), ...row(28, 46, 2.4, 1.6), ...row(49, 63, 2.4, 1.6)]);
  slope(f, ROOF, [0, R.eave, R.z1], [-LONG, R.eave, R.z1], top0, top1, [0, 1, 1], row(16, 63, 3.1, 1.6));
  const m = N.x0 / 2, r = N.eave - m, into = R.z1;
  slope(f, ROOF, [0, N.eave, N.z1], [0, N.eave, into], [m, r, N.z1], [m, r, into], [1, 1, 0], row(1.6, 11, 1.5, 1.8, 1.9)); slope(f, ROOF, [N.x0, N.eave, N.z1], [N.x0, N.eave, into], [m, r, N.z1], [m, r, into], [-1, 1, 0], row(2, 10, 2.4, 1.8));
  // the wing's ridge is higher than the long house's eaves: its slopes run on until they meet that roof
  for (const [x, s] of [[0, 1], [N.x0, -1]]) { const k = R.eave - N.eave; f.tri(ROOF, [x - s * k, R.eave, into], [m, r, into], [m, r, into - (r - R.eave)], [s, 1, 0]); }
  // The yard's side, white
  const y = wallOn(f, [N.x0, R.z1], [-LONG, R.z1], SE), n = 8, s = (y.len - 1) / n, cols = Array.from({ length: n }, (_, i) => [[i * s + 0.9, i * s + 1.9], [i * s + 3, i * s + 4, 'door'], [i * s + 4.4, i * s + 5.6, 'door']]).flat();
  windows(y, PLASTER, FOOT, R.eave, [0.3, ...upto(8)], cols); for (let i = 0; i < n; i++) hung(y, f, i * s + 2.7, i * s + 5.9, upto(7), 1.5);
  const v = wallOn(f, [N.x0, R.z1], [N.x0, N.z1], SW); windows(v, PLASTER, FOOT, N.eave, [0.3, ...upto(7)], [[2, 3], [5, 6.2, 'door'], [6.6, 7.8, 'door'], [9.4, 10.4]]); hung(v, f, 4.7, 8.1, floors, 1.4);
  f.quad(SLATE, [0, R.eave, R.z1], [N.x0, R.eave, R.z1], [N.x0, N.eave, R.z1], [0, N.eave, R.z1], [0, 0, 1]);
}

/** The house at the western end: eleven floors over the shops, a terrace, and a steep roof. Its corner on the street ends lower, over an open corner. */
const OPEN = { t: 82.2, z: 4.4 };
function west(p, f) {
  const { x0, x1, z1, eave, low } = W, terrace = level(12), w = street(f, [0, 0], [x0, 0], NW), end = -x0, col = 80.1, z0 = R.z0, floors = upto(11);
  ground(w, -x1, col, G, 3, [0]); ground(w, col, OPEN.t, G, 1);
  windows(w, SLATE, G, terrace, floors, [[69.6, 70.8], [72.4, 73.4, 'door'], [73.7, 74.9, 'door'], [75.6, 76.6], [78.3, 79.2]], 69, col);
  loggias(w, f, SLATE, -x1, 69, 1, floors, terrace, 1.6); hung(w, f, 72, 75.2, floors, 1.2); windows(w, SLATE, G, low, upto(6), [[81.4, 82.4], [83.9, 85.2]], col, end);
  // the terrace and the corner's roof
  w.ledge(SLAB, -x1, col, terrace, -z0, 0); w.ledge(SLAB, col, end, low, -z0, 0);
  for (const [a, b, y] of [[-x1, col, terrace], [col, end, low]]) { rod(f, w.P(a, y + 1.1, -0.06), w.P(b, y + 1.1, -0.06), 0.035, PALE); for (let t = a; t < b; t += 2.07) rod(f.fine, w.P(t, y, -0.06), w.P(t, y + 1.1, -0.06), 0.025, PALE); }
  f.quad(SLATE, [-col, low, 0], [-col, low, z0], [-col, terrace, z0], [-col, terrace, 0], [-1, 0, 0]);
  const b = wallOn(f, [0, z0], [x0, z0], NW);
  windows(b, SLATE, terrace, eave, [terrace], [[66.4, 68.6, 'door'], [69.6, 71.8, 'door'], [73, 75, 'door'], [76, 78, 'door']], -x1, col);
  windows(b, SLATE, low, eave, upto(12, 7), [[81.2, 82.2, 'door'], [82.6, 84.2, 'door']], col, end); hung(b, f, 80.9, 84.8, upto(11, 8), 1.4);
  // the side towards the lane, the yard's side, and the one over the long house's roof
  const s = street(f, [x0, 0], [x0, z1], SW), g = eave + (z1 - z0) / 2, m = (z0 + z1) / 2;
  ground(s, OPEN.z, z1, G, 4, [2]); windows(s, SLATE, G, low, upto(6), [[0.8, 1.8]], 0, z0);
  windows(s, SLATE, G, eave, upto(12), [[3.6, 4.6], [6.4, 7.4, 'door'], [7.8, 9.2, 'door'], [11.4, 12.4], [14, 15, 'door'], [15.4, 16.8, 'door'], [18.6, 19.6]], z0, z1);
  hung(s, f, 6, 9.6, upto(12), 1.4); hung(s, f, 13.6, 17.2, upto(12), 1.4);
  const y = wallOn(f, [x0, z1], [x1, z1], SE);
  windows(y, PLASTER, FOOT, eave, [0.3, ...upto(12)], [[1.4, 2.4], [4, 5, 'door'], [5.4, 6.8, 'door'], [9.4, 10.6], [13.6, 14.6, 'door'], [15, 16.4, 'door'], [18.4, 19.4]]); hung(y, f, 3.6, 7.2, upto(12), 1.5); hung(y, f, 13.2, 16.8, upto(12), 1.5);
  const o = wallOn(f, [x1, z1], [x1, 0], NE), t0 = z1 - R.z1;
  windows(o, PLASTER, FOOT, R.eave, [0.3, ...upto(8)], [[2.2, 3.2]], 0, t0); windows(o, SLATE, R.eave, eave, upto(12, 9), [[1.6, 2.6], [4.4, 5.4], [12.2, 13.2], [15.4, 16.4]], 0, z1 - z0);
  f.quad(SLATE, [x1, R.eave, R.z0], [x1, R.eave, R.z1], [x1, R.eave + 5.67, 8.23], [x1, R.eave + 5.67, 8.23], [1, 0, 0]); f.quad(SLATE, [x1, R.terrace, 0], [x1, R.terrace, z0], [x1, terrace, z0], [x1, terrace, 0], [1, 0, 0]);
  for (const [x, n] of [[x0, -1], [x1, 1]]) {
    f.tri(SLATE, [x, eave, z0], [x, eave, z1], [x, g, m], [n, 0, 0]);
    const q = n < 0 ? s : o, c = n < 0 ? m : z1 - m; for (const k of [-3.4, -1.1, 1.1, 3.4]) q.quad(GLASS, c + k - 0.5, c + k + 0.5, eave + 0.5, eave + 2.3, 0.03);
  }
  slope(f, ROOF, [x1, eave, z0], [x0, eave, z0], [x1, g, m], [x0, g, m], [0, 1, -1], [[1.4, 1, 2, 2.2], [4.4, 1, 2, 2.2], [7.6, 1.6, 0.8, 1.5], [9.4, 1.6, 0.8, 1.5], ...row(12.6, 16.8, 1.05, 2.4, 3, 0.9)]);
  slope(f, ROOF, [x1, eave, z1], [x0, eave, z1], [x1, g, m], [x0, g, m], [0, 1, 1], row(2, 19, 2.9, 1.8));
  // The open corner: a post, a soffit of wood, and the shop's glass behind
  const X = -OPEN.t, Z = OPEN.z;
  f.quad(OAK, [x0, G, 0], [X, G, 0], [X, G, Z], [x0, G, Z], DOWN); p.box(0.55, G - FOOT, 0.55, STONE, x0 + 0.3, (G + FOOT) / 2, 0.3); 
  ground(street(f, [X, Z], [x0, Z], NW), 0, X - x0, G, 1); ground(street(f, [X, 0], [X, Z], SW), 0, Z, G, 1);
}

/** The tower: seventeen floors over the entrance and two more in a gable of 45 degrees, half its front standing out from the thirteenth floor up. */
function tower(f) {
  const { x0, z0, z1, eave, bay, out } = T, m = x0 / 2, all = Array.from({ length: 17 }, (_, i) => eave - F * (17 - i)), foot = all[0], up = (y) => all.filter((v) => v >= y - 0.1), g = eave - m, half = -m / 2, deep = 1.4;
  const front = wallOn(f, [0, z0], [x0, z0], NW), over = [[12, 13], [14.8, 15.8], [18, 19.2]];
  const joined = -N.x0; // so far the wing stands against it
  windows(front, SLATE, N.eave, eave, up(N.eave + 1), over, -m, -x0); windows(front, SLATE, N.eave, bay, up(N.eave + 1).filter((y) => y < bay - 1), [[2.2, 3.8, 1.5]], 0, -m);
  windows(front, PLASTER, FOOT, N.eave, [0.4, ...all.filter((y) => y < N.eave - 2)], [[14.8, 15.8], [18, 19.2]], joined, -x0);
  f.tri(SLATE, [0, eave, z0], [x0, eave, z0], [m, g, z0], [0, 0, -1]); front.quad(GLASS, 11.4, 15.8, eave + 1.4, eave + 2.8, 0.03); front.quad(DARK, 13.5, 13.62, eave + 1.4, eave + 2.8, 0.05);
  // the half that stands out, under a gable of glass
  const b = wallOn(f, [0, z0 - out], [m, z0 - out], NW), five = up(bay), L = -m;
  windows(b, SLATE, bay, eave, five, [[0.9, 4, 0.6]], 0, 5); loggias(b, f, SLATE, 5, L - 0.4, 1, five, eave, deep); b.quad(SLATE, L - 0.4, L, bay, eave);
  for (const [x, n] of [[0, 1], [m, -1]]) f.quad(SLATE, [x, bay, z0 - out], [x, bay, z0], [x, eave, z0], [x, eave, z0 - out], [n, 0, 0]);
  f.quad(SOFFIT, [0, bay, z0 - out], [m, bay, z0 - out], [m, bay, z0], [0, bay, z0], DOWN);
  const zf = z0 - out, peak = eave + half; // the gable: a frame of slate, glass within
  f.tri(SLATE, [0, eave, zf], [m, eave, zf], [-half, peak, zf], [0, 0, -1]); f.tri(GLASS, [-1.5, eave + 0.5, zf - 0.03], [m + 1.5, eave + 0.5, zf - 0.03], [-half, peak - 1, zf - 0.03], [0, 0, -1]);
  for (const x of [-2.7, -3.9, -half, -6.4, -7.6]) { const h = peak - 1 - Math.abs(x + half) - eave; b.quad(PALE, -x - 0.04, -x + 0.04, eave + 0.5, eave + h, 0.05); }
  f.quad(ROOF, [0, eave, zf], [0, eave, z0], [-half, peak, z0], [-half, peak, zf], [1, 1, 0]); f.quad(ROOF, [m, eave, zf], [m, eave, z0], [-half, peak, z0], [-half, peak, zf], [-1, 1, 0]);
  // north-east, the street
  const e = street(f, [0, z1], [0, z0], NE), w = e.len;
  ground(e, 0, w, foot, 5, [2]);
  windows(e, SLATE, foot, eave, all, [[1.2, 2.2, 'door'], [2.6, 4, 'door'], [6.2, 7], [8.6, 9.4], [11, 11.8], [13.4, 14.2], [16.6, 17.6, 'door'], [18, 19.4, 'door']]);
  hung(e, f, 0.6, 4.6, all, 1.4, true); hung(e, f, 15.9, 20.2, all.filter((y) => y < bay - 1), 1.4, true);
  // south-east, over the lane
  const s = street(f, [x0, z1], [0, z1], SE);
  ground(s, 0, -x0, foot, 5, [1]); windows(s, SLATE, foot, eave, all, [[1.6, 2.6], [4.4, 5.4], [7.2, 8.2, 'door'], [8.6, 10.2, 'door'], [12.2, 13.2], [15.6, 16.6, 'door'], [17, 18.6, 'door']]); hung(s, f, 6.6, 10.8, all, 1.5); hung(s, f, 15, 19.2, all, 1.5);
  // south-west, the yard
  const y = wallOn(f, [x0, z0], [x0, z1], SW);
  windows(y, PLASTER, FOOT, all[7], [0.4, ...all.slice(0, 7)], [[1.4, 2.4], [4, 5, 'door'], [5.4, 6.8, 'door'], [10, 11], [13, 14], [16.4, 17.4, 'door'], [17.8, 19.2, 'door']]); windows(y, SLATE, all[7], eave, all.slice(7), [[1.4, 2.4], [4, 5, 'door'], [5.4, 6.8, 'door'], [10, 11], [13, 14], [16.4, 17.4, 'door'], [17.8, 19.2, 'door']]);
  hung(y, f, 3.6, 7.2, all, 1.4); hung(y, f, 16, 19.6, all, 1.4);
  f.tri(SLATE, [0, eave, z1], [x0, eave, z1], [m, g, z1], [0, 0, 1]); for (const [a, b2] of [[5.2, 6.6], [7.4, 9.8], [10.8, 13.2], [14, 15.4]]) s.quad(GLASS, a, b2, eave + 0.4, eave + 2.4, 0.03); s.quad(GLASS, 8.4, 12.2, eave + 4, eave + 6, 0.03);
  const lights = [...row(3, 9.5, 1.3, 2, 2), ...row(12, 20, 2.6, 2), ...row(4, 19, 3, 7)];
  slope(f, ROOF, [0, eave, z0], [0, eave, z1], [m, g, z0], [m, g, z1], [1, 1, 0], lights); slope(f, ROOF, [x0, eave, z0], [x0, eave, z1], [m, g, z0], [m, g, z1], [-1, 1, 0], lights);
}

/** The bent house in the south-western corner, under grey sheet: the ridge follows the bar and turns along the lane. How many floors it has is a guess. */
const BENT = [[-86.3, 31.4], [-76.5, 31.4], [-76.5, 34.9], [-55.3, 34.9], [-55.3, 47.9], [-77.2, 47.9], [-86.3, 39.7]];
function bent(f) {
  const base = 3.3, n = 6, eave = base + n * F, floors = Array.from({ length: n }, (_, i) => base + i * F), q = BENT, ridge = eave + 5.2;
  const north = wallOn(f, q[0], q[1], NW); windows(north, SLATE, FOOT, eave, [0.4, ...floors], [[1.6, 2.6], [5, 6], [7.4, 8.4]]);
  const nook = wallOn(f, q[1], q[2], NE); nook.quad(PLASTER, 0, nook.len, FOOT, eave);
  const yard = wallOn(f, q[2], q[3], NW), set = [[1.6, 2.6], [4, 5, 'door'], [5.4, 6.8, 'door'], [10, 11], [13.4, 14.4, 'door'], [14.8, 16.2, 'door'], [18.4, 19.4]];
  windows(yard, PLASTER, FOOT, eave, [0.4, ...floors], set); hung(yard, f, 3.6, 7.2, floors, 1.4); hung(yard, f, 13, 16.6, floors, 1.4);
  const end = wallOn(f, q[3], q[4], NE); windows(end, SLATE, FOOT, eave, [0.4, ...floors], [[2, 3], [5.2, 6.2, 'door'], [6.6, 8, 'door'], [10.2, 11.2]]);
  const lane = street(f, q[4], q[5], SE); ground(lane, 0, lane.len, base, 6, [2]);
  windows(lane, SLATE, base, eave, floors, [[1.4, 2.4], [4, 5, 'door'], [5.4, 6.8, 'door'], [9.6, 10.6], [12, 13], [15, 16, 'door'], [16.4, 17.8, 'door'], [19.6, 20.6]]); hung(lane, f, 3.6, 7.2, floors, 1.2); hung(lane, f, 14.6, 18.2, floors, 1.2);
  const d = [q[6][0] - q[5][0], q[6][1] - q[5][1]], l = Math.hypot(...d), cut = street(f, q[5], q[6], [-Math.abs(d[1]) / l, Math.abs(d[0]) / l]);
  ground(cut, 0, cut.len, base, 3); windows(cut, SLATE, base, eave, floors, [[1.2, 2.2], [4, 5, 'door'], [5.4, 6.8, 'door'], [9.4, 10.6]]); hung(cut, f, 3.6, 7.2, floors, 1.2);
  const west = street(f, q[6], q[0], SW); ground(west, 0, west.len, base, 2); windows(west, SLATE, base, eave, floors, [[1.6, 2.6], [5.4, 6.4]]);
  // the roof: three lengths, meeting in creases
  const A = [-81.4, 31.4], B = [-81.4, 37.2], C = [-75.6, 41.4], D = [-55.3, 41.4], V = ([x, z], y) => [x, y, z], h = ridge, e = eave;
  f.tri(SLATE, V(q[0], e), V(q[1], e), V(A, h), [0, 0, -1]); f.tri(SLATE, V(q[3], e), V(q[4], e), V(D, h), [1, 0, 0]); end.quad(GLASS, 5.4, 7.6, e + 0.6, e + 2.6, 0.03);
  f.quad(SHEET, V(q[6], e), V(q[0], e), V(A, h), V(B, h), [-1, 1, 0]); f.quad(SHEET, V(q[5], e), V(q[6], e), V(B, h), V(C, h), [-0.6, 1, 0.7]); f.quad(SHEET, V(q[4], e), V(q[5], e), V(C, h), V(D, h), [0, 1, 1]);
  f.quad(SHEET, V(q[1], e), V(q[2], e), V(B, h), V(A, h), [1, 1, 0]); f.tri(SHEET, V(q[2], e), V(C, h), V(B, h), [0.5, 1, -0.7]); f.quad(SHEET, V(q[2], e), V(q[3], e), V(D, h), V(C, h), [0, 1, -1]);
}

/** The flat house between the entrance to the yard and the tower, with turf on its roof. */
const LOW = [[-47.2, 38], [-40.4, 38], [-40.4, 32.4], [-26, 32.4], [-26, 47.9], [-47.2, 47.9]];
function shed(p, f) {
  const s = street(f, LOW[5], LOW[4], SE), top = 3.6; ground(s, 0, s.len, top, 5, [3]);
  for (const [a, b, n] of [[0, 1, NW], [1, 2, SW], [2, 3, NW], [3, 4, NE], [5, 0, SW]]) { const w = wallOn(f, LOW[a], LOW[b], n); windows(w, PLASTER, FOOT, top, [0.4], w.len > 6 && n === NW ? w.cols(Math.floor(w.len / 3.4), 1.4).map((c) => [...c, 'door']) : []); }
  flatRoof(p, f, LOW, top, { up: 0.3, coping: CAP, busy: 0, deck: GREEN });
}

const FRONT = edge([0, 0], [-LONG, 0], NW), BAY = (LONG - CORNER) / 13, middle = (i) => CORNER + (i + 0.5) * BAY;
export default [{
  name: 'Block of flats, Bohusgatan', at: [896, 418], also: [[931, 388], [961, 405], [916, 448], [946, 421]], origin: [948, 369], heading: 36.3, door: [-40, -1], fine: true, open: true, unplanted: true,
  solids: [rect(-OPEN.t, W.x1, 0, OPEN.z), rect(W.x0, W.x1, OPEN.z, W.z1), rect(W.x0, W.x0 + 0.6, 0, 0.6)],
  roofs: [{ ring: rect(W.x0, -OPEN.t, 0, OPEN.z), under: G, top: W.low + 1 }],
  shops: SHOPS.map(([a, b]) => counter(FRONT, [middle(a)], middle(b), G - 0.6, G, true)),
  build(p, f) { seed = 5700; kit = p; long(f); west(p, f); tower(f); bent(f); shed(p, f); },
}];
