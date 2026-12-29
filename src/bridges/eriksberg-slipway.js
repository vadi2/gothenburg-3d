// The old slipway of Eriksberg's yard and the pier beside it: a slope of worn concrete that runs down into the river between a street and the pier, with
// two raised beams that carried the hulls. Outlines are read off the city's aerial photos of 2019 to 2025, the slope off its laser survey of 2022
// (docs/reference/eriksberg-slipway.md). How high beams, walls and railings are, what the panels on the pier are and what lies below its deck are guesses.
// No three.js or ctx here.
import { distSqToSegment, pointInRing } from '../core/geo.js';

/** Corners as [x, z], from [east, north]. */
const at = (...p) => p.map(([e, n]) => [e, -n]);
// The slope: it begins south of the path and ends at the river's outline.
const [NW, NE, SE, SOUTH, SW] = at([-3339.2, -961.6], [-3307, -959.4], [-3302.6, -1016.7], [-3310, -1020.5], [-3333.1, -1023.6]);
const CORNERS = [NW, NE, SE, SOUTH, SW], OUTLINE = CORNERS.flat();
/** What is cut out of the ground [x, z, ...], a little out over the water, so that no sliver is left. */
export const SLOPE_HOLE = [...NW, ...NE, ...SE, SE[0], SE[1] + 0.3, SOUTH[0], SOUTH[1] + 0.3, SW[0], SW[1] + 0.3];
/** How deep the slope lies: z where the shore is at BRIM (just under water), and m below 0, the height of the quays. In the survey it falls from 2.5 m above the sea to -0.3; in the game 0 lies only 1.55 m above the water. */
const FALL = [[959, 0], [962, 0.15], [966, 0.28], [970, 0.4], [974, 0.53], [982, 0.73], [990, 0.81], [998, 0.87], [1006, 0.95], [1010, 1.1], [1014, 1.2], [1018, 1.42], [1023, 1.7], [1034, 2.1]];
const BLEND = 14; // m over which the slope leaves the height of the ground at its top
const BRIM = 1020.6, RIVER = 1006; // z from which the slope is squeezed or stretched, so that it is as deep at the shore wherever that runs
const PIER = [at([-3307, -959.4], [-3299.7, -957]), at([-3305.2, -982.8], [-3294.1, -982.8]), at([-3301.1, -1030.1], [-3289.2, -1028.9])]; // west and east edge, from the north
const DECK = [PIER[0][0], PIER[0][1], PIER[1][1], PIER[2][1], PIER[2][0]], DECK_RING = DECK.flat();
const BEAMS = [at([-3327.1, -962.6], [-3324.3, -991], [-3321.2, -1021.6]), at([-3321, -962], [-3318, -991], [-3314.9, -1020.8])];
const BESIDE = at([-3327.6, -969], [-3327, -977.8], [-3326.4, -981.7], [-3325.8, -987.8], [-3317.4, -968.3], [-3317, -974], [-3315.4, -981], [-3314.8, -987.1]); // short low walls beside the beams, from and to
const ACROSS = at([-3333.8, -1013.4], [-3324.2, -1012.3], [-3313.4, -1011.2], [-3303.9, -1010.2]); // low walls across the slope
const RED = at([-3337, -967.2], [-3333.2, -1007.8]);
const PANELS = Array.from({ length: 10 }, (_, i) => [-3303.3 + (i * 5) / 9, 962.4 + (i * 49.2) / 9]);
const NARROW = 977, WALL = 0.2; // from this z on there is no room for a whole pavement (street-details.js): the top of the wall, so high above the street, reaches to the kerb
const DECKED = 0.06, STRIP = 0.05; // m: the pier's slabs above the ground, the red strip above the slope
const toKerb = (z) => 1.94 - (z - 985) * 0.0208; // m
const COPED = 0.35; // m: top of the quay beside it (features/bridges.js)
const LOW = 0.45, PANEL = { half: 0.7, high: 1.5 }, RAIL = 1.05; // m

