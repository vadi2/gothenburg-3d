// The paved corner with sand in the southern court of Olofshöjd (1526, 2155), after the city's aerial photo of 2025, to about half a metre. The things on the sand show
// only as small shadows: that they are for playing is a guess. See docs/reference/krokslatt-north.md.
import { onGround } from './skar-play.js';

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. */
export const OLOFSHOJD_GROUND = [
  ['paved', [[1519.3, 2153.3], [1522.3, 2152.7], [1524.5, 2151.8], [1526.8, 2153.3], [1527.4, 2156.9], [1518.7, 2159.7]]],
  ['sand', [[1526.8, 2153.3], [1527.2, 2152.5], [1531.9, 2151.7], [1532.6, 2154.8], [1527.4, 2156.4]]],
];

// The last one lies within the map's playground, so nothing is invented there (play.js).
const THINGS = [['rocker', 1528.1, 2154, 0.4, 0.4, 0], ['rocker', 1530.8, 2153.2, 1.3, 0.7, 1], ['rocker', 1529.2, 2155.5, 0.9, 0.2, 2]];

/** The corner as a place for placePlay(). */
export const olofshojdPlay = (ctx) => ({ x: 1529.5, z: 2154, r: 4, edge: [], things: onGround(ctx, THINGS) });
