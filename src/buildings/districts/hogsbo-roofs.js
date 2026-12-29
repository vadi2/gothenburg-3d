// In the works of Högsbo (T61), as the city's aerial photo of 2025 (CC0) shows them from above: the factory by the motorway, whose roofs lie at twelve heights with air ducts and plant all over them, and the house of three
// orange wings round a court, with a great flat hall behind it. The pieces: pipeline/blocks/hogsbo_works.py, cut on the city's survey. Metres, x east and z south. docs/reference/hogsbo-works.md
import { INDUSTRY, LAMELLA } from '../styles.js';
import { CLOSED } from './rows.js';
import { houseAt, nameLooks, settleHouses } from './settle.js';

const round = (n) => Math.round(n * 100) / 100;
/** Four corners round (x, z) for `works`: `a` to either side along the direction [ux, uz], `b` across it. */
const corners = (x, z, [ux, uz], a, b) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([u, v]) => [round(x + ux * a * u - uz * b * v), round(z + uz * a * u + ux * b * v)]);
/** The direction across the factory, from its western wall to its eastern. */
const ACROSS = [0.98, -0.2];
/** What stands on a roof, read off the photo, where a roof leans south by about a quarter of its height: `lean` m, taken off again; 0 where the place is the survey's. */
export const onRoof = (lean) => ({
  /** A box round (x, z): half its width, half its length along the factory, its height; `more`: rows. */
  box: (x, z, wide, long, walls, skin = 'white', more) => ({ at: corners(x, z - lean, ACROSS, wide, long), skin, walls, ...more }),
  /** An air duct along the points x, z, x, z ...: a box for each straight piece, half a width longer at both ends so that they meet in the bends. */
  duct(points, width = 0.9, walls = 1.2, skin = 'pale') {
    const pieces = [];
    for (let i = 0; i + 3 < points.length; i += 2) {
      const [x0, z0, x1, z1] = points.slice(i, i + 4), l = Math.hypot(x1 - x0, z1 - z0);
      pieces.push({ at: corners((x0 + x1) / 2, (z0 + z1) / 2 - lean, [(x1 - x0) / l, (z1 - z0) / l], (l + width) / 2, width / 2), skin, walls });
    }
    return pieces;
  },
});

const low = onRoof(1.5), hall = onRoof(2.5), mid = onRoof(4), high = onRoof(5);

