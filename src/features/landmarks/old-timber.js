// Parts of old timber houses, for the ones moved to Slottsskogen: a house with two gables, a roof of turf, walls of lying logs, wheels of stone.
// Local frame as in landmarks-buildings.js, with the ridge along x.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { along, board, DOWN, ledge, UP } from './boards.js';
import { edges, rect } from './facade.js';

const mix = (a, b, t) => a + (b - a) * t;
const TURF = ['#6d7448', '#737a4c', '#69704a', '#787c50', '#70774a', '#7f8056'].map((h) => paint(h, 0)), BLADES = ['#7f8a4e', '#98995f', '#6c7a42', '#a9a26c', '#74823f'].map((h) => paint(h, 0));
const MILLSTONE = paint('#8f8b82', 'granite'), CHINK = paint('#2b2520', 0);
export const FIELDSTONE = paint('#87827a', 'rubble');

/**
 * Four walls and a roof with a gable at both ends. `o`: x and z = [from, to]; foot, eave and ridge = heights of the underside of the roof over the walls and in the middle;
 * back = the same as eave, for the wall at z[0]; wall, roof, verge (its boards), edge (the board under the eaves), under (the soffit) = colours; over = how far the eaves stand out; ends = how far the verge does, at x[0] and x[1];
 * thick = of the roof. Returns top(z), the height of its upper side, and the edges() of the walls.
 */
export function gabled(f, { x: [x0, x1], z: [z0, z1], foot, eave, ridge, back = eave, wall, roof, verge, under = verge, edge = verge, over = 0.4, ends = [0.35, 0.35], thick = 0.14 }) {
  const m = z0 + ((z1 - z0) * (ridge - back)) / (2 * ridge - eave - back), ring = rect(x0, x1, z0, z1), lie = (z) => (z > m ? mix(ridge, eave, (z - m) / (z1 - m)) : mix(ridge, back, (m - z) / (m - z0))), a = x0 - ends[0], b = x1 + ends[1];
  edges(ring).forEach((e, i) => {
    const y = i % 2 ? Math.min(eave, back) : i ? eave : back; // under a gable the wall goes up to the lower of the two eaves
    f.quad(wall, [e.a[0], foot, e.a[1]], [e.b[0], foot, e.b[1]], [e.b[0], y, e.b[1]], [e.a[0], y, e.a[1]], [e.n[0], 0, e.n[1]]);
  });
  const low = Math.min(eave, back);
  for (const [x, s] of [[x0, -1], [x1, 1]]) { f.tri(wall, [x, low, z0], [x, low, z1], [x, ridge, m], [s, 0, 0]); if (eave !== back) f.tri(wall, [x, low, eave > back ? z1 : z0], [x, Math.max(eave, back), eave > back ? z1 : z0], [x, ridge, m], [s, 0, 0]); }
  for (const [z, s] of [[z0 - over, -1], [z1 + over, 1]]) {
    const y = lie(z), up = y + thick, top = ridge + thick;
    f.quad(roof, [a, up, z], [b, up, z], [b, top, m], [a, top, m], UP);
    f.quad(under, [a, y, z], [b, y, z], [b, ridge, m], [a, ridge, m], DOWN);
    f.quad(edge, [a, y - 0.05, z], [b, y - 0.05, z], [b, up, z], [a, up, z], [0, 0, s]);
    for (const [x, d] of [[a, -1], [b, 1]]) { // the verge: a broad board, and a narrower one over it that covers the edge of the roof
      const slab = (x, lo, hi, out) => { f.quad(verge, [x, y + lo, z], [x, ridge + lo, m], [x, ridge + hi, m], [x, y + hi, z], [out, 0, 0]); };
      slab(x, -0.14, thick + 0.04, d); slab(x - d * 0.04, -0.14, thick + 0.04, -d);
      f.quad(verge, [x, up + 0.04, z], [x, top + 0.04, m], [x - d * 0.16, top + 0.04, m], [x - d * 0.16, up + 0.04, z], UP);
      f.quad(verge, [x, y - 0.14, z], [x, ridge - 0.14, m], [x - d * 0.04, ridge - 0.14, m], [x - d * 0.04, y - 0.14, z], DOWN);
    }
  }
  return { mid: m, top: (z) => lie(z) + thick, walls: edges(ring), from: [a, z0 - over], to: [b, z1 + over] };
}

