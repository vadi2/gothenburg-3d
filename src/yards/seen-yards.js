// Rubber, toys, benches and shrubs in yards of the inner city (T42), read off the city's aerial photo of 2025 (CC0) to about half a metre: the oval court on Kvarnberget (-443, 331) and
// the blue playground by Lilla Bommen (40, -575). The ground round them is in pipeline/seen_ground.py, the trees in pipeline/yard_trees.py. What each toy is, is a guess. Metres, x east and z south.
import { PARKS_KEPT } from './seen-parks.js';
import { ALLOTMENT_GROUND, ALLOTMENT_KEPT, allotmentPlay } from './allotment-square.js';
import { COURTYARD_GROUND, COURTYARD_KEPT, courtyardPlay } from './brantings-courts.js';
import { REDBERG_GROUND, REDBERG_KEPT, redbergPlay } from './redbergslid-courts.js';
import { KLIPPAN_KEPT } from './klippan-garden.js';
import { TERRACE_YARD_GROUND, TERRACE_YARD_KEPT, terraceBenches } from './masthugg-terrace-yard.js';
import { STORE_GROUND, STORE_KEPT } from './rail-store.js';
import { SLOPE_GROUND, SLOPE_KEPT, slopePlay } from './nursery-slope.js';
import { ERIKSBERG_GROUND, ERIKSBERG_KEPT, eriksbergPlay } from './eriksberg-courts.js';
import { KYRKBYN_GROUND, KYRKBYN_KEPT, kyrkbynPlay } from './kyrkbyn-yards.js';
import { BURGARDEN_GROUND, BURGARDEN_KEPT, burgardenPlay } from './burgarden-play.js';
import { onGround } from './skar-play.js';
import { PARK_GROUND, PARK_KEPT, parkPlay } from './small-parks.js';
import { SQUARE_KEPT } from './vasagatan-square.js';

// Places read off the same photo that have files of their own come in through here: that way pitches.js and play.js, which many change, stay as they are.

const disc = (x, z, r) => Array.from({ length: 16 }, (_, i) => [x + r * Math.cos((i * Math.PI) / 8), z + r * Math.sin((i * Math.PI) / 8)]);

/** The game painted at Lilla Bommen, five squares in a cross: its lines, 0.18 m wide. */
const CROSS = [[-1.45, 4.35], [1.45, 4.35], [-4.35, 1.45], [4.35, 1.45]].flatMap(([off, half]) => [[1, 0], [0, 1]].map(([a, b]) => ['painted', [[-half, -0.09], [half, -0.09], [half, 0.09], [-half, 0.09]].map(([along, over]) => {
  const u = a ? along : off + over, v = a ? off + over : along;
  return [34.75 + 0.918 * u - 0.397 * v, -573.5 + 0.397 * u + 0.918 * v];
})]));

/** The white line round the painted island below Hisingsbron's ramp (244, -316), round which the street goes (T45). */
const PAINTED_ISLAND = [disc(243.7, -315.5, 3.2), disc(243.7, -315.5, 3)].reduce((out, inn) => out.map((p, i) => ['painted', [p, out[(i + 1) % 16], inn[(i + 1) % 16], inn[i]]]));
const HAGA_RUBBER = [[-497, 1077.6], [-488.4, 1079.6], [-490, 1088], [-498.4, 1085.8]]; // the playground in the court between Haga Östergata and Landsvägsgatan
const OLSKROKEN_GARDEN = [[1996.7, -1074], [2007.5, -1088.5], [2012, -1084], [2014, -1072], [2023, -1056], [2023, -1013], [2011, -1027], [1995, -1056]];

