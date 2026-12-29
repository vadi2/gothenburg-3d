// The parking house on Heden, built in 2022 to stand for some years (Kanozi arkitekter): two decks over the ground behind upright laths of pine, a roof on big beams that reaches out over the pavement,
// a red running track round the cars on it, shop fronts towards the path across Heden, and seats towards the football pitch. After a photo of its western corner and the city's aerial photo of 2025;
// what neither shows is a guess: docs/reference/heden-car-park.md. Own frame: the roof's northern corner, x towards it along the path, z along Sten Sturegatan, y = 0 at the pavement by the path.
import { paint } from '../../core/landmark-kit.js';
import { PLACE, S, SLAB, TOP } from '../../landmarks/heden-car-park.js';
import { at, edges, rect } from './facade.js';
import { counter } from './haga-dragonen.js';
import { lamp, lamps, rail, row } from './krokslatt-car-parks.js';
import { onWall, rod } from './on-wall.js';

const flat = (hex) => paint(hex, 0), UP = [0, 1, 0], DOWN = [0, -1, 0];
const PINE = paint('#b9a688', 'lap'), LATH = flat('#ad9c80'), SHADE = flat('#857862'), BACK = flat('#3f3932'), SOFFIT = flat('#e2ccaa'), BEAM = flat('#a89272'), RIM = flat('#cfcdc6');
const FOOT = paint('#97948c', 'step'), CONCRETE = paint('#a8a69e', 'concrete'), DECK = flat('#a3a398'), CEIL = flat('#b4d4ff'), RIB = flat('#9dbce6'), WEB = flat('#9c9d9b'), INSIDE = flat('#a9adb0'), TRACK = flat('#a04f3c'), STEEL = flat('#8f9696'), WHITE = flat('#e2e1da');
const TURF = flat('#6f6547'), DARK = flat('#2b2d2e'), DOOR = flat('#5d686b'), FRAME = flat('#34383a'), AWNING = flat('#33373a');

const [OX, OZ] = [-83.8, 89.9], IN = { x0: -79.7, x1: -2.7, z0: 2.7, z1: 87.2 }, LOW = TOP - 0.45; // the roof's outline, the walls under it, its underside
const FRONT = 9.3; // m: how deep the shops and stairs along the path are
const GATE = [77.4, 86.6]; // the way in from Sten Sturegatan
const HOLE = { x0: -56.5, x1: -20.5, z0: 77.5, z1: 84.5 }; // the ramp from the roof
const HUTS = [[-6.1, 6.1], [-43.1, 6.1], [-73.8, 6.1], [-70.8, 83.6], [-6.1, 77.3]]; // stair houses, their middle
const SHAFTS = [rect(-73.4, -68.2, 81.2, IN.z1 - 0.3), rect(-8.6, -3, 74.4, 77.2)];
const POSTS = [-18.4, -35, -51.45, -68.6].flatMap((x) => Array.from({ length: 8 }, (_, k) => [x, 14.4 + 7.5 * k]));
const WALLS = edges([[-88, IN.z0], [IN.x1, IN.z0], [IN.x1, IN.z1], [-88, IN.z1]]); // path, Sten Sturegatan, south-east, pitch
const RAMP = { x0: -90.2, x1: -87.95, z0: 16.4, z1: 87 };
const FEET = [[-88.9, 89.5], [-84.6, 89.5]]; // the posts under the ramp's upper end
const STOP = 1.3; // m: the wall behind the bays counts as this deep, or parked.js finds room for a car between two of its samples
const SHOPS = [{ from: 26, n: 4 }, { from: 37, n: 4 }, { from: 48, n: 4 }], PANE = 2.05; // m from the western end of the wall, so many panes, the last of them a door

