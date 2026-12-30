// The school yard of Rambergsskolan (rambergsskolan.js): a rink with white boards, beds of old brick with rails of grey timber, swings, a climbing ball, a ball court between boards, the white hut, and beyond
// the lane a standing stone in a row of boulders. Where things stand: the city's aerial photo of 2025, to about half a metre; what they look like and how high they are: photographs by the owner of the game.
// What the ground is painted with, the green net and the wire on the walls: src/yards/ramberg-yard-ground.js. docs/reference/rambergsskolan.md says what is a guess.
import { hash01 } from '../../core/geo.js';
import { paint } from '../../core/landmark-kit.js';
import { COURT, DOGWOOD } from '../../yards/ramberg-yard-ground.js';
import { UP, along, field, range } from './boards.js';
import { edges, inset, rect } from './facade.js';
import { strip } from './botanical-yard.js';

const BRICKS = ['#8f4f35', '#7c4632', '#a0603f'].map((hex) => paint(hex, 'handmade')), SOIL = paint('#4a4034', 0), TIMBER = paint('#a39c8d', 'wood'), OLD = paint('#4d4840', 'wood'), STEM = paint('#7d2735', 0), STRAW = paint('#a8935f', 0);
const BOARDS = paint('#e6e7e4', 'smooth'), BLUE = paint('#2c4f9c', 'smooth'), ZINC = paint('#8f979b', 'steel'), NAVY = paint('#2b3d56', 'steel'), PALE = paint('#dcdedb', 'smooth'), CHAIN = paint('#6d757a', 0), RUBBER = paint('#1f2122', 0);
const GREEN = paint('#1f6d5c', 'smooth'), CREAM = paint('#d8d3bd', 'smooth'), HOLE = paint('#14211e', 0), STEEL = paint('#c6cacb', 'smooth'), KERB = paint('#8d887e', 'granite'), TREAD = paint('#77726a', 'step');
const WALL = paint('#e4e3dc', 'battens'), FRAME = paint('#eceae2', 'smooth'), TILE = paint('#b8562d', 'tile'), DOOR = paint('#c9cfce', 'smooth'), SLAT = paint('#33302d', 'wood'), BIN = paint('#2a5fa8', 'smooth');
const ROCK = ['#7f7c74', '#6c6a62', '#8b867b'].map((hex) => paint(hex, 0)), DARK = paint('#2a2c2d', 0);

const FROM = [-1578, -985], spot = ([x, z]) => [x - FROM[0], z - FROM[1]], local = (ring) => ring.map(spot);
/** A rectangle given by its corners in the metres of the map. */
const box = (x0, x1, z0, z1) => local(rect(x0, x1, z0, z1));
const square = ([x, z], r, s = r) => rect(x - r, x + r, z - s, z + s);
const run = (points) => points.slice(1).map((b, i) => [points[i], b]);

