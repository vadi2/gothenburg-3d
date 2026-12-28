// The pond in Keillers park below Rambergsskolan (T79): its outline, and the red gravel round it. The outline: the city's aerial photo of 2025; the colour of the gravel: photographs by the owner of the game.
// What stands round it: src/features/keillers-pond.js. docs/reference/rambergsskolan.md says what is a guess. No three.js or ctx here: workers use this too.
import { way } from './far-yards-plan.js';

// Clockwise from its north-western corner, x and z in metres. pipeline/keillers_pond.py reads this line and writes it into water.json.
export const POND = [[-1559.2,-940.6],[-1558.3,-942.2],[-1556.1,-943.2],[-1552.8,-943.8],[-1548.3,-943.9],[-1545.6,-943.3],[-1543.9,-941.4],[-1542.2,-938.6],[-1540,-936.1],[-1536.7,-934.3],[-1531.7,-932.9],[-1525,-931.8],[-1517.2,-930.8],[-1511.1,-929.7],[-1507.8,-928.6],[-1504.7,-926.4],[-1502.5,-923.9],[-1501.4,-920.6],[-1501.1,-917.2],[-1502.2,-914.7],[-1504.4,-912.8],[-1507.8,-911.6],[-1511.1,-911.4],[-1515.6,-911.8],[-1519.4,-912.8],[-1523.3,-914.2],[-1527.8,-916.7],[-1532.2,-920],[-1536.7,-923.1],[-1540,-925.3],[-1542.2,-925.1],[-1545,-924.4],[-1548.1,-923.5],[-1551.1,-924],[-1554.4,-925.3],[-1556.9,-926.8],[-1558.3,-929.4],[-1559.2,-933.3],[-1559.4,-937.2]];
/** The city's survey has its rim as walls: they lie in this box, x0, z0, x1, z1. */
export const RIM = [-1561, -945, -1500, -911];
/** Is this in the park round the pond? Its lamps are round globes, also beside the lane. */
export const byPond = (x, z) => x > -1582 && x < -1484 && z > -955 && z < -895;

const near = POND.slice(35).concat(POND.slice(0, 6)); // where the gravel comes up to the stones, from the south-west to the north
/** The paths, and how wide they are on the photo. The first two lie as pipeline/keillers_pond.py (MOVED_POINTS) puts them in roads.json. */
const PATHS = [
  [2.5, [[-1561, -946.5], [-1562.2, -942.6], [-1562.2, -932]]],
  [2.5, [[-1579.6, -953.3], [-1564.4, -947.6], [-1561, -946.5], [-1556, -945.9], [-1548, -945.6], [-1541, -944.4], [-1530.8, -942.8], [-1522.7, -941.3], [-1515.7, -939.1], [-1503.1, -933.2], [-1491.6, -927.2], [-1488.9, -925.8]]],
];
/** For BESIDE in features/pitches.js: surface, outline, -, dm above the ground. */
export const KEILLERS_GROUND = [
  ...PATHS.map(([wide, line]) => ['parkgravel', way(wide, line), null, 1.3]),
  ['parkgravel', [...near, [-1545.4, -945.7], [-1556.4, -946.4], [-1564.4, -948.6], [-1566, -946.2], [-1564, -943.8], [-1563.3, -939], [-1563.3, -932], [-1561, -928], [-1558.4, -925.6]], null, 1.35],
];
