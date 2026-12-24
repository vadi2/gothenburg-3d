// The fish harbour and Majnabbe, from the survey "Hamn- och industrimiljöer i Göteborg, Södra Älvstranden" (2021, nos. 16, 17, 18 and 25,
// photos and drawings). The cannery of 1929: yellow brick, four floors and a lower one under a hipped roof of green sheet. Beside it Sweden's
// first cold store: smooth pale green boxes, since 2002 with three dark floors on top. Kajskjul 46: a joinery of 1912, yellow brick since 1952.
// Fiskets hus: pale grey plaster under red tiles. Fish hall C of 1925: white boards.
// Not known: the walls of Fiskhamnsgatan 10 (1961) and of the sheds round Fiskets hus. They have their true shape, and plain pale plaster.
import { INDUSTRY, LAMELLA, MODERN } from '../styles.js';
import { settleHouses } from './settle.js';

const YELLOW = ['#96825c'], GREEN = '#a9bfae', COLD = { roof: 'flat', cap: '#50565a', felt: '#66696a' };
export const LOOKS = {
  cannery: { style: LAMELLA, plain: 1, hall: 5, walls: YELLOW, brick: 1, roof: 'hipped', pitch: 0.55, sheet: '#a3b5a3', cap: '#a3b5a3' },
  canneryYard: { style: LAMELLA, plain: 1, walls: YELLOW, brick: 1, roof: 'flat', cap: '#a3b5a3', felt: '#66696a' },
  coldStore: { ...COLD, style: MODERN, seed: 60, walls: ['#3d4247'], foot: [11.5, GREEN] },
  coldStairs: { ...COLD, style: LAMELLA, plain: 1, walls: [GREEN] },
  portOffice: { style: LAMELLA, plain: 1, hall: 3, walls: YELLOW, brick: 1, roof: 'flat', cap: '#3f3f3d', felt: '#5c5c5a' },
  portDock: { style: LAMELLA, plain: 1, hall: 1, walls: YELLOW, brick: 1, roof: 'flat', cap: '#3f3f3d', felt: '#5c5c5a' },
  fisketsHus: { style: LAMELLA, plain: 1, hall: 3, walls: ['#d3d5d2'], roof: 'gabled', felt: '#c96f45', tiles: 1, cap: '#5f8a74' },
  harbourPlain: { style: LAMELLA, plain: 1, walls: ['#c9c8c1'], roof: 'flat', cap: '#6b6d6c', felt: '#6a6b6a' },
  // A car park on the slope under the motorway, 2.5 m over the street behind a wall (height model, aerial photo of 2025): not a house.
  slopeParking: { style: LAMELLA, plain: 1, walls: ['#8b8a85'], gable: '#8b8a85', blind: 1, roof: 'flat', cap: '#8b8a85', felt: '#6d6d6c' },
  fishHall: { style: INDUSTRY, walls: ['#e4e4df'], roof: 'gabled', pitch: 0.2, sheet: '#c9cac6', cap: '#e4e4df' },
};

// Middle of each house on the map (x east, z south, metres).
const HOUSES = [
  [-2712, 1102, 'cannery'], [-2678, 1120, 'canneryYard'], [-2683, 1098, 'canneryYard'],
  [-2651, 1087, 'coldStore'], [-2644, 1122, 'coldStairs'], [-2620, 1092, 'coldStairs'],
  [-2885, 1267, 'portOffice'], [-2870, 1250, 'portDock'], [-2929, 1272, 'portDock'],
  [-2758, 1032, 'fisketsHus'], [-2659, 1012, 'fishHall'], [-2754, 1220, 'slopeParking', 25, 1],
  ...[[-2748, 1144], [-2784, 1172], [-2773, 1139], [-2745, 1172], [-2779, 1166], [-2733, 1030], [-2765, 1023]].map((p) => [...p, 'harbourPlain']),
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
