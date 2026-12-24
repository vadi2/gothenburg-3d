// What grows in the courtyards of the inner city: lilac and hazel at the edges of the lawns, and here and there a strip of shrubs along
// a wall. The yards are the areas marked `yard` in landuse.json; what grows in them is invented, always the same. Rows for yards.js, placed by place.js.
import { flatToXZArray, pointInRing } from '../core/geo.js';
import { wallEdges } from './courts.js';

const LAWN = 25, PER = 90; // m2: the smallest lawn with a bush, and the lawn for each further bush
const MOST = 4, TRIES = 8;
const FROM_WALL = 1;       // m from the wall to the middle of a strip
const IN_FRONT = [0.6, 1.8, 3, 4]; // m from the middle of a strip at which there must be no house
const ROUND = [0, 1, 2, 3, 4, 5, 6, 7].map((q) => [Math.cos(q * 0.785), Math.sin(q * 0.785)]);
const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** Generator. free, crowded, along, add: those of place.js; blocked(x, z): is there a house? */
export function* placeCourtPlants(landuse, { free, crowded, along, add, blocked }) {
  for (const l of landuse) {
    if (!l.yard || l.yard === 3) continue; // 3: strips of grass outside the yards
    yield;
    const ring = flatToXZArray(l.r[0]), [x0, z0] = ring, luck = (q) => hash(x0, z0, q), { edges, size } = wallEdges(ring, blocked);
    if (l.c === 'court') {
      if (luck(61) < 0.35) continue; // nobody in this yard has green fingers
      for (const e of edges) {
        if (e.long < 3.4 || hash(e.x, e.z, 62) < 0.5) continue;
        const { nx, nz } = e, off = FROM_WALL - e.wall, h = 0.65 + 0.4 * luck(63);
        // A wall behind all of it, and room to pass in front: some yards have a way in of four metres.
        const fits = (x, z) => free(x, z, 0.8, 0, true) && blocked(x - nx * 1.5, z - nz * 1.5) && IN_FRONT.every((d) => !blocked(x + nx * d, z + nz * d)) && !crowded(x, z, 1.4);
        along(e.x + nx * off, e.z + nz * off, e.dx, e.dz, 0.3, e.long - 0.3, fits,
          (x, z, len) => add(x, z, e.dx, e.dz, len, 'shrubs', 'court', hash(x, z, 64), h));
      }
      continue;
    }
    if (size < LAWN) continue;
    const kin = luck(65) < 0.65 ? 0.05 : luck(66) * 0.7; // most yards have lilac, the others one of the rest but the red ones, see BUSHES in yards.js
    for (let i = 0, n = Math.min(MOST, 1 + Math.floor(size / PER)); i < n; i++) for (let t = 0; t < TRIES; t++) {
      // From a corner of the lawn a little inwards: bushes stand at its edge.
      const h = (q) => hash(x0 + i * 7.3, z0 + t * 3.1, q), k = 2 * Math.floor(h(67) * 0.999 * ring.length / 2), a = 6.283 * h(68), wide = 2 + 0.9 * h(69);
      const x = ring[k] + 1.3 * Math.cos(a), z = ring[k + 1] + 1.3 * Math.sin(a), r = wide * 0.5 + 0.2;
      if (!pointInRing(x, z, ring) || !free(x, z, 0.4 + wide * 0.4) || crowded(x, z, 2.2) || ROUND.some(([c, s]) => blocked(x + c * r, z + s * r) || !free(x + c * r * 0.8, z + s * r * 0.8, 0.3, 0, true))) continue;
      Object.assign(add(x, z, 1, 0, 1.2, 'bush', 'court', kin, wide * (0.95 + 0.3 * h(70))), { wide, rot: a });
      break;
    }
  }
}
