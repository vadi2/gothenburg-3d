// Two blocks of flats in Kvillebäcken that people know by their fronts.
// Cyklisten (2013), Rundbäcksgatan 1 to 5: pale plaster, 8, 7 and 6 floors stepping down to the west, stair bays to the yard with windows framed
// in ochre, olive and plum. After a photo of the yard on the pages of its engineers; the street side is a guess but for its balconies.
// Klätterträdet (2015), Borstbindaregatan 1 and 3: white over a grey stone foot, loggias with coloured walls, a grey block set on top, and a
// garden with a greenhouse on the roof of the low wing. After the builder's picture; its yard side is a guess.
// Roofs and steps of both: the city's aerial photo of 2025.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { rect } from './facade.js';
import { FELT, LOUVRE, onWall } from './on-wall.js';
import { body, leaves } from './planters.js';

const flat = (hex) => paint(hex, 0), UP = [0, 1, 0], DOWN = [0, -1, 0];
const FRAME = flat('#dfdfda'), DARK = flat('#33373a'), SLAB = flat('#cfcfca'), CAP = flat('#c9cbc9'), POST = flat('#9aa0a1'), FROST = flat('#d6dddd'), PIPE = flat('#d9dad7');

/** Wall from a to b, [x, z] each, that looks out to the right of the way from b to a: t runs from a. */
function side(f, a, b, seed, out) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / len, -(b[0] - a[0]) / len], s = n[0] * out[0] + n[1] * out[1] < 0 ? -1 : 1;
  return onWall(f, { a, b, len, n: [n[0] * s, n[1] * s] }, 0, seed);
}
/** Flat roof at `top` with its rim, over a ring that is convex. */
function roof(f, ring, top, hex, cap = CAP) {
  for (let i = 1; i + 1 < ring.length; i++) f.tri(hex, ...[ring[0], ring[i], ring[i + 1]].map(([x, z]) => [x, top - 0.35, z]), UP);
  const c = [0, 1].map((k) => ring.reduce((s, v) => s + v[k], 0) / ring.length);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], s = n[0] * (a[0] - c[0]) + n[1] * (a[1] - c[1]) < 0 ? -1 : 1;
    const P = (v, y, d) => [v[0] + n[0] * s * d, y, v[1] + n[1] * s * d], N = [n[0] * s, 0, n[1] * s];
    f.quad(cap, P(a, top, 0.05), P(b, top, 0.05), P(b, top, -0.3), P(a, top, -0.3), UP);
    f.quad(cap, P(a, top - 0.12, 0.05), P(b, top - 0.12, 0.05), P(b, top, 0.05), P(a, top, 0.05), N);
    f.quad(cap, P(a, top - 0.35, -0.3), P(b, top - 0.35, -0.3), P(b, top, -0.3), P(a, top, -0.3), N.map((v) => -v));
  });
}
/** Balcony with a front of frosted glass between posts. */
function balcony(f, w, t0, t1, y, d = 1.4, depth = 0) {
  const fine = f.fine ?? f, along = [w.P(1, 0, 0)[0] - w.P(0, 0, 0)[0], 0, w.P(1, 0, 0)[2] - w.P(0, 0, 0)[2]], back = w.N.map((v) => -v);
  w.box(SLAB, t0, t1, y - 0.18, y, depth, d);
  const run = (P, len, N) => { // glass seen from both sides, posts and rail in front of it
    for (const [M, o] of [[N, 0.012], [N.map((v) => -v), -0.012]]) f.quad(FROST, P(0, y + 0.08, o), P(len, y + 0.08, o), P(len, y + 1.02, o), P(0, y + 1.02, o), M);
    const n = Math.max(1, Math.round(len / 1.25));
    for (let i = 0; i <= n; i++) { const s = Math.min(len - 0.04, (len * i) / n); fine.quad(POST, P(s, y - 0.1, 0.03), P(s + 0.04, y - 0.1, 0.03), P(s + 0.04, y + 1.08, 0.03), P(s, y + 1.08, 0.03), N); }
    fine.quad(POST, P(0, y + 1.02, 0.035), P(len, y + 1.02, 0.035), P(len, y + 1.09, 0.035), P(0, y + 1.09, 0.035), N);
    fine.quad(POST, P(0, y + 1.09, 0.035), P(len, y + 1.09, 0.035), P(len, y + 1.09, -0.035), P(0, y + 1.09, -0.035), UP);
  };
  run((s, h, o) => w.P(t0 + s, h, d - 0.04 + o), t1 - t0, w.N, back);
  for (const [t, s] of [[t0 + 0.02, -1], [t1 - 0.02, 1]]) run((q, h, o) => w.P(t + o * s, h, depth + q), d - depth - 0.04, along.map((v) => v * s));
}
/** Window in a wall that has no hole: a frame on the plaster, the glass a little behind it. */
const light = (w, t0, t1, y0, y1, { frame = FRAME, n = 1, rails = [], lit = 0.42, widths = null, blinds = 0.3 } = {}) => w.pane(t0, t1, y0, y1, { depth: 0.02, d: 0.07, n, rails, frame, bar: 0.08, lit, widths, blinds });

