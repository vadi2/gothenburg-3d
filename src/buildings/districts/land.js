// Is a place on one of these pieces of land?
import { inside } from '../shapes.js';

/** `rings`: outlines in metres east and north. Returns a test for points in decimetres, as in the building data. */
export function landIn(rings) {
  const land = rings.map((r) => {
    const ring = r.map((v) => v * 10), xs = ring.filter((_, i) => !(i & 1)), ys = ring.filter((_, i) => i & 1);
    return { ring, west: Math.min(...xs), east: Math.max(...xs), south: Math.min(...ys), north: Math.max(...ys) };
  });
  const west = Math.min(...land.map((l) => l.west)), east = Math.max(...land.map((l) => l.east));
  return (x, y) => {
    if (x < west || x > east) return false;
    for (const l of land) if (x > l.west && x < l.east && y > l.south && y < l.north && inside(l.ring, x, y)) return true;
    return false;
  };
}
