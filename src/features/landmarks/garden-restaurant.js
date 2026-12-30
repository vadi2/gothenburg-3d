// The restaurant and concert hall in Trädgårdsföreningen, 1998: a long flat box in battens of larch gone silver, shut towards the traffic on Nya Allén,
// all glass towards the park behind a veranda, whose outer side is a lattice ten metres high with climbers. Outline from the map; the street front, the
// lattice, terrace wall, fence and awnings are read off photos (looked at only), the height of the lattice and the depth of the veranda are published.
// Guesses: widths along the street front, the two ends, the slope of the roof, the depth of the terrace, where the climbers hang. The name, the letters and the
// banner are left out. Local frame: x along the house, Nya Allén at +z, the park at -z, y = 0 at the porch.
import { C, paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { LIT, ROOM, UNLIT, edges, rect } from './facade.js';

const SILVER = ['#7c7975', '#6d6a67', '#8a8782', '#747069'].map((h) => paint(h, 0)), GAP = paint('#3b3835', 0), POST = paint('#55514c', 0);
const LARCH = paint('#866b52', 'wood'), NEW = ['#a98760', '#9b7a55', '#b0906b'].map((h) => paint(h, 0)), DECK = paint('#867c71', 'wood');
const STEEL = paint('#33373a', 0), EDGE = paint('#b4b9ba', 0), UNIT = paint('#8d9192', 0), CANVAS = paint('#e3e2dc', 0), GREEN = paint('#2f6b4c', 0), LIME = paint('#a4a668', 0), BULB = paint('#ffe2ae', 42);
const ROCK = ['#726d67', '#807a72', '#666260', '#8b857c'].map((h) => paint(h, 'rubble')), CAP = paint('#a19c93', 'step'), LEAF = ['#4c6a34', '#5d7c40', '#3e592c', '#6c8448', '#7a4a34'].map((h) => paint(h, 0)), STALK = paint('#5f5344', 0);

const X = 32.8, Z0 = -12.7, Z1 = 12.8, GLASS = Z0 + 3.5, TOP = 10.2, TERRACE = -23, BAY = (2 * X) / 12;

/** The point `t` metres along a wall and `d` in front of it. */
const on = (e, t, d = 0) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len + e.n[0] * d, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len + e.n[1] * d];

/** Laths across a wall from `t0` to `t1`, each bay in its own shade; `holes` = [t0, t1, y0, y1] stay free. `both` = seen from behind too. */
function laths(f, e, t0, t1, y0, y1, holes, { pitch = 0.21, h = 0.13, d = 0.06, off = 0.02, shades = SILVER, bay = BAY, both = false, seed = 0 } = {}) {
  const N = [e.n[0], 0, e.n[1]], P = (t, y, k) => { const [x, z] = on(e, t, k); return [x, y, z]; };
  for (let i = 0, y = y0; y + h <= y1; i++, y = y0 + i * pitch) {
    let free = [[t0, t1]];
    for (const [a, b, c, g] of holes) if (y + h > c && y < g) free = free.flatMap(([u, v]) => [[u, Math.min(v, a)], [Math.max(u, b), v]].filter(([p, q]) => q - p > 0.05));
    for (const [u, v] of free) for (let a = u; a < v - 0.01;) {
      const b = Math.min(v, (Math.floor(a / bay + 1e-6) + 1) * bay), hex = shades[Math.floor(hash01(seed + i * 7.7 + a * 3.1) * shades.length)], k = off + d;
      f.quad(hex, P(a, y, k), P(b, y, k), P(b, y + h, k), P(a, y + h, k), N);
      f.quad(hex, P(a, y + h, off), P(b, y + h, off), P(b, y + h, k), P(a, y + h, k), [0, 1, 0]);
      f.quad(GAP, P(a, y, off), P(b, y, off), P(b, y, k), P(a, y, k), [0, -1, 0]);
      if (both) f.quad(hex, P(a, y, off), P(b, y, off), P(b, y + h, off), P(a, y + h, off), [-N[0], 0, -N[2]]);
      a = b;
    }
  }
}

