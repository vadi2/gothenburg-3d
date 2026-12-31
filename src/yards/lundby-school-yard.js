// The yard between the two halves of Lundbyskolan, the floor of the open-air theatre, and the two yards of the preschool at Sockenvägen, after the city's aerial photo of 2025 (CC0), to about half a metre (T36).
// The low wall round the ring court, the edges and the trees are the city's survey. Which sort each thing to play on is was guessed from its shadow. See docs/reference/lundby-school.md.
import { placesOf } from './skar-play.js';
import { fencePlace } from './toltorp-school-yard.js';

const FLOOR = 1, ON_IT = 1.1, TOP = 1.2; // dm above the ground: any lower, and what the map has there shows through
const round = (x, z, r, n = 18) => Array.from({ length: n }, (_, i) => { const a = (i * 2 * Math.PI) / n; return [x + r * Math.cos(a), z + r * Math.sin(a)]; });

/** For BESIDE in features/pitches.js: surface, outline in metres, east and south, and dm above the ground. They lie on one another, and the later is seen. */
export const LUNDBY_SCHOOL_GROUND = [
  // The school: asphalt, a pale round place with five grey circles, the ring court, rubber in the east, planted islands, a path of gravel through the largest
  ['yardgrey', [[-2293.3, -1466.1], [-2262.1, -1474], [-2254.3, -1471.4], [-2247.1, -1462.1], [-2241, -1438.6], [-2285, -1427.1]], null, FLOOR],
  ['palestone', [[-2280.7, -1458.6], [-2277.1, -1460.4], [-2271.4, -1460.7], [-2266.9, -1459.3], [-2265.7, -1455.7], [-2262.9, -1452.1], [-2265.7, -1449], [-2271.4, -1448.4], [-2278.6, -1448.7], [-2281.7, -1452.1]], null, ON_IT],
  ...[[-2277.1, -1451, 2.3], [-2270, -1451.6, 2.6], [-2272.9, -1458.7, 1.7], [-2268.6, -1455.3, 1.6], [-2278.6, -1457.3, 1.7]].map(([x, z, r]) => ['yardgrey', round(x, z, r), null, TOP]),
  ['white', round(-2259.3, -1463.9, 5.7), null, ON_IT],
  ['yardgrey', round(-2259.3, -1463.9, 5), null, TOP],
  ['orange', [[-2247.1, -1459.7], [-2242.1, -1440], [-2247.1, -1436.9], [-2251.4, -1441.9], [-2255.7, -1442.9], [-2257.9, -1446.4], [-2257.1, -1453.6], [-2253.3, -1457.6]], null, ON_IT],
  ['darkbark', [[-2271.7, -1470], [-2268.6, -1471.9], [-2266, -1470], [-2266.4, -1465.7], [-2269.3, -1463.6], [-2272.1, -1465.3]], null, ON_IT],
  ['darkbark', [[-2278.6, -1439.3], [-2275, -1444.3], [-2262.9, -1444.3], [-2258.6, -1439.3], [-2260, -1435], [-2275.7, -1430.7]], null, ON_IT],
  ['sand', [[-2277.6, -1439], [-2272.9, -1440], [-2265.7, -1439.6], [-2259.1, -1440.7], [-2259.1, -1438.1], [-2264.3, -1436], [-2271.4, -1435], [-2277.1, -1435.7]], null, TOP],
  // Gravel between the stage of the open-air theatre and its rows
  ['gravel', [[-2352.4, -1814.5], ...[218, 208, 198, 188, 178, 168, 158, 148].map((d) => [-2346 + 17.2 * Math.cos((d * Math.PI) / 180), -1806.3 + 17.2 * Math.sin((d * Math.PI) / 180)]), [-2353.4, -1797.7]], null, FLOOR],
  // The preschool: slabs in the angle of the house with sand and worn soft ground on them; west of the sheds slabs, a pit of sand, turf
  ['palestone', [[-2265.6, -1867.8], [-2241.7, -1866.7], [-2240.6, -1850], [-2247.8, -1848.9], [-2263.9, -1848.3]], null, FLOOR],
  ['paleturf', [[-2263.3, -1854.4], [-2261.1, -1856.4], [-2257.2, -1856.7], [-2254.2, -1855], [-2253.9, -1848.4], [-2263.6, -1848.4]], null, ON_IT],
  ['sand', [[-2259.4, -1861.1], [-2254.4, -1861.7], [-2247.8, -1862.2], [-2244.4, -1857.8], [-2244.4, -1852.2], [-2251.1, -1851.1], [-2255.6, -1857.2]], null, ON_IT],
  ['paved', [[-2273.3, -1877.8], [-2266.7, -1881.7], [-2266.1, -1865.6], [-2265.2, -1846.7], [-2270, -1846.7], [-2270.2, -1856.9], [-2281.7, -1857.2], [-2281.7, -1866.7], [-2277.2, -1872.2]], null, FLOOR],
  ['sand', [[-2280.6, -1867.8], [-2275.3, -1871.7], [-2271.3, -1867.8], [-2272.2, -1863.3], [-2277.2, -1861.1], [-2280.3, -1864.4]], null, ON_IT],
  ['green', [[-2278.9, -1856.7], [-2270.6, -1856.7], [-2270.2, -1848.9], [-2281.7, -1848.9], [-2282.2, -1854.4]], null, ON_IT],
];

