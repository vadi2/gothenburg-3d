// Gamlestaden north of the Säveån: the homes round Holländareplatsen and SKF's old factory along Artillerigatan, docs/reference/gamlestaden.md.
// The textile mill, SKF's office slab and Gamlestads torg are landmarks of their own. Heights are in the map, measured.
import { LAMELLA, LANDSHOVDING, MODERN, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const RED = ['#96584a', '#9a5d4c']; // SKF's red-brown brick
const SLATE = ['#565d62', '#5c6367']; // grey-blue felt, off the city's aerial photo of 2025
const slab = (wall) => ({ style: LAMELLA, plain: 1, walls: [wall], roof: 'gabled', tiles: 1 });

export const LOOKS = {
  // Three-storey blocks of 1915 to 1930 under tiles, most in new white cladding since the 1980s, so without the brick ground floor.
  gamWhite: { ...slab('#dcdad2'), felt: '#b8593c' }, // orange-red tiles
  gamIvory: { style: LANDSHOVDING, walls: ['#d8d1bd', '#dbd7ca', '#d3cbb4'], seed: 217, roof: 'gabled', tiles: 1 }, // boards still on the oldest corner
  gamIvoryOrange: { style: LANDSHOVDING, walls: ['#d8d1bd', '#dbd7ca', '#d3cbb4'], seed: 217, roof: 'gabled', tiles: 1, felt: '#b8653f' }, // the same under orange tiles
  gamCream: slab('#d3c49b'), gamYellow: slab('#ccb06c'),
  gamNew: { style: LAMELLA, walls: ['#857a70'], roof: 'flat', deck: ['#5f676c'] }, // brown-grey, balconies all round
  gamHigh: { style: LAMELLA, walls: ['#dcdcd8'], roof: 'flat' },
  gamShop: { style: LAMELLA, plain: 1, walls: ['#cbc4b6'], roof: 'flat', felt: '#a8604f', hall: 1 }, // one floor under a red flat roof
  masen: { style: WOOD, walls: ['#dfdcd2'], roof: 'hipped', tiles: 1 }, // the pharmacy Måsen, 1925: white boards, a steep hipped roof
  // SKF: close rows of windows in brick.
  skfWorks: { style: LAMELLA, plain: 1, walls: RED, brick: 1, roof: 'flat', deck: SLATE, hall: 4 },
  skfTall: { style: LAMELLA, plain: 1, walls: ['#c9c1b8'], roof: 'flat', deck: SLATE, hall: 5 }, // 1937 to 1943: pale, with red between the windows
  skfHall: { style: LAMELLA, plain: 1, walls: RED, brick: 1, roof: 'flat', deck: SLATE, hall: 1 },
  skfTwo: { style: LAMELLA, plain: 1, walls: RED, brick: 1, roof: 'flat', deck: SLATE, hall: 2 },
  skfOffice1913: { style: LAMELLA, plain: 1, walls: ['#7f5444'], brick: 1, roof: 'hipped', tiles: 1 },
  skfOffice1954: { style: LAMELLA, plain: 1, walls: ['#a98f62'], brick: 1, roof: 'flat', deck: SLATE },
  skfLab: { style: LAMELLA, plain: 1, walls: ['#80594a'], brick: 1, roof: 'hipped', tiles: 1, hall: 2 }, // 1915: two floors under a big tiled roof
  skfD: { style: LAMELLA, plain: 1, walls: RED, brick: 1, roof: 'flat', deck: SLATE, hall: 3 }, // 1944 to 1953, south of the river
  skfHealth: { style: LAMELLA, plain: 1, walls: RED, brick: 1, roof: 'gabled', sheet: '#8aa08c' }, // 1949, green sheet
  skfDark: { style: MODERN, walls: ['#4d3c35'], roof: 'flat', deck: SLATE },
};

// The middle of the box round each house (metres east and south) and its look.
const HOUSES = [
  [2714, -2485, 'gamWhite'], [2603, -2465, 'gamIvory'], [2474, -2515, 'gamIvoryOrange'], [2507, -2484, 'gamIvoryOrange'], // the blocks round their yards
  [2606, -2517, 'gamYellow'], [2778, -2502, 'gamCream'], [2648, -2517, 'gamNew'], [2905, -2531, 'gamHigh'], [2816, -2513, 'gamShop'],
  [2496, -2291, 'masen'],
  [2734, -2378, 'skfWorks'], [2813, -2440, 'skfTall'], [2974, -2495, 'skfWorks'], [3093, -2468, 'skfTwo'], // along Artillerigatan
  [2873, -2391, 'skfHall'], [2937, -2410, 'skfTwo'], [2989, -2425, 'skfTwo'], [2797, -2389, 'skfOffice1913'], [2754, -2376, 'skfOffice1954'], [2866, -2311, 'skfLab'],
  [2847, -2111, 'skfD'], [2680, -2212, 'skfHealth'], [2662, -2122, 'skfDark'], [2868, -2207, 'skfDark'], // south of the river
];

/** Sets the look of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
