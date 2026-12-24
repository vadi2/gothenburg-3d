// Bushes under the trees of woods that photos show to be green down to the ground (docs/reference/skansen-kronan.md): hazel, elder, rowan
// and young maples, in clumps. The outlines are read off the photos; the single bushes are invented. Rows for yards.js, placed by place.js.
import { inside } from './park.js';

// x, z pairs, m. The trees between them: HILLS, THICKETS and SLOPE in pipeline/build_trees.py, the same outlines.
const WOODS = [
  [-700, 1078, -683, 1079, -655, 1119, -629, 1132, -590, 1215, -618, 1222, -606, 1270, -619, 1259, -615, 1293, -642, 1291, -650, 1255, -655, 1233, -664, 1200, -673, 1180, -690, 1160, -705, 1130], // Skansen Kronan, towards Haga
  // Eriksberg: birch, willow and bushes between the roads (docs/reference/eriksberg.md)
  [-2915, 323, -2925, 294, -2935, 274, -2940, 262, -2942, 247, -2938, 226, -2958, 226, -2964, 246, -2958, 256, -2952, 266, -2942, 288, -2929, 322, -2917, 350],
  [-2860, 373, -2879, 340, -2905, 331, -2915, 329, -2917, 350, -2902, 357, -2868, 379],
  [-2881, 315, -2890, 318, -2898, 300, -2907, 286, -2915, 270, -2922, 258, -2926, 247, -2927, 228, -2918, 228, -2916, 248, -2909, 265, -2900, 281, -2892, 295],
  [-2840, 358, -2861, 342, -2876, 334, -2874, 341, -2858, 366, -2844, 388, -2833, 388],
  [-2961, 340, -2976, 331, -2979, 310, -2972, 310, -2965, 328],
  [-2970, 286, -2981, 286, -2981, 272, -2977, 258, -2969, 260, -2968, 276],
  // Slottsskogen, the slope behind Plikta, on both sides of the steps
  [-1283, 1926, -1272, 1980, -1290, 1979, -1310, 1969, -1316, 1958, -1303, 1950, -1297, 1938, -1290, 1926],
  [-1271, 1993, -1290, 1987, -1277, 2001, -1266, 2020, -1253, 2008, -1262, 1998],
];
// Lilac left to grow, in the cathedral's yard: along the gravel to its front, and round the church (docs/reference/landmarks-compared.md).
const LILACS = [
  [-162, 293, -151, 292, -143, 290, -133, 286, -124, 285, -118, 285, -118, 277, -132, 280, -162, 289], // north of the gravel
  [-173, 298.5, -154, 301.5, -150, 303.5, -149.5, 310, -160, 334, -163, 334, -169, 317], // south of it
  [-141, 312, -138, 310.5, -128, 317.5, -122, 318.5, -119.5, 320, -119, 328, -133, 332, -154, 338], // between it and Kyrkogatan
  [-105, 317.5, -96, 320, -90, 322, -116, 329, -116, 319], // under the south wall
  [-85, 269, -74, 275, -66, 274, -58, 269, -62, 262], // by the choir
];
const LILAC = 2.7; // m between them
const STEP = 3.4, LEN = 2.6; // m between places, and along a row of two bushes
// Linear, dark: they stand in shade.
const SORTS = [
  { tint: [0.13, 0.24, 0.07], h: 2.2, wide: 1.5 }, { tint: [0.17, 0.29, 0.085], h: 1.5, wide: 1.35 }, { tint: [0.11, 0.2, 0.065], h: 2.8, wide: 1.6 }, { tint: [0.2, 0.31, 0.1], h: 1.1, wide: 1.2 },
];
const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** Generator. Adds the bushes. */
export function* placeThickets({ free, crowded, add }) {
  for (const ring of LILACS) {
    const xs = ring.filter((_, i) => !(i % 2)), zs = ring.filter((_, i) => i % 2);
    for (let z = Math.min(...zs); z < Math.max(...zs); z += LILAC) {
      for (let x = Math.min(...xs); x < Math.max(...xs); x += LILAC) {
        const px = x + hash(x, z, 81) * 1.2, pz = z + hash(x, z, 82) * 1.2, wide = 2.8 + 0.8 * hash(x, z, 83);
        if (!inside(ring, px, pz) || !free(px, pz, 0.4 + wide * 0.4) || crowded(px, pz, 1.7)) continue;
        if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => !free(px + i * wide * 0.45, pz + j * wide * 0.45, 0.3))) continue; // nothing in its branches
        // Mostly lilac, some hazel and mock orange; taller than a person.
        const kin = hash(x, z, 84);
        Object.assign(add(px, pz, 1, 0, 1.2, 'bush', 'thicket', kin < 0.6 ? 0.05 : kin < 0.8 ? 0.2 : 0.35, 2.4 + 1.1 * hash(x, z, 85)), { wide, rot: 6.283 * hash(x, z, 86) });
      }
      yield;
    }
  }
  for (const ring of WOODS) {
    const xs = ring.filter((_, i) => !(i % 2)), zs = ring.filter((_, i) => i % 2);
    for (let z = Math.min(...zs); z < Math.max(...zs); z += STEP) {
      for (let x = Math.min(...xs); x < Math.max(...xs); x += STEP) {
        const px = x + hash(x, z, 71) * STEP, pz = z + hash(x, z, 72) * STEP;
        // Clumps of one sort some 8 m wide; a third of a wood stays open to look and walk through.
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
