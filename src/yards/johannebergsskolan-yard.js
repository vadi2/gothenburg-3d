// The yard of Johannebergsskolan on the hill (T51), after the city's aerial photo of 2025, to about half a metre: its ball court and a small one,
// the ground in the curved walled places, the planted bed with bicycle stands, benches. The walls themselves are the survey's (plot-edges.json), the asphalt is in pipeline/asphalt_yards.py.
// Where each thing stands is seen; which sort it is, what grows in the bed and how high the fences are is guessed. See docs/reference/johanneberg.md.
import { onGround } from './skar-play.js';
import { fencePlace } from './toltorp-school-yard.js';
import { LAWN_GROUND, LAWN_PLACES, LAWN_ROWS, disc, lowWall } from './johanneberg-lawns.js';

const SMALL = [[1028.9, 1841.5], [1031, 1839.5], [1037.7, 1849.3], [1034, 1852.2]]; // the small court
const OVER = 0.65; // dm above the ground: over the asphalt, which lies higher than other surfaces

const RING = [1097.2, 1883.9]; // the middle of the play court on the southern yard

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. */
export const JOHANNEBERG_GROUND = [
  ...LAWN_GROUND,
  ['turf', SMALL],
  // West of the school of architecture: grey-pink setts between two rows of trees, and red ones south of them.
  ['johannebergSetts', [[516, 2152], [526, 2147], [529.6, 2152], [543, 2184], [531.2, 2189.4]], null, OVER],
  ['johannebergRed', [[531.2, 2189.4], [543, 2184], [551, 2184], [550, 2192], [553, 2201.8], [542.5, 2206.5], [537, 2199]], null, OVER + 0.05],
  // The yard of electronics: planks in its sunny half.
  ['johannebergPlanks', [[723, 2117], [739.3, 2109.8], [748.7, 2129.8], [742.8, 2132.6], [741.6, 2130], [732, 2134.4]], null, OVER],
  ...[ // beds between the parked cars and the slab at 917,2339
    [[897.7, 2313.0], [900.3, 2311.9], [905.4, 2323.8], [902.8, 2324.9]],
    [[904.2, 2328.1], [906.8, 2327.0], [910.9, 2336.7], [908.3, 2337.8]],
    [[909.5, 2340.6], [912.1, 2339.5], [914.1, 2344.2], [911.5, 2345.3]],
    [[912.6, 2347.9], [915.2, 2346.8], [916.4, 2349.6], [913.8, 2350.7]], // the door between them
    [[915.0, 2353.4], [917.6, 2352.3], [921.1, 2360.6], [918.5, 2361.7]],
  ].map((ring) => ['mud', ring]),
  ...[ // inside the walls
    [[1037, 1834], [1040, 1835.4], [1043.1, 1835.8], [1043, 1837.3], [1039, 1836.5], [1035.6, 1834.8]],
    [[1040.3, 1842.1], [1041.5, 1841.8], [1043.2, 1841.9], [1044.8, 1842.6], [1045.5, 1843.4], [1042.2, 1845.7]],
    [[1042.8, 1829.8], [1044, 1829], [1046.8, 1830.5], [1050.4, 1831.1], [1050.1, 1832.3], [1046.2, 1831.5]],
    [[1044.9, 1837.5], [1045.1, 1836], [1046, 1836.1], [1049.4, 1836.9], [1052.5, 1838.8], [1051.5, 1839.7], [1048.4, 1838]],
    [[1052.4, 1832.4], [1052.6, 1831.1], [1053.8, 1831.2], [1056.8, 1832.1], [1059.9, 1833.8], [1058.9, 1834.5], [1055.8, 1832.9]],
    [[1066, 1825.1], [1068.2, 1828.5], [1065, 1830.6], [1064.4, 1829.1], [1064.4, 1827.8], [1065.1, 1826.1]],
  ].map((ring) => ['gravel', ring, null, OVER]),
  ['mud', [[1035.8, 1855], [1040, 1852.3], [1047.7, 1864.7], [1044.3, 1868]], null, OVER], // the bed
  // The southern yard: earth among its trees, a round red play court, and what the children painted on the asphalt.
  ['mud', [[1085.4, 1889.5], [1091, 1888.6], [1096, 1890.4], [1101, 1889], [1104, 1888.6], [1100, 1893], [1093, 1898], [1086, 1903], [1085.2, 1896]], null, OVER],
  ['mud', [[1100.6, 1864.5], [1111, 1857.5], [1112.5, 1864], [1111, 1874], [1108.4, 1882], [1106, 1874.6]]],
  ['faded', disc(...RING, 5.3), null, OVER],
  ['sky', [[1091.4, 1872.6], [1093.2, 1872.4], [1095, 1875.6], [1094.6, 1877.6], [1092.4, 1877.4], [1090.8, 1874.8]], null, OVER],
  ['stone', [[1091.6, 1873], [1093, 1873], [1094.4, 1875.4], [1092.6, 1876]], null, OVER + 0.05],
  ['orange', disc(1085.4, 1875.4, 0.9), null, OVER],
];

