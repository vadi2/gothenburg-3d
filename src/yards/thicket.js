// Bushes under the trees of woods that photos show to be green down to the ground (docs/reference/skansen-kronan.md): hazel, elder, rowan
// and young maples, in clumps. The outlines are read off the photos; the single bushes are invented. Rows for yards.js, placed by place.js.
import { inside } from './park.js';

// x, z pairs, m. The trees between them: HILLS in pipeline/build_trees.py, the same outline.
const WOODS = [
  [-700, 1078, -683, 1079, -655, 1119, -629, 1132, -590, 1215, -618, 1222, -606, 1270, -619, 1259, -615, 1293, -642, 1291, -650, 1255, -655, 1233, -664, 1200, -673, 1180, -690, 1160, -705, 1130], // Skansen Kronan, towards Haga
];
const STEP = 3.4, LEN = 2.6; // m between places, and along a row of two bushes
// Linear, dark: they stand in shade.
const SORTS = [
  { tint: [0.13, 0.24, 0.07], h: 2.2, wide: 1.5 }, { tint: [0.17, 0.29, 0.085], h: 1.5, wide: 1.35 }, { tint: [0.11, 0.2, 0.065], h: 2.8, wide: 1.6 }, { tint: [0.2, 0.31, 0.1], h: 1.1, wide: 1.2 },
];
const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** Generator. Adds the bushes. */
export function* placeThickets({ free, crowded, add }) {
  for (const ring of WOODS) {
    const xs = ring.filter((_, i) => !(i % 2)), zs = ring.filter((_, i) => i % 2);
    for (let z = Math.min(...zs); z < Math.max(...zs); z += STEP) {
      for (let x = Math.min(...xs); x < Math.max(...xs); x += STEP) {
        const px = x + hash(x, z, 71) * STEP, pz = z + hash(x, z, 72) * STEP;
        // Clumps of one sort some 8 m wide; a third of the wood stays open to look and walk through.
        const cx = Math.floor(px / 8), cz = Math.floor(pz / 8);
        if (!inside(ring, px, pz) || hash(cx, cz, 73) < 0.3) continue;
        const sort = SORTS[Math.floor(hash(cx, cz, 74) * 0.999 * SORTS.length)], a = hash(x, z, 75) * Math.PI, dx = Math.sin(a), dz = Math.cos(a);
        if ([-1, 0, 1].some((q) => !free(px + dx * q, pz + dz * q, 0.6 + sort.wide * 0.5) || crowded(px + dx * q, pz + dz * q, 1.5))) continue;
        Object.assign(add(px, pz, dx, dz, LEN, 'wild', 'thicket', hash(px, pz, 76), sort.h * (0.8 + 0.4 * hash(px, pz, 77))), { tint: sort.tint, wide: sort.wide });
      }
      yield;
    }
  }
}
