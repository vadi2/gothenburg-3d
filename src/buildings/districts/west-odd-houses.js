// Larger houses west of about x -2600 that stand alone or in small groups and that the game drew with the wrong walls or the wrong roof: offices by the
// docks, slabs in Lundby and Länsmansgården, rows in Bräcke, the quarter-round building in Lundby. Sources, and what is only assumed: docs/reference/west-odd-houses.md.
import { INDUSTRY, LAMELLA, MODERN, PLAIN } from '../styles.js';
import { settleHouses } from './settle.js';

const CREAM = '#ddd2ac', LIGHT = '#d6d5ce', WHITE = '#dedcd2', FRAME = '#e6e5df', STONE = '#8f8c85';
const TILES = '#b99a86';
const house = (wall, more) => ({ style: LAMELLA, walls: [wall], seed: 6, ...more });
const slab = (wall, more) => house(wall, { roof: 'gabled', pitch: 0.45, felt: TILES, tiles: 2, foot: [0.9, STONE, 0], boxes: { at: [] }, ...more });
const low = (wall, more) => house(wall, { roof: 'flat', noPlant: 1, plain: 1, ...more }); // a flat roof without machines on it
const OFFICE = house('#c3c5c3', { roof: 'flat', cap: '#d2d4d2', plain: 1, fresh: 1 });
// The hall west of Sannegården's park: light hoods [x, z] in rows along its long side, each 2 m square. `turn`: cosine and sine of the angle of its house.
const HOODS = [[-2612.2, -134.8], [-2603.4, -130.8], [-2595, -127], [-2617.4, -124], [-2608.6, -119.6], [-2600.2, -115.8], [-2620.8, -116.4], [-2612, -112.4], [-2603.6, -108.6], [-2595.5, -107.4], [-2594, -110.6]];
const hood = ([x, z], w = 1, walls = 0.9, skin = 'cream', turn = [0.91, 0.42]) => ({ at: [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([u, v]) => [x + w * (turn[0] * u - turn[1] * v), z + w * (turn[1] * u + turn[0] * v)]), skin, walls });
const pane = (win, u, w) => ({ win, u, w, y: [1, 2.3] });

