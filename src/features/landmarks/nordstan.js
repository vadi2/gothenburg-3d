// Nordstan (1965-75 and older): on the map one outline of 58,500 m², in the street a dozen houses round glazed streets.
// Each house stands on its real plot with its own height, cladding and storeys. Read off photos of the canal front, Östra
// Hamngatan and the corner at the square, and the city's plan for Nordstan and Hotel Eggers (floors, materials, years).
// The hotel over Postgatan's east end is the only front without a source: a plain one of its time.
// The outline stays in the list of buildings (`keep`), so collisions, shops and the indoor streets of passages.js work as before.
import { paint } from '../../core/landmark-kit.js';
import { hash01, pointInRing } from '../../core/geo.js';
import { LIT, ROOM, UNLIT, edges } from './facade.js';

const slabs = 66; // kind 2 with sawn, veined slabs
const stone = (hex) => paint(hex, slabs), cast = (hex) => paint(hex, 'step'), plaster = (hex) => paint(hex, 'ochre'), metal = (hex) => paint(hex, 'copper'), brick = (hex) => paint(hex, 'brick'), flat = (hex) => paint(hex, 0);
const FELT = paint('#6b6d6c', 'roofing'), BLIND = paint('#a7adab', 'pane'), SHOP = paint('#3a4549', 'paneLit'), DARK = flat('#26292b'), STEEL = flat('#4a4f51'), PLANT = flat('#8b908f'), LOUVRE = flat('#5b6061');
const VERDIGRIS = metal('#86b09d'), SEAM = flat('#25272a'), UP = [0, 1, 0], DOWN = [0, -1, 0];

// The site's axes follow the streets: +x along Postgatan to the east, +z along Östra Hamngatan to the canal.
const ORIGIN = [130, -150], HEADING = 15.9, C = Math.cos((HEADING * Math.PI) / 180), S = Math.sin((HEADING * Math.PI) / 180);
const L = ([x, z]) => { const a = x - ORIGIN[0], b = z - ORIGIN[1]; return [a * C - b * S, a * S + b * C]; };
const plot = (...v) => v.map(L);

// Where the indoor streets come out, see passages.js: 5 m wide, 3.8 m high.
const GATES = plot([83.9, -317.3], [47.7, -97.4], [243.9, -153.6], [87, -49.4], [214.6, -88.4], [169.5, -14.3], [95.2, -224.1], [135.6, -240.6]);

const PLOTS = {
  bank: plot([16.5, -212.3], [-5.9, -296], [25.3, -303.8], [31.7, -304.9], [52.9, -222.8]),
  cars: plot([52.9, -222.8], [31.7, -304.9], [76.9, -315.6], [96.8, -321.2], [140.2, -332.1], [145.2, -331.6], [148.5, -330.1], [152.3, -326.2], [154.7, -316.3], [157.3, -316.9], [187.1, -262.6], [173.6, -259.3], [173.9, -258.1], [133.8, -247.1], [93, -234.4]),
  cast: plot([46.3, -105], [18.8, -201.6], [96.3, -222.6], [121.9, -130]),
  marble: plot([62.9, -46.4], [49.1, -95.2], [133.6, -118.7], [146.2, -73]),
  thule: plot([79.6, 13.8], [65.5, -37.4], [94.6, -46.4], [109.5, 7.3], [85.8, 14.3], [85.2, 12.2]),
  terrazzo: plot([109.5, 7.3], [94.6, -46.4], [115.4, -53.3], [131, 1]),
  paleWest: plot([131, 1], [115.4, -53.3], [150.3, -64.2], [164.8, -13.2], [163.8, -10]),
  paleEast: plot([174.9, -12.7], [174.3, -15.5], [160, -67.4], [178.5, -73.4], [193.2, -17.6]),
  bronze: plot([193.2, -17.6], [178.5, -73.4], [204, -81.5], [219.4, -25.9]),
  white: plot([219.4, -25.9], [204, -81.5], [221, -86.4], [236, -30.7]),
  pink: plot([236, -30.7], [221, -86.4], [232, -89.8], [247, -33.9]),
  chemist: plot([247, -33.9], [232, -89.8], [263.1, -99.3], [275, -64.1], [281, -44]),
  hotel: plot([143.5, -121], [244.9, -150.5], [260.3, -105.6], [213.4, -92.1], [156.5, -75.7]),
  femman: plot([147, -133.5], [121.9, -226.6], [137, -234.2], [177.4, -245.3], [193.3, -250.1], [199.9, -236.9], [214.8, -210.1], [211.9, -208.7], [215.7, -200.8], [219, -202.4], [240.1, -164.4], [241.5, -160.3]),
};

/** Tools for a wall `e` (see edges) with the pavement at `g`: t = m along it, y = m above the pavement, d = m out of it.
 * `far` = seen from the air at most: windows are only glass. */
function onWall(f, e, g, seed, far = false) {
  const ux = (e.b[0] - e.a[0]) / e.len, uz = (e.b[1] - e.a[1]) / e.len, N = [e.n[0], 0, e.n[1]], A = [ux, 0, uz], Z = [-ux, 0, -uz];
  const P = (t, y, d) => [e.a[0] + ux * t + e.n[0] * d, g + y, e.a[1] + uz * t + e.n[1] * d];
  let count = 0;
  const fine = f.fine ?? f, thin = (hex, t0, t1, y0, y1, d) => { if (t1 - t0 > 0.01) fine.quad(hex, P(t0, y0, d), P(t1, y0, d), P(t1, y1, d), P(t0, y1, d), N); }; // frames, reveals and blinds: no shadow of their own
  const layer = (d) => (d > 0.001 && d < 0.31 ? fine : f); // so are thin things on the wall
  const w = {
    len: e.len, P, N,
    quad(hex, t0, t1, y0, y1, d = 0) { if (t1 - t0 > 0.01 && y1 - y0 > 0.01) layer(d).quad(hex, P(t0, y0, d), P(t1, y0, d), P(t1, y1, d), P(t0, y1, d), N); },
    ledge(hex, t0, t1, y, d0, d1, dir = UP) { layer(d1).quad(hex, P(t0, y, d0), P(t1, y, d0), P(t1, y, d1), P(t0, y, d1), dir); },
    /** Box from depth d0 out to d1. No back. */
    box(hex, t0, t1, y0, y1, d0, d1, ends = true) {
      w.quad(hex, t0, t1, y0, y1, d1); w.ledge(hex, t0, t1, y1, d0, d1); w.ledge(hex, t0, t1, y0, d0, d1, DOWN);
      if (ends) for (const [t, dir] of [[t0, Z], [t1, A]]) layer(d1).quad(hex, P(t, y0, d0), P(t, y0, d1), P(t, y1, d1), P(t, y1, d0), dir);
    },
    /** A hole in the wall: reveals, `n` panes between mullions, now and then a blind half down. */
    pane(t0, t1, y0, y1, { depth = 0.22, n = 1, rails = [], frame = STEEL, reveal = null, lit = 0.35, shop = false, bar = 0.05, d = 0, blinds = 0.3, widths = null } = {}) {
      const g0 = d - depth;
      if (far) { const h = hash01(seed * 7919 + 31 * count++); w.quad(h < 0.2 ? BLIND : h < 0.3 ? ROOM : UNLIT, t0, t1, y0, y1, d); return; }
      if (reveal) {
        for (const [y, dir] of [[y0, UP], [y1, DOWN]]) fine.quad(reveal, P(t0, y, g0), P(t1, y, g0), P(t1, y, d), P(t0, y, d), dir);
        for (const [t, dir] of [[t0, A], [t1, Z]]) fine.quad(reveal, P(t, y0, g0), P(t, y0, d), P(t, y1, d), P(t, y1, g0), dir);
      }
      const at = [0]; // where the mullions are
      if (widths) { const sum = widths.reduce((a, b) => a + b, 0); let s = 0; for (const q of widths) at.push((s += q) / sum); } else for (let i = 1; i <= n; i++) at.push(i / n);
      for (let i = 0; i + 1 < at.length; i++) {
        const a = t0 + (t1 - t0) * at[i], b = t0 + (t1 - t0) * at[i + 1], h = hash01(seed * 7919 + 31 * count++), h2 = hash01(seed * 613 + 57 * count);
        w.quad(shop ? SHOP : h < lit ? (h < lit * 0.4 ? LIT : ROOM) : UNLIT, a, b, y0, y1, g0);
        if (!shop && h2 < blinds) thin(BLIND, a, b, y1 - (y1 - y0) * (h2 < blinds * 0.4 ? 1 : 0.3 + 1.2 * h2), y1, g0 + 0.012);
      }
      const c = bar / 2, o = g0 + 0.05;
      at.forEach((q, i) => { const t = t0 + (t1 - t0) * q, l = i ? t - c : t, r = i < at.length - 1 ? t + c : t; thin(frame, i ? l - (i === at.length - 1 ? c : 0) : t, i ? r : t + bar, y0, y1, o); });
      for (const y of [y0 + c, y1 - c, ...rails]) thin(frame, t0, t1, y - c, y + c, o + 0.005);
    },
    /** Wall from y0 to y1 with holes in columns [[t0, t1]] by rows [[y0, y1]]; `hole(t0, t1, y0, y1, col, row)` fills each. */
    grid(hex, y0, y1, cols, rows, hole, t0 = 0, t1 = e.len, d = 0) {
      let y = y0;
      rows.forEach(([a, b], r) => {
        w.quad(hex, t0, t1, y, a, d);
        let t = t0;
        cols.forEach(([c0, c1], c) => { w.quad(hex, t, c0, a, b, d); hole(c0, c1, a, b, c, r); t = c1; });
        w.quad(hex, t, t1, a, b, d);
        y = b;
      });
      w.quad(hex, t0, t1, y, y1, d);
    },
    /** `n` holes `width` wide, evenly between a and b. */
    cols(n, width, a = 0, b = e.len) { const s = (b - a) / n; return Array.from({ length: n }, (_, i) => [a + s * (i + 0.5) - width / 2, a + s * (i + 0.5) + width / 2]); },
    /** Shop windows from the pavement up, between piers `pier` wide; a sill, a rail for the door height and a blank sign band. */
    shops(hex, top, n, pier, { a = 0, b = e.len, sign = 0.7, frame = STEEL, depth = 0.35, foot = -1.5, panes = 3, signHex = DARK } = {}) {
      const s = (b - a) / n;
      for (let i = 0; i < n; i++) {
        const l = a + s * i + pier / 2, r = a + s * (i + 1) - pier / 2;
        w.quad(hex, a + s * i, l, foot, top); w.quad(hex, r, a + s * (i + 1), foot, top);
        w.quad(hex, l, r, foot, 0.3); w.quad(signHex, l, r, top - sign, top, -0.06);
        w.pane(l, r, 0.3, top - sign, { shop: true, n: Math.max(1, Math.round((r - l) / (panes === 3 ? 1.7 : panes))), rails: [2.5], frame, reveal: hex, depth });
      }
    },
  };
  return w;
}

