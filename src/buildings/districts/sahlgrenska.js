// The hospital in Änggården and the houses along Per Dubbsgatan and on Medicinareberget: red brick under green copper, of 1896 to today.
// Materials are written in the city museum's book on Änggården; roofs, and the colour of the walls that lean into the picture, are read off the
// city's aerial photos of 2021, 2023 and 2025. See docs/reference/sahlgrenska.md.
import { LAMELLA, MODERN } from '../styles.js';
import { keepDecks, settleHouses } from './settle.js';

export const GREEN = '#7aa694';
const RED = '#8f5d4c', GREENS = [GREEN, '#80ab9a', '#739e8c'], WHITE = '#dadcda', DARK = '#565a5c';
const brick = (more, wall = RED) => ({ style: LAMELLA, walls: [wall], brick: 1, plain: 1, sober: 2, ...more });
const flat = (deck, cap = '#c9cbc8', more) => ({ roof: 'flat', deck: [deck].flat(), cap, board: 0.4, ...more });
const ridged = (more) => ({ roof: 'hipped', wings: 1, eaves: 0.35, ...more });

// The ward slab of the central complex, 141 m long and 12 deep: pale brick to the north, red to the south and at the western end, a copper lift house on
// top. `at(u, v)`: metres along it from its western corner, and across it from the north front; x east and y north, as `tower` wants them.
const at = (u, v) => [-394.1 + u * 0.794 - v * 0.608, -2738.9 - u * 0.608 - v * 0.794];
const slab = (u0, u1, v0, v1, h, wall, cap, more) => ({ ring: [at(u0, v0), at(u0, v1), at(u1, v1), at(u1, v0)].flat(), h, wall, brick: 1, cap, deck: cap, ...more });
const PALE = '#b8a98c', GRAVEL = '#6f6d67';
const ON_SLAB = { from: 56, brick: 0, blind: 1, noPlant: 1 }, LIFTS = ['#c3d3c8', '#c9d8cd', ON_SLAB]; // two pale lift houses on it
// Over its whole roof lies a frame of steel beams 3 m up, with machines below: three along the south, two along the north, one across every 4.9 m, posts under every second.
const STEEL = '#73726c', BEAM = 0.72; // block() draws nothing narrower
const beam = (u, long, v, wide) => slab(u, u + long, v, v + wide, 59.2, STEEL, STEEL, { ...ON_SLAB, from: 59.4 });
const machine = (u, v, long, wide, up, col = '#8b9092') => slab(u, u + long, v, v + wide, 56 + up, col, col, ON_SLAB);
const across = Array.from({ length: 29 }, (_, i) => 0.3 + 4.9 * i).map((u) => [u, u > 55 && u < 87]);
const machines = [
  ...[[0.3, 55.7], [87, 53.5]].flatMap(([u, long]) => [0.1, 1.9, 9.1, 10.3].map((v) => beam(u, long, v, BEAM))), beam(56, 31, 9.1, BEAM), beam(0.3, 140.2, 11.3, BEAM - 0.05),
  ...across.map(([u, lift]) => (lift ? beam(u, BEAM, 8.6, 3.35) : beam(u, BEAM, 0.1, 11.85))),
  ...across.filter(([, lift], i) => !lift && i % 2 === 0).flatMap(([u]) => [0.1, 11.2].map((v) => slab(u, u + BEAM, v, v + BEAM, 59.1, STEEL, STEEL, ON_SLAB))),
  ...[[5, 2.8, 4, 3, 1.8], [12, 3, 6, 4.5, 2.2, '#77797a'], [19.5, 2.6, 5, 5.6, 2.4], [27, 3, 4, 2.5, 1.6, '#9da1a2'], [33, 4, 7, 3.6, 2.2], [42.5, 3, 5, 5, 2, '#77797a'], [50, 3.2, 3.5, 3.5, 2.2],
    [89, 3, 6, 4, 2.2], [97, 3.6, 4, 3, 1.6, '#9da1a2'], [104, 2.8, 7, 5.4, 2.3, '#77797a'], [113, 3, 5, 4, 2], [120, 3.4, 7, 4.6, 2.4], [129, 3, 4, 5, 1.8, '#77797a'], [135, 3.4, 3.6, 3, 1.6]].map((m) => machine(...m)),
];
const later = (ring, more) => ({ ring, h: 26.5, wall: RED, brick: 1, cap: WHITE, deck: WHITE, ...more });
const COPPER_FLAT = brick(flat(GREENS, '#70998a'));