export const LOOKS = {
  dockOffice: { ...OFFICE, deck: ['#5d6365'] }, dockOfficeWhite: { ...OFFICE, deck: ['#d9dad6'] },
  lundbySlab: slab(CREAM, { plain: 1 }),
  lansmanSlab: slab(CREAM, { balcony: { cols: ['#dfdfda'], every: 4, from: 0, to: [-0.35, -0.94] } }),
  brackeRow: house(WHITE, { blind: 1, gable: WHITE, roof: 'gabled', pitch: 0.55, tiles: 2, felt: '#d09a7c', plain: 1, lights: 1,
    terrace: { unit: 7.2, white: FRAME, fronts: [
      { to: [0.1, -1], parts: [{ door: '#6d4a35', u: 4.6, w: 1 }, pane(3, 1, 2.6)] },
      { to: [-0.1, 1], parts: [{ door: '#6d4a35', u: 5.3, w: 1, over: 1 }, pane(2, 2.2, 1.6)] }, // in pairs, between the pairs of garages
    ] } }),
  sannSix: slab(WHITE, { felt: '#a37468', pitch: 0.5, hall: 2, boxes: { col: '#85797a', sill: 0.7, at: [0.09, 0.25, 0.41, 0.58, 0.74, 0.91], wide: 3, to: [0.08, -1] } }),
  jattestenNew: house(LIGHT, { roof: 'gabled', wings: 1, pitch: 0.25, sheet: '#4d565b', fresh: 1 }),
  biskopNew: house(LIGHT, { roof: 'gabled', pitch: 0.3, sheet: '#8ba1ab', lights: 0, fresh: 1 }),
  quayHall: { style: PLAIN, walls: ['#a3a9ab'], roof: 'flat', cap: '#6f777b', deck: ['#666e73'], art: [{ kind: 'quaygates', to: [-0.91, 0.42], leaf: '#8a9092', until: 0.5 }], works: [...HOODS.map((p) => hood(p)), hood([-2611.4, -119], 0.6, 3, 'steel')] },
  // The petrol station's shop: a front of glass under the roof over the pumps is a guess, the machines on its flat roof are seen.
  stationShop: { style: INDUSTRY, walls: ['#cfd1ce'], blind: 1, gable: '#cfd1ce', roof: 'flat', cap: '#aeb2b1', deck: ['#6b7170'], shop: { to: [[0.72, 0.69]], h: 2.9, canopy: '#cfd1ce', portal: null },
    works: [hood([-2882.4, 32.4], 1.1, 1, 'white', [0.72, 0.69]), hood([-2879.5, 37.2], 1.1, 1, 'white', [0.72, 0.69])] },
  orangeRidge: house(WHITE, { roof: 'gabled', pitch: 0.4, felt: '#c4683e', tiles: 2, plain: 1, lights: 0 }),
  // Homes, schools, clubhouses, halls and a villa with a tower.
  redAngle: house(WHITE, { roof: 'hipped', wings: 1, pitch: 0.5, felt: '#d67862', plain: 1, lights: 0 }),
  fieldSlabEast: slab(WHITE, { felt: '#b09088', plain: 1, boxes: { col: '#b0564a', sill: 0.7, at: [0.22, 0.44, 0.56, 0.76], wide: 2, to: [0, 1] } }),
  fieldSlabWest: slab(WHITE, { felt: '#d9936f', plain: 1, boxes: { col: '#b0564a', sill: 0.9, at: [0.28, 0.5, 0.73], wide: 1, to: [0, -1] } }),
  creamRow: slab(CREAM, { plain: 1, felt: '#c98c68' }), creamRowOrange: slab(CREAM, { plain: 1, felt: '#dd9868' }), creamRowBrown: slab(CREAM, { plain: 1, felt: '#b58670' }),
  gableRow: house(WHITE, { roof: 'gabled', pitch: 0.6, felt: '#d58a5a', tiles: 2, plain: 1, boxes: { col: '#a86552', sill: 0.6, at: [0.05, 0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75, 0.85, 0.95], wide: 2, to: [-0.95, -0.31] } }),
  schoolModules: low('#c8cac7', { cap: '#b4babb', deck: ['#8f9797'], fresh: 1 }),
  schoolLong: house('#7d4f43', { roof: 'gabled', pitch: 0.12, sheet: '#5f6a6f', plain: 1, lights: 0, fresh: 1 }),
  greyHips: house(WHITE, { roof: 'hipped', wings: 1, pitch: 0.35, sheet: '#8b9091', plain: 1, lights: 0 }),
  greenHips: house(LIGHT, { roof: 'hipped', pitch: 0.55, sheet: '#77827c', plain: 1, lights: 0 }),
  whiteThree: slab(WHITE, { pitch: 0.3, felt: '#a59891', balcony: { cols: ['#c9ccca'], every: 3, from: 0, to: [-0.23, -0.97] } }),
  hoodHall: house(LIGHT, { roof: 'gabled', pitch: 0.08, sheet: '#868d8c', plain: 1, lights: 0, fresh: 1, hood: [16, 2.8, 1.1, '#868d8c', 0, '#9cacb4'] }),
  whiteCourt: low(WHITE, { cap: '#e2e1da', board: 0.6, deck: ['#9c8272'],
    solar: { at: [[-3787.4, 387.6, -3795.6, 401, 7], [-3792.6, 407.4, -3780, 414.4, 4.8]] } }),
  clubCream: low(CREAM, { cap: '#5a5f61', deck: ['#5b6162'],
    solar: { at: [[-3797, -616, -3793.8, -603.6, 8.6], [-3781.9, -617.5, -3779.4, -608, 7]] } }),
  clubDark: low(LIGHT, { cap: '#4f5a62', deck: ['#56636c'], fresh: 1 }),
  brickLow: house('#8a5a4a', { brick: 1, roof: 'gabled', pitch: 0.1, sheet: '#686b6b', span: 15, plain: 1, lights: 0, fresh: 1 }),
  careHips: house('#dccb9c', { roof: 'hipped', pitch: 0.5, felt: '#c59c86', tiles: 2, plain: 1, lights: 0 }),
  careDormers: house('#b8705a', { roof: 'gabled', pitch: 0.6, felt: '#d29f80', tiles: 2, plain: 1, lights: 0, dormers: 3 }),
  brownRow: slab(WHITE, { plain: 1, felt: '#b3a08f' }),
  wasteHall: house('#b3604e', { roof: 'gabled', pitch: 0.1, sheet: '#8e877c', span: 15, plain: 1, lights: 0, fresh: 1 }),
  blueGreyHall: house(LIGHT, { roof: 'gabled', pitch: 0.35, sheet: '#aab6be', plain: 1, lights: 0, fresh: 1 }),
  brownHips: house(WHITE, { roof: 'hipped', pitch: 0.5, felt: '#8d7a6c', plain: 1, lights: 0 }),
  nurseryDark: house(CREAM, { roof: 'gabled', pitch: 0.1, sheet: '#4a5055', span: 15, plain: 1, lights: 0, fresh: 1 }),
  nurseryGrey: house(LIGHT, { roof: 'gabled', wings: 1, pitch: 0.15, sheet: '#7f878a', span: 15, plain: 1, lights: 0, fresh: 1 }),
  nurseryBrown: house(LIGHT, { roof: 'gabled', pitch: 0.12, felt: '#b0a194', span: 15, plain: 1, lights: 0, fresh: 1 }),
  schoolRed: house('#a0503f', { roof: 'gabled', wings: 1, pitch: 0.12, sheet: '#66757e', span: 15, plain: 1, lights: 0, fresh: 1 }),
  copperVilla: house(WHITE, { roof: 'hipped', wings: 1, pitch: 0.6, sheet: '#8ec4b2', cap: '#8ec4b2', plain: 1, lights: 0, towers: [[-3033.8, 429.2, 3.4, 'hat', 2.8, 0]] }),
  // The photo of 2025 shows a roof this high 6.5 m too far south: the fields of panels and the glass roof have that taken off.
  quarterRound: { style: MODERN, walls: ['#a9b7bf'], seed: 140, roof: 'flat', cap: '#8f7a68', deck: ['#7f5a47'], planted: 1, noPlant: 1,
    pyramid: { at: [-2611.5, -1041.5], half: 10, rise: 1.6, way: [0.67, 0.74] },
    solar: { at: [[-2595.6, -1032.1, -2578.8, -1055.2, 9], [-2611.9, -1024.6, -2605, -1020.3, 5], [-2633, -1052.5, -2616.5, -1056, 4], [-2611.2, -1057.7, -2587.5, -1057.7, 7.5], [-2634.4, -1045.2, -2618, -1030, 2.5]] } },
};

