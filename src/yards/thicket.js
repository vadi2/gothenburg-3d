// Bushes under the trees of woods that photos show to be green down to the ground (docs/reference/skansen-kronan.md): hazel, elder, rowan
// and young maples, in clumps. The outlines are read off the photos; the single bushes are invented. Rows for yards.js, placed by place.js.
import { inside } from './park.js';
import { BUSHES } from '../bridges/frihamnen-shore.js';

// x, z pairs, m. The trees between them: HILLS, THICKETS and SLOPE in pipeline/build_trees.py, the same outlines; Bratteråsberget's two edges are strips inside MIXED there.
const WOODS = [
  [-700, 1078, -683, 1079, -655, 1119, -629, 1132, -590, 1215, -618, 1222, -609, 1234, -601, 1270, -619, 1259, -615, 1293, -642, 1291, -650, 1255, -655, 1233, -664, 1200, -673, 1180, -690, 1160, -705, 1130], // Skansen Kronan, towards Haga
  // Eriksberg: birch, willow and bushes between the roads (docs/reference/eriksberg.md)
  [-2915, 323, -2925, 294, -2935, 274, -2940, 262, -2942, 247, -2938, 226, -2958, 226, -2964, 246, -2958, 256, -2952, 266, -2942, 288, -2929, 322, -2917, 350],
  [-2860, 373, -2879, 340, -2905, 331, -2915, 329, -2917, 350, -2902, 357, -2868, 379],
  [-2881, 315, -2890, 318, -2898, 300, -2907, 286, -2915, 270, -2922, 258, -2926, 247, -2927, 228, -2918, 228, -2916, 248, -2909, 265, -2900, 281, -2892, 295],
  [-2840, 358, -2861, 342, -2876, 334, -2874, 341, -2858, 366, -2844, 388, -2833, 388],
  [-2961, 340, -2976, 331, -2979, 310, -2972, 310, -2965, 328],
  [-2970, 286, -2981, 286, -2981, 272, -2977, 258, -2969, 260, -2968, 276],
  // The hill under Masthuggskyrkan, read off the city's aerial photo of 2025: closed down both flanks
  [-1838, 1088, -1820, 1084, -1806, 1090, -1800, 1100, -1796, 1115, -1797, 1145, -1802, 1158, -1804, 1175, -1800, 1190, -1802, 1200, -1818, 1196, -1822, 1188, -1826, 1172, -1826, 1132, -1831, 1112, -1838, 1105],
  [-1778, 962, -1770, 968, -1757, 979, -1746, 988, -1730, 1000, -1712, 1006, -1706, 1012, -1707, 1030, -1720, 1034, -1746, 1036, -1753, 1020, -1752, 1003, -1762, 1000, -1764, 1010, -1776, 1010, -1780, 1000, -1781, 985],
  [-1833, 968, -1822, 972, -1818, 985, -1825, 1000, -1832, 1004],
  [-1838, 1052, -1826, 1052, -1822, 1066, -1812, 1064, -1806, 1072, -1804, 1088, -1820, 1084, -1828, 1076, -1838, 1074],
  [-1752, 1156, -1744, 1157, -1740, 1168, -1743, 1180, -1750, 1178, -1753, 1168],
  [-1672, 1095, -1661, 1095, -1659, 1126, -1668, 1126, -1671, 1110],
  // Slottsskogen, the slope behind Plikta, on both sides of the steps
  [-1283, 1926, -1272, 1980, -1290, 1979, -1310, 1969, -1316, 1958, -1303, 1950, -1297, 1938, -1290, 1926],
  [-1271, 1993, -1290, 1987, -1277, 2001, -1266, 2020, -1253, 2008, -1262, 1998],
  // Bratteråsberget: its edges along the roads, and between the rocks of its south end
  [-3154, 274, -3161, 293, -3142, 302, -3126, 336, -3122, 368, -3132, 372, -3137, 340, -3152, 312, -3170, 296, -3165, 276],
  [-3175, 238, -3205, 254, -3250, 285, -3264, 296, -3277, 313, -3273, 325, -3262, 316, -3244, 297, -3200, 266, -3178, 252],
  [-3216, 446, -3205, 466, -3191, 466, -3191, 483, -3196, 500, -3213, 499, -3218, 472],
  ...BUSHES, // the bank in Frihamnen
];
// On top of the hill under Masthuggskyrkan: low bushes in the hollows between the bare ridges, without trees of their own. The same outlines as HOLLOWS in pipeline/build_trees.py.
const HOLLOWS = [
  [-1779, 1047, -1768, 1050, -1767, 1066, -1777, 1064],
  [-1761, 1064, -1753, 1064, -1751, 1079, -1759, 1080],
  [-1801, 1016, -1794, 1016, -1792, 1034, -1800, 1040],
  [-1713, 1098, -1704, 1098, -1705, 1116, -1712, 1116],
  [-1711, 1142, -1704, 1142, -1703, 1160, -1711, 1164],
  [-1700, 1167, -1691, 1172, -1686, 1182, -1692, 1187, -1701, 1177],
  [-1799, 1056, -1788, 1053, -1785, 1064, -1796, 1072],
  [-1728, 1040, -1712, 1040, -1700, 1052, -1706, 1062, -1722, 1052],
  [-1800, 1176, -1786, 1172, -1770, 1176, -1772, 1184, -1788, 1184, -1798, 1192],
];
// Banks grown over with low brush, read off the city's aerial photo of 2025, without trees of their own.
const BANKS = [
  // Eriksberg, the strip in the middle of the street: beside and between its two straight walks
  [-3559, 833, -3558.2, 833, -3538.8, 929, -3548.6, 929], [-3556, 826, -3546.5, 826, -3543.2, 899, -3542.6, 903], [-3543.8, 815, -3542.6, 815, -3539.8, 846, -3533.2, 925, -3535.5, 925, -3539.6, 903],
  // Vasaparken, the steep edge above the cars parked on Götabergsgatan
  [358, 966, 366, 966.5, 383, 988, 399, 1006, 412, 1023, 423, 1040, 418, 1042, 405, 1030, 392, 1015, 378, 997, 366, 984],
  // Molinsgatan, along the top of the wall below the university house
  [362, 1242.5, 367, 1242, 373, 1253, 374.5, 1262, 371, 1261.5, 366.5, 1251.5], [380, 1275.5, 383.5, 1274, 387, 1284, 391, 1296, 392.5, 1301.5, 389, 1296, 383.5, 1284],
  // Plejadgatan, Lindholmen (docs/reference/lindholmen-wooden-streets.md): on both sides of the long stair, and below the houses
  [-1951, 203.5, -1943, 208.5, -1953, 217, -1961, 221, -1960, 212],
  [-1943, 143, -1931, 141, -1929, 150, -1936, 162, -1942, 172, -1947, 179, -1954, 179, -1952, 172, -1946, 162, -1942, 152],
];
// Between that street and the long hall: evergreen, close and even
const EVERGREEN = [[-3291.8, 559.2, -3288, 559.4, -3283.6, 563, -3281.4, 568, -3281.4, 573.4, -3283.6, 577, -3287.2, 578, -3291.6, 575.8, -3295.2, 571.4, -3296.6, 566.6, -3295.4, 562], // the roundabout at Eriksberg
  [-1949, 200, -1941, 203.5, -1934, 196, -1927, 182, -1921, 172, -1916, 160, -1909, 145.5, -1912, 146, -1922, 161, -1932, 174, -1942, 190]];
