// Lines for a tennis court of far/*.js, off three of its corners: one, the other end of its long side, and the one across.
import { way } from './far-yards-plan.js';

export const WHITE = '#dfe2da';
/** A strip `w` m wide between two spots of a court, given as metres along and across it from its corner `o`. */
export const on = ([o, p, q], colour, w) => {
  const unit = (a) => { const l = Math.hypot(a[0] - o[0], a[1] - o[1]); return [(a[0] - o[0]) / l, (a[1] - o[1]) / l]; }, u = unit(p), v = unit(q), at = (s, t) => [0, 1].map((i) => o[i] + u[i] * s + v[i] * t);
  return (a, b) => [colour, way(w, [at(...a), at(...b)])];
};
/** The lines of a tennis court of 23.8 by 11 m. */
export const tennis = (corners) => {
  const line = on(corners, WHITE, 0.08), [L, W] = [23.8, 11], side = 1.4, box = 5.5;
  return [...[0, side, W - side, W].map((t) => line([0, t], [L, t])), ...[0, L].map((s) => line([s, 0], [s, W])), ...[box, L - box].map((s) => line([s, side], [s, W - side])), line([box, W / 2], [L - box, W / 2])];
};