/* ---- Cyklisten ---- */
const PALE = paint('#cac5bb', 'ochre'), PANEL = flat('#99937f'), FOOT = paint('#a5a19a', 'step'), OCHRE = flat('#a87d44'), OLIVE = flat('#706c45'), PLUM = flat('#453539');
const H = 2.9, S = 0.85; // storey, and sill above the floor

/** Coloured surround of one window or several above each other. */
const surround = (w, hex, t0, t1, y0, y1, m = 0.32) => w.box(hex, t0 - m, t1 + m, y0 - m, y1 + m, 0, 0.03);

/** The plain parts of the yard front between t0 and t1, `n` floors: a narrow window beside one with a panel, and a wide one over a panel. */
function yardColumns(w, n, pairs, wides) {
  for (let k = 0; k < n; k++) {
    const y = k * H + S + 0.1;
    for (const [t, way] of pairs) {
      const at = (a, b) => (way > 0 ? [t + a, t + b] : [t - b, t - a]);
      light(w, ...at(0, 0.6), y + 0.35, y + 1.5); w.box(PANEL, ...at(1.75, 2.55), y + 0.35, y + 1.5, 0, 0.03); light(w, ...at(1, 1.75), y + 0.35, y + 1.5);
    }
    for (const t of wides) {
      if (k) { w.box(PANEL, t, t + 2, y - 0.55, y, 0, 0.03); light(w, t, t + 2, y, y + 1.5, { n: 3 }); } else light(w, t, t + 2, 0.2, 2.35, { n: 2, rails: [0.9] });
    }
  }
}

/** A bay with the stairs: windows left and right on the floors, those of the stairs half a floor off between them.
 * `marks` = [colour, column 0 to 2, lowest and highest floor]; `door` = colour round the entrance. */
function stairBay(f, w, n, marks, door, low) {
  const L = w.len, cols = [[0.6, 2.3], [L / 2 - 0.55, L / 2 + 0.55], [L - 2.7, L - 0.7]], sill = (c, k) => (c === 1 ? k * H - 0.75 : k * H + S);
  w.quad(PALE, 0, L, 0.35, n * H + 0.5); w.box(FOOT, 0, L, low, 0.35, 0, 0.03);
  for (const [hex, c, a, b] of marks) surround(w, hex, ...cols[c], sill(c, a), sill(c, b) + (c === 1 ? 2.05 : 1.45), c === 1 ? 0.26 : 0.32);
  if (door) w.box(door, 0.35, L / 2 + 1.3, 0.1, 2.75, 0, 0.03);
  for (let k = 0; k < n; k++) {
    if (k || !door) light(w, ...cols[0], sill(0, k), sill(0, k) + 1.45, { n: 2 });
    light(w, ...cols[2], sill(2, k), sill(2, k) + 1.45, { n: 2 });
    if (k > (door ? 1 : 0)) light(w, ...cols[1], sill(1, k) + 0.02, sill(1, k) + 2.02, { lit: 0.9, blinds: 0 });
  }
  if (door) { light(w, 0.9, L / 2 + 0.7, 0.1, 2.35, { widths: [1, 0.9, 1], rails: [2], frame: flat('#8f9290'), lit: 1, blinds: 0 }); }
}

