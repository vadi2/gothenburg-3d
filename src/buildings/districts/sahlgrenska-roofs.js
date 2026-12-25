// Roofs of the hospital and round it that stand out from the air, read off the city's aerial photo of 2025: dormers, turrets, sunk decks with machines, and the many levels
// between the wings of the cancer clinic. The other houses there: sahlgrenska.js. docs/reference/sahlgrenska.md.
import { LAMELLA } from '../styles.js';
import { keepDecks, settleHouses } from './settle.js';

const RED = '#8f5d4c', COPPER = '#7aa694', PALE = '#789d8d', OLIVE = '#6a6d63', GREY = '#5d676e', DARK = '#565a5c';
const brick = (more, wall = RED) => ({ style: LAMELLA, walls: [wall], brick: 1, plain: 1, sober: 2, eaves: 0.35, ...more });
/** A block that stands on a roof: its corners on the map (x east, z south), its height over the ground of the house, wall and roof. */
const step = (corners, h, wall, deck, cap = deck) => ({ ring: corners.flatMap(([x, z]) => [x, -z]), h, wall, cap, deck });

export const LOOKS = {
  // Two rows of white dormers over the street and the yard.
  jkTiled: brick({ roof: 'gabled', pitch: 0.8, felt: '#c58a6b', dormers: { col: '#cfccc2', every: 5.6 } }),
  jkYard: brick({ roof: 'flat', deck: ['#6f7168'], cap: '#6b6d64', board: 0.4, noPlant: 1, tower: [
    step([[-238, 2637.5], [-230.2, 2644], [-236.3, 2653], [-244.5, 2647.5]], 3, OLIVE, OLIVE),
    step([[-244.5, 2647.5], [-236.3, 2653], [-240.5, 2660], [-249, 2653.5]], 3.1, PALE, PALE),
    step([[-249, 2653.5], [-240.5, 2660], [-247.5, 2669], [-256.5, 2663]], 3, OLIVE, OLIVE),
    step([[-256.5, 2663], [-248, 2669.4], [-253, 2675.7], [-261, 2669.8]], 2.7, OLIVE, '#6f7164'),
    step([[-236.3, 2637.2], [-221.8, 2631.6], [-215.2, 2645.6], [-221.2, 2651]], 2.6, GREY, GREY),
    step([[-231.5, 2648], [-222.8, 2654.5], [-226.5, 2659], [-235, 2653.2]], 3.3, GREY, '#5b636a'),
    step([[-235.4, 2653.8], [-227.2, 2659.5], [-229, 2664.5], [-240, 2659.6]], 3.4, PALE, '#6d8a82'),
    step([[-242, 2662], [-233.8, 2667.6], [-238, 2672], [-245.5, 2666.5]], 3.3, GREY, '#5b636a'),
    step([[-245, 2669], [-237, 2674.5], [-242, 2684], [-251.5, 2678]], 5.4, DARK, GREY, '#9a4f55'),
  ] }),
  // The long house at the edge of the wood.
  shRow: brick({ roof: 'gabled', pitch: 0.7, felt: '#a37560', dormers: { col: '#8a6a5a', every: 4.4 } }),
  // The institute's southern house.
  shBrown: brick({ roof: 'hipped', pitch: 0.8, felt: '#9c7461' }),
  // Two decks with machines in the copper of the laboratory.
  shLab: brick({ roof: 'hipped', pitch: 0.28, sheet: COPPER, grounded: 2, tower: [
    step([[-479.2, 2570.6], [-475.2, 2571.5], [-476.8, 2581], [-480.9, 2580.1]], 18.3, COPPER, '#8b9295', COPPER),
    step([[-471, 2571.2], [-467, 2572.1], [-469, 2582.8], [-473, 2581.9]], 18.3, COPPER, '#8b9295', COPPER),
  ] }),
  // The home of 1903: blue-grey sheet, two turrets to the road. The house by its corner, and the two long ones to the north, under paler sheet.
  shWardTurrets: brick({ roof: 'hipped', wings: 1, pitch: 0.75, sheet: '#5a6a77', towers: [[-643.2, -2471.3, 1.7, 'swept', 0.8, 0], [-631.4, -2485.7, 1.7, 'swept', 0.8, 0]] }),
  shWard: brick({ roof: 'hipped', wings: 1, pitch: 0.75, sheet: '#5a6a77' }),
  shWardPale: brick({ roof: 'hipped', wings: 1, pitch: 0.3, sheet: '#8b9899' }),
  shPaleSheet: { style: LAMELLA, walls: ['#cfc9bb'], roof: 'gabled', wings: 1, pitch: 0.12, eaves: 0.35, sheet: '#93a19f', plain: 1, sober: 2, grounded: 2 },
  // The old pavilion on the hill: red sheet.
  shRedSheet: brick({ roof: 'hipped', wings: 1, pitch: 0.6, sheet: '#8e5b51' }),
};

// Middle of each on the map (x east, z south, metres) and its look.
const HOUSES = [
  [-246, 2620, 'jkTiled'], [-243, 2660, 'jkYard'], [-655, 2695, 'shRow'], [-411, 2597, 'shBrown'], [-475, 2578, 'shLab'],
  [-650, 2450, 'shWard'], [-629, 2473, 'shWardTurrets'], [-616, 2462, 'shWard'], [-613, 2491, 'shWard'], [-592, 2485, 'shWardPale'],
  [-608, 2454, 'shPaleSheet'], [-569, 2446, 'shPaleSheet'], [-609, 2405, 'shPaleSheet'], [-554, 2725, 'shRedSheet'], [-538, 2731, 'shRedSheet'], [-570, 2729, 'shRedSheet'],
];

/** Dormers to the yard of the institute's southern house, in the words of gables.js. */
const YARD = { shBrown: 'W u@-14.5:1.1 u@-10.9:1.1 u@3.5:1.1 u@6.5:1.1' };

/** Sets the look of the houses above. Returns how many were found. */
export function settle(buildings) {
  const n = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    if (YARD[b.look]) b.gables = YARD[b.look];
    if (/^shWard/.test(b.look)) b.c = 'hospital'; // a home for the old: its dining room is no shop on the street
  }
  keepDecks(buildings, LOOKS);
  return n;
}
