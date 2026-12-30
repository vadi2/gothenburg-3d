// Roofs in western Majorna (T39), read off the city's aerial photo of 2025 with the city's roof outlines (CC0): the tram depot's four ridges with their lanterns and vents, and the
// raised middle of the care home on Gråberget, Oscar Fredrik's parish hall under its sedum, and the terrace behind the red house at Karl Johansgatan. How high the ridges stand over the eaves is a guess from their shadows.
import { LAMELLA, MODERN } from '../styles.js';
import { keepDecks, settleHouses } from './settle.js';

// The depot's own grid: metres along its north-eastern wall from the joint of its two halls, and metres in from that wall.
const [OX, OZ] = [-3196.3, 2123.8], [AX, AZ] = [0.7455, 0.6665], [IX, IZ] = [-0.66, 0.751];
const spot = (s, t) => [OX + AX * s + IX * t, OZ + AZ * s + IZ * t];
const piece = (s0, s1, t0, t1, more) => ({ at: [spot(s0, t0), spot(s1, t0), spot(s1, t1), spot(s0, t1)].flat(), ...more });

const RIDGES = [6.1, 26.3, 53.7, 74.2], VALLEYS = [0.4, 17.5, 41.8, 63], RISE = 2.3;
/** One hall from s0 to s1, `deep` m wide, its vents from v0 on, `n` of them 10.8 m apart. `skins`: of the four roofs, the side to the north-east first. */
const hall = (s0, s1, deep, v0, n, skins) => RIDGES.flatMap((t, i) => {
  const from = VALLEYS[i], to = VALLEYS[i + 1] ?? deep - 0.4, vents = Array.from({ length: n }, (_, k) => v0 + 10.8 * k), a = Math.max(v0 - 4.4, s0 + 0.6), b = vents.at(-1) + 4.4;
  return [
    piece(s0 + 0.4, s1 - 0.4, from, to, { skin: skins[i], walls: 0.1, rise: RISE, ridge: (t - from) / (to - from) }),
    piece(a, b, t - 1.3, t + 1.5, { skin: 'zinc', walls: RISE + 0.8 }), piece(a + 0.2, b - 0.2, t - 1.42, t - 1.3, { skin: 'deepGlass', walls: RISE + 0.6 }),
    ...vents.map((v) => piece(v - 0.8, v + 0.8, t - 0.6, t + 0.6, { skin: 'sheet', walls: RISE + 1.7 })),
  ];
}).concat(piece(s0 + 0.4, s1 - 0.4, 41.5, 42, { skin: 'slate', walls: 1.2 }));

const depot = { style: MODERN, walls: ['#8f7a6a'], brick: 1, plain: 1, hall: 1, roof: 'flat', cap: '#5b656d', deck: ['#545d67'], noPlant: 1 };

/** A square roof light or planter with its middle at x, z, `half` as wide. */
const square = (x, z, half, skin, walls) => ({ at: [x - half, z - half, x + half, z - half, x + half, z + half, x - half, z + half], skin, walls });
const LOW_WALL = { style: LAMELLA, plain: 1, stack: 0, lights: 0, roof: 'flat', noPlant: 1 };

export const LOOKS = {
  oscarFredrikHall: { ...LOW_WALL, walls: ['#8d7a69'], cap: '#6a5c50', deck: ['#6f6440'], works: [
    { at: [-1198.6, 1125.4, -1190, 1125.4, -1193.6, 1134.6, -1202.2, 1134.2], skin: 'slate', walls: 0.15 }, square(-1200, 1143.7, 1.8, 'pale', 0.7),
    ...[[-1201, 1136], [-1197.6, 1137.2], [-1199.9, 1151.6], [-1200.6, 1154.6], [-1204.9, 1156], [-1201, 1157.3], [-1207.2, 1159.1], [-1204.4, 1159.7], [-1208, 1162.8], [-1209, 1166], [-1210.7, 1173.8]].map(([x, z]) => square(x, z, 0.6, 'pale', 0.4)),
  ] },
  terraceHouse: { ...LOW_WALL, walls: ['#8f8a80'], cap: '#6c6a65', deck: ['#77736b'] },
  raisedTerrace: { ...LOW_WALL, walls: ['#8f8a80'], blind: 1, gable: '#8f8a80', cap: '#8b8478', deck: ['#a89a86'],
    works: [[-2649.8, 1333.5], [-2648.8, 1336.2], [-2651.9, 1338.6], [-2653.8, 1335.2], [-2657, 1341.2], [-2658.4, 1336.4], [-2660.9, 1343.2], [-2653.6, 1341.8]].map(([x, z]) => square(x, z, 0.65, 'hedge', 0.8)) },
  tramDepotEast: { ...depot, works: hall(0, 58.2, 89.3, 3, 5, ['slate', 'slate', 'slate', 'slate']) },
  tramDepotWest: { ...depot, works: hall(-84.3, 0, 88.2, -79, 7, ['slate', 'slate', ['slate', 'link'], 'paleBlue']) },
  grabergetHome: { // 1979: yellow brick, brown sheet, glazed balconies
    style: LAMELLA, walls: ['#b08d55'], brick: 1, glazed: 1, balcony: { cols: ['#7a6a55'], every: 3, min: 9 }, roof: 'flat', cap: '#4a4038', deck: ['#5b6167'], noPlant: 1,
    works: [
      { at: [-2679.4, 1951.9, -2663.8, 1948.2, -2661.9, 1957.7, -2676.9, 1961.3], skin: 'slate', walls: 2.6 }, { at: [-2663.8, 1945.6, -2598.1, 1930.5, -2596.5, 1939, -2661.9, 1954.4], skin: 'slate', walls: 2.8 },
      ...[[-2645, 1949.6], [-2629.4, 1945.8], [-2673.3, 1955.4], [-2669.8, 1954.6]].map(([x, z]) => ({ at: [x - 0.6, z - 1.2, x + 0.6, z - 1.2, x + 0.6, z + 1.2, x - 0.6, z + 1.2], skin: 'pale', walls: 3.6 })),
    ],
  },
};

const HOUSES = [[-3204.1, 2176.7, 'tramDepotEast'], [-3257.2, 2129.5, 'tramDepotWest'], [-2639.8, 1943.1, 'grabergetHome'],
  [-1200.4, 1154.5, 'oscarFredrikHall', 60, 1, undefined, 1], [-2638.1, 1332.7, 'terraceHouse', 60, 1, undefined, 2], [-2655.8, 1339, 'raisedTerrace', 49, 1, undefined, 1]];

const LEVELS = { oscarFredrikHall: 18.8, terraceHouse: 10.2, raisedTerrace: 9.7 }; // m over the game's sea: all three go into a slope, and their roofs lie where the city measured them (the hall's a little higher, or the ground would come through it)
/** For tests/solar-panels.mjs: the houses whose floors are set here. */
export const FLOORS = HOUSES.filter(([, , look]) => look in LEVELS).map(([x, z, look]) => [x, z, LEVELS[look]]);

export function settle(buildings) {
  settleHouses(buildings, HOUSES, LOOKS); keepDecks(buildings, LOOKS);
  for (const b of buildings) if (b.look in LEVELS) { b.e = b.h; b.floor = LEVELS[b.look]; b.exact = 1; } // the heights in the list are measured: see isMeasured()
}
