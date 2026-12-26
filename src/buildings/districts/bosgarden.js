// Bosgården in Mölndal, beyond the southern edge of the map, x 1890 to 3000 and z 4640 to 5080: the blocks of the 1950s round Hagåkersgatan, the villas among them, the new houses on Nils Hasselskogs gata and the works by the river.
// Outlines and heights: pipeline/bosgarden.json. What was read off the inventory of 1999 and what is a guess: docs/reference/bosgarden.md.
import { INDUSTRY, LAMELLA, MODERN, PLAIN, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const YELLOW = '#b09b72', RED = '#835447', DARK_RED = '#704641';
const chimneys = (every, more) => ({ every, rows: [[0.5, 1], [-0.7, 2]], size: [0.45, 0.8], high: 1.3, ...more });
/** A slab of three or four floors under a shallow roof of tiles that ends flush with its gables, a flat in each gable. */
const slab = (col, more) => ({ style: LAMELLA, walls: [col], roof: 'gabled', tiles: 1, pitch: 0.38, eaves: 0.35, loft: 1.1, dormers: 'gables', grounded: 1, cap: '#7a4b43', stacks: chimneys(9), ...more });
const brick = (col, more) => slab(col, { brick: 1, ...more });
const single = (col, to, every = 3) => ({ cols: [col], every, from: 0, to });
/** A garage beside a villa, its doors on the wall towards the street or the drive on OpenStreetMap. */
const garage = (gates) => ({ style: PLAIN, walls: ['#d2cec2', '#8c5046', '#c3b48c'], gates });

// The ways the walls face, [east, north]: of the blocks west of Djäknegatan, along Hagåkersgatan, and by Vänortsgatan.
const W = [-0.83, -0.55], E = [0.83, 0.55], S = [0.39, -0.92], VS = [0.23, -0.97], VN = [-0.23, 0.97], VW = [-0.97, -0.24], VE = [0.97, 0.24], HS = [0.45, -0.89];
const WHITE = '#e4e2da', CREAM = '#e2d8b8', POINT = { style: LAMELLA, walls: ['#ddd6c2'], foot: [2.9, '#5c5f61'], cap: '#54504f', noPlant: 1, stack: 0 };
const pointSide = (more) => ({ ...POINT, roof: 'flat', fields: { col: RED, at: [[0, 0.1], [0.9, 1]] }, balcony: { cols: ['#5a6c8a'], every: 2, from: 1 }, ...more });

const SS = [0.5, -0.87], SN = [-0.5, 0.87];
const saf = (more) => ({ style: LAMELLA, walls: ['#a89c8c'], brick: 1, fresh: 1, roof: 'gabled', pitch: 0.4, eaves: 0.2, sheet: '#4f5254', stack: 0, dormers: 0, grounded: 1, cap: '#4f5254',
  balcony: { cols: ['#6b4f42'], every: 2, from: 0, to: SS, both: 1 }, ...more });
const villa = (walls, more) => ({ style: WOOD, walls, roof: 'gabled', ...more });

export const LOOKS = {
  // Kellgren: the long yellow house with white fields and white balconies, and the one on a dark foot with green balconies; two red ones in their garden.
  bosKell: brick(YELLOW, { clad: { col: WHITE, faces: [{ to: [-0.55, 0.83], wrap: 7 }, { to: [0.55, -0.83], wrap: 7 }] }, balcony: { cols: ['#d9d3c2'], every: 2, from: 0, to: W, both: 1 }, wells: { col: WHITE, every: 21, bare: 1 }, stacks: chimneys(12) }),
  bosHag: brick(YELLOW, { foot: [2.8, '#5b5e60'], loft: 0, balcony: single('#76867f', S), stacks: chimneys(14) }),
  bosHagGarage: { style: PLAIN, walls: ['#5b5e60'] },
  bosYard: brick('#9a6654', { balcony: { cols: ['#7a8881'], every: 3, from: 0, to: W, wide: 1 }, stacks: chimneys(16) }),

  // Nordenskjöld and Hedin: yellow brick by the streets with rust-red balconies to the garden and yellow sheet on the southern gable, dark red brick between.
  bosNord: brick('#b3a27e', { balcony: single('#b47862', VS) }),
  bosVan: brick('#b3a27e', { balcony: single('#b47862', VW), clad: { col: '#d2bd62', faces: [{ to: VS }] } }),
  bosRed: brick(DARK_RED, { balcony: single('#cdb98f', [-0.94, -0.34], 2), clad: { col: '#cdb98f', faces: [{ to: [0.34, -0.94] }] } }),
  bosTrafo: { style: PLAIN, walls: ['#b3a27e'], brick: 1 },
  bosBoards: { style: PLAIN, walls: ['#d6d4cb'] },
  bosYellowBoards: { style: PLAIN, walls: ['#cdb068'] },
  bosNursery: { style: LAMELLA, walls: ['#c3c8c7'], roof: 'gabled', wings: 1, pitch: 0.2, eaves: 0.6, plain: 1, felt: '#55585a', stack: 0, fields: { col: '#8794a3', at: [[0.2, 0.32], [0.6, 0.72]] } },

  // De Geer and Björlin, along Göteborgsvägen: the wall of plaster towards the road, and the house with the shops.
  bosGeer: slab('#bcc0bd', { balcony: single('#9a4f49', VW), fields: { col: '#9eabb5', at: [[0.08, 0.12], [0.28, 0.32], [0.48, 0.52], [0.68, 0.72], [0.88, 0.92]], to: VE }, stacks: chimneys(7) }),
  bosShops: slab(CREAM, { loft: 0, balcony: { cols: [CREAM], every: 3, from: 1, to: VS }, art: [{ kind: 'woodshops', to: VS, min: 14, wood: '#8a5a32', board: '#d8cda6', sheet: '#8a4a40', stone: '#8f8d88', every: 3.4 }] }),
  bosLime: slab('#a9b480', { balcony: single(WHITE, VW) }),
  bosBjor: slab('#ad7a68', { balcony: single(WHITE, VW) }),
  bosOld: slab('#cfc4a6', { balcony: single('#b9b6aa', VS), stacks: chimneys(12) }), // colour: a guess

  // Harald Stake: five bent houses, each wing in a colour of its own, brick or brown fields up the stairs.
  bosIceLong: slab('#ddd6bd', { wells: { col: '#8d705a', every: 13 }, plain: 1 }),
  bosIceEnd: slab('#9db3a1', { plain: 1 }),
  bosPlum: slab('#8f5e5b', { wells: { col: YELLOW, every: 14, bare: 1 }, balcony: { ...single('#6d2c33', HS), both: 1 } }),
  bosPlumEnd: slab('#c4c3bc', { plain: 1 }),
  bosOchre: slab('#bda671', { wells: { col: RED, every: 14, bare: 1 }, balcony: { ...single('#d8d2c2', HS), both: 1 } }), // colour: a guess
  bosOchreEnd: slab('#bda671', { plain: 1 }),
  bosBlue: slab('#97a5ad', { wells: { col: '#8f5a48', every: 14, bare: 1 }, balcony: { ...single('#7d2f3b', HS), both: 1 } }),
  bosBlueEnd: slab('#a9acaa', { wells: { col: '#8f5a48', every: 14 }, plain: 1 }),
  bosCream: slab('#dfd3a4', { plain: 1 }),
  bosCreamEnd: slab('#dfd3a4', { balcony: single('#cf7f62', VW, 4) }),
  bosNine: brick('#ab9c7c', { balcony: { cols: ['#dedbd4'], every: 2, from: 0 }, felt: '#5f7f74', tiles: undefined, sheet: '#5f7f74', stacks: chimneys(6), foot: [1, '#bdbab2'], loft: 0 }),
  bosBlood: slab('#9c5a4f', { loft: 2.6, balcony: { ...single('#a5adb0', VW, 2), both: 1 }, stacks: chimneys(9),
    art: [{ kind: 'cellargates', to: VW, min: 14, hex: '#dcdcd8', frame: '#8e3c32' }] }),

  // Leopold and Runeberg: red-brown brick under shallow roofs of felt, garages in the foot on the side away from the yard, and the three towers with a vault.
  bosLeo: { style: LAMELLA, walls: [RED], brick: 1, roof: 'gabled', bend: 1, tiles: 1, felt: '#4b4c4d', pitch: 0.2, eaves: 0.4, loft: 1, grounded: 1, balcony: { cols: ['#d5dedd'], every: 3, from: 0, to: HS, both: 1 } },
  bosRune: { style: LAMELLA, walls: [RED], brick: 1, roof: 'hipped', felt: '#4b4c4d', pitch: 0.25, eaves: 0.5, foot: [2.6, '#8d8f8f'], grounded: 1, balcony: { cols: ['#d3d6d6'], every: 3, from: 1, to: HS },
    art: [{ kind: 'cellargates', to: HS.map((v) => -v), min: 14, hex: '#e2e1dc', frame: '#8b3d38', w: 2.4 }] },
  bosPointNorth: pointSide(), bosPointSouth: pointSide(),
  bosPointMid: { ...POINT, plain: 1, roof: 'round', pitch: 0.75, steep: 1, sheet: '#57504f' },

  // Safjället, 2025: two houses of six floors in pale and dark brick, pale render towards the garden, and one of five in green boards; brown balconies, roofs of dark sheet.
  bosSafLong: saf({ clad: { col: '#cbc3b6', faces: [{ to: SN }] } }),
  bosSafShort: saf({ clad: { col: '#4a4a4c', brick: 1, faces: [{ to: [0.86, 0.5] }] } }),
  bosSafGreen: { ...saf(), walls: ['#6d705a'], brick: undefined, balcony: { cols: ['#6b4f42'], every: 2, from: 0, to: [-1, 0.08], both: 1 } },
  bosStiern: { style: LAMELLA, walls: ['#d5d0c4', '#b8a48c', '#c9ccca'], roof: 'flat', fresh: 1, cap: '#5b5e60', balcony: { cols: ['#7c7f80'], every: 3, from: 0, to: [0.5, -0.87], both: 1 } }, // materials: a guess
  bosOffice: { style: MODERN, walls: ['#a9785f'], brick: 1, roof: 'flat', cap: '#6b6e70' }, // a guess

  // The northern corner by Bifrostgatan: walls are a guess
  bosNorth: slab('#c9b98e', { balcony: { cols: ['#d8d2c2'], every: 3, from: 0 }, bend: 1 }), bosNorthRed: brick('#8d5b4b', { balcony: { cols: ['#d8d2c2'], every: 3, from: 0 }, bend: 1 }),

  // Villas: dark brick and yellow brick along Djäknegatan, boards and render elsewhere. Which has which colour is a guess but for the first four.
  bosVillaDark: villa(['#cfc9ba'], { felt: '#3c3e40', pitch: 1.1, steep: 1 }), bosVillaGrey: villa(['#b9b9b4'], { felt: '#8b5a4a', pitch: 1 }), bosVillaYellow: villa(['#d0b878'], { felt: '#8b5a4a' }),
  bosVilla: villa(['#dedbd0', '#cdbb8d', '#c8cac6', '#8c5046', '#d8cdb0', '#a9b3b0']), bosVillaBrick: { style: LAMELLA, villa: 1, walls: ['#b09b72', '#8a5b4b'], brick: 1, roof: 'gabled', tiles: 1, pitch: 0.55, eaves: 0.4, plain: 1 },
  bosRow: { style: LAMELLA, villa: 1, walls: ['#a9785f'], brick: 1, roof: 'gabled', tiles: 1, felt: '#8b5a4a', pitch: 0.4, plain: 1 },
  bosGarageN: garage([-0.4, 0.92]), bosGarageE: garage([0.92, 0.4]), bosGarageS: garage([0, -1]), bosGarageW: garage([-1, 0]),

  // Mölndals sjukhus: red-brown brick with bands of blue-grey sheet, seen from the nursery; the parking house of concrete. By the river: halls of sheet.
  bosHospital: { style: LAMELLA, walls: ['#8b5f52'], brick: 1, roof: 'flat', cap: '#7f8a95', plain: 1, bands: { col: '#8b97a3', from: 0.02, to: 0.16 } },
  bosDeck: { style: MODERN, walls: ['#b3b2ac'], roof: 'flat', paved: 1, cap: '#a5a49e', seed: 150 },
  bosHall: { style: INDUSTRY, walls: ['#b5b8b6', '#8f9695', '#c4c1ba'], roof: 'flat', cap: '#6b7074' }, bosWorks: { style: INDUSTRY, walls: ['#9d6a55'], brick: 1, roof: 'flat', cap: '#6b7074' },
  bosWash: { style: INDUSTRY, walls: ['#d5d8d8'], roof: 'flat', cap: '#44608a' },
  bosTank: { style: PLAIN, walls: ['#b1b2ad'], roof: 'flat', cap: '#b1b2ad', noPlant: 1, shut: 1, blind: 1 },
};

// The middle of each house, x and z.
const HOUSES = {
  bosKell: [[2296.7, 5015.3]],
  bosHag: [[2362.35, 4930.6]],
  bosHagGarage: [[2421.95, 4901.95]],
  bosYard: [[2373.25, 4974.6], [2345.95, 4999.85]],
  bosNord: [[2567.45, 4865.1]],
  bosVan: [[2630.1, 4887.75]],
  bosRed: [[2596.6, 4922.15], [2558.55, 4940]],
  bosTrafo: [[2527.55, 4872.3]],
  bosBoards: [[2607, 4867.85], [2623.6, 4941.6], [2446.7, 4847.5], [2374.35, 4873.25], [2302.35, 4918.3], [2306.65, 4922.65], [2221.45, 4877], [2679.15, 4914.6], [2052.3, 4935.3], [2056.75, 4945.45], [1982.6, 4943.7], [1916.5, 4904.25], [2583.35, 4701.5], [2184.4, 4836.8], [2031.15, 4846.75], [2189.7, 4847.5], [2609.8, 4958.1], [2597.95, 4962.5], [2542.8, 4990.3], [2472.2, 5008], [2620.35, 5007], [1938, 4886.1], [1916.8, 4943.85], [1949.55, 4992.9], [2855.95, 4846.85], [2873.45, 4860], [2983.85, 4871.35], [2904.95, 5019.75]],
  bosNursery: [[2527.05, 4966.05]],
  bosGeer: [[2678.85, 4770.9]],
  bosShops: [[2651.65, 4812.35]],
  bosLime: [[2699.1, 4844.65]],
  bosBjor: [[2713.45, 4896.75]],
  bosOld: [[2670.6, 4878.3], [2686.9, 4946.6]],
  bosIceLong: [[2270.4, 4913.5]],
  bosIceEnd: [[2252.6, 4942.45]],
  bosPlum: [[2348.2, 4869.7]],
  bosPlumEnd: [[2331.5, 4900.7]],
  bosOchre: [[2423.7, 4837.5]],
  bosOchreEnd: [[2408.5, 4868.05]],
  bosBlue: [[2498, 4795.55]],
  bosBlueEnd: [[2478.45, 4839.1]],
  bosCream: [[2567, 4757.9]],
  bosCreamEnd: [[2559.55, 4804.7]],
  bosNine: [[2594.3, 4744.85]],
  bosBlood: [[2609.3, 4800.05]],
  bosYellowBoards: [[2308.35, 4996.9]],
  bosLeo: [[2100.35, 5016.3], [2037, 5058.65]],
  bosRune: [[2165.1, 4973.1], [2195.35, 5020.05], [2222.5, 5062.55]],
  bosPointNorth: [[2206.8, 4960.35], [2239.95, 5008.05], [2266.65, 5050.5]],
  bosPointMid: [[2208.2, 4966.15], [2241.45, 5013.9], [2268.2, 5056.3]],
  bosPointSouth: [[2209.6, 4971.95], [2242.95, 5019.75], [2269.75, 5062.05]],
  bosSafLong: [[2147.25, 4910.55]],
  bosSafShort: [[2099.6, 4937.45]],
  bosSafGreen: [[2078.6, 4908.5]],
  bosStiern: [[2015.25, 4951.9], [2042.65, 4976.2], [1966.55, 5013.9], [1914.2, 4998.95], [1939.75, 4923.3], [1973.1, 4974.35], [1956, 4949.3], [2456.2, 4904.9]],
  bosOffice: [[2009.4, 4910.1]],
  bosNorth: [[2546.7, 4709.1], [2574.05, 4719.85]],
  bosNorthRed: [[2630.25, 4691.3], [2629.8, 4730.6]],
  bosGarageN: [[2438.9, 4958.3], [2430.1, 4977.5]],
  bosGarageE: [[2482.65, 5016.5], [1953.2, 4817.8]],
  bosGarageS: [[2473.85, 5019.3], [2040.1, 4830.3], [2061.6, 4864.3]],
  bosGarageW: [[2609.1, 4706.05], [2615.35, 5009.05]],
  bosVillaDark: [[2428.7, 4963.2], [2419.1, 4981.3]],
  bosVillaGrey: [[2486.7, 4964.95]],
  bosVillaYellow: [[2488.9, 4986.8], [2531.95, 5006.6], [2481.15, 4946.2]],
  bosVillaBrick: [[2412.6, 4999.35], [2400.6, 5018.8], [2387.75, 5039.5], [2408.2, 5044.2], [2426.65, 5041.7], [2447.7, 5039.05], [2466.35, 5029.45]],
  bosVilla: [[2650.9, 4958.8], [2627.05, 4970.25], [2609.05, 4975.5], [2579.3, 4986.75], [2555.95, 4997.1], [2505.45, 5016.5], [2486.1, 5023.7], [2027.55, 4830.45], [2053, 4831.6], [1994.6, 4833.4], [1952.6, 4834.2], [1927.85, 4837.25], [2222.75, 4839.45], [2246.05, 4839.3], [1931.85, 4812.45], [2116.15, 4842.5], [2152, 4844.85], [2199.7, 4844.2], [2179.25, 4845.4], [2081.3, 4852.35], [1932.9, 4856.5], [1956.7, 4857.45], [1907.9, 4862.3], [2050.65, 4863.9]],
  bosRow: [[2484.8, 5062.05]],
  bosHospital: [[2575.25, 5044.3], [2657.1, 5028.3]],
  bosDeck: [[2721.3, 5001.3]],
  bosHall: [[2844.85, 4786.95], [2846.85, 4860.7], [2876.95, 4972.85], [2858.95, 4938.75]],
  bosWorks: [[2805.3, 4795.25], [2810.1, 4848.75]],
  bosWash: [[2798.45, 4747.4]],
  bosTank: [[2858.8, 5016.45], [2194.05, 4692.85]],
};

export const settle = (buildings) => settleHouses(buildings, Object.entries(HOUSES).flatMap(([look, at]) => at.map(([x, z, floors]) => [x, z, look, , , , floors])), LOOKS);