/** Shrubs, as in landala-beds.js: from, to, width. */
export const JOHANNEBERG_ROWS = [...LAWN_ROWS, [[1037, 1855.4], [1044.4, 1866.3], 1.2],
  [[899.4, 2313.4], [903.7, 2323.4], 0.9], [[905.8, 2328.4], [909.3, 2336.4], 0.9], [[911.0, 2340.6], [912.6, 2344.2], 0.9], [[914.2, 2347.9], [914.9, 2349.6], 0.9], [[916.6, 2353.6], [919.5, 2360.4], 0.9]]; // by the slab at 917,2339

/** Things as [sort, x, z, rot, luck, paint], see play-models.js. */
const THINGS = [['swings', 1022.6, 1852.6, 0.98, 0.4, 3], ['nest', 1026.8, 1857, 0.98, 0.3, 3]];

/** On the southern yard: a climbing net inside a low round wall in pieces of 2 m, open to the north-west, and tables. */
const SOUTH = [
  ['pyramid', 1096.4, 1883.4, 0.3, 0.4, 3], ['greenTable', 1092.4, 1892.4, 0.6, 0.4, 3], ['greenTable', 1103.6, 1864.8, 0.6, 0.6, 3], ['greenTable', 1074.4, 1891, 0.6, 0.2, 3],
  ...lowWall(...RING, 5.6, -1.5, 0.36, 12),
];

/** Round the ball court: high fences behind the goals, low ones along the sides, with a way in from the south-east. */
const at = (u, v) => [1065.9 + 0.832 * u + 0.5546 * v, 1845.1 - 0.5546 * u + 0.832 * v]; // u along the court, v across it, m from its middle
const END = 10.9, SIDE = 5.7, GATE = 1.6;
const FENCES = [
  [3, [[at(-END, -SIDE), at(-END, SIDE)], [at(END, -SIDE), at(END, SIDE)]]],
  [1.1, [[at(-END, -SIDE), at(END, -SIDE)], [at(-END, SIDE), at(-GATE, SIDE)], [at(GATE, SIDE), at(END, SIDE)]]],
];
/** Round the small one, with a way in from the east. */
const SMALL_FENCES = [[3, [[SMALL[0], SMALL[1]], [SMALL[2], SMALL[3]]]], [1.1, [[SMALL[3], SMALL[0]], [SMALL[1], [1033.6, 1843.3]], [[1034.6, 1844.7], SMALL[2]]]]];

/** Bicycle stands, [x, z, rot, how full], along the middle of the bed, and benches, [x, z, rot]: for doors.js. */
export const SCHOOL_STANDS = [0, 1, 2, 3, 4].map((i) => [1040 + 1.13 * i, 1855.6 + 1.85 * i, 2.117, [0.8, 1, 0.8, 0.6, 1][i]]);
export const SCHOOL_BENCHES = [[1069, 1831], [1058, 1838.3], [1053.1, 1841.7], [1049.2, 1844.3]].map(([x, z]) => [x, z, 0.59]);

/** The yard, and the places on the lawns, for placePlay(). */
export const johannebergYard = (ctx) => [{ x: 1028, z: 1852, r: 14, edge: [], things: onGround(ctx, THINGS) }, { x: 1096, z: 1880, r: 26, edge: [], things: onGround(ctx, SOUTH) }, ...LAWN_PLACES.map(([x, z, r, things]) => ({ x, z, r, edge: [], things: onGround(ctx, things) })), ...FENCES.map((f) => fencePlace(1065.9, 1845.1, 17, f)), ...SMALL_FENCES.map((f) => fencePlace(1033, 1845.8, 12, f))];
