// The museum's side of Götaplatsen: Göteborgs konstmuseum with its seven arches on the upper terrace, the broad steps, the wall with
// the lower entrance between two stairs, the sunk court, and Göteborgs konsthall. Plan and heights are measured from the city's own
// base map and laser heights (CC0) and from the museum's and the hall's published drawings; colours and details are read off photos.
// Frame: +x runs west, +z down the axis to Poseidon and Avenyn, y = 0 is the paving of the upper terrace.
import { C, KIND, paint } from '../../core/landmark-kit.js';
import { ringBounds } from '../../core/geo.js';
import { buildSquareDetails } from './square-details.js';
import { TERRACE_GARDEN } from '../../yards/gotaplatsen-garden.js';

export const GOTA = { x: 805.49, z: 1173.34, rot: Math.atan2(-0.6114, -0.7913), street: -7.4 }; // street: behind Poseidon
const COS = Math.cos(GOTA.rot), SIN = Math.sin(GOTA.rot);
export const gotaWorld = (lx, lz) => [GOTA.x + lx * COS + lz * SIN, GOTA.z - lx * SIN + lz * COS];
export const gotaLocal = (wx, wz) => [(wx - GOTA.x) * COS - (wz - GOTA.z) * SIN, (wx - GOTA.x) * SIN + (wz - GOTA.z) * COS];

const PAVING = paint('#86847e', 'paving'), DARK = paint('#6f6c65', KIND.granite + 64), WALL = paint('#77736a', 'granite'), KERB = paint('#8d887d', 'step'), GNEISS = paint('#625f59', KIND.granite + 64);
const GRAVEL = paint('#877f76', 'ochre'); // of the garden beside the stairs
const PANE = paint('#33424e', 'paneLit'), PORT = paint('#24282c', 'pane');
const LED = paint('#e9e4d8', KIND.rim + 32); // thin lines of light under the coping of the low walls
const BRICK = '#bfab7e', ATTIC = paint('#beaa7d', KIND.brick + 192), DIM = paint(BRICK, KIND.brick + 224), LOGGIA = paint('#bfab7f', KIND.brick + 96); // at night: the attic washed with light, the wall dark, the loggia in yellow light
const HALL = paint('#c2ad7d', 'brick'), PLASTER = paint('#d5c5a0', 'ochre'), ZINC = '#4b5256', SLATS = paint('#4e4139', 'wood');
const IRON = '#27332e', BLUE = '#35649a', GARLAND = paint('#3a3a34', KIND.granite + 64), PATINA = paint('#5f8576', 'bronzeDark'), BARS = '#35524a', RAIL = '#7a5f50', LETTER = '#3a4440', LION = paint('#33423b', KIND.bronze + 64);

const FOOT = -9;
const STEPS = { z0: -12.75, z1: -20.5, x0: -29.3, x1: 30.1, dx: 6.3, top: 4.06, n: 26 }; // up to the arches, hipped at both ends
const ARCH = { axis: 0.55, bay: 7.19, w: 3.8, top: 17, front: -19.6, back: -26 };
const MUSEUM = { x0: -39.4, x1: 40.3, z0: -39.5, eave: 23.3, top: 26.5 };
const STAIR = { x: 10, y: -4.85, slope: 0.2803, z1: 5.1, wall: 5.75, half: 0.62, west: 24.3, landing: -0.79, east: -27.3 }; // along the wall, rising outwards
const COURT = { x: 13.4, y: -5.75, z0: 14, z1: 14.8, z2: 28.6, z3: 30.8, y3: -6.86, end: 39.5, yEnd: -7.17, side: [14.2, 15.3], bay: [16, 27.5] };
const CURVE = [[13.3, 32.2], [15, 32.6], [16.5, 33.4], [17.8, 34.6], [18.8, 35.9], [19.3, 37.3], [19.6, 39.5]]; // the low walls that open towards the square
const ROMDAHL = { x0: 37, x1: 42.4, z0: -10.3, z1: -7.7 }; // the steps in from the park on the west side
const EAST = { x0: -51, x1: -52.5, z0: 6.6, z1: 12.6 }; // steps up from the street in the east, where the map's path comes in
const line = (q, q0, y0, q1, y1) => y0 + (y1 - y0) * Math.min(1, Math.max(0, (q - q0) / (q1 - q0)));
const retainAt = (z) => (z < -13 ? line(z, -19.6, 40.4, -13, 43) : line(z, -13, 43, -7.1, 41.4)); // x of the retaining wall in the west
const toWorld = (q) => [0, 2, 4, 6].flatMap((i) => gotaWorld(q[i], q[i + 1])); // the corners of a quad
const plaza = (z) => -5 - 0.0085 * z;
const curveAt = (z) => { for (let i = 1; i < CURVE.length; i++) if (z < CURVE[i][1]) return line(z, CURVE[i - 1][1], CURVE[i - 1][0], CURVE[i][1], CURVE[i][0]); return CURVE.at(-1)[0]; };

/** Where the stone lies below our smooth ground, the ground is taken out: convex quads for terrain-trenches.js. */
const HOLES = [
  [-50.6, -71.2, -38.5, -71.2, -38.5, -39.6, -50.6, -39.6], [-50.6, -39.6, -39.5, -39.6, -39.5, -19.6, -50.6, -19.6], [-50.6, -19.7, 30.8, -19.7, 30.8, 12, -50.6, 12], [-50.9, 12, 30.8, 12, 30.8, 33, -50.9, 33], [-43.1, 33, 30.8, 33, 30.8, 39.3, -43.1, 39.3],
  [30.8, -19.7, 40.4, -19.7, 43, -13, 30.8, -13], [30.8, -13, 43, -13, 41.4, -7.1, 30.8, -7.1], [30.8, -7.1, 33, -7.1, 33, -3.6, 30.8, -3.6], [-24, -26, 25, -26, 25, -19.7, -24, -19.7],
].map(toWorld);

/** Height of the stone at a point, steps taken as slopes; undefined beside it. The bike and the people go by this. `park`, `street` = heights at the far ends of the steps in from the park and from the street in the east. */
function stoneAt(x, z, park, street) {
  const ax = Math.abs(x);
  if (x < EAST.x0 && x > EAST.x1 && z > EAST.z0 && z < EAST.z1) return line(x, EAST.x1, street, EAST.x0, plaza(z));
  if (z < -71.3 || z > COURT.end || x < -51) return undefined;
  if (z <= 0) {
    if (x < -50.5) return undefined;
    if (x < (z < MUSEUM.z0 ? -38.4 : MUSEUM.x0)) return 0;
    if (z < ARCH.back || x > retainAt(z) || (z > -7 && x > 33) || (z > -3.7 && x > 29.4)) return undefined;
    if (x > STAIR.west && z > -1.7) return line(z, -1.7, 0, -0.2, STAIR.landing);
    if (x > ROMDAHL.x0 && z > ROMDAHL.z0 && z < ROMDAHL.z1) return line(x, ROMDAHL.x0, 0, ROMDAHL.x1, park);
    if (z < STEPS.z1 && x > -24 && x < 25) return STEPS.top; // behind the arches
    const s = STEPS, t = Math.min((s.z0 - z) / (s.z0 - s.z1), (x - s.x0) / s.dx, (s.x1 - x) / s.dx);
    return s.top * Math.min(1, Math.max(0, t));
  }
  if (z < 6.3) {
    if (x < STAIR.east) return x > -50.5 ? 0 : undefined;
    if (ax >= STAIR.x && x < 29.5) return Math.min(x > 0 ? STAIR.landing : 0, STAIR.y + (ax - STAIR.x) * STAIR.slope);
  }
  if (x > (z < 37 ? 29.6 : 42) || (z > 33 && x < -43.2)) return undefined;
  const { x: half, y, z0, z1, z2, z3, y3, end, yEnd, side, bay } = COURT;
  if (z > z0) {
    if (z < z2 && ax < half) return line(z, z0, plaza(z0), z1, y);
    if (z > bay[0] && z < bay[1] && ax < side[1]) return line(ax, side[0], y, side[1], plaza(z));
    if (z >= z2 && ax < curveAt(z)) return z < z3 ? line(z, z2, y, z3, y3) : line(z, z3, y3, end, yEnd);
  }
  return plaza(z);
}

