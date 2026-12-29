// Lyktan, "the lantern": the kiosk of 1956 on its bridge between two rocks, the way in to Gregorianska gatan from the tram. Yellow and blue panels under large windows, a slab of concrete below, the path under it.
// How it looks: two photos in the city museum's book on eastern Göteborg (looked at only). Its outline: OpenStreetMap; the path and the rocks: the city's survey and its aerial photo of 2025.
// Guesses: both ends of the house, the colour of the doors, how far the rock is bare. docs/reference/kvibergshusen.md
import { paint } from '../core/landmark-kit.js';
import { pointInRing } from '../core/geo.js';
import { rect } from '../features/landmarks/facade.js';
import { noise } from './klippan-rock.js';

const YELLOW = paint('#bb9b4a', 'smooth'), BLUE = paint('#4a7c9a', 'smooth'), FRAME = paint('#dcdad2', 'smooth'), EDGE = paint('#2f3131', 'smooth'), ROOF = paint('#4b4f52', 'roofing'), CONCRETE = paint('#c9c4b8', 0), UNDER = paint('#aaa498', 0), RUST = paint('#7b5540', 0);
const GLASS = paint('#53646c', 'pane'), DOOR = paint('#8d8a80', 0), RAIL = paint('#a9adad', 'smooth'), LAMP = paint('#cfd0c4', 'smooth'), STEP = paint('#8f8b82', 0);
const AT = [3515.35, -4551.3], TURN = -22.8, A = (TURN * Math.PI) / 180, C = Math.cos(A), S = Math.sin(A);
const HALF = 3.2, LONG = 6.2; // it runs from north (-z) to south, a little to the west; +x is the side to the tram
const world = (u, v) => [AT[0] + u * C + v * S, AT[1] - u * S + v * C], local = ([x, z]) => [(x - AT[0]) * C - (z - AT[1]) * S, (x - AT[0]) * S + (z - AT[1]) * C];
/** Metres over the path in the middle: floor, top of the walls, underside of the slab at its edge and in the middle. */
const FLOOR = 3, TOP = 5.45, LIP = 2.72, BELLY = 2.4;

/** The two rocks that it lies on, which the ground of the game does not have: outline [x, z], `up` metres over the path under the house, and at which sides the rock is steep: `sheer` of them from the first corner on. */
const BANKS = [
  { up: 1.9, sheer: 5, ring: [[3507, -4557.5], [3510.5, -4555.6], [3513.5, -4553.8], [3517, -4552.4], [3520, -4551.5], [3525, -4551.8], [3529, -4556], [3528.5, -4560], [3525, -4566], [3520, -4570], [3513, -4569], [3508, -4564]] },
  { up: 2.1, sheer: 5, ring: [[3505.5, -4549.2], [3508, -4550.8], [3510.5, -4550], [3513.5, -4548.5], [3517, -4547.2], [3518.4, -4546.2], [3520, -4541], [3519.5, -4533], [3514, -4529.5], [3507, -4531], [3504.5, -4538]] },
];
const ease = (t) => t * t * (3 - 2 * t);
const away = (x, z, [ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - dx * t, z - az - dz * t); };

/** What the rocks add to the ground at x, z of the game, and how bare it is there: [height, bare]. `ground(x, z)`: the height of the ground without them. */
export function bankAt(x, z, ground) {
  const g = ground(x, z);
  for (const { ring, up, sheer } of BANKS) {
    if (!pointInRing(x, z, ring.flat())) continue;
    let t = 1, cliff = 0;
    ring.forEach((a, i) => { const d = away(x, z, a, ring[(i + 1) % ring.length]) / (i < sheer ? 1.1 : 4.5); if (d < t) t = d; if (i < sheer) cliff = Math.max(cliff, Math.min(1, 1.5 - d)); });
    const s = ease(t), rough = 0.12 * noise(x * 0.5, z * 0.5) + cliff * (0.2 * noise(x * 0.9, z * 0.9) + 0.1 * noise(x * 2.3 + 5, z * 2.3));
    return [g - 0.12 + (ground(...AT) + up - g + 0.12) * s + rough * Math.min(1, 4 * t * (1.25 - t)), Math.max(0, Math.min(1, cliff + noise(x * 0.7 + 3, z * 0.7) * 0.5)) * 0.08];
  }
  return [g, 0];
}

