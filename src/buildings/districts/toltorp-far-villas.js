// The villas of Mölndal beyond the southern edge of the map, x 1000 to 1760, z 4316 to 4700, on both sides of the road to the roundabout (1465,4600).
// Outlines, heights and roof colours: pipeline/toltorp-far-villas.json. Sources, and what is a guess: docs/reference/toltorp.md.
import { LAMELLA, PLAIN, WOOD } from '../styles.js';
import { boxMiddle, houseAt } from './settle.js';

export const LOOKS = {
  tfVilla: { style: WOOD, closes: 1, walls: ['#e4e2da', '#dfdccf', '#e6e3dc', '#d8cfae', '#c9b48a', '#8c4a3a'] },
  tfLow: { style: LAMELLA, closes: 1, walls: ['#d9d4c6', '#cfc8b8', '#8a5f50', '#b7a083', '#e2ded2'], plain: 1 }, // long houses of one floor
  tfHall: { style: LAMELLA, closes: 1, plain: 1, walls: ['#cfc6b4'] },
  tfShed: { style: PLAIN, walls: ['#cfccc2', '#8c4a3a', '#6b5a4c'] },
};
const AREA = [1000, 4316, 1760, 4700]; // x0, z0, x1, z1, m: here every house without a look is one of these
const HALL = [[1377.55, 4619.25]];

// Roofs that are more than a ridge along the house, off the photo of 2021: wings where the outline has them, and a ridge across the longer side.
const WINGS = [
  [1204.5, 4346.9], [1213.2, 4373.9], [1439.5, 4405.4], [1330.4, 4414], [1232, 4416], [1470.6, 4419.6], [1372.2, 4421.4], [1245.8, 4434.7], [1256.3, 4452.4],
  [1396.5, 4455.9], [1481.2, 4465.4], [1392.2, 4497.2], [1635, 4501.1], [1119.8, 4502.9], [1572.2, 4503.4], [1051.4, 4509.4], [1409.8, 4513.6],
  [1548, 4517.1], [1020.5, 4520.1], [1477.2, 4532.6], [1062.2, 4533.1], [1668, 4533.2], [1560, 4540.2], [1127, 4541.4], [1101.2, 4541.9], [1679.5, 4549.6],
  [1573.4, 4557.1], [1690.8, 4564.5], [1587.2, 4571.6], [1160.1, 4577.1], [1635, 4582.8], [1388.8, 4584.9], [1484.8, 4587.9], [1597.9, 4588.4], [1176.7, 4594.4],
  [1647.8, 4600.1], [1613.3, 4602.4], [1716.5, 4604], [1503.5, 4603.9], [1571.3, 4614.4], [1661.9, 4616.9], [1623.5, 4619.1], [1169.2, 4619.5], [1377.5, 4619.2],
  [1735.7, 4625.6], [1583.4, 4627.2], [1200.8, 4630.9], [1638.5, 4632.4], [1601.2, 4640.4], [1650.9, 4649.2], [1615.9, 4653.2], [1569.6, 4659.5], [1661.7, 4664.9],
  [1630.8, 4666.4], [1583.3, 4672.1], [1645, 4683.3], [1600, 4687.6], [1716.2, 4696.6], [1616.5, 4699.6],
];
const ACROSS = [
  [1407.8, 4414.4], [1576.5, 4423.6], [1424.2, 4424.7], [1594.3, 4435.4], [1464.4, 4452.4], [1630.3, 4457.4], [1361, 4465.1], [1650, 4467.2], [1498.2, 4476.4],
  [1669.2, 4485.6], [1014.1, 4488.1], [1237.5, 4593.4], [1328.4, 4615.7], [1518.3, 4616.4], [1534.6, 4631],
];

// Where the ground falls most under a house, the guessed height left less than 2.37 m of its wall above the lawn at the highest corner. These, in decimetres, leave 2.5 m or a little more
// (measured in the built model: the roof takes up to 0.9 m off a guessed height, see planRoof in extrude.js).
const HIGHER = [
  [1716.9, 4603.7, 59], [1546.1, 4424.3, 54], [1505.4, 4444.2, 51], [1700, 4675.6, 47], [1486.4, 4435.6, 49], [1677.6, 4635.6, 44], [1090.8, 4511.8, 44],
  [1735.7, 4625.7, 52], [1716.3, 4696.6, 54], [1576.5, 4423.6, 54], [1470.6, 4419.6, 57], [1630.3, 4457.4, 53], [1612.4, 4445.6, 52],
];

export const settle = (buildings) => {
  let found = 0;
  for (const b of buildings) {
    if (b.look || b.mh) continue;
    const r = b.r[0], [x, z] = boxMiddle(r);
    if (x < AREA[0] || x > AREA[2] || z < AREA[1] || z > AREA[3]) continue;
    b.look = houseAt(HALL, r) ? 'tfHall' : b.c !== 'detached' ? 'tfShed' : b.h < 40 ? 'tfLow' : 'tfVilla';
    b.gables = houseAt(WINGS, r) ? 'W' : houseAt(ACROSS, r) ? 'V' : b.gables;
    const higher = houseAt(HIGHER, r);
    if (higher) b.h = higher[2];
    found++;
  }
  return found;
};