/** Upright laths in a dark frame from y0 to y1; `rich`: closer together, and with sides. */
function laths(w, a, b, y0, y1, rich) {
  w.quad(BACK, a, b, y0, y1 + 0.2, -0.06);
  const n = Math.max(1, Math.round((b - a) / 5.6)), l = (b - a) / n, step = rich ? 0.16 : 0.21, wide = step * 0.55;
  for (let j = 0; j < n; j++) {
    const s = a + j * l + 0.06, k = Math.floor((l - 0.12) / step), o = (l - 0.12 - k * step + step - wide) / 2;
    for (let i = 0; i < k; i++) { const t = s + o + i * step; if (rich) w.box(LATH, t, t + wide, y0, y1, -0.05, 0.03); else w.quad(LATH, t, t + wide, y0, y1, 0.03); }
    w.quad(SHADE, s - 0.06, s, y0, y1, 0.035);
  }
}

/** A closed wall of laths on two floors, `holes` [from, to, height] in the lower one. */
function side(f, e, foot, seed, rich, holes = [], from = 0, to = e.len) {
  const w = onWall(f, e, 0, seed);
  let t = from;
  for (const [a, b, high] of [...holes, [to, to, 0]]) {
    if (a > t) { w.box(FOOT, t, a, foot, 0.22, -0.2, 0.04); laths(w, t, a, 0.22, S - 0.12, rich); }
    if (b > a) w.box(PINE, a, b, high, S - 0.12, -0.25, 0.05);
    t = b;
  }
  w.box(PINE, from, to, S - 0.12, S + 0.12, -0.1, 0.05); laths(w, from, to, S + 0.12, LOW - 0.75, rich); w.quad(PINE, from, to, LOW - 0.75, LOW, 0.03);
  return w;
}

/** The wall by the path, with the shops, the stairs' door and an entrance beside it. */
function path(p, f, foot, rich) {
  const e = WALLS[0], shops = SHOPS.map(({ from, n }) => [from, from + n * PANE, 2.6]), w = side(f, e, foot, 5601, rich, [[16.2, 18.4, 2.35], ...shops]);
  w.quad(DARK, 16.2, 18.4, foot, 2.35, -0.6); w.ledge(FOOT, 16.2, 18.4, 0.03, -0.6, 0);
  for (const [t, d] of [[16.2, 1], [18.4, -1]]) f.quad(PINE, w.P(t, 0.22, -0.6), w.P(t, 0.22, 0.03), w.P(t, 2.35, 0.03), w.P(t, 2.35, -0.6), w.A.map((v) => v * d));
  w.ledge(PINE, 16.2, 18.4, 2.35, -0.6, 0, DOWN);
  for (const [a, b] of shops) {
    w.pane(a, b, 0.12, 2.6, { n: SHOPS[0].n, frame: FRAME, shop: true, depth: 0.12, reveal: PINE }); w.quad(FOOT, a, b, foot, 0.12, -0.1);
    w.quad(PINE, a - 0.9, a, 0.22, S - 0.12, 0.045); w.quad(PINE, b, b + 0.9, 0.22, S - 0.12, 0.045); // boards beside the panes
    f.quad(AWNING, w.P(a - 0.2, 2.86, 0.06), w.P(b + 0.2, 2.86, 0.06), w.P(b + 0.2, 2.66, 1.3), w.P(a - 0.2, 2.66, 1.3), UP); f.quad(AWNING, w.P(a - 0.2, 2.85, 0.06), w.P(b + 0.2, 2.85, 0.06), w.P(b + 0.2, 2.65, 1.3), w.P(a - 0.2, 2.65, 1.3), DOWN);
    w.quad(AWNING, a - 0.2, b + 0.2, 2.5, 2.66, 1.3);
  }
}

