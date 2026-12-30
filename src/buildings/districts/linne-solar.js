// Solar panels on the roofs of Linnéstaden, Annedal and the Långgatorna, read off the city's aerial photo of 2025 (reference only).
// On that photo high roofs lie some metres beside their walls; `by` moves every place of a house back, [east, south].
import { houseAt } from './settle.js';

/** Middle of a field, its width along the eaves and its length up the slope; on a flat roof `way` is up. */
const field = (x, z, w, d, way) => ({ x, z, w, d, way });

const NORTH = [0.045, 1], ARM = [0.81, 0.586], SLAB = [0.254, 0.967], STREET = [0.17, 0.98];
// Middle of the house on the map, `by`, the fields, chimneys as x and z in turn.
const ROOFS = [
  // Föreningsgatan, the white slab with an arm to the west.
  [-341, 1375, [0, 2.8], [
    field(-319.2, 1347, 3, 17.5, NORTH), field(-319.3, 1362, 5, 12, NORTH), field(-321, 1373.5, 3, 10, NORTH), field(-321, 1381.8, 4.8, 6.2, NORTH),
    field(-333.5, 1402.7, 3, 20, ARM), field(-350.3, 1414.5, 3.8, 19, ARM),
  ]],
  // The long slab on Övre Husargatan.
  [-504.8, 1397.7, [3.5, 4.3], [field(-502, 1364.3, 3.2, 41, SLAB), field(-518.5, 1423.3, 3.2, 41.5, SLAB)]],
  // Linnégatan's red house of 1981: both slopes, the wings at its ends.
  [-883, 1560, [2.5, 2.7], [
    field(-879.9, 1516, 11, 2.2), field(-878.1, 1525.5, 5, 2.2), field(-876.9, 1537.5, 15, 2.2), field(-875.8, 1549.2, 5.5, 2.2), field(-874.8, 1561, 14.5, 2.2),
    field(-874.2, 1573, 6, 2.2), field(-873.9, 1584, 14, 2.2), field(-873.7, 1596.3, 5.5, 2.2),
    field(-881.3, 1527, 5.5, 1.7), field(-880, 1538.5, 14, 1.7), field(-878.8, 1550, 6.5, 1.7), field(-878.2, 1561.5, 14, 1.7), field(-877.3, 1573, 6.5, 1.7), field(-877, 1585.5, 14, 1.7),
    field(-891.7, 1509.5, 16.5, 3.2), field(-890, 1512, 10, 1.7), field(-889.5, 1608.5, 18, 4), field(-889, 1605, 20, 1.7),
  ]],
  // The brown pair of the 1970s and their arm.
  [-791.5, 1409.5, [0, 3.4], [field(-797.8, 1387, 23.5, 3.3), field(-791.6, 1418, 36, 3.3), field(-787.3, 1410, 50, 3)]],
  [-784, 1454.5, [0, 3.4], [field(-787, 1444, 9.5, 4.5), field(-787.3, 1462, 16, 4.5)]],
  [-803, 1465, [0, 3.4], [field(-805, 1465.7, 13.5, 5)]],
  // The point where Kastellgatan meets Övre Husargatan.
  [-642, 1545, [1.5, 2], [
    field(-655.8, 1542, 34, 2), field(-653.3, 1531, 13, 5.5), field(-652.3, 1540, 6, 2), field(-637.3, 1545.5, 35, 2.6), field(-634.5, 1529.3, 5, 5.5), field(-639, 1536, 3.5, 5),
  ], [-653.9, 1535, -654.2, 1542.5, -651.8, 1545, -637.5, 1537.5, -638, 1542.2, -642.5, 1546.5, -650.5, 1554.5, -647.3, 1555]],
  // Andra Långgatan, the red wings round the old auction house's yard.
  [-948, 922, [0, -2.8], [
    field(-963.5, 939.5, 16, 3, STREET), field(-949.5, 937, 9, 3.3, STREET), field(-938.5, 934.5, 12, 3.5, STREET), field(-926, 933, 11.5, 2.5, STREET),
    field(-945, 916.3, 4.5, 10, STREET), field(-936.5, 915.3, 4, 10, STREET), field(-942.3, 926, 3.5, 8, STREET), field(-936.8, 925.6, 4.5, 9, STREET),
  ]],
];

export const LOOKS = {};

/** Puts them on their houses, which get no roof windows by lot under them. Returns how many houses were found. */
export function settle(buildings) {
  let found = 0;
  for (const b of buildings) {
    const roof = houseAt(ROOFS, b.r[0]);
    if (!roof) continue;
    const [, , [dx, dz], fields, stacks = []] = roof;
    b.tops = fields.map(({ x, z, ...size }) => ({ kind: 'solar', at: [x + dx, z + dz], ...size }));
    if (stacks.length) b.tops.push({ kind: 'stack', at: stacks.map((q, i) => q + (i % 2 ? dz : dx)), w: 0.9, d: 0.9 });
    b.panes = '';
    found++;
  }
  return found;
}