/** Grass on a roof made by gabled(): uneven sods, and blades on them, longest along the ridge and over the eaves. */
export function turfed(f, { from: [x0, z0], to: [x1, z1], mid, top }, seed, { tall = 0.3, dense = 7 } = {}) {
  const r = (i, k) => hash01(seed * 31.7 + i * 12.9 + k * 4.7), nx = Math.ceil((x1 - x0 - 0.3) / 0.55);
  for (const [zEave, s] of [[z0, -1], [z1, 1]]) {
    const nz = Math.ceil(Math.abs(zEave - mid) / 0.55), P = (i, k) => { const z = mix(mid, zEave, k / nz), edge = i === 0 || i === nx || k === nz; return [x0 + 0.15 + ((x1 - x0 - 0.3) * i) / nx, top(z) + (edge ? 0.03 : 0.05 + 0.09 * r(i, s * k)) , z]; };
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) f.quad(TURF[Math.floor(r(i + 0.5, s * (k + 0.5)) * TURF.length)], P(i, k), P(i + 1, k), P(i + 1, k + 1), P(i, k + 1), UP);
    const many = Math.round(Math.abs(zEave - mid) * (x1 - x0) * dense);
    for (let i = 0; i < many; i++) {
      const t = r(i, s * 90), z = mix(mid, zEave, t * t), x = x0 + 0.2 + (x1 - x0 - 0.4) * r(i, s * 91), y = top(z) + 0.02, h = tall * (0.5 + 0.8 * r(i, s * 92)), hex = BLADES[Math.floor(r(i, s * 93) * BLADES.length)];
      for (let k = 0; k < 3; k++) {
        const q = r(i, s * 94) * 6 + k * 2.1, c = Math.cos(q), d = Math.sin(q), l = h * (0.25 + 0.3 * r(i, 95 + k));
        f.fine.tri(hex, [x - d * 0.03, y, z + c * 0.03], [x + d * 0.03, y, z - c * 0.03], [x + c * l, y + h * (0.75 + 0.25 * k / 2), z + d * l], [c * 0.3, 1, d * 0.3]);
      }
    }
  }
}

/** Lying logs before a wall that stands `from` to `to` on ring `ring`: `n` courses, their dark joints, and their ends past the corners. */
export function logs(f, ring, y0, y1, n, hexes, out = 0.07) {
  const h = (y1 - y0) / n;
  edges(ring).forEach((e, i) => {
    const P = along(e);
    f.quad(CHINK, P(0, y0, 0.01), P(e.len, y0, 0.01), P(e.len, y1, 0.01), P(0, y1, 0.01), P.n);
    for (let k = 0; k < n; k++) {
      const y = y0 + k * h + (i % 2 ? h / 2 : 0), top = Math.min(y1, y + h - 0.025), past = 0.24 + 0.05 * hash01(i * 7 + k); // the logs of two walls that meet lie half a log apart
      ledge(f, P, hexes[(i * 3 + k * 5) % hexes.length], -past, e.len + past, y, top, out, -out);
      for (const t of [-past, e.len + past]) f.quad(hexes[(i + k) % hexes.length], P(t, y, -out), P(t, y, out), P(t, top, out), P(t, top, -out), P.u.map((v) => v * Math.sign(t)));
      for (const [a, b] of [[-past, 0], [e.len, e.len + past]]) f.quad(hexes[k % hexes.length], P(a, y, -out), P(b, y, -out), P(b, top, -out), P(a, top, -out), P.n.map((v) => -v));
    }
  });
}

/** A chimney from inside the roof up to `top`, `wide` = half its size below and above, whitewashed, with a dark cover of sheet. */
export function chimney(f, x, z, y0, top, [w0, d0], [w1, d1], hex, cover) {
  const at = (w, d, y) => [[x - w, z - d], [x + w, z - d], [x + w, z + d], [x - w, z + d]].map(([a, c]) => [a, y, c]), low = at(w0, d0, y0), high = at(w1, d1, top);
  [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0]].forEach((n, i) => { const k = (i + 1) % 4; f.quad(hex, low[i], low[k], high[k], high[i], n); });
  const cap = rect(x - w1, x + w1, z - d1, z + d1);
  f.band(cap, top - 0.02, top + 0.1, 0.05, cover); f.quad(cover, ...at(w1, d1, top + 0.1), UP);
}

/** Upright boards that stand out: one on each corner of the ring `ring`, `w` wide on both walls. */
export function corners(f, ring, y0, y1, w, hex, out = 0.05) {
  for (const e of edges(ring)) { const P = along(e), top = typeof y1 === 'function' ? y1(e) : y1; ledge(f, P, hex, -out, w, y0, top, out); ledge(f, P, hex, e.len - w, e.len + out, y0, top, out); }
}

/** A millstone on three stones: a table on the grass. */
export function millstoneTable(p, f, x, z, y, r = 0.95) {
  for (let i = 0; i < 3; i++) { const q = i * 2.09 + 0.4, a = x + Math.cos(q) * r * 0.55, c = z + Math.sin(q) * r * 0.55; f.walls(rect(a - 0.16, a + 0.16, c - 0.13, c + 0.13), y - 0.25, y + 0.55, MILLSTONE); }
  p.cyl(r, r, 0.2, 20, MILLSTONE, x, y + 0.65, z); p.cyl(0.11, 0.11, 0.02, 8, CHINK, x, y + 0.76, z);
}

/** A white flagpole with a ball on top. */
export function flagpole(p, x, z, y, tall, hex, ball) { p.cyl(0.035, 0.07, tall, 8, hex, x, y + tall / 2 - 0.1, z); p.ball(0.11, ball, x, y + tall, z); }

/** The board of a wall point: metres to the right as seen from outside, height, metres out. */
export const wallBoard = (x, z, nx, nz) => board([x, z], [nz, -nx], [nx, nz]);
