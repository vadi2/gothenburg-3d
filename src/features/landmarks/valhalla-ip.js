// Valhalla IP between Ullevi and Scandinavium: steps of concrete along both sides of the football ground and four masts with lamps.
// Where things stand and how high they are comes from docs/reference/valhalla.md; the number of steps, the posts and the lattice are guesses.
import { paint } from '../../core/landmark-kit.js';

const CONCRETE = paint('#aeaaa0', 'concrete'), RISER = paint('#7d7a72', 'concrete'), WHITE = paint('#dcdcd6', 'ochre'), SHEET = paint('#474d52', 'copper'), STEEL = paint('#b9bfc1', 0), LAMP = paint('#e4e9ea', 0);

// Everything is in metres from this point in the middle of the pitch's west side, +x east and +z south.
const X = 1363, Z = 645, from = (list) => list.map(([x, z]) => [x - X, z - Z]);
const WEST = from([[1369.3, 690.5], [1369, 693.3], [1368.1, 695], [1366.5, 695.2], [1364.4, 693.4], [1347.2, 649.1], [1345.8, 639.6], [1347, 608.7], [1349.7, 591.8], [1351.1, 589.7], [1352.6, 589.4], [1355.1, 591.9], [1356.6, 599.8]]);
const EAST = from([[1425.2, 582.1], [1430.1, 592.1], [1437.3, 619.9], [1440.7, 641.5], [1441.6, 652.8], [1441.8, 665.4], [1440.4, 686]]);
const PITCH = { x: 1398 - X, z: 640 - Z, along: [0.14, 0.99], half: [54, 35] };
const MASTS = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => {
  const [ux, uz] = PITCH.along, p = a * PITCH.half[0], q = b * PITCH.half[1];
  return [PITCH.x + ux * p + uz * q, PITCH.z + uz * p - ux * q];
});

export default [
  {
    name: 'Valhalla IP', at: [1357, 641], also: [[1436, 634]], origin: [X, Z], heading: 0, door: [3, 0], build: ground,
    solids: MASTS.map(([x, z]) => [[x - 0.8, z - 0.8], [x + 0.8, z - 0.8], [x + 0.8, z + 0.8], [x - 0.8, z + 0.8]]),
  },
];

/** The part of a convex ring on the side of a line where `far(point) >= 0`. */
function cut(ring, far) {
  const out = [];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], da = far(a), db = far(b);
    if (da >= 0) out.push(a);
    if ((da > 0 && db < 0) || (da < 0 && db > 0)) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  });
  return out;
}

/** Steps that rise away from the line a-b over the whole ring. Returns a point `s` metres along that line and `d` behind it. */
function steps(p, ring, a, b, { tread, rise, first, drop }) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
  const behind = ([x, z]) => (z - a[1]) * ux - (x - a[0]) * uz, deep = Math.max(...ring.map(behind));
  for (let i = 0; i * tread < deep; i++) {
    const row = cut(cut(ring, (v) => behind(v) - i * tread), (v) => (i + 1) * tread - behind(v));
    if (row.length < 3) continue;
    const y = first + i * rise; // the worn edge is paler than the riser below it: from the pitch that is all one sees of a step
    p.prism(row, -drop, y - 0.07, RISER, RISER); p.prism(row, y - 0.07, y, CONCRETE, CONCRETE);
  }
  return { L, at: (s, d) => [a[0] + ux * s - uz * d, a[1] + uz * s + ux * d], top: (d) => first + Math.floor(d / tread) * rise };
}

function ground(p, f, drop) {
  // West: a shallow half-moon, and a roof on thin posts over the middle forty metres of it.
  const west = steps(p, WEST, WEST[12], WEST[0], { tread: 0.85, rise: 0.26, first: 0.5, drop: drop + 2 });
  const mid = west.L / 2, beam = (s0, s1, d0, d1, y0, y1, h, hex) => {
    const c = [west.at(s1, d0), west.at(s0, d0), west.at(s0, d1), west.at(s1, d1)], y = [y0, y0, y1, y1], out = [];
    const v = (i, up) => [c[i][0], y[i] + (up ? h : 0), c[i][1]], quad = (...q) => out.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]);
    quad(v(3, 1), v(2, 1), v(1, 1), v(0, 1)); quad(v(0), v(1), v(2), v(3));
    for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; quad(v(k), v(i), v(i, 1), v(k, 1)); }
    p.tris(out, hex);
  };
  beam(mid - 20, mid + 20, 1.5, 14.6, 8.1, 7.3, 0.28, SHEET);
  beam(mid - 20, mid + 20, 14.4, 14.6, 4.2, 4.2, 3.2, SHEET);
  for (let s = mid - 19.6; s < mid + 20; s += 5.6) for (const d of [3, 14.2]) { const [x, z] = west.at(s, d); p.limb([x, west.top(d) - 0.1, z], [x, 8.1 - (d - 1.5) * 0.061, z], 0.09, 0.09, STEEL, 6); }

  // East: a low bank of steps with a white wall behind it, on the lower ground by the river.
  const low = p.ground(...EAST[3]);
  steps(p, EAST, EAST[6], EAST[0], { tread: 0.9, rise: 0.3, first: low + 0.4, drop: drop + 4 });
  for (let i = 0; i < 6; i++) {
    const [a, b] = [EAST[i], EAST[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l * 0.12, nz = -(b[0] - a[0]) / l * 0.12;
    p.prism([[a[0] - nx, a[1] - nz], [b[0] - nx, b[1] - nz], [b[0] + nx, b[1] + nz], [a[0] + nx, a[1] + nz]], -drop - 4, low + 3.3, WHITE, WHITE);
  }
  for (const [x, z] of MASTS) mast(p, x, z);
}

/** A lattice mast of thirty metres with a panel of lamps turned to the pitch. */
function mast(p, x, z) {
  const foot = p.ground(x, z) - 0.3, TOP = foot + 29, BAYS = 9, wide = (y) => 0.75 - 0.5 * ((y - foot) / 29);
  const leg = (i, y) => [x + wide(y) * [-1, 1, 1, -1][i], y, z + wide(y) * [-1, -1, 1, 1][i]];
  for (let i = 0; i < 4; i++) {
    p.limb(leg(i, foot), leg(i, TOP), 0.07, 0.05, STEEL, 5);
    for (let b = 0; b < BAYS; b++) { const y0 = foot + (29 * b) / BAYS, y1 = foot + (29 * (b + 1)) / BAYS, k = (i + 1) % 4; p.limb(leg(b % 2 ? i : k, y0), leg(b % 2 ? k : i, y1), 0.03, 0.03, STEEL, 4); }
  }
  const dx = PITCH.x - x, dz = PITCH.z - z, l = Math.hypot(dx, dz), nx = dx / l, nz = dz / l; // towards the pitch
  const at = (side, y, out) => [x - nz * side + nx * out, y, z + nx * side + nz * out];
  for (let r = 0; r < 4; r++) {
    p.limb(at(-2, TOP - 0.2 + r * 0.85, 0.35), at(2, TOP - 0.2 + r * 0.85, 0.35), 0.05, 0.05, STEEL, 5);
    for (let c = 0; c < 5; c++) { const side = -1.7 + c * 0.85; p.limb(at(side, TOP - 0.2 + r * 0.85, 0.4), at(side, TOP - 0.36 + r * 0.85, 0.72), 0.2, 0.3, LAMP, 8); }
  }
  for (const s of [-1.2, 1.2]) p.limb(at(s, TOP - 1.4, 0.2), at(s, TOP + 2.5, 0.3), 0.06, 0.06, STEEL, 5);
}
