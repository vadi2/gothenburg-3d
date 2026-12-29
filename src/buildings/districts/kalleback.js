// Kallebäck: the three landshövdingehus of 1932, the estate of the 1960s and Kallebäcks Terrasser, built from 2019 where the dairy stood.
// Read off the city's aerial photo of 2025, where a strip of wall shows beside most roofs, and off photos in a thesis of 2022;
// see docs/reference/kalleback.md, also for what is a guess.
import { LAMELLA, LANDSHOVDING, WOOD } from '../styles.js';
import { MINT, TOPS } from './kalleback-tops.js';
import { keepDecks, settleHouses } from './settle.js';

const WHITE = '#dfe0db', GOLD = '#a09371', ZINC = '#464b4e', CONCRETE = '#a19f99', COPPER = '#9cc3b4', TAR = '#4f5558';
const SOUTH = [0, -1], WEST = [-1, 0];
const plaster = (walls, more) => ({ style: LAMELLA, walls, tiles: 1, roof: 'gabled', pitch: 0.4, ...more });
/** Slab with stairs to the north and wide balconies to the south, on the walls that stand out by a metre. */
const slab = (wall, rail, more) => ({ style: LAMELLA, walls: [wall], brick: 1, roof: 'flat', balcony: { cols: [rail], every: 1, from: 0, wide: 1, min: 6, max: 9, to: SOUTH }, ...more });
/** The same balconies where the map draws the wall straight. */
const even = (rail) => ({ cols: [rail], every: 1, from: 0, pairs: 20, wide: 1, min: 20, to: SOUTH });
/** The long house in three parts: white balconies at these parts of its south front. */
const long = (at) => plaster(['#e0dccf'], { roof: 'hipped', balcony: { cols: [WHITE], every: 1, from: 0, wide: 1, at, to: SOUTH } });
const tower = (wall, more) => ({ style: LAMELLA, walls: [wall], roof: 'flat', ...more });
const brick = (more) => ({ style: LAMELLA, walls: ['#8b5f50'], brick: 1, roof: 'gabled', pitch: 0.3, balcony: { cols: ['#c9c7c0'], every: 4, to: WEST }, ...more });
/** Kallebäcks Terrasser: windows of today, a ground floor of its own, roofs of dark sheet. */
const fresh = (wall, more) => ({ style: LAMELLA, fresh: 1, walls: [wall], foot: [4, CONCRETE], balcony: { cols: ['#4a4c4c'], every: 4 }, ...more });
const block = (cols, more) => fresh(cols[0], { roof: 'gabled', tiles: 1, sheet: ZINC, pitch: 0.55, hues: { cols, every: 17 }, ...more });
const GOLDEN = { roof: 'flat', felt: '#a9a39b', balcony: { cols: [GOLD], every: 3, wide: 1 } }; // Smörgatan's towers, with pale terraces
const ROSE = '#ab9288', SAGE = '#838d80', OCHRE = '#ada07f', TERRACOTTA = '#8b6158', CHARCOAL = '#514d4f';

const redTower = tower('#785047', { brick: 1, cap: '#8a4b42', balcony: { cols: [WHITE], every: 4, to: SOUTH, both: 1 } });
const GLAZED = '#c0c9ce', pale = slab('#ded5c2', GLAZED, { brick: 0, felt: '#727d82' }), cream = tower('#d3c49d', { brick: 1, felt: TAR, balcony: { cols: [WHITE], every: 4 } });

