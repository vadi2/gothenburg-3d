// The parking deck of two storeys behind Silvermyntsgatan in Högsbotorp: 110 m long with a bend, the upper floor level with the yard, the lower one with the wood.
// Outline, both floors (41.3 and 38.6 m above the sea), the walls, the gap in the fence where one drives in, and the stair are the city's survey (Baskarta);
// the lamps, the wall across the deck and the higher wall at the south-east end are off its aerial photos of 2015 to 2025. That the lower floor is open between
// pillars towards the wood is a guess. Its way in, from the drive at the end wall, is left out: the game's ground is too high there.
import { paint } from '../../core/landmark-kit.js';
import { at, edges, lid, wall } from './facade.js';

const WALL = paint('#8b8880', 'step'), EDGE = paint('#a5a29a', 'step'), FLOOR = paint('#86827b', 'step'), UNDER = paint('#5d5b57', 'step'), LINE = paint('#b4b1aa', 0), IRON = paint('#3c4042', 0), LAMP = paint('#5b6163', 0);
const AT = [-2300, 3585], from = (list) => list.map(([x, z]) => [x - AT[0], z - AT[1]]);
const [NW, N, E, SE, HUT, GATE, GAP, BEND, SW] = from([[-2363.9, 3574.4], [-2294.3, 3575], [-2254.6, 3620], [-2263.7, 3627.7], [-2272, 3617.7], [-2276.8, 3621.8], [-2281.9, 3615.7], [-2302.4, 3592.3], [-2364.1, 3591.7]]);
const RING = [NW, N, E, SE, HUT, GATE, GAP, BEND, SW], LONG = [NW, N, BEND, SW], ARM = [N, E, SE, HUT, GATE, GAP, BEND], ELBOW = from([[-2270, 3612]])[0]; // ELBOW: sees all corners of ARM
const HEART = [(NW[0] + N[0]) / 2, (NW[1] + SW[1]) / 2]; // the same for LONG
const KERB = 0.22; // m over the deck
const WAY_IN = 5, WOOD = [0, 1], END = 2; // sides of RING, each from the corner of that number: open to the yard; open to the wood; the end wall
const Y = 0.3, LOW = Y - 2.7, SLAB = 0.32, HEAD = Y - SLAB; // m over the yard at the way in: both floors, and the underside of the upper one
const ACROSS = from([[-2262, 3612.1], [-2266.2, 3616]]); // a wall across the deck, 1.2 m high
const STAIR = from([[-2365.4, 3589.7], [-2364.1, 3584.8]]); // its top and its foot
const walls = edges(RING), sides = walls.filter((e, i) => i !== WAY_IN), across = edges([...ACROSS, [ACROSS[0][0] - 9, ACROSS[0][1] + 9]])[0];
const BAY = 2.5, [north, wood, , , , , bend, south] = walls;
/** The rows of bays along the long sides: the side, and from where to where on it. In metres from `origin`. */
export const DECK = { origin: AT, bay: BAY, rows: { north: [north, 1, north.len - 3], wood: [wood, 3, wood.len - 13], bend: [bend, 3, bend.len - 1], south: [south, 3, south.len - 1] } };
const thick = ({ a, b, n: [nx, nz] }) => [a, b, [b[0] - nx * 0.3, b[1] - nz * 0.3], [a[0] - nx * 0.3, a[1] - nz * 0.3]];

export default [{ name: 'Silvermyntsgatan, parking deck', at: [-2320, 3585], origin: AT, heading: 0, door: [19.6, 34.8], open: true, deck: { ring: RING, y: Y }, solids: [...sides, across].map(thick), build }];

