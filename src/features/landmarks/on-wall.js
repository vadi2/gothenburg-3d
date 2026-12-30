// Tools for modern houses, on top of facade.js: windows, boxes and shop fronts measured along a wall, and busy flat roofs.
import { paint } from '../../core/landmark-kit.js';
import { hash01, pointInRing } from '../../core/geo.js';
import { LIT, ROOM, UNLIT, edges } from './facade.js';

const flat = (hex) => paint(hex, 0);
export const FELT = paint('#6b6d6c', 'roofing'), BLIND = paint('#a7adab', 'enamel'), SHOP = paint('#3a4549', 'paneLit'), STEEL = flat('#4a4f51'), PLANT = flat('#8b908f'), LOUVRE = flat('#5b6061');
export const SEAM = flat('#25272a');
const DARK = flat('#26292b'), UP = [0, 1, 0], DOWN = [0, -1, 0];

/** Wall from a to b that looks away from the point `from`. */
export function wallOf(a, b, from) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / len, (a[0] - b[0]) / len];
  const s = (a[0] - from[0]) * n[0] + (a[1] - from[1]) * n[1] < 0 ? -1 : 1;
  return { a, b, len, n: [n[0] * s, n[1] * s] };
}

/** Tools for a wall `e` (see edges) with the pavement at `g`: t = m along it, y = m above the pavement, d = m out of it.
 * `far` = seen from the air at most: windows are only glass. */