export const LOOKS = {
  kalBoards: { style: LANDSHOVDING, walls: ['#ddd2ac', '#dcd6c2'], roof: 'gabled', tiles: 1, pitch: 0.5 },
  kalPlaster: plaster(['#e2dac4', '#e0d3b4', '#e4e0d4']),
  kalDormers: plaster(['#dfd2b6', '#e2dac8'], { dormers: 1, balcony: { cols: [WHITE], every: 4, to: WEST } }),
  kalSlabNorth: pale,
  kalSlabMiddle: pale,
  kalSlabSouth: pale,
  kalSlabEven: { ...pale, balcony: even(GLAZED) },
  kalGreenRoof: slab('#b09a78', WHITE, { deck: [MINT], cap: MINT, balcony: even(WHITE) }),
  kalGreenRoofJogs: slab('#b09a78', WHITE, { deck: [MINT], cap: MINT }),
  kalGreenRoofRed: slab('#b09a78', '#a8695c', { deck: [MINT], cap: MINT, balcony: even('#a8695c') }),
  kalStudents: { style: LAMELLA, walls: ['#d6d2c6'], roof: 'flat', cap: '#c9cbc8', plain: 1 },
  kalRedTower: redTower,
  kalRedTowerNorth: redTower,
  kalCreamTower: cream,
  kalCreamTowerSouth: cream,
  kalCopperTower: { ...cream, cap: COPPER, board: 0.5 },
  kalStriped: tower('#a06f5e', { felt: TAR, cap: '#8f969a', hues: { cols: ['#a06f5e', '#c5c9ca'], every: 5 }, balcony: { cols: [WHITE], every: 4, to: WEST, both: 1 } }),
  kalGreyTower: tower('#bcc3c7', { felt: TAR, cap: '#8f969a', balcony: { cols: [WHITE], every: 4, to: WEST, both: 1 } }),
  kalLongHouse: long([0.125, 0.365, 0.63, 0.885]),
  kalLongWing: long([0.22, 0.78]),
  kalLow: { style: LAMELLA, walls: ['#d6cbb0'], brick: 1, roof: 'gabled', pitch: 0.13, sheet: '#565c61', balcony: { cols: [WHITE], every: 4, to: WEST } },
  kalLowTiled: plaster(['#ddd5c3'], { pitch: 0.35 }),
  kalBrick: brick(),
  kalBrickRed: brick({ balcony: { cols: ['#97503f'], every: 3, to: WEST } }),
  kalBrickBrown: brick({ balcony: undefined, plain: 1 }),
  kalWhiteRoof: { style: LAMELLA, walls: ['#9a5e49'], brick: 1, roof: 'flat', felt: '#d9dbd9', plain: 1 },
  kalLab: { style: LAMELLA, walls: ['#9b6249'], brick: 1, plain: 1, roof: 'flat' },
  kalVilla: { style: WOOD, walls: ['#e4e2da', '#dedbd0'], tiles: 1, roof: 'gabled', pitch: 0.7 },
  // Smörgatan's three towers of 14 and 15 floors, each of its own colour, all with balconies and window frames of gold.
  kalWhiteGold: fresh('#d9dce0', GOLDEN),
  kalGreenGold: fresh('#505c55', GOLDEN),
  kalDarkGold: fresh('#4b4a4d', GOLDEN),
  // The four towers inside the quarter.
  kalWhiteGrid: fresh('#d5d8da', { roof: 'flat' }),
  kalBrownRibs: fresh('#5b5450', { roof: 'flat', felt: '#e2ded4' }),
  kalGreenRibs: fresh('#5d655f', { roof: 'flat', felt: '#87949b' }),
  kalRedPanels: fresh('#70504b', { roof: 'flat', felt: '#87949b' }),
  kalCopperEdge: fresh('#7b857c', { roof: 'flat', felt: '#87949b' }),
  // Blocks round a yard, painted as if they were several houses side by side.
  kalYard: block([ROSE, SAGE, OCHRE, TERRACOTTA]),
  kalYardNorth: block([TERRACOTTA, '#c9c7c0', CHARCOAL, SAGE]),
  kalYardSouth: block([OCHRE, CHARCOAL, TERRACOTTA, SAGE]),
  kalBend: block(['#c3b083', '#b9bcb9', '#b7a98d']),
  kalBendFlat: fresh('#b9bcb9', { roof: 'flat', felt: '#3a3d40', noPlant: 1 }),
  kalBendEnd: fresh('#b7a98d', { roof: 'flat', felt: '#8b7873' }),
  // The round house by the wood: a low cone of sheet over the whole of it, whose eaves are the cornice of a tower without walls of its own.
  kalRound: { ...block(['#c9c5ba'], { roof: 'flat', tiles: 0 }), cap: '#a4a8ad', towers: [[3033.8, -2754.1, 7.4, 'plate', 0, 99]] },
  kalGrey: block(['#8e9694', '#a3a8a4']),
  kalPale: block(['#cfcdc6', '#a08f7c']),
  kalPillars: fresh('#bdb6a8', { roof: 'gabled', tiles: 1, sheet: ZINC, pitch: 0.4 }),
  kalPillarsDark: fresh('#8f8a82', { roof: 'gabled', tiles: 1, sheet: ZINC, pitch: 0.4 }),
  kalYellowBrick: fresh('#b89a5f', { brick: 1, roof: 'gabled', sheet: '#7f8d98', pitch: 0.3 }),
  kalDarkBrick: fresh('#5e3d35', { brick: 1, roof: 'gabled', sheet: ZINC, pitch: 0.55 }),
  // School and nursery school in shingles of cedar.
  kalCedar: { style: LAMELLA, fresh: 1, plain: 1, walls: ['#8d7257'], roof: 'flat', cap: '#6f6a64' },
  kalBlueSheet: { style: LAMELLA, walls: ['#e6e3da'], roof: 'gabled', pitch: 0.4, sheet: '#7d959f', stack: 0, plain: 1 }, // two low houses at the wood in the east, smooth pale blue roofs
  kalCedarDeck: { style: LAMELLA, fresh: 1, plain: 1, walls: ['#8d7257'], roof: 'flat', cap: '#6f6a64', felt: '#9a9290', noPlant: 1 }, // a playground on its roof
};
for (const [name, look] of Object.entries(LOOKS)) if (look.style === LAMELLA && name !== 'kalLab') look.grounded = 1; // doors on the real ground, see ground-doors.js; the low annexe of the laboratories would lose both its doors