// Lilac left to grow, in the cathedral's yard: along the gravel to its front, and round the church (docs/reference/landmarks-compared.md).
const LILACS = [
  [-164, 290, -163, 285, -158, 281.5, -153.5, 284, -153.5, 291, -158, 294, -163, 294], // north of the gravel
  [-154, 293.8, -154, 291.4, -146, 290.6, -135, 290.4, -138.5, 293.6],
  [-150, 288, -140, 288.5, -131, 285.5, -126, 280, -125.5, 276.5, -131, 276, -139, 279, -140, 284],
  [-158, 299, -150, 300.5, -148.5, 305, -150, 316, -158, 317, -157, 306], // south of it
  [-147, 304.5, -141, 308.5, -138, 314, -138, 322, -146, 330, -152, 331, -150, 317],
  [-126, 314, -121, 313.5, -119.5, 319, -126, 321.8],
  [-80, 266, -78, 261, -73, 259.5, -68, 261.5, -67.5, 266, -71, 268.5, -76, 268.5], // by the choir
];
const BY_HAND = [...WOODS, ...HOLLOWS, ...BANKS, ...EVERGREEN]; // the outlines read off the photo by eye go before those of pipeline/slope_soil.py
const CLINGING = WOODS[0]; // Skansberget: here every other bush may stand on rock as well, mapped or steep, and on BANKS and EVERGREEN all may. Elsewhere none does
const LILAC = 2.7; // m between them
const STEP = 3.4, LEN = 2.6; // m between places, and along a row of two bushes
// Linear, dark: they stand in shade.
const SORTS = [
  { tint: [0.13, 0.24, 0.07], h: 2.2, wide: 1.5 }, { tint: [0.17, 0.29, 0.085], h: 1.5, wide: 1.35 }, { tint: [0.11, 0.2, 0.065], h: 2.8, wide: 1.6 }, { tint: [0.2, 0.31, 0.1], h: 1.1, wide: 1.2 },
];
const CLOSED = new Set([...WOODS.slice(1, 7), ...BANKS]); // no gaps to walk through: Eriksberg's thickets and the banks
const TIGHT = 2.3; // m between places there
const IVY = [0.11, 0.2, 0.07]; // dark, evergreen
const SUNNY = SORTS.map((s) => ({ ...s, tint: s.tint.map((v) => v * 1.4), h: s.h * 0.8 })); // on an open bank
const LOW = [{ ...SORTS[1], h: 0.9 }, { ...SORTS[3], h: 0.6 }];
const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** Generator. Adds the bushes. brush: overgrown slopes in the inner city, soil.json. */
export function* placeThickets({ brush, free, crowded, add }) {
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
  for (const ring of EVERGREEN) {
    const xs = ring.filter((_, i) => !(i % 2)), zs = ring.filter((_, i) => i % 2);
    for (let z = Math.min(...zs); z < Math.max(...zs); z += 1.1) {
      for (let x = Math.min(...xs); x < Math.max(...xs); x += 1.1) {
        const px = x + hash(x, z, 91) * 0.6, pz = z + hash(x, z, 92) * 0.6, a = hash(x, z, 93) * Math.PI;
        if (inside(ring, px, pz) && free(px, pz, 0.6, true) && !crowded(px, pz, 0.75)) add(px, pz, Math.sin(a), Math.cos(a), 1.6, 'shrubs', 'thicket', 0, 0.9 + 0.4 * hash(x, z, 94)).tint = IVY;
      }
    }
    yield;
  }
  const found = new Map(brush.map(({ r }) => { const [ring, ...holes] = r.map((flat) => flat.map((v, i) => (i % 2 ? -v : v) / 10)); return [ring, holes]; }));
  for (const ring of [...WOODS, ...HOLLOWS, ...BANKS, ...found.keys()]) {
    const holes = found.get(ring);
    const sorts = HOLLOWS.includes(ring) ? LOW : holes || BANKS.includes(ring) ? SUNNY : SORTS, closed = CLOSED.has(ring), steep = BANKS.includes(ring), step = closed ? TIGHT : STEP;
    const xs = ring.filter((_, i) => !(i % 2)), zs = ring.filter((_, i) => i % 2);
    for (let z = Math.min(...zs); z < Math.max(...zs); z += step) {
      for (let x = Math.min(...xs); x < Math.max(...xs); x += step) {
        const px = x + hash(x, z, 71) * step, pz = z + hash(x, z, 72) * step;
        // Clumps of one sort some 8 m wide; a third of a wood stays open to look and walk through, but where it is CLOSED.
        const cx = Math.floor(px / 8), cz = Math.floor(pz / 8);
        if (!inside(ring, px, pz) || (!closed && hash(cx, cz, 73) < 0.3)) continue;
        if (holes && [...holes, ...BY_HAND].some((r) => inside(r, px, pz))) continue;
        const sort = sorts[Math.floor(hash(cx, cz, 74) * 0.999 * sorts.length)], a = hash(x, z, 75) * Math.PI, dx = Math.sin(a), dz = Math.cos(a);
        const cling = steep || (ring === CLINGING && hash(px, pz, 78) < 0.5);
        if ([-1, 0, 1].some((q) => !free(px + dx * q, pz + dz * q, (steep ? 0.2 : 0.6) + sort.wide * 0.5, cling) || crowded(px + dx * q, pz + dz * q, steep ? 0.9 : closed ? 1.1 : 1.5))) continue;
        Object.assign(add(px, pz, dx, dz, LEN, 'wild', 'thicket', hash(px, pz, 76), sort.h * (0.8 + 0.4 * hash(px, pz, 77))), { tint: sort.tint, wide: sort.wide });
      }
      yield;
    }
  }
}