/** Thin bar from a to b, three-sided and without ends: a tenth of the triangles of a kit limb. */
function rod(f, a, b, r, hex) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, u = Math.abs(d[1]) > l * 0.9 ? [1, 0, 0] : [0, 1, 0];
  const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], v = cross(d, u), n = Math.hypot(...v), V = v.map((q) => q / n), W = cross(V, d).map((q) => q / l);
  const at = (o, i) => { const c = Math.cos(i * 2.0944 + 1.5708) * r, s = Math.sin(i * 2.0944 + 1.5708) * r; return o.map((q, k) => q + V[k] * c + W[k] * s); };
  for (let i = 0; i < 3; i++) { const m = [0, 1, 2].map((k) => at([0, 0, 0], i)[k] + at([0, 0, 0], i + 1)[k]); f.quad(hex, at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), m); }
}

/** Flat roof behind a parapet: coping, inner side and felt, with machines, vents and roof lights standing about. */
function flatRoof(p, f, ring, y, { up = 0.7, coping = PLANT, inside = coping, busy = 1, taken = null, edge = 0.4, deck = FELT } = {}) {
  const r = p.grow(ring, -edge), floor = y - up;
  edges(ring).forEach(({ a, b, n }, i) => {
    const c = r[(i + 1) % r.length], d = r[i];
    f.quad(coping, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]], UP);
    f.quad(inside, [d[0], floor, d[1]], [c[0], floor, c[1]], [c[0], y, c[1]], [d[0], y, d[1]], [-n[0], 0, -n[1]]);
  });
  p.prism(r, floor - 0.1, floor, deck, deck);
  if (!busy) return;
  const line = p.grow(ring, -3).flat(), xs = ring.map((v) => v[0]), zs = ring.map((v) => v[1]);
  const free = (x, z, q) => [[-q, -q], [q, -q], [q, q], [-q, q]].every(([u, v]) => pointInRing(x + u, z + v, line)) && !(taken && pointInRing(x, z, taken));
  for (let x = Math.min(...xs) + 4, i = 0; x < Math.max(...xs); x += 7.3, i++) for (let z = Math.min(...zs) + 4, k = 0; z < Math.max(...zs); z += 7.9, k++) {
    const h = hash01(i * 71 + k * 37 + Math.round(y * 10)), h2 = hash01(i * 17 + k * 91 + 5);
    if (h < 0.16 * busy && free(x, z, 3)) { // air handling: a long casing on legs, with louvred ends and a cowl
      const w = 2 + 2.6 * h2, l = 1.6 + h2, t = 1.3 + h2;
      p.box(w, t, l, PLANT, x, floor + 0.35 + t / 2, z); p.box(w * 0.6, t * 0.6, l + 0.04, LOUVRE, x, floor + 0.35 + t / 2, z); p.cyl(0.42, 0.42, 0.3, 10, DARK, x + w * 0.2, floor + 0.5 + t, z);
      p.box(0.5, 0.5, 3.4, PLANT, x - w * 0.3, floor + 0.6, z + l / 2 + 1.6);
    } else if (h < 0.36 * busy && free(x, z, 1)) { p.box(1.3, 0.35, 1.3, PLANT, x, floor + 0.17, z); p.cyl(0.45, 0.85, 0.2, 4, UNLIT, x, floor + 0.44, z); } // roof light
    else if (h < 0.62 * busy && free(x, z, 0.5)) { p.cyl(0.13, 0.13, 0.8, 8, STEEL, x, floor + 0.4, z); p.cyl(0.05, 0.26, 0.14, 8, STEEL, x, floor + 0.86, z); }
  }
}

/** Stair or lift house on a roof. */
function hut(p, f, ring, y0, y1, hex, top = FELT) { p.prism(ring, y0, y1, hex, top); f.band(ring, y1 - 0.12, y1 + 0.08, 0.12, STEEL); }
/** Middle of a plot, and the plot shrunk to `k` of its size around it. */
const mid = (r) => [r.reduce((s, v) => s + v[0], 0) / r.length, r.reduce((s, v) => s + v[1], 0) / r.length];
const toward = (r, k) => { const [x, z] = mid(r); return r.map((v) => [x + (v[0] - x) * k, z + (v[1] - z) * k]); };

