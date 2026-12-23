// How much sky each place in a street sees, and how much light the houses and the ground around it pass on, worked out from a map
// of heights: roofs and ground, one number per square metre. Runs in a worker (worker-street-light.js) and in Node.
// Checked against Cycles, which follows every ray through the real geometry: docs/blender.md.
//
// A cell looks in 16 directions. In each, the highest thing gives the angle below which there is no sky, and the first thing in
// the way is the wall opposite, lit by the sky and perhaps by the sun, or in the shade.

const DIRECTIONS = 16, STEPS = [0.7, 1.5, 2.5, 3.5, 5, 6.5, 8, 10, 12.5, 15.5, 19, 23, 28, 34, 41, 50];
/** m: how far a cell looks, so how much wider the map must be than the grid. */
export const REACH = 50;
const WALL = 0.36, GROUND = 0.3; // part of the light that an average facade and paving send back

// Deep inside a house one only gets to be in a gateway, whose colours are already as dark as such a place is: the even light.
const INSIDE = [0.45 * 255, 128, 0.6 * 255, 128];

/** Light on an upright surface from the part of the view above the angle with this tangent, for one direction. 0.5: from the horizon up. */
const above = (t) => (Math.PI / 2 - Math.atan(t) - t / (1 + t * t)) / Math.PI;

/**
 * heights: Float32Array, `width` * `depth` metres, z after x: the top of whatever stands there. ground: the same without houses.
 * grid: { nx, ny, nz, cell, high, base }: its corner lies REACH metres inside the map, `base` is its lowest height.
 * sun: { x, y, z }, the direction to it.
 * Returns { sky, sun }: Uint8Array with 4 numbers per cell (x, then z, then y): for a surface that looks towards n, the light is
 * even + slope . n. sky: times the light of an open sky. sun: times that of the sun straight on. Scaled by SCALE.
 */
export const SCALE = { sky: 1, sun: 3 };
export function solve({ heights: H, ground: G, width, depth, grid, sun }) {
  const { nx, ny, nz, cell, high, base } = grid, cells = nx * ny * nz;
  const shade = shadeTops(H, width, depth, sun);
  const seen = new Float32Array(cells * 6), back = new Float32Array(cells * 6), solid = new Uint8Array(cells);
  const at = (x, z) => Math.min(depth - 1, Math.max(0, z | 0)) * width + Math.min(width - 1, Math.max(0, x | 0));
  const dirs = Array.from({ length: DIRECTIONS }, (_, i) => { const a = ((i + 0.5) * 2 * Math.PI) / DIRECTIONS; return [Math.cos(a), Math.sin(a)]; });
  // For a wall that faces along an axis: what each direction adds. Together 1.
  const weight = dirs.map(([x, z]) => [x, -x, z, -z].map((c) => Math.max(0, c)));
  const whole = weight.reduce((n, w) => n + w[0], 0);
  const top = new Float32Array(STEPS.length), foot = new Float32Array(STEPS.length), dark = new Float32Array(STEPS.length);
  for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) {
    const x = REACH + (i + 0.5) * cell, z = REACH + (k + 0.5) * cell, here = H[at(x, z)], floor = G[at(x, z)], column = k * nx + i;
    for (let j = 0; j < ny; j++) if (base + (j + 0.5) * high < here) solid[j * nx * nz + column] = 1;
    // Is the ground around here in the sun?
    let sunny = 0;
    for (let dz = -1; dz < 2; dz++) for (let dx = -1; dx < 2; dx++) { const q = at(x + dx * 2, z + dz * 2); sunny += H[q] < G[q] + 1 && shade[q] <= G[q] + 0.3 ? 1 / 9 : 0; }
    const sunGround = sunny * Math.max(0, sun.y);
    for (let d = 0; d < DIRECTIONS; d++) {
      const [dx, dz] = dirs[d], w = weight[d];
      for (let s = 0; s < STEPS.length; s++) { const q = at(x + dx * STEPS[s], z + dz * STEPS[s]); top[s] = H[q]; foot[s] = G[q]; dark[s] = shade[q]; }
      const facing = Math.max(0, -(dx * sun.x + dz * sun.z)); // the wall opposite looks back at us
      for (let j = 0; j < ny; j++) {
        const c = j * nx * nz + column;
        if (solid[c]) continue;
        const y = base + (j + 0.5) * high;
        let tan = 0, first = -1;
        for (let s = 0; s < STEPS.length; s++) {
          const t = (top[s] - y) / STEPS[s];
          if (t > tan) tan = t;
          if (first < 0 && t > 0) first = s;
        }
        const o = c * 6, side = above(tan) / 0.5; // of what the upper half could give
        seen[o + 4] += 1 / (1 + tan * tan) / DIRECTIONS;
        let wall = 0, wallSun = 0, floorPart = 1;
        if (first >= 0) {
          const f = foot[first], down = Math.max(0, y - f) / STEPS[first];
          floorPart = above(down) / 0.5;
          wall = 1;
          // The part of that wall we mostly see lies about as high as we are, and up to its top.
          const mid = Math.min(top[first], y + 0.35 * (top[first] - y));
          wallSun = facing > 0 ? facing * Math.min(1, Math.max(0, (mid - dark[first] + 1) / 2)) : 0;
        }
        const wallShare = (0.5 * (1 - side) + 0.5 * (1 - floorPart) * wall);
        for (let a = 0; a < 4; a++) {
          if (!w[a]) continue;
          const part = w[a] / whole;
          seen[o + a] += 0.5 * side * part;
          back[o + a] += part * (wallShare * WALL * wallSun + 0.5 * floorPart * GROUND * sunGround);
        }
        const upWall = 1 - 1 / (1 + tan * tan); // for a surface that looks up, the rest of the sky is walls
        back[o + 4] += (upWall * WALL * wallSun) / DIRECTIONS;
      }
    }
  }
  // Light that has been sent back once: from the sky on the walls and the ground around, about as much as falls on this place.
  const sky = new Uint8Array(cells * 4), sunBack = new Uint8Array(cells * 4);
  const s6 = new Float32Array(cells * 6), b6 = new Float32Array(cells * 6);
  for (let c = 0; c < cells; c++) {
    if (solid[c]) continue;
    const o = c * 6, up = seen[o + 4], round = (seen[o] + seen[o + 1] + seen[o + 2] + seen[o + 3]) / 4;
    const again = 1 / (1 - WALL * (1 - up) * 0.9); // and again
    const down = 0.18 * up;
    for (let a = 0; a < 4; a++) {
      s6[o + a] = seen[o + a] + again * ((0.5 - seen[o + a]) * WALL * (round + 0.05) * 0.8 + 0.3 * down);
      b6[o + a] = again * back[o + a];
    }
    const wallsSun = (back[o] + back[o + 1] + back[o + 2] + back[o + 3]) / 4;
    s6[o + 4] = up + again * (1 - up) * WALL * (round + 0.05);
    b6[o + 4] = again * back[o + 4];
    s6[o + 5] = again * down; b6[o + 5] = again * wallsSun * 2;
  }
  spread(s6, b6, solid, nx, ny, nz);
  for (let c = 0; c < cells; c++) {
    const o = c * 6;
    if (solid[c] === 1) { sky.set(INSIDE, c * 4); sunBack.set([0, 128, 128, 128], c * 4); continue; }
    pack(s6, o, SCALE.sky, sky, c * 4); pack(b6, o, SCALE.sun, sunBack, c * 4);
  }
  return { sky, sun: sunBack };
}

