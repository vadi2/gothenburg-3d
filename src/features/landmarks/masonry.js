// Masonry details shared by the landmarks: plinths that step up a hill, buttresses, corbels, gables, lanterns.
// All of them hand flat faces to a facade (`f`, see facade.js); `e` is a wall as given by edges().
import { C, paint } from '../../core/landmark-kit.js';

const IRON = paint('#25292b', 0), LAMP = paint('#d2bb88', 'paneLit');
const at = (e, t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len];

/** Plinth along walls on a slope: level courses that step up with the ground, `above` metres over it, with a sloping top. */
export function steppedBase(p, f, walls, drop, hex, { out = 0.22, above = 0.6, step = 0.6, seg = 1.5, least = 0.6 } = {}) {
  for (const e of walls) {
    const n = Math.max(1, Math.round(e.len / seg)), top = (i) => Math.max(least, Math.ceil((Math.max(p.ground(...at(e, (e.len * i) / n)), p.ground(...at(e, (e.len * (i + 1)) / n))) + above) / step) * step);
    for (let i = 0, k; i < n; i = k) {
      const y = top(i);
      for (k = i + 1; k < n && top(k) === y; k++);
      const t0 = i ? (e.len * i) / n : -out, t1 = k < n ? (e.len * k) / n : e.len + out;
      buttress(f, ...at(e, (t0 + t1) / 2), ...e.n, t1 - t0, -drop, [[y, out]], hex, hex, 0.5);
    }
  }
}

/** Pier against a wall in stages [[top, depth], …] from the ground up, each with a weathered slope of `cap` on top. */
export function buttress(f, x, z, nx, nz, w, y0, stages, hex, cap, pitch = 1.1) {
  const P = (u, y, d) => [x + nz * u + nx * d, y, z - nx * u + nz * d], h = w / 2;
  stages.forEach(([y, d], i) => {
    const next = stages[i + 1]?.[1] ?? 0, rise = y + (d - next) * pitch;
    f.block(x, z, nx, nz, w, i ? stages[i - 1][0] : y0, y, d, hex);
    f.quad(cap, P(-h, y, d), P(h, y, d), P(h, rise, next), P(-h, rise, next), [nx, 1, nz]);
    for (const s of [-1, 1]) f.tri(cap, P(s * h, y, d), P(s * h, y, next), P(s * h, rise, next), [nz * s, 0, -nx * s]);
  });
}

/** The direction half way between two walls, for a buttress on the corner where they meet. */
export function bisect({ n: a }, { n: b }) { const l = Math.hypot(a[0] + b[0], a[1] + b[1]); return [(a[0] + b[0]) / l, (a[1] + b[1]) / l]; }

/** Row of small brackets under a cornice; their tops are at `y`. */
export function corbels(f, e, y, hex, { pitch = 0.8, w = 0.3, h = 0.32, d = 0.2 } = {}) {
  const n = Math.max(1, Math.round(e.len / pitch));
  for (let i = 0; i < n; i++) f.block(...at(e, (e.len * (i + 0.5)) / n), ...e.n, w, y - h, y, d, hex);
}

/** The same climbing a gable `half` wide on each side of (x, z), from the eaves `y0` to the ridge `y1`. */
export function gableCorbels(f, x, z, nx, nz, half, y0, y1, hex, { pitch = 0.8, w = 0.42, h = 0.45, d = 0.16 } = {}) {
  const n = Math.max(2, Math.round(half / pitch));
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const u = s * half * (1 - (i + 0.5) / n), y = y0 + (y1 - y0) * ((i + 0.1) / n);
    f.block(x + nz * u, z - nx * u, nx, nz, w, y - h, y, d, hex);
  }
}

/** Blind niches climbing to the middle of a gable: arched recesses with brick behind. */
export function niches(f, x, z, nx, nz, y, hex, { n = 5, pitch = 1.3, w = 0.7, h = 2, rise = 0.9, frame = hex } = {}) {
  for (let i = 0; i < n; i++) {
    const k = i - (n - 1) / 2, u = k * pitch;
    f.window(x + nz * u, z - nx * u, nx, nz, y, w, h + rise * ((n - 1) / 2 - Math.abs(k)), { arch: true, glass: hex, door: false, frame, fw: 0.1, out: 0.04, bars: [0, 0], depth: 0.14 });
  }
}

/** Stone feet left and right of a doorway, from `inner` to `outer` metres off its middle. */
export function feet(f, x, z, nx, nz, inner, outer, y0, y1, d, hex) {
  for (const s of [-1, 1]) { const u = (s * (inner + outer)) / 2; f.block(x + nz * u, z - nx * u, nx, nz, outer - inner, y0, y1, d, hex); }
}

/** Iron lantern on a bracket. */
export function lantern(p, x, y, z, nx, nz) {
  const [a, b] = [x + nx * 0.5, z + nz * 0.5];
  p.limb([x, y + 0.42, z], [a, y + 0.42, b], 0.03, 0.03, IRON, 5); p.box(0.26, 0.44, 0.26, LAMP, a, y + 0.1, b); p.box(0.36, 0.08, 0.36, IRON, a, y + 0.36, b); p.box(0.3, 0.05, 0.3, IRON, a, y - 0.14, b);
}

export const cross = (p, x, y, z, along = 'x', k = 1) => { p.box(0.12 * k, 1.8 * k, 0.12 * k, C.gold, x, y + 0.9 * k, z); p.box(...(along === 'x' ? [1, 0.12, 0.12] : [0.12, 0.12, 1]).map((v) => v * k), C.gold, x, y + 1.25 * k, z); };