/** Panes between dark steel bars, some lit at night. */
function glazing(f, e, t0, t1, ys, step, lit, seed = 0) {
  const n = Math.round((t1 - t0) / step), N = [e.n[0], 0, e.n[1]], P = (t, y, d) => { const [x, z] = on(e, t, d); return [x, y, z]; };
  for (let i = 0; i < n; i++) for (let k = 0; k + 1 < ys.length; k++) {
    const a = t0 + ((t1 - t0) * i) / n, b = t0 + ((t1 - t0) * (i + 1)) / n, hex = hash01(seed + Math.floor(i / 2) * 5.1 + (k >> 1) * 13.7) < lit ? (k ? LIT : ROOM) : UNLIT;
    f.quad(hex, P(a, ys[k], 0.02), P(b, ys[k], 0.02), P(b, ys[k + 1], 0.02), P(a, ys[k + 1], 0.02), N);
  }
  for (let i = 0; i <= n; i++) f.block(...on(e, t0 + ((t1 - t0) * i) / n), ...e.n, i % 4 ? 0.07 : 0.14, ys[0], ys.at(-1), i % 4 ? 0.07 : 0.12, STEEL);
  for (const y of ys) f.block(...on(e, (t0 + t1) / 2), ...e.n, t1 - t0, y - 0.04, y + 0.04, 0.08, STEEL);
}

function restaurant(p, f, drop) {
  const body = rect(-X, X, GLASS, Z1), [north, east, south, west] = edges(body);
  f.band(body, -drop, 0.12, 0.03, C.granite); f.walls(body, 0.12, TOP, GAP);
  street(p, f, drop, south); park(p, f, drop, north);
  for (const e of [east, west]) { // the ends: nothing but battens and a door each
    const t = e.len / 2, door = [t - 1.1, t + 1.1, 0, 2.5];
    laths(f, e, 0, e.len, 0.15, TOP - 0.1, [door], { seed: e.n[0] * 40 });
    f.window(...on(e, t), ...e.n, 0.05, 2, 2.3, { door: true, glass: paint('#4d4a46', 'wood'), bar: STEEL, frame: STEEL, fw: 0.08, out: 0.1, bars: [1, 0], fan: false });
  }
  // Flat roof of pale sheet over house and veranda, a pale metal edge, ventilation.
  const roof = rect(-X, X, Z0, Z1);
  f.quad(paint('#8896a0', 'copper'), ...roof.map(([x, z]) => [x, TOP + 0.06, z]), [0, 1, 0]); f.quad(LARCH, ...rect(-X, X, Z0, GLASS).map(([x, z]) => [x, TOP - 0.06, z]), [0, -1, 0]);
  f.band(roof, TOP - 0.08, TOP + 0.22, 0.12, EDGE); edges(roof).forEach((e) => f.back(...on(e, e.len / 2), ...e.n, e.len, TOP, TOP + 0.22, EDGE));
  for (const [x, z, w, d, h] of [[-19, 3, 7, 3.4, 1.5], [-8.5, 5.5, 3, 2.4, 1.1], [9, 2, 9, 3.6, 1.6], [22, 6, 3.2, 3.2, 1.2]]) { const r = rect(x - w / 2, x + w / 2, z - d / 2, z + d / 2); f.walls(r, TOP, TOP + h, UNIT); f.quad(UNIT, ...r.map(([a, b]) => [a, TOP + h, b]), [0, 1, 0]); f.band(r, TOP + h * 0.35, TOP + h * 0.7, 0.03, STEEL); }
  for (let i = 0; i < 9; i++) p.cyl(0.28, 0.28, 0.7, 10, UNIT, -28 + i * 6.9, TOP + 0.4, -4 + (i % 3) * 2.4);
}