/** The bank of 1971-73 on Östra Hamngatan: rough cast aluminium, window boxes on every other floor, paired pipes. */
function castHouse(p, f, g) {
  const ring = PLOTS.cast, E = edges(ring), M = cast('#666b6e'), LIGHT = cast('#7f8486'), PIPE = flat('#3b3630'), BOX = cast('#5b6063'), RUST = metal('#7c5f50'), F = [4.1, 7.7, 11.3], EAVE = 15.4;
  /** Joints between the castings. */
  const joints = (w, t0, t1, d = 0.012) => { for (const y of F.flatMap((q) => [q + 0.12, q + 1.02, q + 3.02])) w.quad(SEAM, t0, t1, y - 0.03, y + 0.03, d); };
  const front = (w, a, b, n, boxes) => { // a corner bay at each end and n modules between
    const corner = 4.4, s = (b - a - 2 * corner) / n;
    for (const t of [a, b - corner]) {
      w.grid(M, F[0], EAVE, [[t + 0.5, t + 1.35], [t + 1.6, t + 3.9]], F.map((y) => [y + 1.05, y + 2.95]), (t0, t1, y0, y1) => w.pane(t0, t1, y0, y1, { reveal: M, frame: PIPE, depth: 0.16 }), t, t + corner);
      joints(w, t, t + corner); for (const q of [0.38, 1.48, 4.02]) w.quad(SEAM, t + q - 0.03, t + q + 0.03, F[0], EAVE, 0.012);
    }
    for (let i = 0; i < n; i++) {
      const t = a + corner + s * i, c = t + s / 2, half = 3.35;
      w.grid(M, F[0], EAVE, [[t + 0.75, t + 1.5], [c - half + 0.2, c + half - 0.2], [t + s - 1.5, t + s - 0.75]], F.map((y) => [y + 1.05, y + 2.95]), (t0, t1, y0, y1, k, r) => {
        if (k === 1 && boxes && r !== 1) return;
        w.pane(t0, t1, y0, y1, { reveal: M, frame: PIPE, depth: 0.16, bar: k === 1 ? 0.12 : 0.06, widths: k === 1 ? [2.4, 0.9, 2.4] : null });
      }, t, t + s);
      joints(w, t, t + s); for (const q of [c - half, c + half, t + 1.62, t + s - 1.62]) w.quad(SEAM, q - 0.03, q + 0.03, F[0], EAVE, 0.012);
      if (boxes) for (const y of [F[0], F[2]]) box(w, c, half, y);
      for (const q of i ? [-0.27, 0.27] : [0.27]) pipe(w, t + q);
      if (i === n - 1) pipe(w, t + s - 0.27);
    }
  };
  /** Window box: it leans out from the floor below, has three windows, splayed cheeks and a sloping glass top. */
  const box = (w, c, half, y) => {
    const D = 0.95, i = half - 0.45, y0 = y - 0.25, y1 = y + 0.5, y2 = y + 2.75, y3 = y + 3.45, { P, N } = w, out = [N[0], -1, N[2]], up = [N[0], 1, N[2]];
    f.quad(BOX, P(c - half, y0, 0), P(c + half, y0, 0), P(c + i, y1, D), P(c - i, y1, D), out);
    w.grid(BOX, y1, y2, [[c - i + 0.12, c - 0.62], [c - 0.42, c + 0.42], [c + 0.62, c + i - 0.12]], [[y + 1.05, y2 - 0.1]], (t0, t1, a, b) => w.pane(t0, t1, a, b, { d: D, depth: 0.12, reveal: BOX, frame: PIPE, bar: 0.06 }), c - i, c + i, D);
    w.quad(SEAM, c - i, c + i, y + 0.92, y + 0.96, D + 0.01); for (const q of [-0.52, 0.52]) w.quad(SEAM, c + q - 0.03, c + q + 0.03, y1, y2, D + 0.01);
    for (const s of [-1, 1]) {
      const dir = [N[0] + s * (P(1, 0, 0)[0] - P(0, 0, 0)[0]) * 2, 0, N[2] + s * (P(1, 0, 0)[2] - P(0, 0, 0)[2]) * 2];
      f.quad(LIGHT, P(c + s * half, y0, 0), P(c + s * i, y1, D), P(c + s * i, y2, D), P(c + s * half, y3, 0), dir);
    }
    f.quad(UNLIT, P(c - i, y2, D), P(c + i, y2, D), P(c + half, y3, 0), P(c - half, y3, 0), up);
    for (const q of [-1, -0.33, 0.33, 1]) f.quad(LIGHT, P(c + q * i - 0.06, y2 + 0.02, D + 0.02), P(c + q * i + 0.06, y2 + 0.02, D + 0.02), P(c + q * half + 0.06, y3 + 0.02, 0.03), P(c + q * half - 0.06, y3 + 0.02, 0.03), up);
    w.box(LIGHT, c - i, c + i, y2 - 0.1, y2 + 0.05, D - 0.05, D + 0.06);
  };
  const pipe = (w, t) => { for (let k = 0; k < 4; k++) { const a = (Math.PI * k) / 4, b = (Math.PI * (k + 1)) / 4, r = 0.21, q = (y, c) => w.P(t + Math.cos(c) * r, y, 0.02 + Math.sin(c) * r * 1.3), m = (a + b) / 2, u = w.P(Math.cos(m), 0, Math.sin(m)), o = w.P(0, 0, 0); f.quad(PIPE, q(-1, a), q(-1, b), q(EAVE - 0.35, b), q(EAVE - 0.35, a), [u[0] - o[0], 0, u[2] - o[2]]); } };
  E.forEach((e, i) => {
    const w = onWall(f, e, g, 11 + i, i > 1);
    if (i < 2) { // Östra Hamngatan and Spannmålsgatan: shops behind the line of the front
      w.shops(M, F[0], i ? 9 : 12, 0.5, { depth: 1.1, sign: 0.45, signHex: M }); w.ledge(M, 0, e.len, F[0], -1.1, 0, DOWN);
      if (i) front(w, 0, e.len, 7, false); else { front(w, 0, e.len / 2 - 0.5, 4, true); front(w, e.len / 2 + 0.5, e.len, 4, true); w.box(SEAM, e.len / 2 - 0.5, e.len / 2 + 0.5, F[0] - 0.3, EAVE, -0.8, -0.06); }
    } else { w.quad(M, 0, e.len, 0, F[1]); front(w, 0, e.len, Math.round((e.len - 8.8) / 10), false); }
  });
  // Set-back attic: a sloping band of glass under a rusty lid.
  const lip = p.grow(ring, -0.5), top = p.grow(ring, -3.6), y0 = g + EAVE, y1 = g + 18.4;
  f.band(p.grow(ring, -0.02), y0 - 0.02, y0 + 0.12, 0.06, LIGHT); f.slope(ring, lip, y0 + 0.12, y0 + 0.14, LIGHT);
  f.slope(lip, top, y0 + 0.12, y1, UNLIT);
  edges(lip).forEach(({ a, b, len }, i) => { const c = top[(i + 1) % 4], d = top[i], n = Math.round(len / 1.6); for (let k = 0; k <= n; k += 1) { const t = k / n, m = (u, v) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t], [x, z] = m(a, b), [u, v] = m(d, c); rod(f, [x, y0 + 0.16, z], [u, y1 + 0.04, v], 0.05, STEEL); } });
  f.band(top, y1 - 0.05, y1 + 0.3, 0.35, RUST);
  flatRoof(p, f, p.grow(top, 0.3), y1 + 0.3, { up: 0.25, coping: RUST, busy: 1.2 });
}

/** The savings bank of 1971-73: a grid of pale marble, piers that run past the roof, three windows to a bay. */
function marbleHouse(p, f, g) {
  const ring = PLOTS.marble, M = stone('#b9b8b1'), P2 = stone('#c4c3bc'), CAP = flat('#3c4042'), ATTIC = metal('#3e4448'), G = 4.4, H = 3.35, N = 5, TOP = G + N * H, rows = Array.from({ length: N }, (_, k) => [G + k * H + 0.95, G + k * H + 2.75]);
  edges(ring).forEach((e, i) => {
    const street = i === 0 || i === 3, w = onWall(f, e, g, 23 + i, !street), n = Math.round(e.len / 3.64), s = e.len / n;
    if (street) w.shops(P2, G, n, 0.75, { sign: 0.8, depth: 0.5 }); else w.quad(M, 0, e.len, 0, G);
    w.grid(M, G, TOP + 0.5, w.cols(n, s - 0.95), rows, (t0, t1, y0, y1) => {
      const a = (t1 - t0 - 0.5) / 3;
      for (let k = 0; k < 3; k++) w.pane(t0 + k * (a + 0.25), t0 + k * (a + 0.25) + a, y0, y1, { depth: 0.3, reveal: M, frame: STEEL, bar: 0.05 });
      for (let k = 1; k < 3; k++) w.quad(P2, t0 + k * (a + 0.25) - 0.25, t0 + k * (a + 0.25), y0, y1, 0);
    });
    for (let k = 0; k < N; k++) w.box(P2, 0, e.len, G + k * H - 0.05, G + k * H + 0.42, 0, 0.14, false);
    for (let k = 0; k <= n; k++) { const t = Math.min(e.len - 0.32, Math.max(0.32, s * k)); w.box(P2, t - 0.32, t + 0.32, street ? 0.02 : G, TOP + 0.75, 0, 0.32); w.box(CAP, t - 0.36, t + 0.36, TOP + 0.75, TOP + 0.95, -0.1, 0.37); }
  });
  const lip = p.grow(ring, -1), top = p.grow(ring, -4.2), y = g + TOP + 0.5;
  f.slope(ring, lip, y, y + 0.02, M); f.slope(lip, top, y, y + 3, ATTIC); f.band(top, y + 2.95, y + 3.15, 0.2, CAP);
  edges(lip).forEach(({ a, b, len, n }, i) => { // roof windows in the slope
    const c = top[(i + 1) % 4], d = top[i], q = (t, k, o) => [0, 1].map((j) => (a[j] + (b[j] - a[j]) * t) * (1 - k) + (d[j] + (c[j] - d[j]) * t) * k + n[j] * o), m = Math.round(len / 3.64);
    for (let j = 1; j < m - 1; j++) { if (j % 7 === 5) continue; const v = [[(j + 0.16) / m, 0.3], [(j + 0.84) / m, 0.3], [(j + 0.84) / m, 0.8], [(j + 0.16) / m, 0.8]].map(([t, k]) => { const [x, z] = q(t, k, 0.05); return [x, y + 3 * k + 0.05, z]; }); f.quad(j % 3 ? UNLIT : ROOM, ...v, [n[0], 1, n[1]]); }
  });
  flatRoof(p, f, p.grow(top, 0.1), y + 3.15, { up: 0.2, coping: CAP, busy: 1.1 });
}