// Beds of brick: outline, height, and the lines on which a fence stands in them.
const BEDS = [
  [box(-1580.3, -1569.9, -981.8, -979.8), 0.42, [[[-1580.1, -980.1], [-1570.1, -980.1]]]],
  [box(-1580.3, -1572.4, -997.7, -995.8), 0.6, [[[-1580.1, -996.1], [-1572.6, -996.1]]]],
  [box(-1580.2, -1572.5, -1004.2, -1002.2), 0.5, [[[-1580, -1002.5], [-1572.7, -1002.5]]]],
  [local([[-1583.2, -1021.3], [-1578.4, -1021.3], [-1578.4, -1019.9], [-1581.7, -1019.9], [-1581.7, -1012], [-1583.2, -1012]]), 0.45, [[[-1578.6, -1020.2], [-1582, -1020.2], [-1582, -1012.2]]]],
  [local([[-1569.4, -1021.3], [-1569.4, -1012], [-1570.9, -1012], [-1570.9, -1019.9], [-1574.4, -1019.9], [-1574.4, -1021.3]]), 0.45, [[[-1574.2, -1020.2], [-1570.6, -1020.2], [-1570.6, -1012.2]]]],
  [box(-1567.5, -1561.9, -1004.1, -1002.5), 0.6, [[[-1567.3, -1002.8], [-1562.1, -1002.8]]]],
].map(([ring, high, lines]) => [ring, high, lines.map(local)]);
const FENCES = [[[-1582.6, -981], [-1582.6, -985.5]], [[-1582.6, -989], [-1582.6, -995.5]], DOGWOOD.slice(0, 4)].map(local); // timber rails that stand on the ground
// The rink: a rectangle with round corners.
const RINK = [-1597, -1579.9, -977.6, -971.8], ROUND = 1.4, HIGH = 0.95;
const CORNERS = [[RINK[1], RINK[2], -90], [RINK[1], RINK[3], 0], [RINK[0], RINK[3], 90], [RINK[0], RINK[2], 180]];
const RIM = local(CORNERS.flatMap(([x, z, from], i) => {
  const cx = x + (i < 2 ? -ROUND : ROUND), cz = z + (i % 3 ? -ROUND : ROUND);
  return range(6).map((k) => { const a = ((from + k * 18) * Math.PI) / 180; return [cx + ROUND * Math.cos(a), cz + ROUND * Math.sin(a)]; });
}));
const PLAY = local(COURT);
const HUT = local([[-1527.9, -965.5], [-1534.4, -970.3], [-1528.3, -978.5], [-1521.8, -973.7]]);
const STORE = local([[-1567.2, -1051.9], [-1561.1, -1051.9], [-1561.1, -1047.5], [-1567.2, -1047.5]]); // north of the low house, seen only from the air
const SHED = local([[-1610.2, -989], [-1608, -982.7], [-1610.4, -981.9], [-1612.6, -988.2]]);
const BALL = spot([-1557.6, -981.2]), SEESAW = spot([-1571, -973]), BARS = spot([-1589.4, -984.3]);
const SWINGS = [[-1576.4, -988.6, 0.15, NAVY], [-1580.4, -986.4, 0.1, PALE], [-1565.4, -999, 0.5, ZINC]].map(([x, z, turn, hex]) => [...spot([x, z]), turn, hex]);
const LONG = [0.5, -0.866]; // the way the seesaw points
const SHRUBS = [[-1570.2, -968.7, 5, 0.3], [-1564.4, -969, 5, 0.6], [-1564.4, -971.4, 5, 0.8]]; // the dogwood: middle, length, and what makes each different
const STAIR = [...spot([-1565.6, -976]), -0.5, 0.866]; // the middle of its top edge, and the way down
const TABLES = [[-1536.8, -974.6, 0.6], [-1540, -971.4, 0.1]], BENCHES = [[-1558.6, -967.9], [-1551, -967.6], [-1543.7, -967.2], [-1536.8, -966.8]], PLANTERS = [[-1613.3, -1031.1], [-1611.6, -1020.4]], BINS = [[-1548.9, -1005.4], [-1547.1, -1005.4]];
const POLES = [[-1573.2, -968.4, 6, PALE, true], [-1594.6, -970.3, 11, PALE], [-1569.4, -991.2, 5.2, ZINC], [-1552.5, -970.6, 5.2, ZINC]];
const STONE = spot([-1599.4, -954.6]), ROCKS = [[-1606.4, -953.2, 0.55], [-1603.9, -953.7, 0.62], [-1602.7, -954.2, 0.66], [-1601.1, -954.5, 0.5], [-1597.2, -953.8, 0.5], [-1592.4, -952.9, 0.6]];
const GATE = [[-1580.2, -967.6], [-1575.2, -967.4]].map(spot);

const thick = (lines, d) => lines.flatMap((line) => run(line).map(([a, b]) => strip(a, b, d)));
export default [{
  name: "Rambergsskolan's yard", at: [-1528.1, -972], origin: FROM, heading: 0, door: [0, 0], open: true, build,
  solids: [HUT, STORE, ...ROCKS.map(([x, z, r]) => square(spot([x, z]), r)), square(STONE, 0.5, 0.35), ...run([...PLAY, PLAY[0]]).map(([a, b]) => strip(a, b, 0.12)), ...PLANTERS.map((c) => square(spot(c), 1.3)), ...BINS.map((c) => square(spot(c), 0.8, 0.4))],
  fences: [...BEDS.map(([ring]) => ring), ...thick(FENCES, 0.08), ...run([...RIM, RIM[0]]).map(([a, b]) => strip(a, b, 0.08)), square(BALL, 0.9), square(SEESAW, 0.6, 0.9), square(BARS, 1.7, 0.12), SHED,
    ...TABLES.map(([x, z]) => square(spot([x, z]), 0.9)), ...BENCHES.map((c) => square(spot(c), 0.9, 0.35)), ...POLES.map((c) => square(spot(c), 0.1))],
  hedges: SHRUBS.map(([x, z, len, luck]) => { const [lx, lz] = spot([x, z]); return { x: lx, z: lz, rot: Math.PI / 2, len, kind: 'shrubs', luck, h: 1.5, wide: 1.6 }; }),
}];

