// Broströmska stiftelsen, Kungsladugårdsgatan 17 to 27: homes for seamen of 1924, drawn by Andrew Persson, a listed building since 2017. One block of red brick round a yard, three floors under a
// slate roof. The front and the end are drawn in brostrom-art.js, where it also says after what; the outline is cut in pipeline/blocks/brostrom.py. The levels are those of the city's base map.
// Not known: the walls to Oxhagsgatan and to the yard, which stay plain, and where their doors are.
import { LAMELLA } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';

/** Chimneys on the ridge along Oxhagsgatan and round the two ends, x, z, … by the city's aerial photo of 2025; those of the front are part of its drawing. */
const CHIMNEYS = { brostromBack: [-2491, 2541, -2482.7, 2556, -2474.8, 2571, -2466.9, 2586, -2459, 2601, -2451.1, 2616], brostromFront: [-2420.5, 2625.5] };
const look = (name, more) => ({ style: LAMELLA, walls: ['#8a4b3f'], brick: 1, joined: [8, 0.7, 4], felt: '#6c7679', upright: '#8a4b3f', plain: 1, sober: 1, stack: 0, soffit: '#d2c9a8',
  tops: [{ kind: 'stack', w: 1.6, d: 0.9, up: 1, col: '#7c6352', at: CHIMNEYS[name] }], ...more });

export const LOOKS = {
  brostromFront: look('brostromFront', { art: [{ kind: 'brostromFront', to: [0.88, 0.47], min: 100 }, { kind: 'brostromEnd', to: [0.47, -0.88], min: 25 }] }),
  brostromBack: look('brostromBack'),
};

// Middle of each part on the map, its look, its height to the eaves in decimetres, how high its ground floor lies in the game (metres), and its doors, x, z, …: 17, 21, 23, 25 and 27.
const HOUSES = [
  [-2446.2, 2565.5, 'brostromFront', 111, 15.6, [-2460.9, 2512.6, -2444.9, 2542.6, -2436.9, 2557.6, -2428.9, 2572.6, -2412.9, 2602.6]],
  [-2464.5, 2572.3, 'brostromBack', 107, 18.5],
];

/** The height of their ground floors, by the levels of the roof edges in the city's base map: the middle of each part and metres. */
export const FLOORS = HOUSES.map(([x, z, , , floor]) => [x, z, floor]);

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES.map(([x, z, look, h]) => [x, z, look, h, 1, undefined, 3]), LOOKS);
  for (const b of buildings) {
    const house = LOOKS[b.look] && houseAt(HOUSES, b.r[0]);
    if (house) { b.e = b.h; b.floor = house[4]; b.exact = 1; if (house[5]) { b.doors = house[5]; b.pathDoors = undefined; } } // measured at the eaves, see isMeasured()
  }
  return found;
}
