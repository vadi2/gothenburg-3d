// Where the city's fine height grid ends, the coarse one of the land around (outskirts.js) begins. The two come from different surveys and
// missed each other by up to 4.5 m: slits one could look through, and steps in the ground. Here the coarse one is made to meet the other, and to
// lie level along the rivers that go on out there, as they do in the city where they cross that edge.
// No three.js here: tests run this too.
import { Cutter } from './low-water.js';

const EASE = 3;      // cells of the coarse grid over which the difference fades out
const STEPS = 3;     // pieces each way in the cells beside the edge: 16 m, as the city's grid
const SKIRT = 6;     // m that a wall under the joint reaches down: the city's ground is drawn a little lower than it is, more so where it is rough
const DOWN = 0.1;    // m, as the coarse ground is drawn below its heights

const bounds = ({ x0, z0, cols, rows, cell }) => [x0, z0, x0 + (cols - 1) * cell, z0 + (rows - 1) * cell];

/** Changes the corners of `ring` so that they lie at the heights of the city's grid along the edge, and ease back to their own outside. The edge runs through corners. */
export function meetCity(ring, inner) {
  const { cols, rows, cell, x0, z0, h } = ring, [west, north, east, south] = bounds(inner), own = h.slice();
  for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) {
    const x = x0 + c * cell, z = z0 + r * cell, u = Math.min(Math.max(x, west), east), v = Math.min(Math.max(z, north), south);
    const far = Math.max(Math.abs(x - u), Math.abs(z - v)) / cell;
    if (far >= EASE) continue;
    const differs = inner.heightAt(u, v) - own[Math.round((v - z0) / cell) * cols + Math.round((u - x0) / cell)];
    h[i] = far ? own[i] + differs * (1 - far / EASE) : inner.heightAt(x, z);
  }
  return ring;
}

const beyond = (water, [west, north, east, south]) => water.filter((rings) => rings[0].some((v, i) => (i % 2 ? v < north || v > south : v < west || v > east)));

/** Lays the cells of `ring` that a river runs through level with its shore. water: as lowRings() makes it. */
export function levelShores(ring, inner, water) {
  const { cols, rows, cell, x0, z0, h } = ring, edge = bounds(inner), [west, north, east, south] = edge, cut = new Cutter(beyond(water, edge));
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) {
    const x = x0 + c * cell, z = z0 + r * cell;
    if (x >= west && x < east && z >= north && z < south || !cut.look(x, z, x + cell, z + cell)) continue;
    for (const [i, u, v] of [[0, x, z], [1, x + cell, z], [cols, x, z + cell], [cols + 1, x + cell, z + cell]]) if (u < west || u > east || v < north || v > south) h[r * cols + c + i] = 0;
  }
  return ring;
}

/** Height of the ground at a shore, for all that is built before the land around has arrived: level beyond the city's grid. */
export function shoreGround(heightAt, inner) {
  if (!inner) return heightAt;
  const [west, north, east, south] = bounds(inner);
  return (x, z) => (x < west || x > east || z < north || z > south ? 0 : heightAt(x, z));
}

/**
 * What to add to the height of `ring`, once meetCity() has seen it, between its corners: along the edge the ground goes up and down as the
 * city's does, and one cell further out no more. 0 elsewhere.
 */
export function besideCity({ cell, x0, z0, cols, h }, inner) {
  const [west, north, east, south] = bounds(inner);
  return (x, z) => {
    const u = Math.min(Math.max(x, west), east), v = Math.min(Math.max(z, north), south), far = Math.max(Math.abs(x - u), Math.abs(z - v)) / cell;
    if (far >= 1 || (u > west && u < east && v > north && v < south)) return 0;
    const a = (u - x0) / cell, b = (v - z0) / cell, i = Math.floor(b) * cols + Math.floor(a), s = a % 1, t = b % 1; // one of s, t is 0
    return (inner.heightAt(u, v) - h[i] - (s ? (h[i + 1] - h[i]) * s : t ? (h[i + cols] - h[i]) * t : 0)) * (1 - far);
  };
}

/**
 * The triangles of the land around: corners and index. The city's grid is left out, and so is the water that lies lower than the ground
 * (`water`: outlines as lowRings() makes them), as in the city. add(x, z, y) makes a corner and returns its number. Stops after each row, so
 * that the game can go on in between; what it returns in the end is the index.
 */
export function* ringTriangles(ring, inner, water, add) {
  const { cols, rows, cell, x0, z0, h, more } = ring, [west, north, east, south] = bounds(inner), idx = [];
  const cut = new Cutter(beyond(water, [west, north, east, south]));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) add(x0 + c * cell, z0 + r * cell, h[r * cols + c] - DOWN);
  yield;
  for (let r = 0; r < rows - 1; r++, yield) for (let c = 0; c < cols - 1; c++) {
    const x = x0 + c * cell, z = z0 + r * cell, i = r * cols + c;
    if (x >= west && x < east && z >= north && z < south) continue;
    const at = (px, pz) => { // on the two triangles of the cell
      const u = (px - x) / cell, v = (pz - z) / cell, a = h[i], b = h[i + 1], d = h[i + cols], e = h[i + cols + 1];
      return add(px, pz, (u + v < 1 ? a + (b - a) * u + (d - a) * v : e + (d - e) * (1 - u) + (b - e) * (1 - v)) + more(px, pz) - DOWN);
    };
    const piece = (...p) => {
      const [k, l, m, n] = [0, 2, 4, 6].map((j) => at(p[j], p[j + 1]));
      idx.push(k, n, l, l, n, m);
    };
    const n = x >= west - cell && x <= east && z >= north - cell && z <= south ? STEPS : 1, d = cell / n;
    for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
      const [ax, az, bx, bz] = [x + k * d, z + j * d, x + (k + 1) * d, z + (j + 1) * d], whole = [ax, az, bx, az, bx, bz, ax, bz];
      if (cut.cut(whole, piece)) continue;
      if (n > 1) piece(...whole); else idx.push(i, i + cols, i + 1, i + 1, i + cols, i + cols + 1);
    }
  }
  // The wall under the joint, seen from the city.
  const wall = (ax, az, bx, bz) => {
    const y = (x, z) => inner.heightAt(x, z) - DOWN, on = (t) => [ax + (bx - ax) * t, az + (bz - az) * t], n = STEPS * 4;
    for (let k = 0; k < n; k++) {
      const p = on(k / n), q = on((k + 1) / n);
      if ([p, on((k + 0.5) / n), q].some(([x, z]) => cut.wet(x, z))) continue;
      const [a, b] = [add(...p, y(...p)), add(...q, y(...q))], [c, d] = [add(...p, y(...p) - SKIRT), add(...q, y(...q) - SKIRT)];
      idx.push(a, c, b, b, c, d);
    }
  };
  for (let x = west; x < east; x += cell) { wall(x, north, x + cell, north); wall(x + cell, south, x, south); }
  for (let z = north; z < south; z += cell) { wall(west, z + cell, west, z); wall(east, z, east, z + cell); }
  return idx;
}