function build(p, f) {
  const Y = (v) => p.ground(v[0], v[1]);
  /** A squared timber or bar between two points, `w` wide and `h` high. */
  const bar = (a, b, w, h, hex) => {
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, n = [-(b[2] - a[2]) / l, (b[0] - a[0]) / l], q = (v, s, t) => [v[0] + n[0] * s * w / 2, v[1] + t * h / 2, v[2] + n[1] * s * w / 2];
    f.quad(hex, q(a, -1, 1), q(b, -1, 1), q(b, 1, 1), q(a, 1, 1), UP); f.quad(hex, q(a, -1, -1), q(b, -1, -1), q(b, 1, -1), q(a, 1, -1), [0, -1, 0]);
    for (const s of [-1, 1]) f.quad(hex, q(a, s, -1), q(b, s, -1), q(b, s, 1), q(a, s, 1), [n[0] * s, 0, n[1] * s]);
    for (const [v, s] of [[a, -1], [b, 1]]) f.quad(hex, q(v, -1, -1), q(v, 1, -1), q(v, 1, 1), q(v, -1, 1), [n[1] * s, 0, -n[0] * s]);
  };
  const tube = (points, r, hex, sides = 6) => run(points).forEach(([a, b]) => p.limb(a, b, r, r, hex, sides));
  const make = { p, f, Y, bar, tube };
  for (const [ring, high, lines] of BEDS) bed(make, ring, high, lines);
  for (const line of FENCES) rails(make, line, () => 0);
  rink(make); court(make); swings(make); ball(make); seesaw(make); bars(make); stair(make); hut(make); store(make); shed(make); furniture(make); stems(make); park(make); gate(make);
}

/** A fence of three rails; it stands `up(v)` metres above the ground. */
function rails({ Y, bar }, line, up, high = 0.95) {
  for (const [a, b] of run(line)) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.35)), at = (i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n], foot = range(n + 1).map((i) => Y(at(i)) + up());
    for (const i of range(n + 1)) { const [x, z] = at(i); bar([x - 0.05, foot[i] + high / 2 - 0.1, z], [x + 0.05, foot[i] + high / 2 - 0.1, z], 0.1, high + 0.25, TIMBER); }
    for (const i of range(n)) for (const [h, tall] of [[0.3, 0.11], [0.6, 0.11], [0.92, 0.09]]) bar([at(i)[0], foot[i] + h * high, at(i)[1]], [at(i + 1)[0], foot[i + 1] + h * high, at(i + 1)[1]], 0.13, tall, TIMBER);
  }
}

/** Old bricks round earth with dry grass in it; it follows the slope. An outline of six corners is an L whose first one is where its arms meet outside. */
function bed(make, ring, high, lines) {
  const { f, Y } = make, inner = inset(ring, () => 0.24), hex = BRICKS[Math.round(Math.abs(ring[0][0] * 7)) % 3], up = (v, h) => [v[0], Y(v) + h, v[1]];
  for (const { a, b, n } of edges(ring)) f.quad(hex, up(a, -0.3), up(b, -0.3), up(b, high), up(a, high), [n[0], 0, n[1]]);
  ring.forEach((a, i) => { const k = (i + 1) % ring.length; f.quad(hex, up(a, high), up(ring[k], high), up(inner[k], high), up(inner[i], high), UP); });
  for (const four of ring.length > 4 ? [[0, 1, 2, 3], [0, 3, 4, 5]] : [[0, 1, 2, 3]]) f.quad(SOIL, ...four.map((i) => up(inner[i], high - 0.02)), UP);
  for (const line of lines) {
    rails(make, line, () => high, 0.68);
    for (const [a, b] of run(line)) for (const i of range(Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.6))) {
      const t = hash01(i * 13 + a[0] * 7), mid = inner.reduce((q, v) => [q[0] + v[0] / inner.length, q[1] + v[1] / inner.length], [0, 0]), k0 = ring.length > 4 ? 0.12 : 0.9 * hash01(i * 29 + 3);
      const on = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], x = ring.length > 4 ? on[0] + (mid[0] - on[0]) * k0 : on[0], z = on[1] + (mid[1] - on[1]) * k0, top = Y([x, z]) + high;
      for (const k of range(5)) { const w = (k * Math.PI) / 5 + i, h = 0.18 + 0.2 * hash01(i * 7 + k), dx = Math.cos(w) * 0.05, dz = Math.sin(w) * 0.05, tip = [x + (hash01(i + k * 5) - 0.5) * 0.3, top + h, z + (hash01(i * 3 + k) - 0.5) * 0.3];
        for (const s of [-1, 1]) f.tri(STRAW, [x - dx, top - 0.05, z - dz], [x + dx, top - 0.05, z + dz], tip, [-dz * s, 0, dx * s]); }
    }
  }
}