/** For BESIDE in features/pitches.js: two round places with a fence round them, a small green court; the painted lines and the two blue bands at Lilla Bommen. */
export const SEEN_GROUND = [
  ['slate', disc(-433.6, 308.8, 4.2)],
  ['slate', disc(-419.4, 335.2, 4)],
  ['green', [[-477.6, 333.4], [-470, 335.2], [-471.6, 341.2], [-478.2, 339.6]]],
  ['green', HAGA_RUBBER],
  ...CROSS, ...PAINTED_ISLAND,
  ['blue', [[50.6, -576.8], [51.9, -576], [43.2, -560.6], [41.9, -561.3]]],
  ['blue', [[56.4, -593.4], [58.6, -593.8], [58.7, -589.5], [57.4, -585.8], [56.2, -586.2], [57.2, -589.8]]],
  ...ALLOTMENT_GROUND, ...TERRACE_YARD_GROUND, ...COURTYARD_GROUND, ...REDBERG_GROUND, ...SLOPE_GROUND, ...PARK_GROUND, ...STORE_GROUND,
  ...ERIKSBERG_GROUND, ...KYRKBYN_GROUND, ...BURGARDEN_GROUND,
];
const TRAM_LOOP = [[1547.7, -411.8], [1552, -428], [1556, -442.6], [1562, -439], [1574.5, -431.8], [1589, -424], [1584, -408], [1581, -392]]; // the open yard before Gårdahallen's northern gates, where the trams turn
/** Rings in which nothing is planted or set out by chance. */
export const SEEN_KEPT = [TRAM_LOOP, ...ALLOTMENT_KEPT, ...KLIPPAN_KEPT, ...TERRACE_YARD_KEPT, ...COURTYARD_KEPT, ...REDBERG_KEPT, ...SLOPE_KEPT, ...PARK_KEPT, ...STORE_KEPT];

SEEN_KEPT.push(...SQUARE_KEPT);
SEEN_KEPT.push(...ERIKSBERG_KEPT, ...KYRKBYN_KEPT, ...BURGARDEN_KEPT);
SEEN_KEPT.push(OLSKROKEN_GARDEN, HAGA_RUBBER); // a line of its own: many change the one above
SEEN_KEPT.push([[-411, 1514], [-398, 1511], [-380.4, 1520.2], [-375, 1531.6], [-376, 1541], [-392, 1541], [-408, 1530]], [[-335, 1494], [-327.2, 1500.2], [-314, 1512], [-315.4, 1520.6], [-319, 1530], [-332, 1534.6], [-340, 1524], [-350.2, 1511.6]], [[-266, 542], [-231, 534.2], [-223, 563], [-260, 562]]); // by Annedalsskolan, its yard, the yard on Magasinsgatan

/** For placePlay(). */
export const seenPlay = (ctx) => [
  { x: -433, z: 320, r: 20, edge: [], things: onGround(ctx, [['pyramid', -433.6, 308.8, 0.3, 0.4, 2], ['tower', -433, 319.4, 0.4, 0.5, 1], ['swings', -432, 327, 0.2, 0.6, 2], ['nest', -419.4, 335.2, 0.7, 0.3, 3]]) },
  { x: 2014, z: -1040, r: 10, edge: [], things: onGround(ctx, [['nest', 2012, -1043.4, 1.1, 0.6, 1], ['tower', 2016.6, -1036.8, 0.6, 0.5, 1]]) }, // in the garden in Olskroken
  { x: -493.5, z: 1083, r: 8, edge: [], things: onGround(ctx, [['tower', -491.6, 1082.6, 0.3, 0.4, 1], ['rocker', -494.6, 1080.6, 0.9, 0.4, 0], ['rocker', -496.4, 1084.4, 1.7, 0.6, 2], ['rocker', -493.2, 1086, 0.2, 0.3, 3]]) },
  { x: 40, z: -573, r: 28, edge: [], things: onGround(ctx, [
    ['tower', 26, -586.2, 0.3, 0.6], ['tower', 25.2, -581.6, 1.57, 0.4], ['bar', 34.3, -584.6, 0.2, 0.3], ['nest', 45, -586, 0.2, 0.4], ['rocker', 36.5, -582.2, 0.4, 0.3], ['rocker', 39, -583.2, 1.3, 0.7],
    ['rocker', 41.6, -583.2, 0.8, 0.5], ['swings', 47.6, -580.6, 1.2, 0.5], ['rocker', 41.4, -576.6, 0.4, 0.6], ['bar', 29, -575.6, 1.2, 0.8], ['bar', 31, -566.6, 1.3, 0.8], ['rocker', 40.6, -569.2, 0.9, 0.4],
    ['rocker', 35, -566, 0.2, 0.8], ['swings', 39.2, -556, 0.52, 0.7]].map((thing) => [...thing, 'blue'])) },
  // by Annedalsskolan: the frame of timber round the sand at the western end, the small sandpit in the south; then the things in its yard and those on Magasinsgatan
  { x: -409, z: 1522, r: 9, edge: [[-413.7, 1523.8, -409.8, 1517.8], [-409.8, 1517.8, -404.6, 1520.5], [-404.6, 1520.5, -408.2, 1527], [-408.2, 1527, -413.7, 1523.8]], things: onGround(ctx, [['logs', -409.4, 1522.4, 0.5, 0.5, 3]]) },
  { x: -374.8, z: 1540.9, r: 5, edge: [], things: onGround(ctx, [['sandpit', -374.8, 1540.9, 0.55, 0.9, 3]]) },
  { x: -334, z: 1522, r: 14, edge: [], things: onGround(ctx, [['tower', -338.9, 1521.8, 0.3, 0.4, 3], ['nest', -332.5, 1522.2, 0.2, 0.4, 2], ['rocker', -327.6, 1521.8, 0.6, 0.5, 2]]) },
  { x: -242, z: 550, r: 16, edge: [], things: onGround(ctx, [['rocker', -247.6, 541.4, 0.4, 0.4, 2], ['tower', -243, 556.2, 0.1, 0.4, 3], ['logs', -232.4, 551.6, 1.2, 0.5, 3], ['rocker', -250.2, 555.6, 1.4, 0.6, 1]]) },
  ...allotmentPlay(ctx), ...terraceBenches(ctx), ...courtyardPlay(ctx), ...redbergPlay(ctx), ...slopePlay(ctx), ...parkPlay(ctx),
  ...eriksbergPlay(ctx), ...kyrkbynPlay(ctx), ...burgardenPlay(ctx),
];

