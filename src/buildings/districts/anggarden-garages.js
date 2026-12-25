// Garages in Änggården's garden suburb: the doors face the drive, and the roofs lie as in the city's aerial photo of 2025, docs/reference/anggarden.md.
import { PLAIN } from '../styles.js';
import { settleHouses } from './settle.js';

const WHITE = '#e6e3da', CREAM = '#e0cf9f', DARK = '#4c5861';
const garage = (wall, gates, more) => ({ style: PLAIN, walls: [wall], pitch: 0.45, gates, ...more });
const flat = (deck, cap) => ({ roof: 'flat', deck: [deck], cap, board: 0.4, noPlant: 1 });

export const LOOKS = {
  angDriveDark: garage('#8b7f70', [0.92, -0.39], { roof: 'hipped', felt: '#5e5a55' }),
  angDriveEast: garage(WHITE, [0.9, 0.43], { roof: 'gabled' }),
  angDriveWest: garage(WHITE, [-0.89, -0.45], { roof: 'gabled' }),
  angDriveCream: garage(CREAM, [-0.88, -0.47], { roof: 'gabled' }),
  angDriveRow: garage('#8c4336', [0.45, -0.89], { roof: 'hipped' }),
  angDriveSouth: garage(WHITE, [0.15, -0.99], flat(DARK, '#454e55')),
  angDriveCorner: garage(CREAM, [-0.77, -0.64], flat(DARK, '#454e55')),
  angDrivePale: garage(WHITE, [-0.27, -0.96], flat('#b4c6ca', '#c3d2d6')),
};

/** x east and z south of the middle, in metres, and the look. */
const HOUSES = [
  [-1038, 3251, 'angDriveDark'], [-1113, 3159, 'angDriveEast'], [-1089, 3149, 'angDriveWest'], [-1284, 3208, 'angDriveCream'], [-1276, 3150, 'angDriveRow'],
  [-1219, 3278, 'angDriveSouth'], [-965, 2948, 'angDriveCorner'], [-1005, 3028, 'angDrivePale'],
];
const ACROSS = ['angDriveEast', 'angDriveWest', 'angDriveCream']; // the ridge runs across the longer side

/** Sets the looks and the roofs. Returns how many garages were found. */
export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    if (!LOOKS[b.look]) continue;
    if (ACROSS.includes(b.look)) b.gables = 'V';
    if (LOOKS[b.look].deck) b.rc = undefined; // the deck's colour, not the map's
  }
  return found;
}
