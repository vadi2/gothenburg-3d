// The park hotel on Avenyn, 1950: docs/reference/landmarks-compared.md. A low part of yellow-brown brick along the street, a white slab across its back.
import { LAMELLA } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const DECK = ['#77797a'], COPPER = '#a9b99c', BRICK = '#b3a083', CLOTH = '#4f6c64', WHITE = '#e6e3df', STREET = [-0.79, -0.61], ROAD = [-0.61, 0.79], PARK = [0.61, -0.79], LOW = 0.7; // pieces of ../roof-works.js begin that far under the top of the walls
/** A roof's frame: `u` metres from the corner x, z towards dx, dz (length 1), `v` to the left of that. */
const on = (x, z, dx, dz) => (skin, walls, [u0, u1], [v0, v1], more) => ({ at: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].flatMap(([u, v]) => [x + u * dx + v * dz, z + u * dz - v * dx]), skin, walls: LOW + walls, ...more });
const slab = on(744.3, 894.4, -0.792, 0.611), front = on(663.1, 951.9, 0.61, 0.792), LIGHTS = [23.3, 29.4, 37.9, 43.5, 48.8, 54.2, 61.1, 69.7], COLUMNS = Array.from({ length: 22 }, (_, i) => 2.6 + 3.32 * i + (i > 10 ? 4 : 0) + (i > 18 ? 4 : 0)); // of windows towards Engelbrektsgatan, from the end by the park

export const LOOKS = {
  // A restaurant front under two rows of windows in pale brick, round green awnings over them.
  parkHotel: { style: LAMELLA, plain: 1, fresh: 1, walls: [BRICK], brick: 1, foot: [4.6, '#4a4844'], roof: 'flat', cap: COPPER, board: 0.14, deck: DECK,
    art: [{ kind: 'parkBrick', wall: BRICK, cloth: CLOTH, every: 3.3, low: 4.6, min: 0.3, street: STREET }, { kind: 'parkAwning', to: STREET, min: 40, a: 20, b: 62, door: [10.5, 7], hex: '#232527' }],
    // the roof behind: eight square skylights along Avenyn, yellowish roof lights, a mint green box, a raised part at the southern end
    works: [...LIGHTS.flatMap((u) => [front('link', 0.35, [u - 1.2, u + 1.2], [3.8, 6.2]), front('deepGlass', 0.42, [u - 0.85, u + 0.85], [4.15, 5.85])]), front('cream', 0.5, [20.6, 39.6], [8.6, 10.8], { rise: 0.5 }), front('cream', 0.5, [29.1, 35.5], [13, 15.2], { rise: 0.5 }),
      front('dull', 0.8, [55.5, 66.5], [10, 21]), front('copperPale', 1.6, [44.5, 49.5], [8.6, 13.4])] },
  parkHotelYard: { style: LAMELLA, plain: 1, fresh: 1, walls: [BRICK], brick: 1, roof: 'flat', cap: '#d8d5cc', deck: DECK },
  // White to the edge of the roof, which is thin green copper. The long wall by the road stands in shallow steps like a saw: left out.
  parkSlab: { style: LAMELLA, fresh: 1, walls: [WHITE], blind: 1, gable: WHITE, roof: 'flat', cap: COPPER, board: 0.16, deck: ['#8b9186'], plain: 1, shut: 1, art: [
    { kind: 'parkWall', to: ROAD, min: 40, wall: WHITE, cols: COLUMNS, from: 0, w: 1.05, h: 1.35, strips: [[38.4, 2.9], [69.2, 2.9]] },
    { kind: 'parkWall', to: PARK, min: 40, wall: WHITE, every: 3.6, ends: 1.2, w: 1.2, h: 1.3, top: { n: 24, pier: 0.7, open: [2, 3, 8, 9, 14, 15, 20, 21] } },
    { kind: 'parkWall', to: STREET, min: 10, wall: WHITE, cols: [9.9], from: 4, w: 4.2, h: 1.9, panes: 5, rail: 1, top: { n: 5, pier: 0.45 } },
    { kind: 'parkWall', to: [0.79, 0.61], min: 10, wall: WHITE, cols: [], w: 1, h: 1, strips: [[8.2, 1.3]] },
  ], works: [
    slab('dull', -0.4, [1, 81.6], [1, 15.2], { rise: 0.6, hip: 0.1 }), // the roof itself, all but flat
    slab('link', 2.5, [39.2, 71.6], [5.4, 13.4], { rise: 0.25 }), slab('link', 2.6, [19, 25], [6.3, 13.8], { rise: 0.2 }),
    ...[39.2, 45.6, 52, 58.4, 64.8, 71.4].flatMap((u) => [[1.2, 5.4], [13.4, 15.1]].map((v) => slab('white', 0.75, [u, u + 0.2], v))), // low walls between the terraces
    slab('white', 1.5, [73.1, 76.7], [6.8, 11.4]), slab('dark', 1.55, [73.5, 76.3], [7.2, 11]), // fans
    slab('verdigris', 2.7, [77.4, 81.4], [1.3, 15]), slab('dark', 2.72, [77.6, 81.2], [1.5, 14.8]),
    ...[[8, 5], [13, 8.2], [14.4, 10], [31, 7], [33.4, 9.6]].map(([u, v]) => slab('steel', 0.8, [u - 0.35, u + 0.35], [v - 0.35, v + 0.35])), // vents
  ] },
};

// A point inside each house (metres east and north), its look, its height in metres: their roofs lie 22.5 and 43.9 m above the sea on the city's map.
const HOUSES = [
  [690, -975, 'parkHotel', 11.65, 2], [715, -964, 'parkHotelYard', 10.5],
  [717, -926, 'parkSlab', 34.3, 2],
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settlePostwar(buildings, HOUSES);