/** The roof that stands out over the walls: its edge, underside and beams. */
function roof(p, f) {
  const ring = PLACE.ring;
  f.walls(ring, LOW, TOP - 0.05, PINE); f.walls(rect(OX - 0.03, 0.03, -0.03, OZ + 0.03), TOP - 0.05, TOP + 0.08, RIM);
  for (const [x0, x1, z0, z1] of [[OX, 0, 0, IN.z0], [OX, 0, IN.z1, OZ], [IN.x1, 0, IN.z0, IN.z1], [OX, IN.x0, IN.z0, IN.z1]]) f.quad(SOFFIT, [x0, LOW, z0], [x1, LOW, z0], [x1, LOW, z1], [x0, LOW, z1], DOWN);
  const beam = (a, n) => { // from the wall outwards, its end cut off square
    const [x, z] = a, t = [n[1], n[0]], q = (o, d, y) => [x + t[0] * o + n[0] * d, y, z + t[1] * o + n[1] * d], y = LOW - 0.6, o = 0.17, d = 2.3;
    for (const s of [-o, o]) f.quad(BEAM, q(s, 0, y), q(s, d, y), q(s, d, LOW), q(s, 0, LOW), [t[0] * s, 0, t[1] * s]);
    f.quad(BEAM, q(-o, 0, y), q(o, 0, y), q(o, d, y), q(-o, d, y), DOWN); f.quad(BEAM, q(-o, d, y), q(o, d, y), q(o, d, LOW), q(-o, d, LOW), [n[0], 0, n[1]]);
  };
  for (let k = 0; k <= 14; k++) { const x = -81 + (k * 78.3) / 14; beam([x, IN.z0], [0, -1]); beam([x, IN.z1], [0, 1]); }
  for (let k = 1; k < 15; k++) beam([IN.x1, IN.z0 + (k * (IN.z1 - IN.z0)) / 15], [1, 0]);
}

/** What lies on the roof: the track, the bays with their cars, stair houses, lamps and the ramp down. */
function above(p, f) {
  const y = TOP + 0.02, fine = f.fine, slab = (hex, x0, x1, z0, z1, h = y) => f.quad(hex, [x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1], UP), { x0, x1, z0, z1 } = HOLE;
  const T = 3.2, W = 5; // how broad the track is, and along the pitch
  for (const q of [[OX, 0, 0, T], [OX, 0, OZ - T, OZ], [-T, 0, T, OZ - T], [OX, OX + W, T, OZ - T]]) slab(TRACK, ...q);
  for (const q of [[OX + W, -T, T, z0], [OX + W, x0, z0, z1], [x1, -T, z0, z1], [OX + W, -T, z1, OZ - T]]) slab(DECK, ...q);
  // The ramp
  f.quad(DECK, [x0, TOP, z0], [x1, S, z0], [x1, S, z1], [x0, TOP, z1], UP); f.quad(CONCRETE, [x1, S, z0], [x1, S, z1], [x1, TOP, z1], [x1, TOP, z0], [-1, 0, 0]);
  for (const [z, n] of [[z0, 1], [z1, -1]]) f.tri(CONCRETE, [x0, TOP, z], [x1, S, z], [x1, TOP, z], [0, 0, n]);
  for (const z of [z0 - 0.1, z1 + 0.1]) { p.box(x1 - x0, 0.95, 0.2, CONCRETE, (x0 + x1) / 2, TOP + 0.475, z); }
  rail(p, x1 + 0.1, z0 - 0.2, z1 + 0.2, TOP, CONCRETE);
  // Bays
  row(f, TOP + 0.02, -21.5, 14.4, 74, [15.6, 23.1, 30.6]); row(f, TOP + 0.02, -16.5, 14.4, 74, [33.1]);
  row(f, TOP + 0.02, -32.9, 14.4, 74, [43.1]);
  for (const x of [-37.9, -49.3, -54.3, -65.7, -70.7]) row(f, TOP + 0.02, x, 14.4, 74, []);
  row(f, TOP + 0.02, -5.8, 11, 74, []); row(f, TOP + 0.02, -76.2, 11, 79, []);
  for (const [a, b] of [[-69.5, -47], [-39, -10]]) for (let x = a; x < b; x += 2.5) fine.quad(WHITE, [x - 0.05, y + 0.015, T + 0.1], [x + 0.05, y + 0.015, T + 0.1], [x + 0.05, y + 0.015, 8.2], [x - 0.05, y + 0.015, 8.2], UP);
  for (const x of [-19, -35.4, -51.8, -68.2]) for (const z of [19.3, 35.3, 51.3, 67.3]) lamp(p, x, TOP, z);
  for (const [x, z] of HUTS) {
    const ring = rect(x - 2.5, x + 2.5, z - 2.75, z + 2.75), high = TOP + 2.9;
    f.walls(ring, TOP, high, PINE); slab(TURF, x - 2.5, x + 2.5, z - 2.75, z + 2.75, high); f.band(ring, high - 0.2, high + 0.1, 0.1, RIM);
    const w = onWall(f, edges(ring)[z < 40 ? 2 : 0], 0, 1); // the door on the side of the cars
    w.quad(DOOR, 1, 2, TOP + 0.04, TOP + 2.1, 0.02); w.quad(FRAME, 2.6, 4.2, TOP + 0.3, TOP + 2.1, 0.02);
  }
  // The rails: posts and a bar for the glass along the edge, and a low steel rail between the track and the cars
  const rails = (ring, high, step, bars) => edges(ring).forEach((e) => {
    const w = onWall(f, e, 0, 1), n = Math.round(e.len / step);
    for (let i = 0; i < n; i++) { const t = (i * e.len) / n; fine.quad(STEEL, w.P(t, TOP, 0), w.P(t + 0.05, TOP, 0), w.P(t + 0.05, TOP + high, 0), w.P(t, TOP + high, 0), w.N); fine.quad(STEEL, w.P(t, TOP, 0), w.P(t + 0.05, TOP, 0), w.P(t + 0.05, TOP + high, 0), w.P(t, TOP + high, 0), w.N.map((v) => -v)); }
    for (const h of bars) rod(fine, w.P(0, TOP + h, 0), w.P(e.len, TOP + h, 0), 0.022, STEEL);
  });
  rails(rect(OX + 0.08, -0.08, 0.08, OZ - 0.08), 1.2, 1.6, [1.21]);
  rails(rect(OX + W, -T, T, OZ - T), 1, 2.4, [0.5, 1]);
}

