// The sunken corner of Kungstorget by the moat: a triangle of setts one high step below the square, slabs round it, and by its eastern side
// a recess with a step down to the water. The outline and the place of the recess are read off the city's aerial photo of 2025, the rest off
// a photo (docs/reference/moat-sides.md); heights, and how long and deep the recess is, are guesses. No three.js here.
import { SLAB as THICK, SLABS, drawTownWall } from './moat.js';

const DOWN = 0.42, SLAB = 1.4, LEDGE = 1;                    // m: the high step, the slabs along the water, those along the step
const RECESS = { from: 2.5, to: 7.5, deep: 1.4, step: 0.5, above: 0.3 }; // m from the northern end, inwards, the step in it; how high the landing lies above the water
// x, z: the step runs from W to E, T is the corner of the moat (its point in the map).
const W = [119.59, 533.35], T = [136.9, 535.9], E = [139.85, 522.54];

const unit = ([ax, az], [bx, bz]) => { const l = Math.hypot(bx - ax, bz - az); return [(bx - ax) / l, (bz - az) / l]; };
const inland = ([x, z]) => [z, -x], dot = (a, b) => a[0] * b[0] + a[1] * b[1], times = ([x, z], k) => [x * k, z * k];
const south = unit(W, T), east = unit(T, E), step = unit(W, E), nS = inland(south), nE = inland(east);
// From each corner inwards, 1 m off the walls beside it: along the step at its ends, a mitre at the tip.
const inW = times(step, 1 / dot(step, nS)), inE = times(step, 1 / dot(step, nE)), inT = times([nS[0] + nE[0], nS[1] + nE[1]], 1 / (1 + dot(nS, nE)));
const off = ([x, z], [p, q], d) => [x + p * d, z + q * d];

/** m south of the step: above 0 lies the corner, beside it the water. */
const beyond = ([x, z]) => (x - W[0]) * -step[1] + (z - W[1]) * step[0];
const near = (x, z) => x > 110 && x < 145 && z > 515 && z < 540;
/** Is this spot in the corner, or less than 0.3 m from it? */
export const inCorner = (x, z) => near(x, z) && beyond([x, z]) > -0.3;
const back = [step[1], -step[0]]; // from the step towards the square
const [endE, endW] = [off(E, inE, 0.56), off(W, inW, 0.56)];
/** What is cut out of the ground [x, z, ...], out over the water, so that no sliver is left, and below the slabs above the step, so that none shows through. */
export const HOLE = [off(W, inW, -0.3), off(T, inT, -0.3), off(E, inE, -0.3), endE, off(endE, back, LEDGE - 0.1), off(endW, back, LEDGE - 0.1), endW].flat();
/** Is it just above the high step? A flat pool of lamplight there would hang over the lower floor. */
export const byStep = (x, z) => near(x, z) && beyond([x, z]) > -2;
/** Moves lamps [east, north, ... in dm] that stand in the corner on to the slabs above the high step. */
export function lampsAbove(flat = []) {
  for (let i = 0; i + 1 < flat.length; i += 2) {
    const at = [flat[i] / 10, -flat[i + 1] / 10], back = beyond(at) + LEDGE * 0.8;
    if (inCorner(...at)) [flat[i], flat[i + 1]] = [Math.round((at[0] + step[1] * back) * 10), Math.round((at[1] - step[0] * back) * -10)];
  }
}
/** What the bike cannot ride into. */
export const EDGE = [...W, ...T, ...E];

/** The part of a piece of wall outside the corner, as [a, b, na, nb], or null. a, b: its ends [x, z]; na, nb: towards land there. */
export function outside(a, b, na, nb) {
  if (!near(...a) && !near(...b)) return [a, b, na, nb];
  const [p, q] = [beyond(a), beyond(b)].map((v) => (Math.abs(v) < 0.01 ? 0 : v));
  if (p <= 0 && q <= 0) return [a, b, na, nb];
  if (p >= 0 && q >= 0) return null;
  const t = p / (p - q), c = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  return p < 0 ? [a, c, na, inW] : [c, b, inE, nb];
}