/** The rocks as triangles in the game's own coordinates: { position, normal, bare, index }. */
export function bankMesh(ground) {
  const position = [], normal = [], bare = [], index = [], STEP_M = 0.4, high = (x, z) => bankAt(x, z, ground)[0];
  for (const { ring } of BANKS) {
    const xs = ring.map(([x]) => x), zs = ring.map(([, z]) => z), x0 = Math.min(...xs) - STEP_M, z0 = Math.min(...zs) - STEP_M;
    const nx = Math.ceil((Math.max(...xs) - x0) / STEP_M) + 2, nz = Math.ceil((Math.max(...zs) - z0) / STEP_M) + 2, first = position.length / 3, on = [];
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const x = x0 + i * STEP_M, z = z0 + j * STEP_M, inside = pointInRing(x, z, ring.flat()), [y, rock] = bankAt(x, z, ground), k = 0.2;
      const dx = (high(x + k, z) - high(x - k, z)) / (2 * k), dz = (high(x, z + k) - high(x, z - k)) / (2 * k), l = Math.hypot(dx, 1, dz);
      position.push(x, inside ? y : y - 0.3, z); normal.push(-dx / l, 1 / l, -dz / l); bare.push(Math.max(rock, Math.min(0.08, 0.2 * (l - 1.38)))); // turf does not hold on what is steeper than 43 degrees
      on.push(inside);
    }
    for (let j = 1; j < nz; j++) for (let i = 1; i < nx; i++) {
      const d = j * nx + i, [a, b, c] = [d - nx - 1, d - nx, d - 1];
      if (on[a] || on[b] || on[c] || on[d]) index.push(a + first, c + first, d + first, a + first, d + first, b + first);
    }
  }
  return { position, normal, bare, index };
}

/** Bushes on the rocks, x, z, how high: dense on either side of the path in the west, thinner in the east. */
export const BUSHES = [[3508.6, -4556.6, 1.6], [3510.2, -4557.4, 1.9], [3511.6, -4555.9, 1.4], [3508.9, -4559, 1.7], [3507.2, -4547.6, 1.7], [3508.9, -4547.8, 1.8], [3506.8, -4545.6, 1.6], [3508.2, -4544.4, 1.9], [3519.4, -4547.1, 0.9], [3517.9, -4545.2, 1.1], [3521.5, -4553.6, 1], [3523.6, -4554.4, 1.2], [3525.6, -4558, 1.4]];

/** How far a rider comes: the rocks without their lowest half metre. */
const solids = BANKS.map(({ ring }) => { const [mx, mz] = [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length); return ring.map(([x, z]) => { const d = Math.hypot(x - mx, z - mz); return local([mx + (x - mx) * (1 - 0.5 / d), mz + (z - mz) * (1 - 0.5 / d)]); }); });

/** One rides under it: its outline, and the heights of its two sides over the ground in the middle. */
const roof = { ring: rect(-HALF - 0.12, HALF + 0.12, -LONG - 0.1, LONG + 0.1), under: BELLY + 0.1, top: TOP + 0.29 }; // the 0.1: at the western edge, where the path is highest, the camera takes a roof under 2 m for none

export default { name: 'lyktan', house: AT, at: AT, turn: TURN, solids, high: 5.5, roof, build };