function street(p, f, drop, e) {
  const R = (x0, x1) => [X - x1, X - x0]; // this wall runs against x
  const holes = [[...R(-31.4, -14.2), 0, 3.3], [...R(-25, -15.4), 3.8, 5.55], [...R(-14.6, -8), 3.2, 7.3], [...R(-4.6, 2.7), 0, 3.05], [...R(21.4, 25.5), 4.5, 7.15], [...R(20, 30.7), 1.15, 2.1]];
  laths(f, e, 0, e.len, 0.15, TOP - 0.1, holes);
  glazing(f, e, ...R(-31.4, -14.2), [0.12, 2.95], 1.45, 0.6, 3); glazing(f, e, ...R(-25, -15.4), [3.85, 5.5], 1.6, 0.4, 5);
  glazing(f, e, ...R(21.4, 25.5), [4.5, 7.15], 4.1, 0.9, 7); glazing(f, e, ...R(20, 27.6), [1.2, 2.05], 3.8, 0.6, 9);
  f.block(29.1, Z1, 0, 1, 3, 1.2, 2.05, 0.05, LIME);
  // Low canopy over the glass, blinds over the window above it.
  f.block(-22.8, Z1, 0, 1, 18.2, 3, 3.28, 2.3, POST); f.quad(LARCH, [-31.8, 2.99, Z1], [-13.8, 2.99, Z1], [-13.8, 2.99, Z1 + 2.25], [-31.8, 2.99, Z1 + 2.25], [0, -1, 0]);
  for (let i = 0; i < 4; i++) { const a = -24.9 + i * 2.4, b = a + 2.32; f.quad(EDGE, [a, 5.7, Z1 + 0.1], [b, 5.7, Z1 + 0.1], [b, 5.15, Z1 + 1.1], [a, 5.15, Z1 + 1.1], [0, 1, 0.5]); f.quad(EDGE, [a, 5.69, Z1 + 0.1], [b, 5.69, Z1 + 0.1], [b, 5.14, Z1 + 1.1], [a, 5.14, Z1 + 1.1], [0, -1, -0.5]); }
  // The box in fresh larch beside the porch, and one roof over both with a string of bulbs along its edge.
  const box = rect(-14.6, -8, Z1, Z1 + 2.1); f.walls(box, 3.28, 7, LARCH); f.quad(LARCH, ...box.map(([x, z]) => [x, 3.28, z]), [0, -1, 0]);
  for (let x = -14.4; x < -8; x += 0.3) f.block(x, Z1 + 2.1, 0, 1, 0.05, 3.28, 7, 0.03, LARCH);
  const lid = rect(-15.1, 3.4, Z1, Z1 + 3.5); f.walls(lid, 7, 7.36, POST); f.quad(LARCH, ...lid.map(([x, z]) => [x, 7, z]), [0, -1, 0]); f.quad(EDGE, ...lid.map(([x, z]) => [x, 7.36, z]), [0, 1, 0]);
  f.band(lid, 7.3, 7.4, 0.05, EDGE);
  for (let x = -14.9; x < 3.4; x += 0.32) p.box(0.07, 0.07, 0.07, BULB, x, 7.18, Z1 + 3.55);
  for (const x of [-15.15, 3.45]) for (let z = 0.3; z < 3.4; z += 0.32) p.box(0.07, 0.07, 0.07, BULB, x, 7.18, Z1 + z);
  // The porch: a lattice hung over the entrance on three sides, glass doors behind.
  const porch = rect(-4.6, 2.7, Z1, Z1 + 3), [, right, front, left] = edges(porch);
  for (const s of [front, right, left]) {
    laths(f, s, 0, s.len, 3.1, 7, [], { pitch: 0.36, h: 0.13, d: 0.07, both: true, seed: s.len }); f.block(...on(s, s.len / 2), ...s.n, s.len, 3, 3.1, 0.1, POST);
    for (const t of s === front ? [0.08, s.len / 2, s.len - 0.08] : [0.08, s.len / 2]) p.box(0.16, 7 + drop, 0.16, POST, on(s, t)[0], (7 - drop) / 2, on(s, t)[1]);
  }
  glazing(f, e, ...R(-1.4, 2.7), [0.05, 2.3, 3], 1.02, 1, 11); laths(f, e, ...R(-4.6, -1.4), 0.15, 3.05, [], { seed: 5 });
  f.block(-3, Z1, 0, 1, 1.1, 1, 2.3, 0.12, STEEL); f.block(-3, Z1, 0, 1, 0.94, 1.08, 2.22, 0.14, CANVAS); // a frame for bills, empty
  for (const x of [6, 10, 16.4, 28]) { p.box(0.06, 0.06, 0.7, STEEL, x, x === 28 ? 8.8 : 5, Z1 + 0.4); p.box(0.28, 0.26, 0.3, STEEL, x, x === 28 ? 8.7 : 4.95, Z1 + 0.8); } // floodlights on arms
  f.block(0, Z1, 0, 1, 2 * X, -drop, 0.05, 1.7, CAP); // the raised pavement along the house
}