/** Benches on the strip with birches on the edge of Heden, as doors.js takes them. That they look out over Heden is a guess. */
export const HEDEN_BENCHES = [[545.9, 587.4], [552.2, 595.5], [558.6, 603.7], [567, 614.6], [571.2, 619.7]].map(([x, z]) => [x, z, 2.25]);
/** Two long red-brown seats in the yard of Burgårdens gymnasium, each made of two benches. */
export const BURGARDEN_BENCHES = [[1212, 704.05], [1213.9, 705.1], [1217.9, 707.3], [1219.8, 708.35]].map(([x, z]) => [x, z, -0.507]);

/** Rows of shrubs, as ctx.gardenHedges takes them (from x, z to x, z and how wide), in the beds before the red brick house in Annedal (-446, 1370). The last two of the first line lay in shadow on the photo: a guess.
 * The second line: along the eastern house of Burgårdens gymnasium. */
export const SEEN_SHRUBS = [[-441.9, 1366.9, -436.3, 1360.9, 1.8], [-439.7, 1367.3, -435.6, 1362.9, 1.5], [-443.2, 1370.2, -444.6, 1375, 1.4], [-442, 1371.2, -442.4, 1376, 1.5], [-447, 1386, -449.4, 1392, 2], [-444.6, 1385.4, -446.6, 1391, 1.6],
  [1228.5, 694, 1230.7, 707.6, 1.8], [1232.9, 724, 1235.1, 738, 1.8],
  // in the beds of the yard on Linnégatan (-838, 1301)
  [-852.6, 1276, -850.6, 1286, 1.3], [-849.6, 1291, -847.4, 1302, 1.2], [-846.2, 1277, -845, 1283, 1.6], [-844.4, 1286, -842.6, 1294.6, 1.7], [-840, 1282.6, -837.6, 1293.6, 2], [-836, 1283, -833, 1299, 1], [-845.8, 1310, -842.4, 1327, 1.1], [-829.8, 1306, -827.6, 1317.6, 1],
  // round the edge of the bed in the yard of Annedalsskolan
  [-327.7, 1502.4, -327.5, 1505.6, 0.9], [-326.4, 1508, -322.8, 1510.8, 1], [-316.8, 1511, -315, 1510, 0.9]].map(
  ([x0, z0, x1, z1, wide], i) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, rot: Math.atan2(x1 - x0, z1 - z0), len: Math.hypot(x1 - x0, z1 - z0), wide, kind: 'shrubs', h: 0.7 + 0.5 * ((i * 0.618) % 1), luck: (i * 0.382) % 1 }));

