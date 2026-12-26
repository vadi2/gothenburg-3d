// Between Bockemossen and Vallhamra torg in Partille: slabs of flats of two floors, older ones of three, a home for the old, a row and two of the new houses on the square (T67). The villas come from western-villas.js.
// Shapes, roofs and floors: the city's aerial photo of 2021. All walls are guesses, but for the pale gables of Bockemossen and the white on the square, which show in the photo. docs/reference/savedalen.md
import { LAMELLA, MODERN, WOOD } from '../styles.js';
import { all, settleHouses } from './settle.js';

const WEST = [-0.97, -0.23], SOUTH = [0.23, -0.97]; // [east, north]
const slab = (to) => ({ style: LAMELLA, walls: ['#d9c5b1'], plain: 1, roof: 'gabled', sheet: '#4a5356', pitch: 0.24, eaves: 0.4, stack: 0, balcony: { cols: ['#8b9190'], every: 2, from: 1, to } });
const care = { style: LAMELLA, walls: ['#d8b48c'], brick: 1, plain: 1, tiles: 1, roof: 'gabled', pitch: 0.22, eaves: 0.4, stack: 0, sober: 1 };

export const LOOKS = {
  vallhamraSlabWest: slab(WEST), vallhamraSlabSouth: slab(SOUTH), vallhamraSlabLong: slab([0.64, -0.77]),
  vallhamraOld: { style: LAMELLA, walls: ['#d9c08d', '#cfa98a', '#d8cfb8'], plain: 1, tiles: 1, roof: 'gabled', pitch: 0.5, eaves: 0.4, stack: 2, grounded: 1, balcony: { cols: ['#c9c4b4'], every: 3, from: 1, to: WEST } },
  vallhamraCare: care, vallhamraCareLow: { ...care, pitch: 0.16 },
  vallhamraRow: { style: WOOD, walls: ['#a4714f'], plain: 1, roof: 'gabled', pitch: 0.36, eaves: 0.4, stack: 0 },
  vallhamraNew: { style: MODERN, walls: ['#e6e4de'], fresh: 1, plain: 1, roof: 'flat', felt: '#7a5646', cap: '#8f979b', noPlant: 1, balcony: { cols: ['#c5cbce'], every: 2, from: 1, to: SOUTH } },
  vallhamraNewEast: { style: MODERN, walls: ['#e6e4de'], fresh: 1, plain: 1, roof: 'flat', felt: '#7a5646', cap: '#8f979b', noPlant: 1, balcony: { cols: ['#c5cbce'], every: 2, from: 1, to: WEST } },
  vallhamraGarages: { style: MODERN, walls: ['#d9c5b1'], plain: 1, blind: 1, roof: 'flat', felt: '#3f474a', cap: '#565d60', rim: 0.1, noPlant: 1, gates: WEST },
};

const HOUSES = [ // x, z, look
  ...all('vallhamraSlabWest', [[6370.55, -1825.1], [6381.8, -1780.15], [6392.9, -1734.95], [6295.4, -1723.3], [6306.7, -1677.7], [6214.95, -1633.35]]),
  ...all('vallhamraSlabSouth', [[6341.6, -1788.8], [6350.2, -1754.6], [6358.7, -1719.9], [6262, -1691.3], [6270.8, -1656.9], [6253.9, -1605.15]]),
  [6352.2, -1653, 'vallhamraSlabLong'],
  ...all('vallhamraGarages', [[6321.8, -1768], [6329.7, -1741.3], [6403.75, -1872.8]]),
  ...all('vallhamraCare', [[5888.3, -1626.2], [5947.65, -1609.7], [6004.1, -1613.05]]),
  ...all('vallhamraCareLow', [[5888.95, -1613.2], [5916.95, -1615.25], [5913.35, -1605.7], [5946.85, -1596.75], [5979, -1609.35]]),
  ...all('vallhamraOld', [[5851.45, -1534.5], [5821.35, -1531.1], [5934.75, -1517.85]]),
  [5814.65, -1591.3, 'vallhamraRow'], [6278.65, -1520.15, 'vallhamraNew'], [6316.15, -1521.7, 'vallhamraNewEast'],
];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (b.look?.startsWith('vallhamra') && b.words && b.words !== 'flat') b.gables = b.words; // which way the ridge runs
  return found;
}
