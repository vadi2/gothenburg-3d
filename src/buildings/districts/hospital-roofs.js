// Roofs round the hospital that step up and down, measured in the city's aerial photo of 2025: the Biotech Center, the northern wing of the central complex and two low houses.
// Heights over a roof are read off shadows. See docs/reference/sahlgrenska.md.
import { LAMELLA, MODERN } from '../styles.js';
import { frame } from './medicinareberget.js';
import { keepDecks, settleHouses } from './settle.js';

const RED = '#8f5d4c';
const corners = (skin, walls, ...at) => ({ at: at.flat(), skin, walls });

// The Biotech Center: four dark wings round a spine, a glass roof on either side of it with a dark strip along the middle. Metres from its centre, east and south; the photo leans by 1 and 1.5 m.
const CENTRE = [-647, 2366.5];
const at = (x, z) => [CENTRE[0] + x, CENTRE[1] + z];
const west = frame(...CENTRE, 1, 0), east = frame(...at(-2.5, 1.2), 0.804, -0.595);
/** An exhaust of white sheet. */
const vent = (x, z, r = 0.75) => west.piece(x - r, x + r, z - r, z + r, 'white', 1.3, { rise: 0.35, hip: 0.5 });
/** Two rows of eight fans at the end of a wing, from [x, z] south-east. */
const fans = (x, z) => { const row = frame(...at(x, z), 0.643, 0.766); return [0, 2.7].flatMap((v) => [row.piece(-0.7, 8.8, -v - 0.75, -v + 0.75, 'steel', 0.8), ...Array.from({ length: 8 }, (_, i) => row.piece(i * 1.16 - 0.38, i * 1.16 + 0.38, -v - 0.38, -v + 0.38, 'white', 1.05))]); };
const glassRoof = (f, a, b, c, d) => [f.piece(a + 0.06, b - 0.06, c, d, 'deepGlass', 0.35), f.piece(a + 0.03, b - 0.03, c + (d - c) * 0.36, c + (d - c) * 0.66, 'slate', 0.75), ...[c, d].map((v) => f.piece(a, b, v - 0.3, v + 0.3, 'white', 0.8)),
  ...Array.from({ length: Math.floor((b - a) / 2.4) }, (_, i) => f.piece(a + 2.4 * i, a + 2.4 * i + 0.12, c, d, 'zinc', 0.45))];
const BIOTECH = [
  ...glassRoof(west, -40.5, -8.5, 4, 13), ...glassRoof(east, 1.5, 14.9, 0.3, 12.2),
  corners('slate', 1.6, at(-12.8, -9.5), at(-8.5, -11.9), at(5.5, 21.5), at(-1.5, 23.5)), // the spine
  west.piece(-6.2, -3.2, 6.8, 10, 'white', 2.6),
  ...[[-27, -1], [-21.3, -1], [-26.2, 17.8], [-20.6, 17.8], [8.3, -19.3], [1.9, -14.5], [27.6, -5.3], [17.2, 3.2]].map(([x, z]) => vent(x + 1, z + 1)), ...[[0, -12.8], [3.4, -8.7], [14.4, -24.3]].map(([x, z]) => vent(x + 1, z + 1, 0.5)),
  ...fans(16.8, -24.9), ...fans(29.5, -7),
];

// The northern wing of the central complex, in its own directions: one copper roof with its ridge along the street, and on it five blocks one storey higher, grey-green and pale green copper in turn.
const wing = frame(-324.8, 2787, 0.794, 0.608);
const north = (a, b, skin, walls, more) => wing.piece(a, b, -47.2, -33, skin, walls, { rise: 0.9, ridge: 0.47, ...more });
const hoods = (u) => [-43, -36.6].map((v) => wing.piece(u - 1, u + 1, v - 1, v + 1, 'slate', 6));
const SIX = [
  wing.piece(-76.7, 48, -49.8, -32.9, ['verdigris', 'copperPale'], 0, { rise: 1.6, ridge: 0.56 }),
  wing.piece(-75, -63.8, -45, -32.7, 'copperPale', 3.6, { rise: 0.6 }), north(-57, -34, 'innerSage', 4), wing.piece(38.5, 49.6, -45, -34.8, 'copperPale', 3.6, { rise: 0.6 }), north(8, 31, 'innerSage', 4),
  wing.piece(-19.3, -7.6, -44.3, -25, 'innerSage', 4.4),
  wing.piece(-74.5, -61.8, -30.5, -1, 'innerSage', 0.9, { rise: 0.6 }), wing.piece(33.6, 46.5, -28, -0.9, 'innerSage', 0.9, { rise: 0.6 }),
  ...hoods(-37.4), ...hoods(11.4),
];

// The machine room on the grey roof by the hospital's street: a stair of green sheet with two slots in it, an open duct along the edge.
const room = frame(-197, 2720, 0.6, -0.8);
const ROOM = [
  room.piece(-0.9, 8.2, -5.3, -1.6, 'copperPale', 3), ...[[-1, 2], [3, 5.1], [6.1, 8.3]].map(([a, b]) => room.piece(a, b, -1.6, 2.2, 'copperPale', 2.3)),
  room.piece(-4.5, 1.2, -5.9, -5.5, 'white', 1.4), room.piece(-4.5, -0.6, -4, -3.6, 'white', 1.4), room.piece(-4.9, -4.5, -5.9, -3.6, 'white', 1.4),
];

export const LOOKS = {
  biotech: { style: MODERN, walls: ['#d9dbd8'], seed: 80, fresh: 1, roof: 'flat', deck: ['#525d66'], cap: '#dfe1df', board: 0.4, noPlant: 1, grounded: 2, works: BIOTECH },
  shSix: { style: LAMELLA, walls: [RED], brick: 1, plain: 1, sober: 2, roof: 'flat', deck: ['#7aa694'], cap: '#70998a', board: 0.4, noPlant: 1, works: SIX },
  shGrey: { style: LAMELLA, walls: [RED], brick: 1, plain: 1, sober: 2, roof: 'flat', deck: ['#5d6061'], cap: '#6d7172', board: 0.4, noPlant: 1, works: ROOM },
  cafeSlate: { style: LAMELLA, walls: ['#d3cfc4'], plain: 1, sober: 2, roof: 'gabled', pitch: 0.12, eaves: 0.35, sheet: '#4a565b', stack: 0, lights: 0 },
};

// Middle of each on the map (x east, z south, metres) and its look.
const HOUSES = [[-648, 2363, 'biotech'], [-320, 2753, 'shSix'], [-197, 2719, 'shGrey'], [-1847, 2549, 'cafeSlate']];

/** Sets the look of the houses above. Returns how many were found. */
export function settle(buildings) {
  const n = settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS);
  return n;
}
