// Eriksberg east of the crane, homes and offices round the old shipyard: docs/reference/eriksberg.md, read off one hazy photo from the air
// and one of the harbour west of it, the quay and the courts behind it off the city's aerial photos.
// Which house is which goes by their order in that picture. The blocks not named here get their looks in sannegard.js.
import { LAMELLA, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const WHITE_RAIL = { cols: ['#e2e4e2'], every: 2, min: 12 }, PALE = ['#9fa098', '#a8a9a2'], COPPER = '#8ea896';

// The sheds on the pier: white plaster, a dark band of timber under the eaves, few openings. Seen from the south-west; the other two sides are drawn the same.
const gate = [{ board: '#4a3935', u: 0, w: 14, y: [5.2, 7.45] }, { door: '#4a4340', u: 4.6, w: 1.4 }, { win: 2, u: 10.2, w: 1.1, y: [1.5, 2.7] }];
const shed = (sheet) => ({ style: LAMELLA, plain: 1, fresh: 1, seed: 6, walls: ['#dfdfdb'], blind: 1, gable: '#dfdfdb', roof: 'gabled', pitch: 0.31, sheet, eaves: 0.7, boxes: { at: [] },
  terrace: { unit: 14, white: '#e6e5df', fronts: [[-0.93, -0.36], [0.93, 0.36], [0.36, -0.93], [-0.36, 0.93]].map((to) => ({ to, parts: gate })) } });

export const LOOKS = {
  pierShed: shed('#7f909e'), pierShedPale: shed('#ccd1d5'),
  shipOffice: { style: MODERN, walls: ['#6f544c'], brick: 1, seed: 140, roof: 'flat', cap: '#8f8f88', deck: PALE },
  headOffice: { style: LAMELLA, plain: 1, walls: ['#7d6250'], brick: 1, roof: 'flat', cap: COPPER, board: 0.7, deck: ['#5d6060'] }, // the shipyard's head office
  // White on a foot of red brick, the top floor stands back and is clad in grey sheet.
  ridgeHouse: { style: LAMELLA, fresh: 1, walls: ['#dddcd6'], foot: [3, '#8a675a', 1], set: [3, 1.6, '#626f80'], roof: 'flat', cap: '#c9cac6', deck: ['#77828e'], balcony: { cols: ['#3c4044'], every: 3, min: 9 } },
  glazedCurve: { style: LAMELLA, fresh: 1, walls: ['#d9dad6'], roof: 'flat', cap: '#d9dad6', deck: PALE, glazed: 1, balcony: WHITE_RAIL, gable: '#8f6d60' },
  redLong: { style: LAMELLA, fresh: 1, walls: ['#735850'], brick: 1, roof: 'flat', cap: '#8f9596', deck: PALE, balcony: WHITE_RAIL, set: [2.9, 1.8, '#9aa8ae'] },
  quayBrick: { style: LAMELLA, fresh: 1, walls: ['#9a7363'], brick: 1, roof: 'hipped', sheet: ['#a65f48', '#9c5a47'], balcony: { cols: ['#d9d9d3'], every: 4, min: 14 } },
  quayCreamRoof: { style: LAMELLA, fresh: 1, walls: ['#ddd3b8'], roof: 'hipped', sheet: ['#a65f48', '#9c5a47'], balcony: { cols: ['#d9d9d3'], every: 4, min: 14 } },
  // East of the villa: orange-red brick under low roofs of grey sheet, white balconies.
  quayRust: { style: LAMELLA, fresh: 1, walls: ['#a0745c'], brick: 1, roof: 'hipped', pitch: 0.25, sheet: ['#6f777b', '#676f73'], balcony: { cols: ['#e2e4e2'], every: 3, min: 26 } },
  quayUmber: { style: MODERN, walls: ['#7d6050'], brick: 1, seed: 160, roof: 'flat', cap: '#5d6163', deck: ['#5f6567'] },
  shaftOffice: { style: MODERN, walls: ['#99705a'], brick: 1, seed: 140, roof: 'hipped', sheet: ['#7b8486'],
    tower: { ring: [-3060.4, -635.1, -3053.4, -633.3, -3055.4, -625.5, -3062.4, -627.3], h: 23, wall: '#99705a', brick: 1, cap: '#7b8486' } },
  // White houses in the green: four under low grey roofs, five under white flat ones on a foot of brick.
  pointGrey: { style: LAMELLA, fresh: 1, walls: ['#dcdcd8'], roof: 'hipped', pitch: 0.2, sheet: ['#7d8588'], balcony: { cols: ['#c9ccca'], every: 4, min: 13 } },
  pointFoot: { style: LAMELLA, fresh: 1, walls: ['#dfdfdb'], foot: [3, '#a0745c', 1], set: [3, 2, '#dfdfdb'], roof: 'flat', cap: '#d9dad6', deck: ['#d2d4d2'], balcony: { cols: ['#c9ccca'], every: 4, min: 13 } },
  // Brick towards the streets, white round the yard.
  quayBrickYard: { style: LAMELLA, fresh: 1, walls: ['#9a7363'], brick: 1, yard: '#dfdcd4', roof: 'hipped', sheet: ['#a65f48', '#9c5a47'], balcony: { cols: ['#d9d9d3'], every: 4, min: 14 } },
  hallsTower: { style: LAMELLA, fresh: 1, walls: ['#d9dad6'], roof: 'flat', cap: '#9aa0a2', deck: PALE, glazed: 1, balcony: { cols: ['#dfe4e2'], every: 4, min: 13 } },
  greyTower: { style: LAMELLA, fresh: 1, walls: ['#a9a8a2'], brick: 1, roof: 'flat', cap: '#77736b', deck: PALE, balcony: { cols: ['#6f6a62'], every: 3, min: 12 }, set: [3.6, 3.5, '#8fa3ab'] },
  // Behind the shipyard's halls: the tower of 85 m in red-brown brick with its top floors in bluish glass, and red brick with white balconies.
  crownTower: { style: LAMELLA, plain: 1, walls: ['#6e5850'], brick: 1, roof: 'flat', cap: '#8a7a72', deck: PALE, set: [9.6, 1.6, '#8ea3b0'] },
  hallsRed: { style: LAMELLA, fresh: 1, walls: ['#7b5a50', '#6a4c46'], brick: 1, roof: 'flat', cap: '#6d625c', deck: PALE, balcony: { cols: ['#e2e4e2'], every: 1, min: 14 } },
  // A brick house of the old yard: a steep dark roof, three white boxes on its north side.
  boxedOffice: { style: LAMELLA, plain: 1, walls: ['#87604f'], brick: 1, roof: 'gabled', pitch: 0.75, sheet: '#4c5355', boxes: { col: '#dcddd9', sill: 0.7, at: [0.12, 0.32, 0.5], wide: 2, to: [0.26, 0.97] } },
  // By Sannegården's park: a white tower and a long white house with balconies from end to end to the south, and four rows of homes with red gables under grey sheet.
  greenTower: { style: LAMELLA, fresh: 1, walls: ['#e2e0d9'], roof: 'flat', cap: '#e6e4de', balcony: { cols: ['#e8e6de'], every: 1, wide: 1, from: 0, min: 20, to: [0.25, -0.97] } },
  greenLong: { style: LAMELLA, fresh: 1, walls: ['#dedcd5'], roof: 'flat', cap: '#dedcd5', balcony: { cols: ['#e4e2da'], every: 1, wide: 1, from: 0, min: 20, to: [0.25, -0.97] } },
  greenRow: { style: LAMELLA, fresh: 1, plain: 1, walls: ['#cfd1ce'], gable: '#97503f', across: { to: [0, 1], brick: 1 }, roof: 'gabled', pitch: 0.12, sheet: '#98a5ae', boxes: { at: [] } },
};

// A point inside each house (metres east and north), its look, its height in metres where none is measured or the measurement is wrong (Eriksbergsgården's 9 is its low hall; the rows by the park have 5.8 and throw longer shadows).
const HOUSES = [
  [-2845, -690, 'pierShed', 8.45, 2], [-2828, -728, 'pierShedPale', 8.15, 2],
  [-2850, -416, 'shipOffice'], [-2882, -494, 'headOffice'], [-2930, -443, 'headOffice', 14],
  [-3004, -386, 'ridgeHouse'], [-3019, -405, 'ridgeHouse'], [-2988, -350, 'ridgeHouse'], [-3040, -430, 'ridgeHouse'],
  [-2970, -518, 'ridgeHouse'], [-2940, -481, 'ridgeHouse'], [-2945, -505, 'ridgeHouse'],
  [-2778, -396, 'glazedCurve'], [-2818, -331, 'glazedCurve'],
  [-2771, -450, 'redLong'],
  [-2735, -522, 'quayBrickYard'], [-2791, -515, 'quayCreamRoof'], [-2850, -553, 'quayCreamRoof'],
  [-2960, -411, 'greyTower'],
  [-2930, -580, 'quayRust'], [-2965, -627, 'quayRust'], [-2937, -617, 'quayRust'], [-3006, -602, 'quayRust'], [-3000, -645, 'quayRust'], [-2688, -551, 'quayBrick'],
  [-3076, -597, 'quayUmber'], [-3045, -649, 'shaftOffice'],
  [-2707, -452, 'pointGrey'], [-2715, -490, 'pointGrey'], [-2746, -491, 'pointGrey'], [-2738, -451, 'pointGrey'],
  [-2739, -416, 'pointFoot'], [-2700, -416, 'pointFoot'], [-2671, -387, 'pointFoot'], [-2706, -370, 'pointFoot'], [-2743, -369, 'pointFoot'],
  [-3020, -511, 'hallsTower'], [-3032, -480, 'hallsRed'], [-3012, -463, 'hallsRed'],
  [-2789, -142, 'greenTower'], [-2709, -111, 'greenLong'], [-2750, -177, 'greenRow', 8], [-2751, -242, 'greenRow', 8], [-2751, -307, 'greenRow', 8], [-2779, -313, 'greenRow'],
  [-3129, -512, 'crownTower'], [-3098, -537, 'boxedOffice'], [-3095, -453, 'hallsRed'], [-3060, -523, 'hallsRed'], [-3041, -545, 'hallsRed'],
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settlePostwar(buildings, HOUSES);
