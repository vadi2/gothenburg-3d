// Eriksberg east of the crane, homes and offices round the old shipyard: docs/reference/eriksberg.md, read off one hazy photo from the air
// and one of the harbour west of it, the quay and the courts behind it off the city's aerial photos.
// Which house is which goes by their order in that picture. The blocks not named here get their looks in sannegard.js.
// The mill, the three white houses in a row, the tower of two parts and the school: an old photo of the mill, a slope photo of 2016, and the aerial photos of 2015 to 2025.
import { LAMELLA, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { houseAt, keepDecks } from './settle.js';
import { ARMS_ROOF, ARMS_TERRACE, HALLS_ROOF, LONG_ROOF, LONG_TERRACE, PARK_TOWER_TOPS, POINT_ROOF, QUAY_ROOFS, SHAFT_ROOF, SHIP_ROOF, TOWER_LOW, TOWER_TOP, patch, rowRoof, south } from './eriksberg-roofs.js';
import { CURVE_ROOF } from './eriksberg-row.js';
import { CURVE, POINTS, ROW_TOPS } from './eriksberg-solar.js';
import { QUAY_TOPS, UMBER_ROOF } from './eriksberg-quay-tops.js';

const WHITE_RAIL = { cols: ['#e2e4e2'], every: 2, min: 12 }, PALE = ['#9fa098', '#a8a9a2'], COPPER = '#8ea896';

// The sheds on the pier: white plaster, a dark band of timber under the eaves, few openings. Seen from the south-west; the other two sides are drawn the same.
const gate = [{ board: '#4a3935', u: 0, w: 14, y: [5.2, 7.45] }, { door: '#4a4340', u: 4.6, w: 1.4 }, { win: 2, u: 10.2, w: 1.1, y: [1.5, 2.7] }];
const shed = (sheet) => ({ style: LAMELLA, fresh: 1, seed: 6, walls: ['#dfdfdb'], blind: 1, gable: '#dfdfdb', roof: 'gabled', pitch: 0.31, sheet, eaves: 0.7,
  terrace: { unit: 14, white: '#e6e5df', fronts: [[-0.93, -0.36], [0.93, 0.36], [0.36, -0.93], [-0.36, 0.93]].map((to) => ({ to, parts: gate })) } });

// The old flour mill: brick with upright windows in small panes, single balconies of dark steel, at the south ends one on every floor, and a floor of grey sheet and glass set back on the northern part of the roof.
const MILL_BRICK = '#7d5145', MILL_COPPER = '#74ae94', MILL_ROOF = '#59605f', MILL_WAY = [-0.356, -0.935], RIVER = [-0.356, -0.935];
const mill = (corner, long, tower) => ({ style: LAMELLA, plain: 1, walls: [MILL_BRICK], brick: 1, roof: 'flat', cap: '#5b5350', deck: [MILL_ROOF], noPlant: 1, balcony: { cols: ['#3a3f42'], every: 3, min: 20 },
  tower: [{ ring: patch(corner, MILL_WAY, 0.3, long, 2.6, 11.2), h: tower.top, wall: '#8d979b', cap: '#a7b0b3', style: MODERN, seed: 170, deck: '#aab4ba' }, ...(tower.more ?? [])],
  art: [{ kind: 'grid', skip: RIVER, min: 8, wall: MILL_BRICK, brick: 1, every: 3.4, w: 1.45, h: 1.95, frame: '#cfcbc2', bars: 2 }, { kind: 'front', to: RIVER, min: 9, brick: 1, panes: [[0.04, 0.23], [0.77, 0.96]], stacks: [[0.25, 0.75]], out: 1.3, rail: '#474d4e' }] });
const copper = (u0, u1, v0, v1, h) => ({ ring: patch([-3057.1, -495.8], MILL_WAY, u0, u1, v0, v1), h, wall: MILL_COPPER, gable: MILL_COPPER, blind: 1, cap: MILL_COPPER, top: MILL_COPPER, noPlant: 1 });

// Three white houses in a row: a frame with a balcony from end to end to the south, the stairs in a box on the north side, one flat roof of grey sheet with solar cells.
const ridgeFrame = (corner, L, W, h) => {
  const way = [0.933, -0.36], cells = (u0, u1, v0, v1, rows) => ({ at: south(patch(corner, way, u0 * L, u1 * L, v0 * W, v1 * W)), skin: 'panel', walls: 0.12, rise: 0.1, rows, fill: 0.9 });
  return { style: LAMELLA, fresh: 1, plain: 1, walls: ['#dddcd6'], roof: 'flat', cap: '#dfe0dc', deck: ['#8d9499'], noPlant: 1,
    tower: { ring: patch(corner, way, 0.55 * L, 0.73 * L, W - 0.3, W + 2.8), h, ground: 1, solid: 1, wall: '#dddcd6', cap: '#dfe0dc', deck: '#8d9499', noPlant: 1 },
    works: [cells(0.08, 0.49, 0.1, 0.42, 2), cells(0.51, 0.93, 0.1, 0.42, 2), cells(0.2, 0.75, 0.72, 0.86, 1)],
    art: [{ kind: 'gallery', to: [-0.36, -0.933], min: 20, frame: '#e4e4df', wood: '#a98a63', rail: '#c9ccc8', closed: [0.7, 0.76] }] };
};

// The school in the old head office: three parts, with a box of a floor on the brown roofs edged in copper.
const SEDUM = ['#4d4327'], school = (wall, h, boxes, more) => ({ style: LAMELLA, plain: 1, walls: [wall], roof: 'flat', cap: COPPER, board: 0.7, deck: SEDUM, noPlant: 1,
  tower: boxes.map((ring) => ({ ring, h: h + 3, wall: '#8d9a93', blind: 1, gable: '#8d9a93', cap: COPPER, deck: SEDUM[0], noPlant: 1 })), ...more });

const ROW = { style: LAMELLA, fresh: 1, plain: 1, walls: ['#cfd1ce'], gable: '#97503f', across: { to: [0, 1], brick: 1 }, roof: 'gabled', pitch: 0.12, sheet: '#667787', boxes: { at: [] } };
// The tower of 2024 and the lower parts round it.
const TOWER_PART = { style: LAMELLA, fresh: 1, plain: 1, walls: ['#a9a8a2'], brick: 1, roof: 'flat', cap: '#77736b', deck: ['#cbc7ba'], noPlant: 1 };
const hallsPale = { style: LAMELLA, fresh: 1, walls: ['#c3b8a6'], roof: 'flat' };
// The homes of brick on the quay, under low roofs of dark sheet.
const QUAY = { style: LAMELLA, fresh: 1, walls: ['#a0745c'], brick: 1, roof: 'hipped', pitch: 0.25, sheet: ['#4b5359'], balcony: { cols: ['#e2e4e2'], every: 3, min: 26 } };
// The wide stack of balconies on the south side of a point house.
const POINT = { style: LAMELLA, fresh: 1, plain: 1, walls: ['#dcdcd8'] }, POINT_RAILS = { cols: ['#e6e2da'], every: 1, wide: 1, from: 0, at: [0.4, 0.6], min: 13, to: [0, -1] };
/** The narrow wing on the west side of each, which the map leaves out: a storey lower, with a terrace on top. From x0 to x1 and y0 to y1, x1 inside the wall of the house. */
const westWing = (x0, x1, y0, y1, h) => ({ ring: [x0, y0, x1, y0, x1, y1, x0, y1], h, ground: 1, solid: 1, wall: POINT.walls[0], cap: '#dcdcd8', deck: '#a58f78', noPlant: 1 });
const WEST_WINGS = [westWing(-2718.2, -2715.4, -450.4, -444.6, 17.4), westWing(-2727.3, -2724.6, -489.5, -483.7, 17.4), westWing(-2758.1, -2755.4, -489.9, -484, 17.2), westWing(-2750, -2747.3, -450.3, -444.5, 17.1)];
const CURVED = { style: LAMELLA, fresh: 1, walls: ['#d9dad6'], roof: 'flat', cap: '#d9dad6', deck: PALE, glazed: 1, balcony: WHITE_RAIL, gable: '#8f6d60' };
const PARK_POINT = { style: LAMELLA, fresh: 1, walls: ['#dfdfdb'], foot: [3, '#a0745c', 1], roof: 'flat', cap: '#d9dad6', deck: ['#d2d4d2'], balcony: { cols: ['#c9ccca'], every: 4, min: 13 } }; // its top floor and its panels: eriksberg-solar.js
const TOWER_WHITE = { style: LAMELLA, fresh: 1, walls: ['#d9dad6'] }, PARK_LONG = { style: LAMELLA, fresh: 1, walls: ['#dedcd5'], roof: 'flat', cap: '#dedcd5' };
export const LOOKS = {
  millLong: mill([-3057.1, -495.8], 32, { top: 30.8, more: [
    copper(34.2, 40.7, 8.4, 14.9, 35.1), copper(35.4, 39.8, 9.2, 14.2, 38.9), // the copper tower, flush with the wall to the yard
    { ring: patch([-3057.1, -495.8], MILL_WAY, 39.4, 41.2, -0.9, 0.9), h: 31.8, ground: 1, wall: MILL_BRICK, gable: MILL_BRICK, blind: 1, brick: 1, cap: '#5b5350', noPlant: 1 }, // a closed shaft
  ] }),
  millShort: mill([-3041.8, -525.7], 29, { top: 28.1 }),
  ridgeWest: ridgeFrame([-2992.7, -515.8], 43.2, 11.2, 20.4), ridgeMiddle: ridgeFrame([-2984.9, -495.4], 42.8, 11.6, 18.8), ridgeEast: ridgeFrame([-2977.5, -475], 43, 13, 20.1),
  // The tower: a white slab, and before it a lower block with a garden on its roof and the fronts of its balconies in three colours.
  towerSlab: { style: LAMELLA, fresh: 1, plain: 1, walls: ['#e3e3df'], roof: 'flat', cap: '#dcddd9', deck: ['#6f787d'], balcony: { cols: ['#3d4245'], every: 2, min: 20, to: [0.36, 0.93] } },
  towerGarden: { style: LAMELLA, fresh: 1, plain: 1, walls: ['#aebbb3'], roof: 'flat', cap: '#bcc7c1', deck: ['#a89c8a'], noPlant: 1,
    works: [{ at: south(patch([-2925.8, -527], [0.931, -0.366], 0.5, 11.9, 2.9, 7.4)), skin: 'tarred', walls: 2.8 }, ...[[1.5, 7], [9, 14], [16, 21]].map(([a, b]) => ({ at: south(patch([-2925.8, -527], [0.931, -0.366], a, b, 0.7, 1.9)), skin: 'moss', walls: 1.1 }))],
    art: [{ kind: 'front', to: RIVER, min: 18, only: 1, stacks: [[0.3, 0.48], [0.52, 0.7]], out: 1.1, rail: ['#93505a', '#9aa062', '#a87c8c'] }] },
  yardSchoolCurve: school('#cdbfae', 10.9, [[-2899.4, -473.4, -2895.4, -485.9, -2888.1, -482.1, -2894.9, -468.3]], { art: [{ kind: 'grid', wall: '#cdbfae', every: 2.3, w: 1.15, h: 1.15, frame: '#8d8f8c' }] }),
  yardSchoolLink: { style: MODERN, walls: ['#767d82'], seed: 160, roof: 'flat', cap: '#6a7276', deck: ['#676f76'], noPlant: 1 },
  yardSchoolArm: school('#8a5048', 14.2, [[-2862.4, -440.3, -2863.3, -455.1, -2855.3, -455.7, -2854.1, -440.9], [-2864.1, -476.2, -2865.1, -490.7, -2857.3, -491.4, -2855.9, -476.7]], { brick: 1 }),
  pierShed: shed('#7f909e'), pierShedPale: shed('#ccd1d5'),
  shipOffice: { style: MODERN, walls: ['#8a5048'], brick: 1, seed: 140, roof: 'flat', cap: '#8f8f88', deck: ['#5b625c'], noPlant: 1, works: SHIP_ROOF },
  headOffice: { style: LAMELLA, plain: 1, walls: ['#7d6250'], brick: 1, roof: 'flat', cap: COPPER, board: 0.7, deck: ['#5d6060'] }, // the shipyard's head office
  // White on a foot of red brick, the top floor stands back and is clad in grey sheet.
  ridgeHouse: { style: LAMELLA, fresh: 1, walls: ['#dddcd6'], foot: [3, '#8a675a', 1], set: [3, 1.6, '#626f80'], roof: 'flat', cap: '#c9cac6', deck: ['#77828e'], balcony: { cols: ['#3c4044'], every: 3, min: 9 } },
  glazedCurve: CURVED, solarCurve: { ...CURVED, ...CURVE },
  redLong: { style: LAMELLA, fresh: 1, walls: ['#735850'], brick: 1, roof: 'flat', cap: '#8f9596', deck: PALE, balcony: WHITE_RAIL, set: [2.9, 1.8, '#9aa8ae'], works: CURVE_ROOF },
  quayBrick: { style: LAMELLA, fresh: 1, walls: ['#9a7363'], brick: 1, roof: 'hipped', sheet: ['#8c5b52'], balcony: { cols: ['#d9d9d3'], every: 4, min: 14 } },
  // East of the villa: orange-red brick, white balconies.
  quayRust: QUAY,
  // Two ends towards the quay have a bay of glass on either side with a terrace on top, and `at` keeps the balconies clear of them; the other two have a wide stack of white balconies.
  ...Object.fromEntries(Object.entries(QUAY_ROOFS).map(([name, works]) => [name, { ...QUAY, roof: 'gabled', sheet: '#4b5359', hipAt: [-2960, -900], works, balcony: { ...QUAY.balcony, every: 1, at: [0.3, 0.5, 0.7] } }])),
  quayRustEnd: { ...QUAY, balcony: [QUAY.balcony, { cols: ['#e2e4e2'], every: 1, wide: 1, from: 0, min: 14, to: [0.39, -0.92] }] },
  quayBay: { style: MODERN, seed: 160, walls: ['#4a5b68'], roof: 'flat', cap: '#c9cdcb', deck: ['#a9a59b'], noPlant: 1 },
  quayUmber: { style: MODERN, walls: ['#7d6050'], brick: 1, seed: 160, roof: 'flat', cap: '#5d6163', deck: ['#5f6567'], noPlant: 1, works: UMBER_ROOF },
  shaftOffice: { style: MODERN, walls: ['#99705a'], brick: 1, seed: 140, roof: 'hipped', pitch: 0.12, sheet: ['#4d555a'], works: SHAFT_ROOF,
    tower: { ring: [-3060.4, -635.1, -3053.4, -633.3, -3055.4, -625.5, -3062.4, -627.3], h: 23, wall: '#99705a', brick: 1, cap: '#4d555a', noPlant: 1, tent: { rise: 1.4, sheet: '#4d555a', over: 0.45 } } },
  // White houses in the green: four under low dark pyramids, their wings a storey lower with a terrace on top; five under white flat roofs on a foot of brick.
  ...Object.fromEntries(POINT_ROOF.map((works, i) => [`pointGrey${i}`, { ...POINT, roof: 'hipped', pitch: 0.2, sheet: ['#565d63'], works, tower: WEST_WINGS[i], balcony: POINT_RAILS }])),
  pointWing: { ...POINT, roof: 'flat', cap: '#dcdcd8', deck: ['#a58f78'], noPlant: 1 },
  // White with two arms: balconies along the street to the west, terraces and a garden in the corner between the arms.
  armsHouse: { ...POINT, roof: 'flat', cap: '#e2e2de', deck: ['#62686c'], noPlant: 1, works: ARMS_ROOF, overlook: 1, balcony: { cols: ['#e4e4e0'], every: 1, wide: 1, min: 30, to: [-0.94, 0.35] } },
  armsTerrace: { ...POINT, roof: 'flat', cap: '#e2e2de', deck: ['#b3a08a'], noPlant: 1, works: ARMS_TERRACE, balcony: { cols: ['#e4e4e0'], every: 1, wide: 1, from: 0, min: 9, to: [0.37, -0.93] } },
  armsLow: { ...POINT, roof: 'flat', cap: '#d9d9d4', deck: ['#8f938c'], noPlant: 1 },
  ...Object.fromEntries(Object.entries(POINTS).map(([name, own]) => [name, { ...PARK_POINT, ...own }])),
  // A tower whose two top floors stand back from the terraces on both long sides, under a low hipped roof of blue-grey sheet.
  hallsTower: { ...TOWER_WHITE, roof: 'hipped', pitch: 0.1, sheet: ['#8fa3ae'], lights: 0 },
  hallsTowerSide: { ...TOWER_WHITE, roof: 'flat', cap: '#dcddd9', deck: ['#a9a196'], glazed: 1, balcony: { cols: ['#dfe4e2'], every: 4, min: 13 } },
  greyTower: { style: LAMELLA, fresh: 1, walls: ['#a9a8a2'], brick: 1, roof: 'flat', cap: '#77736b', deck: ['#cbc7ba'], balcony: { cols: ['#6f6a62'], every: 3, min: 12 }, set: [11.7, 3, '#8fa3ab'], works: TOWER_TOP },
  greyStep: TOWER_PART, greyLow: { ...TOWER_PART, works: TOWER_LOW }, // the parts beside it with terraces on top
  // Behind the shipyard's halls: the tower of 85 m in red-brown brick with its top floors in bluish glass, and red brick with white balconies.
  crownTower: { style: LAMELLA, plain: 1, walls: ['#6e5850'], brick: 1, roof: 'flat', cap: '#8a7a72', deck: PALE, set: [9.6, 1.6, '#8ea3b0'] },
  hallsRed: { style: LAMELLA, fresh: 1, walls: ['#7b5a50', '#6a4c46'], brick: 1, roof: 'flat', cap: '#6d625c', deck: PALE, balcony: { cols: ['#e2e4e2'], every: 1, min: 14 } },
  // West of them: a bar of 37 m under a dark roof with white sheet on its southern part, its top floor set back; a house of 14 m, and a garden on a low roof. Pale walls, as one end of the bar shows.
  hallsHigh: { ...hallsPale, cap: '#a9b1b6', deck: ['#4c5a66'], set: [3, 1.8, '#a9b5bd'], works: HALLS_ROOF, balcony: { cols: ['#d5d8d6'], every: 3, min: 20, to: [-0.34, -0.94] } },
  hallsLow: { ...hallsPale, plain: 1, cap: '#c9cfd2', deck: ['#c3cacd'], noPlant: 1 },
  hallsTerrace: { ...hallsPale, plain: 1, cap: '#b9b4a8', deck: ['#a08f77'], planted: 1, noPlant: 1 },
  // A brick house of the old yard: a steep dark roof; what stands on it: eriksberg-quay-tops.js.
  boxedOffice: { style: LAMELLA, plain: 1, walls: ['#87604f'], brick: 1, roof: 'gabled', pitch: 0.75, sheet: '#4c5355' },
  // By Sannegården's park: a white tower under one slope of grey sheet that falls south, a long white house with balconies from end to end to the south, and four rows of homes with red gables under grey sheet.
  greenTower: { style: LAMELLA, fresh: 1, walls: ['#e2e0d9'], roof: 'lean_to', pitch: 0.13, sheet: ['#6d7678'], falls: [-2600, -900], balcony: { cols: ['#e8e6de'], every: 1, wide: 1, from: 0, min: 20, to: [0.25, -0.97] } },
  greenLong: { ...PARK_LONG, deck: ['#565c57'], works: LONG_ROOF, overlook: 1 },
  greenLongTerrace: { ...PARK_LONG, deck: ['#b3ada0'], works: LONG_TERRACE, balcony: { cols: ['#e4e2da'], every: 1, wide: 1, from: 0, min: 20, to: [0.25, -0.97] } },
  greenRow: ROW, greenRowNorth: { ...ROW, works: rowRoof(-2755.2, 146.3, 207) }, greenRowMiddle: { ...ROW, works: rowRoof(-2756, 212.6, 271) }, greenRowSouth: { ...ROW, works: rowRoof(-2756, 277.1, 335.8) },
};

// A point inside each house (metres east and north), its look, its height in metres where none is measured or the measurement is wrong (the rows by the park have 5.8 and throw longer shadows).
const HOUSES = [
  [-2845, -690, 'pierShed', 8.45, 2], [-2828, -728, 'pierShedPale', 8.15, 2],
  [-2850, -416, 'shipOffice'], [-2893, -480, 'yardSchoolCurve'], [-2874, -490, 'yardSchoolLink'], [-2858, -470, 'yardSchoolArm'], [-2931, -442, 'headOffice'], [-2914, -433, 'headOffice'],
  [-3004, -386, 'ridgeHouse'], [-3019, -405, 'ridgeHouse'], [-2988, -350, 'ridgeHouse'], [-3040, -430, 'ridgeHouse'],
  [-2970, -518, 'ridgeWest'], [-2945, -505, 'ridgeMiddle'], [-2940, -481, 'ridgeEast'], [-2911, -515, 'towerSlab'], [-2914, -529, 'towerGarden'],
  [-2778, -396, 'solarCurve'], [-2818, -331, 'glazedCurve'],
  [-2771, -450, 'redLong'],
  [-2962, -415, 'greyTower'], [-2973.5, -415, 'greyStep'], [-2952, -415, 'greyStep'], [-2946, -415, 'greyLow'],
  [-2930, -580, 'quayRustEnd'], [-2965, -627, 'quayMiddle'], [-2937, -617, 'quayRustEnd'], [-3006, -602, 'quayRust'], [-3000, -645, 'quayWest'],
  ...[[-2951.2, -640.4], [-2964.5, -645.9], [-2986, -657.6], [-2997.7, -664.1]].map(([x, y]) => [x, y, 'quayBay']), [-2688, -551, 'quayBrick'],
  [-3076, -597, 'quayUmber'], [-3045, -649, 'shaftOffice'],
  [-2709, -452, 'pointGrey0'], [-2718, -490, 'pointGrey1'], [-2748, -491, 'pointGrey2'], [-2740, -451, 'pointGrey3'],
  ...[[-2700, -447], [-2708, -487], [-2739, -487], [-2731, -447]].map(([x, y]) => [x, y, 'pointWing']),
  [-2985, -535, 'armsHouse'], [-2984, -550, 'armsTerrace'], [-2987, -558, 'armsLow'],
  [-2739, -416, 'pointSouthWest'], [-2700, -416, 'pointSouth'], [-2671, -387, 'pointEast'], [-2706, -370, 'pointNorth'], [-2743, -369, 'pointNorthWest'],
  [-3020, -511, 'hallsTower'], [-3014.6, -513.6, 'hallsTowerSide'], [-3027.8, -509.4, 'hallsTowerSide'], [-3032, -480, 'hallsRed'], [-3012, -458, 'hallsRed'], [-3001, -470, 'hallsTerrace'],
  [-2789, -142, 'greenTower'], [-2711, -109, 'greenLong'], [-2711, -116, 'greenLongTerrace'], [-2750, -177, 'greenRowNorth', 8], [-2751, -242, 'greenRowMiddle', 8], [-2751, -307, 'greenRowSouth', 8], [-2779, -313, 'greenRow'],
  [-3129, -512, 'crownTower'], [-3098, -537, 'boxedOffice'], [-3088, -443, 'hallsHigh'], [-3110, -472, 'hallsLow'], [-3115, -486, 'hallsTerrace'], [-3060, -523, 'millLong'], [-3041, -545, 'millShort'],
];

/** The ground floor of the white tower's three parts, one for all on their slope: with it their eaves are at 52.7 and 48.1 m over the sea, as in the city's base map. */
export const FLOORS = [[-3020.3, 511.5, 8.2], [-3014.6, 513.6, 8.2], [-3026, 509.3, 8.2]];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => {
  const n = settlePostwar(buildings, HOUSES);
  keepDecks(buildings, LOOKS, /^(mill(Long|Short)|ridge(West|Middle|East)|shipOffice|yardSchool(Arm|Curve)|greenLong(Terrace)?|hallsTowerSide|pointWing|quayBay|arms(House|Terrace|Low)|grey(Tower|Step|Low)|hallsHigh|point(North|South|East)(West)?)$/); // the photo of 2025 shows them better than the colours in `roofs`
  for (const b of buildings) if (b.look === 'greenRow') b.tops = ROW_TOPS;
    else if (b.look === 'greenTower') b.tops = PARK_TOWER_TOPS;
    else if (/^hallsTower/.test(b.look)) Object.assign(b, { floor: houseAt(FLOORS, b.r[0])[2], exact: 1 });
    else if (b.look === 'quayRust' || b.look === 'boxedOffice') b.tops = houseAt(QUAY_TOPS, b.r[0])?.[2];
  return n;
};
