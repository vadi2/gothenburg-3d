// The two houses round the yard of the Catholic church on Parkgatan, read off a photo from the crossing and the city's aerial photo of 2025 (docs/reference/kristus-konungens-kyrka.md); heights are the city's base map's.
// Seen: one end of each. The other sides are drawn like it.
import { LAMELLA } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const RED = '#754b40', PALE = '#cfc9ba';
const tiled = (wall, art, more) => ({ style: LAMELLA, walls: [wall], plain: 1, roof: 'hipped', tiles: 1, pitch: 0.36, eaves: 0.4, dormers: 0, seed: 85, art, ...more });

export const LOOKS = {
  // North of the church: pale bands between bands of windows in blue-green frames.
  churchNorth: tiled(PALE, [{ kind: 'evenBands', wall: PALE, foot: '#77736a', frame: '#5d8580', wood: '#8d6847', floors: 3, every: 2.9, min: 3 }]),
  // West of it: dark red-brown brick, plain dark windows without white frames.
  churchWest: tiled(RED, [{ kind: 'evenBrick', wall: RED, every: 3.6, frame: '#3d302a', rows: [[2, 1.45, 1.5], [5, 1.45, 1.5], [8, 1.45, 1.5]], sill: '#5d463c', min: 3 }], { brick: 1 }),
};

/** [x east, y north, look, height in metres, 2 to use it even so] */
const HOUSES = [[640, -302, 'churchNorth', 10.5, 2], [635, -335, 'churchWest', 9.6, 2]];

export function settle(buildings) { return settlePostwar(buildings, HOUSES); }
