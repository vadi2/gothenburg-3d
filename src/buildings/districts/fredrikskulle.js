// The flat-roofed houses on Fredrikskulle in Mölndal, x 1414 to 1540, z 3246 to 3357: two homes in each, side by side, with one storey at the entrances in the north and, but for one, one more below it towards the gardens.
// Before the two doors a small roof, and in the middle of it a low store. Cut into these parts by pipeline/blocks/pool_ring.py; docs/reference/pool-ring.md says what is seen on the city's aerial photos and what is a guess.
import { LAMELLA } from '../styles.js';
import { houseAt } from './settle.js';

const WALL = '#d6cbb4', FELT = '#77736c', EDGE = '#a9a59c';
const home = { style: LAMELLA, fresh: 1, plain: 1, noPlant: 1, walls: [WALL], roof: 'flat', cap: EDGE };
export const LOOKS = {
  kulleHome: home,
  kulleStore: { ...home, blind: true, gable: WALL, rim: 0.1 }, // no windows, and no door either: the wall is too low for one of doorsOnWall()
};

// The middle of a house (x east, z south, metres), its upper floor (m, level with the game's ground at the doors: again when that changes), and its doors, x and z.
const HOMES = [
  [1444.7, 3296.4, 55.6, 1442.2, 3291.1, 1448.2, 3291.2], [1458.2, 3295.2, 55.4, 1454.8, 3289.9, 1461.1, 3289.9], [1477.5, 3262.8, 56.3, 1475.2, 3257.5, 1481.1, 3257.6],
  [1491.2, 3261.6, 56.3, 1487.8, 3256.3, 1494, 3256.3], [1489.3, 3293.4, 54.3, 1487, 3288.1, 1492.9, 3288.3], [1503, 3292.2, 54.1, 1499.5, 3286.9, 1505.8, 3287],
  [1520.1, 3291.2, 52.6, 1517.2, 3285.9, 1523.1, 3286], [1533.2, 3290, 52.4, 1529.8, 3284.7, 1536, 3284.7], [1478.4, 3319.2, 52.1, 1476, 3313.8, 1482, 3314],
  [1492, 3317.9, 52.2, 1488.5, 3312.6, 1494.9, 3312.7], [1509, 3316.5, 50.7, 1506.1, 3311.2, 1512.1, 3311.4], [1522.2, 3315.3, 50.3, 1518.8, 3310, 1525, 3310.1],
  [1468.1, 3351.1, 46.8, 1465.8, 3345.8, 1471.7, 3346], [1481.8, 3349.9, 46.4, 1478.3, 3344.6, 1484.6, 3344.7], [1514, 3260.2, 56.3, 1511.6, 3254.9, 1517.6, 3255.1],
  [1529.8, 3259, 56.4, 1524.2, 3253.7, 1530.5, 3253.8], [1502.3, 3341.7, 47.9, 1499, 3336.4, 1504.8, 3336.4],
  [1438.1, 3266.2, 58.3, 1430.4, 3264.2, 1433.6, 3264, 1449.6, 3262.7, 1452.8, 3262.5], // the row in the north-west: four doors, in its two courts
];
// The ground falls only 1.5 m along one house, less than the game asks for a storey of its own, and 1 m along another, which has none.
const SHALLOW = HOMES.find((h) => h[0] === 1477.5), LEVEL = HOMES.find((h) => h[0] === 1502.3);
const ROW_STORES = [[1451, 3256.9], [1432.2, 3258.2]]; // in the courts of the row

export function settle(buildings) {
  let found = 0;
  for (const b of buildings) {
    const [x, y] = b.r[0];
    if (x < 14100 || x > 15450 || y > -32400 || y < -33650) continue;
    const home = houseAt(HOMES, b.r[0]);
    if (home) Object.assign(b, { look: 'kulleHome', floor: home[2], exact: true, under: home !== LEVEL, doors: home.slice(3) }, home === SHALLOW && { f: 2 });
    else if (b.c === 'shed' && b.h === 23 || houseAt(ROW_STORES, b.r[0])) Object.assign(b, { look: 'kulleStore', c: 'shed', rs: 'flat' });
    else if (b.c === 'roof' && b.h === 25) b.edge = EDGE; // without it a roof this small does not take its colour
    else continue;
    b.rc = FELT; found++;
  }
  return found;
}