/** The insurance house of 1937 on the square's corner: yellow brick, ribbons of timber windows, and a sandstone gable with a clock. */
function thule(p, f, g) {
  const ring = PLOTS.thule, B = brick('#a59579'), B2 = brick('#988869'), SAND = stone('#bdb29c'), OAK = flat('#5a4030'), G = 4.3, H = 3.45, EAVE = G + 4 * H + 0.6, rows = [0, 1, 2, 3].map((k) => [G + k * H + 0.95, G + k * H + 2.65]);
  edges(ring).forEach((e, i) => {
    const w = onWall(f, e, g, 31 + i);
    if (i === 5) { // the clock gable, set back between the wings
      w.quad(SAND, 0, e.len, -1.5, EAVE + 0.5); const m = e.len / 2;
      w.quad(DARK, m - 1.25, m + 1.25, 0.1, 3, 0.02); w.box(SAND, m - 1.6, m + 1.6, 3, 3.3, 0, 0.25); w.pane(m - 1.1, m + 1.1, 0.15, 2.85, { d: 0.1, depth: 0.05, n: 2, shop: true, frame: OAK, bar: 0.12 });
      w.box(SAND, m - 0.95, m + 0.95, 4.3, 6.4, 0, 0.12); // the relief over the door: figures, as worn masses
      for (const [t, y, r, h] of [[-0.45, 4.45, 0.2, 1.5], [0.05, 4.45, 0.22, 1.7], [0.5, 4.45, 0.18, 1.3]]) w.box(SAND, m + t - r, m + t + r, y, y + h, 0.12, 0.26);
      const y = EAVE - 2.7, GOLD = flat('#5e4826'), dial = (a, r0, r1, hw) => { const s = Math.sin(a), c = Math.cos(a), q = (r, o) => w.P(m + s * r + c * o, y + c * r - s * o, 0.06); f.quad(GOLD, q(r0, -hw), q(r0, hw), q(r1, hw), q(r1, -hw), w.N); };
      for (let k = 0; k < 12; k++) dial((k * Math.PI) / 6, 1.45, 1.85, k % 3 ? 0.05 : 0.1);
      for (let k = 0; k < 24; k++) dial((k * Math.PI) / 12, 1.98, 2.04, 0.27);
      dial(5.25, -0.3, 1.1, 0.08); dial(1.05, -0.35, 1.6, 0.05);
      return;
    }
    if (i === 4) { w.quad(B, 0, e.len, -1.5, EAVE); return; }
    if (i === 2) { w.quad(B, 0, e.len, 0, EAVE); return; } // against the next house
    const win = (t0, t1, y0, y1) => w.pane(t0, t1, y0, y1, { reveal: SAND, frame: OAK, bar: 0.1, n: 1, depth: 0.2 });
    const ribbon = (a, b) => {
      const n = Math.round((b - a) / 2.05), cols = w.cols(n, 1.42, a, b);
      w.shops(SAND, G, Math.max(3, Math.round((b - a) / 6)), 0.6, { a, b, sign: 0.8 });
      w.grid(B, G, EAVE, cols, rows, win, a, b);
      for (const [y0, y1] of rows) { w.box(SAND, a + 0.2, b - 0.2, y0 - 0.14, y0, 0, 0.12); w.box(SAND, a + 0.2, b - 0.2, y1, y1 + 0.1, 0, 0.06); for (let k = 0; k <= n; k++) { const t = a + ((b - a) * k) / n; w.quad(k % 5 ? B2 : B, Math.max(a, t - 0.3), Math.min(b, t + 0.3), y0, y1, 0.01); } }
    };
    if (i === 0) { // Östra Hamngatan: beside the gable a brick tower with one window a floor
      w.quad(B, 0, 5.2, -1.5, 1); w.grid(B, 1, EAVE + 0.3, [[1.7, 3.7]], [[1.2, 3.3], ...rows], win, 0, 5.2);
      w.box(STEEL, 5.1, 5.24, 0, EAVE, 0, 0.14); ribbon(5.2, e.len);
    } else ribbon(0, e.len);
  });
  // Low copper roof with a deep eaves.
  const r = [ring[0], ring[1], ring[2], ring[3]], lip = p.grow(r, 0.55), y = g + EAVE, inner = p.grow(r, -6);
  f.band(p.grow(r, 0.05), y - 0.05, y + 0.22, 0.5, VERDIGRIS); f.slope(lip, inner, y + 0.22, y + 2.1, VERDIGRIS);
  flatRoof(p, f, inner, y + 2.1, { up: 0.1, coping: VERDIGRIS, busy: 0.8 });
  for (const [k, h] of [[0.86, 3.2], [0.8, 4]]) { const [x, z] = mid([toward(r, k)[0]]); p.limb([x, y + 1, z], [x, y + 1 + h, z], 0.05, 0.04, STEEL, 6); for (const o of [0.6, 1.3]) p.box(0.3, 0.9, 0.16, PLANT, x + 0.2, y + h - o, z); }
}

/** 1984-86: white terrazzo with paired pilasters and deep blind bays. */
function terrazzo(p, f, g) {
  const ring = PLOTS.terrazzo, W = cast('#c6c4bb'), W2 = cast('#d0cec6'), LOW = paint('#3f4241', 'granite'), SEA = paint('#3f6d6b', 'pane'), G = 4.3, H = 3.3, N = 5, TOP = G + N * H + 0.6;
  edges(ring).forEach((e, i) => {
    const w = onWall(f, e, g, 41 + i), n = Math.round(e.len / 3.2), s = e.len / n;
    if (i !== 3) { w.quad(W, 0, e.len, 0, TOP); if (i !== 1) return; }
    if (i === 3) w.shops(LOW, G, 4, 0.7, { sign: 0.8 });
    if (i === 1) return;
    w.grid(W, G, TOP, w.cols(n, s - 1.05), Array.from({ length: N }, (_, k) => [G + k * H + 0.35, G + k * H + 2.95]), (t0, t1, y0, y1) => {
      w.pane(t0, t1, y0 + 0.75, y1, { depth: 0.45, reveal: W, n: 2 }); w.quad(SEA, t0, t1, y0, y0 + 0.75, -0.3); w.ledge(W, t0, t1, y0 + 0.75, -0.45, -0.3);
    });
    for (let k = 0; k <= n; k++) for (const o of [-0.3, 0.3]) { const t = s * k + o; if (t > 0.1 && t < e.len - 0.1) w.box(W2, t - 0.17, t + 0.17, G, TOP - 0.35, 0, 0.26); }
    w.box(W2, 0, e.len, TOP - 0.35, TOP, 0, 0.32);
  });
  flatRoof(p, f, ring, g + TOP, { coping: W2 });
}

/** The two houses beside the main entrance: pale stone, wide windows of five or six panes, copper railings along the roof. */
function paleHouse(p, f, g, ring, bays, seed, glassEnd) {
  const T = stone('#c4bbaf'), T2 = stone('#cec6bb'), BRONZE = flat('#5b5148'), TOP = 20.6, rows = [[5.25, 8.5], [9.75, 12.05], [13.25, 15.55], [16.75, 19.05]], AWN = 4.7;
  const E = edges(ring), front = E[ring.length - 1];
  E.forEach((e, i) => {
    const w = onWall(f, e, g, seed + i, e !== front);
    if (e !== front) {
      if (e.len < 5) { w.quad(T, 0, e.len, -1.5, TOP); return; }
      const n = Math.round(e.len / 8); // over the indoor streets and beside the glass hall
      w.quad(T, 0, e.len, 0, 9); w.grid(T, 9, TOP, w.cols(n, e.len / n - 1.3), rows.slice(1), (t0, t1, y0, y1) => w.pane(t0, t1, y0, y1, { n: 4, reveal: T, frame: BRONZE })); return;
    }
    const total = bays.reduce((s, b) => s + b[0], 0), k = e.len / total; let t = 0;
    for (const [width, n] of bays) {
      const a = t, b = (t += width * k), end = n === 0, l = a + (end ? 0.12 : 0.55), r = b - (end ? 0.12 : 0.55);
      if (!end) { w.quad(T, a, l, -1.5, AWN); w.quad(T, r, b, -1.5, AWN); w.quad(T, l, r, -1.5, 0.2); w.pane(l, r, 0.2, 4.1, { n: Math.max(1, Math.round(n * 0.66)), shop: true, reveal: T, frame: BRONZE, depth: 0.5, rails: [2.6] }); w.quad(BRONZE, l, r, 4.1, AWN, -0.1); w.ledge(T, l, r, AWN, -0.1, 0, DOWN); }
      else { w.quad(T, a, b, -1.5, 0.2); w.pane(a, b, 0.2, AWN, { n: 1, shop: true, frame: BRONZE, depth: 0.1 }); }
      if (end) { for (const [y0, y1] of rows) w.pane(a, b, y0, y1, { frame: BRONZE, depth: 0.06, bar: 0.08 }); let y = AWN; for (const [y0, y1] of [...rows, [TOP, TOP]]) { w.quad(T, a, b, y, y0); y = y1; } } else
        w.grid(T, AWN, TOP, [[l, r]], rows, (t0, t1, y0, y1, _, row) => { w.pane(t0, t1, y0, y1, { n, reveal: T2, frame: BRONZE, depth: 0.28, bar: 0.07, shop: row === 0 && hash01(seed + n) < 0.7, blinds: 0.45 }); w.quad(BRONZE, t0, t1, y1 - 0.22, y1, -0.2); }, a, b);
    }
    w.box(T2, 0, e.len, AWN - 0.02, AWN + 0.16, 0, 0.12); w.box(T2, 0, e.len, TOP - 0.16, TOP, 0, 0.1);
    for (let q = 1.5; q < e.len; q += 3.6) w.box(BRONZE, q - 0.05, q + 0.05, TOP - 0.5, TOP - 0.4, 0, 0.9); // brackets of the awnings
  });
  flatRoof(p, f, ring, g + TOP, { up: 0.3, coping: T2, busy: 0.9 });
  // Copper storey behind a railing.
  const rail = p.grow(ring, -0.8), box = p.grow(ring, -4.5), y = g + TOP;
  for (const { a, b, len } of edges(rail)) { const n = Math.max(1, Math.round(len / 1.5)); for (const h of [0.5, 1.05]) rod(f, [a[0], y + h, a[1]], [b[0], y + h, b[1]], 0.035, VERDIGRIS); for (let k = 0; k < n; k++) rod(f, [a[0] + ((b[0] - a[0]) * k) / n, y - 0.3, a[1] + ((b[1] - a[1]) * k) / n], [a[0] + ((b[0] - a[0]) * k) / n, y + 1.05, a[1] + ((b[1] - a[1]) * k) / n], 0.03, VERDIGRIS); }
  hut(p, f, toward(box, glassEnd ? 0.75 : 0.6), y - 0.3, y + 2.3, VERDIGRIS, VERDIGRIS);
  const [cx, cz] = mid(box); for (const o of [-6, 0, 6]) { p.box(2.6, 1.5, 2.2, VERDIGRIS, cx, y + 3, cz + o); p.cyl(1, 1, 0.5, 14, VERDIGRIS, cx, y + 3.9, cz + o); }
}