/** Middle, reach, and things as [sort, x, z, rot, luck, paint], see play-models.js. */
const PLACES = [
  [-2252, -1450, 14, [['tower', -2254.3, -1448.6, 1.3, 0.4, 2], ['logs', -2248.6, -1453.6, 0.2, 0.5, 3], ['rocker', -2250.3, -1444.3, 0.5, 0.4, 1], ['rocker', -2245.7, -1445, 1.1, 0.6, 3]]],
  [-2251, -1859, 14, [['tower', -2247.2, -1857.2, 0.7, 0.5, 1], ['logs', -2255.6, -1860.2, 0.1, 0.4, 3]]],
  [-2276, -1860, 16, [['swings', -2276, -1866.4, 0.6, 0.4, 3], ['rocker', -2278.6, -1863.4, 0.3, 0.6, 1], ['rocker', -2273.9, -1852.8, 0.9, 0.4, 2]]],
];
/** Low fences of timber round the western pit, open in the south. */
const PIT = [0.5, [[[-2280.6, -1867.8], [-2275.3, -1871.7]], [[-2275.3, -1871.7], [-2271.3, -1867.8]], [[-2271.3, -1867.8], [-2272.2, -1863.3]], [[-2280.6, -1867.8], [-2280.3, -1864.4]]]];

// The preschool on the map ends in the middle of its western pit. The yard goes on to the low wall at the foot of the wood, and so does its fence, which was put just behind the wall by guess: it does not show from above.
const MAPPED = [-2217.9, -1882.2]; // where its outline on the map starts
const TO_WALL = [[-2217.9, -1882.2], [-2220.8, -1843.6], [-2284.7, -1846.5], [-2285.5, -1848.6], [-2282, -1851.4], [-2285.4, -1860.7], [-2282.1, -1868], [-2271.5, -1880.5], [-2267.2, -1883.5], [-2265, -1885], [-2261.4, -1885.1]].flat();
// Where the outline on the map starts, and the real one. The one behind Kungsladugårdsskolan has no fence on the aerial photo of 2025; on the map it reaches into the school's yard.
const CORRECTED = [[MAPPED, TO_WALL], [[-2702.6, 2514.6], []]];
/** The outline the fence of a preschool follows: the map's, for these the real one, none where there is no fence. ring: [x0, z0, x1, z1, ...]. */
export const preschoolOutline = (ring) => CORRECTED.find(([[x, z]]) => Math.hypot(ring[0] - x, ring[1] - z) < 0.3)?.[1] ?? ring;

/** The yards as places for placePlay(). */
export const lundbySchoolPlay = (ctx) => [...placesOf(ctx, PLACES), fencePlace(-2276, -1867, 8, PIT)];
