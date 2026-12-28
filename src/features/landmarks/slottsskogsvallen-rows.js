// What the stands and terraces of Slottsskogsvallen share: their own frame, and rows of steps and benches along a bent line.
import { paint } from '../../core/landmark-kit.js';

const UP = [0, 1, 0], DOWN = [0, -1, 0], CONCRETE = paint('#a19f98', 'step'), SHADE = paint('#4b4843', 0), RAIL = paint('#8d9294', 0);

/** World metres, x east and z south, in the frame of the house at `o`; heights below are metres above the sea, and `y` turns them into its own. */
export const frame = (o, foot) => ({ origin: o, foot, local: (ring) => ring.map(([x, z]) => [x - o[0], z - o[1]]), y: (sea) => sea - foot });

/**
 * What runs along a bent stand. `a` and `b`: the same number of points along two of its lines; a place is (i, d): i along them, a part of a step or whole, d metres from `a` towards `b` and beyond.
 * Everything is drawn from step i0 to i1.
 */
export function along(f, a, b) {
  const at = (i, d) => {
    const k = Math.max(0, Math.min(Math.floor(i), a.length - 2)), t = i - k, mix = (l) => [0, 1].map((q) => l[k][q] + (l[k + 1][q] - l[k][q]) * t), p = mix(a), q = mix(b);
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [p[0] + ((q[0] - p[0]) * d) / l, p[1] + ((q[1] - p[1]) * d) / l];
  };
  const P = (i, d, y) => { const [x, z] = at(i, d); return [x, y, z]; };
  const wide = (i) => { const k = Math.round(i); return Math.hypot(a[k][0] - b[k][0], a[k][1] - b[k][1]); };
  const out = (i) => { const [x0, z0] = at(i, 0), [x1, z1] = at(i, 1); return [x1 - x0, 0, z1 - z0]; };
  /** The strip between (d0, y0) and (d1, y1), seen from above (1), from `b` (0) or from `a` (-1); a number may be a function of i. */
  const strip = (hex, d0, y0, d1, y1, side, i0, i1, step = 1, layer = f) => {
    const v = (n, i) => (typeof n === 'function' ? n(i) : n);
    for (let i = i0; i < i1 - 1e-6; i += step) {
      const k = Math.min(i + step, i1), o = out((i + k) / 2), dir = side === 1 ? UP : side === 2 ? DOWN : side === 0 ? o : o.map((n) => -n);
      layer.quad(hex, P(i, v(d0, i), v(y0, i)), P(k, v(d0, k), v(y0, k)), P(k, v(d1, k), v(y1, k)), P(i, v(d1, i), v(y1, i)), dir);
    }
  };
  /** The end of something at step i, from d0 to d1 and y0 to y1, seen from outside; `first`: at the lower steps. */
  const end = (hex, i, first, d0, d1, y0, y1) => {
    const [x0, z0] = at(i, 0), [x1, z1] = at(i + (first ? 0.01 : -0.01), 0);
    f.quad(hex, P(i, d0, y0), P(i, d1, y0), P(i, d1, y1), P(i, d0, y1), [x0 - x1, 0, z0 - z1]);
  };
  /** Steps of `rise` down from `y` at d0, each `tread` deep, with a bench on each but in the `gaps` for the stairways, and where the ground of `lawn`, the site, lies over the step. */
  const rows = ({ n, d0, y, rise, tread, i0, i1, foot, hex, bench, back = 0, step = 1, gaps = [], lawn = null }) => {
    const fine = f.fine ?? f;
    for (let r = 0; r < n; r++) {
      const d = d0 + r * tread, h = y - r * rise;
      strip(hex, d, h, d + tread, h, 1, i0, i1, step); strip(hex, d + tread, r === n - 1 ? foot : h - rise, d + tread, h, 0, i0, i1, step);
      const cuts = [i0, ...gaps.flat(), i1], parts = [];
      for (let c = 0; c < cuts.length; c += 2) {
        if (!lawn) { parts.push([cuts[c], cuts[c + 1]]); continue; }
        for (let i = cuts[c]; i < cuts[c + 1] - 1e-6; i += 0.25) parts.push([i, Math.min(i + 0.25, cuts[c + 1])]);
      }
      for (const [from, to] of parts) {
        const s = d + 0.12, e = s + 0.34;
        if (to <= from || lawn && lawn.ground(...at((from + to) / 2, s)) > h + 0.05) continue;
        strip(bench, s, h + 0.44, e, h + 0.44, 1, from, to, step); strip(bench, e, h + 0.34, e, h + 0.44, 0, from, to, step, fine);
        strip(SHADE, s + 0.14, h, s + 0.14, h + 0.36, 0, from, to, step, fine); // the shade below it
        if (back) { strip(bench, s, h + 0.44, s, h + 0.44 + back, 0, from, to, step, fine); strip(bench, s - 0.03, h + 0.44, s - 0.03, h + 0.44 + back, -1, from, to, step, fine); }
      }
    }
    // Closed at both ends.
    for (const i of [i0, i1]) for (let r = 0; r < n; r++) end(CONCRETE, i, i === i0, d0 + r * tread, d0 + (r + 1) * tread, foot, y - r * rise);
  };
  /** Handrail of steel along d. */
  const railing = (p, d, y, i0, i1, high = 1, step = 1) => {
    for (const h of [high, high * 0.55]) strip(RAIL, d, y + h - 0.05, d, y + h, 0, i0, i1, step, f.fine ?? f);
    for (let i = i0; i <= i1 + 1e-6; i += step) p.limb(P(i, d, y), P(i, d, y + high), 0.03, 0.03, RAIL, 4);
  };
  return { at, P, wide, strip, end, rows, railing };
}
