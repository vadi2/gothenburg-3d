// Solar panels on the pitched roofs of Linnéstaden and the Långgatorna, read off the city's aerial photo of 2025 (reference only).
// Flat roofs carry theirs in `solar` of their look, see skanstorget.js.
// On that photo high roofs lie some metres beside their walls; `by` moves every place of a house back, [east, south].
import { houseAt } from './settle.js';

/** Middle of a field, its width along the eaves and its length up the slope. */
const field = (x, z, w, d) => ({ x, z, w, d });

// Middle of the house on the map, `by`, the fields, chimneys as x and z in turn.
const ROOFS = [
  // Linnégatan's red house of 1981: both slopes, the wings at its ends.
  [-883, 1560, [2.5, 2.7], [
    field(-879.9, 1516, 11, 2.2), field(-878.1, 1525.5, 5, 2.2), field(-876.9, 1537.5, 15, 2.2), field(-875.8, 1549.2, 5.5, 2.2), field(-874.8, 1561, 14.5, 2.2),
    field(-874.2, 1573, 6, 2.2), field(-873.9, 1584, 14, 2.2), field(-873.7, 1596.3, 5.5, 2.2),
    field(-882.2, 1527, 5.5, 1.7), field(-880, 1538.5, 14, 1.7), field(-878.8, 1550, 6.5, 1.7), field(-878.2, 1561.5, 14, 1.7), field(-877.3, 1573, 6.5, 1.7), field(-877, 1585.5, 14, 1.7),
    field(-891.7, 1509.5, 16.5, 3.2), field(-890, 1512, 10, 1.7), field(-889.5, 1608.5, 18, 4), field(-889, 1605, 20, 1.7),
  ]],
  // The brown pair of the 1970s and their arm.
  [-791.5, 1409.5, [0, 3.4], [field(-797.8, 1387, 23.5, 3.3), field(-791.6, 1418, 36, 3.3), field(-787.3, 1410, 50, 3)]],
  [-784, 1454.5, [0, 3.4], [field(-789.3, 1443.6, 9.5, 3.8), field(-787.3, 1462, 16, 4.5)]],
  [-803, 1465, [0, 3.4], [field(-805, 1465.7, 13.5, 5)]],
  // The point where Kastellgatan meets Övre Husargatan.
  [-642, 1545, [1.5, 2], [
    field(-655.8, 1542, 34, 2), field(-652.6, 1528.6, 5, 3.4), field(-651.7, 1534.3, 5.5, 3.2), field(-652.3, 1540, 6, 2), field(-638.1, 1545.1, 35, 1.7), field(-635.8, 1529.5, 5, 3.6), field(-640.8, 1537.5, 4.2, 3.2),
  ], [-653.9, 1535, -654.2, 1542.5, -651.8, 1545, -637.5, 1537.5, -638, 1542.2, -642.5, 1546.5, -650.5, 1554.5, -647.3, 1555]],
  // Andra Långgatan, the red house by the auction house: its front, and the wing in the yard with both slopes full.
  [-946.4, 931, [0, -2.8], [field(-963.5, 939.5, 16, 3), field(-949.5, 937, 9, 3.3), field(-938.5, 934.5, 12, 3.5), field(-926, 933, 11.5, 2.5)]],
  [-940.5, 914.7, [0, -2.8], [field(-945, 916.3, 10, 4.5), field(-936.5, 915.3, 10, 4), field(-942.3, 926, 8, 3.5), field(-936.8, 925.6, 8.5, 4.5)]],
];

export const LOOKS = {};

/** Puts them on their houses, which get no roof windows by lot under them. Returns how many houses were found. */
export function settle(buildings) {
  let found = 0;
  for (const b of buildings) {
    const roof = houseAt(ROOFS, b.r[0]);
    if (!roof) continue;
    const [, , [dx, dz], fields, stacks = []] = roof;
    b.tops = fields.map(({ x, z, ...size }) => ({ kind: 'solar', at: [x + dx, z + dz], fit: 1, ...size }));
    if (stacks.length) b.tops.push({ kind: 'stack', at: stacks.map((q, i) => q + (i % 2 ? dz : dx)), w: 0.9, d: 0.9 });
    b.panes = '';
    found++;
  }
  return found;
}