function park(p, f, drop, e) {
  const gallery = [X + 16.4, X + 27.3]; // this wall runs with x
  // Glass up to the solid band of larch, a dark slit above it.
  glazing(f, e, 0.2, e.len - 0.2, [0.15, 2.2, 3.5, 5, 6.3], 1.366, 0.55, 21);
  f.block(0, GLASS, 0, -1, 2 * X, 6.34, 9.5, 0.1, LARCH);
  // Veranda: a deck, steel posts carrying the roof, the lattice.
  const out = edges(rect(-X, X, Z0, GLASS)), lattice = out[0], ends = [out[1], out[3]];
  f.quad(DECK, ...rect(-X, X, Z0, GLASS).map(([x, z]) => [x, 0.16, z]), [0, 1, 0]); f.band(rect(-X, X, Z0, GLASS), -drop, 0.16, 0.02, POST);
  for (let i = 0; i <= 12; i++) { const x = -X + 0.1 + ((2 * X - 0.2) * i) / 12; p.box(0.16, TOP - 0.2, 0.2, STEEL, x, TOP / 2, Z0 + 0.12); if (i % 3 === 0) p.box(0.1, 0.12, 3.4, STEEL, x, TOP - 0.25, Z0 + 1.8); }
  for (let i = 0; i < 48; i++) if (i % 4) { const t = (i * e.len) / 48, x = t - X, low = t > gallery[0] && t < gallery[1] ? 4.7 : 0.3; f.block(x, Z0 + 0.02, 0, -1, 0.06, low, TOP - 0.1, 0.05, POST); }
  laths(f, lattice, 0, lattice.len, 0.45, TOP - 0.12, [[...gallery, 0, 4.6]], { pitch: 0.335, h: 0.075, d: 0.05, off: 0.03, both: true });
  for (const s of ends) laths(f, s, 0.1, s.len, 0.45, TOP - 0.12, [], { pitch: 0.335, h: 0.075, d: 0.05, both: true });
  // The gallery on the upper floor, where the lattice is left open below.
  f.block(21.85, GLASS, 0, -1, 10.9, 3.2, 3.4, 3.3, POST);
  for (let i = 0; i <= 8; i++) p.box(0.04, 1, 0.04, STEEL, 16.4 + (i * 10.9) / 8, 3.9, Z0 + 0.25);
  for (const y of [3.65, 3.9, 4.15, 4.4]) p.box(10.9, 0.03, 0.03, STEEL, 21.85, y, Z0 + 0.25);
  climbers(p, f); terrace(p, f, drop);
}

/** Curtains of leaves hanging from the top of the lattice, thick above and ragged below. */
function climbers(p, f) {
  const rnd = (i) => hash01(i * 1.618 + 0.37);
  for (let k = 0, x = 15.6; x > -X + 1; k++) {
    const w = 1.5 + 2.1 * rnd(k), low = 1.6 + 4.2 * rnd(k + 50) ** 1.4, n = Math.round(w * (TOP - low) * 34), hue = Math.floor(rnd(k + 90) * 4);
    for (const s of [-0.3, 0.25]) p.limb([x - w / 2 + s * w, 0.2, Z0 - 0.1], [x - w / 2 + s * w * 0.6, TOP, Z0 - 0.12], 0.035, 0.02, STALK, 4);
    for (let i = 0; i < n; i++) {
      const v = rnd(k * 977 + i * 2.3) ** 1.25, q = rnd(k * 311 + i * 3.7) - 0.5, u = (q + 0.09 * Math.sin(v * 9 + k * 2.1 + q * 3)) * w * (1.12 - 0.35 * v), fall = (TOP - low) * (0.62 + 0.38 * Math.sin(q * 11 + k * 1.7) * Math.cos(q * 23 + k)), y = TOP + 0.1 - fall * v, bulge = 0.12 + 0.42 * rnd(i * 5.1 + k) * (1 - (2 * u / w) ** 2 * 0.8) * (1 - v * 0.5);
      const a = rnd(i * 7.3 + k) * 6.28, r = 0.11 + 0.09 * rnd(i * 9.1 + k), tilt = 0.12, hex = LEAF[rnd(i * 4.9 + k) < 0.04 ? 4 : (hue + Math.floor(rnd(i * 11.3 + k) * 2.4)) % 4], cx = x - w / 2 + u, cz = Z0 - bulge;
      const P = (q, l, o) => [cx + Math.cos(a + q) * l, y + Math.sin(a + q) * l, cz + o];
      f.quad(hex, P(0, r, -tilt), P(1.57, r * 0.7, 0), P(3.14, r, tilt * 0.6), P(4.71, r * 0.7, 0), [0, 0.35, -1]);
    }
    x -= w + (rnd(k + 20) < 0.3 ? 1.4 : -0.1);
  }
}