// Middle of each house on the map (x east, z south, metres), by look.
const HOUSES = {
  kalBoards: [[2359, 2543], [2389, 2542], [2420, 2540]],
  kalPlaster: [[2418, 2349], [2437, 2310], [2408, 2386], [2409, 2429], [2416, 2471], [2507, 2465], [2355, 2434]],
  kalDormers: [[2522, 2342], [2527, 2423], [2581, 2443], [2619, 2448], [2583, 2398]],
  kalSlabNorth: [[2503, 2522]],
  kalSlabMiddle: [[2521, 2568]],
  kalSlabSouth: [[2538, 2615]],
  kalSlabEven: [[2557, 2661]],
  kalGreenRoof: [[2620, 2827]],
  kalGreenRoofJogs: [[2639, 2875]],
  kalGreenRoofRed: [[2602, 2780]],
  kalStudents: [[2544, 2716]],
  kalRedTower: [[2592, 2729]],
  kalRedTowerNorth: [[2599, 2696]],
  kalCreamTower: [[2570, 2511]],
  kalCreamTowerSouth: [[2609, 2555]],
  kalCopperTower: [[2660, 2515], [2696, 2556]],
  kalStriped: [[2688, 2667], [2710, 2711]],
  kalGreyTower: [[2711, 2630], [2745, 2668]],
  // cut into halves and thirds in pipeline/blocks/kalleback_slabs.py
  kalLow: [[2774.2, 2834.3], [2767.8, 2789], [2816.8, 2828.2], [2805.5, 2784.3], [2855.5, 2819.7], [2841.1, 2776.4], [2893.9, 2809.1], [2876.6, 2767.2], [2930.8, 2795], [2910.6, 2754.2]],
  kalLongHouse: [[2458.3, 2266.2]],
  kalLongWing: [[2433.6, 2270.7], [2484.1, 2267.6]],
  kalLowTiled: [[2742, 2850]],
  kalBrick: [[2827, 2950], [2929, 2979], [2964, 2986], [2861, 2961], [2928, 3074], [2959, 3098], [2991, 3010]],
  kalBrickRed: [[2896, 2969]],
  kalBrickBrown: [[2862, 3126], [2829, 3116]],
  kalWhiteRoof: [[2868, 3197]],
  kalLab: [[2842, 3246], [3314, 2966], [3364, 3012]],
  kalVilla: [[3247, 2683], [3227, 2684], [3209, 2685], [3187, 2684], [3167, 2699]],
  kalWhiteGold: [[2779, 3237]],
  kalGreenGold: [[2793, 3276]],
  kalDarkGold: [[2777, 3196]],
  kalWhiteGrid: [[2604, 2949], [2602, 2944], [2606, 2955], [2602, 2942], [2607, 2958]],
  kalBrownRibs: [[2695, 2970]],
  kalGreenRibs: [[2754, 2977]],
  kalRedPanels: [[2717, 3033]],
  kalCopperEdge: [[2776, 3054]],
  kalYard: [[2652, 3023]],
  kalYardNorth: [[2806, 3044]],
  kalYardSouth: [[2778, 3095]],
  kalBend: [[2718, 2935]],
  kalBendFlat: [[2696, 2919]],
  kalBendEnd: [[2732, 2956]],
  kalRound: [[3034, 2755]],
  kalGrey: [[2707, 3003], [2764, 3008], [2726, 2997]],
  kalPale: [[2623, 2978]],
  kalPillars: [[2634, 2921]],
  kalPillarsDark: [[2658, 2949]],
  kalYellowBrick: [[2687, 2942]],
  kalDarkBrick: [[2783, 3131]],
  kalCedar: [[2658, 3079], [2757, 3156]],
  kalCedarDeck: [[2684, 3080]],
  kalBlueSheet: [[3651.9, 2328.3], [3679.7, 2328.8]],
};

for (const look in TOPS) LOOKS[look] = { noPlant: 1, cap: LOOKS[look].walls[0], ...LOOKS[look], tower: TOPS[look].tower };
const ALL = Object.entries(HOUSES).flatMap(([look, at]) => at.map(([x, z]) => (TOPS[look] ? [x, z, look, TOPS[look].h, 1] : [x, z, look])));

export function settle(buildings) {
  const count = settleHouses(buildings, ALL, LOOKS);
  keepDecks(buildings, LOOKS, /^kalGreenRoof/);
  return count;
}
