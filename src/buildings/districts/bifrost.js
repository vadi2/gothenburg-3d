// Bifrost in Mölndal, beyond the southern edge of the map, x 1190 to 1890 and z 4690 to 5170: the yellow slabs of 1968 to 1971 with their garages, the home for the old, the school and the nursery under Västerberget, the church, and the villas on Fallströmsgatan.
// Outlines and heights: pipeline/bifrost.json. What was read off the inventory of 1999 and what is a guess: docs/reference/bifrost.md.
import { LAMELLA, PLAIN, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const YELLOW = '#ae9b70', BROWN_BRICK = '#6b4a3e', WHITE = '#e6e4dd', FELT = '#4b4c4d', EDGE = '#3a3532';
// The ways the walls face, [east, north]. Balconies are on every long wall to the south-west and north-west, doors and bands of windows on the others: longer than 1, so that both of a pair count.
const NW = [-0.65, 0.76], SE = [0.65, -0.76], SW = [-0.76, -0.65], NE = [0.76, 0.65], WEST = [-1.08, 0.085], EAST = [1.08, -0.085];
/** A slab of four floors, a stairwell every 17 m: balconies in pairs between white screens on one side, on the other short bands of windows with brown brick between them. */
const slab = (front, more) => ({
  style: LAMELLA, walls: [YELLOW], brick: 1, roof: 'hipped', felt: FELT, pitch: 0.2, eaves: 0.5, soffit: EDGE, gable: YELLOW, stack: 0, plain: 1, grounded: 1,
  balcony: { cols: [front], every: 1, from: 0, pairs: 17, min: 20, to: WEST }, fields: { col: WHITE, pairs: 17, to: WEST }, wells: { col: YELLOW, every: 17, brick: 1 },
  bands: { col: BROWN_BRICK, from: 0.28, to: 0.78, ground: 1, side: EAST, fronts: 1 }, ...more,
});
/** A garage beside a villa, its doors on the wall towards the street or the drive on OpenStreetMap. */
const garage = (gates) => ({ style: PLAIN, walls: ['#d2cec2', '#8c5046', '#c3b48c'], gates });
const rowGarage = (wall, to, cols) => ({ style: PLAIN, walls: [wall], roof: 'flat', cap: '#2f2d2c', gates: to, noPlant: 1, art: [{ kind: 'rowgates', to, min: 8, cols, post: wall, board: '#2f2d2c' }] });
const RED_AND_BLUE = ['#c4553a', '#8fb0b8'], YELLOW_BOARDS = '#d0a83c';

export const LOOKS = {
  bifRull: slab('#b08c78', { bands: { col: BROWN_BRICK, from: 0.28, to: 0.78, ground: 1, side: EAST, fronts: 1, between: WHITE } }),
  bifPinn: slab('#e0ddd4'),
  bifKlover: slab('#b08c78', { bend: 1, tiles: 1 }), bifDriv: slab('#b08c78', { bend: 1, tiles: 1, walls: ['#b3946a'], gable: '#b3946a' }),
  bifGarSW: rowGarage(YELLOW_BOARDS, SE, RED_AND_BLUE), bifGarNW: rowGarage(YELLOW_BOARDS, NW, RED_AND_BLUE), bifGarNE: rowGarage(YELLOW_BOARDS, SW, RED_AND_BLUE),
  bifGarRed: rowGarage('#8c4035', SW, ['#a89f90']),
  bifGarPale: rowGarage('#c3c5c2', NE, ['#dadbd8']), bifGarPaleEast: rowGarage('#c3c5c2', SW, ['#dadbd8']),
  bifHome: { style: LAMELLA, walls: ['#8f4a3e'], brick: 1, roof: 'hipped', bend: 1, tiles: 2, sheet: '#74797c', pitch: 0.22, eaves: 0.5, soffit: '#4d443f', stack: 0, plain: 1, fields: { col: '#c9a03c', at: [[0.38, 0.62]] } },
  bifCanopy: { style: PLAIN, walls: ['#6b5a4c'], roof: 'flat', cap: '#4d443f' },
  bifNursery: { style: WOOD, fresh: 1, walls: ['#5a3a2c'], roof: 'hipped', bend: 1, tiles: 2, felt: '#55504c', pitch: 0.3, eaves: 0.8, soffit: '#3a2c25', plain: 1, stack: 0 },
  bifNurseryRow: { style: WOOD, fresh: 1, walls: ['#5a3a2c'], roof: 'gabled', felt: '#55504c', pitch: 0.3, plain: 1, stack: 0 },
  bifSchool: { style: WOOD, fresh: 1, walls: ['#8c3f34'], roof: 'hipped', bend: 1, tiles: 2, felt: FELT, pitch: 0.12, eaves: 0.5, soffit: EDGE, plain: 1, stack: 0 },
  bifShops: { style: LAMELLA, walls: [YELLOW], brick: 1, roof: 'flat', cap: EDGE, board: 0.7, plain: 1 },
  bifChurch: { style: LAMELLA, walls: ['#cbb996'], brick: 1, roof: 'hipped', bend: 1, tiles: 2, felt: '#6d5a50', pitch: 0.45, eaves: 0.5, plain: 1, stack: 0 },
  bifYellow: { style: LAMELLA, walls: ['#d8bd6c'], roof: 'flat', cap: '#5d6164', plain: 1 },
  bifKiosk: { style: LAMELLA, walls: ['#b9a382'], brick: 1, roof: 'flat', cap: EDGE, board: 0.6, plain: 1 },
  bifLow: { style: LAMELLA, walls: ['#c3b48c', '#8a5b4b', '#cfc9ba'], roof: 'flat', cap: '#5d6164', plain: 1 }, // a guess
  bifHut: { style: PLAIN, walls: ['#5a3a2c', '#8c4a3a', '#cfccc2'] }, bifShed: { style: PLAIN, walls: ['#6b4a3a', '#8c4a3a', '#c9a94e'] },
  bifVilla: { style: WOOD, roof: 'gabled', walls: ['#e4e2da', '#dfdccf', '#d8cfae', '#c9b48a', '#8c4a3a', '#b9b9b0'] },
  bifVillaBrick: { style: LAMELLA, villa: 1, walls: ['#b09b72', '#8a5b4b'], brick: 1, roof: 'gabled', pitch: 0.55, eaves: 0.4, plain: 1 },
  bifTwin: { style: WOOD, roof: 'gabled', walls: ['#dfdccf'] },
  bifFlats: { style: LAMELLA, walls: ['#d8c9a0', '#cfa98a'], roof: 'gabled', tiles: 1, pitch: 0.5, eaves: 0.4, balcony: { cols: ['#e2e0d8'], every: 3, from: 1 } }, // a guess
  bifCorner: { style: LAMELLA, walls: ['#d2c39c'], roof: 'gabled', bend: 1, tiles: 1, pitch: 0.38, eaves: 0.35, balcony: { cols: ['#d8d2c2'], every: 3, from: 0, to: WEST } }, // a guess, after its neighbours in Bosgården
  bifGarageNE: garage(NE), bifGarageNW: garage(NW), bifGarageSE: garage(SE), bifGarageSW: garage(SW),
};

// The middle of each house, x and z.
const HOUSES = {
  bifRull: [[1482.2, 4765.65], [1407.3, 4767.05], [1455.7, 4834.4], [1333.9, 4841.35], [1366.05, 4880.95]],
  bifPinn: [[1576.55, 4852.95], [1496.25, 4859.2], [1543, 4925.7], [1414.2, 4939.4], [1446.65, 4976.75], [1536.1, 5081.8]],
  bifKlover: [[1612.7, 4980.75]],
  bifDriv: [[1692.6, 5077.65]],
  bifGarPale: [[1516.55, 4747.25]],
  bifGarPaleEast: [[1533.85, 4746.5]],
  bifGarSW: [[1380.7, 4894.7]],
  bifGarNW: [[1411.55, 4885.95], [1403.1, 4921.8]],
  bifGarNE: [[1663.7, 4896.9]],
  bifGarRed: [[1727.05, 4926.5]],
  bifHome: [[1321.75, 4718.5]],
  bifCanopy: [[1340.85, 4704.2]],
  bifNursery: [[1373.55, 5035]],
  bifSchool: [[1402.95, 5119.2]],
  bifShops: [[1474, 5068.65]],
  bifChurch: [[1855.4, 5039.65]],
  bifYellow: [[1843.5, 4893.65]],
  bifKiosk: [[1773.65, 4923.75]],
  bifLow: [[1272.35, 4899.2], [1300.55, 4912.35], [1288.3, 4911.05], [1313.95, 5020.8]],
  bifNurseryRow: [[1304.95, 5068.65]],
  bifHut: [[1356.6, 4987.45], [1396.1, 5029.4], [1589.8, 4701.7], [1754.65, 4713], [1766.3, 4738.7], [1748.35, 4742.35], [1633.05, 4743.75], [1649.15, 4760.55], [1758.7, 4794.3], [1693.05, 4799.65], [1864.3, 4834.55], [1832.95, 4852.05]],
  bifShed: [[1552.95, 5037.8], [1801.95, 5072.7], [1548.25, 5050.5], [1297.8, 4709.2], [1414.75, 4805.3], [1424.3, 4829.85], [1429, 4865.35], [1451.5, 4873.65], [1320.15, 4896.25], [1467, 4909.2], [1476, 4924.6], [1500, 4929.85], [1494.35, 4966.9], [1593.6, 4981.9], [1590.95, 4990.55], [1580, 4993.85], [1587.8, 4998.2], [1845.3, 5003.1], [1347.3, 5060.5], [1438.8, 5068.35]],
  bifCorner: [[1876.45, 4944.75]],
  bifVilla: [[1675.45, 4703.85], [1728.3, 4708.1], [1692.2, 4718.75], [1634.6, 4716], [1746.7, 4726.15], [1705.8, 4732.1], [1650.7, 4731.7], [1722.65, 4747.85], [1765.25, 4758.85], [1780.3, 4768.65], [1709.85, 4792.7], [1774.95, 4799.55], [1824.85, 4839.95], [1865.35, 4855.15], [1842.2, 4856.05], [1203.2, 4704.75], [1196.3, 4721.7]],
  bifGarageNE: [[1624.8, 4712.9], [1816.55, 4824.05]],
  bifGarageNW: [[1715.1, 4725.95]],
  bifGarageSE: [[1697.2, 4707.8], [1726.8, 4736.5]],
  bifGarageSW: [[1748.55, 4794.25], [1727.7, 4825.15], [1852.95, 4843.45], [1748, 4844.1], [1767.75, 4860.5], [1855.1, 4862.05]],
  bifVillaBrick: [[1666, 4745.85], [1680.85, 4759.4], [1740.65, 4761], [1696, 4774.35], [1725.55, 4808.85], [1805.65, 4827.6], [1775.6, 4871.85]],
  bifTwin: [[1745.55, 4824.15], [1766.65, 4844.15]],
  bifFlats: [[1830.95, 4780.35], [1856.5, 4790.8], [1824.7, 4793.45], [1890, 4803.5], [1852.6, 4805.3], [1881.85, 4816.2]],
};

export const settle = (buildings) => settleHouses(buildings, Object.entries(HOUSES).flatMap(([look, at]) => at.map(([x, z]) => [x, z, look])), LOOKS);
