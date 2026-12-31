// Where two streets of asphalt meet, the kerb runs round the corner in an arc. The map knows only the middle lines, whose edges cross at a
// sharp point. roads.js lays the asphalt out to the arc, street-details.js draws the kerb and the pavement round it. No three.js.
import { distSqToSegment, flatToXZArray } from './geo.js';
import { dashFrom, dashStarts } from './dash-run.js';
import { KERBED, noPavement, roadWidth } from './road-width.js';
import { onSlope, roadTapers } from './road-taper.js';
import { SHARP_CORNERS } from './sharp-corners.js';
import { Grid } from './spatial.js';
import { carriagewayRed, inInnerCity, settStreet } from './street-stone.js';

const INNER = 4, OUTER = 6, LEAST = 1.8; // m, radius of the kerb: in the old city, elsewhere, and the smallest that is worth an arc
const SHARP = 0.75, FLAT = 2.2;          // radians between the two streets: a narrower or wider corner stays as it is
const FAR = 9;                           // m from the point to where the arc begins, at most
const ON_FOOT = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway']); // they cross a corner on its pavement

/**
 * The corners between streets of `segments`: [{ x, z: where the edges would cross, cx, cz, r: the arc, ux, uz: from the point to its centre, ends: where it begins and ends,
 * chord: m between those, deep: m from the point to the middle of that line, sides }].
 * sides: for both streets { s, i: the index of the corner of its line where they meet, dir: 1 if it leaves along the line, -1 against it, side: as in street-details.js,
 * to: m along it from there to the end of the arc }. blocked(x, z): does a house stand there, or is it bare asphalt?
 * A corner stays as it is where a house, a track, a path or another street lies under the arc or its pavement, and where a street has no kerb.
 */