function rink({ f, Y, bar, tube }) {
  for (const e of edges(RIM)) {
    const many = Math.max(1, Math.round(e.len / 2)), P = along(e), g = (t) => Y([P(t, 0)[0], P(t, 0)[2]]);
    for (const i of range(many)) {
      const t0 = (e.len * i) / many, t1 = (e.len * (i + 1)) / many, a = g(t0), b = g(t1);
      for (const [d, s] of [[0.03, 1], [-0.03, -1]]) f.quad(BOARDS, P(t0, a + 0.03, d), P(t1, b + 0.03, d), P(t1, b + HIGH, d), P(t0, a + HIGH, d), P.n.map((v) => v * s));
      bar(P(t0, a + HIGH), P(t1, b + HIGH), 0.11, 0.06, BLUE);
      if (e.len > 0.8 || i === 0) { bar(P(t0 - 0.03, a + HIGH / 2, 0.08), P(t0 + 0.03, a + HIGH / 2, 0.08), 0.09, HIGH, ZINC); bar(P(t0, a + 0.03, 0.05), P(t0, a + 0.03, 0.4), 0.08, 0.02, ZINC); }
    }
  }
  for (const [x, s] of [[RINK[0], -1], [RINK[1], 1]]) { // the goals: two bent tubes and a bar, just inside the boards
    const [u, w] = spot([x, (RINK[2] + RINK[3]) / 2]), y = Y([u, w]), q = (d, h, z) => [u - s * d, y + h, w + z];
    for (const z of [-1.1, 1.1]) tube([q(0.95, 0, z), q(0.95, 1.35, z), q(0.85, 1.5, z), q(0.3, 1.5, z), q(0.15, 1.35, z), q(0.08, 0, z)], 0.04, ZINC);
    tube([q(0.95, 1.42, -1.1), q(0.95, 1.42, 1.1)], 0.04, ZINC);
  }
}

/** Boards with a white top round the ball court, posts for the net, and two baskets. */
function court({ p, f, Y, bar, tube }) {
  for (const e of edges(PLAY)) {
    const many = Math.max(1, Math.round(e.len / 2.4)), P = along(e), g = (t) => Y([P(t, 0)[0], P(t, 0)[2]]);
    for (const i of range(many)) {
      const t0 = (e.len * i) / many, t1 = (e.len * (i + 1)) / many, a = g(t0), b = g(t1);
      for (const k of range(4)) bar(P(t0, a + 0.12 + k * 0.23), P(t1, b + 0.12 + k * 0.23), 0.04, 0.19, OLD);
      bar(P(t0, a + 1.02), P(t1, b + 1.02), 0.06, 0.2, BOARDS);
      bar(P(t0 - 0.05, a + 0.5, -0.07), P(t0 + 0.05, a + 0.5, -0.07), 0.1, 1.2, TIMBER);
      p.limb(P(t0, a - 0.3, 0.1), P(t0, a + 5.7, 0.1), 0.045, 0.045, ZINC, 6);
    }
    tube([P(0, g(0) + 5.6, 0.1), P(e.len, g(e.len) + 5.6, 0.1)], 0.015, ZINC, 4);
  }
  for (const [at, to] of [[[-1552.6, -994.2], [-1541.6, -975.6]], [[-1541.9, -976.2], [-1552.9, -994.8]]].map(local)) { // the board looks along the court
    const l = Math.hypot(to[0] - at[0], to[1] - at[1]), d = [(to[0] - at[0]) / l, (to[1] - at[1]) / l], y = Y(at), q = (o, h, s = 0) => [at[0] + d[0] * o - d[1] * s, y + h, at[1] + d[1] * o + d[0] * s];
    p.limb(q(0, -0.3), q(0, 3.1), 0.07, 0.07, ZINC, 8); tube([q(0, 3), q(0.75, 3.2)], 0.05, ZINC);
    for (const s of [1, -1]) f.block(...[q(0.75, 0)[0], q(0.75, 0)[2]], ...d.map((v) => v * s), 1.5, y + 2.75, y + 3.7, 0.04, BOARDS);
    tube(range(9).map((i) => q(1.05 + 0.22 * Math.cos((i * Math.PI) / 4), 3.05, 0.22 * Math.sin((i * Math.PI) / 4))), 0.015, paint('#c5502c', 0), 4);
  }
}

/** Two pairs of legs bent into arches, and two seats on chains. */
function swings({ f, Y, tube }) {
  for (const [x, z, turn, hex] of SWINGS) {
    const y = Y([x, z]), c = Math.cos(turn), s = Math.sin(turn), q = (u, h, v) => [x + u * c - v * s, y + h, z + u * s + v * c], arch = hex === NAVY, top = arch ? 2.6 : 2.35;
    for (const u of [-1.5, 1.5]) tube(arch ? [-0.95, -0.42, -0.34, -0.2, 0.2, 0.34, 0.42, 0.95].map((v, i) => q(u, [-0.2, 2.15, 2.45, top, top, 2.45, 2.15, -0.2][i], v)) : [q(u, -0.2, -0.95), q(u, top, 0), q(u, -0.2, 0.95)], arch ? 0.055 : 0.045, hex, 8);
    tube([q(-1.6, top, 0), q(1.6, top, 0)], 0.05, hex, 8);
    for (const u of [-0.7, 0.7]) {
      const out = 0.12 * (hash01(x * 3 + u * 11) - 0.5);
      for (const d of [-0.22, 0.22]) tube([q(u + d, top, 0), q(u + d, 0.48, out)], 0.01, CHAIN, 4);
      f.block(q(u, 0, out)[0], q(u, 0, out)[2], -s, c, 0.46, y + 0.45, y + 0.49, 0.1, RUBBER); f.block(q(u, 0, out)[0], q(u, 0, out)[2], s, -c, 0.46, y + 0.45, y + 0.49, 0.1, RUBBER);
    }
  }
}

