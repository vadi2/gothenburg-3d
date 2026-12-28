// Between Bockemossen and Vallhamra torg in Partille: slabs of flats of two floors, older ones of three, a home for the old, a row; and the square with its new houses (T67). The villas come from western-villas.js.
// Shapes, roofs and floors: the city's aerial photo of 2021. All walls are guesses, but for the pale gables of Bockemossen and the white on the square, which show in the photo. docs/reference/savedalen.md
import { LAMELLA, MODERN, WOOD } from '../styles.js';
import { all, keepDecks, settleHouses } from './settle.js';

const WEST = [-0.97, -0.23], SOUTH = [0.23, -0.97]; // [east, north]
const slab = (to) => ({ style: LAMELLA, walls: ['#d9c5b1'], plain: 1, roof: 'gabled', sheet: '#505455', pitch: 0.24, eaves: 0.4, stack: 0, balcony: { cols: ['#8b9190'], every: 2, from: 1, to } });
// The new houses by the square: stonecrop on the roof, and grey sheet with roof windows and terraces along the side of the balconies (read off the photo of 2021).
/** Sheet along the side [p, q] of a roof, in towards r, of which it covers the part `deep`. */
const alongSide = (p, q, r, deep = 1) => {
  const inwards = ([x, z]) => [x + (r[0] - q[0]) * deep, z + (r[1] - q[1]) * deep];
  return { at: [...p, ...q, ...inwards(q), ...inwards(p)], skin: 'steel', walls: 0.25 };
};
const NEW = { style: LAMELLA, walls: ['#e6e4de'], fresh: 1, plain: 1, roof: 'flat', deck: ['#75503f'], planted: 1, cap: '#8f979b', noPlant: 1 };
const NEW_HOUSES = [ // x, z, which way the balconies look, and where the sheet lies
  [6278.65, -1520.15, SOUTH, [[[6259.7, -1505.7], [6302.3, -1523.1], [6297.6, -1534.6], 0.36]]],
  [6316.15, -1521.7, WEST, [[[6314, -1517.6], [6307.8, -1540.5], [6316.6, -1542.8], 0.42], [[6313.7, -1500.6], [6309.4, -1516.3], [6319.6, -1519.1], 0.4]]],
  [6245.4, -1499.8, WEST, [[[6243.9, -1485.5], [6236, -1510.5], [6247, -1514], 0.4]]],
  [6286.8, -1477.6, SOUTH, [[[6277.4, -1469], [6290.8, -1472.3], [6287.9, -1484], 0.2], [[6291.2, -1470.6], [6298.9, -1472.5], [6295.7, -1485.8], 0.25]]],
  [6315.6, -1485.7, SOUTH, [[[6306.7, -1477.2], [6318.3, -1480.1], [6315.4, -1492], 0.2], [[6319, -1477.6], [6327.5, -1479.7], [6323.9, -1494.1], 0.25]]],
  [6273.7, -1438.1, WEST, [[[6267.3, -1426.2], [6262.5, -1446.5], [6277.7, -1450], 0.27]]],
  [6298.9, -1444.3, WEST, [[[6293.2, -1432], [6287.9, -1452.9], [6302.3, -1456.6], 0.27]]],
  [6323.9, -1450.5, WEST, [[[6317.9, -1438.3], [6313, -1459.2], [6327.6, -1462.7], 0.27]]],
];
const care = { style: LAMELLA, walls: ['#d8b48c'], brick: 1, plain: 1, roof: 'gabled', sheet: '#b88a66', pitch: 0.22, eaves: 0.4, stack: 0, sober: 1 };

