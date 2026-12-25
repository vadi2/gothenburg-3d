// What the houses of Emilsborg share (T53): outlines in the city's coordinates, walls laid in strips of colour, rows of windows, spiral stairs. See docs/reference/emilsborg.md.
import { paint } from '../core/landmark-kit.js';
import { at, edges } from '../features/landmarks/facade.js';

export const FELT = paint('#6c777c', 'roofing'), DARK = paint('#33383b', 'enamel'), CELLS = paint('#20272f', 'enamel'), VENT = paint('#a9b0b2', 'enamel'), CONCRETE = paint('#a5a29a', 'step');

/** Corners in the city's coordinates [x, z], seen from the site's origin. */
export const from = ([x, z]) => (ring) => ring.map(([a, b]) => [a - x, b - z]);

/** The stretch from t0 to t1 of a wall, as a wall of its own. */
export const part = (e, t0, t1) => ({ ...e, a: at(e, t0), b: at(e, t1), len: t1 - t0 });

/** Stretch of wall in one colour. */
export function strip(f, e, t0, t1, y0, y1, hex, out = 0) {
  const [a, b] = [at(e, t0, out), at(e, t1, out)];
  f.quad(hex, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [e.n[0], 0, e.n[1]]);
}

const PANE = { fw: 0.05, out: 0.02, depth: 0.12, bars: [0, 0], lit: 0.35 };

/** A window with its middle `t` along a wall, unless the ground there reaches over its sill. */
export function pane(p, f, e, t, y, w, h, o = {}) {
  if (p.ground(...at(e, t, 0.4)) > y - 0.2) return;
  f.window(...at(e, t), ...e.n, y, w, h, { frame: DARK, ...PANE, ...o });
}

/** A flat roof with an edge of sheet. */
export function flat(p, f, ring, y, { edge = DARK, over = 0.12, top = FELT, thick = 0.35 } = {}) {
  p.prism(p.grow(ring, over), y - thick, y, edge, top);
}

/** Solar cells on a flat roof, in the band between two parts of the way from one long side to the other. */
export function cells(f, one, other, s0, s1, y) {
  const n = Math.min(one.length, other.length), pick = (line, i) => line[Math.round((i * (line.length - 1)) / (n - 1))];
  const mix = (i, s, t) => { const a = pick(one, i), b = pick(other, i), c = pick(one, i + 1), d = pick(other, i + 1), u = [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t], v = [b[0] + (d[0] - b[0]) * t, b[1] + (d[1] - b[1]) * t]; return [u[0] + (v[0] - u[0]) * s, y, u[1] + (v[1] - u[1]) * s]; };
  for (let i = 0; i < n - 1; i++) f.quad(CELLS, mix(i, s0, 0.04), mix(i, s1, 0.04), mix(i, s1, 0.96), mix(i, s0, 0.96), [0, 1, 0]);
}

/** A spiral stair of steel round a post at [x, z]. */
export function spiral(p, [x, z], y0, y1, hex) {
  const turn = 3, steps = 14, r = 1.1, n = Math.ceil(((y1 - y0) / turn) * steps), spot = (i, d) => [x + Math.cos((i / steps) * 2 * Math.PI) * d, z + Math.sin((i / steps) * 2 * Math.PI) * d];
  p.limb([x, y0, z], [x, y1 + 1, z], 0.09, 0.09, hex, 6);
  for (let i = 0; i < n; i++) {
    const y = y0 + ((y1 - y0) * (i + 1)) / n, [a, b] = [spot(i, r), spot(i + 1, r)];
    p.prism([[x, z], a, b], y - 0.05, y, hex, hex);
    p.limb([a[0], y + 0.95, a[1]], [b[0], y + 0.95 + (y1 - y0) / n, b[1]], 0.03, 0.03, hex, 4);
    if (i % 2 === 0) p.limb([a[0], y, a[1]], [a[0], y + 0.95, a[1]], 0.02, 0.02, hex, 4);
  }
}

/** A balcony before a wall: a slab and a railing of thin bars, one every `gap` m. */
export function balcony(p, f, e, t, y, w, d, slab, rail, gap = 0.35) {
  const [a, b, c, g] = [at(e, t - w / 2), at(e, t - w / 2, d), at(e, t + w / 2, d), at(e, t + w / 2)];
  p.prism([a, b, c, g], y - 0.18, y, slab, slab);
  for (const [u, v] of [[a, b], [b, c], [c, g]]) {
    p.limb([u[0], y + 1.05, u[1]], [v[0], y + 1.05, v[1]], 0.03, 0.03, rail, 4);
    const len = Math.hypot(v[0] - u[0], v[1] - u[1]), n = Math.max(1, Math.round(len / gap));
    for (let i = 0; i <= n; i++) { const q = [u[0] + ((v[0] - u[0]) * i) / n, u[1] + ((v[1] - u[1]) * i) / n]; p.limb([q[0], y, q[1]], [q[0], y + 1.05, q[1]], 0.012, 0.012, rail, 3); }
  }
}

export { edges, at };
