// The southern end of Turkosgatan in Tynnered, x -4135 to -4054, z 6680 to 6750 (T70): a white block round the corner of a yard. It goes on to z 6812, past the edge of the ground at z 6752: pipeline/far_layers.py ends it
// there, and leaves out the slab across from it and the longer part of a preschool. Outlines and eaves: the city's survey (pipeline/far/turkosgatan-end-houses.json); roof, lift house, white walls and the doors with a ramp
// before them: its aerial photo of 2025. The balconies are those of the slabs east of here, of the same make. The doors on the shaded side are a guess.
import { giveDoors } from './entrances.js';
import { floors, nameLooks, settleHouses } from './settle.js';
import { lift, RUST, white } from './topasgatan.js';

const ACROSS = [0.856, -0.517], ALONG = [0.514, 0.858], YARD = [0.52, -0.86], WEST = [-0.86, -0.51]; // the way the wings run, [x, z], and the walls with balconies, [east, north]

const { LOOKS, named } = nameLooks('turkosEnd', [
  ...floors(4, [
    [-4089.4, 6715.4, white(WEST, RUST, { balcony: [YARD, WEST].map((to) => ({ cols: [RUST], every: 4, from: 0, to, min: 14 })), turn: [[-4066.2, -6686], [-4106.9, -6710.6], [-4048, -6808.8], 6.65], hips: 1,
      tower: [lift(-4089.5, 6699.5, ACROSS)] })],
  ]),
]);
export { LOOKS };

/** x, z of each: two with ramps in the north wing, two on the shaded side of the long one. */
const DOORS = [-4084, 6704.5, -4071.5, 6697, -4090.6, 6725, -4080, 6742.6];

/** Sets the look of this one. Returns how many were found. */
export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  giveDoors(buildings, DOORS);
  return found;
}