export function streetCorners(segments, blocked = () => false, owns = () => false) {
  const nodes = new Map(), others = new Grid(20), out = [], tapers = roadTapers(segments, owns), starts = dashStarts(segments), key = (p, i) => p[i] * 2 ** 21 + p[i + 1]; // dm: a number is quicker than a string
  const roads = segments.filter((s) => s.t === 'road' && !s.tu && !ON_FOOT.has(s.c));
  for (const s of roads) for (const i of [0, s.p.length - 2]) nodes.set(key(s.p, i), []);
  for (const s of roads) for (let i = 0; i < s.p.length; i += 2) {
    const arms = nodes.get(key(s.p, i));
    if (arms) for (const dir of [1, -1]) {
      const j = i + 2 * dir, dx = (s.p[j] - s.p[i]) / 10, dz = -(s.p[j + 1] - s.p[i + 1]) / 10, len = Math.hypot(dx, dz);
      if (len) arms.push({ s, i: i / 2, dir, ux: dx / len, uz: dz / len, len, hw: roadWidth(s) / 2, angle: Math.atan2(dz, dx) });
    }
  }
  for (const s of segments) if (!s.tu && !s.br && (s.t === 'rail' || s.c === 'cycleway' || (s.c === 'path' && s.w) || (s.t === 'road' && !ON_FOOT.has(s.c)))) {
    const w = (s.t === 'rail' ? 1.4 : roadWidth(s) / 2) - 0.03;
    for (let i = 0; i + 3 < s.p.length; i += 2) {
      const ax = s.p[i] / 10, az = -s.p[i + 1] / 10, bx = s.p[i + 2] / 10, bz = -s.p[i + 3] / 10;
      others.insert({ ax, az, bx, bz, w }, Math.min(ax, bx) - w, Math.min(az, bz) - w, Math.max(ax, bx) + w, Math.max(az, bz) + w);
    }
  }
  const free = ([x, z]) => !others.at(x, z).some((o) => distSqToSegment(x, z, o.ax, o.az, o.bx, o.bz) < o.w * o.w), open = ([x, z]) => !blocked(x, z);
  const round = ({ s, i }) => KERBED.has(s.c) && s.c !== 'layby' && !s.br && !owns(s) && !onSlope(s, tapers.get(s), i) && !settStreet(s) && !carriagewayRed(s);
  /** Has the street of this side its kerb where the arc ends? */
  const kerbAt = ({ s, i, dir, side, to }) => {
    if (!s.np) return true;
    const xz = flatToXZArray(s.p);
    let m = dashFrom(starts.get(s), s, xz) + dir * to;
    for (let k = 0; k < i; k++) m += Math.hypot(xz[2 * k + 2] - xz[2 * k], xz[2 * k + 3] - xz[2 * k + 1]);
    const bare = noPavement(s.np, m);
    return !(bare & 4 && bare & (side > 0 ? 2 : 1));
  };
  // First where the edges cross, for every two neighbours: the arcs at both ends of a short piece share what lies between those.
  const pairs = [];
  for (const arms of nodes.values()) {
    if (arms.length < 2) continue;
    const { s, i } = arms[0], px = s.p[2 * i] / 10, pz = -s.p[2 * i + 1] / 10;
    arms.sort((a, b) => a.angle - b.angle);
    arms.forEach((a, k) => { // the next one in the direction of the clock is b
      const b = arms[(k + 1) % arms.length], gap = (b.angle - a.angle + 2 * Math.PI) % (2 * Math.PI);
      if (gap < 0.05 || gap > 3) return;
      const sin = Math.sin(gap), cos = Math.cos(gap), can = gap >= SHARP && gap <= FLAT && round(a) && round(b);
      const pair = { px, pz, gap, can, sides: [[a, (b.hw + a.hw * cos) / sin, a.dir], [b, (a.hw + b.hw * cos) / sin, -b.dir]].map(([arm, f, side]) => ({ arm, f, side })) }; // f: m from the middle to the point, along it
      for (const { arm, f, side } of pair.sides) arm[side] = { f, can };
      if (can) pairs.push(pair);
    });
  }
  /** m of straight edge that the arc may use up. */
  const room = ({ arm, f, side }) => {
    const { s, i, dir, len } = arm, far = nodes.get(key(s.p, 2 * (i + dir)))?.find((o) => o.s === s && o.i === i + dir && o.dir === -dir)?.[side];
    return far ? (len - f - Math.max(0, far.f)) / (far.can ? 2 : 1) : len - f;
  };
  for (const { px, pz, gap, sides: [a, b] } of pairs) {
    const tan = Math.tan(gap / 2), { ux: ax, uz: az, hw } = a.arm, x = px + ax * a.f - az * hw, z = pz + az * a.f + ax * hw;
    const r = Math.min(inInnerCity(x, z) ? INNER : OUTER, tan * Math.min(FAR, room(a), room(b)));
    if (!(r >= LEAST) || a.f < -r / tan || b.f < -r / tan) continue;
    const l = Math.hypot(ax + b.arm.ux, az + b.arm.uz), ux = (ax + b.arm.ux) / l, uz = (az + b.arm.uz) / l, d = r / Math.sin(gap / 2);
    const c = { x, z, cx: x + ux * d, cz: z + uz * d, r, ux, uz, ends: [a, b].map(({ arm }) => [x + arm.ux * r / tan, z + arm.uz * r / tan]), chord: 2 * r * Math.cos(gap / 2), deep: d - r * r / d };
    c.sides = [a, b].map(({ arm, f, side }) => ({ s: arm.s, i: arm.i, dir: arm.dir, side, to: f + r / tan }));
    if (c.sides.every(kerbAt) && free([x + ux * 0.1, z + uz * 0.1]) && [0.1, 1.2].every((e) => arcPoints(c, e, 8).every(free)) && [0.1, 0.6].every((e) => arcPoints(c, e, 8).every(open))) out.push(c); // paving may run up to a wall
  }
  return out;
}
/** Where the arc of corner c begins, seen from its centre, and how far it turns, both in radians. */
export function arcOf(c) {
  const [from, to] = c.ends.map(([x, z]) => Math.atan2(z - c.cz, x - c.cx));
  return { from, turn: Math.atan2(Math.sin(to - from), Math.cos(to - from)) };
}
/** n + 1 points along the arc of corner c, `behind` m behind the front of its kerb. */
export function arcPoints(c, behind, n) {
  const { from, turn } = arcOf(c);
  return Array.from({ length: n + 1 }, (_, k) => { const w = from + (turn * k) / n; return [c.cx + Math.cos(w) * (c.r - behind), c.cz + Math.sin(w) * (c.r - behind)]; });
}
/** The corners of the city, once for all who ask. `sharp`: those that stay as the map has them, because a tree, a lamp or a surveyed fence stands where the arc would go. */
export function cornersOf(ctx, segments) {
  if (!ctx.corners) {
    const keep = new Grid(8), blocked = (x, z) => ctx.blockedAt?.(x, z)?.kind === 'building' || !!ctx.inChink?.(x, z);
    for (let i = 0; i < SHARP_CORNERS.length; i += 2) { const [x, z] = SHARP_CORNERS.slice(i, i + 2); keep.insert([x, z], x, z, x, z); }
    const stays = (c) => [...keep.near(c.x, c.z, 1)].some(([x, z]) => Math.hypot(x - c.x, z - c.z) < 1);
    ctx.corners = Object.assign([], { sharp: [] });
    for (const c of streetCorners(segments, blocked, ctx.bridges?.owns)) (stays(c) ? ctx.corners.sharp : ctx.corners).push(c);
  }
  return ctx.corners;
}
/** Is x,z on the asphalt between the point of corner c and its arc, `inset` m or more from the kerb? */
export function inCorner(c, x, z, inset = 0) {
  const dx = x - c.x, dz = z - c.z, along = dx * c.ux + dz * c.uz;
  return along > 0 && along < c.deep && Math.abs(dz * c.ux - dx * c.uz) < along * c.chord / 2 / c.deep && Math.hypot(x - c.cx, z - c.cz) > c.r + inset;
}
