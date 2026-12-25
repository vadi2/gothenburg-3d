// The open-air stage north of the art school in Slottsskogen: a canopy of white sheet over the stage, folded like an open book and low at the back, and in front of it
// an empty frame of steel arches over the place of the audience. Outline and heights of canopy and frame from the city's base map, their form from its aerial photos of 2019 to 2025, see
// docs/reference/slottsskogen-houses.md. Guesses: how high the arches rise, their posts, the stage floor and the walls behind it.
import { paint } from '../../core/landmark-kit.js';
import { edges, lid, wall } from './facade.js';

const SHEET = paint('#d9d9d3', 0), UNDER = paint('#8d8e8a', 0), SEAM = paint('#bfc0bb', 0), STEEL = paint('#a7abac', 0), DARK = paint('#3b3d3f', 0), FLOOR = paint('#77695a', 'wood'), BACK = paint('#4a4b49', 'wood');
const ORIGIN = [-1343, 2345];
const own = (x, z) => [x - ORIGIN[0], z - ORIGIN[1]];
/** The canopy: x, z on the map and m above the ground in front of the stage; the ridge runs from the middle of the front to the tip at the back. */
const RIM = [[-1343.8, 2349.5, 4.5], [-1346.5, 2351.4, 3], [-1343.8, 2358.1, 1], [-1337.9, 2357.9, 2.1], [-1333.3, 2353.8, 1.1], [-1336.1, 2347.1, 2.8], [-1340.2, 2347.7, 4.4]].map(([x, z, y]) => [...own(x, z), y]);
const RIDGE = [...own(-1342, 2348.6), 4.55], TIP = RIM[3];
/** The frame's corners, west, north, east and south, and its height above that ground all round. */
const [WEST, NORTH, EAST, SOUTH] = [[-1354.9, 2341.2], [-1338.1, 2332.8], [-1332.5, 2343.9], [-1349.3, 2352.2]].map((v) => own(...v)), EAVES = 4.1;
const RISE = 1.3, ARCHES = 6, PURLINS = 9;
const mix = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t);
/** A point of the frame: `u` along an arch, `v` from the northern arch to the one by the stage. */
const arch = (u, v) => { const [x, z] = mix(mix(WEST, NORTH, u), mix(SOUTH, EAST, u), v); return [x, EAVES + RISE * 4 * u * (1 - u), z]; };
const POSTS = [0, 0.4, 1].flatMap((v) => [0, 1].map((u) => [u, v]));

export default [{
  name: 'Open-air stage, Slottsskogen', at: [-1340.2, 2352.8], origin: ORIGIN, heading: 0, door: [-0.5, 3.6], open: true, build,
  solids: [RIM.map(([x, z]) => [x, z]), ...POSTS.map(([u, v]) => { const [x, , z] = arch(u, v), r = 0.15; return [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]]; })],
}];

function build(p, f, drop, ground) {
  const up = ([x, z, y], d = 0) => [x, y + d, z];
  // Both halves of the canopy, with the seams of its sheets, seen from below too.
  for (const half of [[RIDGE, RIM[0], RIM[1], RIM[2], TIP], [TIP, RIM[4], RIM[5], RIM[6], RIDGE]]) for (let i = 1; i + 1 < half.length; i++) {
    f.tri(SHEET, up(half[0], 0.06), up(half[i], 0.06), up(half[i + 1], 0.06), [0, 1, 0]);
    f.tri(UNDER, up(half[0]), up(half[i]), up(half[i + 1]), [0, -1, 0]);
  }
  for (let i = 1; i < 9; i++) {
    const t = i / 9, r = mix(RIDGE, TIP, t);
    for (const [a, b] of [[RIM[1], RIM[2]], [RIM[5], RIM[4]]]) p.limb(up(r, 0.07), up(mix(a, b, t), 0.07), 0.025, 0.025, SEAM, 4);
  }
  RIM.forEach((v, i) => p.limb(up(v), up(RIM[(i + 1) % RIM.length]), 0.09, 0.09, STEEL, 6));
  p.limb(up(RIDGE), up(TIP), 0.1, 0.1, STEEL, 6);
  // The stage floor, and boards behind and beside it up to the canopy. The front stands open.
  const plan = RIM.map(([x, z]) => [x, z]), floor = 0.6;
  for (const e of edges(plan)) wall(f, e, -drop, floor, DARK);
  lid(f, plan, own(-1340.2, 2352.8), floor, FLOOR);
  for (let i = 1; i < 5; i++) {
    const a = RIM[i], b = RIM[i + 1], n = [b[1] - a[1], 0, a[0] - b[0]], s = n[0] * (a[0] + b[0]) / 2 + n[2] * ((a[1] + b[1]) / 2 - 8) > 0 ? 1 : -1, q = [[a[0], floor, a[1]], [b[0], floor, b[1]], up(b), up(a)];
    f.quad(BACK, ...q, n.map((v) => v * s)); f.quad(DARK, ...q, n.map((v) => -v * s));
  }
  for (const v of [RIM[0], RIM[1], RIM[5], RIM[6]]) p.limb([v[0], floor, v[1]], up(v), 0.08, 0.08, STEEL, 6);
  // The frame: arches of two tubes with struts between them, straight tubes across, posts at both ends of three arches.
  for (let k = 0; k < ARCHES; k++) for (let i = 0; i < 16; i++) {
    const a = arch(i / 16, k / (ARCHES - 1)), b = arch((i + 1) / 16, k / (ARCHES - 1)), low = ([x, y, z]) => [x, y - 0.4, z];
    p.limb(a, b, 0.05, 0.05, STEEL, 5); p.limb(low(a), low(b), 0.035, 0.035, STEEL, 4); p.limb(i % 2 ? a : low(a), i % 2 ? low(b) : b, 0.02, 0.02, STEEL, 4);
  }
  for (let i = 0; i < PURLINS; i++) p.limb(arch(i / (PURLINS - 1), 0), arch(i / (PURLINS - 1), 1), 0.045, 0.045, STEEL, 5);
  for (const [u, v] of POSTS) { const [x, y, z] = arch(u, v), foot = ground(x, z) - 0.3; p.limb([x, foot, z], [x, y, z], 0.09, 0.09, STEEL, 8); }
}
