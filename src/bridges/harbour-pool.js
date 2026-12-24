// The harbour pool in Frihamnen (Jubileumsbadet): pontoons low on the water, a round pool with a walkway raised above it, and two
// bridges from the shore. The map has the outlines and the paths; levels are read off a photo of June 2023, about 0.3 m either way
// (docs/reference/landmarks-compared.md). You can ride on both levels. Drawn by landmarks/harbour-pool.js. No three.js or ctx here.
import { pointInRing } from '../core/geo.js';
import { lowWater } from '../core/low-water.js';

export const WATER = lowWater(0);         // the ground of the harbour is at 0
export const LOW = WATER + 0.7;           // top of the pontoons
export const BASIN_UP = 0.55;             // the clear water of the basin over the river's
export const HIGH = LOW + 2.9;            // top of the raised walkway
const HEADROOM = 1.2, STEP = 0.7, FALL = 1; // m: what is higher above you is a ceiling; the most you ride up, and down, at once

/** Corners in metres east and north, counter-clockwise; `along`: the way the boards run. */
const dm = (...p) => { const r = []; for (let i = 0; i < p.length; i += 2) r.push([p[i] / 10, p[i + 1] / 10]); return r; };
export const DECKS = [
  { name: 'plaza', ring: dm(-5805, 10229, -5779, 10213, -5683, 10187, -5650, 10175, -5643, 10213, -5666, 10233, -5773, 10300) },
  { name: 'west', ring: dm(-5995, 10041, -5973, 10034, -5906, 10007, -5773, 10300, -5859, 10328, -5878, 10338) },
  { name: 'tongue', ring: dm(-6013, 9998, -5991, 9989, -5973, 10034, -5995, 10041) },
  { name: 'corner', ring: dm(-5815, 10211, -5794, 10196, -5779, 10213, -5805, 10229) },
  { name: 'head', ring: dm(-5811, 10096, -5717, 10080, -5695, 10108, -5683, 10187, -5779, 10213, -5794, 10196) },
  { name: 'west arm', ring: dm(-5854, 9852, -5833, 9848, -5790, 10093, -5811, 10096) },
  { name: 'east arm', ring: dm(-5760, 9835, -5739, 9831, -5695, 10108, -5717, 10080) },
  { name: 'basin west', ring: dm(-5878, 10338, -5859, 10328, -5763, 10600, -5786, 10609) },
  { name: 'basin south', ring: dm(-5859, 10328, -5773, 10300, -5757, 10384, -5831, 10407) },
  { name: 'basin east', ring: dm(-5759, 10336, -5736, 10328, -5638, 10619, -5662, 10626, -5688, 10575, -5757, 10384) },
];
export const BASIN = dm(-5688, 10575, -5763, 10600, -5829, 10407, -5757, 10384); // the only one with clear water, filled and kept apart from the river
export const LANES = dm(-5833, 9848, -5760, 9835, -5717, 10080, -5790, 10093);   // the long pool: river water, closed by a beam at its south end
export const ROUND = { e: -557.9, n: 1017.5, inner: 7.1, outer: 10.35, walk: 9.3 };
export const STAND = dm(-5922, 10162, -5879, 10142, -5847, 10213, -5890, 10232); // steps to sit on: low at the first side, high at the third
export const STEPS = { n: 8, first: LOW + 0.4, top: HIGH - 0.15 };
export const DOLPHIN = [[-602.7, 1018.6], [-596.7, 1017.6], [-595.7, 1023.6], [-601.7, 1024.6]]; // place read off the photo, about 2 m either way

const WIDE = 1.1; // half the width of the walkway
/** Ways with a slope of their own: points [e, n, y]. */
export const WAYS = [
  { name: 'north bridge', half: WIDE, high: true, line: [[-603.5, 1044.5, 0.06], [-588, 1032.5, HIGH]] },
  { name: 'walkway', half: WIDE, high: true, line: [[-588, 1032.5, HIGH], [-586.9, 1031.8, HIGH], [-579.7, 1029.1, HIGH], [-577.6, 1028, HIGH], [-566.3, 1021.9, HIGH]] },
  // The map's stair starts in the middle of the walkway; as in the photo it runs beside it, from a landing. Its foot is where the map has it.
  { name: 'landing', half: 0.85, high: false, line: [[-581.4, 1027.8, HIGH], [-578.5, 1026.3, HIGH]] },
  { name: 'stair', half: 0.8, high: false, line: [[-578.5, 1026.3, HIGH], [-572, 1022.8, LOW]] },
  { name: 'west bridge', half: WIDE, high: false, line: [[-617.2, 1029.8, 0.06], [-616.6, 1029.7, 0.05], [-590.3, 1025.2, LOW]] },
];
const BOX = [-619, -546, 982, 1064]; // e, e, n, n
const near = (e, n) => e > BOX[0] && e < BOX[1] && n > BOX[2] && n < BOX[3];
export const inPool = (x, z) => near(x, -z);