export function onWall(f, e, g, seed, far = false) {
  const ux = (e.b[0] - e.a[0]) / e.len, uz = (e.b[1] - e.a[1]) / e.len, N = [e.n[0], 0, e.n[1]], A = [ux, 0, uz], Z = [-ux, 0, -uz];
  const P = (t, y, d) => [e.a[0] + ux * t + e.n[0] * d, g + y, e.a[1] + uz * t + e.n[1] * d];
  let count = 0;
  const fine = f.fine ?? f, thin = (hex, t0, t1, y0, y1, d) => { if (t1 - t0 > 0.01) fine.quad(hex, P(t0, y0, d), P(t1, y0, d), P(t1, y1, d), P(t0, y1, d), N); }; // frames, reveals and blinds: no shadow of their own
  const layer = (d) => (d > 0.001 && d < 0.31 ? fine : f); // so are thin things on the wall
  const reveals = (hex, t0, t1, y0, y1, d0, d1) => { // the four sides of a hole
    for (const [y, dir] of [[y0, UP], [y1, DOWN]]) fine.quad(hex, P(t0, y, d0), P(t1, y, d0), P(t1, y, d1), P(t0, y, d1), dir);
    for (const [t, dir] of [[t0, A], [t1, Z]]) fine.quad(hex, P(t, y0, d0), P(t, y0, d1), P(t, y1, d1), P(t, y1, d0), dir);
  };
  const w = {
    len: e.len, P, N, A, // A = the way along the wall
    quad(hex, t0, t1, y0, y1, d = 0) { if (t1 - t0 > 0.01 && y1 - y0 > 0.01) layer(d).quad(hex, P(t0, y0, d), P(t1, y0, d), P(t1, y1, d), P(t0, y1, d), N); },
    ledge(hex, t0, t1, y, d0, d1, dir = UP) { layer(d1).quad(hex, P(t0, y, d0), P(t1, y, d0), P(t1, y, d1), P(t0, y, d1), dir); },
    /** Box from depth d0 out to d1. No back. */
    box(hex, t0, t1, y0, y1, d0, d1, ends = true) {
      w.quad(hex, t0, t1, y0, y1, d1); w.ledge(hex, t0, t1, y1, d0, d1); w.ledge(hex, t0, t1, y0, d0, d1, DOWN);
      if (ends) for (const [t, dir] of [[t0, Z], [t1, A]]) layer(d1).quad(hex, P(t, y0, d0), P(t, y0, d1), P(t, y1, d1), P(t, y1, d0), dir);
    },
    /** A blank field set `depth` back into the wall, with sides of `reveal`. */
    sunk(hex, reveal, t0, t1, y0, y1, depth) { w.quad(hex, t0, t1, y0, y1, -depth); reveals(reveal, t0, t1, y0, y1, -depth, 0); },
    /** A hole in the wall: reveals, `n` panes between mullions, now and then a blind half down. */
    pane(t0, t1, y0, y1, { depth = 0.22, n = 1, rails = [], frame = STEEL, reveal = null, lit = 0.35, shop = false, bar = 0.05, d = 0, blinds = 0.3, widths = null } = {}) {
      const g0 = d - depth;
      if (far) { const h = hash01(seed * 7919 + 31 * count++); w.quad(h < 0.2 ? BLIND : h < 0.3 ? ROOM : UNLIT, t0, t1, y0, y1, d); return; }
      if (reveal) reveals(reveal, t0, t1, y0, y1, g0, d);
      const at = [0]; // where the mullions are
      if (widths) { const sum = widths.reduce((a, b) => a + b, 0); let s = 0; for (const q of widths) at.push((s += q) / sum); } else for (let i = 1; i <= n; i++) at.push(i / n);
      for (let i = 0; i + 1 < at.length; i++) {
        const a = t0 + (t1 - t0) * at[i], b = t0 + (t1 - t0) * at[i + 1], h = hash01(seed * 7919 + 31 * count++), h2 = hash01(seed * 613 + 57 * count);
        if (shop && b - a > 0.5 && y1 - y0 > 1.5 && y0 < 1.35) { const [x, y, z] = P((a + b) / 2, y0, g0); f.panes?.push({ x, y, z, nx: N[0], nz: N[2], w: b - a, h: y1 - y0 }); }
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
    /** From l to r shops.js may open a shop, `d` m out of the wall. posts: what else comes down to the pavement there, 0.3 m to each side. */
    bay(l, r, { d = 0, posts = [] } = {}) {
      const free = [l - 0.3, ...posts.filter((t) => t > l && t < r), r + 0.3];
      for (let k = 1; k < free.length; k++) { const [x, , z] = P((free[k - 1] + free[k]) / 2, 0, d); f.bays?.push({ x, z, nx: N[0], nz: N[2], w: free[k] - free[k - 1] - 0.6, back: -d }); }
    },
    /** Shop windows from the pavement up, where shops.js may open shops, between piers `pier` wide; a sill, a rail for the door height and a blank sign band. */
    shops(hex, top, n, pier, { a = 0, b = e.len, sign = 0.7, frame = STEEL, depth = 0.35, foot = -1.5, panes = 3, signHex = DARK, posts = [] } = {}) {
      const s = (b - a) / n;
      for (let i = 0; i < n; i++) {
        const l = a + s * i + pier / 2, r = a + s * (i + 1) - pier / 2;
        w.quad(hex, a + s * i, l, foot, top); w.quad(hex, r, a + s * (i + 1), foot, top);
        w.bay(l, r, { posts });
        w.quad(hex, l, r, foot, 0.3); w.quad(signHex, l, r, top - sign, top, -0.06);
        w.pane(l, r, 0.3, top - sign, { shop: true, n: Math.max(1, Math.round((r - l) / (panes === 3 ? 1.7 : panes))), rails: [2.5], frame, reveal: hex, depth });
      }
    },
  };
  return w;
}

/** Thin bar from a to b, three-sided and without ends: a tenth of the triangles of a kit limb. */
export function rod(f, a, b, r, hex) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, u = Math.abs(d[1]) > l * 0.9 ? [1, 0, 0] : [0, 1, 0];
  const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], v = cross(d, u), n = Math.hypot(...v), V = v.map((q) => q / n), W = cross(V, d).map((q) => q / l);
  const at = (o, i) => { const c = Math.cos(i * 2.0944 + 1.5708) * r, s = Math.sin(i * 2.0944 + 1.5708) * r; return o.map((q, k) => q + V[k] * c + W[k] * s); };
  for (let i = 0; i < 3; i++) { const m = [0, 1, 2].map((k) => at([0, 0, 0], i)[k] + at([0, 0, 0], i + 1)[k]); f.quad(hex, at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), m); }
}

/** Flat roof behind a parapet: coping, inner side and felt, with machines, vents and roof lights standing about. */
export function flatRoof(p, f, ring, y, { up = 0.7, coping = PLANT, inside = coping, busy = 1, taken = null, edge = 0.4, deck = FELT } = {}) {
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
export function hut(p, f, ring, y0, y1, hex, top = FELT) { p.prism(ring, y0, y1, hex, top); f.band(ring, y1 - 0.12, y1 + 0.08, 0.12, STEEL); }
/** Middle of a plot, and the plot shrunk to `k` of its size around it. */
export const mid = (r) => [r.reduce((s, v) => s + v[0], 0) / r.length, r.reduce((s, v) => s + v[1], 0) / r.length];
export const toward = (r, k) => { const [x, z] = mid(r); return r.map((v) => [x + (v[0] - x) * k, z + (v[1] - z) * k]); };
