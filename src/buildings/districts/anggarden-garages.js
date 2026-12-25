// Garages in Änggården's garden suburb: the doors face the drive, and the roofs lie as in the city's aerial photo of 2025, docs/reference/anggarden.md.
import { PLAIN } from '../styles.js';
import { houseAt, nameLooks, settleHouses } from './settle.js';

const WHITE = '#e6e3da', CREAM = '#e0cf9f', RED = '#8c4336', DARK = '#4c5861';
/** `gates`: the way the doors face, [east, north]. */
const garage = (wall, gates, more) => ({ style: PLAIN, walls: [wall], roof: 'gabled', pitch: 0.45, gates, ...more });
const flat = (deck, cap) => ({ roof: 'flat', deck: [deck], cap, board: 0.4, noPlant: 1 }), dark = flat(DARK, '#454e55');

/** x east and z south of the middle, in metres, the look, and 'V' where the ridge runs across the longer side. */
const GARAGES = [
  [-1038, 3251, garage('#8b7f70', [0.92, -0.39], { roof: 'hipped', felt: '#5e5a55' })],
  [-1113, 3159, garage(WHITE, [0.9, 0.43]), 'V'],
  [-1089, 3149, garage(WHITE, [-0.89, -0.45]), 'V'],
  [-1284, 3208, garage(CREAM, [-0.88, -0.47]), 'V'],
  [-1276, 3150, garage(RED, [0.45, -0.89], { roof: 'hipped' })],
  [-1219, 3278, garage(WHITE, [0.15, -0.99], dark)],
  [-965, 2948, garage(CREAM, [-0.77, -0.64], { ...dark, street: 1 })],
  [-1005, 3028, garage(WHITE, [-0.27, -0.96], flat('#b4c6ca', '#c3d2d6'))],
  // The map does not say what these are; each stands at the end of a drive or by a yard.
  [-1199, 3182, garage(WHITE, [-0.96, -0.27]), 'V'],
  [-1168, 3056, garage(RED, [-0.8, 0.6], flat('#8d9297', '#6f757a'))],
  [-1131, 3111, garage(WHITE, [0.26, -0.96]), 'V'],
  [-1100, 3229, garage(RED, [-0.29, 0.96], { street: 1 })],
  [-970, 3154, garage(RED, [-0.99, 0.13], { street: 1 })],
];
const { LOOKS, named } = nameLooks('angDrive', GARAGES.map(([x, z, look]) => [x, z, look]));
export { LOOKS };

/** Sets the looks, the roofs and the kind. Returns how many garages were found. */
export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) {
    if (!LOOKS[b.look]) continue;
    b.c = b.c === 'garages' ? b.c : 'garage'; // or it gets the door of a shed
    const ridge = houseAt(GARAGES, b.r[0])[3];
    if (ridge) b.gables = ridge;
    if (LOOKS[b.look].deck) b.rc = undefined; // the deck's colour, not the map's
  }
  return found;
}
