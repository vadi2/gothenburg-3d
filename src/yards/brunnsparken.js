// The thirteen raised beds of Brunnsparken, x east and z south in metres. Read off the city's aerial photo of 2021 (CC0), to about half a metre: on that of 2025 a
// building site covers the middle (docs/reference/busy-places-from-above.md). That they are raised shows in the shadow of their edge and in the people who sit along it;
// how high, of which stone, and what grows there is a guess. features/brunnsparken-beds.js builds them. No three.js here.
import { distSqToSegment, pointInRing } from '../core/geo.js';

export const BEDS = [
  [[94.7, 42.7], [99.6, 41.6], [99.9, 44.8], [96.2, 46.3]],
  [[105.2, 40.1], [124, 34.4], [124.6, 37.2], [111.6, 42.5]],
  [[99.3, 57.9], [104, 57.1], [104.7, 60], [100.5, 61.6]],
  [[113.3, 44.1], [123.1, 41.6], [121.7, 46.4], [115.1, 50.4]],
  [[125.2, 40.6], [127.6, 39.9], [128.6, 44], [127.6, 47.2], [124, 47.7]],
  [[121.4, 52.3], [125.4, 51], [129.1, 49.6], [130, 52.7], [121.4, 55.3]],
  [[131.1, 32], [133.7, 31.6], [136.6, 34.5], [131.7, 35.8]],
  [[135.4, 31.4], [142.3, 29], [148.5, 30.9], [138.9, 33.7]],
  [[146.4, 28.2], [152.7, 26], [159, 27.8], [152.3, 29.8]],
  [[142.4, 35.7], [153.1, 32.3], [159.1, 33.7], [156.3, 37.7], [148.9, 40.6]],
  [[143.4, 45.4], [151.4, 43.1], [149.4, 46], [144.3, 48.7]],
  [[164.6, 33], [170.3, 31.1], [174.4, 32.5], [169.6, 34.7]],
  [[155.7, 45.1], [158.4, 40.8], [171.7, 37.6], [177.1, 39], [165.7, 43.1]],
];
export const HIGH = 0.42, THICK = 0.3; // m, the rim
/** The tree in the bed by the footbridge ("quay" in pipeline/small_parks.py), and how far the shrubs keep from it, m. */
const TREE = { x: 137.6, z: 31.2, room: 1.4 };
/** Long benches without a back, from end to end. */
export const LONG_BENCHES = [[[158.5, 24.5], [168.3, 21.5]], [[157.8, 31], [161.2, 30]]];
const HALF = 0.95, OUT = 0.42, REACH = 1.3; // m: half a bench, from the rim to its middle, and from the rim to where the map has it

/** Sides of a ring: from, to, direction, length and which way is out. */
export const sidesOf = (ring) => ring.map((a, i) => {
  const b = ring[(i + 1) % ring.length], long = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / long, dz = (b[1] - a[1]) / long;
  return { a, b, dx, dz, long, nx: dz, nz: -dx }; // the rings run clockwise on the map
});

/** Rows of shrubs as from bedRows(), cut off where the tree stands; it is at their western ends. */
export const besideTree = (rows) => rows.map(([x, z, dx, dz, len]) => {
  const u = (TREE.x - x) * dx + (TREE.z - z) * dz, v = (TREE.x - x) * dz - (TREE.z - z) * dx, cut = u + TREE.room + len / 2; // the tree along the row, and beside it
  return Math.abs(v) < TREE.room && cut > 0 && cut < len ? [x + (dx * cut) / 2, z + (dz * cut) / 2, dx, dz, len - cut] : [x, z, dx, dz, len];
});

/** Does the map have a bench here that is one of LONG_BENCHES? */
export const onLongBench = (x, z) => LONG_BENCHES.some(([a, b]) => distSqToSegment(x, z, ...a, ...b) < 2.5 ** 2);

/** A bench the map has on or by a bed: with its back to the rim, looking away from it. Otherwise null. */
export function bedBench(x, z) {
  for (const ring of BEDS) {
    const sides = sidesOf(ring).filter((s) => s.long > 2 * HALF), far = (s) => distSqToSegment(x, z, ...s.a, ...s.b);
    const s = sides.reduce((p, q) => (far(q) < far(p) ? q : p));
    if (!pointInRing(x, z, ring.flat()) && far(s) > REACH ** 2) continue;
    const t = Math.min(s.long - HALF, Math.max(HALF, (x - s.a[0]) * s.dx + (z - s.a[1]) * s.dz));
    return { x: s.a[0] + s.dx * t + s.nx * OUT, z: s.a[1] + s.dz * t + s.nz * OUT, rot: Math.atan2(s.nx, s.nz) };
  }
  return null;
}