/** Towards the pitch: nine rows of seats, an open gallery over them, and the red ramp up to the track in front. */
function stand(p, f, foot, rich) {
  const x1 = IN.x0, z0 = IN.z0 + 0.15, z1 = 86.5, N = 9, HIGH = 2.85, deep = 4.1 / N, X = -87.9;
  for (let i = 0; i < N; i++) {
    const x = X + i * deep, y = 0.45 + ((HIGH - 0.45) * i) / (N - 1), y0 = i ? 0.45 + ((HIGH - 0.45) * (i - 1)) / (N - 1) : foot;
    f.quad(i ? SHADE : FOOT, [x + 0.1, y0, z0], [x + 0.1, y0, z1], [x + 0.1, y, z1], [x + 0.1, y, z0], [-1, 0, 0]);
    f.quad(LATH, [x, y, z0], [x, y, z1], [x + deep + 0.1, y, z1], [x + deep + 0.1, y, z0], UP);
    f.quad(LATH, [x, y - 0.14, z0], [x, y - 0.14, z1], [x, y, z1], [x, y, z0], [-1, 0, 0]);
  }
  for (const [z, n] of [[IN.z0 + 0.08, 1], [IN.z1 - 0.08, -1]]) f.quad(SHADE, [-88, foot, z], [x1, foot, z], [x1, LOW, z], [-88, LOW, z], [0, 0, n]); // the end screens from the seats
  f.quad(CONCRETE, [OX, S, IN.z0], [x1, S, IN.z0], [x1, S, IN.z1], [OX, S, IN.z1], UP); f.quad(FOOT, [OX, HIGH, z0], [OX, HIGH, z1], [OX, S, z1], [OX, S, z0], [-1, 0, 0]);
  const e = { a: [x1, IN.z1], b: [x1, IN.z0], n: [-1, 0], len: IN.z1 - IN.z0 }, w = onWall(f, e, 0, 5604);
  laths(w, 0, e.len, S, LOW - 0.4, rich); w.quad(PINE, 0, e.len, LOW - 0.4, LOW, 0.03);
  for (let z = 8; z < IN.z1; z += 7.9) p.box(0.4, LOW - S, 0.4, CONCRETE, -83.2, (LOW + S) / 2, z);
  for (const h of [0.55, 1.05]) rod(f.fine, [OX, S + h, IN.z0], [OX, S + h, IN.z1], 0.025, STEEL);
  for (let z = IN.z0; z <= IN.z1; z += 2.4) rod(f.fine, [OX, S, z], [OX, S + 1.05, z], 0.025, STEEL);
  // The ramp: five metres up, then a level piece, eleven times
  const { x0, x1: xr, z0: a, z1: b } = RAMP, n = 11, l = (b - a) / n, g = p.ground(x0, a) + 0.02, rise = (TOP - g) / n;
  for (let i = 0; i < n; i++) for (const [u, v, y, yy] of [[a + i * l, a + i * l + 5, g + i * rise, g + (i + 1) * rise], [a + i * l + 5, a + (i + 1) * l, g + (i + 1) * rise, g + (i + 1) * rise]]) {
    const T = 0.3;
    f.quad(yy > y ? TRACK : CONCRETE, [x0, y, u], [xr, y, u], [xr, yy, v], [x0, yy, v], UP); f.quad(CEIL, [x0, y - T, u], [xr, y - T, u], [xr, yy - T, v], [x0, yy - T, v], DOWN);
    for (const [x, s] of [[x0, -1], [xr, 1]]) {
      f.quad(CONCRETE, [x, y - T, u], [x, yy - T, v], [x, yy + 0.06, v], [x, y + 0.06, u], [s, 0, 0]);
      rod(f.fine, [x, y + 1, u], [x, yy + 1, v], 0.025, STEEL); rod(f.fine, [x, y, u], [x, y + 1, u], 0.025, STEEL);
    }
    if (yy === y && y > 0.8) p.box(xr - x0 - 0.5, y - T - foot, 0.25, CONCRETE, (x0 + xr) / 2, (y - T + foot) / 2, (u + v) / 2);
  }
  p.box(OX - x0, 0.35, OZ - b, CONCRETE, (OX + x0) / 2, TOP - 0.175, (OZ + b) / 2); f.quad(TRACK, [x0, TOP + 0.01, b], [OX, TOP + 0.01, b], [OX, TOP + 0.01, OZ], [x0, TOP + 0.01, OZ], UP);
  for (const [x, z] of FEET) p.box(0.35, TOP - 0.35 - foot, 0.35, CONCRETE, x, (TOP - 0.35 + foot) / 2, z);
  for (const [q, r] of [[[x0, OZ], [OX, OZ]], [[x0, b], [x0, OZ]]]) for (const h of [0.5, 1]) rod(f.fine, [q[0], TOP + h, q[1]], [r[0], TOP + h, r[1]], 0.025, STEEL);
}