// The lanterns of the dental school in its own directions, from the north-western corner of the middle.
const roofAt = (u, v) => [-515.3 + u * 0.951 - v * 0.309, -2473 - u * 0.309 - v * 0.951];
const lanterns = [0, 1, 2].flatMap((j) => [0, 1, 2, 3].map((i) => {
  const u = 2.3 + i * 18.8, v = 3.1 + j * 11;
  return { ring: [roofAt(u, v), roofAt(u, v + 9), roofAt(u + 16.5, v + 9), roofAt(u + 16.5, v)].flat(), h: 25, wall: '#7d8487', cap: '#454b50', deck: '#454b50' };
}));

export const LOOKS = {
  // The central complex: wings of 1957 under copper, the slab on the southern ones, two later blocks under white roofs. Cut in pipeline/blocks/sahlgrenska.py.
  shCentral: {
    ...COPPER_FLAT,
    tower: [
      // where the slab passes the wing it stands on, its walls go down to the lower roof there (`from`)
      slab(0, 1, 0, 6, 56, RED, GRAVEL, { from: 22 }), slab(1, 141, 0, 6, 56, PALE, GRAVEL, { from: 9.9 }), slab(0, 141, 6, 12, 56, RED, GRAVEL, { from: 4.7 }), slab(57, 70, 1, 8.5, 59.6, ...LIFTS), slab(70.8, 86, 0, 8.5, 59.6, ...LIFTS), slab(141, 145, -1, 5, 53, PALE, GRAVEL, { from: 9.9 }),
      ...machines,
    ],
  },
  shLater: brick(flat(DARK, WHITE, {
    tower: [
      later([-436, -2789.5, -416, -2804.5, -391, -2771, -411, -2756], { ground: 1 }),
      later([-406.5, -2811.8, -387.3, -2826.3, -364.8, -2796.7, -384, -2782.2]),
    ],
  })),
  shLink: brick(flat(WHITE, '#9aa0a2')), // the passage between two blocks
  shYardRoof: brick(flat('#d3d6d5')),
  shPlanted: brick(flat('#75693a', '#6d6f66', { planted: 1 })),
  // The houses of the 1920s to 1950s: low hipped roofs of copper, or flat ones laid in it.
  shCopper: brick(ridged({ pitch: 0.28, sheet: GREENS, grounded: 2 })),
  shCopperFlat: COPPER_FLAT,
  // The new blocks: white roofs, wide windows.
  shNew: brick(flat(WHITE, '#b9bcba', { fresh: 1 })),
  shDark: brick(flat(DARK, '#4b4f51')),
  // The nurses' home of 1932, bent, under red tiles with dormers.
  shNurses: brick({ dormers: 1, roof: 'hipped', tiles: 1, pitch: 0.75, eaves: 0.35, felt: '#a96b55' }),
  // Pale houses with low grey roofs, and those of sheet and concrete.
  shPale: { style: LAMELLA, walls: ['#d3cfc4'], ...ridged({ pitch: 0.3, sheet: '#5d696f' }), plain: 1, sober: 2 },
  shPaleTurned: { style: LAMELLA, walls: ['#d3cfc4'], roof: 'hipped', bend: 1, pitch: 0.3, sheet: '#8a9399', plain: 1, sober: 2 },
  shPaleFlat: { style: LAMELLA, walls: ['#cfc9bb'], ...flat('#c5c7c4'), plain: 1, sober: 2, grounded: 2 },
  shYellow: brick(flat(DARK, '#8a8d8c'), '#bfa77c'),
  shGoodsNorth: brick(flat('#77716c', '#cfd1ce'), '#bfa77c'), // the wing on the northern side of the same yard: one felted roof, browner and paler
  // The low wing along the goods yard: three felted roofs with pale rims, the middle one higher, and plant at the eastern end in a frame (T61; how much higher is a guess).
  shGoods: brick(flat('#504f49', '#cfd1ce', {
    tower: [{ ring: [-123, -3001.9, -128.4, -3015.4, -106.2, -3024.6, -101.2, -3010.8], h: 5, wall: '#bfa77c', brick: 1, cap: '#cfd1ce', deck: '#4a4945' }, { ring: [-96, -3019.2, -98.4, -3026.4, -94.4, -3028.4, -92, -3020.9], h: 5.1, wall: '#c9cbc8', cap: '#c9cbc8', deck: '#5b5e5f' }],
  }), '#bfa77c'),
  shYellowCopper: brick(ridged({ pitch: 0.25, sheet: GREENS }), '#bfa77c'),
  // The dental school: bands of windows in brownish walls, pale roofs round low dark ones.
  // One storey and more below its wings, felted dark, twelve lanterns in three rows.
  shDentalMiddle: { style: MODERN, walls: ['#a08a80'], seed: 80, ...flat('#4d5358', '#6a7176', { tower: lanterns }) },
  shDental: { style: MODERN, walls: ['#a08a80'], seed: 80, ...flat('#818f8d', '#9aa3a2') },
  shKiosk: brick({ roof: 'hipped', pitch: 0.35, eaves: 0.6, sheet: GREEN }),
};

