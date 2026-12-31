// Offices and workshops by Gropegårdsgatan and east of Säterigatan, cut by pipeline/blocks/uneven_west.py and wings_west.py: heights and roofs from the city's
// survey and aerial photos. Only the pale fronts of the first three were seen; the other walls are assumed: docs/reference/uneven-west.md.
// Further north two grey halls of sheet, and two houses with shops, white like the one wall that was seen.
import { INDUSTRY, LAMELLA } from '../styles.js';
import { SEDUM_ROOF } from './lundby-halls.js';
import { keepDecks, settleHouses } from './settle.js';

const PALE = '#d2cdbf', GREY = '#b4b6b3'; // walls
const office = (cap, deck, more) => ({ style: LAMELLA, fresh: 1, plain: 1, walls: [PALE], roof: 'flat', cap, deck: [deck], ...more });
const workshop = (deck, more) => ({ style: INDUSTRY, walls: [GREY], roof: 'flat', cap: '#8d9396', deck: [deck], noPlant: 1, ...more });
const SHOP = { style: LAMELLA, fresh: 1, plain: 1, walls: ['#dedcd4'], noPlant: 1 };

export const LOOKS = {
  gropeHigh: office('#8a5a4c', '#626a6e', { noPlant: 1, solar: { at: [[-2916, -924, -2916, -876, 7.5], [-2911, -922.3, -2879.5, -922.3, 7]] } }), gropeLower: office('#8d9396', '#626a6e'),
  gropeNew: office('#cfc6bf', '#877b72'), gropeSedum: workshop('#6b5646', { planted: 1, works: SEDUM_ROOF }), gropeWhite: workshop('#d3d6d5'), gropeStrip: workshop('#a9adac'),
  saterigatanHigh: workshop('#5a5f62'), saterigatanLow: workshop('#565b5a', { works: [
    { at: [-2668.3, -491, -2664.3, -491.6, -2663.6, -481.9, -2667.1, -481.4], skin: 'zinc', walls: 2.3 },
    ...[[-2670, -484.4], [-2669.1, -479.3], [-2667.4, -476], [-2668.4, -474]].map(([x, z]) => ({ at: [x - 0.4, z - 0.4, x + 0.4, z - 0.4, x + 0.4, z + 0.4, x - 0.4, z + 0.4], skin: 'white', walls: 0.6 })),
  ] }), saterigatanHall: workshop('#8b9aa3'),
  sheetTwins: workshop('#7d8a8c', { roof: 'gabled', pitch: 0.1, sheet: '#7d8a8c' }),
  shopHouse: { ...SHOP, roof: 'gabled', pitch: 0.1, sheet: '#4f5a5a' }, shopFront: { ...SHOP, roof: 'flat', cap: '#e6e5df', deck: ['#97938a'] },
  steppedSheds: workshop('#4d5051', { seed: 60, walls: ['#dedcd4'], roof: 'lean_to', pitch: 0.2, sheet: '#4d5051', falls: [-2696, 220], lights: 0 }), // two slopes, one behind the other, that both fall south; its white walls are assumed
  sportHouse: { ...SHOP, roof: 'gabled', pitch: 0.25, sheet: '#5f676a' }, sportShop: { ...SHOP, roof: 'flat', cap: '#dcdcd8', deck: ['#66747c'] },
};

// Middle of each (x east, z south, metres) and its look.
const HOUSES = [
  [-2895.6, -892.7, 'gropeHigh'], [-2857, -880.7, 'gropeLower'], [-2845, -922.5, 'gropeLower'],
  [-2713, -856.2, 'gropeNew'], [-2712.9, -807.3, 'gropeSedum'], [-2714.2, -881.6, 'gropeWhite'], [-2705.9, -889, 'gropeStrip'],
  [-2657.5, -483.8, 'saterigatanHigh'], [-2667.7, -481.6, 'saterigatanLow'], [-2642.2, -457.8, 'saterigatanHall'],
  [-2644.5, -343.9, 'steppedSheds'], [-2648, -336.3, 'steppedSheds'],
  [-2886.1, -1075, 'sheetTwins'], [-2899, -1071.5, 'sheetTwins'], [-2900.8, -1265.5, 'shopHouse'], [-2910.4, -1255.3, 'shopFront'], [-2973.1, -1250.8, 'sportHouse'], [-2971.7, -1247.2, 'sportShop'], [-2973.9, -1259.8, 'sportShop'],
];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS);
  return found;
}
