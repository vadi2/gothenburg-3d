// The yard round the long low houses at the southern end of Änggården: beams on posts across its open ground, and two walls that close the grass east of the house. It looks like an old shooting range, with beams to catch what
// flies too high and banks at the far end, but no source says so. Where the beams and the walls stand and how high the beams lie is the city's survey (Baskarta), how they are built its aerial photo of 2025.
// The store at its gate has the outline and height of the map and, off the photo, two slopes of grey sheet.
// Guesses: the front of the store, how high the walls are (2.3 m, after their shadow) and that they are of boards. The gravel: "yard of the old range" and "north court" in pipeline/asphalt_yards.py.
import { paint } from '../../core/landmark-kit.js';
import { strip } from './botanical-yard.js';
import { at, edges } from './facade.js';

const BEAM = paint('#6b5c4c', 'wood'), BOARDS = paint('#6e685e', 'wood'), CAP = paint('#50555a', 0), SHEET = paint('#727a7d', 'roofing'), WALL_OF_STORE = paint('#8a8478', 'wood'), GATE = paint('#4c504d', 'wood');
const FROM = [-1400, 3965], local = (ring) => ring.map(([x, z]) => [x - FROM[0], z - FROM[1]]);
const LINES = local([[-1392.7, 3927.1], [-1391.9, 3926.7], [-1391, 3926.6], [-1389.8, 3926.2]]), ALONG = [9.05, 28.6]; // the northern ends of the four beams, and the way to the southern ones
const HIGH = 2.2, EVERY = 14; // m over the ground; cross-pieces
const WALLS = [local([[-1401, 3982.7], [-1378.9, 3975.4]]), local([[-1397.6, 3993.5], [-1369, 3984.6]])], WALL = 2.3;
const STORE = local([[-1416.4, 4012.1], [-1424.1, 4014.2], [-1427.8, 4001.2], [-1420.1, 3999]]), EAVE = 2.8, RISE = 0.9; // its narrow sides first
// What catches the bullets: two dark slopes at the eastern end, [the low edge, the high edge], both from the north. How high they are is a guess
const CATCHERS = [[[-1368.5, 3917], [-1361, 3949.5], [-1365, 3915.7], [-1355.6, 3949.5]], [[-1375, 3958], [-1366.6, 3983], [-1368.6, 3957], [-1362.8, 3982]]].map(local), SLOPE = paint('#4b5357', 'roofing'), EDGE = paint('#a9a08c', 'wood'), LOW = 0.5, TALL = 3.2;
const post = (k, i) => LINES[k].map((v, c) => v + (ALONG[c] * i) / EVERY);

export default [{ name: 'The old range in Änggården', at: [-1422, 4007], origin: FROM, heading: 0, door: [-22, 42], solids: [...WALLS, ...CATCHERS.map(([, , c, d]) => [c, d])].map(([a, b]) => strip(a, b, 0.12)),
  fences: Array.from({ length: EVERY + 1 }, (_, i) => [0, 3].map((k) => post(k, i))).flat().map(([x, z]) => [[x - 0.1, z - 0.1], [x + 0.1, z - 0.1], [x + 0.1, z + 0.1], [x - 0.1, z + 0.1]]), build }];

function build(p, f) {
  const over = ([x, z], h) => [x, p.ground(x, z) + h, z];
  for (let i = 0; i <= EVERY; i++) {
    const [a, b] = [post(0, i), post(3, i)], out = [b[0] + (b[0] - a[0]) * 0.35, b[1] + (b[1] - a[1]) * 0.35];
    for (const c of [a, b]) p.limb(over(c, -0.4), over(c, HIGH), 0.07, 0.07, BEAM, 4);
    p.limb(over(a, HIGH + 0.12), over(out, HIGH + 0.12), 0.07, 0.07, BEAM, 4);
    if (i < EVERY) for (let k = 0; k < 4; k++) p.limb(over(post(k, i), HIGH), over(post(k, i + 1), HIGH), 0.08, 0.08, BEAM, 4);
  }
  for (const [a, b] of WALLS) {
    const n = 8, P = (i) => [0, 1].map((k) => a[k] + ((b[k] - a[k]) * i) / n);
    for (let i = 0; i < n; i++) { // it steps down with the ground
      const [c, d] = [P(i), P(i + 1)], y = Math.max(p.ground(...c), p.ground(...d)), low = Math.min(p.ground(...c), p.ground(...d));
      p.prism(strip(c, d, 0.07), low - 0.4, y + WALL, BOARDS, BOARDS); p.prism(strip(c, d, 0.13), y + WALL, y + WALL + 0.06, CAP, CAP);
    }
  }
  for (const c of CATCHERS) catcher(p, f, c);
  store(p, f);
}

/** Boards from near the ground up to the east, in pieces that follow the ground, on posts at the back. */
function catcher(p, f, [a, b, c, d]) {
  const n = 8, mix = (s, e, i) => [0, 1].map((k) => s[k] + ((e[k] - s[k]) * i) / n), low = (i) => { const [x, z] = mix(a, b, i); return [x, p.ground(x, z) + LOW, z]; }, high = (i) => { const [x, z] = mix(c, d, i); return [x, p.ground(x, z) + TALL, z]; };
  for (let i = 0; i < n; i++) {
    f.quad(SLOPE, low(i), high(i), high(i + 1), low(i + 1), [0, 1, 0]);
    f.quad(EDGE, low(i), high(i), high(i + 1), low(i + 1), [0, -1, 0]);
    p.limb(low(i), low(i + 1), 0.12, 0.12, EDGE, 4); p.limb(high(i), high(i + 1), 0.08, 0.08, EDGE, 4);
  }
  for (let i = 0; i <= n; i += 2) { const [x, y, z] = high(i), [u, , v] = low(i); p.limb([x, p.ground(x, z) - 0.4, z], [x, y, z], 0.1, 0.1, BEAM, 4); p.limb([u, p.ground(u, v) - 0.4, v], low(i), 0.1, 0.1, BEAM, 4); p.limb(low(i), high(i), 0.09, 0.09, BEAM, 4); }
}

function store(p, f) {
  const y = Math.max(...STORE.map((v) => p.ground(...v))), foot = Math.min(...STORE.map((v) => p.ground(...v))) - 0.5, [A, B, C, D] = p.grow(STORE, 0.25), half = (a, b) => [(a[0] + b[0]) / 2, y + EAVE + RISE, (a[1] + b[1]) / 2], low = ([x, z]) => [x, y + EAVE - 0.05, z];
  f.walls(STORE, foot, y + EAVE, WALL_OF_STORE);
  const [R, S] = [half(A, B), half(C, D)], thin = (v) => [v[0], v[1] - 0.12, v[2]];
  for (const [a, b] of [[A, D], [B, C]]) { f.quad(SHEET, low(a), R, S, low(b), [0, 1, 0]); f.quad(CAP, thin(low(a)), thin(R), thin(S), thin(low(b)), [0, -1, 0]); }
  const [south, , north] = edges(STORE);
  for (const e of [south, north]) f.tri(WALL_OF_STORE, [e.a[0], y + EAVE, e.a[1]], [e.b[0], y + EAVE, e.b[1]], [(e.a[0] + e.b[0]) / 2, y + EAVE + RISE - 0.1, (e.a[1] + e.b[1]) / 2], [e.n[0], 0, e.n[1]]);
  f.window(...at(north, north.len / 2), ...north.n, p.ground(...north.a) + 0.05, 2.6, 2.3, { frame: CAP, glass: GATE, door: true, bars: [1, 0] });
}
