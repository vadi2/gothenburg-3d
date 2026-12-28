// The southern end of Turkosgatan in Tynnered, x -4135 to -4005, z 6680 to 6812 (T70): a white block round the corner of a yard, a slab across from it, and the longer part of a preschool. All three reach past
// z 6752, where the ground of the map ends, and were left out for that. Outlines and eaves: the city's survey (pipeline/far/turkosgatan-end-houses.json); roofs, lift houses, white walls and the doors
// with a ramp before them: its aerial photo of 2025. The balconies are those of the slabs east of here, of the same make. The other doors, on the shaded side, and the walls of the preschool are a guess.
import { MODERN } from '../styles.js';
import { giveDoors } from './entrances.js';
import { flat, floors, nameLooks, settleHouses } from './settle.js';
import { lift, white } from './topasgatan.js';

const RUST = '#9a5a4a', ACROSS = [0.856, -0.517], ALONG = [0.514, 0.858], YARD = [0.52, -0.86], WEST = [-0.86, -0.51]; // the way the wings run, [x, z], and the walls with balconies, [east, north]

const { LOOKS, named } = nameLooks('turkosEnd', [
  ...floors(4, [
    [-4079.15, 6746.25, white(WEST, RUST, { balcony: [YARD, WEST].map((to) => ({ cols: [RUST], every: 4, from: 0, to, min: 14 })), turn: [[-4066.2, -6686], [-4106.9, -6710.6], [-4048, -6808.8], 6.65], hips: 1,
      tower: [lift(-4089.5, 6699.5, ACROSS), lift(-4061, 6786, ALONG)] })],
    [-4025.95, 6762.4, white(WEST, RUST, { tower: [lift(-4029, 6757, ALONG)] })],
  ]),
  ...floors(1, [[-4116.1, 6757.8, flat('#d9d3c5', '#625f63', { style: MODERN })]]),
]);
export { LOOKS };

/** x, z of each: two with ramps in the north wing, five on the shaded side of the long one, three with ramps in the slab. */
const DOORS = [-4084, 6704.5, -4071.5, 6697, -4090.6, 6725, -4080, 6742.6, -4069.2, 6760.6, -4058.6, 6778.3, -4048, 6795.9, -4043.3, 6746.5, -4033.9, 6762.1, -4023.7, 6779];

/** Sets the looks of these three. Returns how many were found. */
export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  giveDoors(buildings, DOORS);
  return found;
}