/** The ground floor, open from the street: its ceiling, posts, lamps and the walls round it from inside. */
function below(p, f, foot) {
  const c = S - SLAB, wall = (x0, z0, x1, z1, n, hex = INSIDE) => f.quad(hex, [x0, foot, z0], [x1, foot, z1], [x1, c, z1], [x0, c, z0], n), { x0, x1, z1 } = IN, i = 0.25;
  f.quad(CEIL, [x0, c, FRONT], [x1 - i, c, FRONT], [x1 - i, c, z1], [x0, c, z1], DOWN);
  for (let z = 12.5; z < z1; z += 3) { // the ribs of the slabs; ceiling and ribs are bluish because the light from below is brown
    f.quad(RIB, [x0, c - 0.28, z - 0.12], [x1, c - 0.28, z - 0.12], [x1, c - 0.28, z + 0.12], [x0, c - 0.28, z + 0.12], DOWN);
    for (const o of [-0.12, 0.12]) f.quad(WEB, [x0, c - 0.28, z + o], [x1, c - 0.28, z + o], [x1, c, z + o], [x0, c, z + o], [0, 0, Math.sign(o)]);
  }
  wall(x0, FRONT, x1, FRONT, [0, 0, 1], CONCRETE); wall(x0, FRONT, x0, z1, [1, 0, 0]); wall(x0, z1 - i, x1, z1 - i, [0, 0, -1]); wall(x1 - i, FRONT, x1 - i, GATE[0], [-1, 0, 0]);
  for (const z of GATE) f.quad(CONCRETE, [x1 - i, 0.22, z], [x1, 0.22, z], [x1, c, z], [x1 - i, c, z], [0, 0, z === GATE[0] ? 1 : -1]);
  for (const ring of SHAFTS) f.walls(ring, foot, c, CONCRETE);
  p.box(x1 - 3 - x0, 0.6, STOP - i, FOOT, (x0 + x1 - 3) / 2, -0.12, z1 - (STOP + i) / 2); // the raised strip the cars stop at
  for (const [x, z] of POSTS) p.box(0.4, c - foot, 0.4, CONCRETE, x, (c + foot) / 2, z);
  lamps(f, c, [-12, -28.5, -43, -58.5, -73.5], 14, 86);
}