const HALL = [
  // Ducts in the north
  ...hall.duct([-1717.3, 5039.1, -1709.5, 5036.8, -1705.9, 5052.3, -1701.4, 5075.9, -1695.5, 5074.1], 1.2, 1.5), ...hall.duct([-1709.1, 5045.9, -1700.5, 5090.5], 0.6, 0.8, 'sheet'),
  ...hall.duct([-1749.5, 5070, -1750.9, 5056.8, -1745.9, 5055.5]), ...hall.duct([-1745.9, 5057.7, -1748.6, 5058.8, -1746.4, 5070.9, -1747.3, 5074.1, -1744.1, 5091.4]),
  ...hall.duct([-1716.8, 5055.5, -1716.5, 5058.2, -1712.3, 5057.7, -1709.5, 5072.3, -1713.2, 5073.2]), ...hall.duct([-1708.2, 5092.3, -1724.5, 5095.5, -1721.4, 5106.8], 1.6, 0.6, 'light'),
  // One along the whole roof, those of the south-west
  ...hall.duct([-1735.7, 5070, -1730, 5097.7, -1723.2, 5130, -1719.5, 5144.5, -1715, 5143.6, -1709.1, 5170.5], 0.7, 0.9, 'light'), ...hall.duct([-1750, 5108.6, -1747.3, 5108.6, -1743.2, 5130, -1738.6, 5150.3, -1744.5, 5151.4], 0.8, 1),
  ...hall.duct([-1722.3, 5156.8, -1719.5, 5171.4, -1747.3, 5178.2, -1749.1, 5169.5]), ...hall.duct([-1745, 5153.2, -1740.9, 5170.6, -1735.5, 5169.5, -1731.8, 5185, -1728.2, 5199.5], 0.9, 1.4),
  ...hall.duct([-1674.5, 5158.6, -1687.3, 5160.9, -1687.3, 5166.8, -1719.1, 5173.2, -1718.6, 5175.9, -1748.6, 5181.4, -1752.7, 5155], 0.8, 1), ...hall.duct([-1736.4, 5201.8, -1697.7, 5192.7], 1.1, 1.6),
  // and of the south-east
  ...hall.duct([-1691.8, 5115, -1686.8, 5136.8, -1695.5, 5139.5], 1.3, 2, 'white'), ...hall.duct([-1705, 5115.9, -1705.9, 5124.1, -1703.2, 5139.5], 0.7, 1.2, 'sheet'), ...hall.duct([-1690, 5152.3, -1669.5, 5148.2]),
  ...hall.duct([-1672.3, 5135.9, -1661.4, 5185.5, -1669.1, 5187.7]), ...hall.duct([-1678.6, 5150.9, -1670.9, 5190.9]),
  // Air handling: long white boxes
  hall.box(-1702.7, 5127, 1.8, 5, 2.6), hall.box(-1699, 5145.5, 2, 4.3, 2.4), hall.box(-1694.5, 5144, 1.3, 3, 2), hall.box(-1696.8, 5157, 1.5, 4, 2.2, 'cream'), hall.box(-1690.9, 5175, 1.7, 5.2, 2.6), hall.box(-1686.4, 5178, 0.8, 6, 1.8, 'cream'),
  hall.box(-1687.8, 5184.5, 2.6, 0.7, 1.8, 'cream'), hall.box(-1756.8, 5163, 1.4, 5.3, 2.6), hall.box(-1750.9, 5162.5, 1.7, 7, 2.4, 'cream'), hall.box(-1738.2, 5185, 5.6, 1.2, 2.2), hall.box(-1693, 5197, 5, 1.3, 2.4, 'cream'),
  hall.box(-1717.7, 5053.2, 1.7, 1.5, 2.2), hall.box(-1688.6, 5117.7, 1.4, 1.2, 2), hall.box(-1695, 5111.4, 0.8, 1.3, 2.4), hall.box(-1699.5, 5115, 1.3, 1.6, 2.6, 'sheet'), hall.box(-1704.1, 5105, 1.3, 1, 1.5),
  hall.box(-1709.1, 5189.5, 0.8, 3.2, 1.4, 'pale'), hall.box(-1735, 5189, 0.7, 2.3, 1.2, 'pale'), hall.box(-1723.2, 5109.5, 1, 1.7, 1.6, 'sheet'), hall.box(-1718.6, 5115.5, 0.8, 1.9, 1.4, 'pale'), hall.box(-1714.5, 5048.2, 1.7, 2.8, 2.2, 'sheet'),
  // Coolers, in rows
  hall.box(-1762.6, 5048, 1.2, 2, 1.6, 'sheet', { rows: 3, fill: 0.8 }), hall.box(-1762.5, 5056.4, 1.2, 1.8, 1.6, 'pale', { rows: 2, fill: 0.9 }), hall.box(-1761.6, 5064, 1.1, 3.8, 1.6, 'pale', { rows: 4, fill: 0.9 }),
  hall.box(-1710.5, 5087.5, 1.2, 2.4, 1.8, 'white', { rows: 3, fill: 0.9 }), hall.box(-1705, 5086.5, 0.6, 2.5, 1.2, 'pale', { rows: 2, fill: 0.8 }),
  // Two grey houses on the roof, a raised part in the south-east, machines without a cover
  hall.box(-1738.5, 5060, 3.3, 9, 2.6, 'drab'), hall.box(-1742.3, 5049.5, 2, 2.8, 2.2, 'drab'), hall.box(-1677.6, 5142, 4, 5, 1.2, 'dark'), hall.box(-1701.4, 5160, 1.2, 3.5, 1.8, 'dark'), hall.box(-1714, 5066.5, 1, 4, 1.6, 'dark'), hall.box(-1732.5, 5068.5, 2.4, 1.2, 1.6, 'dark'),
  // Orange and red-brown ones
  hall.box(-1681.8, 5164.5, 1.3, 2.6, 1.6, 'orange'), hall.box(-1728, 5092.5, 0.8, 2.6, 1.4, 'orange'), hall.box(-1726.8, 5076.8, 1.1, 1.3, 1.5, 'rose'), hall.box(-1729.5, 5076, 0.8, 1, 1.4, 'sheet'),
  ...[[-1725.5, 5083.2], [-1718.6, 5081.8], [-1709.1, 5079.7], [-1704.5, 5078.6], [-1715.5, 5096.8], [-1694.7, 5082.1], [-1698.5, 5084.6]].map(([x, z]) => hall.box(x, z, 0.5, 0.5, 0.7, 'orange')),
];

const works = (felt, more) => ({ style: INDUSTRY, walls: ['#c4c6c4'], brick: 0, roof: 'flat', felt, cap: felt, noPlant: 1, ...more });
const TALL = { hall: 6, walls: ['#8798a8'] }, LOW = { hall: 1, grounded: 1 };
const orange = { style: LAMELLA, walls: ['#d3cab4'], plain: 1, grounded: 1, sober: 1, stack: 0, noPlant: 1 };
const flat = (felt, more) => works(felt, { walls: ['#d9d8d1'], ...more });

/** The middle of the piece, x and z; its look; its floor in metres above the sea: 15.2 as in the survey, less in the west and the main hall of the factory, where the game's ground is lower; the house of three wings on the game's
 * ground, 2 m below the survey's. */
