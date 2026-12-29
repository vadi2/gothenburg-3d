// Långströmsgatan: the slabs of 1966 to 1969 as they are since 2023, the new houses between and opposite them, and the workers' hotel in red brick.
// Sources, and what is seen and what only assumed: docs/reference/langstromsgatan.md.
import { LAMELLA } from '../styles.js';
import { withPanels } from './flat-roof-panels.js';
import { settleHouses } from './settle.js';

const WEST = [-1, 0], GREY_SHEET = '#4f5b65';
// Light grey concrete under a hipped roof of grey sheet; each house has a colour of its own on the ends, which have no windows.
const slab = (gable) => ({ style: LAMELLA, felt: GREY_SHEET, sheet: GREY_SHEET, walls: ['#c4c4bf', '#bfc0bc'], roof: 'hipped', hall: 4, fresh: 1, foot: [0.5, '#9a9a96'],
  gable, balcony: { cols: ['#d3d6d5'], every: 4, wide: 1, long: 1, to: WEST } });
const fresh = (wall, more) => ({ style: LAMELLA, fresh: 1, walls: [wall], roof: 'flat', deck: ['#6d757a'], ...more });

export const LOOKS = {
  langRed: slab('#a3685e'),
  langGreen: slab('#69786f'),
  langSage: slab('#86917f'),
  langMint: slab('#c3d0c6'),
  // Triliten, 2020: three point houses of six floors, white under a low ridge across the house.
  langPoint: fresh('#dfe1de', { hall: 6, roof: 'gabled', ridge: [1, 0], pitch: 0.12, sheet: '#6d777d', trim: 1, balcony: { cols: ['#dfe2e1'], every: 3, from: 0, long: 1 } }),
  // The new blocks of 2022 and 2023: brick towards the street, plaster towards the wood.
  langPinkBrick: fresh('#ae9c92', { brick: 1, yard: '#dcd4c4', cap: '#8b9094', board: 0.3, balcony: { cols: ['#55595c'], every: 4, long: 1 } }),
  langCreamBrick: fresh('#cdc4b0', { brick: 1, yard: '#deddd6', cap: '#9a9fa2', board: 0.3, balcony: { cols: ['#55595c'], every: 4, long: 1 } }),
  langWhiteBrick: fresh('#c9c7c2', { brick: 1, yard: '#e0dfd9', cap: '#dcdddb', board: 0.3, balcony: { cols: ['#55595c'], every: 4, long: 1 } }),
  // "Botellet", 1967: a hotel for unmarried workers. Red brick and red tiles, wide balconies with fronts of light grey concrete.
  langHotel: { style: LAMELLA, felt: '#c08070', walls: ['#7c4a40', '#794a41'], brick: 1, roof: 'hipped', tiles: 1, hall: 4, balcony: { cols: ['#bdbcb6'], every: 5, wide: 1, long: 1 } },
  // Its shops: one floor in grey-white boards.
  langShops: { style: LAMELLA, felt: '#b37f70', walls: ['#c9c8c1'], roof: 'flat', cap: '#6f8a78', board: 0.4, plain: 1 },
};

LOOKS.langPinkArms = withPanels(-3862, -2162.5, LOOKS.langPinkBrick);
LOOKS.langPinkSun = withPanels(-3870.6, -2125.6, LOOKS.langPinkBrick);
LOOKS.langCreamSun = withPanels(-3874.3, -2052.2, LOOKS.langCreamBrick);

const HOUSES = [
  // Slabs, from north to south.
  [-3937, -2245, 'langMint'], [-3900, -2239, 'langRed'], [-3910, -2190, 'langSage'], [-3951, -2144, 'langMint'], [-3911, -2141, 'langGreen'],
  [-3958, -2095, 'langSage'], [-3955, -2044, 'langRed'], [-3915, -2043, 'langSage'], [-3919, -1994, 'langGreen'], [-3951, -1943, 'langSage'],
  [-3915, -1945, 'langGreen'], [-3903, -1852, 'langRed'], [-3942, -1847, 'langGreen'], [-3899, -1803, 'langSage'], [-3883, -1756, 'langGreen'],
  [-3959, -1737, 'langRed'], [-3922, -1746, 'langSage'], [-3943, -1690, 'langMint'], [-3858, -1663, 'langSage'], [-3896, -1652, 'langMint'],
  [-3933, -1641, 'langMint'], [-3850, -1614, 'langRed'],
  [-3916, -2091, 'langPoint'], [-3913, -1904, 'langPoint'], [-3873, -1708, 'langPoint'],
  [-3870.6, -2125.6, 'langPinkSun'], [-3862, -2162.5, 'langPinkArms'], [-3874.3, -2052.2, 'langCreamSun'], [-3871, -2015.6, 'langCreamBrick'], [-3856.3, -2015.5, 'langCreamBrick'], [-3859.5, -1839, 'langWhiteBrick'], [-3851.9, -1876.4, 'langWhiteBrick'],
  [-3730, -1957, 'langHotel'], [-3776, -1957, 'langHotel'], [-3822, -1958, 'langHotel'], [-3799, -1882, 'langHotel'], [-3753, -1882, 'langHotel'], [-3816, -1882, 'langShops'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
