// Where two streets of asphalt meet, the kerb runs round the corner in an arc. The map knows only the middle lines, whose edges cross at a
// sharp point. roads.js lays the asphalt out to the arc, street-details.js draws the kerb and the pavement round it. No three.js.
import { distSqToSegment, flatToXZArray } from './geo.js';
import { KERBED, roadWidth } from './road-width.js';
import { roadTapers } from './road-taper.js';
import { SHARP_CORNERS } from './sharp-corners.js';
import { Grid } from './spatial.js';
import { carriagewayRed, inInnerCity, settStreet } from './street-stone.js';

const INNER = 4, OUTER = 6, LEAST = 1.8; // m, radius of the kerb: in the old city, elsewhere, and the smallest that is worth an arc
const SHARP = 0.75, FLAT = 2.5;          // radians between the two streets: a narrower or wider corner stays as it is
const FAR = 9;                           // m from the point to where the arc begins, at most
const ON_FOOT = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway']); // they cross a corner on its pavement

/**
 * The corners between streets of `segments`: [{ x, z: where the edges would cross, cx, cz, r: the arc, ux, uz: from the point to its centre, ends: where it begins and ends,
 * chord: m between those, deep: m from the point to the middle of that line, sides }].
 * sides: for both streets { s, i: the index of the corner of its line where they meet, dir: 1 if it leaves along the line, -1 against it, side: as in street-details.js,
 * to: m along it from there to the end of the arc }. blocked(x, z): stands a house there?
 */
export function streetCorners(segments, blocked = () => false, owns = () => false) {
  const nodes = new Map(), others = new Grid(20), out = [], tapers = roadTapers(segments, owns), key = (p, i) => `${p[i]},${p[i + 1]}`;
  const roads = segments.filter((s) => s.t === 'road' && !s.tu && !ON_FOOT.has(s.c));
  for (const s of roads) for (const i of [0, s.p.length - 2]) nodes.set(key(s.p, i), []);
  for (const s of roads) for (let i = 0; i < s.p.length; i += 2) {
    const arms = nodes.get(key(s.p, i));
    if (arms) for (const dir of [1, -1]) {
      const j = i + 2 * dir, dx = (s.p[j] - s.p[i]) / 10, dz = -(s.p[j + 1] - s.p[i + 1]) / 10, len = Math.hypot(dx, dz);
      if (len) arms.push({ s, i: i / 2, dir, ux: dx / len, uz: dz / len, len, hw: roadWidth(s) / 2, angle: Math.atan2(dz, dx) });
    }
  }
  for (const s of segments) if (!s.tu && (s.t === 'rail' || s.c === 'cycleway')) { // what goes over a corner keeps it as it is
    const xz = flatToXZArray(s.p), w = s.t === 'rail' ? 1.4 : roadWidth(s) / 2;
    for (let i = 0; i + 3 < xz.length; i += 2) {
      const [ax, az, bx, bz] = xz.subarray(i, i + 4);
      others.insert({ ax, az, bx, bz, w }, Math.min(ax, bx) - w, Math.min(az, bz) - w, Math.max(ax, bx) + w, Math.max(az, bz) + w);
    }
  }
  const taken = (x, z) => others.at(x, z).some((o) => distSqToSegment(x, z, o.ax, o.az, o.bx, o.bz) < o.w * o.w);
  const round = ({ s }) => KERBED.has(s.c) && s.c !== 'layby' && !s.br && !owns(s) && !tapers.has(s) && !settStreet(s) && !carriagewayRed(s);
  for (const [at, arms] of nodes) {
    if (arms.length < 2) continue;
    const [px, pz] = at.split(',').map((v, k) => (k ? -v : +v) / 10);
    arms.sort((a, b) => a.angle - b.angle);
    arms.forEach((a, k) => { // the next one in the direction of the clock is b
      const b = arms[(k + 1) % arms.length], gap = (b.angle - a.angle + 2 * Math.PI) % (2 * Math.PI);
      if (gap < SHARP || gap > FLAT || !round(a) || !round(b)) return;
      const sin = Math.sin(gap), cos = Math.cos(gap), tan = Math.tan(gap / 2), fa = (b.hw + a.hw * cos) / sin, fb = (a.hw + b.hw * cos) / sin; // from the middle to the point, along each
      const x = px + a.ux * fa - a.uz * a.hw, z = pz + a.uz * fa + a.ux * a.hw;
      const r = Math.min(inInnerCity(x, z) ? INNER : OUTER, tan * Math.min(FAR, a.len - fa, b.len - fb));
      if (!(r >= LEAST) || fa < -r / tan || fb < -r / tan) return;
      const l = Math.hypot(a.ux + b.ux, a.uz + b.uz), ux = (a.ux + b.ux) / l, uz = (a.uz + b.uz) / l, d = r / Math.sin(gap / 2);
      if ([0.1, d - r, d - r + 1].some((e) => taken(x + ux * e, z + uz * e) || blocked(x + ux * e, z + uz * e))) return;
      const sides = [[a, fa], [b, fb]].map(([o, f]) => ({ s: o.s, i: o.i, dir: o.dir, side: o === a ? o.dir : -o.dir, to: f + r / tan }));
      out.push({ x, z, cx: x + ux * d, cz: z + uz * d, r, ux, uz, ends: [a, b].map((o) => [x + o.ux * r / tan, z + o.uz * r / tan]), chord: 2 * r * Math.cos(gap / 2), deep: d - r * r / d, sides });
    });
  }
  return out;
}
/** The corners of the city, once for all who ask. `sharp`: those that stay as the map has them, because a tree, a lamp or a surveyed fence stands where the arc would go. */
export function cornersOf(ctx, segments) {
  if (!ctx.corners) {
    const keep = new Grid(8), all = streetCorners(segments, (x, z) => ctx.blockedAt(x, z)?.kind === 'building', ctx.bridges?.owns);
    for (let i = 0; i < SHARP_CORNERS.length; i += 2) { const [x, z] = SHARP_CORNERS.slice(i, i + 2); keep.insert([x, z], x, z, x, z); }
    const stays = (c) => [...keep.near(c.x, c.z, 1)].some(([x, z]) => Math.hypot(x - c.x, z - c.z) < 1);
    ctx.corners = all.filter((c) => !stays(c));
    ctx.corners.sharp = all.filter(stays);
  }
  return ctx.corners;
}
/** Is x,z on the asphalt between the point of corner c and its arc, `inset` m or more from the kerb? */
export function inCorner(c, x, z, inset = 0) {
  const dx = x - c.x, dz = z - c.z, along = dx * c.ux + dz * c.uz;
  return along > 0 && along < c.deep && Math.abs(dz * c.ux - dx * c.uz) < along * c.chord / 2 / c.deep && Math.hypot(x - c.cx, z - c.cz) > c.r + inset;
}