/** The main entrance: a glazed street between the two pale houses, vaulted, with a dark curved front. */
function entrance(p, f, g) {
  const [a, b] = plot([164.8, -13.2], [174.3, -15.5]), back = L([155.2, -66])[1], x0 = a[0] - 0.05, x1 = b[0] + 0.05, z = (a[1] + b[1]) / 2 - 0.4, spring = g + 14.6, rise = 2.6, FR = flat('#33373a');
  f.barrel(x0, x1, back, z, spring, rise, UNLIT, 'z', { ribs: STEEL, pitch: 2.4, end: null, purlins: 3, n: 8 });
  f.walls([[x0, back], [x0, z], [x1, z], [x1, back]], g + 9, spring, UNLIT);
  const m = (x0 + x1) / 2, r = (x1 - x0) / 2, arch = (x) => spring + rise * Math.sqrt(Math.max(0, 1 - ((x - m) / r) ** 2)), n = 8, N = [0, 0, 1];
  for (let i = 0; i < n; i++) { const q0 = x0 + ((x1 - x0) * i) / n, q1 = x0 + ((x1 - x0) * (i + 1)) / n, low = Math.abs((q0 + q1) / 2 - m) < 2.7 ? g + 4 : g - 1; f.quad(i % 3 ? UNLIT : LIT, [q0, low, z], [q1, low, z], [q1, arch(q1), z], [q0, arch(q0), z], N); }
  for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; rod(f, [x, Math.abs(x - m) < 2.6 ? g + 4 : g - 0.5, z + 0.08], [x, arch(x), z + 0.08], 0.05, FR); }
  for (let y = g + 4; y < spring + 1; y += 2.1) p.box(x1 - x0, 0.1, 0.1, FR, m, y, z + 0.08);
  for (const o of [-2.6, -0.9, 0.9, 2.6]) { let q = [m + o, g + 4.2, z + 0.4]; for (let k = 1; k <= 12; k++) { const c = [m + o + Math.sin(k * 0.8 + o) * 0.45, g + 4.2 + k * 0.92, z + 0.4]; p.limb(q, c, 0.07, 0.07, STEEL, 5); q = c; } } // the wavy pipes in front of the glass
  p.box(x1 - x0 + 0.6, 0.35, 3.2, FR, m, g + 4.3, z + 1.4); p.box(x1 - x0 + 0.4, 0.06, 3, flat('#d8d6cf'), m, g + 4.1, z + 1.4);
}

/** 1967: three floors of bronze window bands hung over two storeys of glass. */
function bronzeHouse(p, f, g) {
  const ring = PLOTS.bronze, B = cast('#75654f'), B2 = flat('#57493a'), G = 8.6, H = 3.4, TOP = G + 3 * H + 0.7;
  edges(ring).forEach((e, i) => {
    const w = onWall(f, e, g, 61 + i);
    if (i !== 3) { w.quad(B, 0, e.len, 0, TOP); return; }
    w.quad(B, 0, e.len, -1.5, 0.15); w.pane(0, e.len, 0.15, G, { n: 9, shop: true, rails: [2.8, 4.6], frame: B2, depth: 0.9, bar: 0.1 }); w.ledge(B, 0, e.len, G, -0.9, 0.35, DOWN);
    for (let k = 0; k <= 5; k++) w.box(B2, Math.min(e.len - 0.3, (e.len * k) / 5), Math.min(e.len, (e.len * k) / 5 + 0.3), -1, G, -0.9, -0.5);
    const n = 18, s = e.len / n;
    w.grid(B, G, TOP, w.cols(n, s - 0.3), [0, 1, 2].map((k) => [G + k * H + 1.1, G + k * H + 3]), (t0, t1, y0, y1) => w.pane(t0, t1, y0, y1, { d: 0.35, depth: 0.25, reveal: B2, frame: B2 }), 0, e.len, 0.35);
    for (let k = 0; k <= n; k++) { const t = Math.min(e.len - 0.09, Math.max(0.09, s * k)); w.box(B2, t - 0.09, t + 0.09, G, TOP, 0.35, 0.55); }
    for (let k = 0; k < 4; k++) w.box(B, 0, e.len, G + k * H - 0.02, G + k * H + 0.3, 0.35, 0.48, false);
    for (const [t, dir] of [[0, -1], [e.len, 1]]) { const o = w.P(0, 0, 0), u = w.P(1, 0, 0); f.quad(B, w.P(t, G, 0), w.P(t, G, 0.35), w.P(t, TOP, 0.35), w.P(t, TOP, 0), [(u[0] - o[0]) * dir, 0, (u[2] - o[2]) * dir]); }
    w.ledge(B2, 0, e.len, TOP, 0, 0.35);
  });
  flatRoof(p, f, ring, g + TOP, { coping: B2 });
}

/** Plastered canal houses: shops, then `floors` rows of `n` windows in surrounds, a cornice and a roof behind it. */
function canalHouse(p, f, g, ring, { wall, trim, low, floors, n, h, base = 4.1, seed, roof, w: width = 1.15, tall = 1.75 }) {
  const TOP = base + floors * h + 0.4, E = edges(ring);
  E.forEach((e, i) => {
    const w = onWall(f, e, g, seed + i);
    if (i !== 3 && i !== 1) { w.quad(wall, 0, e.len, 0, TOP); return; }
    const m = i === 3 ? n : Math.max(3, Math.round(e.len / 2.4));
    w.shops(low, base, 3, 0.6, { sign: 0.75 }); w.box(trim, 0, e.len, base - 0.02, base + 0.22, 0, 0.16);
    w.grid(wall, base, TOP, w.cols(m, width), Array.from({ length: floors }, (_, k) => [base + k * h + 0.85, base + k * h + 0.85 + tall]), (t0, t1, y0, y1) => {
      w.pane(t0, t1, y0, y1, { n: 2, rails: [y1 - 0.55], reveal: trim, frame: trim, depth: 0.18, bar: 0.07 });
      w.box(trim, t0 - 0.16, t1 + 0.16, y0 - 0.14, y0, 0, 0.12); w.box(trim, t0 - 0.14, t1 + 0.14, y1, y1 + 0.16, 0, 0.07); for (const [a, b] of [[t0 - 0.14, t0], [t1, t1 + 0.14]]) w.box(trim, a, b, y0, y1, 0, 0.05);
    });
    w.box(trim, 0, e.len, TOP - 0.3, TOP, 0, 0.4);
  });
  const y = g + TOP, lip = p.grow(ring, 0.05), k = p.grow(ring, -2.6);
  f.slope(lip, k, y, y + 2.6, roof); flatRoof(p, f, k, y + 2.6, { up: 0.05, coping: roof, busy: 0.7 });
}