const near = (x, z) => x > -3345 && x < -3265 && z > 950 && z < 1035;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
/** Is this spot on the slope or the pier? No invented beds, trees or grass there. */
export const onOldSlope = (x, z) => near(x, z) && (pointInRing(x, z, OUTLINE) || pointInRing(x, z, DECK_RING));
/** Is this spot on the wide top of the wall west of the slope? */
const onWall = (x, z) => { const d = z > NARROW && z < SW[1] ? mix(NW, SW, (z - NW[1]) / (SW[1] - NW[1]))[0] - x : 0; return d > 0 && d < toKerb(z); };
/** How far what is drawn here lies above ctx.heightAt: the wide top of the wall, the pier, the red strip and the slope itself; or 0. */
export const oldSlopeFloor = (x, z) => (!near(x, z) ? 0 : onWall(x, z) ? WALL : pointInRing(x, z, DECK_RING) ? DECKED : distSqToSegment(x, z, ...RED.flat()) < 1.4 ** 2 ? STRIP : pointInRing(x, z, OUTLINE) ? 0.005 : 0);
/** The city's survey has walls along both sides, drawn here: also the stubs that stick out at the upper corners. */
export const atSlopeTop = (x, z) => x > -3341 && x < -3306 && z > 957.5 && z < 963;
/** What the shore is here (the middle of a piece of it): 'slope' (nothing to draw), 'stones' in the pocket of grass beside the pier, or null for a wall. */
export function eriksbergShore(x, z) {
  if (!near(x, z)) return null;
  if (x < -3302.7 && x > -3333 && z > 1016 && z < 1023.5) return 'slope';
  return x > -3294 && x < -3271.3 && z < 984 ? 'stones' : null;
}
/** Nobody moors by the stones of that pocket. */
export const noBerthHere = (x, z) => x > -3300 && x < -3266 && z > 968 && z < 1000;
/** z of the shore below the slope, on along its line beside it. */
const shoreAt = (x) => (x < SOUTH[0] ? SW[1] + ((SOUTH[1] - SW[1]) * (x - SW[0])) / (SOUTH[0] - SW[0]) : SOUTH[1] + ((SE[1] - SOUTH[1]) * (Math.min(x, SE[0]) - SOUTH[0])) / (SE[0] - SOUTH[0]));
/** Height of the slope at x, z. ground(x, z): that of the map. */
function floor(ground, x, at) {
  const z = at > RIVER ? RIVER + ((at - RIVER) * (BRIM - RIVER)) / (shoreAt(x) - RIVER) : at;
  const i = Math.max(1, FALL.findIndex(([d]) => d > z)), [a, b] = [FALL[i - 1], FALL[i]], t = Math.max(0, Math.min(1, (z - a[0]) / (b[0] - a[0])));
  const s = Math.min(1, Math.max(0, z - 960) / BLEND);
  return ground(x, Math.min(z, 960)) * (1 - s * s * (3 - 2 * s)) - (a[1] + (b[1] - a[1]) * t);
}
/** The same for whoever stands there, or null beside the slope. */
export const slopeAt = (ground, x, z) => (near(x, z) && pointInRing(x, z, SLOPE_HOLE) ? floor(ground, x, z) : null);

const line = (a, b) => ({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, rot: 0, half: [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2] });
const pairs = (list) => list.flatMap((p, i) => (i % 2 ? [] : [[p, list[i + 1]]]));
/** What a bike cannot ride through, for ctx.posts: [items, half their width]. */
export const SLOPE_BARS = [
  [BEAMS.flatMap((l) => l.slice(1).map((b, i) => line(l[i], b))), 0.7],
  [[...pairs(BESIDE), ...pairs(ACROSS)].map(([a, b]) => line(a, b)), 0.25],
  [[line(NW, SW), line(NE, SE)], 0.3], // so wide that the wheels stay on their side: half a metre on, the ground lies elsewhere
  [PANELS.map(([x, z]) => line([x - PANEL.half, z], [x + PANEL.half, z])), 0.06],
];

