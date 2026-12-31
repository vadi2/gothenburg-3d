// Where a highway or a ramp goes on wider or narrower (a lane more, a bridge without hard shoulders), its edges run over to the new
// width along a slope, as they are painted, instead of in a square step. Asphalt (roads.js), lines and guard rails
// (street-index.js) ask here. A city street does the same where its kerbs come closer, at a tram stop or a crossing. No three.js.
import { settStreet } from './street-stone.js';
import { highwayLanes, isHighway, isRamp, KERBED, linesOf, roadWidth } from './road-width.js';

const PER_METRE = 26, LEAST = 14, MOST = 46; // m along the road for each metre sideways
const PIECE = 8; // m: guard rails follow in steps of this
const JUMP = 1, KERB_PER_METRE = 5, KERB_LEAST = 3, KERB_PIECE = 2; // m, of a street with kerbs: a smaller change stays a step in the kerb
const cache = new WeakMap();

/** The places where a highway or a ramp goes on in another width, with or without a ramp beside it: [{ wide, slim }], each { s, end: 0 first, 1 last }.
 * Where a ramp forks, or two become one, `branch` is the arm that goes straight on: that one changes its width, unless
 * one of the arms is as wide as before. `close`: the arms
 * lie on each other at first, so that together they are hardly wider than one. At a crossing with a street a ramp keeps its width, and so does one for both directions. */
export function widthChanges(segments) {
  const nodes = new Map(), crossings = new Set(), out = [];
  for (const s of segments) if (s.t === 'road') for (const end of [0, 1]) {
    const k = key(s, end);
    if (!isHighway(s) && !(isRamp(s) && s.ow)) { if (isRamp(s) || KERBED.has(s.c)) crossings.add(k); } else if (nodes.has(k)) nodes.get(k).push({ s, end }); else nodes.set(k, [{ s, end }]);
  }
  for (const [k, all] of nodes) {
    const through = all.filter((a) => isHighway(a.s)), arms = through.length === 2 ? through : all;
    if (arms === all && crossings.has(k)) continue;
    const stem = arms.length > 2 && arms.find((a) => arms.every((b) => a === b || a.end !== b.end)), branch = stem && straightOn(stem, arms);
    if (stem && arms.some((a) => a !== stem && Math.abs(roadWidth(a.s) - roadWidth(stem.s)) < 0.3)) continue;
    const pair = stem ? [stem, branch] : arms;
    if (pair.length !== 2 || pair[0].s === pair[1].s || pair[0].end === pair[1].end) continue;
    const [wide, slim] = pair.sort((a, b) => roadWidth(b.s) - roadWidth(a.s));
    if (roadWidth(wide.s) - roadWidth(slim.s) >= 0.3) out.push({ wide, slim, branch: branch || null, close: !!stem && arms.every((a) => a === stem || a === branch || together(a, branch)) });
  }
  return out;
}
/** Which way arm a points at the node, as a unit vector away from it. */
function away({ s: { p }, end }) {
  const n = p.length, [x, y, u, v] = end ? [p[n - 2], p[n - 1], p[n - 4], p[n - 3]] : p, l = Math.hypot(u - x, v - y) || 1;
  return [(u - x) / l, (v - y) / l];
}
/** Do two arms leave the node in the same direction, or nearly (8 degrees)? */
const together = (a, b) => { const [x, y] = away(a), [u, v] = away(b); return x * u + y * v > 0.99; };
/** The arm that bends the least from the stem of a fork. */
function straightOn(stem, arms) {
  const [x, y] = away(stem), turn = (a) => { const [u, v] = away(a); return x * u + y * v; }; // -1: straight on
  return arms.filter((a) => a !== stem).reduce((a, b) => (turn(b) < turn(a) ? b : a));
}
/** The same where a street with kerbs goes on in another width: only two of one class meet, and nothing else for cars but drives. */
function kerbChanges(segments) {
  const nodes = new Map(), out = [];
  for (const s of segments) if (s.t === 'road' && !DRIVES.has(s.c)) for (const end of [0, 1]) {
    const k = key(s, end);
    if (nodes.has(k)) nodes.get(k).push({ s, end }); else nodes.set(k, [{ s, end }]);
  }
  for (const arms of nodes.values()) {
    if (arms.length !== 2 || !arms.every(({ s }) => hasKerbs(s) && !s.br && !s.tu && !settStreet(s))) continue;
    const [wide, slim] = arms.sort((a, b) => roadWidth(b.s) - roadWidth(a.s));
    if (wide.s !== slim.s && wide.s.c === slim.s.c && !wide.s.ow === !slim.s.ow && roadWidth(wide.s) - roadWidth(slim.s) > JUMP) out.push({ wide, slim });
  }
  return out;
}
const DRIVES = new Set(['service', 'cycleway', 'footway', 'path', 'steps', 'track', 'bridleway', 'unknown']);
const hasKerbs = (s) => KERBED.has(s.c) && s.c !== 'layby' && !isHighway(s) && !isRamp(s);
/** How long the slope is, m, for an edge that moves sideways by `by` where there is room for `room`. */
export const slopeLength = (by, room) => Math.min(room, MOST, Math.max(LEAST, by * PER_METRE));
const kerbSlope = (by, room) => Math.min(room, Math.max(KERB_LEAST, by * KERB_PER_METRE));
/** Does the street change its width at the point i of its line, or so near that a corner there would lie on the slope? ends: as roadTapers has them. */
export function onSlope({ p }, ends, i) {
  const reach = (from, step) => { let l = 0; for (let k = from; k !== i; k += step) l += Math.hypot(p[2 * (k + step)] - p[2 * k], p[2 * (k + step) + 1] - p[2 * k + 1]) / 10; return l; };
  return !!ends && ((!!ends[0] && reach(0, 1) < CORNER) || (!!ends[1] && reach(p.length / 2 - 1, -1) < CORNER));
}
const CORNER = 20; // m
/**
 * Which streets on the ground change their width towards an end: Map of segment → [the one it meets at its first end, at its
 * last], either of them null. fixed(s): drawn as a deck or in a cutting, where the sides stand already; there the other one
 * gives way. Between two decks: bridges/tapers.js.
 */