function cyklisten(p, f, drop) {
  const low = -drop, back = -1.4, street = -12.5, parts = [[-0.5, 23.2, 8], [23.2, 45.8, 7], [45.8, 67.15, 6]];
  const top = (n) => n * H + 0.5;
  // The yard front, z = -1.4, and the end that steps forward to z = 0
  const yard = (x0, x1, z, seed) => side(f, [x0, z], [x1, z], seed, [0, 1]);
  const plain = (w, n) => { w.quad(PALE, 0, w.len, 0.35, top(n)); w.box(FOOT, 0, w.len, low, 0.35, 0, 0.03); };
  const e1 = yard(15.2, 23.2, back, 5), m = yard(23.2, 45.8, back, 6), v = yard(45.8, 67.15, back, 7);
  for (const [w, n] of [[e1, 8], [m, 7], [v, 6]]) plain(w, n);
  yardColumns(e1, 8, [[0.8, 1]], [5.2]); yardColumns(m, 7, [[4.9, -1], [15.2, 1]], [0.5, 19.6]); yardColumns(v, 6, [[5.9, -1], [15.6, 1]], [0.6, 18.9]);
  const end = yard(-0.5, 15.2, 0, 8), half = end.len / 2;
  const left = side(f, [-0.5, 0], [half - 0.5, 0], 9, [0, 1]), right = side(f, [half - 0.5, 0], [15.2, 0], 10, [0, 1]);
  stairBay(f, left, 8, [[OCHRE, 0, 5, 6], [PLUM, 2, 3, 3], [OLIVE, 1, 2, 3]], null, low);
  stairBay(f, right, 8, [[OLIVE, 2, 6, 7], [OCHRE, 2, 2, 3], [OLIVE, 0, 4, 4], [OCHRE, 0, 6, 6]], OLIVE, low);
  const out = side(f, [15.2, 0], [15.2, back], 11, [1, 0]); plain(out, 8);
  for (const [x0, x1, marks, door, seed] of [[29.2, 37.6, [[OLIVE, 0, 3, 4], [OLIVE, 1, 2, 3], [OCHRE, 2, 4, 4], [PLUM, 2, 1, 1]], OCHRE, 12], [52.4, 60.8, [[OCHRE, 0, 1, 2], [PLUM, 1, 4, 4], [OLIVE, 2, 3, 3]], OLIVE, 13]]) {
    stairBay(f, yard(x0, x1, back + 1.6, seed), 5, marks, door, low);
    for (const [x, s] of [[x0, -1], [x1, 1]]) plain(side(f, [x, back], [x, back + 1.6], seed + 5, [s, 0]), 5);
    roof(f, rect(x0, x1, back - 0.2, back + 1.6), top(5), FELT, DARK);
    p.box(0.09, top(5), 0.09, PIPE, x0 - 0.12, top(5) / 2, back + 0.1);
  }
  // Ends and the street front
  parts.forEach(([x0, x1, n], i) => {
    const deep = i ? street : -14, z1 = back, w = side(f, [x0, deep], [x1, deep], 20 + i, [0, -1]); plain(w, n);
    const c = [11.5, 33.8 - x0, 56.3 - x0][i]; // the stairs
    for (let k = 0; k < n; k++) {
      const y = k * H;
      if (k) light(w, c - 0.6, c + 0.6, y + S, y + S + 1.45, { lit: 0.9, blinds: 0 });
      else { surround(w, [OLIVE, OCHRE, OLIVE][i], c - 1.1, c + 1.1, 0.4, 2.35, 0.3); light(w, c - 1.1, c + 1.1, 0.1, 2.35, { n: 2, rails: [2], frame: flat('#8f9290'), lit: 1, blinds: 0 }); }
      for (const s of [-1, 1]) {
        const at = (a, b) => (s < 0 ? [c - b, c - a] : [c + a, c + b]);
        light(w, ...at(2.2, 3.7), y + S, y + S + 1.45, { n: 2 });
        light(w, ...at(5, 7.4), y + 0.12, y + 2.3, { widths: [1, 1.4, 1.4] }); light(w, ...at(8.3, 9.5), y + S, y + S + 1.45);
        if (k) balcony(f, w, ...at(4.6, 9.9), y + 0.05, 1.5);
      }
    }
    for (const t of [0.35, w.len - 0.35]) p.box(0.09, top(n), 0.09, PIPE, x0 + t, top(n) / 2, deep - 0.08);
    // The gables, and what shows of them over the lower neighbour
    if (!i) { const g = side(f, [x0, 0], [x0, deep], 30, [-1, 0]); plain(g, n); for (let k = 0; k < n; k++) { light(g, 2, 3.6, k * H + S, k * H + S + 1.45, { n: 2 }); light(g, 6.4, 7, k * H + S, k * H + S + 1.45); light(g, 10, 12, k * H + S, k * H + S + 1.45, { n: 2 }); } }
    const g = side(f, [x1, z1], [x1, deep], 33 + i, [1, 0]);
    if (i < 2) { g.quad(PALE, 0, g.len, top(n - 1) - 0.4, top(n)); if (!i) g.quad(PALE, g.len - 1.5, g.len, low, top(n)); }
    else { plain(g, n); for (let k = 0; k < n; k++) { light(g, 2, 3.6, k * H + S, k * H + S + 1.45, { n: 2 }); light(g, 8, 9.4, k * H + S, k * H + S + 1.45); } }
    roof(f, rect(x0, x1, deep, z1), top(n), FELT);
    if (!i) roof(f, rect(x0, 15.2, z1 - 0.25, 0), top(n), FELT);
    const at = x0 + c;
    p.box(3, 1.7, 4.4, PIPE, at, top(n) + 0.4, -7); p.box(3.1, 0.1, 4.5, LOUVRE, at, top(n) + 1.3, -7);
    p.cyl(0.32, 0.32, 3.1, 12, POST, at - 0.6, top(n) + 1, -3.4); p.cyl(0.5, 0.36, 0.5, 12, POST, at - 0.6, top(n) + 2.7, -3.4); // the steel flue
  });
}