/** The climbing ball: a dodecahedron of green panels whose corners are cut off in cream, with holes for hands and feet. */
function ball({ f, Y }) {
  const g = (1 + Math.sqrt(5)) / 2, V = [], r = 1.02 / Math.sqrt(3), [bx, bz] = BALL, mid = Y(BALL) + 0.86;
  for (const a of [-1, 1]) for (const b of [-1, 1]) { for (const c of [-1, 1]) V.push([a, b, c]); V.push([0, a / g, b * g], [a / g, b * g, 0], [a * g, 0, b / g]); }
  const N = [-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [[0, a * g, b], [a * g, b, 0], [a, 0, b * g]])), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // Turned so that it stands on one of its faces.
  const down = N[1].map((v) => v / Math.hypot(...N[1])), side = cross(down, [0, 0, 1]).map((v, _, w) => v / Math.hypot(...w)), third = cross(down, side), P = (v) => [bx + dot(v, side) * r, mid - dot(v, down) * r, bz + dot(v, third) * r];
  const dir = (n) => [dot(n, side), -dot(n, down), dot(n, third)], mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  for (const n of N) {
    const most = Math.max(...V.map((v) => dot(v, n))), face = V.filter((v) => dot(v, n) > most - 1e-6), c = face.reduce((s, v) => s.map((q, i) => q + v[i] / 5), [0, 0, 0]), u = face[0].map((v, i) => v - c[i]), w = cross(n, u);
    face.sort((a, b) => Math.atan2(dot(a, w) - dot(c, w), (dot(a, u) - dot(c, u)) * Math.hypot(...n)) - Math.atan2(dot(b, w) - dot(c, w), (dot(b, u) - dot(c, u)) * Math.hypot(...n)));
    const D = dir(n), flat = face.flatMap((v, i) => [mix(v, face[(i + 4) % 5], 0.38), mix(v, face[(i + 1) % 5], 0.38)]);
    face.forEach((v, i) => f.tri(CREAM, P(v), P(flat[2 * i]), P(flat[2 * i + 1]), D));
    flat.forEach((a, i) => f.tri(GREEN, P(c), P(a), P(flat[(i + 1) % 10]), D));
    face.forEach((v) => { const m = mix(c, v, 0.46).map((q, i) => q + n[i] * 0.004), s = 0.075, ex = u.map((q) => (q / Math.hypot(...u)) * s), ey = w.map((q) => (q / Math.hypot(...w)) * s), at = (k) => P(m.map((q, i) => q + ex[i] * Math.cos(k) + ey[i] * Math.sin(k))); for (const k of range(4)) f.tri(HOLE, at(0), at((k + 1) * 1.05), at((k + 2) * 1.05), D); });
  }
}

/** A seesaw for two on blue springs. */
function seesaw({ p, f, Y, tube, bar }) {
  const [x, z] = SEESAW, y = Y(SEESAW), [c, s] = LONG, q = (u, h, v = 0) => [x + u * c - v * s, y + h, z + u * s + v * c];
  for (const o of [-0.22, 0.22]) tube(range(17).map((i) => q(o + 0.09 * Math.cos(i * 1.57), i * 0.026, 0.09 * Math.sin(i * 1.57))), 0.014, BLUE, 4);
  p.cyl(0.33, 0.33, 0.05, 12, STEEL, x, y + 0.62, z); bar(q(-0.95, 0.52), q(0.95, 0.52), 0.12, 0.1, GREEN);
  for (const o of [-1, 1]) {
    bar(q(o * 0.62, 0.58), q(o * 0.98, 0.58), 0.4, 0.05, GREEN); bar(q(o * 0.48, 0.82), q(o * 0.54, 0.82), 0.24, 0.5, GREEN);
    tube(range(9).map((i) => q(o * 0.5, 0.97 + 0.15 * Math.sin((i * Math.PI) / 4), 0.15 * Math.cos((i * Math.PI) / 4))), 0.024, STEEL, 5);
  }
}

/** Three posts with bars between them to swing on. */
function bars({ Y, tube }) {
  const [x, z] = BARS, y = Y(BARS), tops = [1.25, 1.25, 1];
  tops.forEach((h, i) => tube([[x + (i - 1) * 1.6, y - 0.2, z], [x + (i - 1) * 1.6, y + h + 0.06, z]], 0.05, ZINC, 8));
  for (const i of [0, 1]) tube([[x + (i - 1) * 1.6, y + tops[i + 1], z], [x + i * 1.6, y + tops[i + 1], z]], 0.02, STEEL);
}