export function roadTapers(segments, fixed = () => false) {
  if (cache.has(segments)) return cache.get(segments);
  const out = new Map();
  for (const { wide, slim, branch } of [...widthChanges(segments), ...kerbChanges(segments)]) {
    const mine = branch ? (!branch.s.tu && !fixed(branch.s) ? branch : null) : !wide.s.tu && !fixed(wide.s) ? wide : !slim.s.tu && !fixed(slim.s) ? slim : null;
    if (!mine) continue;
    if (!out.has(mine.s)) out.set(mine.s, [null, null]);
    out.get(mine.s)[mine.end] = (mine === wide ? slim : wide).s;
  }
  cache.set(segments, out);
  return out;
}
const key = ({ p }, end) => (end ? `${p[p.length - 2]},${p[p.length - 1]}` : `${p[0]},${p[1]}`);

/**
 * The line xz of street s with more points where it tapers: { xz, halves (half the width at each point), lines (per piece, as
 * linesOf gives them, with `to`: the offset at the end of the piece), lanes (per piece, as highwayLanes; null on a ramp), index (of each point of xz in the new line) }.
 */
export function tapered(s, xz, ends) {
  const own = roadWidth(s) / 2, n = xz.length / 2, cum = [0];
  for (let i = 1; i < n; i++) cum.push(cum[i - 1] + Math.hypot(xz[2 * i] - xz[2 * i - 2], xz[2 * i + 1] - xz[2 * i - 1]));
  const all = cum[n - 1], kerbs = hasKerbs(s), room = all * (ends[0] && ends[1] || kerbs ? 0.45 : 0.9), long = kerbs ? kerbSlope : slopeLength;
  const slopes = ends.map((o) => o && { half: roadWidth(o) / 2, o, long: long(Math.abs(roadWidth(o) / 2 - own), room) });
  const cuts = [...cum];
  slopes.forEach((q, end) => {
    if (q) for (let k = 1, m = Math.ceil(q.long / (kerbs ? KERB_PIECE : PIECE)); k <= m; k++) { const d = (q.long * k) / m, at = end ? all - d : d; if (cum.every((c) => Math.abs(c - at) > 0.5)) cuts.push(at); }
  });
  cuts.sort((a, b) => a - b);
  // How far along the slope (1: at the end of the road), and on which.
  const slope = (d) => { for (const [end, q] of slopes.entries()) { const k = q && 1 - (end ? all - d : d) / q.long; if (k > 0) return [k, q]; } return [0, null]; };
  const mix = (d, a, b) => { const [k, q] = slope(d); return q ? a + (q[b] - a) * k : a; };
  const line = new Float64Array(2 * cuts.length), halves = new Float64Array(cuts.length), lines = [], lanes = [], mine = linesOf(s);
  const lanesOf = (o) => (isHighway(o) ? highwayLanes(o) : null);
  const at = (l, d) => { const [k, q] = slope(d); return edgeTowards(l, s, q?.o ?? s, k); };
  for (let k = 0, i = 0; k < cuts.length; k++) {
    while (i < n - 2 && cum[i + 1] < cuts[k]) i++;
    const f = Math.min(1, (cuts[k] - cum[i]) / (cum[i + 1] - cum[i] || 1));
    for (const c of [0, 1]) line[2 * k + c] = f === 1 ? xz[2 * i + 2 + c] : xz[2 * i + c] + (xz[2 * i + 2 + c] - xz[2 * i + c]) * f;
    halves[k] = mix(cuts[k], own, 'half');
    if (!k) continue;
    const [far, q] = slope((cuts[k - 1] + cuts[k]) / 2), same = !q || sameDashes(q.o, s);
    lanes.push(lanesOf(same || far < 0.5 ? s : q.o));
    // Between the edges its own dashes; with another number of lanes ahead, those of the next road for the second half.
    lines.push((same || far < 0.5 ? mine : linesOf(q.o)).map((l) => (l.gap ? l : { ...l, off: at(l, cuts[k - 1]), to: at(l, cuts[k]) })));
  }
  return { xz: line, halves, lines, lanes, index: cum.map((c) => cuts.indexOf(c)) };
}
/** Half the width of a tapered street where it passes x, z. */
export function halfAt({ xz, halves }, x, z) {
  let best = Infinity, half = halves[0];
  for (let i = 0; i + 1 < halves.length; i++) {
    const ax = xz[2 * i], az = xz[2 * i + 1], dx = xz[2 * i + 2] - ax, dz = xz[2 * i + 3] - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(ax + dx * t - x, az + dz * t - z);
    if (d < best) { best = d; half = halves[i] + (halves[i + 1] - halves[i]) * t; }
  }
  return half;
}
/** Have both roads the same number of dashed lines between their lanes? */
export const sameDashes = (s, o) => { const [a, b] = [s, o].map((r) => linesOf(r).filter((l) => l.gap).length); return a === b; };
/** Where the edge line of a highway or its ramp is on one side (-1: left, 1: right), in metres to the right of the drawn line. A ramp between city streets has none: where it would be. */
const edge = (s, side) => linesOf(s).find((l) => !l.gap && Math.sign(l.off) === side)?.off ?? side * (roadWidth(s) / 2 - 0.6);
/** Where edge line l (its side counts) is, k of the way (0 to 1) from its place on road s to that on road o. */
export const edgeTowards = (l, s, o, k) => { const side = Math.sign(l.off), mine = edge(s, side); return mine + k * (edge(o, side) - mine); };
