// Where the city's fine height grid ends, the coarse one of the land around (outskirts.js) begins. The two come from different surveys and
// missed each other by up to 4.5 m: slits one could look through, and steps in the ground. Here the coarse one is made to meet the other, and to
// lie level along the rivers that go on out there, as they do in the city where they cross that edge.
// No three.js here: tests run this too.
import { heightField } from './height-field.js';
import { Cutter } from './low-water.js';
import { groundSink } from './terrain-mesh.js';

const EASE = 3;      // cells of the coarse grid over which the difference fades out
const STEEP = 4;     // how fast the ground beside the edge leaves the city's height where a river runs by, so that it is down at the shore: a power, else 1
const STEPS = 3;     // pieces each way in the cells beside the edge: 16 m, as the city's grid
const SKIRT = 6;     // m that a wall under the joint reaches down: the city's ground is drawn a little lower than it is, more so where it is rough
const OVER = 0.1;    // m by which a piece of the city's ground may reach over the edge, as those at a shore do
const DOWN = 0.1;    // m by which the ground is drawn below its heights; at the edge by as much as the city's is there

const bounds = ({ x0, z0, cols, rows, cell }) => [x0, z0, x0 + (cols - 1) * cell, z0 + (rows - 1) * cell];

/**
 * The heights beyond the city's grid `inner`, as a heightField() that meets it along the edge, which runs through corners of the coarse grid.
 * water: outlines of the water that lies lower than the ground, as lowRings() makes them. Changes data.h. Has besides:
 * beside(x, z): the height in the row of cells along the edge, which follows the city's ground there, in flat pieces as it is drawn; null elsewhere.
 * rivers: a Cutter with the waters that go on out here.
 */
export function landAround(data, inner, water) {
  const { cols, rows, cell, x0, z0, h } = data, [west, north, east, south] = bounds(inner), own = h.slice(), steep = new Uint8Array(h.length);
  for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) {
    const x = x0 + c * cell, z = z0 + r * cell, u = Math.min(Math.max(x, west), east), v = Math.min(Math.max(z, north), south);
    const far = Math.max(Math.abs(x - u), Math.abs(z - v)) / cell;
    if (far >= EASE) continue;
    const differs = inner.heightAt(u, v) - own[Math.round((v - z0) / cell) * cols + Math.round((u - x0) / cell)];
    h[i] = far ? own[i] + differs * (1 - far / EASE) : inner.heightAt(x, z);
  }
  // The cells that a river runs through lie level with its shore, but for their corners on the edge.
  const rivers = new Cutter(water.filter((rings) => rings[0].some((v, i) => (i % 2 ? v < north || v > south : v < west || v > east))));
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) {
    const x = x0 + c * cell, z = z0 + r * cell;
    if (x >= west && x < east && z >= north && z < south || !rivers.look(x, z, x + cell, z + cell)) continue;
    for (const [i, u, v] of [[0, x, z], [1, x + cell, z], [cols, x, z + cell], [cols + 1, x + cell, z + cell]]) {
      if (u < west || u > east || v < north || v > south) h[r * cols + c + i] = 0; else steep[r * cols + c + i] = 1;
    }
  }
  const ring = heightField(data);
  const curve = (x, z) => {
    const u = Math.min(Math.max(x, west), east), v = Math.min(Math.max(z, north), south), far = Math.max(Math.abs(x - u), Math.abs(z - v)) / cell, near = inner.heightAt(u, v);
    if (!far) return near;
    // Straight out from the edge to where the row ends. There, and between the corners on the edge, all is linear.
    const outer = ring.heightAt(u + (x - u) / far, v + (z - v) / far), a = (u - x0) / cell, b = (v - z0) / cell, i = Math.floor(b) * cols + Math.floor(a), t = a % 1 || b % 1;
    const falls = t ? steep[i] * (1 - t) + steep[i + (a % 1 ? 1 : cols)] * t : steep[i];
    return outer + (near - outer) * (1 - far) ** (1 + (STEEP - 1) * falls);
  };
  const step = cell / STEPS;
  const beside = (x, z) => {
    if (x <= west - cell || x >= east + cell || z <= north - cell || z >= south + cell || (x > west && x < east && z > north && z < south)) return null;
    // Of the pieces on both sides of a line the outer one: on the city's side there is none.
    const c = x >= east ? Math.floor((x - x0) / step) : Math.ceil((x - x0) / step) - 1, r = z >= south ? Math.floor((z - z0) / step) : Math.ceil((z - z0) / step) - 1;
    const ax = x0 + c * step, az = z0 + r * step, fu = (x - ax) / step, fv = (z - az) / step, b = curve(ax + step, az), d = curve(ax, az + step);
    if (fu + fv < 1) { const a = curve(ax, az); return a + (b - a) * fu + (d - a) * fv; }
    const e = curve(ax + step, az + step);
    return e + (d - e) * (1 - fu) + (b - e) * (1 - fv);
  };
  const sink = groundSink(inner);
  const down = (x, z) => {
    const u = Math.min(Math.max(x, west), east), v = Math.min(Math.max(z, north), south), far = Math.max(Math.abs(x - u), Math.abs(z - v)) / cell;
    return far < 1 ? sink(u, v) * (1 - far) + DOWN * far : DOWN;
  };
  return { ...ring, beside, down, rivers, heightAt: (x, z) => beside(x, z) ?? ring.heightAt(x, z) };
}