/** Outdoor serving: a wall of rough granite with a fence of laths, a pergola under canvas, striped awnings, a sail over the far end. */
function terrace(P0, F0, fall) {
  // It lies half a metre lower than the veranda: everything below is drawn from its own floor.
  const L = -0.45, lift = ([x, y, z]) => [x, y + L, z], drop = fall + L;
  const p = { box: (w, h, d, hex, x, y, z) => P0.box(w, h, d, hex, x, y + L, z), limb: (a, b, ...r) => P0.limb(lift(a), lift(b), ...r) };
  const f = { quad: (hex, a, b, c, d, dir) => F0.quad(hex, lift(a), lift(b), lift(c), lift(d), dir), block: (x, z, nx, nz, w, y0, y1, d, hex) => F0.block(x, z, nx, nz, w, y0 + L, y1 + L, d, hex), back: (x, z, nx, nz, w, y0, y1, hex) => F0.back(x, z, nx, nz, w, y0 + L, y1 + L, hex) };
  const yard = rect(-31, 31, TERRACE, Z0), [front, right, , left] = edges(yard), Y = 0.12;
  f.quad(DECK, ...yard.map(([x, z]) => [x, Y, z]), [0, 1, 0]);
  for (const s of [front, right, left]) {
    f.block(...on(s, s.len / 2, -0.45), ...s.n, s.len, -drop, 0.42, 0.42, GAP); f.back(...on(s, s.len / 2, -0.45), ...s.n, s.len, Y, 0.42, CAP);
    for (let t = 0, i = 0; t < s.len - 0.05; i++) { // one course of split blocks, none as wide or as proud as the next
      const w = Math.min(s.len - t, 0.55 + 0.75 * hash01(i * 3.3 + s.len)), q = (n) => 0.03 + 0.13 * hash01(i * 5.7 + n * 11.9 + s.len), N = [s.n[0], 0, s.n[1]], hex = ROCK[Math.floor(hash01(i * 9.1 + s.len) * 4)];
      const V = (u, y, d) => { const [x, z] = on(s, t + u, d); return [x, y, z]; }, c = V(w * (0.35 + 0.3 * q(9) * 6), -0.1 + q(8), q(0) + 0.05), ring = [V(0.02, -drop, 0), V(w - 0.02, -drop, 0), V(w - 0.02, 0.1, q(1)), V(w - 0.03, 0.4, q(2) * 0.6), V(0.03, 0.4, q(3) * 0.6), V(0.02, 0.05, q(4))];
      ring.forEach((a, k) => { const b = ring[(k + 1) % 6]; f.quad(hex, a, b, c, c, N); }); t += w;
    }
    f.block(...on(s, s.len / 2, -0.5), ...s.n, s.len, 0.42, 0.54, 0.62, CAP);
    laths(f, s, 0, s.len, 0.7, 2.1, [], { pitch: 0.19, h: 0.055, d: 0.035, off: -0.22, shades: NEW, bay: 2.6, both: true });
    for (let t = 0.1; t < s.len; t += 2.55) { const [x, z] = on(s, t, -0.3); p.box(0.09, 1.65, 0.09, NEW[1], x, 1.32, z); }
  }
  // Pergola: two rows of posts, beams, white canvas on a slope.
  const z0 = TERRACE + 0.9, z1 = TERRACE + 4.4, x0 = -14, x1 = 27;
  for (let i = 0; i <= 14; i++) { const x = x0 + ((x1 - x0) * i) / 14; for (const [z, h] of [[z0, 2.75], [z1, 3.3]]) p.box(0.12, h, 0.12, NEW[0], x, h / 2, z); p.limb([x, 2.78, z0 - 0.5], [x, 3.42, z1 + 0.3], 0.05, 0.05, NEW[1], 4); }
  for (const [z, h] of [[z0, 2.78], [z1, 3.32]]) p.box(x1 - x0 + 0.6, 0.14, 0.1, NEW[2], (x0 + x1) / 2, h, z);
  for (const [y, dir] of [[0, 1], [-0.02, -1]]) f.quad(CANVAS, [x0, 2.98 + y, z0 - 0.35], [x1 - 4, 2.98 + y, z0 - 0.35], [x1 - 4, 3.55 + y, z1 + 0.3], [x0, 3.55 + y, z1 + 0.3], [0, dir, -0.16 * dir]);
  for (const z of [z0 - 0.35, z1 + 0.3]) { const y = z < z1 ? 2.98 : 3.55; f.block((x0 + x1 - 4) / 2, z, 0, -1, x1 - x0 - 4, y - 0.05, y + 0.3, 0.03, CANVAS); f.back((x0 + x1 - 4) / 2, z, 0, -1, x1 - x0 - 4, y - 0.05, y + 0.3, CANVAS); }
  // Awnings along the lattice, a stripe of half a metre.
  for (let i = 0; i < 48; i++) { const a = -8 + i * 0.5, b = a + 0.5, hex = i % 2 ? GREEN : CANVAS, A = Z0 - 0.35, B = Z0 - 2.9; for (const [y, d] of [[0, 1], [-0.02, -1]]) f.quad(hex, [a, 3.5 + y, A], [b, 3.5 + y, A], [b, 2.75 + y, B], [a, 2.75 + y, B], [0, d, -0.3 * d]); for (const d of [-1, 1]) f.quad(hex, [a, 2.75, B], [b, 2.75, B], [b, 2.45, B], [a, 2.45, B], [0, 0, d]); }
  // Sail on two leaning masts.
  const m0 = [-29.5, 0, TERRACE + 1.2], t0 = [-30.4, 7, TERRACE + 0.2], c = [[-17.5, 3.2, TERRACE + 1], [-17.5, 3.2, Z0 - 1.2], [-29.6, 2.9, Z0 - 0.9]], K = 8;
  p.limb(m0, t0, 0.1, 0.08, C.steel, 8); for (const q of c) p.limb([q[0], 0, q[2]], q, 0.05, 0.05, C.steel, 6);
  const at = (u, v) => { const w = [(1 - u) * (1 - v), u * (1 - v), u * v, (1 - u) * v], q = [t0, ...c]; return [0, 1, 2].map((i) => w.reduce((s, k, j) => s + k * q[j][i], 0) - (i === 1 ? 2.2 * u * (1 - u) + 2.2 * v * (1 - v) : 0)); };
  for (let i = 0; i < K; i++) for (let k = 0; k < K; k++) for (const d of [1, -1]) f.quad(CANVAS, ...[[i, k], [i + 1, k], [i + 1, k + 1], [i, k + 1]].map(([a, b]) => { const q = at(a / K, b / K); return [q[0], q[1] - (d < 0 ? 0.02 : 0), q[2]]; }), [0, d, 0]);
  // Long tables with benches, and bay trees in tubs by the way in.
  for (let i = 0; i < 9; i++) for (const z of [TERRACE + 2.7, Z0 - 1.9]) { const x = -11.5 + i * 4.3; p.box(2, 0.06, 0.8, NEW[0], x, Y + 0.74, z); for (const s of [-1, 1]) { p.box(0.08, 0.72, 0.6, POST, x + s * 0.8, Y + 0.36, z); p.box(2, 0.05, 0.3, NEW[1], x, Y + 0.45, z + s * 0.68); for (const o of [-0.8, 0.8]) p.box(0.06, 0.43, 0.26, POST, x + o, Y + 0.21, z + s * 0.68); } }
}

export default [
  { name: 'Restaurant in Trädgårdsföreningen', at: [531.4, 307.3], origin: [531.375, 307.25], heading: 39.5, door: [0, 15.5], gates: false, fine: true,
    solids: [rect(-31, 31, TERRACE, Z0), rect(-4.7, -4.4, 15.5, 16), rect(2.5, 2.8, 15.5, 16)], build: restaurant },
];