/** Would the light fall on this level piece from below? */
const facesDown = ([a, b, c]) => (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) < -1e-9;
/** bar: from slipway.js. ground(x, z): height of the map. */
export function drawOldSlope(structure, bar, ground) {
  const deep = (x, z) => floor(ground, x, z), put = (list, colour) => structure.quad(...(facesDown(list) ? [...list].reverse() : list).flat(), colour), on = ([x, z], up = 0) => [x, deep(x, z) + up, z], top = ([x, z], up) => [x, ground(x, z) + up, z];
  const west = (s) => mix(NW, SW, s), east = (s) => mix(NE, SE, s), ROWS = 18, STRIPS = 13, PAST = 3; // it goes on below the water
  for (let i = 0; i < ROWS + PAST; i++) for (let k = 0; k < STRIPS; k++) {
    const P = (j, l) => on(mix(west(j / ROWS), east(j / ROWS), l / STRIPS)), run = Math.floor((i + 3 * hash(k, 1, 1)) / 4); // cast in long strips, each piece in its own grey
    put([P(i, k), P(i, k + 1), P(i + 1, k + 1), P(i + 1, k)], ['slip', 'worn', 'pier', 'concrete', 'worn', 'slip'][Math.floor(6 * hash(run, k, 2))]);
  }
  for (let k = 0; k < STRIPS; k++) { const [a, b] = [mix(NW, NE, k / STRIPS), mix(NW, NE, (k + 1) / STRIPS)]; put([on(a, -0.4), on(b, -0.4), on(b), on(a)], 'worn'); } // its upper edge: the drawn ground lies a little lower
  bar(structure, deep, ...RED, 2.8, 0, STRIP, 'red');
  for (const [a, b, c] of BEAMS) { bar(structure, deep, a, b, 1.4, 0, 0.32, 'concrete'); bar(structure, deep, b, c, 1.8, 0, 0.5, 'pier'); }
  for (const [a, b] of [...pairs(BESIDE), ...pairs(ACROSS)]) bar(structure, deep, a, b, 0.5, 0, LOW, 'worn');

  // The wall below the street, and the pier's edge with the dark below its deck.
  const N = 14, UP = 0.12, IN = 0.45, UNDER = 0.5, BACK = 3.5, away = (p, d) => [p[0] + d, p[1]];
  for (let i = 0; i < N; i++) {
    const [c, d] = [east(i / N), east((i + 1) / N)];
    put([top(c, -UNDER), top(d, -UNDER), top(d, UP), top(c, UP)], 'concrete');
    put([top(away(c, BACK), -UNDER), top(away(d, BACK), -UNDER), top(d, -UNDER), top(c, -UNDER)], 'shade');
    put([on(away(c, BACK), -0.3), on(away(d, BACK), -0.3), top(away(d, BACK), -UNDER), top(away(c, BACK), -UNDER)], 'shade');
    put([on(c), on(d), on(away(d, BACK)), on(away(c, BACK))], 'shade');
    if (i > 3) { const p = away(mix(c, d, 0.5), 0.45); structure.beam(on(p, -0.2), top(p, -UNDER), 0.22, 0.22, 'pier'); }
  }
  const from = (NARROW - NW[1]) / (SW[1] - NW[1]), cuts = [...Array.from({ length: N + 1 }, (_, i) => i / N), from].sort((a, b) => a - b);
  for (let i = 0; i <= N; i++) {
    const a = west(cuts[i]), b = west(cuts[i + 1]), [p, q] = [a, b].map((e) => away(e, -(cuts[i] >= from ? toKerb(e[1]) : IN)));
    put([on(a, -0.2), on(b, -0.2), top(b, WALL), top(a, WALL)], 'slip');
    put([top(p, WALL), top(q, WALL), top(b, WALL), top(a, WALL)], 'worn');
    put([top(p, -0.1), top(q, -0.1), top(q, WALL), top(p, WALL)], 'worn');
    if (cuts[i] === from) put([top(a, -0.1), top(p, -0.1), top(p, WALL), top(a, WALL)], 'worn'); // the ends of the wide part
    if (i === N) put([top(q, -0.1), top(b, -0.1), top(b, WALL), top(q, WALL)], 'worn');
  }
  put([top(away(SW, -0.5), -0.1), top(away(SW, 0.12), -0.1), top(away(SW, 0.12), COPED), top(away(SW, -0.5), COPED)], 'granite'); // the end of the old quay beside it
  { const far = [SW[0] + 0.16, SW[1] + 0.18]; put([on(SW, -0.4), on(far, -0.4), top(far, COPED), top(SW, COPED)], 'granite'); } // its front stands a little further out
  for (const [side, o, up] of [[west, -0.2, WALL], [east, 0.2, UP]]) for (let i = 0, n = 28; i <= n; i++) {
    const p = away(side(i / n), o), q = away(side(Math.min(1, (i + 1) / n)), o);
    structure.beam(top(p, up), top(p, up + RAIL), 0.025, 0.025, 'iron');
    if (i < n) for (const h of [0.35, 0.7, RAIL]) structure.beam(top(p, up + h), top(q, up + h), 0.02, 0.02, 'iron');
  }

  // The pier: pale slabs, and ten upright panels in a row.
  for (let r = 0; r + 1 < PIER.length; r++) for (let j = 0, n = r ? 11 : 6; j < n; j++) for (let k = 0; k < 3; k++) {
    const P = (s, t) => top(mix(mix(PIER[r][0], PIER[r + 1][0], s), mix(PIER[r][1], PIER[r + 1][1], s), t), DECKED);
    put([P(j / n, k / 3), P(j / n, (k + 1) / 3), P((j + 1) / n, (k + 1) / 3), P((j + 1) / n, k / 3)], 'concrete');
  }
  for (const [x, z] of PANELS) {
    const h = PANEL.half, a = [x - h, z], b = [x + h, z];
    bar(structure, ground, [x - h - 0.1, z], [x + h + 0.1, z], 0.45, 0, 0.2, 'concrete');
    bar(structure, ground, a, b, 0.07, 0.2, PANEL.high, 'pier');
  }
}
/** Where terrain-grass.js must not see green: triangles over the slope and the pier, [x, y, z, ...]. */
export function noGrass(ground) {
  const out = [], fan = (r) => { for (let i = 2; i < r.length; i++) for (const [x, z] of [r[0], r[i - 1], r[i]]) out.push(x, ground(x, z) + 1, z); };
  fan(CORNERS); fan(DECK);
  return out;
}
