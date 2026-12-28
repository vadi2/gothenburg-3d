// The edge of the map in Mölndal, south of Krokslätt: the old cotton mill Krokslätts Fabriker, halls on both sides of the river, and the villas parkgatan.js does not have.
// Roofs are read off the city's aerial photo of 2021 (pipeline/roof_colours_molndal.py), the mill off photos on Wikimedia Commons.
// What is measured and what is a guess: docs/reference/molndal-krokslatt.md. The mill's chimney and towers: features/landmarks/krokslatt-mill.js.
import { HALL, OFFICES } from './molndal-south-roofs.js';
import { LONG_HOUSE, STOREY, STREET_HALL } from './mill-street-roofs.js';
import { INDUSTRY, LAMELLA, MODERN } from '../styles.js';
import { settleHouses } from './settle.js';

const ALONG = [0.17, -0.98]; // north, as the river runs
const LIGHT = ['#e4e3dd', '#dfdcd1', '#e1dac8', '#d8d9d6'], RED = '#8f4f3c', CREAM = '#e1ddd0', BLACK = '#3a3c3e';
const villa = (walls, more) => ({ style: LAMELLA, walls, tiles: 1, plain: 1, roof: 'gabled', pitch: 0.36, ...more });
const flat = (walls, more) => ({ style: LAMELLA, walls, roof: 'flat', plain: 1, ...more });
const hall = (walls, more) => ({ style: INDUSTRY, walls, roof: 'flat', ...more });
// Brick with tall windows. White panels below them (`dress`) and white bands from floor to floor (`bands`) only where a look adds them.
const mill = (walls, more) => ({ style: MODERN, seed: 150, brick: 1, hall: 3, walls, roof: 'flat', cap: BLACK, ...more });

// Its saw-teeth: the ends of the northern and the southern foot of each. Dark roofing that rises to the south, then a strip of glass. North of them one flat lantern.
const TEETH = [
  [2585.3, 3845.2, 2638, 3836.2, 2638.6, 3839.9, 2585.9, 3849], [2586.1, 3849.9, 2639.2, 3840.6, 2640.3, 3846.7, 2587.1, 3855.6],
  [2587.2, 3856.2, 2642.1, 3846.9, 2643.1, 3852.8, 2588.2, 3862], [2588.3, 3862.6, 2643.2, 3853.3, 2644.2, 3859.2, 2588.9, 3868.2],
];
const tooth = (at) => ({ at, skin: ['tarred', 'glass'], rise: 1.6, ridge: 0.7 }), LANTERN = { at: [2584.6, 3841.2, 2606.7, 3837.2, 2607, 3839.4, 2585, 3843.4], skin: 'panel', walls: 0.4, rise: 0.4 };
const TOOTHED = { cap: '#6a5753', felt: '#666a6a', noPlant: 1 };

// The school in the wood: white chimneys along its ridge, upright boxes that come out of the roof. Its dormers: SCHOOL_ROOF.
const SCHOOL_TOPS = [[2135, 4006], [2133.4, 4016], [2131.4, 4026], [2130.8, 4029]].map(([x, z]) => {
  const at = (u, v) => [x - 0.187 * u + 0.982 * v, z + 0.982 * u + 0.187 * v];
  return { at: [...at(-0.7, -0.9), ...at(-0.7, 0.9), ...at(0.7, 0.9), ...at(0.7, -0.9)], skin: 'white', walls: 6 };
});
const SCHOOL_ROOF = 'Hip d@5.5:2.6 d@0.5:2.6 d@-4:2.6 u@0:2.6'; // in the words of gables.js

