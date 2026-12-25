// The parking deck on Riksdalersgatan in Högsbotorp: two levels on the slope, the upper one a floor above the street in the east and level with the wood in the west.
// Outline, levels, walls and the way up between them are the city's survey (Baskarta), the bays its aerial photo of 2025. The gate in the east wall is a
// guess: a drive leads up to it. The upper level stands 0.4 m too high over the lower one, to be clear of the game's hill.
import { paint } from '../../core/landmark-kit.js';
import { at, edges, lid, wall } from './facade.js';

const WALL = paint('#8b8880', 'step'), EDGE = paint('#a5a29a', 'step'), FLOOR = paint('#86827b', 'step'), LINE = paint('#b4b1aa', 0), IRON = paint('#3c4042', 0), GATE = paint('#6f7678', 0);
const AT = [-2562, 3892], from = (list) => list.map(([x, z]) => [x - AT[0], z - AT[1]]);
const UPPER = from([[-2576.3, 3874.1], [-2544.7, 3876.5], [-2545.9, 3893.3], [-2577.6, 3890.9]]), LOWER = from([[-2577.6, 3890.9], [-2545.9, 3893.3], [-2554.3, 3909.3], [-2579, 3907.5]]);
export const RAMP = [[-2567.9, 3891.63], [-2572.3, 3891.3]]; // where one drives up, on the edge of the upper level
const DOOR = from([[-2574, 3908.5]])[0], LOW = 0.15, HIGH = 1.1, LONG = 5; // the way in from the south-west; both levels, m over the ground there; how far the way up reaches out
const middle = (ring) => [0, 1].map((k) => ring.reduce((s, v) => s + v[k], 0) / ring.length);
const cut = (a, b, t0, t1) => { const [e] = edges([a, b]); return { ...e, a: at(e, t0), b: at(e, t1), len: t1 - t0 }; };
const thick = ({ a, b, n: [nx, nz] }) => [a, b, [b[0] - nx * 0.3, b[1] - nz * 0.3], [a[0] - nx * 0.3, a[1] - nz * 0.3]];
const [north, east, south] = edges(UPPER), [, street, foot] = edges(LOWER), [up0, up1] = from(RAMP).map(([x, z]) => Math.hypot(x - south.a[0], z - south.a[1]));
const PARAPETS = [north, east, cut(south.a, south.b, 0, up0), cut(south.a, south.b, up1, south.len)], KERBS = [street, cut(foot.a, foot.b, 0, 14.8)]; // west of 14.8 m one drives in

export default [
  { name: 'Riksdalersgatan, parking deck', at: [-2561, 3884], origin: AT, heading: 0, door: DOOR, open: true, deck: { ring: UPPER, y: HIGH }, solids: PARAPETS.map(thick), build: upper },
  { name: 'Riksdalersgatan, lower parking deck', at: [-2562, 3900], origin: AT, heading: 0, door: DOOR, open: true, deck: { ring: LOWER, y: LOW }, solids: KERBS.map(thick), build: lower },
];

const inward = (e) => ({ ...e, n: e.n.map((v) => -v) });
const bays = (f, e, y, from, to) => { for (let t = from; t <= to; t += 2.5) f.block(...at(e, t, -2.9), e.n[1], -e.n[0], 5, y - 0.02, y + 0.012, 0.09, LINE); };
/** A floor, and all round it a wall down into the ground. */
function floor(p, f, ring, y, drop) {
  p.bare(...ring);
  lid(f, ring, middle(ring), y, FLOOR);
  for (const e of edges(ring)) wall(f, e, -drop - 0.5, y, WALL);
}
/** On the edge of a floor, `high` over it. */
const rim = (f, e, y, high) => { wall(f, e, y, y + high, WALL); wall(f, { ...inward(e), a: at(e, 0, -0.24), b: at(e, e.len, -0.24) }, y, y + high, WALL); f.block(...at(e, e.len / 2, -0.27), ...e.n, e.len, y + high, y + high + 0.06, 0.3, EDGE); };

function upper(p, f, drop) {
  floor(p, f, UPPER, HIGH, drop);
  for (const e of PARAPETS) rim(f, e, HIGH, 0.85);
  bays(f, north, HIGH, 1, north.len - 1); bays(f, south, HIGH, 1, up0 - 0.6);
  // The way up, over the lower level.
  const [r, l] = [up0, up1].map((t) => [at(south, t), at(south, t, LONG)]), y = (k) => (k ? LOW + 0.02 : HIGH);
  f.quad(FLOOR, ...[[r, 0], [r, 1], [l, 1], [l, 0]].map(([s, k]) => [s[k][0], y(k), s[k][1]]), [0, 1, 0]);
  for (const s of [r, l]) p.limb([s[0][0], HIGH, s[0][1]], [s[1][0], LOW + 0.1, s[1][1]], 0.07, 0.07, EDGE, 4);
  const g = p.ground(...at(east, 8.5, 0.6));
  if (HIGH - 0.3 - g > 1.6) f.block(...at(east, 8.5, 0.01), ...east.n, 4.6, g - 0.2, HIGH - 0.3, 0.06, GATE);
}

function lower(p, f, drop) {
  floor(p, f, LOWER, LOW, drop);
  for (const e of KERBS) {
    rim(f, e, LOW, 0.12);
    const many = Math.round(e.len / 2.5), spot = (t, y) => { const [x, z] = at(e, t, -0.12); return [x, LOW + y, z]; };
    for (const y of [0.6, 1.1]) p.limb(spot(0, y), spot(e.len, y), 0.03, 0.03, IRON, 4);
    for (let i = 0; i <= many; i++) p.box(0.06, 1, 0.06, IRON, ...spot((e.len * i) / many, 0.6));
  }
  bays(f, KERBS[1], LOW, 1, KERBS[1].len - 1); bays(f, inward(south), LOW, 3, up0 - 2);
}
