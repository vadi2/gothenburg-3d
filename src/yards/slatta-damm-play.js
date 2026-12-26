// The play yard of the pre-school on Scholandersgatan (-1986,-2487), after the city's aerial photo of 2025, to about half a metre: green and blue rubber, sand, artificial grass and slabs.
// Where each thing stands is seen; which sort it is, is a guess from above for all but the tower and the swings.
import { box } from './hogsbo-play.js';
import { onGround } from './skar-play.js';
import { ESTATE_GROUND, ESTATE_YARDS } from './slatta-damm-estate.js';
import { SLAB_GROUND, SLAB_YARDS } from './slatta-damm-slabs.js';
import { WASTE_GROUND } from './slatta-damm-waste.js';
import { NORTH_GROUND, NORTH_YARDS } from './slatta-damm-north-play.js';

/** A soft island `w` by `d` metres round (x, z). */
const island = (x, z, w, d) => Array.from({ length: 24 }, (_, k) => { const a = (k * Math.PI) / 12; return [x + (w / 2) * Math.cos(a) * (1 + 0.07 * Math.cos(3 * a)), z + (d / 2) * Math.sin(a)]; });

/** The rubber: a green box with a blue island in it, in two halves round it, because nothing here may lie on another. */
function rubber(x0, z0, x1, z1, blue) {
  const east = blue[0], west = blue[12];
  return [
    ['blue', blue],
    ['teal', [[x0, z0], [x1, z0], [x1, east[1]], east, ...blue.slice(12).reverse(), [x0, west[1]]]], // round its north side
    ['teal', [[x0, z1], [x1, z1], [x1, east[1]], ...blue.slice(0, 13), [x0, west[1]]]], // round its south side
  ];
}

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. */
export const SLATTA_GROUND = [
  ['asphalt', [[-2022.4, -2517.8], [-2012.8, -2517.8], [-2012.8, -2514], [-2008.2, -2514], [-2008.2, -2508], [-2009, -2484], [-2014, -2482.6], [-2014, -2507.4], [-2022.4, -2508.2]]], // round the shed, and the path down to the lawn
  ...rubber(-2026.8, -2503.4, -2014.3, -2493.2, island(-2020.5, -2498.4, 11, 6.4)), ...rubber(-2022.6, -2493.2, -2014.3, -2488.2, island(-2018.4, -2490.6, 7, 2.8)),
  ['turf', box(-2008.2, -2507.6, -2003, -2497)],
  ['pink', box(-2002.8, -2506.2, -1996.8, -2498.6)],
  ['teal', [[-2003, -2498.4], [-1996.8, -2498.4], [-1996.8, -2491.6], [-2008.2, -2491.8], [-2008.6, -2496.8], [-2003, -2496.8]]],
  ['sand', box(-2027.4, -2491.8, -2022.8, -2483.6)], ['sand', box(-2022.6, -2487.8, -2014.4, -2483.4)],
  ...NORTH_GROUND, ...ESTATE_GROUND, ...WASTE_GROUND, ...SLAB_GROUND,
];
const THINGS = [
  ['tower', -2022.8, -2499, 0.3, 0.6, 1], ['tower', -2018, -2499.4, 2.6, 0.3, 1], ['nest', -2005.6, -2494.6, 1.5, 0.4, 2], ['swings', -1999.8, -2494.8, 0, 0.6, 2],
  ['rocker', -1999.6, -2504.2, 0.4, 0.3, 1], ['sandpit', -2025.1, -2487.7, 0, 0.5, 3], ['rocker', -2019.6, -2485.8, 1.2, 0.7, 0], ['logs', -2018.4, -2490.4, 0, 0.5, 3],
];
export const slattaPlay = (ctx) => [[-2012, -2497, 20, THINGS], ...NORTH_YARDS, ...ESTATE_YARDS, ...SLAB_YARDS].map(([x, z, r, things]) => ({ x, z, r, edge: [], things: onGround(ctx, things) }));