function build(p, f, ground) {
  const Y = ground(0, 0), top = (u, v) => bankAt(...world(u, v), (x, z) => ground(...local([x, z])))[0];
  const y = (h) => Y + h, flat = (hex, side, v0, v1, h0, h1, out) => { const u = side * (HALF + out); f.quad(hex, [u, y(h0), v0], [u, y(h0), v1], [u, y(h1), v1], [u, y(h1), v0], [side, 0, 0]); };

  // The slab: a thin edge, below it the concrete runs in to a lower field in the middle, and stands on short blocks on the rock
  f.walls(rect(-HALF - 0.12, HALF + 0.12, -LONG - 0.1, LONG + 0.1), y(LIP), y(FLOOR), CONCRETE);
  const out = [[-HALF - 0.12, -LONG - 0.1], [HALF + 0.12, -LONG - 0.1], [HALF + 0.12, LONG + 0.1], [-HALF - 0.12, LONG + 0.1]], within = [[-1.9, -4.6], [1.9, -4.6], [1.9, 4.6], [-1.9, 4.6]];
  out.forEach((a, i) => { const k = (i + 1) % 4; f.quad(UNDER, [a[0], y(LIP), a[1]], [out[k][0], y(LIP), out[k][1]], [within[k][0], y(BELLY), within[k][1]], [within[i][0], y(BELLY), within[i][1]], [0, -1, 0]); });
  f.quad(UNDER, ...within.map(([u, v]) => [u, y(BELLY), v]), [0, -1, 0]);
  for (const v of [-4.4, 4.5]) for (const u of [-1.6, 1.6]) p.block(u - 0.4, u + 0.4, top(u, v) - 0.6, y(LIP), v - 0.3, v + 0.3, CONCRETE);

  // The house: a dark line at the floor, walls between white posts, the edge of the roof
  f.walls(rect(-HALF, HALF, -LONG, LONG), y(FLOOR), y(FLOOR + 0.14), EDGE);
  f.walls(rect(-HALF, HALF, -LONG, LONG), y(FLOOR + 0.14), y(TOP), YELLOW);
  p.block(-HALF - 0.14, HALF + 0.14, y(TOP), y(TOP + 0.26), -LONG - 0.14, LONG + 0.14, EDGE);
  p.block(-HALF - 0.05, HALF + 0.05, y(TOP + 0.26), y(TOP + 0.29), -LONG - 0.05, LONG + 0.05, ROOF);
  p.cyl(0.09, 0.09, 0.6, 8, RAIL, -1, y(TOP + 0.55), 3.4);
  const SILL = FLOOR + 0.95, HEAD = TOP - 0.06;
  const post = (side, v) => p.block(side * HALF - 0.05, side * HALF + 0.05, y(FLOOR + 0.1), y(TOP), v - 0.045, v + 0.045, FRAME);
  /** A row of bays from v0 to v1 with a window over a panel each; `blue`: the one whose panel is. */
  const windows = (side, v0, v1, n, blue) => {
    const w = (v1 - v0) / n;
    for (let i = 0; i < n; i++) { const a = v0 + i * w; flat(GLASS, side, a, a + w, SILL, HEAD, 0.012); if (i === blue) flat(BLUE, side, a, a + w, FLOOR + 0.18, SILL, 0.012); post(side, a); }
    post(side, v1);
    for (const h of [SILL, FLOOR + 0.2, HEAD]) flat(FRAME, side, v0, v1, h - 0.045, h + 0.045, 0.03);
  };
  const panels = (side, v0, v1, n) => { for (let i = 0; i <= n; i++) post(side, v0 + ((v1 - v0) * i) / n); };
  // To the west, from the north: a bay, the door in its recess, five bays, three closed ones
  windows(-1, -LONG, -4.75, 1); windows(-1, -4, 1.97, 5, 2); panels(-1, 1.97, LONG, 3);
  flat(EDGE, -1, -4.72, -4.03, FLOOR + 0.14, TOP, 0.012); flat(DOOR, -1, -4.6, -4.15, FLOOR + 0.16, FLOOR + 2.15, 0.02);
  // To the east, from the north: five bays, four closed ones, in the second of them the door to the stair
  windows(1, -LONG, 0.45, 5); panels(1, 0.45, 1.57, 1); panels(1, 2.94, LONG, 3);
  flat(FRAME, 1, 1.78, 2.72, FLOOR + 0.14, FLOOR + 2.2, 0.015); flat(DOOR, 1, 1.85, 2.65, FLOOR + 0.16, FLOOR + 2.12, 0.03);
  for (const s of [-1, 1]) for (const u of [-HALF, -1.05, 1.05, HALF]) p.block(u - 0.045, u + 0.045, y(FLOOR + 0.1), y(TOP), s * LONG - 0.05, s * LONG + 0.05, FRAME);

  // The stair along the wall: a landing, rusty treads down to the rock in the south, a closed white side
  const [u0, u1] = [HALF + 0.12, HALF + 1.15], land = FLOOR - 0.02;
  p.block(u0, u1, y(land - 0.1), y(land), 1.55, 2.95, RUST);
  const foot = top((u0 + u1) / 2, 5.2) - Y, steps = Math.max(3, Math.min(14, Math.round((land - foot) / 0.18))), rise = (land - foot) / steps, tread = 0.3;
  for (let i = 1; i < steps; i++) p.block(u0, u1, y(land - i * rise - 0.06), y(land - i * rise), 2.95 + (i - 1) * tread, 2.95 + i * tread + 0.03, RUST);
  const end = 2.95 + (steps - 1) * tread, low = land - (steps - 1) * rise;
  for (const [u, s] of [[u1, 1], [u1 - 0.05, -1]]) {
    f.quad(FRAME, [u, y(land - 0.05), 1.55], [u, y(land - 0.05), 2.95], [u, y(land + 0.95), 2.95], [u, y(land + 0.95), 1.55], [s, 0, 0]);
    f.quad(FRAME, [u, y(land - 0.05), 2.95], [u, y(low - 0.05), end], [u, y(low + 0.9), end], [u, y(land + 0.95), 2.95], [s, 0, 0]);
  }
  p.block(u0, u1, y(land - 0.05), y(land + 0.95), 1.5, 1.55, FRAME);
  for (const [a, b] of [[[y(land + 0.97), 1.5], [y(land + 0.97), 2.95]], [[y(land + 0.97), 2.95], [y(low + 0.92), end]]]) p.limb([u1 - 0.025, ...a], [u1 - 0.025, ...b], 0.03, 0.03, RUST, 5);

  // The stone steps up the southern rock from the paved corner in the east, with a rail on either side
  const from = local([3520.6, -4544.4]), to = local([3515.9, -4542.6]), run = Math.hypot(to[0] - from[0], to[1] - from[1]), [dx, dz] = [(to[0] - from[0]) / run, (to[1] - from[1]) / run];
  const bottom = ground(...from), up = top(...to) + 0.04 - bottom, n = Math.round(up / 0.16), turn = Math.atan2(dx, dz);
  for (let i = 0; i < n; i++) { const d = ((i + 0.5) * run) / n, h = bottom + ((i + 1) * up) / n; f.block(from[0] + dx * (d - run / n / 2), from[1] + dz * (d - run / n / 2), dx, dz, 1.7, h - 0.7, h, run / n + 0.04, STEP); }
  for (const s of [-0.8, 0.8]) {
    const spot = (d, h) => [from[0] + dx * d + Math.cos(turn) * s, bottom + (up * d) / run + h, from[1] + dz * d - Math.sin(turn) * s];
    p.limb(spot(0.1, 1), spot(run, 1), 0.025, 0.025, RAIL, 5);
    for (const d of [0.1, run / 2, run]) p.limb(spot(d, -0.2), spot(d, 1), 0.022, 0.022, RAIL, 5);
  }

  // Two lamps with a disc for a shade by the path
  for (const [x, z] of [[3507.6, -4551.9], [3521.6, -4547.2]]) {
    const [u, v] = local([x, z]), g = top(u, v);
    p.cyl(0.05, 0.075, 4, 8, RAIL, u, g + 1.9, v); p.cyl(0.13, 0.09, 0.42, 8, RAIL, u, g + 4, v); p.lathe([[0.02, 4.42], [0.5, 4.32], [0.52, 4.27], [0.1, 4.24]], 16, LAMP, u, g, v);
  }
}