/** A path of the map that runs here; the crossing paths on the shore only touch the box. */
export const poolStreet = (s) => s.t === 'road' && near(s.p[0] / 10, s.p[1] / 10) && near(s.p[s.p.length - 2] / 10, s.p[s.p.length - 1] / 10);
/** What a pool of the map is here: 'river' where the river itself is the water, 'basin', or null elsewhere. */
export function poolWater(w) {
  if (w.c !== 'swimming_pool' || !w.r || !near(w.r[0][0] / 10, w.r[0][1] / 10)) return null;
  return w.r[0].some((v, i) => i % 2 && v > 10300) ? 'basin' : 'river';
}

const flat = DECKS.map((d) => d.ring.flat());
const stand = STAND.flat();
/** Highest floor at (x, z) for somebody at height y, or null. Without y: the pontoon if there is one. */
export function floorAt(x, z, y) {
  const e = x, n = -z;
  if (!near(e, n)) return null;
  const r = Math.hypot(e - ROUND.e, n - ROUND.n), low = (r > ROUND.inner && r < ROUND.outer || flat.some((p) => pointInRing(e, n, p))) && !pointInRing(e, n, stand) ? LOW : null;
  if (y === undefined) { if (low !== null) return low; y = Infinity; }
  let best = low !== null && low <= y + HEADROOM ? low : null;
  if (Math.abs(r - ROUND.walk) < WIDE && HIGH <= y + HEADROOM) best = HIGH;
  for (const { half, line } of WAYS) for (let i = 1; i < line.length; i++) {
    const [a, b, h] = line[i - 1], [c, d, k] = line[i], dx = c - a, dy = d - b, l = dx * dx + dy * dy, t = Math.max(0, Math.min(1, ((e - a) * dx + (n - b) * dy) / l));
    if (Math.hypot(e - a - t * dx, n - b - t * dy) > half) continue;
    const at = h + t * (k - h);
    if (at <= y + HEADROOM && (best === null || at > best)) best = at;
  }
  return best;
}
/** From height y to (x, z): is there a step no bike takes? */
export function shutAt(x, z, y) {
  const to = floorAt(x, z, y);
  return to !== null && (y - to > FALL || to - y > STEP);
}

/** Where people lie and sit (made up), world x, z and the height of the boards; `h`: which way they face on the steps. For people.js. */
export const SUN_SPOTS = [
  ...[[-595.8, 1006.2], [-593.2, 1003.8], [-594.6, 1010.4], [-591.4, 1008], [-599.2, 1001.6], [-583.9, 988.5], [-581.4, 1002], [-574.6, 985.8], [-572.7, 997], [-576.4, 1012.6], [-573.6, 1014.4],
    [-571.6, 1011.4], [-578.4, 1018.4], [-573, 1018.2], [-579.4, 1023.4], [-580.6, 1035.8], [-577.4, 1036.2], [-581, 1048], [-554, 1025], [-552.4, 1011.6], [-564.8, 1012.6]].map(([e, n]) => ({ x: e, z: -n, y: LOW })),
  ...[[1, 0.45], [1, 0.8], [2, 0.6], [3, 0.35], [4, 0.75], [5, 0.5], [6, 0.7], [7, 0.4]].map(([row, u]) => {
    const t = (row + 0.55) / STEPS.n, [sw, se, ne, nw] = STAND, at = (k) => (sw[k] + (nw[k] - sw[k]) * t) * u + (se[k] + (ne[k] - se[k]) * t) * (1 - u);
    return { x: at(0), z: -at(1), y: STEPS.first + (row * (STEPS.top - STEPS.first)) / (STEPS.n - 1), h: Math.atan2(sw[0] - nw[0], nw[1] - sw[1]) };
  }),
];