function build(p, f, drop) {
  const foot = -drop - 0.5, inward = (e) => ({ ...e, n: e.n.map((v) => -v) });
  p.bare(...LONG); p.bare(N, E, SE, BEND);
  lid(f, LONG, HEART, Y, FLOOR); lid(f, ARM, ELBOW, Y, FLOOR);
  const gate = walls[WAY_IN], out = ([x, z]) => [x + gate.n[0] * 2, p.ground(x + gate.n[0] * 2, z + gate.n[1] * 2) + 0.03, z + gate.n[1] * 2];
  f.quad(FLOOR, [gate.a[0], Y, gate.a[1]], [gate.b[0], Y, gate.b[1]], out(gate.b), out(gate.a), [0, 1, 0]);
  walls.forEach((e, i) => {
    if (WOOD.includes(i)) { // a low wall, pillars, and between them one looks in under the deck
      wall(f, e, foot, LOW + 0.9, WALL); wall(f, inward(e), LOW - 0.5, LOW + 0.9, WALL);
      for (let k = 0, n = Math.round(e.len / 5); k <= n; k++) f.block(...at(e, Math.min(Math.max((k * e.len) / n, 0.2), e.len - 0.2), -0.36), ...e.n, 0.35, LOW, HEAD, 0.35, EDGE);
    } else { wall(f, e, foot, HEAD, WALL); wall(f, inward(e), LOW - 0.5, HEAD, UNDER); }
  });
  // The lower floor lies on the hill, up to 2 m higher in the game than the real one; over it the underside of the deck.
  const under = (ring, c) => ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], n = 8, P = (s, t) => { const x = c[0] + (a[0] + (b[0] - a[0]) * t - c[0]) * s, z = c[1] + (a[1] + (b[1] - a[1]) * t - c[1]) * s; return [x, Math.min(Math.max(LOW, p.ground(x, z) + 0.06), HEAD), z]; };
    for (let s = 0; s < n; s++) for (let t = 0; t < n; t++) f.quad(UNDER, P(s / n, t / n), P((s + 1) / n, t / n), P((s + 1) / n, (t + 1) / n), P(s / n, (t + 1) / n), [0, 1, 0]);
    f.tri(UNDER, [a[0], HEAD, a[1]], [b[0], HEAD, b[1]], [c[0], HEAD, c[1]], [0, -1, 0]);
  });
  under(LONG, HEART); under(ARM, ELBOW);

  const rail = (e) => {
    const spot = (t, y) => { const [x, z] = at(e, t, -0.15); return [x, Y + y, z]; }, many = Math.max(1, Math.round(e.len / 2.5));
    for (const y of [(KERB + 1.1) / 2, 1.1]) p.limb(spot(0, y), spot(e.len, y), 0.03, 0.03, IRON, 4);
    for (let i = 0; i <= many; i++) p.box(0.06, 1.1 - KERB, 0.06, IRON, ...spot((e.len * i) / many, (1.1 + KERB) / 2));
  };
  /** The rim of the deck round the point `t` of a side: its outer face from `y0` up, its inner face from the deck up, both to `high` over the deck. */
  const rim = (e, t, len, y0, high) => {
    f.block(...at(e, t, -0.3), ...e.n, len, y0, Y + high, 0.34, EDGE);
    f.block(...at(e, t, 0), -e.n[0], -e.n[1], len, Y, Y + high, 0.3, EDGE);
  };
  const end = walls[END];
  for (const [t0, t1, high] of [[0, 7, 1.45], [7, end.len, 0.75]]) rim(end, (t0 + t1) / 2, t1 - t0, foot, high); // over the deck; its shadow has this step
  for (const e of sides) if (e !== end) { // the edge of the slab and the kerb on it in one, and the railing
    rim(e, e.len / 2, e.len, HEAD, KERB);
    rail(e);
  }
  for (const side of [across, inward(across)]) { wall(f, side, Y, Y + 1.2, WALL); }
  f.block(...at(across, across.len / 2, -0.12), ...across.n, across.len, Y + 1.2, Y + 1.26, 0.24, EDGE);

  // The lines between the bays, and lamps behind the southern row. The cars: silvermynt-deck-cars.js.
  for (const [e, t0, t1] of Object.values(DECK.rows)) for (let t = t0; t <= t1; t += BAY) f.block(...at(e, t, -2.9), e.n[1], -e.n[0], 5, Y - 0.02, Y + 0.012, 0.09, LINE);
  for (const [e, t] of [[south, 6], [south, 28], [south, 50], [bend, 8], [bend, 26]]) { const [x, z] = at(e, t, -0.45); p.cyl(0.05, 0.07, 4.6, 8, LAMP, x, Y + 2.3, z); p.box(0.45, 0.1, 0.45, LAMP, x, Y + 4.6, z); }

  // The stair at the west end, from the lower floor up to the path.
  const [[x0, top], [x1, bottom]] = STAIR, many = 16, deep = (top - bottom) / many;
  for (let i = 0; i < many; i++) p.block(x0, x1, foot, Y + 0.02 - ((Y - LOW) * i) / many, top - deep * (i + 1), top - deep * i, EDGE);
  p.limb([x0, Y + 1, top], [x0, LOW + 1, bottom], 0.03, 0.03, IRON, 4);
}