const HOUSES = [
  [-1713, 5119.2, works('#5e656a', { hall: 3, works: HALL }), 13.2],
  [-1683.2, 5092.6, works('#666d70', { works: low.duct([-1684.1, 5100, -1680.5, 5099.4, -1676.8, 5115.9, -1673.6, 5131.8]) }), 15.2],
  [-1734.2, 5030.3, works('#697072', { ...TALL, hall: 4, works: [mid.box(-1733.2, 5035.2, 1, 2.3, 1, 'drab'), mid.box(-1724.6, 5033.8, 1, 3, 1.8, 'pale', { rows: 3, fill: 0.9 }), mid.box(-1719.6, 5032.7, 1, 3, 1.8, 'pale', { rows: 3, fill: 0.9 })] }), 15.2],
  [-1734.5, 5003.3, works('#626a6d', { ...TALL, tower: [
    { style: CLOSED, ring: [-1744.5, -4998.5, -1738.5, -5026, -1729.5, -5024, -1734.5, -4998], h: 36.7, wall: '#a9b0b2', cap: '#6f7677', noPlant: 1 },
    { style: CLOSED, ring: [-1744, -4999, -1743, -5002.2, -1734.4, -5001.2, -1735, -4998.6], from: 36.7, h: 38.7, wall: '#8d9495', cap: '#6f7677', noPlant: 1 }],
  works: [high.box(-1727.5, 5026, 1.8, 1.6, 1.5, 'sheet')] }), 15.2],
  [-1725.9, 4987, works('#8b8a86', { ...TALL, hall: 4 }), 15.2], [-1715.2, 5006.8, works('#747470', { works: [low.box(-1714.3, 5015.6, 2.8, 0.5, 1), onRoof(0).box(-1714.3, 5018.7, 1.7, 1.7, 13.4, 'sheet')] }), 15.2],
  [-1760.7, 5018.5, works('#8a8f92', { works: [low.box(-1764.6, 5009.9, 1.2, 0.8, 1.2)] }), 15.2], [-1696.3, 5037.6, works('#6b7173'), 15.2], [-1768, 5040.5, works('#c9993f', { walls: ['#d3a348'] }), 15.2],
  [-1768.2, 5052.8, works('#6a6e71', LOW), 12.4],
  [-1764.5, 5136.7, works('#77838b', { ...LOW, works: [[-1766.3, 5147.3], [-1760.4, 5145.8]].map(([x, z]) => low.box(x, z, 2.2, 5, 1.7, 'sheet', { rows: 4, fill: 0.6 })) }), 11.6],
  [-1761, 5184, works('#6e6c69', { ...LOW, works: [...low.duct([-1769.5, 5171.4, -1757, 5170.5], 1.2, 1.2, 'cream'), low.box(-1758.6, 5202.7, 0.5, 1.3, 1.4)] }), 11.6],
  [-1688.5, 5200.5, works('#5d676b', { ...TALL, walls: ['#c4c6c4'], hall: 3 }), 15.2], [-1703.8, 5203.8, works('#747e82'), 15.2],
  // The three wings: one ridge that turns two corners. The great hall: three low folds, rooflights in rows
  [-1534.4, 4681.6, { ...orange, roof: 'gabled', pitch: 0.35, sheet: '#b9826e', turn: [[-1516.5, -4657], [-1550.2, -4663.2], [-1542.2, -4704.6], [-1509, -4698.4], 11] }, 17.6],
  [-1515.4, 4676.5, flat('#cfdadd'), 17.6],
  [-1495.3, 4674, flat('#8b9294', { works: [
    { at: [-1518.1, 4647.6, -1483.5, 4641.1, -1472.6, 4700.3, -1507.3, 4706.8], skin: 'steel', rise: 1.1, rows: 3 },
    ...[[-1511.3, 4655.6], [-1506.2, 4654.7], [-1492, 4652], [-1485, 4650.7], [-1508.3, 4671.5], [-1503.2, 4670.7], [-1496.2, 4669.4], [-1489, 4668.1], [-1483.7, 4667.2], [-1504.8, 4691], [-1499.5, 4690.1], [-1485.5, 4687.6], [-1478.4, 4686.3]].map(([x, z]) => onRoof(0).box(x, z, 1, 0.8, 1.3))] }), 17.6],
  [-1485.4, 4707.5, flat('#e3e7e6'), 17.6], [-1555.6, 4695, flat('#a9abad'), 17.6],
];
const { LOOKS, named } = nameLooks('hogsboRoofs', HOUSES.map((h) => h.slice(0, 3)));
export { LOOKS };
export const FLOORS = HOUSES.map(([x, z, , floor]) => [x, z, floor]); // for tests/solar-panels.mjs

/** Gives each piece its look and its floor. */
export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) {
    if (!(b.look in LOOKS)) continue;
    b.floor = houseAt(HOUSES, b.r[0])[3]; b.exact = 1;
    b.deep = 3; // the factory stands across the end of the height grid, z 5168; no harm to the others
  }
  return found;
}
