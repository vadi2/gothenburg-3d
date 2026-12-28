// What the yard of Rambergsskolan is painted with (T79), its high net and the wire on its walls, off the city's aerial photo of 2025 and photographs by the owner of the game; what stands on it: src/features/landmarks/ramberg-yard.js.
// The asphalt itself: "yard of Rambergsskolan" in pipeline/asphalt_yards.py. docs/reference/rambergsskolan.md.
import { way } from './far-yards-plan.js';
import { oval } from './oval.js';
import { onGround } from './skar-play.js';
import { fencePlace } from './toltorp-school-yard.js';

/** The outline of the ball court, x and z in metres. */
export const COURT = [[-1556.6, -993.2], [-1551.4, -996.4], [-1547.9, -996.9], [-1546, -995.7], [-1537.5, -980.4], [-1537.8, -977.1], [-1545.7, -972.9], [-1547.5, -973.6]];
/** The bed of dogwood by the gate. */
export const DOGWOOD = [[-1574.2, -969], [-1571.6, -969.8], [-1567.6, -972.6], [-1565, -973.6], [-1564, -975.4], [-1561.8, -975.4], [-1561.6, -967.6], [-1574.2, -968]];
const DARK = 1.1, UNDER = 1, OVER = 1.15, LINES = 1.25; // dm above the ground: the dark asphalt (so high that the paler one below never comes through), on it, on that, and what is painted on both. Where two of them overlap the later one in RAMBERG_GROUND shows, whatever its height
const court = (x0, x1, z0, z1, parts) => [[[x0, z0], [x1, z0]], [[x0, z1], [x1, z1]], [[x0, z0], [x0, z1]], [[x1, z0], [x1, z1]], ...parts].map((line) => ['playred', way(0.1, line), null, LINES]);

const CURVE = [[-1560.4, -996.4], [-1556.4, -988], [-1554.4, -980.7], [-1556.4, -977.9]];
/** The round chessboard before the eastern house. */
const CHECKS = Array.from({ length: 64 }, (_, i) => [(i % 8) - 3.5, (i >> 3) - 3.5]).filter(([a, b]) => (a + b) % 2 === 0 && Math.hypot(a, b) < 4).map(([a, b]) => {
  const [x, z] = [-1544.2 + a * 0.42, -1001.6 + b * 0.42];
  return ['white', [[x - 0.21, z - 0.21], [x + 0.21, z - 0.21], [x + 0.21, z + 0.21], [x - 0.21, z + 0.21]], null, UNDER];
});