const slab = (e, a, b, deep = 0.3) => [at(e, a), at(e, b), at(e, b, -deep), at(e, a, -deep)];
const [NW, NE, SE] = WALLS;

export default [{
  name: 'Parking house, Heden', at: [790, 530], gone: [[758.5, 563.5]], ...PLACE, fine: true, open: true, unplanted: true,
  solids: [rect(-88, IN.x1, IN.z0, FRONT), rect(-88, IN.x0, FRONT, IN.z1), rect(RAMP.x0, -87.9, RAMP.z0 + 3, RAMP.z1), ...FEET.map(([x, z]) => rect(x - 0.2, x + 0.2, z - 0.2, z + 0.2)), slab(NE, 0, GATE[0] - IN.z0), slab(NE, GATE[1] - IN.z0, NE.len), slab(SE, 0, 3), slab(SE, 3, SE.len, STOP), ...SHAFTS,
    ...POSTS.map(([x, z]) => rect(x - 0.2, x + 0.2, z - 0.2, z + 0.2))],
  roofs: [{ ring: rect(-83.8, IN.x1, IN.z0, IN.z1), under: S - SLAB - 0.28, top: TOP + 1.2, bays: true }, { ring: rect(IN.x1, 0, IN.z0, IN.z1), under: LOW - 0.6, top: TOP + 1.2 }, { ring: rect(OX, 0, 0, IN.z0), under: LOW - 0.6, top: TOP + 1.2 }, { ring: rect(OX, 0, IN.z1, OZ), under: LOW - 0.6, top: TOP + 1.2 }],
  shops: SHOPS.map(({ from, n }) => counter(NW, Array.from({ length: n - 1 }, (_, i) => from + (i + 0.5) * PANE), from + (n - 0.5) * PANE, 2.6, LOW, true)),
  build(p, f, drop, ground, quality) {
    const rich = quality === 'cinematic', foot = Math.min(0, ...WALLS.map((e) => p.ground(...e.a))) - 0.6;
    path(p, f, foot, rich);
    side(f, NE, foot, 5602, rich, [[GATE[0] - IN.z0, GATE[1] - IN.z0, 2.6]]); side(f, SE, foot, 5603, rich);
    roof(p, f); above(p, f); stand(p, f, foot, rich); below(p, f, foot);
  },
}];