/* ---- Klätterträdet ---- */
const WHITE = paint('#dedfdc', 'ochre'), GREY = paint('#8d8e90', 'ochre'), STONE = paint('#9a9c9e', 'step'), JOINT = flat('#808385'), TEAL = flat('#83a19d'), WALLS = ['#b8924a', '#79393c', '#86a09c', '#777a50'].map(flat), CEIL = flat('#b9bab7');
const G = 3.4, K = 2.9, LOW = 5, eaves = (n) => G + (n - 1) * K, storey = (k) => (k ? G + (k - 1) * K : 0.3);

/** A front with holes for the loggias. `cols` = [t0, t1, 'l' loggia, 'w' window, 'd' door to a balcony, 's' shop, 'e' entrance]; floors k0 to k1. */
function openFront(f, w, hex, k0, k1, top, cols, low, seed) {
  const [a, b] = [k0 ? storey(k0) : 0.3, top], holes = cols.filter((c) => c[2] === 'l');
  for (let k = k0; k < k1; k++) {
    const y = storey(k), y0 = k === k0 ? a : y, y1 = k === k1 - 1 ? b : storey(k + 1), skin = k ? hex : STONE, h1 = storey(k + 1) - 0.42;
    w.grid(skin, y0, y1, holes, [[y + 0.02, h1]], (t0, t1, lo, hi, c) => {
      const d = -1.7, P = w.P, along = [P(1, 0, 0)[0] - P(0, 0, 0)[0], 0, P(1, 0, 0)[2] - P(0, 0, 0)[2]], mid = (t0 + t1) / 2, pick = (q) => WALLS[Math.floor(hash01(seed + k * 7.3 + c * 3.1 + q * 11.7) * 4)];
      f.quad(SLAB, P(t0, lo, d), P(t1, lo, d), P(t1, lo, 0), P(t0, lo, 0), UP); f.quad(CEIL, P(t0, hi, d), P(t1, hi, d), P(t1, hi, 0), P(t0, hi, 0), DOWN);
      const halves = t1 - t0 > 5.5 ? [[t0, mid], [mid, t1]] : [[t0, t1]];
      for (const [q, [l, r]] of halves.entries()) {
        const wall = pick(q);
        f.quad(wall, P(l, lo, d), P(r, lo, d), P(r, hi, d), P(l, hi, d), w.N);
        for (const [t, s] of [[l, 1], [r, -1]]) { const o = t + (halves.length > 1 && t === mid ? s * 0.05 : 0); f.quad(t === mid ? TEAL : wall, P(o, lo, d), P(o, lo, 0), P(o, hi, 0), P(o, hi, d), along.map((v) => v * s)); }
        w.pane(l + 0.4, l + 1.35, lo + 0.03, lo + 2.15, { depth: 0.02, d: d + 0.05, frame: DARK, bar: 0.08, lit: 0.5 }); w.pane(l + 1.6, r - 0.35, lo + 0.75, lo + 2.15, { depth: 0.02, d: d + 0.05, frame: DARK, bar: 0.08, lit: 0.5 });
      }
      if (halves.length > 1) f.quad(TEAL, P(mid - 0.05, lo, 0), P(mid + 0.05, lo, 0), P(mid + 0.05, hi, 0), P(mid - 0.05, hi, 0), w.N);
      balcony(f, w, t0 - 0.05, t1 + 0.05, lo + 0.02, 0.28);
    });
    for (const [t0, t1, what] of cols) {
      if (what === 'w') { const [y2, y3] = k ? [y + 0.8, y + 2.3] : [y + 0.7, y + 2.4]; t1 - t0 > 2 ? light(w, t0, t1, y2, y3, { frame: DARK, widths: [0.8, 1.5, 0.8] }) : light(w, t0, t1, y2, y3, { frame: DARK, widths: [1, 0.35] }); }
      if (what === 'd') { light(w, t0, t0 + 1.5, y + 0.1, y + 2.3, { frame: DARK, n: 2 }); light(w, t0 + 2, t1, y + 0.8, y + 2.3, { frame: DARK }); if (k) balcony(f, w, t0 - 0.4, t0 + 2.6, y + 0.05); }
      if (what === 's' && !k) light(w, t0, t1, 0.12, 2.9, { frame: DARK, n: 2, rails: [2.3], lit: 1, blinds: 0 });
      if (what === 'e' && !k) { light(w, t0, t1, 0.1, 2.75, { frame: DARK, widths: [1, 1.1, 0.7], rails: [2.2], lit: 1, blinds: 0 }); w.box(PIPE, t0 - 0.6, t1 + 2.2, 2.95, 3.1, 0, 1.5); }
    }
  }
  if (k0) return;
  w.box(STONE, 0, w.len, low, 0.3, 0, 0.03, false);
  for (let y = 0.75; y < G - 0.2; y += 0.45) { // courses of the stone foot, between the holes
    let t = 0;
    for (const c of [...cols.filter((q) => 'lse'.includes(q[2])), [w.len, w.len]]) { if (c[0] > t) (f.fine ?? f).quad(JOINT, w.P(t, y, 0.004), w.P(c[0], y, 0.004), w.P(c[0], y + 0.018, 0.004), w.P(t, y + 0.018, 0.004), w.N); t = c[1]; }
  }
}