function pack(v, o, scale, out, at) {
  const byte = (n) => Math.max(0, Math.min(255, Math.round(n * 255)));
  out[at] = byte(((v[o] + v[o + 1] + v[o + 2] + v[o + 3] + v[o + 4] + v[o + 5]) / 6) * scale);
  out[at + 1] = byte(((v[o] - v[o + 1]) / 4) * scale + 0.5);
  out[at + 2] = byte(((v[o + 4] - v[o + 5]) / 4) * scale + 0.5);
  out[at + 3] = byte(((v[o + 2] - v[o + 3]) / 4) * scale + 0.5);
}

/** Up to which height each place lies in the shade of something towards the sun. */
function shadeTops(H, width, depth, sun) {
  const out = new Float32Array(H.length).fill(-1e4);
  if (sun.y <= 0.02) return out.fill(1e4);
  const flat = Math.hypot(sun.x, sun.z), dx = sun.x / flat, dz = sun.z / flat, drop = sun.y / flat;
  const far = Math.min(150, 40 / drop);
  for (let z = 0, q = 0; z < depth; z++) for (let x = 0; x < width; x++, q++) {
    let most = -1e4;
    for (let s = 1.5; s < far; s *= 1.12) {
      const px = (x + 0.5 + dx * s) | 0, pz = (z + 0.5 + dz * s) | 0;
      if (px < 0 || pz < 0 || px >= width || pz >= depth) break;
      const h = H[pz * width + px] - s * drop;
      if (h > most) most = h;
    }
    out[q] = most;
  }
  return out;
}

/** Two cells deep into walls and the ground goes the light in front of them, so that a lookup on a wall does not mix in darkness. */
function spread(a, b, solid, nx, ny, nz) {
  const step = [1, -1, nx, -nx, nx * nz, -nx * nz];
  for (let round = 0; round < 2; round++) {
    const mark = [];
    for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) {
      const c = (j * nz + k) * nx + i;
      if (solid[c] !== 1) continue;
      let n = 0;
      for (let s = 0; s < 6; s++) {
        if ((s === 0 && i === nx - 1) || (s === 1 && !i) || (s === 2 && k === nz - 1) || (s === 3 && !k) || (s === 4 && j === ny - 1) || (s === 5 && !j)) continue;
        const e = c + step[s];
        if (solid[e] === 1 || solid[e] === 3 + round) continue;
        for (let v = 0; v < 6; v++) { a[c * 6 + v] += a[e * 6 + v]; b[c * 6 + v] += b[e * 6 + v]; }
        n++;
      }
      if (!n) continue;
      for (let v = 0; v < 6; v++) { a[c * 6 + v] /= n; b[c * 6 + v] /= n; }
      solid[c] = 3 + round; // known, but not to its neighbours in this round
      mark.push(c);
    }
    for (const c of mark) solid[c] = 2;
  }
}
