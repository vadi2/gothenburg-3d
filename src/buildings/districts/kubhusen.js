// Kubhusen, 1953: 64 detached houses, nine rows and seven linked pairs east of Långströmsgatan, all one type of the city's own-homes office: nearly a
// cube, one floor and an attic on a cellar that stands half out of the ground. The owners have clad and painted each in their own way since.
// Sources, and what is only assumed (the colour of each single house is): docs/reference/kubhusen.md.
import { WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const CELLAR = 1.15; // m above the ground
const cube = (walls, more) => ({ style: WOOD, walls, roof: 'gabled', pitch: 0.9, loft: CELLAR, ...more });
const OXIDE = ['#c1a778', '#b89d6e', '#c9b588'], LIGHT = ['#dedcd3', '#d6d2c3', '#c9cdca', '#aeb8ba', '#d9cfb0', '#8d7f6c'], BRICK = ['#d3cfc4', '#c8c0b0'];
// Rows: no gables to look out of, so two dormers for each home towards the gardens in the south-west. The ridge runs along the row.
const ROW = { ridge: [-0.62, 0.78], boxes: { every: 7.7, sill: 0.7, to: [-0.8, -0.6] } };

export const LOOKS = {
  kubOxide: cube(OXIDE), kubLight: cube(LIGHT), kubBrick: cube(BRICK, { brick: 1 }),
  kubRowOxide: cube(OXIDE, ROW), kubRowLight: cube(LIGHT, ROW),
};

// Middle of each house on the map: x east, z south, metres.
const VILLAS = [
  // West of the green, then south-east of it.
  [-3477, -1571], [-3468, -1554], [-3456, -1541], [-3441, -1529], [-3438, -1509], [-3507, -1556], [-3496, -1540], [-3489, -1526], [-3478, -1510],
  [-3469, -1494], [-3533, -1545], [-3523, -1529], [-3513, -1514], [-3500, -1500], [-3491, -1481], [-3561, -1530], [-3550, -1514], [-3544, -1498],
  [-3534, -1485], [-3525, -1469], [-3514, -1453], [-3592, -1509], [-3579, -1495], [-3569, -1480], [-3556, -1466], [-3541, -1451], [-3533, -1433],
  [-3614, -1485], [-3600, -1465], [-3586, -1448], [-3574, -1430], [-3559, -1410], [-3550, -1396],
  [-3436, -1466], [-3416, -1464], [-3404, -1446], [-3389, -1436], [-3374, -1425], [-3451, -1431], [-3432, -1426], [-3417, -1416], [-3401, -1408],
  [-3389, -1396], [-3463, -1400], [-3445, -1397], [-3432, -1379], [-3417, -1370], [-3402, -1359], [-3479, -1365], [-3462, -1359], [-3447, -1350],
  [-3431, -1340], [-3417, -1330], [-3493, -1345], [-3478, -1331], [-3465, -1315], [-3449, -1302], [-3433, -1290], [-3509, -1313], [-3494, -1299],
  [-3484, -1277], [-3470, -1265], [-3448, -1261], [-3463, -1238],
];
// Roof tiles as the air photo of 2023 shows them: salmon, red-brown, orange, red, brown, mauve brown, nearly black.
const TILES = { S: '#c98e70', R: '#a8705c', O: '#d1814f', C: '#a86257', B: '#85695a', M: '#8f7168', D: '#4a4f50' };
// The rows from west to east, each from its north end, then the linked pairs along the eastern street.
const HOMES = [
  [-3663, -1544, 'S'], [-3658, -1538, 'R'], [-3652, -1533, 'S'], [-3647, -1528, 'C'], [-3642, -1522, 'D'], [-3637, -1517, 'D'], [-3631, -1512, 'B'],
  [-3607, -1556, 'R'], [-3603, -1550, 'R'], [-3599, -1543, 'O'], [-3595, -1536, 'B'],
  [-3580, -1573, 'R'], [-3576, -1567, 'R'], [-3572, -1560, 'O'], [-3568, -1554, 'R'],
  [-3557, -1596, 'B'], [-3552, -1590, 'R'], [-3548, -1583, 'B'], [-3544, -1576, 'O'], [-3540, -1570, 'O'],
  [-3535, -1622, 'B'], [-3531, -1616, 'B'], [-3527, -1610, 'B'], [-3523, -1604, 'B'], [-3519, -1597, 'B'], [-3515, -1591, 'B'], [-3511, -1585, 'B'],
  [-3515, -1651, 'M'], [-3512, -1645, 'M'], [-3508, -1638, 'M'], [-3504, -1631, 'M'],
  [-3495, -1618, 'S'], [-3491, -1611, 'S'], [-3487, -1604, 'R'], [-3483, -1598, 'S'],
  [-3487, -1665, 'R'], [-3483, -1658, 'R'], [-3479, -1652, 'R'], [-3475, -1646, 'R'],
  [-3466, -1631, 'R'], [-3462, -1624, 'C'], [-3458, -1618, 'R'], [-3453, -1611, 'C'],
  [-3442, -1583, 'B'], [-3438, -1576, 'B'],
  [-3430, -1565, 'R'], [-3426, -1559, 'R'],
  [-3419, -1548, 'S'], [-3415, -1541, 'S'],
  [-3409, -1528, 'O'], [-3407, -1521, 'O'],
  [-3397, -1496, 'R'], [-3391, -1491, 'R'],
  [-3380, -1483, 'R'], [-3374, -1478, 'R'],
  [-3364, -1470, 'O'], [-3357, -1464, 'O'],
];

export function settle(buildings, chance) {
  const cubes = VILLAS.map(([x, z]) => [x, z, 'kubLight']), homes = HOMES.map(([x, z]) => [x, z, 'kubRowLight']), found = settleHouses(buildings, [...cubes, ...homes], LOOKS);
  for (const b of buildings) {
    if (b.look !== 'kubLight' && b.look !== 'kubRowLight') continue;
    const row = b.look === 'kubRowLight', luck = chance(b);
    if (luck < 0.4) b.look = row ? 'kubRowOxide' : 'kubOxide'; else if (!row && luck > 0.86) b.look = 'kubBrick';
    if (!row) continue; // the detached ones have their roof colour from the layer 'roofs'
    const [x, z] = middle(b.r[0]), home = HOMES.find((h) => Math.abs(h[0] - x) < 2 && Math.abs(h[1] - z) < 2);
    if (home) b.rc = TILES[home[2]];
  }
  return found;
}

function middle(r) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); y0 = Math.min(y0, r[i + 1]); y1 = Math.max(y1, r[i + 1]); }
  return [(x0 + x1) / 20, -(y0 + y1) / 20];
}
