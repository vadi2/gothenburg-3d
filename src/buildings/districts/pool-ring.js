// Flat-roofed white houses in Mölndal, the ring round a pool at (1045,3340). The pairs round (1490,3300): fredrikskulle.js. Cut into their parts by
// pipeline/blocks/pool_ring.py. Shapes and roofs after the city's aerial photos (CC0), walls partly a guess: docs/reference/pool-ring.md
import { LAMELLA } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

const WHITE = '#e2e1dc';
const flat = (wall, felt, more) => ({ style: LAMELLA, fresh: 1, plain: 1, noPlant: 1, walls: [wall], roof: 'flat', cap: wall, felt, ...more });
/** White, with the top floor set back behind roof terraces under a dark roof. */
const body = flat(WHITE, '#5d6467', { set: [2.7, 1.8, WHITE] });
const wing = flat(WHITE, '#d3d2cd');

// Each kind and the middle of every house (x east, z south, metres); the heights are in the data.
const KINDS = [
  [body, [[1063, 3327], [1065, 3343], [1058, 3356], [1045, 3364], [1032, 3368], [1057, 3307], [1043, 3317], [1030, 3328], [1019, 3342]]],
  [wing, [[1055, 3330], [1057, 3340], [1053, 3351], [1043, 3357], [1031, 3360], [1063, 3303], [1050, 3312], [1035, 3321], [1024, 3335], [1014, 3348]]],
];
const { LOOKS, named } = nameLooks('poolRing', KINDS.flatMap(([look, houses]) => houses.map(([x, z]) => [x, z, look])));

export { LOOKS };
export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
