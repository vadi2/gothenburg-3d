// The shape of the rock under Sankta Birgittas kapell, shared by the chapel's model (features/landmarks/klippan-chapel.js: what stands on
// it) and the ground laid over it (features/landmarks-klippan-rock.js). Local frame and heights as in the model.
import { hash01 } from '../core/geo.js';

export const CHAPEL = { origin: [-3400.6, 1786.6], heading: 7.05, door: [-1.1, 20.5] };
export const FLOOR = 5, TOP = [-16.4, 15.8, -7.4, 13]; // height of the walled top, 0.2 m over the rock as the survey has it; its x from, to and z from, to
export const CUT = 11.2; // z of the stair's first step: the upper ones are cut into the top

const clamp = (v) => Math.max(0, Math.min(1, v)), ease = (t) => t * t * (3 - 2 * t), between = (a, b, v) => ease(clamp((v - a) / (b - a)));
/** Smooth noise, -1 to 1. */
export function noise(x, z) {
  const i = Math.floor(x), k = Math.floor(z), u = ease(x - i), v = ease(z - k), h = (a, b) => hash01((i + a) * 157 + (k + b) * 113 + 7.3);
  return 2 * ((h(0, 0) * (1 - u) + h(1, 0) * u) * (1 - v) + (h(0, 1) * (1 - u) + h(1, 1) * u) * v) - 1;
}
/** How far the slope reaches south of the wall, beside the stair. */
export const REACH = 8;
const run = (a) => (a < 3.4 ? REACH : a > 6 ? 3.4 : REACH - ((a - 3.4) * (REACH - 3.4)) / 2.6); // less towards the east
const wave = (a, c) => Math.sin(a * 0.9 + 1.3 * Math.sin(c * 0.55)) * Math.sin(c * 0.95 - a * 0.35 + 0.8);

/** How bare the rock is: above 0 it shows, below 0 grass grows on it. */
export const bareness = (a, c) => wave(a, c) + 0.5 * noise(a * 0.9, c * 0.9 + 40) + 0.75 * between(2, 6, a) + 0.4 * between(-9, -12, a) - 0.4 * (1 - between(2, 5, a)) * between(-12, -9, a) - (c > 18 ? 0.5 : 0);

/** Height of the slope over y = 0, `g` = that of the terrain below it. Beyond its foot it dips under the ground. */
export function slope(a, c, g) {
  const t = Math.min(clamp(1 - (c - TOP[3]) / run(a)), between(TOP[3] - 4, TOP[3], c)) * Math.min(clamp((a + 19.4) / 4), clamp((18.6 - a) / 3.4)), s = (t + ease(t)) / 2;
  const wild = 4 * s * (1 - s) * (a > 3.4 || a < -9 ? 1 : 0.5), out = clamp(bareness(a, c) * 1.5);
  // Bare rock stands a little out of the turf, in humps with creases between them.
  const humps = out * (0.1 + 0.16 * (0.5 - Math.abs(noise(a * 0.6 + 9, c * 0.8))) + 0.05 * noise(a * 1.9, c * 2.1 + 5));
  return g + (FLOOR - 0.2 - g) * s + wild * (0.26 * wave(a, c) + 0.06 * noise(a * 1.7, c * 1.7)) + Math.min(1, s * 6) * humps * clamp((1 - s) * 4) - 0.35 * (1 - between(0, 0.09, t));
}
