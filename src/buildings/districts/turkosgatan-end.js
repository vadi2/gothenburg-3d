// The southern end of Turkosgatan in Tynnered, x -4135 to -4020, z 6680 to 6752 (T70): a white block round the corner of a yard, a slab across from it, and the longer part of a preschool. All three go on
// in reality beyond z 6752, where the ground of the map ends: far_layers.py cuts them off there, and the middles below are those of the whole houses. Outlines and eaves: the city's survey (pipeline/far/turkosgatan-end-houses.json); roofs, lift houses, white walls and the doors
// with a ramp before them: its aerial photo of 2025. The balconies are those of the slabs east of here, of the same make. The other doors, on the shaded side, and the walls of the preschool are a guess.
import { MODERN } from '../styles.js';
import { giveDoors } from './entrances.js';
import { flat, floors, nameLooks, settleHouses } from './settle.js';
import { lift, RUST, white } from './topasgatan.js';

const ACROSS = [0.856, -0.517], ALONG = [0.514, 0.858], YARD = [0.52, -0.86], WEST = [-0.86, -0.51]; // the way the wings run, [x, z], and the walls with balconies, [east, north]

const { LOOKS, named } = nameLooks('turkosEnd', [
  ...floors(4, [
    [-4079.15, 6746.25, white(WEST, RUST, { balcony: [YARD, WEST].map((to) => ({ cols: [RUST], every: 4, from: 0, to, min: 14 })), turn: [[-4066.2, -6686], [-4106.9, -6710.6], [-4082.1, -6752], 6.65], hips: 1,
      tower: [lift(-4089.5, 6699.5, ACROSS)] })],
    [-4025.95, 6762.4, white(WEST, RUST)],
  ]),
  ...floors(1, [[-4116.1, 6757.8, flat('#d9d3c5', '#625f63', { style: MODERN })]]),
]);
export { LOOKS };

/** x, z of each: two with ramps in the north wing, two on the shaded side of the long one, one with a ramp in the slab. */
const DOORS = [-4084, 6704.5, -4071.5, 6697, -4090.6, 6725, -4080, 6742.6, -4043.3, 6746.5];

/** Sets the looks of these three. Returns how many were found. */
export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  giveDoors(buildings, DOORS);
  return found;
}