/** The beds and planters of brick that features/landmarks/ramberg-yard.js builds, as [x0, z0, x1, z1]: surveyed-edges.js leaves out the walls the city measured there. */
export const BRICKWORK = [
  [-1580.3, -981.8, -1569.9, -979.7], [-1580.3, -997.7, -1572.4, -995.7], [-1580.2, -1004.3, -1572.5, -1002.1], [-1583.3, -1021.4, -1578.2, -1011.8],
  [-1574.4, -1021.3, -1569.3, -1011.8], [-1567.5, -1004.1, -1561.9, -1002.5], [-1614.7, -1032.8, -1611.8, -1029.4], [-1613.3, -1022, -1610, -1018.9],
  [-1567.5, -990.1, -1561.1, -986.1], [-1577.9, -1014.3, -1574.9, -1011.1], // gone on the photos: grid stones lie round the beech, and the nest swing stands on turf
].map(([x0, z0, x1, z1]) => [x0 - 0.3, z0 - 0.3, x1 + 0.3, z1 + 0.3]);
/** The asphalt of the yard, before and behind the houses: nearly black on the owner's photos, and so darker here than the car parks have it. The outlines are nearly those of pipeline/asphalt_yards.py. */
const ASPHALT = [
  [[-1620, -1039.6], [-1620, -1044.5], [-1600, -1051], [-1590, -1055], [-1583.6, -1056.4], [-1583.6, -1064], [-1567.5, -1064.5], [-1562.5, -1055], [-1559.5, -1047.8], [-1550, -1045], [-1549, -1041], [-1548, -1034], [-1543, -1028], [-1540.5, -1022], [-1540, -1012], [-1547, -1013], [-1547, -1032], [-1556.8, -1032], [-1556.7, -1038.4], [-1566, -1038.5], [-1566, -1041], [-1587, -1041], [-1587, -1038.6], [-1607, -1038.8], [-1607, -1040], [-1616.8, -1040], [-1616.8, -1039.6]],
  [[-1617.8, -1015], [-1617.8, -1030], [-1616.8, -1040], [-1607, -1040], [-1607.4, -987.9], [-1587.6, -987.7], [-1587.4, -1023], [-1566, -1022.8], [-1566.2, -1004.4], [-1547, -1004.4], [-1547, -1013], [-1541, -1007], [-1535.7, -998.9], [-1541.4, -996], [-1533.2, -981.8], [-1528.5, -979.5], [-1534.6, -971], [-1536, -970.2], [-1541, -969], [-1562, -969.6], [-1561.8, -975.4], [-1564, -975.4], [-1565, -973.6], [-1567.6, -972.6], [-1571.6, -969.8], [-1574.2, -969], [-1574.6, -965.5], [-1581, -965.5], [-1582, -971.2], [-1594, -971.2], [-1603.5, -969.5], [-1608.6, -982.2], [-1612.4, -1000]],
];
/** For BESIDE in features/pitches.js. */
export const RAMBERG_GROUND = [
  ...ASPHALT.map((ring) => ['schoolasphalt', ring, null, DARK]),
  ['orange', oval(-1589.3, -984.3, 4.1, 2.8), null, UNDER], ['green', oval(-1589.3, -984.3, 3.1, 1.9), null, OVER],
  ['orange', oval(-1571, -973, 3.3, 3), null, UNDER], ['green', oval(-1571, -973, 2.4, 2.1), null, OVER],
  // Turf of rubber or grass from the swings to the ball court, under the big beech; its eastern edge is painted.
  ['turf', [[-1582.5, -995.8], [-1561, -996.4], ...CURVE, [-1560, -976.8], [-1562.4, -980.5], [-1566, -982], [-1582.5, -982]], null, UNDER],
  // Grid stones round the beech, up to the top of the steps.
  ['gridstone', [[-1569.9, -995.8], [-1562.6, -994.5], [-1561.2, -986], [-1561.6, -979], [-1564.6, -976.2], [-1567.2, -977.4], [-1569.8, -979.6]], null, OVER],
  ['pink', [[-1583.7, -996.2], [-1582.7, -996.2], [-1582.7, -981], [-1583.7, -981]], null, UNDER],
  ['pink', [...CURVE.slice(0, 3), ...CURVE.slice(0, 3).reverse().map(([x, z]) => [x + 1.2, z - 0.4])], null, UNDER],
  ['orange', [[-1557.6, -977.4], [-1554.2, -979.4], [-1552.4, -978.6], [-1551.6, -971], [-1553, -971], [-1553.4, -974.2], [-1555.2, -975.8]], null, UNDER],
  ['pink', oval(-1556.5, -972.2, 4.6, 2.5), null, UNDER], ['green', oval(-1556.5, -972.2, 4, 1.9), null, OVER],
  ['turf', [[-1581.4, -1019.8], [-1571.2, -1019.8], [-1571.2, -1012], [-1572.6, -1004.6], [-1580.2, -1004.6], [-1581.4, -1012]], null, UNDER],
  ['turf', COURT, null, UNDER],
  ['turf', [[-1541.4, -996], [-1535.7, -998.9], [-1526, -985.7], [-1533.2, -981.8]], null, UNDER],
  ['turf', [[-1608.4, -980.4], [-1605.6, -981.2], [-1602.8, -972.4], [-1605.4, -971.2]], null, UNDER],
  ['pink', [[-1605.4, -981.6], [-1604.6, -981.8], [-1601.9, -972], [-1602.7, -971.8]], null, UNDER],
  ['darkbark', DOGWOOD, null, UNDER], ...[[-1571.7, -971.9], [-1570.2, -974.4]].map(([x, z]) => ['tartan', [[x - 0.45, z - 0.25], [x + 0.45, z - 0.25], [x + 0.45, z + 0.25], [x - 0.45, z + 0.25]], null, LINES]), ...CHECKS,
  ...court(-1579, -1574.9, -978.8, -975.6, [[[-1579, -977.7], [-1574.9, -977.7]], [[-1577, -978.8], [-1577, -975.6]]]),
  ...court(-1579, -1574.9, -974.6, -971.2, [[[-1577, -974.6], [-1577, -971.2]]]),
  ...court(-1604, -1595.4, -987, -983.6, [[[-1601.1, -987], [-1601.1, -983.6]], [[-1598.3, -987], [-1598.3, -983.6]], [[-1604, -985.3], [-1595.4, -985.3]]]),
];

/** Things as [sort, x, z, rot, luck, paint], see play-models.js. */
const THINGS = [['tower', -1536.4, -994.6, 0.9, 0.4, 3], ['logs', -1531, -987.4, 0.6, 0.5, 3], ['nest', -1576.5, -1013.2, 0.2, 0.4, 3]];
const round = [...COURT, COURT[0]].slice(1).map((v, i) => [i ? COURT[i] : COURT[0], v]);
// The wire stands on the ground of the yard, behind the walls to the lane and the street: west and east of the gate.
const LOW = [[[-1599, -967.6], [-1580.4, -967.4]], [[-1607.4, -971.4], [-1602.4, -967.9]], [[-1602.4, -967.9], [-1599, -967.6]]], HIGH = [[[-1575, -967], [-1541, -965.4]], [[-1541, -965.4], [-1507, -962.4]]];
/** The things to climb on, the net round the ball court and the wire above the walls, as places for placePlay(). */
export const rambergYard = (ctx) => {
  const net = fencePlace(-1547, -985, 16, [5.5, round]);
  net.fence.colour = '#2f8f70';
  return [{ x: -1550, z: -1003, r: 30, edge: [], things: onGround(ctx, THINGS) }, net, fencePlace(-1593, -968, 16, [2, LOW]), fencePlace(-1541, -965, 36, [2.6, HIGH])];
};