/** The chemist's house of 1912-14 at the corner of Nils Ericsonsgatan: pale render, a big tiled roof, a tall gable and a green spire. */
function chemist(p, f, g) {
  const ring = PLOTS.chemist, W = plaster('#c9bda8'), T = plaster('#d8cdb9'), LOW = paint('#8d8377', 'granite'), TILE = paint('#a2603f', 'tile'), G = 4.4, H = 3.5, TOP = G + 4 * H + 0.4, OAK = flat('#e2dccb');
  const E = edges(ring);
  const windows = (w, a, b, y0, floors, n, s = 0) => w.cols(n, 1.2, a, b).forEach(([t0, t1]) => { for (let k = s; k < s + floors; k++) { const y = y0 + k * H + 0.9; w.box(T, t0 - 0.2, t1 + 0.2, y - 0.16, y, 0, 0.14); w.pane(t0, t1, y, y + 1.85, { d: 0.05, depth: 0.03, n: 2, rails: [y + 1.3], frame: OAK, bar: 0.07 }); for (const [q0, q1] of [[t0 - 0.16, t0], [t1, t1 + 0.16]]) w.box(T, q0, q1, y, y + 1.85, 0, 0.1); w.box(T, t0 - 0.16, t1 + 0.16, y + 1.85, y + 2.03, 0, 0.1); } });
  E.forEach((e, i) => {
    const w = onWall(f, e, g, 91 + i);
    w.quad(W, 0, e.len, i ? G : 0, TOP);
    if (!i) return;
    const n = Math.round(e.len / 2.7);
    w.shops(LOW, G, Math.max(3, Math.round(e.len / 5.5)), 1.1, { sign: 0.6, depth: 0.3 }); w.box(T, 0, e.len, G - 0.05, G + 0.25, 0, 0.2);
    windows(w, 0.6, e.len - 0.6, G, 4, n); w.box(T, 0, e.len, TOP - 0.35, TOP, 0, 0.45);
    for (let k = 0; k <= n; k += 3) { const t = Math.min(e.len - 0.35, Math.max(0.35, (e.len * k) / n)); w.box(W, t - 0.35, t + 0.35, G + 0.25, TOP - 0.35, 0, 0.16); }
  });
  // Roof: hipped, steep, with a flat top. The gable stands in the canal front, at the corner of the square.
  const y = g + TOP, lip = p.grow(ring, 0.5), ridge = toward(p.grow(ring, -6), 0.62);
  f.slope(lip, ridge, y, y + 8.4, TILE); f.band(ridge, y + 8.3, y + 8.5, 0.15, VERDIGRIS); p.prism(ridge, y + 8.2, y + 8.45, VERDIGRIS, VERDIGRIS);
  const s = E[4], w = onWall(f, s, g, 97), c = 7.2, half = 5.4, D = 0.5, line = [[-half, 0], [half, 0], [half, 3.4], [half * 0.82, 4.4], [half * 0.72, 6.4], [half * 0.42, 7.6], [half * 0.3, 9], [0, 9.8], [-half * 0.3, 9], [-half * 0.42, 7.6], [-half * 0.72, 6.4], [-half * 0.82, 4.4], [-half, 3.4]];
  line.forEach((a, i) => { const b = line[(i + 1) % line.length], back = -7; f.tri(W, w.P(c + a[0], TOP + a[1], D), w.P(c + b[0], TOP + b[1], D), w.P(c, TOP + 3, D), w.N); if (i) f.quad(i === 1 || i === line.length - 1 ? W : VERDIGRIS, w.P(c + a[0], TOP + a[1], D + 0.12), w.P(c + b[0], TOP + b[1], D + 0.12), w.P(c + b[0], TOP + b[1], back), w.P(c + a[0], TOP + a[1], back), i < 7 ? [w.P(c + 1, 0, 0)[0] - w.P(c, 0, 0)[0], 0.8, w.P(c + 1, 0, 0)[2] - w.P(c, 0, 0)[2]] : [w.P(c, 0, 0)[0] - w.P(c + 1, 0, 0)[0], 0.8, w.P(c, 0, 0)[2] - w.P(c + 1, 0, 0)[2]]); });
  w.box(W, c - half, c + half, G + 0.25, TOP, 0, D);
  for (const [t, k, n] of [[0, 0, 4], [0, 1, 4], [0, 2, 4], [0, 3, 4], [0, 4, 3], [0, 5, 2]]) w.cols(n, 1.2, c + t - n * 1.25, c + t + n * 1.25).forEach(([t0, t1]) => { const q = G + k * H + 0.9; w.pane(t0, t1, q, q + 1.85, { d: D + 0.04, depth: 0.02, n: 2, rails: [q + 1.3], frame: OAK, bar: 0.07 }); w.box(T, t0 - 0.18, t1 + 0.18, q - 0.16, q, D, D + 0.13); });
  const [sx, , sz] = w.P(c + half + 1.9, 0, -1.6); // spire beside the gable
  p.lathe([[1.5, 0], [1.5, 6.4], [1.75, 6.5], [1.75, 6.8]], 8, W, sx, y - 1, sz); p.lathe([[1.85, 0], [1.2, 1.4], [0.85, 2], [0.85, 3.2], [1.05, 3.3], [0.35, 5], [0.05, 8.2], [0, 8.3]], 8, VERDIGRIS, sx, y + 5.8, sz);
}

/** Hotel and shops between Postgatan and Köpmansgatan: no picture of it found, so a plain front of its time. */
function hotel(p, f, g) {
  const ring = PLOTS.hotel, W = cast('#b0aca3'), T = flat('#4b4a47'), G = 8.4, H = 3.1, N = 5, TOP = G + N * H + 0.7;
  edges(ring).forEach((e, i) => {
    const w = onWall(f, e, g, 101 + i, i !== 1 && i !== 2), n = Math.round(e.len / 3.1);
    if (i === 1) { w.shops(W, 4.6, 8, 0.8, { sign: 0.8, depth: 0.6 }); w.grid(W, 4.6, G, w.cols(8, e.len / 8 - 1.4), [[5.3, 7.8]], (t0, t1, y0, y1) => w.pane(t0, t1, y0, y1, { n: 3, reveal: W })); w.box(T, 0, e.len, 4.45, 4.62, 0, 1.6); } else w.quad(W, 0, e.len, 0, G);
    w.grid(W, G, TOP, w.cols(n, 1.7), Array.from({ length: N }, (_, k) => [G + k * H + 0.75, G + k * H + 2.55]), (t0, t1, y0, y1) => w.pane(t0, t1, y0, y1, { widths: [1.1, 0.6], reveal: T, frame: T, depth: 0.2 }));
    for (let k = 0; k <= N; k++) w.quad(SEAM, 0, e.len, G + k * H - 0.02, G + k * H + 0.02, 0.012);
  });
  flatRoof(p, f, ring, g + TOP, { coping: T, busy: 1.1 });
  hut(p, f, toward(p.grow(ring, -8), 0.5), g + TOP - 0.7, g + TOP + 2.7, LOUVRE);
}

/** The department store of 1971-73, rebuilt in pale stone towards Nils Ericsonsgatan in 2007, two floors added on top in 2010. */
function femman(p, f, g) {
  const ring = PLOTS.femman, W = stone('#bcb19d'), TILE = paint('#a98a55', 1), T = flat('#5c5e5c'), G = 9, H = 3.7, N = 4, TOP = G + N * H + 0.6;
  edges(ring).forEach((e, i) => {
    const street = i > 1 && i < 10, w = onWall(f, e, g, 121 + i, !street), n = Math.max(1, Math.round(e.len / 6)), s = e.len / n, face = i > 4 || i === 3 ? W : TILE;
    if (street && e.len > 4) {
      w.shops(W, 4.8, n, 0.8, { sign: 0.8, depth: 0.7 }); w.grid(W, 4.8, G, w.cols(n, s - 0.8), [[5.4, 8.4]], (t0, t1, y0, y1) => w.pane(t0, t1, y0, y1, { n: 3, shop: true, reveal: W, frame: T }));
      if (e.len > 10) w.box(T, 0, e.len, 4.6, 4.8, 0, 1.8);
    } else w.quad(W, 0, e.len, -1.5, G);
    if (e.len < 4) { w.quad(face, 0, e.len, G, TOP); return; }
    w.grid(face, G, TOP, w.cols(n, s - 1), Array.from({ length: N }, (_, k) => [G + k * H + 1, G + k * H + 2.9]), (t0, t1, y0, y1) => w.pane(t0, t1, y0, y1, { n: 4, reveal: T, frame: T, depth: 0.25 }));
  });
  f.band(p.grow(ring, -0.01), g + TOP - 0.25, g + TOP, 0.12, T);
  flatRoof(p, f, ring, g + TOP, { coping: T, busy: 1.2, taken: toward(ring, 0.78).flat() });
  const up = toward(ring, 0.74), y = g + TOP - 0.7; // the two added floors: glass and metal, well back from the street
  edges(up).forEach((e, i) => { const w = onWall(f, e, y, 141 + i, true), n = Math.max(1, Math.round(e.len / 3.4)); w.grid(PLANT, 0, 7.6, w.cols(n, e.len / n - 0.5), [[0.7, 3.1], [4.3, 6.7]], (t0, t1, y0, y1) => w.pane(t0, t1, y0, y1, { n: 2, reveal: PLANT, frame: T })); });
  flatRoof(p, f, up, y + 7.6, { coping: PLANT, busy: 1.2 });
}

