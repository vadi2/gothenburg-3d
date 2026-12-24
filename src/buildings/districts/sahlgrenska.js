// The hospital in Änggården and the houses along Per Dubbsgatan and on Medicinareberget: red brick under green copper, of 1896 to today.
// Materials are written in the city museum's book on Änggården; roofs, and the colour of the walls that lean into the picture, are read off the
// city's aerial photos of 2021, 2023 and 2025. See docs/reference/sahlgrenska.md.
import { LAMELLA, MODERN } from '../styles.js';
import { settleHouses } from './settle.js';

const RED = '#8f5d4c', GREEN = '#8db5a6', GREENS = [GREEN, '#93baab', '#86ad9e'], WHITE = '#dadcda', DARK = '#565a5c', ORANGE = '#c58a6b';
const brick = (more, wall = RED) => ({ style: LAMELLA, walls: [wall], brick: 1, plain: 1, sober: 1, ...more });
const flat = (deck, cap = '#c9cbc8', more) => ({ roof: 'flat', deck: [deck].flat(), cap, board: 0.4, ...more });
const ridged = (more) => ({ roof: 'hipped', wings: 1, eaves: 0.35, ...more });

// The ward slab of the central complex, 141 m long and 12 deep: pale brick to the north, red to the south and at the ends, a copper lift house on
// top. `at(u, v)`: metres along it from its western corner, and across it from the north front; x east and y north, as `tower` wants them.
const at = (u, v) => [-394.1 + u * 0.794 - v * 0.608, -2738.9 - u * 0.608 - v * 0.794];
const slab = (u0, u1, v0, v1, h, wall, cap, more) => ({ ring: [at(u0, v0), at(u0, v1), at(u1, v1), at(u1, v0)].flat(), h, wall, brick: 1, cap, deck: cap, ...more });
const PALE = '#b8a98c', GRAVEL = '#86847d';

export const LOOKS = {
  // The central complex: wings of 1957 under copper, two later blocks under white roofs, and the slab.
  shCentral: brick(flat(GREENS, '#7fa697', {
    tower: [
      slab(0, 141, 0, 6, 65, PALE, GRAVEL), slab(0, 141, 6, 12, 65, RED, GRAVEL), slab(57, 85, 1, 9, 69, GREEN, GREEN, { brick: 0 }), slab(141, 145, -1, 5, 62, PALE, GRAVEL),
      { ring: [-436, -2789.5, -416, -2804.5, -391, -2771, -411, -2756], h: 17.4, wall: RED, brick: 1, cap: WHITE, deck: WHITE },
      { ring: [-406.5, -2811.8, -387.3, -2826.3, -364.8, -2796.7, -384, -2782.2], h: 17.4, wall: RED, brick: 1, cap: WHITE, deck: WHITE },
    ],
  })),
  // The houses of the 1920s to 1950s: low hipped roofs of copper, or flat ones laid in it.
  shCopper: brick(ridged({ pitch: 0.28, sheet: GREENS })),
  shCopperFlat: brick(flat(GREENS, '#7fa697')),
  // The new blocks: white roofs, wide windows.
  shNew: brick(flat(WHITE, '#b9bcba', { fresh: 1 })),
  shDark: brick(flat(DARK, '#4b4f51')),
  // The nurses' home of 1932, bent, under red tiles with dormers; the old pavilion under red sheet.
  shNurses: brick({ dormers: 1, roof: 'hipped', tiles: 1, pitch: 0.75, eaves: 0.35, felt: '#a96b55' }),
  shOld: brick(ridged({ pitch: 0.6, sheet: '#b4594b' })),
  // North of the street: the home for the incurable of 1903 under slate, the two houses of the institute for the disabled under steep tiles, a laboratory in copper.
  shHome: brick(ridged({ pitch: 0.75, felt: '#5d666c' })),
  shTiled: brick(ridged({ pitch: 0.8, felt: ORANGE })),
  shTiledBrown: brick(ridged({ dormers: 1, pitch: 0.8, felt: '#8d6455' })),
  // Pale houses with low grey roofs, and those of sheet and concrete.
  shPale: { style: LAMELLA, walls: ['#d3cfc4'], ...ridged({ pitch: 0.3, sheet: '#8a9399' }), plain: 1, sober: 1 },
  shPaleFlat: { style: LAMELLA, walls: ['#cfc9bb'], ...flat('#c5c7c4'), plain: 1, sober: 1 },
  shYellow: brick(flat(DARK, '#8a8d8c'), '#bfa77c'),
  shYellowCopper: brick(ridged({ pitch: 0.25, sheet: GREENS }), '#bfa77c'),
  // The dental school: bands of windows in brownish walls, pale roofs round low dark ones.
  shDental: { style: MODERN, walls: ['#a08a80'], seed: 80, ...flat('#c0c4c6', '#a7abad') },
  shKiosk: brick({ roof: 'hipped', pitch: 0.35, eaves: 0.6, sheet: GREEN }),
  shBridge: { style: MODERN, walls: ['#aeb6ba'], seed: 60, ...flat('#b4babd') },
};

// Middle of each house on the map (x east, z south, metres) and its look.
const HOUSES = [
  [-328, 2890, 'shDark'], [-329, 2800, 'shCentral', 170], [-176, 2867, 'shCopper'], [-181, 2776, 'shCopper'], [-225, 2905, 'shCopperFlat'], [-149, 2914, 'shCopper'], [-147, 2890, 'shDark'],
  [-232, 2704, 'shCopper'], [-274, 2649, 'shCopper'], [-187, 2652, 'shCopper'], [-210, 2611, 'shCopperFlat'], [-478, 2711, 'shCopper'], [-211, 2917, 'shCopperFlat'],
  [-362, 2658, 'shKiosk'], [-433, 2719, 'shNew'], [-486, 2839, 'shNew'], [-381, 2723, 'shCopperFlat'], [-405, 2739, 'shNew'], [-382, 2860, 'shNew'], [-194, 2880, 'shNew'],
  [-222, 2838, 'shDark'], [-180, 2913, 'shDark'], [-433, 2892, 'shDark'], [-458, 2802, 'shDark'], [-365, 2908, 'shDark'], [-430, 2769, 'shNew'],
  [-402, 2870, 'shNurses'], [-558, 2727, 'shOld'], [-607, 2720, 'shYellowCopper'], [-570, 2760, 'shCopper'], [-614, 2754, 'shDark'], [-579, 2699, 'shDark'], [-655, 2695, 'shTiled'],
  [-617, 2781, 'shPale'], [-572, 2827, 'shPale'], [-458, 2686, 'shPale'], [-332, 2685, 'shBridge'], [-337, 2620, 'shBridge'], [-350, 2564, 'shBridge'],
  [-531, 2564, 'shTiled'], [-411, 2597, 'shTiledBrown'], [-494, 2579, 'shCopper'], [-475, 2578, 'shCopper'], [-624, 2467, 'shHome'],
  [-238, 2961, 'shDark'], [-163, 2977, 'shYellow'], [-189, 2973, 'shYellow'], [-123, 3010, 'shYellow'], [-141, 2955, 'shYellow'],
  [-483, 2492, 'shDental'], [-249, 2515, 'shYellowCopper'], [-372, 2529, 'shPaleFlat'], [-380, 2448, 'shPaleFlat'], [-406, 2457, 'shPaleFlat'], [-309, 2467, 'shPaleFlat'], [-569, 2446, 'shPaleFlat'], [-609, 2405, 'shPaleFlat'],
];

/** Sets the look of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
