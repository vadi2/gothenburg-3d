// Between Bockemossen and Vallhamra torg in Partille: slabs of flats of two floors, older ones of three, a home for the old, a row; and the square with its new houses (T67). The villas come from western-villas.js.
// Shapes, roofs and floors: the city's aerial photo of 2021. All walls are guesses, but for the pale gables of Bockemossen and the white on the square, which show in the photo. docs/reference/savedalen.md
import { LAMELLA, MODERN, WOOD } from '../styles.js';
import { all, settleHouses } from './settle.js';

const WEST = [-0.97, -0.23], SOUTH = [0.23, -0.97]; // [east, north]
const slab = (to) => ({ style: LAMELLA, walls: ['#d9c5b1'], plain: 1, roof: 'gabled', sheet: '#505455', pitch: 0.24, eaves: 0.4, stack: 0, balcony: { cols: ['#8b9190'], every: 2, from: 1, to } });
const care = { style: LAMELLA, walls: ['#d8b48c'], brick: 1, plain: 1, roof: 'gabled', sheet: '#b88a66', pitch: 0.22, eaves: 0.4, stack: 0, sober: 1 };

export const LOOKS = {
  vallhamraSlabWest: slab(WEST), vallhamraSlabSouth: slab(SOUTH),
  vallhamraOld: { style: LAMELLA, walls: ['#d9c08d', '#cfa98a', '#d8cfb8'], plain: 1, tiles: 1, roof: 'gabled', pitch: 0.5, eaves: 0.4, stack: 2, grounded: 1, balcony: { cols: ['#c9c4b4'], every: 3, from: 1, to: WEST } },
  vallhamraCare: care, vallhamraCareLow: { ...care, pitch: 0.16 },
  vallhamraRow: { style: WOOD, walls: ['#a4714f'], plain: 1, roof: 'gabled', pitch: 0.36, eaves: 0.4, stack: 0 },
  vallhamraNew: { style: LAMELLA, walls: ['#e6e4de'], fresh: 1, plain: 1, roof: 'flat', felt: '#7a5646', cap: '#8f979b', noPlant: 1, balcony: { cols: ['#c5cbce'], every: 2, from: 1, to: SOUTH } },
  vallhamraNewEast: { style: LAMELLA, walls: ['#e6e4de'], fresh: 1, plain: 1, roof: 'flat', felt: '#7a5646', cap: '#8f979b', noPlant: 1, balcony: { cols: ['#c5cbce'], every: 2, from: 1, to: WEST } },
  vallhamraTower: { style: LAMELLA, walls: ['#e6e4de'], fresh: 1, plain: 1, roof: 'flat', felt: '#8b8f90', cap: '#d8d8d4', balcony: { cols: ['#d39a80'], every: 1, from: 1, to: SOUTH } },
  vallhamraTall: { style: LAMELLA, walls: ['#e6e4de'], fresh: 1, plain: 1, roof: 'flat', felt: '#a4a8a8', cap: '#d8d8d4', balcony: { cols: ['#c5cbce'], every: 2, from: 1, to: SOUTH } },
  vallhamraShops: { style: MODERN, walls: ['#cfc8ba'], plain: 1, roof: 'flat', felt: '#8d8f8c', cap: '#77797a', noPlant: 1 }, vallhamraMarket: { style: MODERN, walls: ['#d9d7d0'], fresh: 1, plain: 1, roof: 'flat', felt: '#76704c', cap: '#8f979b', noPlant: 1 },
  vallhamraCentre: { style: LAMELLA, walls: ['#d9cdb6'], plain: 1, roof: 'gabled', sheet: '#b39488', pitch: 0.2, eaves: 0.4, stack: 0 },
  vallhamraClinic: { style: LAMELLA, walls: ['#c99b72'], brick: 1, plain: 1, tiles: 1, roof: 'gabled', pitch: 0.36, eaves: 0.5, stack: 0, sober: 1 },
  vallhamraBend: { style: LAMELLA, walls: ['#d8b48c'], brick: 1, plain: 1, tiles: 1, roof: 'hipped', pitch: 0.4, eaves: 0.5, stack: 0, sober: 1 }, // the curved house on Kvarnfallsvägen
  vallhamraGarages: { style: MODERN, walls: ['#d9c5b1'], plain: 1, blind: 1, roof: 'flat', felt: '#3f474a', cap: '#565d60', rim: 0.1, noPlant: 1, gates: WEST },
};

const HOUSES = [ // x, z, look
  ...all('vallhamraSlabWest', [[6295.4, -1723.3], [6306.7, -1677.7], [6214.95, -1633.35]]),
  ...all('vallhamraSlabSouth', [[6341.6, -1788.8], [6262, -1691.3], [6270.8, -1656.9], [6253.9, -1605.15]]),
  ...all('vallhamraGarages', [[6241.1, -1675.8], [6321.8, -1768], [6329.7, -1741.3]]),
  ...all('vallhamraCare', [[5888.3, -1626.2], [5947.65, -1609.7], [6004.1, -1613.05]]),
  ...all('vallhamraCareLow', [[5888.95, -1613.2], [5916.95, -1615.25], [5913.35, -1605.7], [5946.85, -1596.75], [5979, -1609.35]]),
  ...all('vallhamraOld', [[5851.45, -1534.5], [5821.35, -1531.1], [5934.75, -1517.85], [5896.15, -1499.8]]),
  ...all('vallhamraOld', [[5823.1, -1453.8], [5854.9, -1471.3]]), ...all('vallhamraNew', [[6286.8, -1477.6], [6315.6, -1485.7]]), ...all('vallhamraNewEast', [[6273.7, -1438.1], [6298.9, -1444.3], [6323.9, -1450.5], [6245.4, -1499.8]]),
  [6256.5, -1471, 'vallhamraTower', undefined, undefined, undefined, 13], [6189.4, -1474.6, 'vallhamraTall'], [6181.7, -1484.1, 'vallhamraMarket'], ...all('vallhamraShops', [[6171.55, -1405.5], [6223.75, -1417.05], [6168.45, -1418.6], [6220.4, -1431.55]]),
  [6203.55, -1420.3, 'vallhamraCentre'], [6139.9, -1436.1, 'vallhamraClinic'], [6241.7, -1128.6, 'vallhamraBend'],
  [5814.65, -1591.3, 'vallhamraRow'], [6278.65, -1520.15, 'vallhamraNew'], [6316.15, -1521.7, 'vallhamraNewEast'],
];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (b.look?.startsWith('vallhamra') && b.words && b.words !== 'flat') b.gables = b.words; // which way the ridge runs
  return found;
}