/** Steps between cheeks of granite, from the upper yard with the beech and the ball court down to the lower one. */
function stair({ p, f, Y }) {
  const [x, z, nx, nz] = STAIR, q = (d, o) => [x + nx * d - nz * o, z + nz * d + nx * o], top = Y([x, z]) + 0.06, foot = 0.1 + Math.max(...[-1.25, 0, 1.25].map((o) => Y(q(1.9, o)))), n = Math.max(3, Math.round((top - foot) / 0.14)), rise = (top - foot) / n;
  for (const i of range(n)) p.prism([q(i * 0.36, -1.25), q(i * 0.36 + 0.38, -1.25), q(i * 0.36 + 0.38, 1.25), q(i * 0.36, 1.25)], foot - 0.5, top - i * rise, KERB, TREAD);
  for (const o of [-1.45, 1.45]) p.prism([q(-0.2, o - 0.2), q(n * 0.36 + 0.1, o - 0.2), q(n * 0.36 + 0.1, o + 0.2), q(-0.2, o + 0.2)], foot - 0.5, top + 0.14, KERB, KERB);
}

/** The white hut: upright boards, small windows, a red hipped roof. */
function hut({ p, f, Y }) {
  const y = Math.max(...HUT.map(Y)), low = Math.min(...HUT.map(Y)) - 0.4, eave = y + 3.3, E = edges(HUT), wide = p.grow(HUT, 0.45), up = (v, h) => [v[0], h, v[1]];
  p.walls(HUT, low, eave, WALL); p.prism(p.grow(HUT, 0.04), low, low + 0.6, KERB, KERB);
  const mid = (i) => [0, 1].map((k) => (HUT[i][k] + HUT[(i + 1) % 4][k]) / 2), long = E[0].len > E[1].len ? 0 : 1, a = mid((long + 3) % 4), b = mid((long + 1) % 4), l = Math.hypot(b[0] - a[0], b[1] - a[1]), half = E[(long + 1) % 4].len / 2 - 0.4;
  const R = [[a, b], [b, a]].map(([v, w]) => [v[0] + ((w[0] - v[0]) / l) * half, v[1] + ((w[1] - v[1]) / l) * half]), ridge = eave + 2.35, drop = eave - 0.08; // the ridge runs along the longer side
  const [c0, c1, c2, c3] = range(4).map((i) => wide[(long + i) % 4]);
  const roof = (pts, n) => { for (let i = 1; i + 1 < pts.length; i++) f.tri(TILE, pts[0], pts[i], pts[i + 1], [n[0], 1, n[1]]); };
  roof([up(c0, drop), up(c1, drop), up(R[1], ridge), up(R[0], ridge)], E[long].n); roof([up(c1, drop), up(c2, drop), up(R[1], ridge)], E[(long + 1) % 4].n);
  roof([up(c2, drop), up(c3, drop), up(R[0], ridge), up(R[1], ridge)], E[(long + 2) % 4].n); roof([up(c3, drop), up(c0, drop), up(R[0], ridge)], E[(long + 3) % 4].n);
  f.quad(FRAME, ...wide.map((v) => up(v, drop)), [0, -1, 0]);
  for (const e of edges(wide)) f.quad(FRAME, up(e.a, drop - 0.12), up(e.b, drop - 0.12), up(e.b, drop + 0.02), up(e.a, drop + 0.02), [e.n[0], 0, e.n[1]]);
  const door = E.reduce((best, e, i) => (Y(mid(i)) > Y(mid(best)) ? i : best), 0); // on the uphill side
  E.forEach((e, i) => {
    const P = along(e), pane = (t) => { const [x, , z] = P(t, 0); f.window(x, z, ...e.n, y + 1.35, 1.35, 1.1, { frame: FRAME, fw: 0.09, out: 0.04, depth: 0.06, bars: [2, 1], lit: 0.4 }); };
    pane(e.len * 0.25); if (i !== door) pane(e.len * 0.75); else { const [x, , z] = P(e.len * 0.7, 0); f.block(x, z, ...e.n, 1, y, y + 2.1, 0.05, DOOR); f.block(x, z, ...e.n, 1.6, low, y + 0.02, 1, KERB); }
  });
}