export function buildGotaplatsen(THREE, p, { ctx, level, face, letters, lines, lights, poseidon }) {
  const V = (...a) => new THREE.Vector3(...a), M = () => new THREE.Matrix4(), fine = ctx.quality === 'cinematic';
  const terrain = ctx.terrain?.heightAt ?? (() => 0), ground = (lx, lz) => terrain(...gotaWorld(lx, lz)) - level;
  const park = ground(ROMDAHL.x1 + 1, (ROMDAHL.z0 + ROMDAHL.z1) / 2) + 0.04;
  const street = ground(EAST.x1 - 0.3, (EAST.z0 + EAST.z1) / 2);
  const fence = (ring, kind = 'landmark') => ctx.addCollider(Float64Array.from(ring.flatMap(([u, v]) => gotaWorld(u, v))), kind);
  const box = (x0, x1, z0, z1, kind) => fence([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], kind);

  // ---- tools
  /** Four corners [x, y, z] in order round the face, turned so that it faces the way of `n`. */
  const quad = (a, b, c, d, hex, n) => {
    const e = b.map((q, i) => q - a[i]), f = c.map((q, i) => q - a[i]), turn = (e[1] * f[2] - e[2] * f[1]) * n[0] + (e[2] * f[0] - e[0] * f[2]) * n[1] + (e[0] * f[1] - e[1] * f[0]) * n[2];
    p.tris(turn > 0 ? [...a, ...b, ...c, ...a, ...c, ...d] : [...a, ...c, ...b, ...a, ...d, ...c], hex);
  };
  /** Paving over any simple ring, at the height y(x, z). */
  const floor = (ring, y, hex = PAVING) => {
    const out = [];
    for (const f of THREE.ShapeUtils.triangulateShape(ring.map((v) => new THREE.Vector2(...v)), [])) {
      const [a, b, c] = f.map((i) => ring[i]), up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0;
      for (const [x, z] of up ? [a, b, c] : [a, c, b]) out.push(x, y(x, z), z);
    }
    p.tris(out, hex);
  };
  /** A wall along [x, z, top] points with a coping on it; `half` its thickness, `low` where it ends below. */
  const wall = (points, low, { half = 0.25, cap = 0.16, over = 0.07, hex = WALL, solid = true } = {}) => {
    for (let i = 1; i < points.length; i++) {
      const [ax, az, ay] = points[i - 1], [bx, bz, by] = points[i], l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l, nz = (bx - ax) / l;
      const P = (e, s, y, w) => (e ? [bx + nx * s * w, y, bz + nz * s * w] : [ax + nx * s * w, y, az + nz * s * w]), out = [nx, 0, nz], back = [-nx, 0, -nz], ends = [[ax - bx, 0, az - bz], [bx - ax, 0, bz - az]];
      const w = half + over;
      for (const [s, n] of [[1, out], [-1, back]]) {
        quad(P(0, s, low, half), P(1, s, low, half), P(1, s, by, half), P(0, s, ay, half), hex, n);
        quad(P(0, s, ay, w), P(1, s, by, w), P(1, s, by + cap, w), P(0, s, ay + cap, w), KERB, n);
        quad(P(0, s, ay, half), P(1, s, by, half), P(1, s, by, w), P(0, s, ay, w), KERB, [0, -1, 0]);
      }
      quad(P(0, 1, ay + cap, w), P(1, 1, by + cap, w), P(1, -1, by + cap, w), P(0, -1, ay + cap, w), KERB, [0, 1, 0]);
      for (const e of [0, 1]) { const y = e ? by : ay; quad(P(e, 1, low, half), P(e, -1, low, half), P(e, -1, y, half), P(e, 1, y, half), hex, ends[e]); quad(P(e, 1, y, w), P(e, -1, y, w), P(e, -1, y + cap, w), P(e, 1, y + cap, w), KERB, ends[e]); }
      if (solid) fence([[ax + nx * half, az + nz * half], [bx + nx * half, bz + nz * half], [bx - nx * half, bz - nz * half], [ax - nx * half, az - nz * half]]);
    }
  };
  /** A line of light from a to b, [x, z, y] each, on a wall that faces (nx, nz), and its light on the `down` metres below. */
  const glow = (a, b, nx, nz, down) => {
    const P = ([x, z, y], h, out) => [x + nx * out, y + h, z + nz * out];
    quad(P(a, -0.05, 0.03), P(b, -0.05, 0.03), P(b, -0.005, 0.03), P(a, -0.005, 0.03), LED, [nx, 0, nz]);
    lines.push({ a: P(a, 0, 0.012), b: P(b, 0, 0.012), down });
  };
  const rod = (a, b, r, hex, sides = 6) => p.limb(a, b, r, r, hex, sides);
  /** Handrail over [x, y, z] points on the steps, on posts about 1.6 m apart. */
  const rail = (points, hex = RAIL) => points.slice(1).forEach((b, i) => {
    const a = points[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.6)), up = ([x, y, z]) => [x, y + 0.92, z];
    rod(up(a), up(b), 0.035, hex);
    for (let k = i ? 1 : 0; k <= n; k++) { const q = a.map((v, j) => v + ((b[j] - v) * k) / n); rod(q, up(q), 0.022, C.dark, 5); }
  });
  // The square's cast-iron bollards: a bell with a flared foot, a blue band and a knob with a ring for the chain.
  const BELL = new THREE.LatheGeometry([[0.33, 0], [0.33, 0.06], [0.28, 0.13], [0.215, 0.34], [0.2, 0.5], [0.235, 0.62], [0.25, 0.64]].map((v) => new THREE.Vector2(...v)), 14);
  const LID = new THREE.LatheGeometry([[0.25, 0.71], [0.23, 0.75], [0.12, 0.79], [0.075, 0.86], [0.1, 0.9], [0.1, 0.95], [0.05, 1], [0, 1.01]].map((v) => new THREE.Vector2(...v)), 14);
  const bell = (x, y, z, k = 1) => { const at = M().makeScale(k, k, k).setPosition(x, y, z); p.add(BELL.clone(), IRON, at); p.add(LID.clone(), IRON, at); p.cyl(0.253 * k, 0.253 * k, 0.075 * k, 14, BLUE, x, y + 0.675 * k, z); };
  /** Bollards about `gap` metres apart along [x, z, y] points, with a chain hanging between them. */
  const chain = (points, gap) => {
    const k = 0.9;
    let last = null;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / gap));
      for (let j = i > 1 ? 1 : 0; j <= n; j++) {
        const [x, z, y] = a.map((v, m) => v + ((b[m] - v) * j) / n);
        bell(x, y, z, k);
        if (last) for (let m = 0, N = 6; m < N; m++) {
          const at = (t) => [last[0] + (x - last[0]) * t, last[2] + (y - last[2]) * t + (0.86 - 1.9 * t * (1 - t)) * k, last[1] + (z - last[1]) * t];
          rod(at(m / N), at((m + 1) / N), 0.024, IRON, 5);
        }
        last = [x, z, y];
      }
    }
  };
  /** Letters on a wall: middle of the line at (x, z), facing (nx, nz). */
  const sign = (text, x, y, z, nx, nz, h, spread) => {
    const put = M().makeRotationY(Math.atan2(nx, nz)).setPosition(x, 0, z);
    letters({ add: (g, hex, m) => p.add(g, hex, put.clone().multiply(m)) }, text, y, h, 0.06, LETTER, spread, 0.08);
  };
  const archPath = (Path, c, w, y0, top) => { const s = new Path(), r = w / 2; s.moveTo(c - r, y0); s.lineTo(c - r, top - r); s.absarc(c, top - r, r, Math.PI, 0, true); s.lineTo(c + r, y0); s.closePath(); return s; };
  const rect = (x0, x1, y0, y1) => new THREE.Shape([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map((v) => new THREE.Vector2(...v)));

  terraces(); entrance(); court(); museum(); restaurant(); konsthall();
  buildSquareDetails(THREE, p, { ground, fence, fine, urns: [-1, 1].map((s) => [s * 13.1, plaza(9) + 2.05, 8.8]) });
  groundWork();

  function terraces() {
    const s = STAIR;
    floor([[-50.5, -71.3], [-38.3, -71.3], [-38.3, -39.4], [-39.3, -39.4], [-39.3, -19.5], [40.4, -19.5], [43, -13], [41.4, -7.1], [33, -7.1], [33, -3.6], [29.5, -3.6], [29.5, -1.7], [s.west, -1.7], [s.west, 0], [s.east, 0], [s.east, 6.2], [-50.5, 6.2]], () => 0);
    // The broad steps, one block on the other.
    const t = STEPS, rise = t.top / t.n;
    for (let i = 0; i < t.n; i++) { const k = i / t.n; p.block(t.x0 + k * t.dx, t.x1 - k * t.dx, rise * i, rise * (i + 1), t.z1, t.z0 + k * (t.z1 - t.z0), i % 2 ? C.granite : C.step); }
    p.block(-24, 25, 3.9, t.top, ARCH.back, t.z1, PAVING); // floor behind the arches
    for (const x of [-13.8, -2.9, 4, 14.9]) { const z = -16.6, k = (t.z0 - z) / (t.z0 - t.z1); p.block(x - 0.45, x + 0.45, 1.5, k * t.top + 0.42, z - 0.3, z + 0.3, C.granite); } // low stone blocks half way up
    // The edge of the terrace: a coping, bollards and flagpoles.
    p.block(s.east, s.west, -0.22, 0.05, -0.55, 0.12, KERB);
    chain([[-22.6, -0.25, 0.05], [22.6, -0.25, 0.05]], 4.1); box(-26.6, s.west, -0.35, 0.12);
    rail([[-26.6, 0.05, -0.25], [-23, 0.05, -0.25]]);
    for (const x of [-16.9, -8.45, 0, 8.45, 16.9]) {
      p.cyl(0.045, 0.085, 12, 10, C.white, x, 6, -1.25); p.cyl(0.13, 0.13, 0.09, 10, C.gold, x, 12.05, -1.25); p.cyl(0.24, 0.28, 0.14, 10, C.graniteDark, x, 0.07, -1.25);
      box(x - 0.12, x + 0.12, -1.37, -1.13);
    }
    // The two stairs along the wall, up to the terrace in the east and to the hall's door in the west.
    for (const [dir, end] of [[-1, s.east], [1, s.west]]) {
      const run = Math.abs(end) - s.x, high = dir > 0 ? s.landing : 0, n = Math.round((high - s.y) / 0.15), d = run / n;
      for (let i = 0; i < n; i++) { const a = dir * (s.x + d * i), b = dir * (s.x + run + 0.02); p.block(Math.min(a, b), Math.max(a, b), s.y - 0.4 + ((high - s.y) * i) / n, s.y + ((high - s.y) * (i + 1)) / n, 0, s.z1, i % 2 ? C.granite : C.step); }
      const top = (x) => s.y + (Math.abs(x) - s.x) * s.slope, far = 29.4, pts = [[dir * (s.x - 0.2), s.wall, s.y + 0.55], [end, s.wall, high + 0.62]];
      if (dir > 0) pts.push([far, s.wall, high + 0.62]);
      wall(pts, FOOT, { half: s.half, cap: 0.2 });
      glow([pts[0][0], s.wall + s.half, pts[0][2]], [end, s.wall + s.half, high + 0.62], 0, 1, 1.4);
      if (dir > 0) glow([end, s.wall + s.half, high + 0.62], [far, s.wall + s.half, high + 0.62], 0, 1, 2);
      for (const x of [dir * (s.x + 0.4), dir * 18.6, dir * 20.1, ...(dir > 0 ? [25.6, 28.8] : [-26.6])]) bell(x, Math.min(top(x), high) + 0.79, s.wall, 0.9);
      rail([[dir * s.x, s.y, 0.35], [end, high, 0.35]]); rail([[dir * s.x, s.y, 2.55], [end, high, 2.55]]);
    }
    p.block(s.west, 29.5, FOOT, s.landing, -0.2, s.z1, PAVING);
    for (let i = 0; i < 5; i++) p.block(s.west, 29.5, s.landing - 0.3, s.landing + (0.79 * (i + 1)) / 5, -1.7, -0.2 - i * 0.3, i % 2 ? C.granite : C.step);
    p.block(s.west - 0.4, s.west, -1.4, 0.05, -1.75, 0.12, KERB); rail([[s.west + 0.3, 0, -1.7], [s.west + 0.3, s.landing, -0.2]]);

    // In from the park on the west side: steps through the retaining wall.
    const r = ROMDAHL, up = Math.max(2, Math.round(park / 0.15)), d = (r.x1 - r.x0) / up, over = (x, z) => Math.max(0.3, ground(x + 0.6, z) + 0.45);
    for (let i = 0; i < up; i++) p.block(r.x0 + d * i, r.x1 + 0.9, (park * i) / up, (park * (i + 1)) / up, r.z0, r.z1, i % 2 ? C.granite : C.step);
    const at = retainAt, post = (z) => [at(z), z, over(at(z), z)];
    wall([-19.6, -16.3, -13, r.z0 - 0.2].map(post), -1); wall([r.z1 + 0.2, -7.1].map(post), -1);
    for (const z of [r.z0 - 0.2, r.z1 + 0.2]) wall([[at(z), z, park + 0.45], [r.x0 + 0.4, z, 0.45]], -1, { solid: z < -9 });
    wall([[41.4, -7.1, over(41.4, -7.1)], [33.4, -7.1, 0.5]], -1);

    // The deck along the street in the east: a long wall with the museum's lower windows in it.
    p.block(-50.5, -50, FOOT, 0, -71.3, 6.2, WALL); p.block(-50.5, -38.4, FOOT, 0, -71.3, -70.8, WALL);
    wall([[-50.25, -71.2, 0.55], [-50.25, 6.1, 0.55]], -0.2); wall([[-50.4, -71.05, 0.55], [-38.4, -71.05, 0.55]], -0.2);
    for (let z = -26; z < 3; z += 4.4) p.window(-50.5, z, -1, 0, ground(-51.5, z) + 0.9, 3.2, 2.1, false, PANE, 0.05, ZINC, 1);
  }

  function entrance() {
    const s = STAIR, [x0, x1] = [-7.4, 8.25], head = -1.3, y = -5.02, deep = -0.55;
    p.block(s.east, x0, FOOT, -0.22, -1, 0, WALL); p.block(x1, s.west, FOOT, -0.22, -1, 0, WALL); p.block(x0, x1, head, -0.22, -1, 0, WALL);
    p.block(x0, x1, FOOT, y, -1, 0, PAVING); p.block(x0, x1, y, head, -1, deep, C.dark);
    const parts = [['lattice', 1.55], ['door', 3.1], ['lattice', 1.55], ['screen', 3.1], ['lattice', 1.55], ['door', 3.1], ['lattice', 1.65]], tall = head - y;
    let x = x0 + 0.02;
    for (const [what, w] of parts) {
      const c = x + w / 2;
      if (what === 'door') {
        for (const o of [-0.52, 0.52]) p.window(c + o, deep, 0, 1, y, 1, 2.45, false, PANE, 0.05);
        for (const o of [-1.3, 1.3]) p.window(c + o, deep, 0, 1, y, 0.42, 2.45, false, PANE, 0.05);
        p.window(c, deep, 0, 1, y + 2.6, w - 0.2, tall - 2.7, false, PANE, 0.05);
        for (const o of [-1.52, -1.06, 0, 1.06, 1.52]) p.box(0.07, tall, 0.1, ZINC, c + o, y + tall / 2, deep + 0.1);
        p.box(w, 0.12, 0.12, ZINC, c, y + 2.52, deep + 0.1);
        for (const o of [-0.14, 0.14]) p.box(0.03, 0.9, 0.05, C.steel, c + o, y + 1.15, deep + 0.17);
        lights.push(['Götaplatsen', c, head - 0.1, 0.25, 0, 1]);
      } else {
        p.window(c, deep, 0, 1, y, w - 0.06, tall, false, PANE, 0.05);
        lattice(c - w / 2 + 0.05, c + w / 2 - 0.05, y + 0.05, head - 0.05, what === 'screen' ? 0.62 : 0.52, what === 'screen' ? 0.035 : 0.07, what === 'screen' ? -0.18 : -0.02, what !== 'screen');
      }
      x += w;
    }
    sign('GÖTEBORGS KONSTMUSEUM', (x0 + x1) / 2, head + 0.5, 0, 0, 1, 0.6, 1.18);
    sign('KONSTHALLEN', 11.4, head - 0.35, 0, 0, 1, 0.36, 1.18);
    glow([x0 - 9, 0, -0.26], [s.west, 0, -0.26], 0, 1, 1.6); glow([s.east + 1, 0, -0.26], [x0 - 9, 0, -0.26], 0, 1, 0.9);
    /** Bronze bars both ways across a frame, with small plates in some of the diamonds. */
    function lattice(a, b, c, d, pitch, w, z, plates) {
      const W = b - a, H = d - c, q = pitch * Math.SQRT2, seg = (x0, y0, x1, y1) => { const l = Math.hypot(x1 - x0, y1 - y0); if (l > 0.12) p.add(new THREE.BoxGeometry(l, w, 0.05), plates ? PATINA : BARS, M().makeRotationZ(Math.atan2(y1 - y0, x1 - x0)).setPosition(a + (x0 + x1) / 2, c + (y0 + y1) / 2, z)); };
      for (let k = q / 2; k < W + H; k += q) { // u + v = k, and its mirror image
        const u0 = Math.max(0, k - H), u1 = Math.min(W, k);
        seg(u0, k - u0, u1, k - u1); seg(W - u0, k - u0, W - u1, k - u1);
      }
      for (const [x, y, w2, h2] of [[W / 2, 0, W, 0.09], [W / 2, H, W, 0.09], [0, H / 2, 0.09, H], [W, H / 2, 0.09, H]]) p.box(w2, h2, 0.08, plates ? PATINA : BARS, a + x, c + y, z);
      if (!plates) return;
      for (let i = 0, y = q * 0.75; y < H - 0.2; y += q / 2, i++) for (let u = W / 2 + (i % 2 ? 0 : -q / 2); u < W; u += q) if (u > 0.15 && u < W - 0.15 && (i + Math.round(u * 3)) % 3) {
        p.add(new THREE.BoxGeometry(pitch * 0.62, pitch * 0.62, 0.02), i % 3 ? PATINA : BARS, M().makeRotationZ(Math.PI / 4).setPosition(a + u, c + y, z - 0.03));
      }
    }
  }

  function court() {
    const { x: half, y, z0, z1, z2, z3, y3, end, yEnd, side, bay } = COURT, curve = (s, far = 39.4) => CURVE.map(([a, b]) => [s * a, Math.min(b, far)]);
    const left = [[-half, z0 - 0.28], [-half, bay[0]], [-side[1], bay[0]], [-side[1], bay[1]], [-half, bay[1]], ...curve(-1), [-43.2, 39.4], [-43.2, 33], [-51, 33], [-51, -0.4]];
    const right = [[half, z0 - 0.28], [half, bay[0]], [side[1], bay[0]], [side[1], bay[1]], [half, bay[1]], ...curve(1), [42, 39.4], [42, 37], [30, 37], [30, -0.4]].reverse();
    floor([...left, ...right], (_, z) => plaza(z));
    floor(TERRACE_GARDEN.map(([x, z]) => gotaLocal(x, z)), (_, z) => plaza(z) + 0.03, GRAVEL);
    floor([[-half, z1 - 0.1], [-half, bay[0]], [-side[0], bay[0]], [-side[0], bay[1]], [-half, bay[1]], [-half, z2 - 0.28], [half, z2 - 0.28], [half, bay[1]], [side[0], bay[1]], [side[0], bay[0]], [half, bay[0]], [half, z1 - 0.1]], () => y);
    const flight = (n, ya, yb, put) => { for (let i = 0; i < n; i++) put(i, ya + ((yb - ya) * i) / n); };
    flight(4, plaza(z0), y, (i, h) => p.block(-half, half, y - 0.3, h, z0 - 0.3, z0 + ((z1 - z0) * i) / 3 + 0.02, i % 2 ? C.step : C.granite)); // from the entrance down into the court
    for (const s of [-1, 1]) {
      flight(4, plaza(22), y, (i, h) => { const a = s * (side[1] + 0.3), b = s * (side[1] - ((side[1] - side[0]) * i) / 3); p.block(Math.min(a, b), Math.max(a, b), y - 0.3, h, bay[0], bay[1], i % 2 ? C.step : C.granite); });
      const X = (a, b, za, zb, h) => { p.block(Math.min(s * a, s * b), Math.max(s * a, s * b), FOOT, h, za, zb, KERB); };
      X(half - 0.05, side[1] + 0.25, z0 - 0.3, bay[0], plaza(15) + 0.14); X(half - 0.05, side[1] + 0.25, bay[1], bay[1] + 1.1, plaza(28) + 0.14); // flat stones at the corners
      for (const z of [z0 - 0.1, bay[1] + 0.55]) p.cyl(0.13, 0.15, 0.75, 12, C.granite, s * (half + 0.9), plaza(z) + 0.5, z);
      // The low wall that curves out to the square, with a stone bench along its foot.
      const top = plaza(36) + 0.45, foot = [[half - 0.1, bay[1] + 1.1], ...CURVE].map(([a, b]) => [s * a, b, top]);
      wall(foot, FOOT, { half: 0.28, cap: 0.2, over: 0.1 });
      const inner = foot.map(([a, b]) => [a - s * 0.62, b, line(b, z3, y3, end, yEnd) + 0.42]).slice(3);
      wall(inner, FOOT, { half: 0.24, cap: 0.1, over: 0.03, solid: false });
      const far = s > 0 ? 42 : 43.2, front = [[s * 19.6, 39.5, top], [s * far, 39.5, top]];
      wall(front, FOOT, { half: 0.28, cap: 0.2, over: 0.1 });
      for (let i = 2; i < foot.length; i++) {
        const [a, b] = [foot[i - 1], foot[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -s * (b[1] - a[1]) / l, nz = (s * (b[0] - a[0])) / l;
        glow([a[0] + nx * 0.28, a[1] + nz * 0.28, top], [b[0] + nx * 0.28, b[1] + nz * 0.28, top], nx, nz, 1.5);
      }
      glow([front[0][0], 39.78, top], [front[1][0], 39.78, top], 0, 1, 1.6);
      chain([foot[1], foot[4], foot.at(-1), front[1]].map(([a, b]) => [a, b, top + 0.2]), 3.6);
      // Planters where the stairs begin: a platform, a stepped base and a wide black urn.
      const c = s * 13.1, py = plaza(9);
      p.block(c - 2.95, c + 2.95, FOOT, py + 0.72, 6.35, 11.2, DARK); p.block(c - 3, c + 3, py + 0.72, py + 0.9, 6.3, 11.25, KERB); p.block(c - 1.75, c + 1.75, py + 0.9, py + 1.05, 7.05, 10.55, DARK);
      p.lathe([[1.35, py + 1.05], [1.38, py + 1.13], [1.05, py + 1.22], [1.1, py + 1.3], [1.62, py + 1.85], [1.68, py + 1.93], [1.68, py + 2.02], [1.5, py + 2.02], [1.45, py + 1.9]], 16, C.dark, c, 0, 8.8);
      box(c - 3, c + 3, 6.3, 11.25);
      rail([[s * 9.6, y, z1 + 0.15], [s * 9.6, plaza(z0), z0 - 0.35]]); rail([[s * 6.6, y3, z3 + 0.1], [s * 6.6, y, z2 - 0.3]]);
      for (const z of [18.5, 25]) rail([[s * (side[0] - 0.2), y, z], [s * (side[1] + 0.2), plaza(z), z]]);
      // Benches in the shade of the trees.
      for (const z of [18, 24]) { for (const o of [-0.7, 0.7]) p.box(0.42, 0.4, 0.1, C.dark, s * 18.6, plaza(z) + 0.2, z + o); for (const o of [-0.16, 0, 0.16]) p.box(0.13, 0.05, 1.9, C.wood, s * 18.6 + o, plaza(z) + 0.43, z); box(s * 18.6 - 0.22, s * 18.6 + 0.22, z - 0.95, z + 0.95); }
    }
    rail([[0, y, z1 + 0.15], [0, plaza(z0), z0 - 0.35]]); rail([[0, y3, z3 + 0.1], [0, y, z2 - 0.3]]);
    flight(7, y, y3, (i, h) => p.block(-half, half, FOOT, h, z2 - 0.3, z2 + ((z3 - z2) * (i + 0.02)) / 6, i % 2 ? C.step : C.granite));
    const slope = (z) => line(z, z3, y3, end, yEnd);
    floor([[-half, z3 - 0.02], ...curve(-1, end), ...curve(1, end).reverse(), [half, z3 - 0.02]], (_, z) => slope(z));
    p.block(-19.6, 19.6, FOOT, yEnd - 0.01, end - 0.3, end, C.granite);
    for (let i = 0; i < 4; i++) p.block(EAST.x1 + 0.5 * i, -50.8, FOOT, street + ((plaza(9.6) - street) * (i + 1)) / 4, EAST.z0, EAST.z1, i % 2 ? C.step : C.granite); // in from the street
    wall([[-51, 13, plaza(33) + 0.45], [-51, 33, plaza(33) + 0.45], [-43.2, 33, plaza(33) + 0.45], [-43.2, 39.5, plaza(33) + 0.45]], FOOT, { half: 0.28, cap: 0.2, over: 0.1 });
    wall([[42, 39.5, plaza(36) + 0.45], [42, 37, plaza(36) + 0.45], [30, 37.25, plaza(36) + 0.45]], FOOT, { half: 0.25 });
  }

  function museum() {
    const { axis, bay, w, top, front, back } = ARCH, { x0, x1, z0, eave, top: roof } = MUSEUM, y0 = STEPS.top, thick = 1.6, half = bay * 3 + w / 2 + 0.6, centres = [-3, -2, -1, 0, 1, 2, 3].map((k) => axis + k * bay);
    // Body: a U round the loggia, closed above it.
    p.block(x0, x1, FOOT / 2, eave, z0, back - 0.02, DIM); p.block(x0, axis - half, -1, eave, back - 0.02, front - thick, DIM); p.block(axis + half, x1, -1, eave, back - 0.02, front - thick, DIM); p.block(axis - half, axis + half, 18, eave, back - 0.02, front - thick, DIM);
    const s = rect(x0, x1, -1, eave);
    for (const c of centres) s.holes.push(archPath(THREE.Path, c, w, y0 - 0.02, top));
    p.add(new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 12 }), DIM, M().makeTranslation(0, 0, front - thick));
    // Inside: back wall, ends and a barrel vault from end to end.
    const zi = front - thick, zm = (zi + back) / 2, r = (zi - back) / 2, spring = 18 - r;
    quad([axis - half, y0, back], [axis + half, y0, back], [axis + half, 18, back], [axis - half, 18, back], LOGGIA, [0, 0, 1]);
    for (const e of [-1, 1]) quad([axis + e * half, y0, back], [axis + e * half, y0, zi], [axis + e * half, 18, zi], [axis + e * half, 18, back], LOGGIA, [-e, 0, 0]);
    for (let i = 0; i < 10; i++) {
      const A = (k) => { const a = (k / 10) * Math.PI; return [spring + Math.sin(a) * r, zm - Math.cos(a) * r, a]; }, [ya, za, a] = A(i), [yb, zb, b] = A(i + 1), m = (a + b) / 2;
      quad([axis - half, ya, za], [axis + half, ya, za], [axis + half, yb, zb], [axis - half, yb, zb], LOGGIA, [0, -Math.sin(m), Math.cos(m)]);
    }
    centres.forEach((c, i) => {
      // Lit reveal, a raised brick rim round the arch, and the pier's granite foot.
      const lining = archPath(THREE.Shape, c, w + 0.02, y0 - 0.2, top + 0.01); lining.holes.push(archPath(THREE.Path, c, w - 0.05, y0 - 0.19, top - 0.025));
      p.add(new THREE.ExtrudeGeometry(lining, { depth: thick - 0.25, bevelEnabled: false, curveSegments: 12 }), LOGGIA, M().makeTranslation(0, 0, front - thick));
      const rim = archPath(THREE.Shape, c, w + 0.5, y0 - 0.9, top + 0.25); rim.holes.push(archPath(THREE.Path, c, w + 0.02, y0 - 0.89, top + 0.01));
      p.add(new THREE.ExtrudeGeometry(rim, { depth: 0.1, bevelEnabled: false, curveSegments: 12 }), DIM, M().makeTranslation(0, 0, front));
      const f = face(p, c, back, 0, 1), wy = 13.8;
      f.box(0, wy, 0.06, 2.35, 2.35, 0.14, GARLAND); f.box(0, wy, 0.1, 2.02, 2.02, 0.12, LOGGIA); p.window(c, back + 0.12, 0, 1, wy - 0.9, 1.8, 1.8, false, PANE, 0.06);
      for (let k = 0; k <= 5; k++) { f.box(-0.9 + k * 0.36, wy, 0.24, 0.05, 1.8, 0.05, C.dark); f.box(0, wy - 0.9 + k * 0.36, 0.24, 1.8, 0.05, 0.05, C.dark); }
      for (const e of [-0.52, 0.52]) f.add(new THREE.TorusGeometry(0.5, 0.13, 6, 12, Math.PI), GARLAND, M().makeRotationZ(Math.PI).scale(V(1, 0.75, 1)).setPosition(e, 12.35, 0.14)); // two swags of leaves
      for (const e of [-1.04, 1.04]) { f.box(e, 12, 0.12, 0.24, 0.72, 0.18, GARLAND); f.add(new THREE.SphereGeometry(0.17, 8, 6), GARLAND, M().makeTranslation(e, 12.38, 0.15)); }
      if (i === 3) { f.box(0, y0 + 1.45, 0.1, 3.1, 3, 0.2, GNEISS); f.box(0, y0 + 1.4, 0.16, 2.5, 2.75, 0.16, C.dark); f.doors(2.3, 2.6, y0, 0.24); }
      else hole(f, i % 2 ? -0.9 : 1, 6.2, i < 3 ? 0.62 : 0.5);
    });
    const piers = [[axis - half - 0.1, centres[0] - w / 2], ...centres.slice(1).map((c, i) => [centres[i] + w / 2, c - w / 2]), [centres[6] + w / 2, axis + half + 0.1]];
    piers.forEach(([a, b], i) => { p.block(a - (i ? 0.06 : 0), b + (i < 7 ? 0.06 : 0), 3, y0 + 0.95, front - thick - 0.06, front + 0.28, DARK); box(a, b, front - thick, front + 0.28); });
    // The cornice, and the attic above it in three steps.
    const ring = (d, z = d) => [[x0 - d, z0 - d], [x1 + d, z0 - d], [x1 + d, front + z], [x0 - d, front + z]];
    p.prism(ring(0.45), eave - 0.75, eave - 0.45, GNEISS, GNEISS); p.prism(ring(1.4), eave - 0.18, eave + 0.05, GNEISS, GNEISS); p.prism(ring(1.05), eave - 0.45, eave - 0.18, GNEISS, GNEISS);
    for (let x = x0 - 0.2; x < x1 + 0.4; x += 0.8) p.box(0.3, 0.2, 0.55, GNEISS, x, eave - 0.55, front + 0.6);
    for (const e of [x0 - 0.6, x1 + 0.6]) for (let z = z0; z < front + 0.4; z += 0.8) p.box(0.55, 0.2, 0.3, GNEISS, e, eave - 0.55, z);
    const h = (roof - eave) / 3;
    for (let i = 0; i < 3; i++) { const o = ring(-0.15 - 0.28 * i); p.prism(o, eave, eave + h * (i + 1) - 0.09, ATTIC, ATTIC); p.prism(p.grow(o, 0.07), eave + h * (i + 1) - 0.09, eave + h * (i + 1), i < 2 ? KERB : GNEISS, i < 2 ? KERB : GNEISS); }
    { // Inside its rim the roof is pale sheet metal. Behind the front a long glazed step looks north, and from its top the metal falls slowly to the back:
      // place and length from the city's aerial photo of 2025, the height of the step is a guess.
      const m = 1.6, a = x0 + m, b = x1 - m, c = z0 + m, d = front - m, METAL = paint('#7f8a92', 'roofing'), PALE = paint('#949d9f', 'roofing'), e0 = a + 5.2, e1 = b - 5.2, g = front - 5.8, y = roof + 0.04, t = roof + 1;
      p.block(a, b, roof - 0.05, y, c, d, METAL);
      p.tris([e0, t, g, e1, t, g, e1, y, c + 0.6, e0, t, g, e1, y, c + 0.6, e0, y, c + 0.6], PALE);
      p.tris([e0, y, g, e0, t, g, e0, y, c + 0.6, e1, y, g, e1, y, c + 0.6, e1, t, g], METAL);
      p.block(e0, e1, y, t - 0.12, g, g + 0.06, C.dark); p.block(e0 - 0.1, e1 + 0.1, t - 0.12, t + 0.04, g - 0.1, g + 0.16, METAL);
    }
    // Small square openings low in the wall and the row of vents under the cornice.
    const wallF = face(p, 0, front, 0, 1);
    function hole(f, u, y, a = 0.55) { f.box(u, y, 0.02, a + 0.22, a + 0.22, 0.06, GNEISS); f.box(u, y, 0.05, a, a, 0.04, C.dark); }
    for (const [u, y, a] of [[-26.7, 3.3], [-31.2, 1.6], [-35.2, 1.6], [-28, 4.9, 0.35], [-34, 4.9, 0.35], [35.5, 4.4]]) hole(wallF, u, y, a);
    for (let k = -5; k <= 5; k++) wallF.box(axis + k * bay, eave - 1.5, 0.01, 0.24, 0.24, 0.04, C.dark);
    { // one banner, an invented exhibition
      wallF.box(32.2, 10.4, 0.1, 3.3, 6, 0.06, '#23272c'); wallF.add(new THREE.CircleGeometry(0.95, 24), '#c9b48a', M().makeTranslation(32.2, 11.6, 0.14)); wallF.box(32.2, 9.1, 0.14, 2.3, 0.34, 0.01, '#d8d3c6'); wallF.box(31.8, 8.6, 0.14, 1.5, 0.16, 0.01, '#8f97a0');
    }
    // The narrow sides: a tall blind arch and two rows of windows.
    for (const e of [-1, 1]) {
      const X = e > 0 ? x1 : x0, mid = (z0 + front) / 2, f = face(p, X, mid, e, 0), low = e > 0 ? 9.2 : 5;
      f.arch(5.2, 19.6 - low + 1.5, low - 1.5, 0.3, 0.14, DIM);
      for (const u of [-5.2, 0, 5.2]) for (const y of [low, 14]) { p.window(X, mid - e * u, e, 0, y, 1.9, 2.5, false, PANE, 0.06, KERB, 3); for (const k of [-0.32, 0.32]) f.box(u + k * 1.5, y + 1.25, 0.14, 0.05, 2.5, 0.05, C.dark); }
    }
    // The low wing at the back, against the hill.
    p.hall([[-38.4, -39.3], [-8.3, -39.3], [-8.3, -71.3], [-38.4, -71.3]], FOOT / 2, 11.5, () => true, [[-40, -7, -73, -38]], DIM);
    { // over it six north-lights in a rim of green copper, their glass to the north-east (the city's aerial photo of 2025; how high they stand is a guess)
      const glass = [], sheet = [], ends = [], A = -70.7, B = -39.9, low = 11.2, top = 12.9, step = 29.4 / 6;
      for (let i = 0; i < 6; i++) { const x = -38.05 + step * i, r = x + 1, e = x + step; glass.push(x, low, A, x, low, B, r, top, B, x, low, A, r, top, B, r, top, A); sheet.push(r, top, A, r, top, B, e, low, B, r, top, A, e, low, B, e, low, A); ends.push(x, low, B, e, low, B, r, top, B, e, low, A, x, low, A, r, top, A); }
      p.tris(glass, PANE); p.tris(sheet, paint('#a9aeb1', 0)); p.tris(ends, C.dark);
      for (const [w, d, x, z] of [[30.8, 0.6, -23.35, -71.3], [30.8, 0.6, -23.35, -39.4], [0.6, 32, -38.45, -55.3], [0.6, 32, -8.25, -55.3]]) p.box(w, 0.12, d, C.copper, x, 11.98, z);
    }
    p.block(-8.4, -4.6, 0, 9.3, -47.8, -39.4, DIM); p.block(-8.5, -4.4, 9.3, 9.5, -48, -39.4, C.granite);
    box(x0, x1, z0, back, 'building'); box(x0, axis - half, back, front, 'building'); box(axis + half, x1, back, front, 'building'); box(-38.4, -4.6, -47.8, z0, 'building'); box(-38.4, -8.3, -71.3, -47.8, 'building');
  }

  function restaurant() { // the glazed half round in the east, under the terrace
    const cx = -37, cz = 6.2, n = 12, pt = (i, k = 1) => { const a = (i / n) * Math.PI; return [cx + Math.cos(a) * 7.9 * k, cz + Math.sin(a) * 6.1 * k]; }, ring = (k) => Array.from({ length: n + 1 }, (_, i) => pt(i, k)), y = plaza(9);
    p.block(-50.5, STAIR.east, FOOT, -0.05, 5.6, 6.2, WALL); wall([[-50.4, 5.95, 0.55], [STAIR.east - 0.2, 5.95, 0.55]], -0.2);
    p.prism(ring(1), FOOT, y + 0.55, DARK, KERB); p.prism(ring(1.03), -0.95, 0.35, GNEISS, C.roofing); p.prism(ring(0.93), y + 0.5, -0.9, C.dark, C.dark);
    for (let i = 0; i < n; i++) {
      const a = pt(i, 0.99), b = pt(i + 1, 0.99), l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l;
      p.window((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, nx, nz, y + 0.55, l - 0.1, -0.95 - y - 0.55, false, PANE, 0);
      p.cyl(0.07, 0.07, -0.95 - y - 0.55, 6, ZINC, a[0], (y + 0.55 - 0.95) / 2, a[1]);
    }
    fence(ring(1.02)); box(-50.5, STAIR.east, 5.7, 6.2);
  }

  function konsthall() {
    const eave = 9.36, X = 29.45, Z = 16.65, turn = [-0.99992, 0.0123], wide = 40.7, deep = 0.9, up = 7.3, w = 6.2, arches = [2.6, 16.1, 29.6], end = [43.1, 36.8];
    const outline = [[29.2, -3.7], [56.5, -4.1], [56.5, 6.5], [47.4, 6.6], [47.6, 28.2], [42.9, 28.3], end, [29.7, 37]], body = outline.map(([a, b], i) => (i === 0 || i === 7 ? [a + deep, b] : [a, b]));
    p.prism(body, FOOT, eave - 0.6, HALL, C.roofing);
    const f = face(p, X, Z, ...turn), s = rect(-wide / 2, wide / 2, FOOT, eave - 0.6); // u runs north, the same way as z
    for (const z of arches) s.holes.push(archPath(THREE.Path, z - Z, w, z < 5 ? STAIR.landing : plaza(z) + 0.75, up));
    f.add(new THREE.ExtrudeGeometry(s, { depth: deep, bevelEnabled: false, curveSegments: 14 }), HALL, M().makeTranslation(0, 0, -deep));
    // Plinth, stepped cornice of dark gneiss, and the iron railing round the roof.
    f.box((6 - Z + wide / 2) / 2, plaza(20) + 0.2, 0.06, wide / 2 - 6 + Z, 1.1, 0.24, GNEISS); f.box(-19.1, 0.1, 0.05, 2.3, 1, 0.2, GNEISS);
    for (const z of arches.slice(1)) f.box(z - Z, plaza(z) + 0.3, -0.45, w, 0.9, 0.9, GNEISS);
    p.block(29.75, 43.1, FOOT, plaza(37) + 0.75, 36.7, 37.15, GNEISS); p.block(29.3, 33, -0.4, 0.6, -3.85, -3.6, GNEISS);
    for (const [d, a, b] of [[0.18, 0.95, 0.68], [0.42, 0.68, 0.36], [0.66, 0.36, 0]]) p.prism(p.grow(outline, d), eave - a, eave - b, GNEISS, C.roofing);
    const rim = p.grow(outline, 0.35), sides = [[7, 0], [6, 7], [0, 1], [5, 6]];
    for (const [i, k] of sides) {
      const a = rim[i], b = rim[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (t, y) => [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t], posts = Math.max(1, Math.round(l / 6.7)), rot = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
      for (const [y, h, d] of [[eave + 1.72, 0.16, 0.2], [eave + 1.5, 0.05, 0.07], [eave + 0.14, 0.12, 0.12]]) { const [x, , z] = at(0.5, 0); p.add(new THREE.BoxGeometry(l + 0.1, h, d), ZINC, M().makeRotationY(rot).setPosition(x, y, z)); }
      for (let q = 0; q <= posts; q++) p.box(0.3, 1.64, 0.3, ZINC, ...at(q / posts, eave + 0.82));
      for (let q = 0, m = Math.round(l / 0.32); q < m; q++) p.box(0.055, 1.4, 0.055, ZINC, ...at((q + 0.5) / m, eave + 0.8));
    }
    // In every arch a lion striding along a stone console; the first holds the door.
    for (const z of arches) lion(z - Z, 5, -deep);
    for (let z = -0.6; z < 36; z += 4.47) f.box(z - Z, eave - 1.45, 0.01, 0.28, 0.28, 0.05, C.dark);
    for (let x = 32; x < 43; x += 4.5) p.box(0.28, 0.28, 0.05, C.dark, x, eave - 1.45, 36.95);
    { // the door: three steps, a segmental gneiss portal and an oak double door deep inside it
      const g = STAIR.landing, u = arches[0] - Z, portal = (a, h) => { const q = new THREE.Shape(); q.moveTo(-a, 0); q.lineTo(a, 0); q.lineTo(a, h); q.quadraticCurveTo(0, h + a * 0.92, -a, h); q.closePath(); return q; };
      for (let i = 0; i < 3; i++) f.box(u, g + 0.08 + i * 0.15, -deep + (1.35 - i * 0.35) / 2, 3.7 - i * 0.12, 0.16, 1.35 - i * 0.35, C.step);
      const o = portal(1.58, 2.5); o.holes.push(new THREE.Path(portal(1.26, 2.38).getPoints(8)));
      f.add(new THREE.ExtrudeGeometry(o, { depth: 0.5, bevelEnabled: false, curveSegments: 8 }), GNEISS, M().makeTranslation(u, g + 0.45, -deep)); f.add(new THREE.ShapeGeometry(portal(1.3, 2.4), 8), DARK, M().makeTranslation(u, g + 0.45, -deep + 0.03));
      for (const e of [-1, 1]) { f.box(u + e * 0.46, g + 1.6, -deep + 0.1, 0.88, 2.3, 0.08, '#7a4327'); for (const [y, h] of [[1, 0.7], [2.05, 1]]) f.box(u + e * 0.46, g + y, -deep + 0.15, 0.6, h, 0.04, '#6a3820'); f.box(u + e * 0.08, g + 1.5, -deep + 0.2, 0.04, 0.3, 0.06, C.gold); }
      sign('KONSTHALLEN', X + u * turn[1] + deep, 3.55, arches[0], ...turn, 0.46, 1.12);
      lights.push(['Götaplatsen', X, g + 3.1, arches[0], ...turn]);
    }
    { const u = 9.35 - Z; f.box(u, 4.6, 0.12, 2.7, 4.4, 0.05, '#8d9196'); f.add(new THREE.CircleGeometry(0.8, 24), '#2a2d31', M().makeTranslation(u, 5.3, 0.16)); f.add(new THREE.RingGeometry(0.95, 1.05, 28), '#e4e2dc', M().makeTranslation(u, 5.3, 0.16)); f.box(u, 3.4, 0.16, 1.7, 0.26, 0.01, '#f0eee8'); f.box(u, 3, 0.16, 1.1, 0.12, 0.01, '#f0eee8'); } // an invented exhibition
    // South side, towards the museum: small barred windows. On the roof: glass over the galleries.
    for (const x of [46, 49.5, 53]) p.window(x, -4.05, 0, -1, 5, 1.2, 1.4, false, PANE, 0.05, KERB, 2);
    p.window(31.4, -3.75, 0, -1, 4.2, 1.1, 1.8, false, PANE, 0.05, ZINC, 2);
    for (const [a, b, c, d] of [[32, 37, 9, 34.5], [39.5, 45, 9, 26.5]]) { p.block(a, b, eave - 0.4, eave + 0.2, c, d, C.roofing); p.gable(a, b, c, d, eave + 0.2, eave + 0.4, eave + 1.9, 'z', ZINC, PORT); }
    p.roof([[35, -2], [44, -2], [44, 5.4], [35, 5.4]], eave - 0.1, eave + 2.1, PORT, 0.05);
    // The addition of the 1990s: a slatted pavilion with a rounded glass bay by the door, and a plastered house up the hill.
    p.block(34.6, 43.6, -1, 3.9, -6.9, -4, C.dark);
    for (let x = 34.7; x < 43.6; x += 0.24) p.box(0.13, 4.1, 0.1, SLATS, x, 1.75, -6.95);
    for (let z = -6.8; z < -4; z += 0.24) p.box(0.1, 4.1, 0.13, SLATS, 34.55, 1.75, z);
    p.block(34.4, 43.8, 3.8, 4, -7.1, -3.9, ZINC); p.window(33.6, -3.9, 0, -1, 0.1, 1.2, 3.4, false, PANE, 0.05, ZINC, 2);
    const bay = Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI; return [40.9 + Math.cos(a) * 1.9, -6.9 - Math.sin(a) * 1.5]; });
    p.prism(bay, -1, 0.7, DARK, KERB); p.prism(p.grow(bay, 0.12), 3.8, 4.1, ZINC, ZINC); p.prism(p.grow(bay, -0.15), 0.6, 3.85, C.dark, C.dark);
    for (let i = 0; i < 8; i++) { const [a, b] = [bay[i], bay[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (a[1] - b[1]) / l, nz = (b[0] - a[0]) / l; p.window((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, nx, nz, 0.7, l - 0.06, 3.1, false, PANE, -0.02); p.cyl(0.05, 0.05, 3.1, 6, ZINC, a[0], 2.25, a[1]); }
    fence(bay);
    const add = [[56.4, -7.1], [69, -7.3], [69.2, 5.9], [56.5, 6]];
    p.prism(add, -2, 8.5, PLASTER, C.roofing); p.flatRoof(p.grow(add, 0.12), 8.4, 8.75);
    for (const [x, z, nx, nz, y, w2, h] of [[59, -7.15, 0, -1, 4.6, 1.8, 1.8], [64.5, -7.25, 0, -1, 4.6, 1.8, 1.8], [62.5, 5.95, 0, 1, 4.6, 2.2, 1.6], [69.1, 0, 1, 0, 4.6, 1.8, 1.8]]) p.window(x, z, nx, nz, y, w2, h, false, PANE, 0.05, ZINC, 1);
    p.block(48.1, 57, -2, 5.2, 6.4, 15.6, PLASTER); p.block(48, 57.2, 5.2, 5.4, 6.4, 15.8, ZINC);

    function lion(u, y, out) { // about 1.7 m from nose to rump, seen from below
      const q = (r, a, b, c, sx = 1, sy = 1, sz = 1, turn = 0) => f.add(new THREE.SphereGeometry(r, 10, 8), LION, M().makeRotationZ(turn).scale(V(sx, sy, sz)).setPosition(u + a, y + b, out + 0.42 + c));
      const leg = (a, b, c, x, y1, z) => { const A = V(a, b, c), B = V(x, y1, z), d = B.clone().sub(A); f.add(new THREE.CylinderGeometry(0.05, 0.075, d.length(), 7), LION, M().compose(A.add(B).multiplyScalar(0.5).add(V(u, y, out + 0.42)), new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), d.normalize()), V(1, 1, 1))); };
      f.box(u, y - 0.1, out + 0.42, 1.7, 0.16, 0.7, GNEISS); f.box(u, y - 0.28, out + 0.32, 1.35, 0.2, 0.62, GNEISS); f.box(u, y - 0.55, out + 0.18, 0.9, 0.36, 0.36, GNEISS);
      q(0.21, -0.18, 0.72, 0, 2.3, 1, 0.85, 0.04); q(0.24, 0.34, 0.78, 0, 1.15, 1.1, 0.95); q(0.23, -0.6, 0.72, 0, 1, 1.05, 0.9); // trunk, chest, haunch
      q(0.24, 0.6, 0.98, 0, 0.9, 1.12, 1); q(0.15, 0.76, 1.04, 0.02, 1.15, 1, 0.95); q(0.085, 0.91, 0.98, 0.02, 1.3, 0.9, 1); // mane, head, muzzle
      leg(0.42, 0.7, 0.12, 0.72, 0.03, 0.13); leg(0.34, 0.7, -0.12, 0.22, 0.03, -0.12); leg(-0.6, 0.65, 0.12, -0.42, 0.03, 0.13); leg(-0.62, 0.65, -0.12, -0.86, 0.03, -0.12);
      for (const [a, c] of [[0.77, 0.13], [0.27, -0.12], [-0.37, 0.13], [-0.81, -0.12]]) q(0.08, a, 0.05, c, 1.4, 0.6, 0.9);
      leg(-0.78, 0.8, 0, -1.02, 0.5, 0); leg(-1.02, 0.5, 0, -1.12, 0.32, 0.02); q(0.06, -1.13, 0.3, 0.02);
    }
  }

  function groundWork() {
    (ctx.groundHoles ??= []).push(...HOLES); // terrain-trenches.js
    // terrain-grass.js looks from above where grass may grow: a sheet only it can see, in the blue of water, keeps the blades off the stone (as in tunnel-mouths.js).
    const pos = [...HOLES, toWorld([29.6, 33, 42.3, 33, 42.3, 39.8, 29.6, 39.8])].flat(), sheet = new THREE.BufferGeometry();
    sheet.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: pos.length / 2 }, (_, i) => [pos[2 * i], level + 1, pos[2 * i + 1]]).flat(), 3));
    sheet.setIndex(Array.from({ length: pos.length / 8 }, (_, i) => [0, 1, 2, 0, 2, 3].map((k) => 4 * i + k)).flat());
    const over = new THREE.Mesh(sheet, new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 9), side: THREE.DoubleSide, depthTest: false, depthWrite: false }));
    over.name = 'stone-over-holes'; over.layers.set(2); over.renderOrder = 2.7; over.frustumCulled = false; over.userData.noTile = true;
    ctx.scene.add(over);
    // Bikes and people use the stairs too. The streets are already laid by then.
    ctx.onUpdate(function raise() {
      if (raise.done) return;
      raise.done = true;
      const { at, reach, edge, top, slope } = poseidon, corners = [[-53, -71.3], [43.4, -71.3], [43.4, 39.6], [-53, 39.6]].flatMap((v) => gotaWorld(...v));
      ctx.raiseGround((wx, wz, h) => {
        const round = Math.hypot(wx - at.x, wz - at.z) - edge;
        if (round < reach) return Math.max(h, at.y + top - Math.max(0, round) * slope);
        const s = stoneAt(...gotaLocal(wx, wz), park, street);
        return s === undefined ? h : level + s;
      }, ringBounds([...corners, at.x - edge - reach, at.z - edge - reach, at.x + edge + reach, at.z + edge + reach]));
    });
  }
}
