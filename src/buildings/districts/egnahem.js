// The south of Kungsladugård (24:C and its surroundings), from the city museum's conservation programme (Kulturhistoriskt värdefull bebyggelse
// i Göteborg, part 1 and Moderna Göteborg):
//   Sundshagsgatan 8 to 30, twelve villas of 1962: three floors from the street, the lowest rendered, brown lying boards over it, end walls of
//   yellow brick, the northern one without a window, and a low roof of felt with one slope, drawn out over a balcony along the street.
//   Kungsladugårdsgatan, long row houses of 1922 to 1925: wood, two floors, tiles. Most are clad in slabs or in new boards since.
//   Skytteskogsgatan, HSB 1942: wood, two floors, clad in sheet in the 1970s.
// Not known: which rows have slabs and which have boards (half and half here, by chance), the colours of either and of the sheet, and that the
// roofs of the villas are highest towards the street. The shader has only standing boards; the glazed room towards the hill is not made.
import { LAMELLA, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const SOUND = 6; // of the shader's details: paint that holds
const FELT = '#4c4b49', TWO = 72, VILLA = 62; // dm
export const LOOKS = {
  sundshag: { style: WOOD, seed: SOUND, walls: ['#6b4c38', '#5f4434', '#74543f', '#6b4c38', '#8d8a80'], roof: 'skillion', pitch: 0.08, ridge: [0.22, 0.97], falls: [-1000, -2700], sheet: FELT, eaves: 0.9,
    gable: '#b59c70', across: { to: [0.22, 0.97], brick: 1 }, balcony: { cols: ['#6b4c38'], wide: 1, every: 1, from: 0, long: 1 } },
  jahnkeSlabs: { style: LAMELLA, plain: 1, walls: ['#d8d5cb', '#d3cdb9', '#cfd1cc', '#d9cda9'], roof: 'gabled', pitch: 0.72 },
  jahnkeBoards: { style: WOOD, walls: ['#dcd8cc', '#d8cba4', '#cdd3cf', '#c9b48a', '#d6cfc0'], roof: 'gabled' },
  hsbSheet: { style: LAMELLA, plain: 1, walls: ['#dcdad2', '#d6d2c4', '#d9d0b5'], roof: 'gabled', pitch: 0.5 },
  smallKungsladugard: { style: WOOD, walls: ['#dcd8cc', '#d8cba4', '#cdd3cf'], roof: 'gabled' },
};

// Middle of each house on the map (x east, z south, metres).
const VILLAS = [
  [-2108, 2669], [-2110, 2688], [-2115, 2706], [-2114, 2723], [-2117, 2741], [-2123, 2758], [-2128, 2775], [-2134, 2792], [-2138, 2809], [-2143, 2827], [-2145, 2844], [-2146, 2861],
];
const ROWS = [
  [-2384, 2668], [-2365, 2709], [-2341, 2748], [-2315, 2797], [-2287, 2850], [-2262, 2895], [-2243, 2936], [-2269, 2774], [-2240, 2828], [-2216, 2873],
];
const HSB = [
  [-2095, 2924], [-2076, 2960], [-2115, 2958], [-2037, 2968], [-1999, 2958], [-1962, 2939], [-1932, 2912], [-1941, 2884], [-1963, 2857], [-2082, 2890], [-2054, 2868], [-2027, 2847],
];
// Among the villas; the map guessed five floors for these before the city's survey was in.
const GUESSED = [[-2499, 2856], [-2376, 2883], [-2546, 2721], [-2512, 2697], [-2480, 2984]];

export function settle(buildings, chance) {
  const all = (list, look, h = TWO) => list.map(([x, z]) => [x, z, look, h, 1]);
  const found = settleHouses(buildings, [...all(VILLAS, 'sundshag', VILLA), ...all(ROWS, 'jahnkeSlabs'), ...all(HSB, 'hsbSheet'), ...GUESSED.map(([x, z]) => [x, z, 'smallKungsladugard'])], LOOKS);
  for (const b of buildings) if (b.look === 'jahnkeSlabs' && (chance(b) * 389) % 1 < 0.5) b.look = 'jahnkeBoards';
  return found;
}