/** The bank of 1972-75 by Kanaltorgsgatan: a concrete frame, slabs of red granite, tall narrow windows, a set-back top floor. */
function bank(p, f, g) {
  const ring = PLOTS.bank, R = stone('#665350'), K = cast('#8a857b'), T = flat('#2c2a29'), ROOF = metal('#4a4543'), G = 4.4, H = 3.7, N = 4, TOP = G + N * H + 0.7;
  edges(ring).forEach((e, i) => {
    const w = onWall(f, e, g, 151 + i), bays = Math.max(1, Math.round(e.len / 7.2)), s = e.len / bays;
    if (i === 3) { w.quad(R, 0, e.len, 0, TOP); return; }
    if (e.len < 7) { w.quad(R, 0, e.len, -1.5, TOP); return; }
    w.shops(K, G, bays, 0.9, { depth: 1, sign: 0.5, signHex: K }); w.ledge(K, 0, e.len, G, -1, 0, DOWN);
    const cols = []; for (let b = 0; b < bays; b++) for (let k = 0; k < 5; k++) { const c = b * s + 0.75 + ((s - 1.5) * (k + 0.5)) / 5; cols.push([c - 0.4, c + 0.4]); }
    w.grid(R, G, TOP, cols, Array.from({ length: N }, (_, k) => [G + k * H + 0.8, G + k * H + 3]), (t0, t1, y0, y1) => w.pane(t0, t1, y0, y1, { reveal: T, frame: T, depth: 0.32, blinds: 0.2 }));
    for (let k = 0; k <= bays; k++) { const t = Math.min(e.len - 0.35, Math.max(0.35, k * s)); w.box(K, t - 0.35, t + 0.35, -1, TOP, 0, 0.35); }
    for (let k = 0; k <= N; k++) w.box(K, 0, e.len, G + k * H - 0.12, G + k * H + 0.3, 0, 0.2, false);
  });
  const lip = p.grow(ring, -1.6), top = p.grow(ring, -3.2), y = g + TOP;
  flatRoof(p, f, ring, y, { up: 0.2, coping: K, busy: 0 });
  edges(lip).forEach((e, i) => { if (e.len > 6) { const w = onWall(f, e, y - 0.2, 171 + i, true), n = Math.round(e.len / 2.4); w.grid(ROOF, 0, 3.4, w.cols(n, 1.8), [[0.6, 2.8]], (t0, t1, y0, y1) => w.pane(t0, t1, y0, y1, { n: 2, reveal: T, frame: T })); } else f.quad(ROOF, [e.a[0], y - 0.2, e.a[1]], [e.b[0], y - 0.2, e.b[1]], [e.b[0], y + 3.2, e.b[1]], [e.a[0], y + 3.2, e.a[1]], [e.n[0], 0, e.n[1]]); });
  f.slope(lip, top, y + 3.2, y + 4, ROOF); flatRoof(p, f, top, y + 4, { up: 0.1, coping: ROOF, busy: 1.2 });
}

/** The car park of 1971-73: seven open decks and the roof, beams and pillars of precast concrete in front of the dark. */
function carPark(p, f, g, ground) {
  const ring = PLOTS.cars, K = cast('#a9aaa7'), K2 = cast('#b7b7b3'), CEIL = cast('#4c4a46'), VOID = flat('#1b1c1c'), G = 3.6, H = 2.75, N = 6, TOP = G + N * H, IN = 7, [gx, gz] = GATES[0];
  const TINTS = ['#6d7478', '#8e2f2a', '#c9cbca', '#2d3b52', '#3a3d3e', '#7b7f80'].map(flat), LAMP = flat('#cfcab8');
  edges(ring).forEach((e, i) => {
    const w = onWall(f, e, g, 181 + i), n = Math.max(1, Math.round(e.len / 5.2)), s = e.len / n;
    if (i === 0 || i === 14) { w.quad(K, 0, e.len, 0, TOP + 1); return; } // against the bank, and over Spannmålsgatan's roof
    if (e.len < 5) { for (let k = 0; k <= N; k++) w.quad(k % 2 ? K : K2, 0, e.len, G + k * H - 0.25, G + k * H + 0.95, 0.12); w.quad(K, 0, e.len, -1.5, TOP + 0.9); return; }
    const gate = Math.abs((gx - e.a[0]) * e.n[0] + (gz - e.a[1]) * e.n[1]) < 1 ? ((gx - e.a[0]) * (e.b[0] - e.a[0]) + (gz - e.a[1]) * (e.b[1] - e.a[1])) / e.len : -99;
    // Street level: concrete panels with steel gates, and room for the street that runs through.
    if (gate > 0 && gate < e.len) { w.quad(K, 0, gate - 2.6, -1.5, G); w.quad(K, gate + 2.6, e.len, -1.5, G); w.quad(K, gate - 2.6, gate + 2.6, 3.85, G + 0.6, 0.02); } else w.quad(K, 0, e.len, -1.5, G);
    for (let k = 0; k < n; k++) if (Math.abs((k + 0.5) * s - gate) > 5) { const a = k * s + 0.8, b = (k + 1) * s - 0.8; if (k % 3 === 1) { w.quad(LOUVRE, a, b, 0.1, 2.9, 0.02); for (let y = 0.4; y < 2.9; y += 0.32) w.quad(DARK, a, b, y, y + 0.05, 0.03); } else w.pane(a, b, 0.5, 2.9, { n: 3, shop: k % 3 === 0, d: 0.03, depth: 0.01, rails: [2.2] }); }
    for (let k = 0; k <= N; k++) {
      const y = G + k * H, last = k === N;
      w.box(K2, 0, e.len, y - 0.25, y + 0.95, 0, 0.18); // the beam is the parapet of the deck above it
      for (let q = s / 2; q < e.len; q += s) w.quad(SEAM, q - 0.02, q + 0.02, y - 0.25, y + 0.95, 0.19);
      if (last) { f.quad(K, w.P(0, y + 0.95, 0), w.P(e.len, y + 0.95, 0), w.P(e.len, y, 0), w.P(0, y, 0), [-e.n[0], 0, -e.n[1]]); continue; }
      const y1 = y + H - 0.25; // the opening is from y + 0.95 to y1
      w.quad(VOID, 0, e.len, y + 0.9, y1, -IN); w.ledge(CEIL, 0, e.len, y1, -IN, 0, DOWN); f.quad(CEIL, w.P(0, y + 0.95, 0), w.P(e.len, y + 0.95, 0), w.P(e.len, y, 0), w.P(0, y, 0), [-e.n[0], 0, -e.n[1]]);
      for (let c = 0; c < n; c++) {
        const t = (c + 0.5) * s, h = hash01(c * 31 + k * 77 + i * 7);
        w.quad(LAMP, t - 0.6, t + 0.6, y1 - 0.12, y1 - 0.06, -2.4);
        for (const o of [-1.25, 1.25]) { const q = hash01(c * 13 + k * 5 + i * 3 + o * 8); if (q > 0.6) continue; const hex = TINTS[Math.floor(q * 97) % TINTS.length]; w.box(hex, t + o - 0.86, t + o + 0.86, y + 0.3, y + 1.0, -4.8, -0.7); w.box(UNLIT, t + o - 0.68, t + o + 0.68, y + 1.0, y + 1.42, -3.9, -1.5); w.ledge(hex, t + o - 0.66, t + o + 0.66, y + 1.425, -3.7, -1.8); } // parked cars show above the beams
        if (h < 0.5) w.box(CEIL, t - 0.15, t + 0.15, y + 0.9, y1, -IN + 0.1, -IN + 0.5);
      }
    }
    for (let k = 0; k <= n; k++) { const t = Math.min(e.len - 0.3, Math.max(0.3, k * s)); if (Math.abs(t - gate) < 2.9) { w.box(K, t - 0.3, t + 0.3, 3.9, TOP + 0.95, 0, 0.5); continue; } w.box(K, t - 0.3, t + 0.3, -1, TOP + 0.95, 0, 0.5); }
  });
  const y = g + TOP;
  p.prism(p.grow(ring, -0.05), y - 0.3, y, CEIL, paint('#77756f', 'roofing'));
  // Parked cars in rows on the roof, and two stair towers.
  /** Upright body that narrows from (a, b) to (c, d), half width and half length; `top` = colour of its lid. */
  const lump = (x, z, a, b, c, d, y0, y1, hex, top) => { const r = (u, v) => [[x - u, z - v], [x + u, z - v], [x + u, z + v], [x - u, z + v]], q = r(c, d); f.slope(r(a, b), q, y0, y1, hex); f.quad(top, ...q.map(([u, v]) => [u, y1, v]), UP); };
  const line = p.grow(ring, -4).flat(), towers = [L([70, -300]), L([150, -300])], white = flat('#d9d7d0');
  for (let x = -120; x < 60; x += 2.6) for (let z = -170, k = 0; z < -60; z += k++ % 2 ? 5.4 : 11.5) if (pointInRing(x, z, line) && !towers.some(([a, b]) => Math.hypot(a - x, b - z) < 8)) {
    const q = hash01(Math.round(x * 3) + Math.round(z) * 17);
    f.quad(white, [x - 1.35, y + 0.02, z - 2.4], [x - 1.25, y + 0.02, z - 2.4], [x - 1.25, y + 0.02, z + 2.4], [x - 1.35, y + 0.02, z + 2.4], UP);
    if (q < 0.42) { const hex = TINTS[Math.floor(q * 997) % TINTS.length]; lump(x, z, 0.88, 2.15, 0.88, 2.15, y + 0.2, y + 0.9, hex, hex); lump(x, z + 0.2, 0.78, 1.25, 0.66, 0.85, y + 0.9, y + 1.42, UNLIT, hex); }
  }
  for (const [x, z] of towers) hut(p, f, [[x - 3, z - 4], [x + 3, z - 4], [x + 3, z + 4], [x - 3, z + 4]], y - 0.3, y + 4.2, K);
}

