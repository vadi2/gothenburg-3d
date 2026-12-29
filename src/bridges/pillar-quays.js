// The two quays at the mouth of Lindholmen's old dock, and the pier at Eriksberg's slipway: beams of concrete on short pillars, with dark water running in under them.
// After photos from the south shore and the aerial photo of 2025: docs/reference/lindholmen-dock-slipway.md. No three.js.
import { distSqToSegment } from '../core/geo.js';

const CAP = 0.45, OUT = 0.14, DEEP = 4; // m: height of the cap of the eastern beam, how far it stands out, and how far one sees in
export const FRONT = 0.12;              // m the beam, like every quay, stands out over the edge of the map's water
export const KERB = 0.12;               // m, top of both above the street
/** line: x, z of the edge, land on its left. first, gap, wide: m along it to the first pillar, from middle to middle, and width of a pillar.
 *  open: m of dark between the beam and the water. */
export const QUAYS = [
  { name: 'west', line: [[-2253, 493.5], [-2153.4, 492.3]], first: 2.6, gap: 13.9, wide: 3.4, open: 0.4, colour: 'concrete' },
  { name: 'east', line: [[-2117, 488], [-2103.7, 502.2], [-1976.8, 487.2]], first: 4, gap: 11.6, wide: 1.1, open: 0.5, colour: 'worn', cap: true },
  { name: 'eriksberg', line: [[-3302.6, 1016.7], [-3301.1, 1030.3], [-3289.2, 1029], [-3294.1, 982.8]], first: 3, gap: 5.5, wide: 0.5, open: 1.05, colour: 'concrete' }, // the pier beside the old slipway: how thick its deck is and where the pillars stand are guesses
];
/** The quay on pillars whose edge runs within r m of x,z, if any. */
export const pillarQuay = (x, z, r = 0.5) => QUAYS.find((q) => q.line.some((a, i) => i && distSqToSegment(x, z, ...q.line[i - 1], ...a) < r * r));

/** One piece of the edge from a to b. pa, pb: towards land at both ends, per metre from the edge (a mitre at a corner). kerb: height of the top
 *  of the walls beside it. ends: does such a wall begin at a, at b? Last: m the beam stands out over the water and m its top reaches in. */
export function drawPillarQuay(structure, q, [a, b], [pa, pb], g, sea, kerb, ends, [out, reach]) {
  const A = (o, y) => [a[0] + pa[0] * o, y, a[1] + pa[1] * o], B = (o, y) => [b[0] + pb[0] * o, y, b[1] + pb[1] * o];
  const quad = (colour, ...c) => structure.quad(...c.flat(), colour), top = g + KERB, low = sea + q.open;
  const front = q.cap ? out - OUT : out; // the lower part of the eastern beam lies back a little
  quad(q.colour, A(-out, top), B(-out, top), B(reach, top), A(reach, top));
  quad(q.colour, A(reach, g - 0.1), B(reach, g - 0.1), B(reach, top), A(reach, top));
  if (q.cap) {
    quad(q.colour, A(-out, top - CAP), B(-out, top - CAP), B(-out, top), A(-out, top));
    quad('shade', A(-front, top - CAP), B(-front, top - CAP), B(-out, top - CAP), A(-out, top - CAP));
  }
  const face = q.cap ? top - CAP - 0.07 : top; // under the cap runs a dark joint
  quad(q.colour, A(-front, low), B(-front, low), B(-front, face), A(-front, face));
  if (q.cap) quad('shade', A(-front, face), B(-front, face), B(-front, top - CAP), A(-front, top - CAP));
  quad('shade', A(DEEP, low), B(DEEP, low), B(-front, low), A(-front, low));
  quad('shade', A(DEEP, sea), B(DEEP, sea), B(DEEP, low), A(DEEP, low));
  quad('shade', A(DEEP, sea + 0.02), B(DEEP, sea + 0.02), B(0, sea + 0.02), A(0, sea + 0.02)); // the game's water ends at the edge
  for (const [end, P] of [[ends[0], A], [ends[1], B]]) if (end) {
    quad('shade', P(-out, sea - 0.3), P(DEEP, sea - 0.3), P(DEEP, low), P(-out, low));
    if (q.cap) quad(q.colour, P(-out, low), P(-front, low), P(-front, top - CAP), P(-out, top - CAP));
    quad('granite', P(-out, top), P(reach, top), P(reach, kerb), P(-out, kerb)); // the end of the higher kerb next to it
  }
}

/** The pillars of all quays, a little behind the front of the beam. sea(x, z): height of the water there. */
export function drawPillars(structure, sea) {
  for (const q of QUAYS) for (const { x, z, dx, dz } of pillarsOf(q)) {
    const w = q.wide / 2, water = sea(x + dz, z - dx), P = (u, o, y) => [x + dx * u + dz * o, y, z + dz * u - dx * o]; // o: towards land
    const f = (q.cap ? OUT : 0) + 0.12 - FRONT, /* 0.12 behind the beam */ y0 = water - 0.45, y1 = water + q.open;
    structure.quad(...P(-w, f, y0), ...P(w, f, y0), ...P(w, f, y1), ...P(-w, f, y1), q.colour);
    for (const s of [-w, w]) structure.quad(...P(s, f, y0), ...P(s, DEEP, y0), ...P(s, DEEP, y1), ...P(s, f, y1), 'shade'); // under the deck no sun reaches them
  }
}

/** Middle of every pillar on the edge and the way the edge runs there. */
export function pillarsOf(q) {
  const list = [];
  let next = q.first;
  for (let i = 1; i < q.line.length; i++) {
    const [ax, az] = q.line[i - 1], [bx, bz] = q.line[i], l = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / l, dz = (bz - az) / l;
    for (; next < l - q.wide / 2; next += q.gap) if (next > q.wide / 2) list.push({ x: ax + dx * next, z: az + dz * next, dx, dz });
    next -= l;
  }
  return list;
}

const EVERY = 3.8, IN = 1.4, TALL = 0.95, HALF = 0.06; // m, read off the aerial photo of 2025, where they stand 0.4 m further in: that is on the game's cycle path; the height after their shadows
/** The black posts along the promenade in front of the three houses, x, z. Those on the slanting corner are set at the same distance. */
export const POSTS = pillarsOf({ ...QUAYS[1], first: 2.8, gap: EVERY, wide: 1 }).map(({ x, z, dx, dz }) => [x + dz * IN, z - dx * IN]);
/** For ctx.posts: they stop a wheel. */
export const POST_ITEMS = POSTS.map(([x, z]) => ({ x, z, rot: 0, half: [0, 0] }));
export const POST_RADIUS = 0.08;
export function drawPosts(structure, ground) {
  for (const [x, z] of POSTS) { const y = ground(x, z); structure.beam([x, y - 0.05, z], [x, y + TALL, z], HALF, HALF, 'chain'); }
}