export const LOOKS = {
  // Krokslätts Fabriker, 1890 to 1907, listed since 1991: the weaving mill of 1904, the spinning mill of 1907, the houses between them and the office.
  edgeWeaving: mill(['#a05a40'], { dress: { panel: CREAM, sill: 0.6 }, bands: { col: CREAM, from: -0.04, to: 0.03 }, roof: 'gabled', pitch: 0.2, span: 18, sheet: '#a9adae' }),
  edgeMill: mill([RED], { hall: 4 }),
  edgeMillLow: mill([RED], { hall: 2 }),
  edgeOffice: mill(['#a9794e'], { dress: { panel: CREAM, sill: 0.6 } }),
  // Across the road: red brick with white ornaments, and the lower houses beside it.
  edgeDyer: mill([RED], { bands: { col: CREAM, from: -0.03, to: 0.03 }, roof: 'hipped', pitch: 0.4, sheet: '#9a5a4c' }),
  edgeDyerLow: mill([RED], { hall: 1, roof: 'gabled', pitch: 0.3, sheet: '#a8968e' }),
  // Two houses end to end: a grey one with rooflights along its ridge, a red one with a strip along its east side, and a low one of sheet.
  edgeDyerGrey: mill(['#7c4236'], { hall: 2, roof: 'gabled', pitch: 0.14, ridge: ALONG, sheet: '#a3abb0', hood: [8, 3.6, 0.12, '#8b9296', 0, '#66757a'] }),
  edgeDyerRed: mill(['#7c4236'], { hall: 2, roof: 'gabled', pitch: 0.2, sheet: '#a3766a' }),
  edgeDyerStrip: mill(['#7c4236'], { hall: 1, roof: 'skillion', pitch: 0.2, sheet: '#8c4238', falls: [3000, -4030] }),
  edgeDyerShed: hall(['#c9cbc8'], { hall: 1, roof: 'gabled', pitch: 0.16, sheet: '#a9adab' }),

  // Shops, workshops and stores.
  edgeHallPale: hall(['#d3d4d1', '#c9cbca'], { felt: '#c0c0bd' }),
  edgeHallSolar: hall(['#d3d4d1'], { noPlant: 1, felt: '#c9cac8', cap: '#c9cac8', solar: { at: [[2742.7, 3789.6, 2747.7, 3806.1, 5], [2755.4, 3785.9, 2758.7, 3796.5, 8.3], [2760.9, 3801.9, 2764.9, 3816.3, 8],
    [2767.2, 3816.3, 2771.5, 3831.1, 5], [2752.6, 3815.5, 2756.9, 3835.6, 6.5]] } }),
  // At the southern end, east of the river: a white house of two floors in two parts, long sheds, a service building with a black part.
  edgeLongWhite: { style: MODERN, walls: ['#e2e4e2'], roof: 'gabled', pitch: 0.12, sheet: '#dfe2e1', plain: 1, fresh: 1 },
  edgeShedTwoTone: hall(['#b9bab4', '#a9aca6'], { hall: 1, roof: 'gabled', pitch: 0.14, sheet: '#8d9490', sheetBy: { col: '#c9ccca', at: [[2780, 4640]] } }), // pale sheet to the west, grey to the east
  edgeShedGrey: hall(['#b9bab4', '#a9aca6'], { hall: 1, roof: 'gabled', pitch: 0.14, sheet: '#8d9490' }),
  edgeService: hall(['#d3d5d4'], { hall: 1, felt: '#99a1a2', cap: '#e6e8e6' }),
  edgeServiceBlack: hall(['#4a4d4f'], { hall: 1, felt: '#3a3e41', cap: '#e6e8e6' }),
  edgeHallGrey: hall(['#c9cbca'], { felt: '#8a8a87' }),
  edgeHallDark: hall(['#c4c3bd', '#b4b5b2'], { felt: '#74716d' }),
  edgeHallSlate: hall(['#c4c3bd', '#b4b5b2'], { felt: '#595b5a' }),
  // The black hall: a parking deck (its cars: features/krokslatt-deck-cars.js), a hall with rooflights like saw-teeth, glass to the south, and two flat ones.
  edgeBlackDeck: hall(['#3b3d3f'], { cap: '#c5c6c4', felt: '#a3a19d', noPlant: 1 }),
  edgeBlackLow: hall(['#3b3d3f'], { cap: '#c5c6c4', felt: '#626668', noPlant: 1 }),
  edgeBlackTeeth: hall(['#3b3d3f'], { ...TOOTHED, works: [...TEETH.map(tooth), LANTERN] }), // one of its four parts carries what stands on all: their roofs are level
  edgeBlackToothed: hall(['#3b3d3f'], TOOTHED),
  edgeGlassy: { style: MODERN, walls: ['#d5d7d6'], seed: 80, roof: 'flat', cap: '#d5d7d6', felt: '#777c79', noPlant: 1, works: LONG_HOUSE, tower: STOREY },
  edgeLongHall: { style: MODERN, walls: ['#d5d7d6'], seed: 80, roof: 'flat', cap: '#d5d7d6', felt: '#5b605f', noPlant: 1, works: HALL, tower: OFFICES },
  edgeStreetHall: hall(['#b9bbb8'], { felt: '#5c6362', cap: '#c9cbca', noPlant: 1, works: STREET_HALL }), // its walls are a guess
  edgeGatehouse: villa(['#dcd8cc'], { felt: '#c9764f', pitch: 0.3, stack: 0 }), // beside it
  // Beside the motorway: one house, half under pale sheet, half under orange, with a flat annexe. By the river: four halls round a yard.
  edgePaleHalf: villa(['#d9d8d2'], { roof: 'hipped', tiles: undefined, pitch: 0.4, sheet: '#b4b7b7' }),
  edgeOrangeHalf: villa(['#d9d8d2'], { felt: '#c9764f', pitch: 0.4 }),
  edgeAnnexe: flat(['#d9d8d2'], { felt: '#6b6d6b', hall: 1 }),
  edgeYardBlack: hall(['#c4c3bd'], { felt: '#3d4344', noPlant: 1 }),
  edgeYardDark: hall(['#c4c3bd'], { roof: 'gabled', pitch: 0.12, sheet: '#595b5a' }),
  edgeYardPale: hall(['#c4c3bd'], { roof: 'skillion', pitch: 0.06, sheet: '#a4acae', falls: [3000, -4100] }),
  edgeCanopy: flat(['#e2e2de'], { cap: '#e2e2de', hall: 1 }),

  // Two churches as low as the villas round them, and the school in the wood: roofs off the photo, walls a guess.
  edgeChapel: villa(LIGHT, { felt: '#a5694b' }),
  edgeChurchHipped: villa(LIGHT, { roof: 'hipped', felt: '#cd8672' }),
  edgeChurchWing: villa(LIGHT, { felt: '#cd8672' }),
  edgeSchool: villa(['#dcd3bb'], { roof: 'hipped', tiles: undefined, pitch: 0.7, sheet: '#5a5d60', stack: 0, works: SCHOOL_TOPS }),
  edgeSchoolBay: flat(['#dcd3bb'], { cap: '#c9cbca' }),
  edgeSchoolLong: villa(['#dcd3bb'], { felt: '#c9764f' }),
  edgePreschool: villa(['#d8bd86'], { brick: 1, ridge: [0.29, -0.957], felt: '#c49d8c', stack: 0 }),
  // Another in two houses by the long blocks, a store of pale sheet beside the shop with the carport, and a villa by the railway.
  edgeNursery: villa(['#a5553f'], { brick: 1, felt: '#c79a7c' }),
  edgeNurserySmall: villa(['#d2b47c'], { brick: 1, felt: '#c79274' }),
  edgeStorePale: hall(['#c9cbca'], { felt: '#c3c8cb', noPlant: 1 }),
  edgeSchoolGrey: villa(['#dcd3bb'], { tiles: undefined, wings: 1, sheet: '#4a5054' }),

  // Villas, nearly all in light render.
  edgeVilla: villa(LIGHT),
  edgeVillaHipped: villa(LIGHT, { roof: 'hipped', pitch: 0.45 }),
  edgeVillaSheet: villa(LIGHT, { roof: 'hipped', tiles: undefined, sheet: '#9da39e' }),
  edgeVillaFlat: flat(LIGHT, { cap: '#e4e3dd' }),
};
for (const look of Object.values(LOOKS)) if (look.style === LAMELLA) look.grounded = 1; // doors on the real ground, see ground-doors.js

