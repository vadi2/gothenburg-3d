// Roofs in western Majorna (T39), read off the city's aerial photo of 2025 with the city's roof outlines (CC0): the tram depot's four ridges with their lanterns and vents, and the
// raised middle of the care home on Gråberget. How high the ridges stand over the eaves is a guess from their shadows.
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

export const LOOKS = {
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

const HOUSES = [[-3204.1, 2176.7, 'tramDepotEast'], [-3257.2, 2129.5, 'tramDepotWest'], [-2639.8, 1943.1, 'grabergetHome']];

export function settle(buildings) { settleHouses(buildings, HOUSES, LOOKS); keepDecks(buildings, LOOKS); }