/** Roof garden of the wing. u = m along the west front from the corner, v = m in from it. */
function garden(p, f, floor) {
  const near = f.fine ?? f, U = [-0.269, -0.963], V = [0.963, -0.269], P = (u, v, y) => [U[0] * u + V[0] * v, floor + y, U[1] * u + V[1] * v];
  const D = { u: [U[0], 0, U[1]], v: [V[0], 0, V[1]] }, minus = (n) => n.map((q) => -q);
  const box = (g, hex, u0, u1, v0, v1, y0, y1, lid = hex) => {
    g.quad(lid, P(u0, v0, y1), P(u1, v0, y1), P(u1, v1, y1), P(u0, v1, y1), UP);
    for (const [v, n] of [[v0, minus(D.v)], [v1, D.v]]) g.quad(hex, P(u0, v, y0), P(u1, v, y0), P(u1, v, y1), P(u0, v, y1), n);
    for (const [u, n] of [[u0, minus(D.u)], [u1, D.u]]) g.quad(hex, P(u, v0, y0), P(u, v1, y0), P(u, v1, y1), P(u, v0, y1), n);
  };
  const EARTH = flat('#5a4c3e'), RIM = flat('#8b7a64'), PLANK = paint('#a89680', 'wood'), GREENS = ['#4f6335', '#62773f', '#718448'].map(flat), GLASS = flat('#a9bfc2'), LAWN = flat('#5f7a3a');
  f.quad(PLANK, P(24, 2.2, 0.06), P(34, 2.2, 0.06), P(34, 9.4, 0.06), P(24, 9.4, 0.06), UP);
  // Beds along the edges, full of shrubs that show over the rim from the street
  const beds = [[1, 34, 0.45, 1.65], [16, 34, 10, 11.2], [0.9, 2.1, 2.2, 11.5]];
  beds.forEach(([u0, u1, v0, v1], b) => {
    box(f, RIM, u0, u1, v0, v1, 0, 0.5, EARTH);
    const long = u1 - u0 > v1 - v0, len = long ? u1 - u0 : v1 - v0, n = Math.floor(len / 1.25);
    for (let i = 0; i < n; i++) {
      const h = hash01(b * 31 + i * 7.7), t = (len * (i + 0.5)) / n, o = P(long ? u0 + t : (u0 + u1) / 2, long ? (v0 + v1) / 2 : v0 + t, 0.45), r = 0.45 + 0.35 * h, tall = 0.9 + 1.5 * h * h, at = (k) => r * Math.sqrt(Math.max(0, 1 - (k * 1.7 - 0.8) ** 2));
      if (h < 0.12) continue;
      body(f, o, tall, at, [0.03, 0.4, 0.75, 0.98], GREENS[i % 3]); leaves(f, 110, o, tall, at, 0.24, GREENS, b * 97 + i * 13);
    }
  });
  // The greenhouse: glass over a low wall, ribs of steel, a ridge
  const [g0, g1, h0, h1] = [13.5, 20, 3.2, 8], rib = (a, b) => p.limb(a, b, 0.035, 0.035, FRAME, 4), mid = (h0 + h1) / 2;
  box(f, GLASS, g0, g1, h0, h1, 0, 2.1);
  for (const [v, s] of [[h0, -1], [h1, 1]]) f.quad(GLASS, P(g0, v, 2.1), P(g1, v, 2.1), P(g1, mid, 3.3), P(g0, mid, 3.3), [V[0] * s * 0.5, 0.85, V[1] * s * 0.5]);
  for (const [u, n] of [[g0, minus(D.u)], [g1, D.u]]) f.tri(GLASS, P(u, h0, 2.1), P(u, h1, 2.1), P(u, mid, 3.3), n);
  for (let i = 0; i <= 8; i++) { const u = g0 + ((g1 - g0) * i) / 8; for (const v of [h0, h1]) { rib(P(u, v, 0), P(u, v, 2.1)); rib(P(u, v, 2.1), P(u, mid, 3.32)); } }
  for (const [v, y] of [[h0, 2.1], [h1, 2.1], [mid, 3.32]]) rib(P(g0, v, y), P(g1, v, y));
  // Huts of the stairs and the common room, a lawn, tables on the planks
  box(f, GREY, 7, 12.2, 3.4, 8.4, 0, 3, FELT); box(f, GREY, 2.6, 6.8, 6.6, 10.6, 0, 3.4, FELT);
  f.quad(DARK, P(8, 3.37, 0.05), P(11.4, 3.37, 0.05), P(11.4, 3.37, 2.4), P(8, 3.37, 2.4), minus(D.v));
  box(f, LAWN, 2.8, 6.4, 11, 13.6, 0, 0.12);
  for (let i = 0; i < 4; i++) {
    const u = 25.4 + 2.2 * i, v = i % 2 ? 7.4 : 4.2;
    box(near, PLANK, u - 0.4, u + 0.4, v - 0.95, v + 0.95, 0.68, 0.74); box(near, DARK, u - 0.05, u + 0.05, v - 0.7, v + 0.7, 0.06, 0.68);
    for (const s of [-0.75, 0.75]) box(near, PLANK, u + s - 0.17, u + s + 0.17, v - 0.95, v + 0.95, 0.4, 0.46);
  }
}

