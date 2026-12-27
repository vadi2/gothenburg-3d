// Houses round Grimmered whose doors stood on the wrong side or nowhere, found from the street by T71 (T70): garages, with the gate towards their drive.
// Walls, roofs and drives: the city's aerial photo of 2025, where the houses lean and show a side. Colours in shade are a guess.
import { PLAIN } from '../styles.js';
import { all, nameLooks, settleHouses } from './settle.js';

/** `gates`: which way they face, east and north. */
const garage = (gates, more) => ({ style: PLAIN, walls: ['#d9d3c4'], roof: 'flat', gates, ...more });
/** Before the south-eastern row of the terraces: on the roof a terrace behind a parapet with a dark rim. The parapet of 1 m is a guess by its shadow, as is the brick, which the homes have too. */
const terrace = (felt) => garage([-0.82, -0.57], { walls: ['#b59a86'], brick: 1, felt, cap: '#45423f', board: 0.12, rim: 1, noPlant: 1 });
/** In pairs beside a paved yard, brick as the homes behind them: the gate towards the yard. */
const pair = (way) => garage([way, 0], { walls: ['#a8735d'], brick: 1 });

/** Middle of each, x east and z south in metres, and its look. */
const { LOOKS, named } = nameLooks('grimmeredGates', [
  [-4110.4, 3819.3, garage([-0.94, 0.34], { roof: 'gabled', pitch: 0.3, felt: '#5b4238' })],
  [-4117.1, 3788, garage([0.95, -0.3])],
  [-4867, 2513.2, { style: PLAIN, walls: ['#d9d3c4'], roof: 'flat', gates: null }], // a wedge-shaped hut in the wood; no door, for in the game its floor lies 4 m over the road
  [-4054.9, 4451.4, garage([-0.26, 0.97])],
  ...[[-4027.5, 3732.3, '#a9a29f'], [-4023.4, 3736.1, '#a39e94'], [-4017.6, 3740, '#b5a79a'], [-4012.4, 3743.9, '#8f8c86'], [-4006.6, 3747.2, '#a29c92'], [-4002.5, 3751.5, '#c9cabd'], [-3998.6, 3756, '#bfb7a8'], [-3994.3, 3761.1, '#a8a49c']]
    .map(([x, z, felt]) => [x, z, terrace(felt), 35, 1]),
  ...all(pair(1), [[-3852.9, 3830.2], [-3819.1, 3833.0], [-3785.3, 3835.7]]), ...all(pair(-1), [[-3832.9, 3832], [-3799.2, 3834.4], [-3765.3, 3837.2]]),
]);
export { LOOKS };

export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) if (LOOKS[b.look]?.gates === null) b.gates = []; else if (LOOKS[b.look] && !b.g) b.hut = 1; // a measured height: it would be taken for a house, which has no gates, see isLow in classify.js
  return found;
}