/** Height of the ground at a shore, for all that is built before the land around has arrived: level beyond the city's grid. */
export function shoreGround(heightAt, inner) {
  if (!inner) return heightAt;
  const [west, north, east, south] = bounds(inner);
  return (x, z) => (x < west || x > east || z < north || z > south ? 0 : heightAt(x, z));
}

/** Height of the land around as it is drawn: two triangles to a cell, but for those along the edge. */
export function surfaceHeight({ cols, rows, cell, x0, z0, h, beside }, x, z) {
  const u = (x - x0) / cell, v = (z - z0) / cell, c = Math.min(Math.max(u | 0, 0), cols - 2), r = Math.min(Math.max(v | 0, 0), rows - 2);
  const fu = u - c, fv = v - r, i = r * cols + c, a = h[i], b = h[i + 1], d = h[i + cols], e = h[i + cols + 1];
  return (beside(x, z) ?? (fu + fv < 1 ? a + (b - a) * fu + (d - a) * fv : e + (d - e) * (1 - fu) + (b - e) * (1 - fv))) - DOWN;
}

/**
 * The triangles of the land around: corners and index. The city's grid is left out, and so is the water that lies lower than the ground,
 * as in the city. add(x, z, y) makes a corner and returns its number. Stops now and then, so that the game can go on in between; what it
 * returns in the end is the index.
 */
export function* ringTriangles(ring, inner, add) {
  const { cols, rows, cell, x0, z0, rivers } = ring, [west, north, east, south] = bounds(inner), idx = [];
  const at = (x, z) => add(x, z, surfaceHeight(ring, x, z) + DOWN - ring.down(x, z)), shared = new Map();
  const corner = (x, z) => { const key = (z - z0) * 1e5 + x - x0; let i = shared.get(key); if (i === undefined) shared.set(key, i = at(x, z)); return i; };
  const piece = (...p) => {
    const [k, l, m, n] = [0, 2, 4, 6].map((j) => at(p[j], p[j + 1]));
    idx.push(k, n, l, l, n, m);
  };
  for (let r = 0; r < rows - 1; r++, yield) for (let c = 0; c < cols - 1; c++) {
    const x = x0 + c * cell, z = z0 + r * cell;
    if (x >= west && x < east && z >= north && z < south) continue;
    const n = x >= west - cell && x <= east && z >= north - cell && z <= south ? STEPS : 1, d = cell / n;
    for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
      const [ax, az, bx, bz] = [x + k * d, z + j * d, x + (k + 1) * d, z + (j + 1) * d], whole = [ax, az, bx, az, bx, bz, ax, bz];
      if (rivers.cut(whole, piece)) continue;
      const down = corner(ax, bz), right = corner(bx, az);
      idx.push(corner(ax, az), down, right, right, down, corner(bx, bz));
    }
  }
  // The wall under the joint, seen from the city.
  const wall = (ax, az, bx, bz) => {
    const y = (x, z) => inner.heightAt(x, z) - ring.down(x, z), on = (t) => [ax + (bx - ax) * t, az + (bz - az) * t], n = STEPS * 2;
    for (let k = 0; k < n; k++) {
      const p = on(k / n), q = on((k + 1) / n);
      if ([p, on((k + 0.5) / n), q].some(([x, z]) => rivers.wet(x, z))) continue;
      const [a, b] = [add(...p, y(...p)), add(...q, y(...q))], [c, d] = [add(...p, y(...p) - SKIRT), add(...q, y(...q) - SKIRT)];
      idx.push(a, c, b, b, c, d);
    }
  };
  for (let x = west; x < east; x += cell, yield) { wall(x, north, x + cell, north); wall(x + cell, south, x, south); }
  for (let z = north; z < south; z += cell, yield) { wall(west, z + cell, west, z); wall(east, z, east, z + cell); }
  return idx;
}

/**
 * The city's ground goes on level for some way beyond its height grid. Folds that down into a skirt, which hides the joint.
 * a: its corners, x y z each. Returns whether any has moved.
 */
export function foldApron(a, inner) {
  const [west, north, east, south] = bounds(inner);
  let some = false;
  for (let i = 0; i < a.length; i += 3) {
    const x = Math.min(Math.max(a[i], west), east), z = Math.min(Math.max(a[i + 2], north), south), far = Math.max(Math.abs(x - a[i]), Math.abs(z - a[i + 2]));
    if (!far) continue;
    a[i] = x; a[i + 2] = z;
    if (far > OVER) a[i + 1] -= SKIRT;
    some = true;
  }
  return some;
}