/** The small store behind the houses: a tiled roof with its ridge east to west, and a lower one before the doors in the south. Its back stands in the slope. */
function store({ p, f, Y, tube }) {
  const y = (Y(STORE[2]) + Y(STORE[3])) / 2, low = Math.min(...STORE.map(Y)) - 0.4, eave = y + 2.5, ridge = y + 3.9, [[x0, z0], , [x1, z1]] = STORE, mid = (z0 + z1) / 2, out = 0.35, drop = eave - 0.2;
  p.walls(STORE, low, eave, WALL); p.prism(p.grow(STORE, 0.04), low, y + 0.2, KERB, KERB);
  for (const [z, side] of [[z0, -1], [z1, 1]]) {
    const slope = [[x0 - out, drop, z + side * out], [x1 + out, drop, z + side * out], [x1 + out, ridge, mid], [x0 - out, ridge, mid]];
    f.quad(TILE, ...slope, [0, 1, side * 0.6]); f.quad(FRAME, ...slope.map(([x, h, v]) => [x, h - 0.12, v]), [0, -1, -side * 0.6]);
    f.quad(FRAME, slope[0], slope[1], ...[slope[1], slope[0]].map(([x, h, v]) => [x, h - 0.12, v]), [0, 0, side]);
    for (const [i, j, n] of [[0, 3, -1], [1, 2, 1]]) f.quad(FRAME, slope[i], slope[j], ...[slope[j], slope[i]].map(([x, h, v]) => [x, h - 0.12, v]), [n, 0, 0]);
  }
  for (const [x, n] of [[x0, -1], [x1, 1]]) f.tri(WALL, [x, eave, z0], [x, eave, z1], [x, ridge - 0.1, mid], [n, 0, 0]);
  const porch = [[x0 + 0.4, eave - 0.1, z1], [x1 - 0.4, eave - 0.1, z1], [x1 - 0.4, y + 2.05, z1 + 2.6], [x0 + 0.4, y + 2.05, z1 + 2.6]];
  f.quad(TILE, ...porch, [0, 1, 0.2]); f.quad(FRAME, ...porch.map(([x, h, z]) => [x, h - 0.08, z]), [0, -1, -0.2]); f.quad(FRAME, porch[3], porch[2], ...[porch[2], porch[3]].map(([x, h, z]) => [x, h - 0.08, z]), [0, 0, 1]);
  for (const x of [x0 + 0.6, (x0 + x1) / 2, x1 - 0.6]) tube([[x, low, z1 + 2.45], [x, y + 2.03, z1 + 2.45]], 0.06, SLAT);
  for (const x of [x0 + 1.6, x1 - 1.6]) f.block(x, z1, 0, 1, 1.4, Y([x, z1]), y + 1.95, 0.05, DOOR);
}

/** The dark shelter at the corner of the long house: a flat roof on posts, walls of slats with gaps. */
function shed({ p, Y, bar }) {
  const y = Math.max(...SHED.map(Y)), top = y + 2.75;
  p.prism(p.grow(SHED, 0.3), top, top + 0.16, SLAT, DARK);
  for (const e of edges(SHED)) {
    const P = along(e), many = Math.max(1, Math.round(e.len / 2.2));
    for (const i of range(many)) { const t = (e.len * i) / many; bar(P(t - 0.05, (y + top) / 2 - 0.2, -0.06), P(t + 0.05, (y + top) / 2 - 0.2, -0.06), 0.1, top - y + 0.4, SLAT); }
    if (e.len > 4) for (const k of range(12)) bar(P(0, y + 0.45 + k * 0.17), P(e.len, y + 0.45 + k * 0.17), 0.03, 0.11, SLAT);
  }
}

function furniture({ p, f, Y, bar, tube }) {
  for (const [x, z, turn] of TABLES) {
    const o = spot([x, z]), y = Y(o), c = Math.cos(turn), s = Math.sin(turn), q = (u, h, v) => [o[0] + u * c - v * s, y + h, o[1] + u * s + v * c];
    for (const v of [-0.28, 0, 0.28]) bar(q(-0.9, 0.73, v), q(0.9, 0.73, v), 0.25, 0.045, TIMBER);
    for (const v of [-0.72, 0.72]) bar(q(-0.9, 0.45, v), q(0.9, 0.45, v), 0.26, 0.045, TIMBER);
    for (const u of [-0.6, 0.6]) { for (const v of [-1, 1]) tube([q(u, -0.1, v * 0.7), q(u, 0.7, v * 0.25)], 0.045, TIMBER, 4); bar(q(u, 0.4, -0.75), q(u, 0.4, 0.75), 0.06, 0.09, TIMBER); }
  }
  BENCHES.forEach((c, i) => { // painted, their backs to the wall of the lane
    const [x, z] = spot(c), y = Y([x, z]), hex = i % 2 ? GREEN : paint('#8a3a34', 'smooth');
    for (const d of [-0.18, 0, 0.18]) bar([x - 0.85, y + 0.44, z + d], [x + 0.85, y + 0.44, z + d], 0.15, 0.04, hex);
    for (const h of [0.62, 0.8]) bar([x - 0.85, y + h, z + 0.3], [x + 0.85, y + h, z + 0.3], 0.04, 0.13, hex);
    for (const u of [-0.65, 0.65]) tube([[x + u, y - 0.1, z - 0.2], [x + u, y + 0.42, z - 0.2], [x + u, y + 0.42, z + 0.25], [x + u, y + 0.86, z + 0.32]], 0.025, DARK, 5);
  });
  for (const c of PLANTERS) { const o = spot(c), y = Y(o); p.cyl(1.65, 1.65, 0.75, 14, BRICKS[1], o[0], y + 0.05, o[1]); p.cyl(1.42, 1.42, 0.08, 14, SOIL, o[0], y + 0.41, o[1]); }
  for (const [x, z, high, hex, lamps = hex !== PALE] of POLES) {
    const o = spot([x, z]), y = Y(o);
    p.limb([o[0], y - 0.3, o[1]], [o[0], y + high, o[1]], 0.075, 0.045, hex, 8);
    if (!lamps) p.ball(0.08, hex, o[0], y + high, o[1]); else for (const s of [-1, 1]) { tube([[o[0], y + high - 0.1, o[1]], [o[0] + s * 0.55, y + high, o[1]]], 0.025, ZINC, 5); bar([o[0] + s * 0.4, y + high, o[1]], [o[0] + s * 0.85, y + high + 0.04, o[1]], 0.2, 0.07, DARK); }
  }
  for (const c of BINS) { const [x, z] = spot(c), y = Y([x, z]); p.block(x - 0.8, x + 0.8, y, y + 1.15, z - 0.4, z + 0.4, BIN); p.block(x - 0.84, x + 0.84, y + 1.15, y + 1.25, z - 0.45, z + 0.45, BIN); }
  const n = spot([-1586.2, -988.4]), y = Y(n); // the notice board at the corner of the long house
  for (const u of [-0.6, 0.6]) tube([[n[0] + u, y - 0.2, n[1]], [n[0] + u, y + 1.95, n[1]]], 0.035, ZINC);
  bar([n[0] - 0.6, y + 1.4, n[1]], [n[0] + 0.6, y + 1.4, n[1]], 0.06, 1, BOARDS);
}