// Middle of each (x east, z south, metres) and its look.
const HOUSES = [
  [-3409.9, 629, 'dockOffice'], [-3393.2, 616, 'dockOffice'], [-3377.5, 603.4, 'dockOffice'], [-3362.5, 590, 'dockOfficeWhite'], [-3346.9, 577.5, 'dockOffice'],
  [-2604.9, -119.8, 'quayHall'], [-2883.3, 41.1, 'stationShop'], [-3410.2, -2019, 'orangeRidge'], // height of the last: hisingen-floors.js
  [-2628.3, -1436.2, 'lundbySlab'], [-2655.7, -1387.8, 'lundbySlab'], [-2615.3, -1372.5, 'lundbySlab'],
  [-2633.6, -2524.9, 'lansmanSlab'], [-2580.2, -2491.3, 'lansmanSlab'],
  [-3897.8, -870.6, 'brackeRow'], [-3895.8, -839.4, 'brackeRow'], [-3892.6, -808.6, 'brackeRow'],
  [-3001.4, -695.2, 'sannSix'], [-3736.3, -1359.3, 'jattestenNew'], [-3945.1, -32.9, 'biskopNew'], [-2606.8, -1040.9, 'quarterRound'],
  [-2958.6, -803, 'redAngle'], [-2836.2, -1326.3, 'fieldSlabWest'], [-2796.4, -1326, 'fieldSlabEast'],
  [-3153.2, -1719.3, 'creamRow'], [-3165.4, -1756.8, 'creamRow'], [-3129.4, -1745.8, 'creamRowOrange'], [-3141.8, -1783.2, 'creamRowBrown'], [-3162.6, -1640, 'gableRow'],
  [-2923.1, -2379.4, 'schoolModules'], [-3069.7, -2425.1, 'schoolLong'], [-3534.8, -1939.8, 'greyHips'], [-3397.2, -843.5, 'greenHips'],
  [-3213.6, -441.1, 'whiteThree'], [-3231.2, -445.4, 'whiteThree'], [-3248.8, -449.7, 'whiteThree'], [-3525.9, -225.3, 'hoodHall'],
  [-3783.9, 397.7, 'whiteCourt'], [-3788.2, -610.5, 'clubCream'], [-3359, 382.7, 'clubDark'], [-3033.8, -541.8, 'brickLow'], [-3030.8, -423.4, 'copperVilla'],
  [-3640.9, 25.5, 'careHips'], [-3635.1, -14.6, 'careDormers'], [-3760.5, 71, 'brownRow'], [-3217.3, 552.7, 'wasteHall'], [-3744.2, -16.5, 'blueGreyHall'],
  [-3713.6, -120.1, 'brownHips'], [-2991.8, -462.7, 'nurseryDark'], [-3452.1, -331.7, 'nurseryGrey'], [-2988.4, -2367.9, 'nurseryBrown'],
  [-3015.6, -2394.2, 'schoolRed'], [-3041.9, -2450, 'schoolRed', 0, 0, '#66757e'], [-3047.6, -2449.5, 'schoolRed', 0, 0, '#66757e'],
];

export const settle = (buildings) => {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    if (LOOKS[b.look]?.deck) b.rc = undefined; // or the layer 'roofs' wins over the deck
    if (b.look === 'lansmanSlab') b.rs = 'gabled'; // the map says hipped, the photos gabled
  }
  return found;
};
