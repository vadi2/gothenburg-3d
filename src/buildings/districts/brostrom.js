// Broströmska stiftelsen, Kungsladugårdsgatan 17 to 27: homes for seamen of 1924, drawn by Andrew Persson, a listed building since 2017. One block of red brick round a yard, three floors under a
// slate roof. The front and the end are drawn in brostrom-art.js, where it also says after what; the outline is cut in pipeline/blocks/brostrom.py. The levels are those of the city's base map.
// Not known: how the walls to Oxhagsgatan, the north and the yard look, which have the front's windows and no more, and the doors to the yard, which are left out.
import { LAMELLA } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';

/** Chimneys on the ridge along Oxhagsgatan and on the two ends, x, z, … by the city's aerial photo of 2025; those of the front are part of its drawing. */
const CHIMNEYS = {
  brostromBack: [-2489.6, 2511, -2489.6, 2517, -2489.6, 2525, -2489.6, 2533, -2485.5, 2549, -2482.6, 2554.5, -2479.4, 2560.5, -2476.2, 2566.5, -2472.8, 2573, -2468.3, 2581.5, -2464.7, 2588.5, -2461.2, 2595, -2458.1, 2601, -2454.7, 2607.5, -2451.8, 2613, -2448.1, 2620, -2444.9, 2626],
  brostromFront: [-2475.4, 2503.4, -2482.7, 2506.6, -2429.8, 2628, -2421.3, 2623.4],
};

/** On Oxhagsgatan, where paths and the forecourt lead to the wall. */
const BACK_DOORS = [-2495.5, 2514, -2493.5, 2546.6, -2473.3, 2585, -2459.1, 2612, -2453.3, 2623];

/** The round stair tower at the northern corner, 3.8 metres wide, with a rim that stands up in six pieces, as seen from the air; how its wall looks is not known. Heights over the front's ground floor. */
const TOWER = [-2490, 2503.4], ROOF = 15.2, PALE = '#cbbdb0';
const round = (from, to, n, ...radii) => radii.flatMap((r, i) => Array.from({ length: n }, (_, k) => {
  const a = (i ? to - ((to - from) * k) / (n - 1) : from + ((to - from) * k) / (n - 1)) * Math.PI / 180;
  return [TOWER[0] + r * Math.cos(a), -TOWER[1] + r * Math.sin(a)];
})).flat();
const tower = [{ ring: round(0, 330, 12, 1.9), h: ROOF, ground: 1, wall: '#9a6e60', brick: 1, cap: PALE, deck: '#a9968c', blind: 1, noPlant: 1 },
  ...[0, 60, 120, 180, 240, 300].map((a) => ({ ring: round(a, a + 34, 3, 1.95, 1.55), h: ROOF + 0.9, from: ROOF, wall: PALE, cap: PALE, deck: PALE, blind: 1, noPlant: 1 }))];
const look = (art, more) => ({ style: LAMELLA, walls: ['#9a6e60'], brick: 1, joined: [8, 0.7, 4], felt: '#565f66', upright: '#9a6e60', plain: 1, sober: 1, stack: 0, soffit: '#b9b196', art, ...more });
/** Walls that look this way, [east, north], with the windows of the front, and plain doors where `doors` has them; the wing along Oxhagsgatan is 30 cm less high. */
const plain = (to, more) => ({ kind: 'brostromPlain', to, ...more });

export const LOOKS = {
  brostromFront: look([{ kind: 'brostromFront', to: [0.88, 0.47], min: 100 }, { kind: 'brostromEnd', to: [0.47, -0.88], min: 25 }, plain([-0.88, -0.47]), plain([-0.44, 0.9], { clear: [...TOWER, 1.9] }), plain([0.38, -0.92], { max: 20 })], { tower }),
  brostromBack: look([[-0.96, -0.26], [0.47, -0.88], [0.96, 0.26], [-0.47, 0.88]].map((to) => plain(to, { drop: 0.3, min: 3, doors: BACK_DOORS }))),
};

// Middle of each part on the map, its look, its height to the eaves in decimetres, how high its ground floor lies in the game (metres), and its doors, x, z, …: 17, 21, 23, 25 and 27.
const HOUSES = [
  [-2449, 2565.5, 'brostromFront', 111, 15.6, [-2460.9, 2512.6, -2444.9, 2542.6, -2436.9, 2557.6, -2428.9, 2572.6, -2412.9, 2602.6]],
  [-2463.1, 2573.5, 'brostromBack', 107, 18.5, BACK_DOORS],
];

/** The height of their ground floors, by the levels of the roof edges in the city's base map: the middle of each part and metres. */
export const FLOORS = HOUSES.map(([x, z, , , floor]) => [x, z, floor]);

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES.map(([x, z, look, h]) => [x, z, look, h, 1, undefined, 3]), LOOKS);
  for (const b of buildings) {
    const house = LOOKS[b.look] && houseAt(HOUSES, b.r[0]);
    if (house) { b.e = b.h; b.floor = house[4]; b.exact = 1; b.doors = house[5]; b.pathDoors = undefined; b.tops = [{ kind: 'stack', w: 1.2, d: 1.1, up: 1, col: '#74625a', at: CHIMNEYS[b.look] }]; } // measured at the eaves, see isMeasured()
  }
  return found;
}