/** ground(x, z): height of the square; water: that of the moat; foot: how deep the walls go. */
export function drawCorner(structure, ground, water, foot) {
  const top = ground(...off(W, nS, 1)), end = ground(...off(E, nE, 1)), floor = Math.min(top, end) - DOWN, slabs = floor + SLABS;
  const quad = (colour, ...p) => structure.quad(...p.flatMap(([[x, z], y]) => [x, y, z]), colour);
  const level = (colour, y, ...p) => quad(colour, ...p.map((c) => [c, y])), wall = (a, b, low, high) => quad('granite', [a, low], [b, low], [b, high], [a, high]);
  // Along the water: the wall goes on, lower, with broader slabs; a, b are its ends, na and nb point inwards there.
  const shore = (a, b, na, nb) => {
    drawTownWall(structure, a, b, na, nb, foot, floor);
    level('granite', slabs, off(a, na, 0.56), off(b, nb, 0.56), off(b, nb, SLAB), off(a, na, SLAB));
  };
  const { from, to, deep, step: tread, above } = RECESS, r = off(E, east, -to), s = off(E, east, -from); // its ends on the shore, from south to north
  shore(W, T, inW, inT);
  shore(T, r, inT, nE);
  shore(s, E, nE, inE);
  level('setts', floor, off(W, inW, SLAB), off(T, inT, SLAB), off(E, inE, SLAB), off(E, inE, SLAB));
  // The inner edge of the slabs, which stand a little above the setts.
  const rim = [off(W, inW, SLAB), off(T, inT, SLAB), off(E, inE, SLAB)];
  for (const i of [0, 1]) wall(rim[i], rim[i + 1], floor - 0.1, slabs);
  // The end of the lower slabs, where they stick out beside the wall that goes on.
  for (const [p, q] of [[W, inW], [E, inE]]) wall(off(p, q, -0.14), off(p, q, 0.1), slabs - THICK, floor);
  // The recess: a step, a landing at the water, and the walls round them.
  const landing = water + above, half = (floor + landing) / 2, at = (d) => [off(r, nE, d), off(s, nE, d)], [r0, s0] = at(-0.14), [r1, s1] = at(deep - tread), [r2, s2] = at(deep), [r3, s3] = at(deep + 0.7);
  level('granite', landing, r0, s0, s1, r1);
  wall(r0, s0, foot, landing);
  wall(r1, s1, landing, half);
  level('granite', half, r1, s1, s2, r2);
  wall(r2, s2, half, slabs);
  level('granite', slabs, r2, s2, s3, r3);
  wall(r2, r0, foot, slabs);
  wall(s0, s2, foot, slabs);
  // The high step, and the slabs above it. They end where those of the walls beside it begin.
  // In pieces, as the square is not quite flat: each corner lies on the ground there.
  const rows = [-0.14, 0.56].map((d) => [off(W, inW, d), off(E, inE, d)]), pieces = 16;
  rows.push(rows[1].map((c) => off(c, back, LEDGE)));
  const spot = ([a, b], i) => [a[0] + (b[0] - a[0]) * i / pieces, a[1] + (b[1] - a[1]) * i / pieces];
  const on = (c) => ground(...off(c, back, beyond(c) > -0.5 ? LEDGE : 0.2)) + SLABS; // the ground is cut open up to their back edge
  const line = (i) => rows.map((row) => { const c = spot(row, i); return [c, on(c)]; });
  const low = ([c, y], by) => [c, y - by];
  for (const [, a, b] of [line(0), line(pieces)]) quad('granite', low(a, 0.3), low(b, 0.3), b, a); // their short ends
  for (let i = 0; i < pieces; i++) {
    const [a, b] = [line(i), line(i + 1)];
    quad('granite', [a[0][0], floor], [b[0][0], floor], b[0], a[0]);
    quad('granite', a[0], b[0], b[1], a[1]);
    quad('granite', a[1], b[1], b[2], a[2]);
    quad('granite', low(b[2], 0.12), low(a[2], 0.12), a[2], b[2]);
  }
}
