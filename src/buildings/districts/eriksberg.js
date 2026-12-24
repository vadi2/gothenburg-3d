// Eriksberg east of the crane, homes and offices round the old shipyard: docs/reference/eriksberg.md, read off one hazy photo from the air
// and one of the harbour west of it.
// Which house is which goes by their order in that picture. The blocks not named here get their looks in sannegard.js.
import { LAMELLA, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const WHITE_RAIL = { cols: ['#e2e4e2'], every: 2, min: 12 }, PALE = ['#9fa098', '#a8a9a2'], COPPER = '#8ea896';

export const LOOKS = {
  shipOffice: { style: MODERN, walls: ['#6f544c'], brick: 1, seed: 140, roof: 'flat', cap: '#8f8f88', deck: PALE },
  headOffice: { style: LAMELLA, plain: 1, walls: ['#7d6250'], brick: 1, roof: 'flat', cap: COPPER, board: 0.7, deck: ['#5d6060'] }, // the shipyard's head office
  // White on a foot of red brick, the top floor stands back and is clad in grey sheet.
  ridgeHouse: { style: LAMELLA, fresh: 1, walls: ['#dddcd6'], foot: [3, '#8a675a', 1], set: [3, 1.6, '#626f80'], roof: 'flat', cap: '#c9cac6', deck: ['#77828e'], balcony: { cols: ['#3c4044'], every: 3, min: 9 } },
  glazedCurve: { style: LAMELLA, fresh: 1, walls: ['#d9dad6'], roof: 'flat', cap: '#d9dad6', deck: PALE, glazed: 1, balcony: WHITE_RAIL, gable: '#8f6d60' },
  redLong: { style: LAMELLA, fresh: 1, walls: ['#735850'], brick: 1, roof: 'flat', cap: '#8f9596', deck: PALE, balcony: WHITE_RAIL, set: [2.9, 1.8, '#9aa8ae'] },
  quayBrick: { style: LAMELLA, fresh: 1, walls: ['#9a7363'], brick: 1, roof: 'hipped', sheet: ['#a65f48', '#9c5a47'], balcony: { cols: ['#d9d9d3'], every: 4, min: 14 } },
  quayCreamRoof: { style: LAMELLA, fresh: 1, walls: ['#ddd3b8'], roof: 'hipped', sheet: ['#a65f48', '#9c5a47'], balcony: { cols: ['#d9d9d3'], every: 4, min: 14 } },
  greyTower: { style: LAMELLA, fresh: 1, walls: ['#a9a8a2'], brick: 1, roof: 'flat', cap: '#77736b', deck: PALE, balcony: { cols: ['#6f6a62'], every: 3, min: 12 }, set: [3.6, 3.5, '#8fa3ab'] },
  // Behind the shipyard's halls: the tower of 85 m in red-brown brick with its top floors in bluish glass, and red brick with white balconies.
  crownTower: { style: MODERN, walls: ['#6e5850'], brick: 1, seed: 140, roof: 'flat', cap: '#8a7a72', deck: PALE, set: [9.6, 1.6, '#8ea3b0'] },
  hallsRed: { style: LAMELLA, fresh: 1, walls: ['#7b5a50', '#6a4c46'], brick: 1, roof: 'flat', cap: '#6d625c', deck: PALE, balcony: { cols: ['#e2e4e2'], every: 1, min: 14 } },
  hallsOffice: { style: MODERN, walls: ['#6a4c46'], brick: 1, seed: 160, roof: 'flat', cap: '#6d625c', deck: PALE },
};

// A point inside each house (metres east and north), its look, its height in metres where the map has none.
const HOUSES = [
  [-2850, -416, 'shipOffice'], [-2882, -494, 'headOffice'], [-2930, -443, 'headOffice', 14],
  [-3004, -386, 'ridgeHouse', 17.4], [-3019, -405, 'ridgeHouse', 17.4], [-2988, -350, 'ridgeHouse', 17.4], [-3040, -430, 'ridgeHouse', 17.4],
  [-2940, -481, 'ridgeHouse', 17.4], [-2945, -505, 'ridgeHouse', 17.4],
  [-2778, -396, 'glazedCurve'], [-2818, -331, 'glazedCurve'],
  [-2771, -450, 'redLong'],
  [-2735, -522, 'quayBrick'], [-2791, -515, 'quayCreamRoof'], [-2850, -553, 'quayBrick'], [-2930, -580, 'quayCreamRoof', 17],
  [-2960, -411, 'greyTower'],
  [-3129, -512, 'crownTower'], [-3098, -537, 'hallsOffice', 17], [-3095, -453, 'hallsRed', 17], [-3060, -523, 'hallsRed', 17], [-3041, -545, 'hallsRed', 14],
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settlePostwar(buildings, HOUSES);
