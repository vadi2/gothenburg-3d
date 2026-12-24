// The edge of the map in Mölndal, south of Krokslätt: the old cotton mill Krokslätts Fabriker, halls on both sides of the river, and the villas parkgatan.js does not have.
// Roofs are read off the city's aerial photo of 2021 (pipeline/roof_colours_molndal.py), the mill off photos on Wikimedia Commons.
// What is measured and what is a guess: docs/reference/molndal-krokslatt.md. The mill's chimney and towers: features/landmarks/krokslatt-mill.js.
import { INDUSTRY, LAMELLA, MODERN } from '../styles.js';
import { settleHouses } from './settle.js';

const LIGHT = ['#e4e3dd', '#dfdcd1', '#e1dac8', '#d8d9d6'], RED = '#8f4f3c', CREAM = '#e1ddd0', BLACK = '#3a3c3e';
const villa = (walls, more) => ({ style: LAMELLA, walls, tiles: 1, plain: 1, roof: 'gabled', pitch: 0.36, ...more });
const flat = (walls, more) => ({ style: LAMELLA, walls, roof: 'flat', plain: 1, ...more });
const hall = (walls, more) => ({ style: INDUSTRY, walls, roof: 'flat', ...more });
// Red brick with tall windows of many panes, white panels below them and white bands from floor to floor.
const mill = (walls, more) => ({ style: MODERN, seed: 150, brick: 1, hall: 3, walls, roof: 'flat', cap: BLACK, ...more });

export const LOOKS = {
  // Krokslätts Fabriker, 1890 to 1907, listed since 1991: the weaving mill of 1904, the spinning mill of 1907, the houses between them and the office.
  edgeWeaving: mill(['#a05a40'], { dress: { panel: CREAM, sill: 0.6 }, bands: { col: CREAM, from: -0.04, to: 0.03 }, roof: 'gabled', pitch: 0.2, span: 18, sheet: '#a9adae' }),
  edgeSpinning: mill([RED], { hall: 4 }),
  edgeMill: mill([RED], { hall: 4 }),
  edgeMillLow: mill([RED], { hall: 2 }),
  edgeOffice: mill(['#a9794e'], { dress: { panel: CREAM, sill: 0.6 } }),
  edgeStore: mill([RED], { hall: 2, roof: 'gabled', pitch: 0.25 }),
  // Across the road: red brick with white ornaments, and the lower houses beside it.
  edgeDyer: mill([RED], { bands: { col: CREAM, from: -0.03, to: 0.03 }, roof: 'hipped', pitch: 0.4 }),
  edgeDyerLow: mill([RED], { hall: 1, roof: 'gabled', pitch: 0.3 }),
  edgeDyerRed: mill(['#7c4236'], { hall: 2 }),

  // Shops, workshops and stores.
  edgeHallPale: hall(['#d3d4d1', '#c9cbca']),
  edgeHallDark: hall(['#c4c3bd', '#b4b5b2']),
  edgeTiledHall: villa(['#d9d2c0'], { hall: 2 }),
  edgeBlack: hall(['#3b3d3f'], { cap: '#2c2d2e' }),
  edgeGlassy: { style: MODERN, walls: ['#d5d7d6'], seed: 80, roof: 'flat', cap: '#d5d7d6' },
  edgeRedShed: hall(['#8d4537']),
  edgeCanopy: flat(['#e2e2de'], { cap: '#e2e2de', hall: 1 }),

  // Villas, nearly all in light render.
  edgeVilla: villa(LIGHT),
  edgeVillaHipped: villa(LIGHT, { roof: 'hipped', pitch: 0.45 }),
  edgeVillaSheet: villa(LIGHT, { roof: 'hipped', tiles: undefined, sheet: '#98a39e' }),
  edgeVillaFlat: flat(LIGHT, { cap: '#e4e3dd' }),
};

// Middle of each house on the map (x east, z south, metres), by look; a third number keeps the height in decimetres that works.js gives such a house.
const HOUSES = {
  edgeWeaving: [
    [2535, 4082],
  ],
  edgeSpinning: [
    [2434, 4099],
  ],
  edgeMill: [
    [2483, 4054],
  ],
  edgeMillLow: [
    [2489, 4127], [2516, 4118], [2502, 4102], [2464, 4134], [2475, 4131],
  ],
  edgeOffice: [
    [2584, 4070],
  ],
  edgeStore: [
    [2401, 4043],
  ],
  edgeDyer: [
    [2617, 3995],
  ],
  edgeDyerLow: [
    [2646, 3990],
  ],
  edgeDyerRed: [
    [2646, 4050],
  ],
  edgeHallPale: [
    [2785, 3724, 78], [2757, 3811, 70], [2354, 3205], [3714, 3662],
  ],
  edgeHallDark: [
    [2667, 3592, 73], [2256, 3704, 50], [2274, 3727, 58],
  ],
  edgeTiledHall: [
    [2718, 3674, 90],
  ],
  edgeBlack: [
    [2615, 3873],
  ],
  edgeGlassy: [
    [2801, 4018, 69], [2857, 4005, 77], [2867, 4106, 94], [2922, 4003, 84],
  ],
  edgeRedShed: [
    [2959, 4126, 60],
  ],
  edgeCanopy: [
    [2538, 3946],
  ],
  edgeVillaHipped: [
    [2017, 3835], [2047, 3814], [2306, 3813], [2122, 3845], [2190, 3568], [2277, 3821], [2191, 3719, 63],
  ],
  edgeVillaSheet: [
    [2132, 3541],
  ],
  edgeVillaFlat: [
    [2034, 3683],
  ],
  edgeVilla: [
    [2293, 3489], [2290, 3534], [2110, 3546], [2005, 3535], [2009, 3416], [2030, 3412], [2057, 3407], [2011, 3388], [2290, 3221], [2050, 3918], [2040, 3897], [2006, 3911], [2017, 3868], [2034, 3860],
    [2092, 3849], [2148, 3836], [2251, 3829], [2276, 3791], [2307, 3780], [2128, 3749], [2140, 3763], [2108, 3764], [2092, 3774], [2124, 3788], [2107, 3811], [2131, 3810], [2079, 3826], [2075, 3800],
    [2059, 3840], [2018, 3787], [2039, 3774], [2060, 3759], [2011, 3733], [2011, 3702], [2027, 3719], [2048, 3708], [2080, 3741], [2098, 3731], [2117, 3721], [2071, 3709], [2020, 3665], [2013, 3579],
    [2086, 3551], [2099, 3598], [2181, 3603], [2236, 3574, 26], [2239, 3612], [2240, 3723, 58], [2361, 3797], [2331, 3805], [2296, 4077],
  ],
};

const ALL = Object.entries(HOUSES).flatMap(([look, at]) => at.map(([x, z, h]) => [x, z, look, h]));

/** After parkgatan.js, whose villas on this slope get gardens too. */
export function settle(buildings) {
  const found = settleHouses(buildings, ALL, LOOKS);
  // The map does not say what a third of the villas are; hedges, fences and drives only come to houses that are villas (src/yards/plots.js).
  for (const b of buildings) if (!b.c && /^(edge|park)Villa/.test(b.look)) b.c = 'detached';
  return found;
}