// Middle of each house on the map (x east, z south, metres), by look; a third number keeps the height in decimetres that works.js gives such a house.
const HOUSES = {
  edgeWeaving: [
    [2535, 4096],
  ],
  edgeMill: [
    [2442, 4131], [2483, 4054],
  ],
  edgeMillLow: [
    [2489, 4127], [2516, 4118], [2502, 4102], [2465, 4136], [2475, 4131],
  ],
  edgeOffice: [
    [2584, 4070],
  ],
  edgeDyer: [
    [2617, 3995],
  ],
  edgeDyerLow: [
    [2646, 3990],
  ],
  edgeDyerGrey: [
    [2643.4, 4020.3],
  ],
  edgeDyerRed: [
    [2647.2, 4049.1],
  ],
  edgeDyerStrip: [
    [2657.7, 4041.7],
  ],
  edgeDyerShed: [
    [2647.8, 4079.5],
  ],
  edgeHallPale: [
    [2354, 3205],
  ],
  edgeHallSolar: [
    [2757, 3811, 90],
  ],
  edgeLongWhite: [[2822.5, 4617.2], [2826.3, 4645.8]], edgeShedTwoTone: [[2801.4, 4635.9]], edgeShedGrey: [[2784.4, 4625.8], [2792.4, 4661.9]], edgeService: [[2769.4, 4633.2]], edgeServiceBlack: [[2775.1, 4653.7]],
  edgeHallGrey: [
    [2721, 3612], [2746, 3768],
  ],
  edgeHallDark: [
    [2667, 3592, 73],
  ],
  edgeHallSlate: [
    [2256, 3704, 50], [2274, 3727, 58],
  ],
  edgeBlackDeck: [
    [2596.4, 3808.8],
  ],
  edgeBlackTeeth: [
    [2610.2, 3834.5],
  ],
  edgeBlackToothed: [
    [2614, 3848], [2615, 3854.4], [2615.6, 3860.8],
  ],
  edgeBlackLow: [
    [2644.5, 3934.6],
  ],
  edgeGlassy: [
    [2922, 4003, 84],
  ],
  edgeLongHall: [[2867, 4106, 94]],
  edgeStreetHall: [
    [2960, 4138, 60],
  ],
  edgeGatehouse: [
    [2958, 4097],
  ],
  edgePaleHalf: [
    [2703.2, 3746.7],
  ],
  edgeOrangeHalf: [
    [2707.3, 3765.7],
  ],
  edgeAnnexe: [
    [2708.9, 3738.7],
  ],
  edgeYardBlack: [
    [2668.6, 4079.1], [2669.1, 4110.9],
  ],
  edgeYardDark: [
    [2667.3, 4087.6],
  ],
  edgeYardPale: [
    [2673.2, 4099.6],
  ],
  edgeCanopy: [
    [2538, 3946],
  ],
  edgeChapel: [
    [2232.8, 3792.4], [2236.8, 3785.8],
  ],
  edgeChurchHipped: [
    [2280, 3604.2],
  ],
  edgeChurchWing: [
    [2284, 3589.9],
  ],
  edgeSchool: [
    [2133.2, 4016.5],
  ],
  edgeSchoolBay: [
    [2125.4, 4015.4],
  ],
  edgeSchoolLong: [
    [2076.9, 4007.4],
  ],
  edgePreschool: [
    [2017.4, 3929.3], [2023.1, 3942.2], [2027.3, 3954.7],
  ],
  edgeNursery: [
    [2399, 3783],
  ],
  edgeNurserySmall: [
    [2427, 3773],
  ],
  edgeStorePale: [
    [2488, 3410],
  ],
  edgeSchoolGrey: [
    [2108.3, 3987.5],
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
    [2290, 3534], [2110, 3546], [2005, 3535], [2009, 3416], [2030, 3412], [2057, 3407], [2011, 3388], [2290, 3221], [2050, 3918], [2040, 3897], [2006, 3911], [2017, 3868], [2034, 3860],
    [2092, 3849], [2148, 3836], [2251, 3829], [2276, 3791], [2307, 3780], [2128, 3749], [2140, 3763], [2108, 3764], [2092, 3774], [2124, 3788], [2107, 3811], [2131, 3810], [2079, 3826], [2075, 3800],
    [2059, 3840], [2018, 3787], [2039, 3774], [2060, 3759], [2011, 3733], [2011, 3702], [2027, 3719], [2048, 3708], [2080, 3741], [2098, 3731], [2117, 3721], [2071, 3709], [2020, 3665], [2013, 3579],
    [2086, 3551], [2099, 3598], [2181, 3603], [2239, 3612], [2240, 3723, 58], [2361, 3797], [2331, 3805], [2296, 4077], [2869, 3819],
  ],
};

const ALL = Object.entries(HOUSES).flatMap(([look, at]) => at.map(([x, z, h]) => [x, z, look, h]));

/** After parkgatan.js, whose villas on this slope get gardens too. */
export function settle(buildings) {
  const found = settleHouses(buildings, ALL, LOOKS);
  for (const b of buildings) if (b.look === 'edgeSchool') b.gables = SCHOOL_ROOF;
  // The map gives a few of these villas no kind; hedges, fences and drives only come to houses that are villas (src/yards/plots.js).
  for (const b of buildings) if (!b.c && /^(edge|park)Villa/.test(b.look)) b.c = 'detached';
  return found;
}
