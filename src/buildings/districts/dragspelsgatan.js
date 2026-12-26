// The sixteen towers of Dragspelsgatan, "Kommandobryggorna", the long bent slab of Pianogatan west of them, "Käppen", and what stands between: x -3000 to -2720, z 5765 to 6400. Outlines, heights and the fold of the roofs: the city's survey
// (pipeline/far/dragspelsgatan.json). Walls: the city's survey of the district's heritage (Kulturmiljöunderlag Frölunda), Bebyggelseregistret, and the walls that show in the aerial photos of 2019 to 2025. Guesses: the walls of "Käppen", of the
// offices and preschools. The first of the towers is in frolunda-torg-east.js. docs/reference/jarnbrott.md
import { LAMELLA } from '../styles.js';
import { all, floors, nameLooks, settleHouses } from './settle.js';
import { flat, garages, home, rails, works } from './jarnbrott-north.js';

/** 1961 to 1964, twelve floors: a wedge of concrete in corrugated aluminium, balconies on both long walls, none in the north; two slopes of sheet that rise to the north. */
export const bridge = { style: LAMELLA, walls: ['#b9bec0'], grounded: 1, sober: 1, roof: 'gabled', sheet: '#8b9699', fold: [[0, 11.05, 3.3], [-7.8, -14.15, 0.9]], stack: 0, foot: [3, '#77756f'], balcony: [rails('#aeb6ba', { every: 2, to: [0.82, -0.57] }), rails('#aeb6ba', { every: 2, to: [-1, 0] })] };
const pale = (walls, felt, more) => flat(walls, felt, { plain: 1, noPlant: 1, ...more });
const boards = home('#8f4a38', '#a9684a', { plain: 1, pitch: 0.36, wings: 1, balcony: undefined });
const shed = pale('#8a8f8c', '#c3cbc6', { cap: '#aab2ae' });

const { LOOKS, named } = nameLooks('dragspelsgatan', [
  ...floors(12, all(bridge, [[-2858.8, 5772.1], [-2816.4, 5793.9], [-2784.2, 5822.5], [-2755.7, 5858.8], [-2735.2, 5903.1], [-2721.3, 5954.6], [-2845.7, 6150.5], [-2892.9, 6192.6], [-2815.4, 6191], [-2871, 6238.6], [-2785.1, 6231.6], [-2849.3, 6284.4], [-2754.7, 6272.1], [-2827.7, 6330.1], [-2724.4, 6312.6]])),
  ...floors(4, all(flat('#d6d3c8', '#75807e', { cap: '#9aa3a1', noPlant: 1, balcony: rails('#c4c9c7', { outer: 1 }) }), [[-2926.3, 6094.6]])),
  // Three white blocks of 2008 against the hill
  ...floors(8, all(flat('#e9e9e4', '#d7dad8', { fresh: 1, balcony: rails('#aeb4b6', { every: 2, to: [-0.55, -0.83] }) }), [[-2830.9, 6015.9], [-2850.4, 6054.4], [-2867, 6094.9]])),
  ...floors(2, all(pale('#b9b2a2', '#8b9394'), [[-2908.5, 6104.4]])), ...all(pale('#c3baa6', '#8d9395'), [[-2932.8, 6164.6], [-2957.8, 6191.9]]),
  ...all(boards, [[-2921.8, 5926.1], [-2959.2, 6242.6], [-2917.5, 6344.1], [-2904.2, 6333.1]]),
  ...all(works('#9aa3a7', '#8898a8'), [[-2809, 5990.8]]),
  ...all(shed, [[-2894.6, 5874.9], [-2979.8, 6026.3], [-2988.8, 6256.9], [-2940.8, 5838.9], [-2869.7, 6039.9], [-2836.4, 6038.9]]), ...all(garages('#a58a72', '#b88860'), [[-2875.8, 5795.4], [-2907.8, 6081.4]]),
]);
export { LOOKS };

/** Looks and roofs round Dragspelsgatan. */
export function settle(buildings) {
  const names = new Set(Object.keys(LOOKS)), found = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) if (names.has(b.look) && b.words === 'W') b.gables = b.words; // a ridge for each wing
  return found;
}