/** Low roofs over the indoor streets and the square, with ridges of glass, and the glazed fronts where the streets come out. */
function streets(p, f, at) {
  const y = at([46, -100]) + 8.6, T = flat('#6f7371'), PALE = flat('#c8c6bd'), BRASS = flat('#8b7a55');
  const roof = (...v) => { const r = plot(...v), q = p.grow(r, 0.3); p.prism(q, y - 0.4, y, T, FELT); return r; };
  const ridge = (a, b, w) => { // glass ridge from a to b
    const [x0, z0] = L(a), [x1, z1] = L(b), l = Math.hypot(x1 - x0, z1 - z0), nx = (-(z1 - z0) / l) * w, nz = ((x1 - x0) / l) * w, n = Math.round(l / 1.6), h = w * 0.55, m = (q) => [x0 + (x1 - x0) * q, z0 + (z1 - z0) * q];
    for (const s of [-1, 1]) {
      f.quad(UNLIT, [x0 + nx * s, y + 0.35, z0 + nz * s], [x1 + nx * s, y + 0.35, z1 + nz * s], [x1, y + 0.35 + h, z1], [x0, y + 0.35 + h, z0], [nx * s, w, nz * s]);
      f.quad(T, [x0 + nx * s, y - 0.1, z0 + nz * s], [x1 + nx * s, y - 0.1, z1 + nz * s], [x1 + nx * s, y + 0.35, z1 + nz * s], [x0 + nx * s, y + 0.35, z0 + nz * s], [nx * s, 0, nz * s]);
      for (let k = 0; k <= n; k++) { const [x, z] = m(k / n); rod(f, [x + nx * s, y + 0.38, z + nz * s], [x, y + 0.39 + h, z], 0.04, PALE); }
    }
    for (const [x, z, s] of [[x0, z0, -1], [x1, z1, 1]]) f.tri(UNLIT, [x + nx, y + 0.35, z + nz], [x - nx, y + 0.35, z - nz], [x, y + 0.35 + h, z], [(x1 - x0) * s, 0, (z1 - z0) * s]);
  };
  roof([49.1, -95.2], [46.3, -105], [121.9, -130], [133.6, -118.7]); ridge([54, -101.5], [122, -122.5], 2.6); // Postgatan, west
  roof([121.9, -130], [96.3, -222.6], [121.9, -226.6], [147, -133.5]); ridge([112, -217], [134, -136], 3.6); // the square
  roof([121.9, -130], [147, -133.5], [143.5, -121], [133.6, -118.7]); roof([133.6, -118.7], [143.5, -121], [156.5, -75.7], [146.2, -73]); ridge([139, -119], [150.5, -77], 2.4);
  roof([143.5, -121], [147, -133.5], [241.5, -160.3], [244.9, -150.5]); ridge([152, -129], [236, -153.5], 2.6);
  roof([83.9, -52.8], [92.5, -45.7], [150.3, -64.2], [146.2, -73]); ridge([95, -52], [145, -67.5], 2.2);
  roof([146.2, -73], [156.5, -75.7], [160, -67.4], [150.3, -64.2]);
  roof([156.5, -75.7], [213.4, -92.1], [215.8, -84.8], [160, -67.4]); ridge([161, -72.5], [210, -87], 2.2);
  roof([95.8, -224.5], [93, -234.4], [133.8, -247.1], [137, -234.2], [121.9, -226.6], [96.3, -222.6]);
  /** Glazed front from a to b with doors in a brass portal, open where the street runs through. */
  const front = (a, b, inside, gate, canopy) => {
    const A = L(a), B = L(b), len = Math.hypot(B[0] - A[0], B[1] - A[1]), I = L(inside); let n = [(B[1] - A[1]) / len, -(B[0] - A[0]) / len];
    if ((I[0] - A[0]) * n[0] + (I[1] - A[1]) * n[1] > 0) n = [-n[0], -n[1]];
    const g = at(gate), w = onWall(f, { a: A, b: B, len, n }, g, Math.round(a[0])), q = L(gate), t = ((q[0] - A[0]) * (B[0] - A[0]) + (q[1] - A[1]) * (B[1] - A[1])) / len, l = Math.max(0.05, t - 2.6), r = Math.min(len - 0.05, t + 2.6), top = y - g;
    if (l > 0.6) w.pane(0, l, -0.3, 3.9, { shop: true, n: Math.max(1, Math.round(l / 1.1)), rails: [2.4], frame: BRASS, d: 0.02, depth: 0.01, bar: 0.09 });
    if (len - r > 0.6) w.pane(r, len, -0.3, 3.9, { shop: true, n: Math.max(1, Math.round((len - r) / 1.1)), rails: [2.4], frame: BRASS, d: 0.02, depth: 0.01, bar: 0.09 });
    w.box(BRASS, 0, len, 3.85, 4.7, -0.1, 0.12); w.quad(T, 0, len, 4.7, top, 0);
    if (!canopy) { w.pane(0.3, len - 0.3, 4.9, top - 0.5, { n: Math.round(len / 1.6), lit: 0.8, blinds: 0, d: 0.03, depth: 0.01 }); return; }
    const k = 8, R = 3.3, c = (i) => { const q = (Math.PI / 2) * (i / k); return [4.7 + Math.sin(q) * (top - 5), Math.cos(q) * R]; }; // quarter round of glass over the pavement
    for (let i = 0; i < k; i++) { const [y0, d0] = c(i), [y1, d1] = c(i + 1); f.quad(i % 2 ? UNLIT : LIT, w.P(0, y0, d0), w.P(len, y0, d0), w.P(len, y1, d1), w.P(0, y1, d1), [n[0], 0.7, n[1]]); for (let j = 0; j <= 6; j++) rod(f, w.P((len * j) / 6, y0, d0 + 0.05), w.P((len * j) / 6, y1, d1 + 0.05), 0.05, PALE); }
    w.box(BRASS, 0, len, 4.45, 4.75, 0, R + 0.1);
  };
  front([49.1, -95.2], [46.3, -105], [70, -105], [47.7, -97.4], true);
  front([241.5, -160.3], [244.9, -150.5], [220, -145], [243.9, -153.6], true);
  front([92.5, -45.7], [84.3, -51.3], [100, -53], [87, -49.4], false);
  front([213.4, -92.1], [215.8, -84.8], [200, -84], [214.6, -88.4], false);
  front([96.3, -222.6], [93, -234.4], [110, -232], [95.2, -226.6], false);
  front([133.8, -247.1], [137, -234.2], [120, -235], [135.6, -238], false);
}

export default [{
  name: 'Nordstan', at: [80, -10], origin: ORIGIN, heading: HEADING, door: L([46, -98]), keep: 210, fine: true,
  build(p, f) {
    const at = (v) => p.ground(...L(v)); // height of the pavement
    castHouse(p, f, at([32, -153])); marbleHouse(p, f, at([56, -71])); thule(p, f, at([80, 5]));
    terrazzo(p, f, at([120, 5])); paleHouse(p, f, at([147, -3]), PLOTS.paleWest, [[3.4, 1], [10.6, 6], [10.4, 6], [8.6, 6], [1.8, 0]].reverse(), 51, false);
    paleHouse(p, f, at([184, -14]), PLOTS.paleEast, [[2, 0], [8, 5], [8.4, 5]].reverse(), 57, true); entrance(p, f, at([170, -10]));
    bronzeHouse(p, f, at([206, -20]));
    canalHouse(p, f, at([228, -26]), PLOTS.white, { wall: plaster('#d3cdbf'), trim: plaster('#e2ddd1'), low: plaster('#d9d3c6'), floors: 4, n: 7, h: 3.3, seed: 71, roof: metal('#565b5d') });
    canalHouse(p, f, at([241, -30]), PLOTS.pink, { wall: plaster('#cda08f'), trim: plaster('#e9e3d8'), low: plaster('#e4ddd0'), floors: 4, n: 4, h: 3.2, seed: 81, roof: metal('#5d6263'), w: 1.2 });
    chemist(p, f, at([268, -72])); hotel(p, f, at([252, -130])); femman(p, f, at([222, -190])); bank(p, f, at([5, -254])); carPark(p, f, at([120, -327]));
    streets(p, f, at);
  },
}];