function klattertradet(p, f, drop) {
  const low = -drop, end = 59.85, a = 14.4, b = 38.3, low5 = eaves(LOW) + 0.9, grey = eaves(7) + 0.5, high = eaves(8) + 0.6;
  // Street: the low part and the foot of the grey block in one front, then the high end
  const s = side(f, [0, 0], [b, 0], 41, [0, 1]);
  const cols = [[2.1, 4.6, 'w'], [5.9, 12.9, 'l'], [13.6, 14.9, 'w'], [15.5, 16.8, 'w'], [18, 23.4, 'l'], [24.2, 25.5, 'w'], [26.1, 27.4, 'w'], [28.6, 34, 'l'], [34.8, 36.1, 'w'], [36.6, 37.7, 'w']];
  openFront(f, s, WHITE, 1, LOW, low5, cols, low, 3);
  openFront(f, s, WHITE, 0, 1, G, [[2.4, 4.3, 's'], [5.9, 8.9, 'e'], ...cols.slice(2)], low, 5);
  const t = side(f, [b, 0], [end, 0], 43, [0, 1]);
  const tall = [[0.7, 1.9, 'w'], [3, 8.4, 'l'], [9.2, 10.5, 'w'], [11.1, 12.4, 'w'], [13.4, 18.8, 'l'], [19.6, 20.8, 'w']];
  openFront(f, t, WHITE, 1, 8, high, tall, low, 9);
  openFront(f, t, WHITE, 0, 1, G, [[0.7, 1.9, 'w'], [3, 6, 'e'], ...tall.slice(2)], low, 11);
  for (const [x, y] of [[5.3, low5], [17.4, low5], [28, low5], [b + 2.45, high], [b + 12.9, high]]) p.box(0.13, y - 0.6, 0.13, PIPE, x, (y - 0.6) / 2, 0.09);
  // The grey block on top, a step back
  const q = side(f, [a, -0.9], [b, -0.9], 45, [0, 1]);
  q.quad(GREY, 0, q.len, eaves(LOW), grey);
  for (const k of [5, 6]) for (const c of [2, 13.2]) {
    const y = storey(k);
    light(q, c - 1.2, c + 0.1, y + 0.8, y + 2.3, { frame: DARK, widths: [1, 0.35] }); light(q, c + 1.2, c + 3, y + 0.1, y + 2.3, { frame: DARK, n: 2 }); light(q, c + 3.5, c + 5.4, y + 0.1, y + 2.3, { frame: DARK, n: 2 });
    light(q, c + 6.9, c + 8.1, y + 0.8, y + 2.3, { frame: DARK, widths: [1, 0.35] }); balcony(f, q, c + 0.9, c + 5.9, y + 0.05, 1.5);
  }
  f.quad(CAP, [a, low5, -0.9], [b, low5, -0.9], [b, low5, 0], [a, low5, 0], UP);
  // West front of the wing with its balconies, the north end, the yard
  const W = [[0, 0], [-9.42, -33.74], [2.63, -35.04], [2.43, -28.03], [6.8, -12]], west = side(f, W[0], W[1], 47, [-1, 0]), step = west.len / 4;
  const stacks = [0, 1, 2, 3].flatMap((i) => [[step * i + 2.2, step * i + 5.4, 'd'], [step * i + 6.8, step * i + 8.1, 'w']]);
  openFront(f, west, WHITE, 0, LOW, low5, stacks, low, 15);
  for (const i of [0, 1, 2, 3]) { const [x, , z] = west.P(step * i + 1.1, 0, 0.09); p.box(0.13, low5 - 0.6, 0.13, PIPE, x, (low5 - 0.6) / 2, z); }
  const plain = (w, k0, n, top, hex) => { // windows two and two
    w.quad(hex, 0, w.len, k0 ? storey(k0) : 0.3, top); if (!k0) w.box(STONE, 0, w.len, low, 0.3, 0, 0.03);
    for (let m = Math.max(1, Math.round(w.len / 4.6)), i = 0; i < m; i++) for (let k = k0; k < n; k++) { const c = (w.len * (i + 0.5)) / m, wide = i % 2 ? 0.95 : 0.65; if (!k && w.len > 6 && i === m >> 1) light(w, c - 0.9, c + 0.9, 0.1, 2.5, { frame: DARK, widths: [1, 0.6], rails: [2.1], lit: 1, blinds: 0 }); else if (w.len > 3) light(w, c - wide, c + wide, storey(k) + 0.8, storey(k) + 2.3, { frame: DARK, n: i % 2 ? 2 : 1 }); }
  };
  plain(side(f, W[1], W[2], 51, [0, -1]), 0, LOW, low5, WHITE); plain(side(f, W[2], W[3], 52, [1, 0]), 0, LOW, low5, WHITE); plain(side(f, W[3], W[4], 53, [1, 0]), 0, LOW, low5, WHITE);
  plain(side(f, [6.8, -12], [a, -12], 54, [0, -1]), 0, LOW, low5, WHITE);
  plain(side(f, [a, -12], [b, -12], 55, [0, -1]), 0, LOW, eaves(LOW), WHITE); plain(side(f, [a, -12], [b, -12], 56, [0, -1]), 5, 7, grey, GREY);
  plain(side(f, [b, -12], [46.7, -12], 57, [0, -1]), 0, 8, high, WHITE); plain(side(f, [46.7, -12], [46.7, -14], 58, [-1, 0]), 0, 8, high, WHITE); plain(side(f, [46.7, -14], [end, -14], 59, [0, -1]), 0, 8, high, WHITE);
  plain(side(f, [end, 0], [end, -14], 60, [1, 0]), 0, 8, high, WHITE);
  side(f, [a, -0.9], [a, -12], 61, [-1, 0]).quad(GREY, 0, 11.1, eaves(LOW), grey); side(f, [b, 0], [b, -12], 62, [-1, 0]).quad(WHITE, 0, 12, eaves(LOW), high);
  // Roofs: slabs on the wing, felt on the others
  const SLABS = paint('#a19c92', 'step');
  for (const ring of [[W[0], W[1], W[2], W[3], W[4]], [W[0], W[4], [a, -12], [a, 0]]]) for (let i = 1; i + 1 < ring.length; i++) f.tri(SLABS, ...[ring[0], ring[i], ring[i + 1]].map(([x, z]) => [x, eaves(LOW) + 0.05, z]), UP);
  for (const [v, w, o] of [[W[0], W[1], [-1, 0]], [W[1], W[2], [0, -1]], [W[2], W[3], [1, 0]], [W[3], W[4], [1, 0]], [W[4], [a, -12], [0, -1]], [W[0], [a, 0], [0, 1]]]) {
    const r = side(f, v, w, 1, o), inner = r.N.map((n) => -n);
    r.ledge(CAP, 0, r.len, low5, -0.28, 0.05); r.box(CAP, 0, r.len, low5 - 0.1, low5, 0, 0.05);
    f.quad(WHITE, r.P(0, eaves(LOW), -0.28), r.P(r.len, eaves(LOW), -0.28), r.P(r.len, low5, -0.28), r.P(0, low5, -0.28), inner);
  }
  garden(p, f, eaves(LOW) + 0.05);
  roof(f, rect(a, b, -12, -0.9), grey, FELT); roof(f, rect(b, 46.7, -12, 0), high, FELT); roof(f, rect(46.7, end, -14, 0), high, FELT);
  p.box(3.2, 1.8, 3, GREY, 49.5, high + 0.5, -8); p.box(1.2, 0.9, 1.2, LOUVRE, 27, grey, -6); p.box(1.2, 0.9, 1.2, LOUVRE, 42, high, -5);
}

export default [
  { name: 'Cyklisten, Rundbäcksgatan', at: [-1083, -1776], origin: [-1049.5, -1782.3], heading: 177.8, door: [34, 1.5], fine: true, build: cyklisten,
    solids: [rect(29.2, 37.6, -1.4, 0.2), rect(52.4, 60.8, -1.4, 0.2)] },
  { name: 'Klätterträdet, Borstbindaregatan', at: [-1084, -1563], also: [[-1115, -1564]], origin: [-1118.3, -1558.1], heading: -2.4, door: [7, 1.5], fine: true, build: klattertradet },
];