export const LOOKS = {
  vallhamraSlabWest: slab(WEST), vallhamraSlabSouth: slab(SOUTH), vallhamraSteps: slab([0.6, -0.8]), // the last one over the edge of the ground, in two steps
 
  vallhamraOld: { style: LAMELLA, walls: ['#d9c08d', '#cfa98a', '#d8cfb8'], plain: 1, tiles: 1, roof: 'gabled', pitch: 0.5, eaves: 0.4, stack: 2, grounded: 1, balcony: { cols: ['#c9c4b4'], every: 3, from: 1, to: WEST } },
  vallhamraCare: care, vallhamraCareLow: { ...care, pitch: 0.16 },
  vallhamraRow: { style: WOOD, walls: ['#a4714f'], plain: 1, roof: 'gabled', pitch: 0.36, eaves: 0.4, stack: 0 },
  ...Object.fromEntries(NEW_HOUSES.map(([, , to, sides], i) => [`vallhamraNew${i}`, { ...NEW, balcony: { cols: ['#c5cbce'], every: 2, from: 1, to }, works: sides.map((side) => alongSide(...side)) }])),
  vallhamraTower: { style: LAMELLA, walls: ['#e6e4de'], fresh: 1, plain: 1, roof: 'flat', felt: '#737b80', cap: '#d8d8d4', balcony: { cols: ['#d39a80'], every: 1, from: 1, to: SOUTH } },
  vallhamraTall: { style: LAMELLA, walls: ['#e6e4de'], fresh: 1, plain: 1, roof: 'flat', felt: '#a4a8a8', cap: '#d8d8d4', balcony: { cols: ['#c5cbce'], every: 2, from: 1, to: SOUTH } },
  vallhamraShops: { style: MODERN, walls: ['#cfc8ba'], plain: 1, roof: 'flat', felt: '#8d8f8c', cap: '#77797a', noPlant: 1 }, vallhamraMarket: { style: MODERN, walls: ['#d9d7d0'], fresh: 1, plain: 1, roof: 'flat', felt: '#76704c', cap: '#8f979b', noPlant: 1 },
  vallhamraCentre: { style: LAMELLA, walls: ['#d9cdb6'], plain: 1, roof: 'gabled', sheet: '#b39488', pitch: 0.2, eaves: 0.4, stack: 0 },
  vallhamraClinic: { style: LAMELLA, walls: ['#c99b72'], brick: 1, plain: 1, tiles: 1, roof: 'gabled', pitch: 0.36, eaves: 0.5, stack: 0, sober: 1 },
  vallhamraBend: { style: LAMELLA, walls: ['#d8b48c'], brick: 1, plain: 1, tiles: 1, roof: 'hipped', pitch: 0.4, eaves: 0.5, stack: 0, sober: 1 }, // the curved house on Kvarnfallsvägen
  vallhamraGarages: { style: MODERN, walls: ['#d9c5b1'], plain: 1, blind: 1, roof: 'flat', felt: '#3f474a', cap: '#565d60', rim: 0.1, noPlant: 1, gates: WEST },
};

const HOUSES = [ // x, z, look
  ...all('vallhamraSlabWest', [[6295.4, -1723.3], [6306.7, -1677.7], [6214.95, -1633.35]]),
  ...all('vallhamraSlabSouth', [[6341.6, -1788.8], [6262, -1691.3], [6270.8, -1656.9], [6253.9, -1605.15], [6348.25, -1752.3], [6352.5, -1717.35]]),
  ...all('vallhamraSteps', [[6331.15, -1630.5], [6352.9, -1648.3]]),
  ...all('vallhamraGarages', [[6241.1, -1675.8], [6321.8, -1768], [6329.7, -1741.3]]),
  ...all('vallhamraCare', [[5888.3, -1626.2], [5947.65, -1609.7], [6004.1, -1613.05]]),
  ...all('vallhamraCareLow', [[5888.95, -1613.2], [5916.95, -1615.25], [5913.35, -1605.7], [5946.85, -1596.75], [5979, -1609.35]]),
  ...all('vallhamraOld', [[5851.45, -1534.5], [5821.35, -1531.1], [5934.75, -1517.85], [5896.15, -1499.8]]),
  ...all('vallhamraOld', [[5823.1, -1453.8], [5854.9, -1471.3]]),
  [6256.5, -1471, 'vallhamraTower', undefined, undefined, undefined, 13], [6189.4, -1474.6, 'vallhamraTall'], [6181.7, -1484.1, 'vallhamraMarket'], ...all('vallhamraShops', [[6171.55, -1405.5], [6223.75, -1417.05], [6168.45, -1418.6], [6220.4, -1431.55]]),
  [6203.55, -1420.3, 'vallhamraCentre'], [6139.9, -1436.1, 'vallhamraClinic'], [6241.7, -1128.6, 'vallhamraBend'],
  [5814.65, -1591.3, 'vallhamraRow'], ...NEW_HOUSES.map(([x, z], i) => [x, z, `vallhamraNew${i}`]),
];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (b.look?.startsWith('vallhamra') && b.words && b.words !== 'flat') b.gables = b.words; // which way the ridge runs
  keepDecks(buildings, LOOKS, /^vallhamraNew/);
  return found;
}