/** For traced-fences.js: walls, low walls round beds, and railings of the oval court, as the city's survey has them (Baskarta, CC0), which pipeline/plot_edges.py does not read here: dm, x east and y north; a wall's height first. */
export const OVAL_EDGES = {
  area: [-4840, -3000, -4040, -3000, -4040, -3660, -4840, -3660],
  wall: [
    [6, -4566, -3318, -4582, -3508, -4583, -3550], [4, -4563, -3276, -4566, -3318], [3, -4550, -3118, -4602, -3014], [4, -4644, -3038, -4583, -3135], [5, -4627, -3074, -4629, -3082, -4644, -3094, -4652, -3092, -4659, -3081, -4635, -3061],
    [4, -4764, -3186, -4756, -3173, -4745, -3159, -4735, -3170, -4734, -3174, -4735, -3180, -4745, -3193, -4752, -3194, -4764, -3186], [4, -4721, -3134, -4700, -3112, -4690, -3124, -4690, -3132, -4703, -3144, -4710, -3143, -4721, -3134],
  ],
  railing: [
    [-4787, -3402, -4710, -3420, -4691, -3345, -4767, -3325], [-4323, -3141, -4305, -3124, -4294, -3103, -4297, -3085, -4311, -3067, -4332, -3059, -4353, -3065, -4368, -3078, -4373, -3099, -4367, -3121],
    [-4234, -3383, -4222, -3398, -4201, -3406, -4182, -3403, -4171, -3395, -4160, -3366, -4164, -3347, -4182, -3332, -4208, -3329, -4225, -3340], [-4616, -3498, -4636, -3489, -4669, -3440, -4630, -3387, -4606, -3365, -4594, -3328], [-4581, -3495, -4605, -3497],
  ],
};

/** The restaurant's garden on Heden, for parked.js: no cars in it. */
export const HEDEN_GARDEN = [649.8, 369.6, 665.6, 390.3, 681.9, 378.3, 689.9, 371.6, 684, 362.7, 677.5, 357, 655, 366];
/** The yard behind the point houses at Chapmans torg, for parked.js: its two rows of cars come from bays.json, not from the lanes round them. */
export const CHAPMAN_YARD = [-2850.5, 1549.5, -2868, 1576, -2852.5, 1590.5, -2819, 1557, -2836, 1541.5, -2843, 1546];
/** For traced-fences.js. The fence round the restaurant's garden on Heden (672, 378) and that of the car park beside it, as the survey has them; that it is a railing, and the hedge inside it, which is low and has gaps on the photo, are guesses. */
export const HEDEN_EDGES = {
  look: { h: 1 }, area: [6460, -3600, 7000, -3600, 7000, -4100, 6460, -4100],
  railing: [[6498, -3696, 6665, -3915], [6656, -3903, 6819, -3783, 6899, -3716, 6846, -3628], [6547, -4065, 6706, -3942, 6691, -3919, 6665, -3915]],
  hedge: [[6509, -3698, 6657, -3890], [6664, -3887, 6806, -3782], [6890, -3712, 6843, -3635]],
};
/** For traced-fences.js: hedges of the small gardens along the block at Sannaplan (-2945, 2575), most of them inside the low walls that plot-edges.json has there, off the photo to about half a metre. */
export const SANNAPLAN_EDGES = {
  look: { h: 1 }, area: [-29920, -25800, -29100, -25800, -29100, -26200, -29920, -26200],
  hedge: [
    [-29146, -26037, -29271, -26065], [-29340, -26080, -29495, -26114], [-29424, -26059, -29416, -26098], [-29553, -26131, -29694, -26163, -29710, -26156],
    [-29857, -25915, -29894, -25853], [-29815, -25990, -29839, -25946], [-29772, -26062, -29804, -26008],
  ],
};

SEEN_KEPT.push(...PARKS_KEPT); // down here, away from the lines that many change