// Middle of each house on the map (x east, z south, metres) and its look.
const HOUSES = [
  [-386, 2701, 'shLink'], [-342, 2806, 'shCentral'], [-390, 2786, 'shLater'], [-243, 2831, 'shCopperFlat'], [-268, 2884, 'shCopperFlat'], [-300, 2861, 'shDark'], [-282, 2872, 'shDark'], [-325, 2814, 'shYardRoof'],
  [-248, 2793, 'shCopperFlat'], [-267, 2851, 'shDark'], [-274, 2833, 'shDark'], [-346, 2751, 'shCopperFlat'], [-305, 2782, 'shDark'], [-304, 2738, 'shCopperFlat'], [-304, 2736, 'shCopperFlat'],
  [-328, 2890, 'shDark'], [-176, 2867, 'shCopper'], [-225, 2905, 'shCopperFlat'], [-149, 2914, 'shCopper'], [-147, 2890, 'shDark'],
  [-240, 2704, 'shCopper'], [-296, 2651, 'shCopper'], [-305, 2647, 'shDark'], [-276, 2626, 'shDark'], [-185, 2636, 'shCopper'], [-167, 2674, 'shDark'], [-169, 2669, 'shDark'], [-212, 2627, 'shDark'], [-181, 2604, 'shCopperFlat'], [-210, 2611, 'shPlanted', 19, 1], [-211, 2917, 'shCopperFlat'],
  [-362, 2658, 'shKiosk'], [-433, 2719, 'shNew'], [-486, 2839, 'shNew'], [-381, 2723, 'shCopperFlat'], [-405, 2739, 'shNew'], [-382, 2860, 'shNew'], [-194, 2880, 'shNew'],
  [-222, 2838, 'shDark'], [-180, 2913, 'shDark'], [-458, 2802, 'shDark'], [-365, 2908, 'shDark'], [-430, 2769, 'shNew'],
  [-402, 2870, 'shNurses'], [-580, 2735, 'shCopperFlat'], [-554, 2712, 'shCopperFlat'], [-604, 2726, 'shYellowCopper'], [-619, 2701, 'shYellowCopper'], [-612, 2736, 'shYellow'], [-570, 2760, 'shCopper'], [-579, 2699, 'shDark'],
  [-617, 2781, 'shPaleTurned'], [-572, 2827, 'shPale'],
  [-494, 2579, 'shCopper'],
  [-238, 2961, 'shDark'], [-163, 2977, 'shYellow'], [-123, 3010, 'shGoods'], [-141, 2955, 'shGoodsNorth'],
  [-529, 2476, 'shDental'], [-466, 2479, 'shDental'], [-433, 2519, 'shDental'], [-485, 2507, 'shDentalMiddle'], [-249, 2515, 'shYellowCopper'], [-368, 2529, 'shPaleFlat'],
  [-365, 2448, 'shPaleFlat'], [-319, 2502, 'shPaleFlat'], [-337, 2430, 'shPaleFlat'], [-348, 2513, 'shPaleFlat', 59, 1], [-338, 2501, 'shPaleFlat'], [-316, 2472, 'shPaleFlat'], [-309, 2467, 'shPaleFlat'],
];

/** Sets the look of the houses above. Returns how many were found. */
export function settle(buildings) {
  const n = settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS);
  return n;
}