/** A block of stone as nature left it: `r` = half its size along x, y and z. */
function rock(p, [x, y, z], r, seed, hex) {
  const at = (i, k) => { // rounds of eight, narrowing to the top
    const a = (i * Math.PI) / 4 + 0.3 * hash01(seed + k), v = k / 3, w = [1, 1.05, 0.86, 0.5][k] * (0.8 + 0.4 * hash01(seed * 7 + (i % 8) * 13 + k * 31));
    return [x + Math.cos(a) * r[0] * w, y + r[1] * (v * (0.9 + 0.2 * hash01(seed * 3 + (i % 8) * 5)) * 2 - 0.4), z + Math.sin(a) * r[2] * w];
  };
  const out = [], top = [x, y + r[1] * 1.68, z];
  for (const i of range(8)) { for (const k of range(3)) out.push(...at(i, k), ...at(i, k + 1), ...at(i + 1, k + 1), ...at(i, k), ...at(i + 1, k + 1), ...at(i + 1, k)); out.push(...at(i, 3), ...top, ...at(i + 1, 3)); }
  p.tris(out, hex);
}

/** The red stems of the dogwood, which show between and above the leaves. */
function stems({ f, Y }) {
  SHRUBS.forEach(([x, z, len], r) => { for (const i of range(len * 14)) {
    const [u, v] = spot([x + (hash01(i * 17 + r * 5) - 0.5) * len, z + (hash01(i * 31 + r * 11) - 0.5) * 1.7]), w = hash01(i * 7 + r) * 6.28, lean = 0.15 + 0.4 * hash01(i * 3 + r), y = Y([u, v]), h = 1.2 + 0.7 * hash01(i * 23 + r), dx = Math.cos(w), dz = Math.sin(w);
    for (const s of [-1, 1]) f.tri(STEM, [u - dz * 0.012, y, v + dx * 0.012], [u + dz * 0.012, y, v - dx * 0.012], [u + dx * lean, y + h, v + dz * lean], [dx * s, 0, dz * s]);
  } });
}

function park({ p, Y }) {
  rock(p, [STONE[0], Y(STONE), STONE[1]], [0.48, 1.28, 0.3], 11, ROCK[0]);
  ROCKS.forEach(([x, z, r], i) => { const o = spot([x, z]); rock(p, [o[0], Y(o), o[1]], [r, r * 0.55, r * 0.75], 21 + i * 9, ROCK[i % 3]); });
}

/** The gate in the wall to the lane: two leaves of wire on tubes, both open. */
function gate({ Y, tube }) {
  GATE.forEach(([x, z], i) => {
    const s = i ? 1 : -1, y = Y([x, z]), q = (d, h) => [x + s * d * 0.25, y + h, z - d];
    tube([q(0, -0.3), q(0, 1.75)], 0.06, ZINC, 8);
    tube([q(0.05, 0.1), q(2.2, 0.1), q(2.2, 1.6), q(0.05, 1.6)], 0.025, ZINC); tube([q(0.05, 0.85), q(2.2, 0.85)], 0.02, ZINC);
    for (let d = 0.2; d < 2.2; d += 0.14) tube([q(d, 0.1), q(d, 1.6)], 0.006, ZINC, 3);
  });
}
