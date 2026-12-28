// Tofta, x -3000 to -2000, z 6400 to 6750: Västra Frölunda church and its hall, the homes round the wood on Toftaåsen, the rows, offices and school by Radiovägen, works to the motorway. Outlines and heights: the city's survey (pipeline/far/tofta.json).
// Church and hall: the city's survey of the district's heritage (Kulturmiljöunderlag Frölunda), the parish's page; its nave and tower are in STEEPLES, roofs.js. Roofs, solar cells and what shows of the walls: the aerial photo of 2025.
// Guesses: the walls of rows, offices, school and works. docs/reference/jarnbrott.md
import { all, floors, nameLooks, settleHouses } from './settle.js';
import { flat, garages, home, rails, works } from './jarnbrott-north.js';

const low = (walls, felt, more) => home(walls, felt, { plain: 1, wings: 1, pitch: 0.36, balcony: undefined, ...more });
const sheet = (walls, col, more) => low(walls, undefined, { tiles: 0, sheet: col, ...more });
/** Two floors round their yards: render with red boards on the balconies, brown tiles. */
const wood = (wall) => low(wall, '#7d6b61', { plain: undefined, balcony: rails('#b0483c', { every: 2 }) });
const orange = (wall) => low(wall, '#cd8152', { plain: undefined, pitch: 0.45 });

const { LOOKS, named } = nameLooks('tofta', [
  ...floors(2, [...all(wood('#d9c49c'), [[-2632.5, 6535.6], [-2615.2, 6572.1], [-2605.4, 6610.1], [-2713.9, 6594]]), ...all(wood('#d8b7a0'), [[-2707.8, 6617.1], [-2666, 6628], [-2626.7, 6632]]),
    ...all(orange('#e6dcc0'), [[-2478, 6423.1], [-2496.5, 6441.4], [-2459.8, 6443.9], [-2493.8, 6472.9], [-2462.6, 6475.4]]),
    // The parish's hall of 1965: dark red brick, windows in long rectangles, a flat roof edged with copper
    ...all(flat('#74392f', '#586870', { brick: 1, plain: 1, noPlant: 1, cap: '#7fa392' }), [[-2649.3, 6453.8]]),
    ...all(sheet('#b7b2a6', '#7b807f', { pitch: 0.7, blind: 1 }), [[-2665.5, 6490.1]]), // the church's choir
    ...all(sheet('#ddd8cc', '#a5514a'), [[-2383.4, 6441.4]]), ...all(low('#e0d6c0', '#c08a6a'), [[-2404.6, 6494.9]]), ...all(sheet('#b98d63', '#b2d0c0', { brick: 1, pitch: 0.12 }), [[-2337.3, 6452.3]])]),
  ...all(orange('#e6dcc0'), [[-2458.7, 6418.7]]),
  ...all(sheet('#c9ab72', '#c6d0d3', { brick: 1 }), [[-2258.7, 6472.4]]), ...all(flat('#b98d63', '#9fb8ae', { brick: 1, plain: 1, noPlant: 1 }), [[-2311.4, 6468]]),
  ...all(low('#c6b18a', '#b06a50', { brick: 1 }), [[-2811.6, 6505.9], [-2790, 6516.1], [-2824.7, 6482.9]]),
  ...all(works('#cfd2cf', '#66727a'), [[-2877.2, 6519.8]]), ...all(works('#b4b8b8', '#687880'), [[-2288.3, 6493.6], [-2323.9, 6532.3], [-2321.9, 6560.7], [-2341.1, 6683.9], [-2235.8, 6628.1]]), ...all(works('#8f999e', '#66747c'), [[-2379.9, 6675.8]]),
  ...all(works('#dfe3e2', '#e0e8e8', { shut: 1 }), [[-2333.2, 6702.8]]), ...all(works('#c4c9c8', '#c8d0d0'), [[-2028, 6664.8]]), ...all(sheet('#cfc4ad', '#4f5d58', { roof: 'hipped', pitch: 0.4 }), [[-2988.2, 6709.4]]), ...all(flat('#cfc4ad', '#5d6c6c', { noPlant: 1 }), [[-2991.1, 6723.2]]),
  ...all(works('#d3d4d0', '#575e63', { cap: '#c9ccca', noPlant: 1 }), [[-3019.6, 6496.1], [-2990.7, 6493.2]]), // the petrol station by the roundabout, see ../../yards/far/outer-south.js
  ...all(flat('#c8c3b8', '#565a5b', { plain: 1, noPlant: 1 }), [[-2412.1, 6448.4], [-2385.4, 6472.1], [-2383.8, 6498.9], [-2423.2, 6494.1]]),
  ...all({ ...garages('#dfd3b4', '#cd8152'), roof: 'gabled', pitch: 0.3 }, [[-2499.2, 6527.1], [-2475.1, 6530.3]]),
]);
export { LOOKS };

/** Looks and roofs in Tofta. */
export function settle(buildings) {
  const names = new Set(Object.keys(LOOKS)), found = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) {
    if (names.has(b.look) && ['V', 'W'].includes(b.words)) b.gables = b.words; // a ridge the short way, one for each wing
    if (b.c === 'church' && b.r[0][0] < -26000 && b.r[0][0] > -27200 && b.r[0][1] < -64800 && b.r[0][1] > -65100) b.n = 'Västra Frölunda kyrka';
  }
  return found;
}
